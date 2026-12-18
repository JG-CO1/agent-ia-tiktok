/**
 * Bibliothèque persistante du Viral Intelligence System (fichiers JSON dans data/viral/, versionnés par git).
 * Anti-doublons par clé canonique, relevés horodatés (on garde l'historique de progression), cycle de vie,
 * archivage des éléments obsolètes (data/viral/archives/<AAAA-MM>.json : on peut toujours les retrouver).
 */
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "../lib/paths";
import { scorer, statutCalcule } from "./score";
import {
  ConceptSchema,
  ElementSchema,
  PerformanceSchema,
  type Concept,
  type ConceptEntree,
  type Element,
  type ElementEntree,
  type Performance,
  type Releve,
} from "./schema";

export const VIRAL_DIR = path.join(DATA_DIR, "viral");
const MAX_RELEVES = 12;

export interface Base {
  maj: string;
  elements: Record<string, Element>;
}

const fichier = (dir: string, nom: string) => path.join(dir, nom);
const aujourdhui = (d = new Date()) => d.toISOString().slice(0, 10);

function lire<T>(f: string, defaut: T): T {
  try {
    return JSON.parse(fs.readFileSync(f, "utf8")) as T;
  } catch {
    return defaut;
  }
}
function ecrire(f: string, v: unknown) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const tmp = `${f}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(v, null, 2) + "\n");
  fs.renameSync(tmp, f); // écriture atomique : un arrêt brutal ne laisse jamais un JSON tronqué
}

export const chargerBase = (dir = VIRAL_DIR): Base => lire<Base>(fichier(dir, "bibliotheque.json"), { maj: "", elements: {} });
export function sauverBase(b: Base, dir = VIRAL_DIR) {
  b.maj = new Date().toISOString();
  const tri = Object.fromEntries(Object.entries(b.elements).sort(([a], [c]) => a.localeCompare(c)));
  ecrire(fichier(dir, "bibliotheque.json"), { ...b, elements: tri });
}

/**
 * Clé canonique : la même vidéo, le même son ou la même page donne toujours la même clé, quelle que soit l'adresse
 * (youtu.be, /shorts/, paramètres de suivi, majuscules…).
 */
export function cleCanonique(u: string, type?: string): string {
  let x: URL;
  try {
    x = new URL(u);
  } catch {
    return `nom:${slug(u)}`;
  }
  const hote = x.hostname.replace(/^(www|m|vm|vt)\./, "").toLowerCase();
  const yt = hote === "youtu.be" ? x.pathname.slice(1) : /youtube\.com$/.test(hote) ? (x.searchParams.get("v") ?? x.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{6,})/)?.[1]) : null;
  if (yt) return `yt:${yt.split("/")[0]}`;
  if (/tiktok\.com$/.test(hote)) {
    const v = x.pathname.match(/\/video\/(\d+)/)?.[1];
    if (v) return `tt:${v}`;
    const son = x.pathname.match(/\/music\/[^/]*?-?(\d{6,})/)?.[1];
    if (son) return `ttson:${son}`;
    const tag = x.pathname.match(/\/tag\/([^/?#]+)/)?.[1];
    if (tag) return `tttag:${decodeURIComponent(tag).toLowerCase()}`;
  }
  const chemin = x.pathname.replace(/\/+$/, "").toLowerCase();
  return `url:${hote}${chemin}${type === "son" && x.search ? x.search : ""}`;
}

/**
 * Clé d'un élément selon son type : une vidéo garde la clé de sa vidéo ; un son, une technique de montage ou une
 * expression relevés SUR une vidéo ou une page de classement ne doivent pas prendre la clé de cette page
 * (sinon tous les sons du même classement, ou la vidéo et sa technique, se confondraient).
 */
export function cleElement(type: string, u: string, titre: string): string {
  const k = cleCanonique(u, type);
  if (type === "video") return k;
  if (type === "son" && k.startsWith("ttson:")) return k;
  if (k.startsWith("yt:") || k.startsWith("tt:") || ["son", "montage", "expression"].includes(type)) return `${type}:${slug(titre)}`;
  return k;
}

export const slug = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

export interface ResultatAjout {
  cle: string;
  nouveau: boolean;
  element: Element;
}

/** Ajoute ou met à jour un élément. Un doublon n'est jamais recréé : on fusionne ses nouveaux relevés et analyses. */
export function ajouterElement(b: Base, entree: ElementEntree, maintenant = new Date(), collecte?: Element["collecte"]): ResultatAjout {
  const e = ElementSchema.parse(entree);
  const cle = e.cle ?? cleElement(e.type, e.url, e.titre);
  const existant = b.elements[cle];
  const jour = aujourdhui(maintenant);
  const vu_le = maintenant.toISOString();
  if (!existant) {
    const el: Element = { ...e, cle, date_decouverte: e.date_decouverte ?? jour, vu_le, statut: e.statut ?? "emergent", proposes: [], ...(collecte ? { collecte } : {}) };
    finaliser(el, maintenant, e.statut !== undefined);
    b.elements[cle] = el;
    return { cle, nouveau: true, element: el };
  }
  const el: Element = {
    ...existant,
    // les champs fournis complètent ou corrigent l'existant ; rien n'est effacé par un champ absent
    ...Object.fromEntries(Object.entries(e).filter(([k, v]) => v !== undefined && !["releves", "videos_exemples", "etiquettes", "cle", "date_decouverte"].includes(k) && !(Array.isArray(v) && v.length === 0))),
    cle,
    date_decouverte: existant.date_decouverte,
    vu_le,
    releves: fusionnerReleves(existant.releves, e.releves),
    videos_exemples: [...new Set([...existant.videos_exemples, ...e.videos_exemples])],
    etiquettes: [...new Set([...existant.etiquettes, ...e.etiquettes])],
    proposes: existant.proposes ?? [],
  } as Element;
  finaliser(el, maintenant, e.statut !== undefined);
  b.elements[cle] = el;
  return { cle, nouveau: false, element: el };
}

function finaliser(el: Element, maintenant: Date, statutImpose: boolean) {
  if (!statutImpose || el.statut === undefined) el.statut = statutCalcule(el, maintenant);
  if (el.notes) el.score = scorer(el.notes, el, maintenant).total;
}

export function fusionnerReleves(a: Releve[], b: Releve[]): Releve[] {
  const parCle = new Map<string, Releve>();
  for (const r of [...a, ...b]) parCle.set(`${r.date.slice(0, 13)}|${r.source}`, r); // un relevé par heure et par source
  return [...parCle.values()].sort((x, y) => x.date.localeCompare(y.date)).slice(-MAX_RELEVES);
}

/** Recalcule les statuts et déplace dans les archives les éléments obsolètes depuis plus de 30 jours. */
export function entretenir(b: Base, maintenant = new Date(), dir = VIRAL_DIR): { obsoletes: number; archives: number } {
  let obsoletes = 0;
  const aArchiver: Element[] = [];
  for (const el of Object.values(b.elements)) {
    const avant = el.statut;
    el.statut = statutCalcule(el, maintenant) === "obsolete" ? "obsolete" : el.statut;
    if (el.statut === "obsolete" && avant !== "obsolete") obsoletes++;
    const ageJ = (maintenant.getTime() - Date.parse(el.vu_le)) / 86_400_000;
    const decouvertJ = (maintenant.getTime() - Date.parse(el.date_decouverte)) / 86_400_000;
    // Vidéo ramassée par la collecte automatique, jamais analysée ni notée : archivée après 15 jours de suivi
    const brute = el.type === "video" && el.collecte && !el.analyse && !el.notes && decouvertJ > 15;
    if ((el.statut === "obsolete" && ageJ > 30) || brute) aArchiver.push(el);
  }
  for (const el of aArchiver) {
    const f = fichier(path.join(dir, "archives"), `${el.vu_le.slice(0, 7)}.json`);
    const arch = lire<Record<string, Element>>(f, {});
    arch[el.cle] = el;
    ecrire(f, arch);
    delete b.elements[el.cle];
  }
  return { obsoletes, archives: aArchiver.length };
}

/** Recherche plein texte (titre, résumé, catégorie de son, étiquettes, contexte), archives comprises si demandé. */
export function chercher(b: Base, texte: string, o: { univers?: string; type?: string; archives?: boolean; dir?: string } = {}): Element[] {
  const mots = slug(texte).split("-").filter(Boolean);
  let tous = Object.values(b.elements);
  if (o.archives) {
    const d = path.join(o.dir ?? VIRAL_DIR, "archives");
    for (const f of fs.existsSync(d) ? fs.readdirSync(d) : []) tous = tous.concat(Object.values(lire<Record<string, Element>>(path.join(d, f), {})));
  }
  return tous
    .filter((e) => (!o.univers || e.univers === o.univers) && (!o.type || e.type === o.type))
    .filter((e) => {
      const foin = slug([e.titre, e.resume, e.categorie_son, e.contexte_usage, e.createur, ...e.etiquettes, ...(e.analyse?.mecanismes ?? [])].filter(Boolean).join(" "));
      return mots.every((m) => foin.includes(m));
    })
    .sort((a, b2) => (b2.score ?? -1) - (a.score ?? -1) || b2.vu_le.localeCompare(a.vu_le));
}

/* ---------- Concepts (adaptations) ---------- */

export const chargerConcepts = (dir = VIRAL_DIR) => lire<Record<string, Concept>>(fichier(dir, "concepts.json"), {});
export const sauverConcepts = (c: Record<string, Concept>, dir = VIRAL_DIR) => ecrire(fichier(dir, "concepts.json"), c);

export function ajouterConcept(c: Record<string, Concept>, entree: ConceptEntree, b: Base, maintenant = new Date()): { id: string; nouveau: boolean; alerte?: string } {
  const x = ConceptSchema.parse(entree);
  if (!b.elements[x.source_cle]) throw new Error(`concept « ${x.titre} » : source ${x.source_cle} absente de la bibliothèque (ajoute d'abord l'élément)`);
  const id = x.id ?? `${aujourdhui(maintenant)}-${slug(x.titre).slice(0, 40)}-${x.variante.toLowerCase()}`;
  // Anti-doublon : même titre (normalisé) déjà proposé = on ne le recrée pas
  const meme = Object.values(c).find((k) => slug(k.titre) === slug(x.titre) && k.id !== id);
  if (meme) return { id: meme.id, nouveau: false, alerte: `déjà proposé le ${meme.cree_le} (${meme.id})` };
  const nouveau = !c[id];
  c[id] = { ...(c[id] ?? {}), ...x, id, cree_le: c[id]?.cree_le ?? aujourdhui(maintenant), statut: c[id]?.statut ?? "propose" };
  return { id, nouveau };
}

/* ---------- Performances (nos vidéos) ---------- */

export const chargerPerformances = (dir = VIRAL_DIR) => lire<Performance[]>(fichier(dir, "performances.json"), []);
export function ajouterPerformance(liste: Performance[], p: unknown): Performance[] {
  const x = PerformanceSchema.parse(p);
  const cle = (q: Performance) => `${q.url ?? slug(q.video)}|${q.releve_le}`;
  return [...liste.filter((q) => cle(q) !== cle(x)), x].sort((a, c) => a.releve_le.localeCompare(c.releve_le) || a.video.localeCompare(c.video));
}
export const sauverPerformances = (l: Performance[], dir = VIRAL_DIR) => ecrire(fichier(dir, "performances.json"), elaguerPerformances(l));

/** Garde, par vidéo, les relevés des 21 derniers jours et toujours le plus récent (le fichier ne grossit pas sans fin). */
export function elaguerPerformances(l: Performance[], maintenant = new Date()): Performance[] {
  const limite = new Date(maintenant.getTime() - 21 * 86_400_000).toISOString().slice(0, 10);
  const dernier = new Map<string, string>();
  for (const p of l) {
    const k = p.url ?? slug(p.video);
    if ((dernier.get(k) ?? "") < p.releve_le) dernier.set(k, p.releve_le);
  }
  return l.filter((p) => p.releve_le >= limite || dernier.get(p.url ?? slug(p.video)) === p.releve_le);
}

/** Dernier relevé de chaque vidéo. */
export function derniersReleves(l: Performance[]): Performance[] {
  const m = new Map<string, Performance>();
  for (const p of l) {
    const k = p.url ?? slug(p.video);
    const q = m.get(k);
    if (!q || q.releve_le <= p.releve_le) m.set(k, { ...q, ...p, mecanismes: p.mecanismes.length ? p.mecanismes : (q?.mecanismes ?? []) });
  }
  return [...m.values()];
}
