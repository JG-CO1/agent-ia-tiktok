#!/usr/bin/env node
/**
 * Calculs des workflows GitHub (horloge, état d'une journée). Sans dépendance : tourne avant `npm ci`.
 *
 *   node scripts/horloge.mjs date-production
 *       -> la date (AAAA-MM-JJ) à produire quand « Production quotidienne » est lancée sans date.
 *   node scripts/horloge.mjs relais [date ISO du dernier passage de « Publication »]
 *       -> lignes `cle=valeur` pour $GITHUB_OUTPUT (workflow « Relais des créneaux »).
 *   node scripts/horloge.mjs revue AAAA-MM-JJ
 *       -> une ligne « action identifiant » par vidéo de cette journée à envoyer en revue (`envoyer`) ou, en mode
 *          autonome, restée en revue après une approbation automatique en échec (`approuver`).
 *   node scripts/horloge.mjs a-terminer AAAA-MM-JJ
 *       -> « oui » si la journée est commencée mais sans aucune vidéo prête (à reprendre malgré son bilan), sinon « non ».
 *
 * Pour les tests, la variable MAINTENANT (date ISO) remplace l'heure réelle.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Parties (nombres) de la date et de l'heure locales du fuseau `tz` à l'instant `d`. */
function parties(d, tz) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  return Object.fromEntries(f.formatToParts(d).filter((x) => x.type !== "literal").map((x) => [x.type, Number(x.value)]));
}

const deux = (n) => String(n).padStart(2, "0");

/** Jour (AAAA-MM-JJ) et heure (0 à 23) du fuseau `tz` à l'instant `d`. */
export function jourEtHeure(d, tz) {
  const p = parties(d, tz);
  return { jour: `${p.year}-${deux(p.month)}-${deux(p.day)}`, heure: p.hour };
}

/** `jour` + n jours de calendrier (insensible au changement d'heure). */
export function plusJours(jour, n) {
  const [a, m, j] = jour.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, j + n)).toISOString().slice(0, 10);
}

/** Instant (ms) où il est `heure` ("08:15") le `jour` ("2026-12-04") dans le fuseau `tz`. */
export function instant(jour, heure, tz) {
  const [a, m, j] = jour.split("-").map(Number);
  const [h, mi] = heure.split(":").map(Number);
  const voulu = Date.UTC(a, m - 1, j, h, mi);
  let t = voulu;
  for (let i = 0; i < 2; i++) {
    // deux passes : la première corrige le décalage du fuseau, la seconde un changement d'heure traversé
    const p = parties(new Date(t), tz);
    t += voulu - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  }
  return t;
}

/**
 * Date à produire sans date imposée. Règle de base (inchangée) : après midi, aujourd'hui + `avance` jours ; avant midi,
 * un jour de moins (un déclenchement parti avec des heures de retard vise la même journée que celui de l'après-midi).
 *
 * Rattrapage : si une journée plus proche est restée VIDE (aucun épisode commencé, pas de bilan — l'agent n'a pas pu
 * tourner : limite d'usage Claude, panne), elle passe d'abord, la plus proche en premier. Aujourd'hui ne compte
 * qu'avant 6 h (la vidéo de 8 h 15 est encore faisable) ; ensuite on commence à demain.
 * Constaté du 1er au 3/12/2026 : quatre productions refusées (limite hebdomadaire), puis le run suivant a produit le
 * 6/12 alors que le 4 et le 5 étaient vides.
 */
export function dateAProduire({ maintenant, fuseau, avance, estVide }) {
  const { jour, heure } = jourEtHeure(maintenant, fuseau);
  const n = Math.max(0, heure >= 12 ? avance : avance - 1);
  for (let k = heure < 6 ? 0 : 1; k < n; k++) {
    const d = plusJours(jour, k);
    if (estVide(d)) return d;
  }
  return plusJours(jour, n);
}

/** Journée vide dans le dépôt : aucun épisode commencé et pas de bilan. */
export function journeeVide(date, racine = ".") {
  if (existsSync(`${racine}/data/plans/${date}-bilan.md`)) return false;
  if (!existsSync(`${racine}/episodes`)) return true;
  return !readdirSync(`${racine}/episodes`).some((d) => d.startsWith(`${date}-`) && existsSync(`${racine}/episodes/${d}/episode.json`));
}

