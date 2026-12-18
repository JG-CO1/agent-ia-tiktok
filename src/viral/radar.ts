/**
 * Viral Radar (data/viral/radar/<date>.md) et fiches de production (data/viral/fiches/<id>.md).
 * Deux niveaux :
 *  - « automatique » : chaque matin après la collecte YouTube (aucune IA) — chiffres bruts, classement par dynamique ;
 *  - « complet » : écrit après le passage de l'agent Viral Researcher (lun/mer/ven) — analyses, scores, adaptations.
 * Anti-répétition : un élément déjà proposé dans un radar complet des 7 derniers jours n'est pas reproposé,
 * sauf s'il a nettement accéléré depuis.
 */
import fs from "node:fs";
import path from "node:path";
import { VIRAL_DIR, type Base } from "./bibliotheque";
import { analyserPerformances, fmt, performancesMarkdown } from "./performances";
import { acceleration, dynamiqueMesuree, scorer, vuesParJour } from "./score";
import type { Concept, Element, Performance } from "./schema";

const JOUR = 86_400_000;

/** Classement : radar complet = éléments analysés et notés d'abord (par score) ; sinon vitesse mesurée. */
export function classer(els: Element[], maintenant: Date, complet = false): Element[] {
  const cle = (e: Element) => (complet && e.score !== undefined ? 1000 : 0) + (e.score ?? (dynamiqueMesuree(e, maintenant) ?? 0) * 10 - 1);
  return [...els].sort((a, b) => cle(b) - cle(a) || (vuesParJour(b, maintenant) ?? 0) - (vuesParJour(a, maintenant) ?? 0));
}

export function dejaPropose(e: Element, maintenant: Date, jours = 7): boolean {
  const recent = (e.proposes ?? []).filter((d) => maintenant.getTime() - Date.parse(d) < jours * JOUR);
  if (!recent.length) return false;
  const acc = acceleration(e.releves);
  return !(acc !== null && acc > 0.5); // a nettement accéléré : on peut le reproposer
}

function popularite(e: Element, maintenant: Date): string {
  const r = [...e.releves].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  if (!r) return "non disponible (aucun compteur relevé)";
  const morceaux = [
    r.vues !== undefined && `${fmt(r.vues)} vues`,
    r.likes !== undefined && `${fmt(r.likes)} j'aime`,
    r.commentaires !== undefined && `${fmt(r.commentaires)} commentaires`,
    r.utilisations !== undefined && `${fmt(r.utilisations)} vidéos avec ce son`,
    r.utilisations_jour !== undefined && `${r.utilisations_jour >= 0 ? "+" : ""}${fmt(r.utilisations_jour)} / jour`,
    r.createurs_7j !== undefined && `${fmt(r.createurs_7j)} créateurs sur 7 j`,
  ].filter(Boolean);
  const v = vuesParJour(e, maintenant);
  const acc = acceleration(e.releves);
  return `${morceaux.join(", ") || "compteurs non affichés"} (relevé du ${r.date.slice(0, 10)}, [source](${r.source}))${v !== null && r.vues !== undefined ? ` · ≈ ${fmt(v)} vues/jour` : ""}${acc !== null ? ` · ${acc > 0.2 ? "accélère" : acc < -0.2 ? "ralentit" : "stable"}` : ""}`;
}