/** Épisode commencé mais pas fini / prêt ou plus loin (mêmes statuts que « Vérifier la production » du workflow). */
const PAS_FINI = ["brouillon", "redige", "verifie", "voix", "rendu"];
const PRET = ["qc_ok", "en_revue", "approuve", "programme", "publie"];

/**
 * Journée commencée dont AUCUNE vidéo n'est prête : à reprendre, même si un bilan existe. Dès qu'une vidéo est prête,
 * le choix de l'agent tient (mieux vaut 2 vidéos parfaites que 3 moyennes).
 * Constaté le 25/12/2026 : quota ElevenLabs vide, 3 épisodes écrits et un bilan ; les passages suivants s'arrêtaient
 * aussitôt, la journée n'aurait jamais été finie une fois le quota rechargé (même cause que la journée perdue du 17/12).
 */
export function journeeATerminer(date, racine = ".") {
  if (!existsSync(`${racine}/episodes`)) return false;
  const statuts = readdirSync(`${racine}/episodes`)
    .filter((d) => d.startsWith(`${date}-`))
    .map((d) => lireJson(`${racine}/episodes/${d}/episode.json`)?.statut);
  return statuts.some((s) => PAS_FINI.includes(s)) && !statuts.some((s) => PRET.includes(s));
}

// ───────────────────────────── Envoi en revue (Production) ─────────────────────────────

/**
 * Ce qu'il reste à faire pour un épisode à l'étape « Envoi en revue » de la Production :
 *   "envoyer"   : prêt (statut qc_ok, contrôle qualité publiable) et jamais envoyé -> YouTube privé + issue de revue,
 *                 puis approbation si le mode est autonome ;
 *   "approuver" : déjà envoyé mais resté « en_revue » alors que le mode est autonome (l'approbation automatique a
 *                 échoué : erreur passagère de YouTube) -> approbation seule, la vidéo n'est pas renvoyée ;
 *   null        : rien (déjà programmé ou publié, rejeté, pas fini, pas publiable, ou — en mode « approbation » —
 *                 en attente de la décision du propriétaire).
 * Constaté le 7/12/2026 : YouTube répond 503 pendant l'approbation de la vidéo du 10/12 à 8 h 15 ; elle restait
 * « en_revue » (YouTube privé, sans date) et plus aucun passage ne la programmait.
 */
export function actionRevue({ statut, publiable, mode }) {
  if (statut === "qc_ok") return publiable ? "envoyer" : null;
  if (statut === "en_revue" && mode === "autonome") return "approuver";
  return null;
}

const lireJson = (fichier) => (existsSync(fichier) ? JSON.parse(readFileSync(fichier, "utf8")) : null);

/** Épisodes de la journée `date` qui demandent une action à l'étape « Envoi en revue », dans l'ordre des créneaux. */
export function revueAFaire(date, mode, racine = ".") {
  if (!existsSync(`${racine}/episodes`)) return [];
  const aFaire = [];
  for (const id of readdirSync(`${racine}/episodes`).filter((d) => d.startsWith(`${date}-`))) {
    const episode = lireJson(`${racine}/episodes/${id}/episode.json`);
    if (!episode) continue;
    const action = actionRevue({ statut: episode.statut, publiable: lireJson(`${racine}/episodes/${id}/qc.json`)?.publiable === true, mode });
    if (action) aFaire.push({ id, action });
  }
  return aFaire;
}

// ───────────────────────────── Relais des créneaux ─────────────────────────────

/** On lance 1 min avant l'heure, le temps que le run démarre (`estDue` accepte 5 min d'avance). */
export const AVANCE_S = 60;
/** Second passage après chaque créneau : termine ce qui ne l'était pas (YouTube pas encore public à l'heure pile, envoi TikTok ou Instagram en échec). */
export const SUIVI_MIN = 45;
/** Un job GitHub dure 6 h au plus : au-delà de 5 h d'attente, le relais se relance sans rien publier. */
export const PLAFOND_S = 5 * 3600;
/** Un passage manqué n'est rattrapé au démarrage que s'il date de moins de 12 h. */
export const RATTRAPAGE_H = 12;
/** Tolérance entre l'horloge du runner et celle de GitHub. */
const TOLERANCE_MS = 120_000;

/** Heures de publication distinctes ("08:15"…) de toutes les plateformes. */
export function heuresDesCreneaux(config) {
  const h = new Set();
  for (const p of Object.values(config.horaires ?? {})) for (const v of Object.values(p ?? {})) h.add(v);
  if (!h.size) for (const v of Object.values(config.creneaux ?? {})) h.add(v);
  return [...h].sort();
}

/** Passages prévus (hier, aujourd'hui, demain), triés : `creneau` vrai pour un créneau, faux pour son suivi. */
export function passages(config, maintenant) {
  const tz = config.fuseau ?? "Europe/Paris";
  const { jour } = jourEtHeure(maintenant, tz);
  const vus = new Map();
  for (const k of [-1, 0, 1]) {
    for (const h of heuresDesCreneaux(config)) {
      const t = instant(plusJours(jour, k), h, tz);
      vus.set(t - AVANCE_S * 1000, true);
      const suivi = t + SUIVI_MIN * 60_000;
      if (!vus.has(suivi)) vus.set(suivi, false);
    }
  }
  return [...vus].map(([t, creneau]) => ({ t, creneau })).sort((a, b) => a.t - b.t);
}

/**
 * Plan du relais : faut-il lancer « Publication » tout de suite (un passage a été manqué depuis le dernier run),
 * combien de secondes attendre, et que lancer au réveil.
 * `dernierPassage` : instant (ms) de création du dernier run « Publication », ou null s'il est inconnu.
 */
export function planRelais(config, maintenant, dernierPassage) {
  const liste = passages(config, maintenant);
  const m = maintenant.getTime();
  const dernier = liste.filter((p) => p.t <= m).at(-1);
  const rattrapage =
    !!dernier && m - dernier.t <= RATTRAPAGE_H * 3_600_000 && (dernierPassage == null || dernierPassage < dernier.t - TOLERANCE_MS);
  const prochain = liste.find((p) => p.t > m);
  const secondes = Math.ceil((prochain.t - m) / 1000);
  const plafonne = secondes > PLAFOND_S;
  return {
    rattrapage,
    attente: Math.max(60, Math.min(secondes, PLAFOND_S)),
    publier: !plafonne,
    produire: !plafonne && prochain.creneau,
    prochain: new Date(prochain.t).toISOString(),
  };
}

// ───────────────────────────────── Ligne de commande ─────────────────────────────────

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = JSON.parse(readFileSync("config/chaine.json", "utf8"));
  const maintenant = process.env.MAINTENANT ? new Date(process.env.MAINTENANT) : new Date();
  const [commande, argument] = process.argv.slice(2);
  if (commande === "date-production") {
    console.log(
      dateAProduire({ maintenant, fuseau: config.fuseau ?? "Europe/Paris", avance: config.avance_production_jours ?? 1, estVide: (d) => journeeVide(d) || journeeATerminer(d) }),
    );
  } else if (commande === "relais") {
    const dernier = argument ? new Date(argument).getTime() : NaN;
    const plan = planRelais(config, maintenant, Number.isFinite(dernier) ? dernier : null);
    const oui = (b) => (b ? "oui" : "non");
    console.log(`rattrapage=${oui(plan.rattrapage)}`);
    console.log(`attente=${plan.attente}`);
    console.log(`publier=${oui(plan.publier)}`);
    console.log(`produire=${oui(plan.produire)}`);
    console.log(`prochain=${plan.prochain}`);
  } else if (commande === "a-terminer" && /^\d{4}-\d{2}-\d{2}$/.test(argument ?? "")) {
    console.log(journeeATerminer(argument) ? "oui" : "non");
  } else if (commande === "revue" && /^\d{4}-\d{2}-\d{2}$/.test(argument ?? "")) {
    for (const { id, action } of revueAFaire(argument, config.publication?.mode)) console.log(`${action} ${id}`);
  } else {
    console.error("Usage : node scripts/horloge.mjs date-production | relais [date ISO du dernier passage] | revue AAAA-MM-JJ | a-terminer AAAA-MM-JJ");
    process.exit(2);
  }
}