function bloc(e: Element, i: number, concepts: Concept[], maintenant: Date, son = false): string {
  const s = e.notes ? scorer(e.notes, e, maintenant) : null;
  const cs = concepts.filter((c) => c.source_cle === e.cle);
  const lignes = [
    `**${i}. ${e.titre}** — ${e.statut}${s ? ` · **${s.total}/100**` : ""}`,
    `- Lien : ${e.url}${e.createur ? ` (${e.createur})` : ""}${e.date_publication ? ` · publié le ${e.date_publication}` : ""} · découvert le ${e.date_decouverte}`,
    son ? `- Description : ${e.resume ?? "non renseignée"}${e.categorie_son ? ` · catégorie ${e.categorie_son}` : ""}` : `- Résumé : ${e.resume ?? e.analyse?.sujet ?? "non analysé (collecte automatique)"}`,
    `- Popularité observable (FAIT) : ${popularite(e, maintenant)}`,
  ];
  if (son) lignes.push(`- Contexte d'utilisation : ${e.contexte_usage ?? "non renseigné"}`, `- Usage chez nous (sans télécharger l'audio) : ${e.usage_autorise ?? "à définir"}`);
  else lignes.push(`- Pourquoi ça fonctionne (HYPOTHÈSES) : ${e.analyse?.raisons_succes.join(" ; ") ?? "non analysé"}`);
  lignes.push(`- Potentiel pour notre chaîne : ${e.analyse?.potentiel_roblox ?? "à évaluer"}`);
  if (cs.length) lignes.push(`- Adaptations : ${cs.map((c) => `${c.variante} « ${c.titre} » (\`${c.id}\`)`).join(" · ")}`);
  if (s) lignes.push(`- Score : ${Object.entries(s.detail).map(([k, v]) => `${k} ${v}`).join(" · ")}${s.alertes.length ? ` ⚠ ${s.alertes.join(" ; ")}` : ""}`);
  return lignes.join("\n");
}

export interface OptionsRadar {
  date: string; // AAAA-MM-JJ
  complet: boolean;
  maintenant?: Date;
  dir?: string;
  journal?: string; // dernière ligne du journal de collecte (affichée en bas)
}

export function genererRadar(base: Base, concepts: Record<string, Concept>, perf: Performance[], o: OptionsRadar): { markdown: string; proposes: string[] } {
  const maintenant = o.maintenant ?? new Date(`${o.date}T12:00:00Z`);
  const actifs = Object.values(base.elements).filter((e) => e.statut !== "obsolete" && e.statut !== "sature" && !(o.complet && dejaPropose(e, maintenant)));
  const cs = Object.values(concepts);
  const top = (filtre: (e: Element) => boolean, k: number) => classer(actifs.filter(filtre), maintenant, o.complet).slice(0, k);
  const roblox = top((e) => e.univers === "roblox" && e.type !== "son" && e.type !== "montage", 5);
  const humour = top((e) => (e.univers === "humour" || e.univers === "meme") && e.type !== "son" && e.type !== "montage", 5);
  const sons = top((e) => e.type === "son", 5);
  const montage = top((e) => e.type === "montage", 3);
  const opportunites = classer(
    actifs.filter((e) => e.score !== undefined && cs.some((c) => c.source_cle === e.cle && c.statut !== "abandonne")),
    maintenant,
  ).slice(0, 3);

  const section = (titre: string, els: Element[], son = false, vide = "Rien de solide aujourd'hui (mieux vaut rien que du médiocre).") =>
    [`## ${titre}`, "", els.length ? els.map((e, i) => bloc(e, i + 1, cs, maintenant, son)).join("\n\n") : `_${vide}_`, ""].join("\n");

  const perfA = analyserPerformances(perf, { depuis: new Date(maintenant.getTime() - 30 * JOUR).toISOString().slice(0, 10) });
  const md = [
    `# VIRAL RADAR — ${o.date}`,
    "",
    o.complet
      ? "Radar **complet** (collecte automatique + analyse de l'agent Viral Researcher). FAITS = compteurs relevés avec leur source et leur date ; HYPOTHÈSES = pourquoi ça marche ; « non disponible » = pas lu. Le score /100 est une estimation éditoriale, pas une prédiction."
      : "Radar **automatique** (collecte YouTube du matin, sans analyse IA) : classement par vitesse de vues mesurée. L'analyse complète (TikTok, sons, mèmes, adaptations) est faite le lundi, le mercredi et le vendredi.",
    "",
    section("TOP 5 — TENDANCES ROBLOX", roblox),
    section("TOP 5 — TENDANCES HUMOUR", humour),
    section("TOP 5 — SONS ET AUDIOS", sons, true, o.complet ? "Aucun son assez solide aujourd'hui." : "Les sons TikTok sont relevés par l'agent (lun/mer/ven) : pas d'API publique."),
    section("TOP 3 — NOUVEAUX FORMATS DE MONTAGE", montage, false, o.complet ? "Aucune technique nouvelle aujourd'hui." : "Relevé par l'agent (lun/mer/ven)."),
    "## TOP 3 — OPPORTUNITÉS À EXPLOITER IMMÉDIATEMENT",
    "",
    opportunites.length
      ? opportunites
          .map((e, i) => {
            const c = cs.filter((x) => x.source_cle === e.cle && x.statut !== "abandonne");
            return `${i + 1}. **${e.titre}** (${e.score}/100, ${e.statut}) → ${c.map((x) => `${x.variante} « ${x.titre} » — \`npm run fm -- viral fiche ${x.id}\``).join(" · ")}`;
          })
          .join("\n")
      : "_Aucune opportunité notée et adaptée pour l'instant (l'agent Viral Researcher les prépare lun/mer/ven)._",
    "",
    "## NOS RÉSULTATS (30 derniers jours)",
    "",
    perfA.videos ? performancesMarkdown(perfA) : "_Aucune performance enregistrée (collecte de nos Shorts ou rapport de l'analyste)._",
    "",
    ...(o.journal ? ["## COLLECTE", "", "```", o.journal, "```", ""] : []),
  ].join("\n");
  const proposes = [...roblox, ...humour, ...sons, ...montage].map((e) => e.cle);
  return { markdown: md, proposes };
}

export function ecrireRadar(md: string, date: string, complet: boolean, dir = VIRAL_DIR): string | null {
  const f = path.join(dir, "radar", `${date}.md`);
  if (!complet && fs.existsSync(f) && fs.readFileSync(f, "utf8").includes("Radar **complet**")) return null; // ne jamais écraser un radar complet
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, md);
  return f;
}

/* ---------- Fiche de production ---------- */

export function genererFiche(c: Concept, e: Element | undefined, base: Base): string {
  const sons = c.sons_suggeres.map((s) => {
    const ref = s.cle ? base.elements[s.cle] : undefined;
    return `- ${s.description}${ref ? ` — ${ref.titre} (${ref.url}) · usage : ${ref.usage_autorise ?? "à définir"}` : s.source ? ` — ${s.source}` : ""}`;
  });
  return [
    `# Fiche de production — ${c.titre}`,
    "",
    `Concept \`${c.id}\` · variante ${c.variante} (${{ A: "proche de la tendance", B: "plus créative", C: "complètement détournée" }[c.variante]}) · format ${c.format} · proposé le ${c.cree_le}`,
    "",
    "## Référence originale",
    e ? `- ${e.titre} — ${e.url}${e.createur ? ` (${e.createur})` : ""}${e.date_publication ? `, publiée le ${e.date_publication}` : ""}` : `- ${c.source_cle}`,
    e?.analyse ? `- Accroche observée : ${e.analyse.accroche}\n- Chute observée : ${e.analyse.chute}\n- Mécanisme psychologique (hypothèse) : ${e.analyse.mecanisme_psychologique}` : "",
    "",
    "## Mécanisme viral repris",
    c.mecanisme_viral,
    "",
    "## Accroche (dite dès la 1re seconde)",
    c.accroche,
    "",
    "## Déroulement",
    ...c.deroulement.map((d, i) => `${i + 1}. ${d}`),
    "",
    "## Chute",
    c.chute,
    "",
    `Question finale : ${c.question_finale}`,
    "",
    "## Sons suggérés (liens vers la source, aucun audio téléchargé)",
    ...(sons.length ? sons : ["- Bruitages et musique synthétisés par nos soins (src/audio), comme d'habitude."]),
    "",
    "## Montage",
    ...(c.montage.length ? c.montage.map((m) => `- ${m}`) : ["- Recette habituelle : histoires/style-montage-inspiration.md (branche de production)."]),
    "",
    "## Ne PAS reprendre",
    ...c.ne_pas_reprendre.map((x) => `- ${x}`),
    "",
    "## Règles de fond (inchangées)",
    "- Format « Dans [lieu], [règle bizarre]… et [retournement personnel] », narrateur à la 1re personne, question finale, 60 à 90 s.",
    "- Notre direction artistique actuelle (Shorts du 5 au 8 déc.), nos personnages en blocs, rendu 100 % local ; aucun logo, aucune marque, rien de Roblox/FiveM/GTA à l'image.",
    "- On reprend un MÉCANISME, jamais les dialogues, personnages, noms, musique ou plans d'un autre créateur. Aucun chiffre inventé.",
    "",
  ]
    .filter((l) => l !== "")
    .join("\n")
    .replace(/\n(#+ )/g, "\n\n$1");
}
