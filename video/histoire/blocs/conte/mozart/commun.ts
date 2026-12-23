/**
 * MOZART — boîte à outils commune aux six lieux : le même Wolfgang à tous les âges (habit ROUGE CERISE à boutons d'or), sa sœur Nannerl (toujours en BLEU),
 * et les deux fils rouges du film : les NOTES DE LUMIÈRE (or = lui, bleu = elle) et LA PLACE À CÔTÉ (`banquette` à deux coussins, un rouge, un bleu).
 * Personnages en blocs stylisés, aucune ressemblance recherchée. Échelle : adulte 1 (≈ 2,9 u), 3 ans 0,46, 6 ans 0,6, 11 ans 0,74, 13 ans 0,82. PUR (textures : toile.ts).
 */
import { acteur, F, personnage, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, k01, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { femme, jupeLongue, point } from "../curie/commun";
import { archet, violon } from "../einstein/commun";
import { bougie, lampeBougie, plumeOie, roue } from "../leonard/commun";
import { BLEU, OR, texPartition } from "./toile";

export { acteur, F, personnage, paume, femme, jupeLongue, point, archet, violon, bougie, lampeBougie, plumeOie, roue, OR, BLEU };
export type { ActeurM, Face };
type Sq = Parameters<NonNullable<ActeurM["plus"]>>[1];

// ------------------------------------------------------------------ Personnages
const m = { peau: "#F4D2B4", iris: "#4A78B0", mhaut: "tissu" as Fam, c2: "#F0C452", bas: "#F2E6D0", pied: "#26202A" };
const CERISE = "#C8283E";
export const WOLF = {
  /** 3 ans : robe de petit garçon blanche et rouge, cheveux clairs */ bebe: { ...m, poil: "#D8A868", coupe: "boucles", tenue: "pull", haut: "#F2E8D8", bas: "#F2E8D8", c2: CERISE, jupe: "#F2E8D8", court: true } as Style,
  /** 5 et 6 ans : petit habit cerise, perruque poudrée trop grande possible (`perruque`) */ petit: { ...m, poil: "#D8A868", coupe: "court", tenue: "veste", haut: CERISE } as Style,
  /** 13 à 17 ans, l'Italie */ ado: { ...m, poil: "#D2A060", coupe: "queue", tenue: "veste", haut: CERISE } as Style,
  /** 21 à 25 ans, Salzbourg, Paris : le même habit, usé */ jeune: { ...m, poil: "#CC9A5A", coupe: "queue", tenue: "veste", haut: "#A83244", bas: "#D8CAB2" } as Style,
  /** 25 à 32 ans, Vienne : habit neuf, cheveux poudrés */ vienne: { ...m, poil: "#F4F0EA", coupe: "queue", tenue: "veste", haut: "#D8263C" } as Style,
  /** 32 à 35 ans : cernes, habit passé, cheveux qui se défont */ fin: { ...m, poil: "#C89A62", coupe: "queue", tenue: "veste", haut: "#8E3440", bas: "#C8BCA8" } as Style,
  /** au lit : chemise blanche */ chemise: { ...m, poil: "#C89A62", coupe: "long", tenue: "chemise", haut: "#FBF7EE", bas: "#EFE8DA", c2: "#FFFFFF" } as Style,
};
export const NAN = {
  /** 7 ans : robe bleue, ruban bleu */ petite: { peau: "#F6D6BA", iris: "#3E6AA8", poil: "#C48A4E", coupe: "couettes", tenue: "robe", mhaut: "tissu", haut: "#4A8AD8", bas: "#4A8AD8", jupe: "#4A8AD8", pied: "#F2ECE0", c2: "#FFFFFF", c3: "#2E5EA8" } as Style,
  /** 11 ans, la tournée ; 18 ans à la fenêtre ; `femme()` */ grande: { peau: "#F6D6BA", iris: "#3E6AA8", poil: "#C48A4E", coupe: "chignon", tenue: "pull", mhaut: "tissu", haut: "#3E7ACA", bas: "#366EBA", pied: "#F2ECE0", c2: "#FFFFFF" } as Style,
};
export const ECH = { trois: 0.46, cinq: 0.56, six: 0.6, sept: 0.64, onze: 0.74, treize: 0.82, dixhuit: 0.95, adulte: 1 };
export const GENS = {
  /** Léopold : habit brun, perruque grise, sévère et fier */ pere: { peau: "#EFC8A4", iris: "#5A4632", poil: "#D8D4CC", coupe: "queue", tenue: "veste", mhaut: "tissu", haut: "#6A4A34", bas: "#3A3230", pied: "#1E1A1C", c2: "#D8B064" } as Style,
  /** Anna Maria, la maman : `femme()` */ mere: { peau: "#F4D0B0", iris: "#5A7A5A", poil: "#8A5E38", coupe: "chignon", tenue: "pull", mhaut: "tissu", haut: "#6E9A6A", bas: "#628C5E", pied: "#3A2E28", c2: "#FFFFFF" } as Style,
  /** l'archevêque Colloredo : violet, froid, jamais ridicule ; `femme()` (longue robe) */ colloredo: { peau: "#EBCAAC", iris: "#4A5A6A", poil: "#ECE8E0", coupe: "court", tenue: "pull", mhaut: "tissu", haut: "#5E2E78", bas: "#54286C", pied: "#2A1E30", c2: "#FFFFFF", carrure: 1.12 } as Style,
  /** gardes et domestiques en livrée */ livree: { peau: "#EBC2A0", iris: "#4A3A2E", poil: "#F0ECE4", coupe: "queue", tenue: "veste", mhaut: "tissu", haut: "#3E4A5E", bas: "#E8DCC4", pied: "#1E1A1C", c2: "#C8CCD4" } as Style,
  /** l'empereur : habit blanc et or, `cordon` rouge */ empereur: { peau: "#F2CEAE", iris: "#4A7AB0", poil: "#F6F2EC", coupe: "queue", tenue: "veste", mhaut: "tissu", haut: "#F2ECDC", bas: "#F2ECDC", pied: "#1E1A1C", c2: "#E8B84A", carrure: 1.06 } as Style,
  /** Constance, la femme de Mozart : jaune soleil, boucles brunes ; `femme()` */ constance: { peau: "#F2CCAA", iris: "#3E2E22", poil: "#4A3024", coupe: "boucles", tenue: "pull", mhaut: "tissu", haut: "#F0C04A", bas: "#E4B23E", pied: "#F2ECE0", c2: "#FFFFFF" } as Style,
  /** Sophie, la petite sœur de Constance : rose pâle ; `femme()` */ sophie: { peau: "#F4D0B0", iris: "#4A6A5A", poil: "#7A4E30", coupe: "tresses", tenue: "pull", mhaut: "tissu", haut: "#E8A0B0", bas: "#DC92A4", pied: "#F2ECE0", c2: "#FFFFFF" } as Style,
  /** Haydn : bleu nuit, bon sourire */ haydn: { peau: "#E8BC96", iris: "#5A4632", poil: "#E4E0D8", coupe: "carre", tenue: "veste", mhaut: "tissu", haut: "#2E4A7A", bas: "#E8DCC4", pied: "#1E1A1C", c2: "#C8CCD4" } as Style,
  /** Da Ponte, le poète : noir, écharpe rouge sombre */ daponte: { peau: "#E4B48C", iris: "#2A201A", poil: "#1E1A1A", coupe: "long", tenue: "veste", mhaut: "tissu", haut: "#2A2830", bas: "#2A2830", pied: "#1E1A1C", c2: "#A83244" } as Style,
  /** Salieri : vert profond, élégant ; jamais méchant */ salieri: { peau: "#E4B48C", iris: "#3A2A20", poil: "#EAE6DE", coupe: "queue", tenue: "veste", mhaut: "tissu", haut: "#2E6A54", bas: "#E8DCC4", pied: "#1E1A1C", c2: "#D8B064" } as Style,
  /** le fils de Bach, à Londres */ bach: { peau: "#EBC09A", iris: "#3E6A8A", poil: "#F0ECE4", coupe: "carre", tenue: "veste", mhaut: "tissu", haut: "#7A5AA0", bas: "#E8DCC4", pied: "#1E1A1C", c2: "#D8B064", carrure: 1.12 } as Style,
};
/** Public et passants : hommes en habit (`habit`), dames avec `femme`. À piocher avec `alea`. */
export const FOULE = { haut: ["#7A9AC0", "#B87A8A", "#8AA878", "#C89A5A", "#8A78A8", "#5E8A8E", "#A85A4E", "#D8C8A0"], poil: ["#F4F0EA", "#E8E2D8", "#F6F2EC", "#8A5E38", "#4A3024"], peau: ["#F4D2B4", "#EBC09A", "#F6D8C0", "#DCAA80"] };

/** Basques de l'habit, bas blancs, boucles de souliers, jabot de dentelle : à appeler dans `plus`, ou utiliser `monsieur()`. `vent` 0..1 soulève les basques. */
export function habit(L: ListeO, sq: Sq, st: Style, T: number, assis = false, vent = 0.1): void {
  for (const g of [sq.genouG, sq.genouD]) { bx(L, [0, -0.15, 0], [0.413, 0.36, 0.418], "#FBF8F0", "laine", undefined, g, undefined, false); bx(L, [0, 0.03, 0], [0.43, 0.06, 0.44], st.c2 ?? OR, "metal", undefined, g, undefined, false); }
  for (const p of [sq.piedG, sq.piedD]) bx(L, [0, 0.04, 0.2], [0.18, 0.05, 0.13], "#F0C452", "metal", [0.1, 0, 0], p, undefined, false);
  bx(L, [0, 0.9, 0.31], [0.34, 0.12, 0.1], "#FFFFFF", "tissu", undefined, sq.torse, undefined, false); for (let i = 0; i < 3; i++) bx(L, [0, 0.78 - i * 0.11, 0.325 + 0.01 * i], [0.26 - 0.05 * i, 0.12, 0.05], i % 2 ? "#F4EEE2" : "#FFFFFF", "tissu", [0.12, 0, 0], sq.torse, undefined, false);
  if (assis) { bx(L, [0, -0.02, -0.38], [0.98, 0.34, 0.14], st.haut, "tissu", [-0.3, 0, 0], sq.bassin, undefined, false); return; }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) bx(L, [s * 0.27, -0.2 - i * 0.32, -0.27 - (0.05 + 0.2 * vent) * i - 0.02 * Math.sin(T * 3 + s)], [0.46, 0.36, 0.1], st.haut, "tissu", [-0.1 - 0.35 * vent * (i + 1), 0, s * 0.03], sq.bassin, undefined, false);
}
/** Tout homme du film : habit à basques, bas blancs, jabot. `assis` quand il est assis. */
export function monsieur(id: string, p: V3, ry: number, ech: number, pose: Pose, st: Style, face: Face, o: Partial<ActeurM> & { rx?: number; assis?: boolean; vent?: number } = {}): ActeurM {
  const { assis, vent, plus, ...r } = o;
  return acteur(id, p, ry, ech, pose, st, face, { ...r, plus: (L, sq, T) => { habit(L, sq, st, T, assis, vent); plus?.(L, sq, T); } });
}
/** Perruque poudrée à rouleaux, nœud noir (par-dessus une coupe courte). `e` > 1 = trop grande pour l'enfant (gag) ; `tombe` 0..1 = glisse sur les yeux. */
export function perruque(L: ListeO, sq: Sq, e = 1.06, tombe = 0, c = "#FAF7F0"): void {
  const H = tr(sq.tete, [0, 0.42 - 0.1 * tombe, 0.05 * tombe], [0.24 * tombe, 0, 0.06 * tombe], e), B = (q: V3, s: V3, r?: V3, k = c, f: Fam = "laine") => bx(L, q, s, k, f, r, H, undefined, false);
  B([0, 0.47, -0.02], [0.9, 0.24, 0.92]); B([0, 0.36, 0.4], [0.84, 0.16, 0.16]); B([0, 0.05, -0.44], [0.88, 0.8, 0.14]);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cy(L, [s * 0.5, 0.18 - i * 0.2, -0.08], [0.19, 0.56, 0.19], i % 2 ? "#F0EBE0" : c, "laine", [PI / 2, 0, 0], H, undefined, false);
  B([0, -0.4, -0.52], [0.22, 0.5, 0.18], [0.12, 0, 0]); B([0, -0.2, -0.58], [0.4, 0.14, 0.08], undefined, "#1E1A1C", "tissu");
}
/** Grand cordon et étoile d'or de l'empereur. */
export function cordon(L: ListeO, sq: Sq, c = "#C8283E"): void { bx(L, [0, 0.5, 0.325], [0.2, 1.06, 0.03], c, "tissu", [0, 0, 0.62], sq.torse, undefined, false); cy(L, [0.24, 0.62, 0.36], [0.2, 0.04, 0.2], "#F6D97A", "metal", [PI / 2, 0, 0], sq.torse, undefined, false); }
/** Croix et mozette de l'archevêque (dans `plus`, par-dessus `femme`). */
export function mozette(L: ListeO, sq: Sq): void { bx(L, [0, 0.8, 0], [1.24, 0.42, 0.78], "#6E3A8A", "tissu", undefined, sq.torse, undefined, false); bx(L, [0, 0.42, 0.36], [0.07, 0.3, 0.05], "#F0C452", "metal", undefined, sq.torse, undefined, false); bx(L, [0, 0.47, 0.36], [0.2, 0.07, 0.05], "#F0C452", "metal", undefined, sq.torse, undefined, false); bx(L, [0, 0.93, -0.02], [0.52, 0.1, 0.52], "#6E3A8A", "tissu", undefined, sq.tete, undefined, false); }

// ------------------------------------------------------------------ Fil rouge n°1 : LES NOTES DE LUMIÈRE (or = Wolfgang, bleu = Nannerl)
/** Une note en volume ; `M` = tête de la note. `e` ≈ 0,4 à 3. `type` 0 = noire, 1 = croche, 2 = deux croches liées. */
export function note(L: ListeO, M: M4, c = OR, e = 1, lum = 1.4, type = 0): void {
  const N = tr(M, [0, 0, 0], undefined, e), k: Fam = lum > 0 ? "lum" : "metal", u = lum > 0 ? lum : undefined, tete = (x: number, y: number) => sp(L, [x, y, 0], [0.25, 0.18, 0.12], c, k, [0, 0, 0.35], N, u), h = (x: number, y: number) => bx(L, [x + 0.105, y + 0.3, 0], [0.035, 0.6, 0.035], c, k, undefined, N, u, false);
  tete(0, 0); h(0, 0); if (type === 1) bx(L, [0.2, 0.5, 0], [0.2, 0.07, 0.035], c, k, [0, 0, -0.7], N, u, false); if (type === 2) { tete(0.42, 0.08); h(0.42, 0.08); bx(L, [0.315, 0.64, 0], [0.45, 0.09, 0.035], c, k, [0, 0, 0.19], N, u, false); }
}
/**
 * Des notes qui coulent de `A` vers `B` à partir de `t0` : le son devient visible. `n` notes en vol, `duree` s de trajet, `arc` hauteur du vol, `ecart` dispersion.
 * `k` 0..1 = force (0 = silence : plus rien). Les notes naissent petites, grandissent, s'éteignent à l'arrivée.
 */
export function flotNotes(L: ListeO, T: number, t0: number, A: V3, B: V3, o: { c?: string; n?: number; duree?: number; arc?: number; ecart?: number; e?: number; k?: number; lum?: number; g?: number } = {}): void {
  const { c = OR, n = 9, duree = 2.4, arc = 0.8, ecart = 0.5, e = 0.5, k = 1, lum = 1.4, g = 0 } = o; if (T < t0 || k < 0.02) return;
  for (let i = 0; i < n; i++) { const w = (T - t0) / duree - i / n; if (w < 0) continue; const u = w % 1, tour = Math.floor(w), s = i * 7 + tour * 13 + g, q = Math.sin(PI * Math.min(1, u * 1.02)), y = Math.sin(PI * u) * arc; const p: V3 = [A[0] + (B[0] - A[0]) * u + (alea(s) - 0.5) * 2 * ecart * u, A[1] + (B[1] - A[1]) * u + y + (alea(s + 3) - 0.5) * ecart * u, A[2] + (B[2] - A[2]) * u + (alea(s + 5) - 0.5) * 2 * ecart * u]; note(L, tr(null, p, [0, 0.5 * Math.sin(T * 1.3 + s), 0.25 * Math.sin(T * 2.1 + s)]), c, e * k * Math.pow(q, 0.6), lum, s % 3); }
}
/** Feuille de musique ; `M` = milieu, musique vers +z. `k` = part écrite. 0,6 x 0,8 u pour e = 1. */
export function partition(L: ListeO, M: M4, k = 1, g = 0, e = 1, o: { col?: string; coupe?: boolean; titre?: string } = {}): void { bx(L, [0, 0, 0], [0.62 * e, 0.82 * e, 0.012 * e], "#F4E8CC", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.0085 * e], [0.6 * e, 0.8 * e], texPartition(k, g, o), { M }); }
/** Pile de partitions sur une table ; `p` = dessous. */
export function pile(L: ListeO, p: V3, n = 8, g = 0, e = 1): void { for (let i = 0; i < n; i++) bx(L, [p[0] + (alea(i + g) - 0.5) * 0.07 * e, p[1] + 0.02 * e + i * 0.036 * e, p[2] + (alea(i * 3 + g) - 0.5) * 0.07 * e], [0.8 * e, 0.034 * e, 0.6 * e], i % 2 ? "#F4E8CC" : "#E8D8B4", "papier", [0, (alea(i * 5 + g) - 0.5) * 0.3, 0], null, undefined, false); }

// ------------------------------------------------------------------ Fil rouge n°2 : LA PLACE À CÔTÉ, et l'instrument
/** Banquette à deux places, coussin rouge à droite de l'instrument (lui), bleu à gauche (elle). `M` = sol, milieu ; le musicien regarde vers -z. `h` = hauteur d'assise. */
export function banquette(L: ListeO, M: M4, h = 0.5, l = 2.1): void {
  for (const s of [-1, 1]) { for (const z of [-0.24, 0.24]) bx(L, [s * (l / 2 - 0.12), h / 2 - 0.06, z], [0.1, h - 0.12, 0.1], "#8A5A30", "bois", undefined, M, undefined, false); bx(L, [s * l * 0.245, h - 0.03, 0], [l * 0.46, 0.1, 0.58], s > 0 ? CERISE : "#3E7ACA", "tissu", undefined, M, undefined, false); }
  bx(L, [0, h - 0.12, 0], [l, 0.09, 0.62], "#9A6838", "bois", undefined, M, undefined, "banquette");
}
/**
 * Clavecin (ou piano de Vienne) : `M` = sol, sous le milieu du clavier ; le musicien est assis en +z et regarde vers -z ; la caisse file vers -z (2,9 u).
 * `h` = hauteur des touches ; `appui(i)` 0..1 = touche i (0..20) enfoncée ; `c` = bois, `c2` = filet ; `couv` 0..1 = couvercle ouvert. Renvoie le pupitre (partition posée : `partition(L, pup, …)`) et le milieu du clavier.
 */
export function clavecin(L: ListeO, M: M4, o: { h?: number; appui?: (i: number) => number; c?: string; c2?: string; couv?: number; e?: number } = {}): { pupitre: M4; clavier: V3; touche: (i: number) => V3 } {
  const { h = 1.18, appui = () => 0, c = "#A8623A", c2 = "#F0C452", couv = 1, e = 1 } = o, N = tr(M, [0, 0, 0], undefined, e), H = h / e;
  for (const [x, z] of [[-1.05, 0.1], [1.05, 0.1], [-0.92, -2.4], [0.2, -1.7]] as const) { bx(L, [x, (H - 0.3) / 2, z], [0.15, H - 0.3, 0.15], c, "bois", undefined, N, undefined, "pied de clavecin"); bx(L, [x, 0.06, z], [0.22, 0.12, 0.22], c2, "metal", undefined, N, undefined, false); }
  bx(L, [0, H - 0.18, -0.2], [2.5, 0.26, 1.1], c, "bois", undefined, N, undefined, "clavecin"); bx(L, [0, H - 0.05, 0.33], [2.5, 0.06, 0.05], c2, "metal", undefined, N, undefined, false);
  const n = 7; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, w = 2.4 * (1 - 0.72 * u * u); bx(L, [-1.25 + w / 2, H - 0.06, -0.75 - 2.1 * u], [w, 0.42, 0.32], c, "bois", undefined, N, undefined, "clavecin"); bx(L, [-1.25 + w / 2, H + 0.16, -0.75 - 2.1 * u], [w - 0.12, 0.02, 0.3], "#E8C890", "bois", undefined, N, undefined, false); bx(L, [-1.25 + w - 0.01, H - 0.06, -0.75 - 2.1 * u], [0.03, 0.06, 0.3], c2, "metal", undefined, N, undefined, false); for (let j = 0; j < 3; j++) bx(L, [-1.1 + j * 0.24 + 0.1 * (i % 2), H + 0.19, -0.75 - 2.1 * u], [0.008, 0.008, 0.32], "#F6E8B0", "metal", undefined, N, undefined, false); }
  for (const s of [-1, 1]) bx(L, [s * 1.19, H + 0.03, 0.05], [0.12, 0.26, 0.6], c, "bois", undefined, N, undefined, false); bx(L, [0, H + 0.17, -0.3], [2.5, 0.42, 0.08], c, "bois", undefined, N, undefined, false);
  for (let i = 0; i < 21; i++) { const x = -1.05 + i * 0.105, d = 0.045 * borne(appui(i)); bx(L, [x, H - 0.02 - d, 0.06], [0.096, 0.07, 0.5], d > 0.01 ? "#5A3E30" : "#33251F", "lisse", undefined, N, undefined, false); if (i % 7 !== 2 && i % 7 !== 6 && i < 20) bx(L, [x + 0.052, H + 0.035 - d * 0.5, -0.06], [0.055, 0.06, 0.28], "#F6EEDC", "lisse", undefined, N, undefined, false); }
  if (couv > 0.02) { const K = tr(N, [-1.25, H + 0.17, -0.7], [0, 0, 1.05 * couv]); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, w = 2.4 * (1 - 0.72 * u * u); bx(L, [w / 2, 0.02, -2.1 * u], [w, 0.05, 0.31], i % 2 ? "#E0A24A" : "#E8AE58", "bois", undefined, K, undefined, false); } tube(L, pt(N, [0.55, H + 0.16, -0.9]), pt(K, [1.55, 0, -0.2]), 0.04 * e, c2, "metal"); }
  const P = tr(N, [0, H + 0.66, -0.36], [-0.22, 0, 0]); bx(L, [0, -0.06, -0.03], [1.5, 0.74, 0.04], c, "bois", undefined, P, undefined, false); bx(L, [0, -0.42, 0.04], [1.5, 0.05, 0.14], c2, "metal", undefined, P, undefined, false);
  return { pupitre: tr(P, [0, 0.0, 0.02]), clavier: pt(N, [0, H + 0.04, 0.12]), touche: (i) => pt(N, [-1.05 + i * 0.105, H + 0.04, 0.12]) };
}
/** Clarinette ; `M` = milieu du tube, bec vers +y, pavillon vers -y. */
export function clarinette(L: ListeO, M: M4, e = 1): void { const N = tr(M, [0, 0, 0], undefined, e); cy(L, [0, 0, 0], [0.09, 1.1, 0.09], "#6A3E24", "bois", undefined, N, undefined, false); cy(L, [0, 0.6, 0], [0.06, 0.16, 0.06], "#2A2024", "lisse", undefined, N, undefined, false); cy(L, [0, -0.6, 0], [0.22, 0.12, 0.22], "#F4ECD8", "lisse", undefined, N, undefined, false); for (let i = 0; i < 6; i++) sp(L, [0, 0.34 - i * 0.13, 0.05], [0.05, 0.05, 0.03], "#E0C070", "metal", undefined, N); for (const y of [0.42, 0.0, -0.42]) cy(L, [0, y, 0], [0.11, 0.05, 0.11], "#F4ECD8", "lisse", undefined, N, undefined, false); }

// ------------------------------------------------------------------ Voyages et théâtre
/** Cheval de voiture ; `M` = sol, sous le ventre, tête vers +z. `phase` = pas (rad), `trot` 0..1. */
export function cheval(L: ListeO, M: M4, phase = 0, trot = 0, c = "#8A5A34", e = 1): void {
  const N = tr(M, [0, 0.06 * trot * Math.abs(Math.sin(phase)), 0], undefined, e), B = (q: V3, s: V3, k = c, r?: V3, P: M4 = N) => bx(L, q, s, k, "tissu", r, P, undefined, false);
  B([0, 1.72, 0], [0.82, 0.86, 2.0]); B([0, 1.86, -0.86], [0.78, 0.7, 0.5]); const C = tr(N, [0, 2.0, 0.9], [0.55 + 0.05 * Math.sin(phase * 2), 0, 0]); B([0, 0.48, 0], [0.46, 1.2, 0.56], c, undefined, C); B([0, 0.56, -0.32], [0.16, 1.2, 0.18], "#2E221C", undefined, C);
  const H = tr(C, [0, 1.05, 0.12], [0.62, 0, 0]); B([0, 0.1, 0.3], [0.44, 0.44, 0.98], c, undefined, H); B([0, 0.05, 0.76], [0.36, 0.32, 0.24], "#4A3226", undefined, H); for (const s of [-1, 1]) { B([s * 0.14, 0.42, -0.08], [0.12, 0.26, 0.1], c, undefined, H); sp(L, [s * 0.23, 0.18, 0.2], [0.05, 0.11, 0.11], "#1E1816", "lisse", undefined, H); }
  for (const [x, z, d] of [[-0.26, 0.72, 0], [0.26, 0.72, PI], [-0.26, -0.78, PI], [0.26, -0.78, 0]] as const) { const a = 0.55 * trot * Math.sin(phase + d), J = tr(N, [x, 1.4, z], [a, 0, 0]); B([0, -0.32, 0], [0.28, 0.76, 0.32], c, undefined, J); const G = tr(J, [0, -0.7, 0], [0.8 * trot * Math.max(0, Math.sin(phase + d + 1.2)), 0, 0]); B([0, -0.3, 0], [0.2, 0.6, 0.22], "#5E3E28", undefined, G); B([0, -0.62, 0.02], [0.26, 0.14, 0.3], "#2A201C", undefined, G); }
  const Q = tr(N, [0, 2.08, -1.1], [-0.5 - 0.25 * trot + 0.06 * Math.sin(phase), 0, 0]); B([0, -0.42, 0], [0.2, 0.95, 0.2], "#2E221C", undefined, Q);
}
/** Berline de voyage ; `M` = sol, milieu, avant vers +z. `tour` = angle des roues, `bal` = balancement. Portières vitrées de chaque côté : on voit dedans (assise à y = 1,35, deux banquettes face à face en z = ±0,55). `sansCote` retire le panneau côté +x pour filmer l'intérieur. */
export function berline(L: ListeO, M: M4, tour = 0, bal = 0, o: { c?: string; sansCote?: boolean; malles?: boolean } = {}): M4 {
  const { c = "#2E4A6A", sansCote = false, malles = true } = o;
  for (const [z, r] of [[1.55, 0.5], [-1.55, 0.72]] as const) { for (const s of [-1, 1]) roue(L, tr(M, [s * 0.98, r, z], [0, PI / 2, 0]), r, tour / r, "#C8923A"); tube(L, pt(M, [-0.98, r, z]), pt(M, [0.98, r, z]), 0.1, "#4A3222", "bois"); }
  bx(L, [0, 0.74, 0], [0.24, 0.16, 3.3], "#4A3222", "bois", undefined, M, undefined, false);
  const N = tr(M, [0, 0.03 * Math.sin(bal * 1.7), 0], [0.02 * Math.sin(bal), 0, 0.03 * Math.sin(bal * 0.8)]), B = (q: V3, s: V3, k = c, f: Fam = "lisse", r?: V3) => bx(L, q, s, k, f, r, N, undefined, false);
  B([0, 0.98, 0], [1.7, 0.14, 2.2]); B([0, 2.98, 0], [1.86, 0.16, 2.4], "#26222A", "cuir"); for (const z of [-1.08, 1.08]) { B([0, 1.4, z], [1.7, 0.84, 0.08]); B([0, 2.76, z], [1.7, 0.3, 0.08]); for (const s of [-1, 1]) B([s * 0.72, 2.2, z], [0.26, 0.9, 0.08]); }
  for (const s of [-1, 1]) { if (s > 0 && sansCote) continue; B([s * 0.84, 1.4, 0], [0.07, 0.84, 2.16]); B([s * 0.84, 2.76, 0], [0.07, 0.3, 2.16]); for (const z of [-0.94, -0.36, 0.36, 0.94]) B([s * 0.84, 2.2, z], [0.07, 0.9, 0.24]); B([s * 0.885, 1.4, 0], [0.02, 0.5, 0.5], "#F0C452", "metal"); B([s * 0.885, 1.4, 0], [0.03, 0.42, 0.42]); }
  for (const z of [-0.72, 0.72]) { B([0, 1.18, z], [1.56, 0.32, 0.56], "#7A2A36", "cuir"); B([0, 1.78, z * 1.36], [1.56, 0.84, 0.1], "#8E3442", "cuir"); }
  B([0, 1.72, 1.62], [1.3, 0.12, 0.6], "#4A3222", "bois"); if (malles) { B([-0.3, 3.24, -0.4], [0.9, 0.36, 0.7], "#8A5A30", "cuir"); B([0.45, 3.2, 0.4], [0.6, 0.28, 0.6], "#6A4426", "cuir"); }
  return N;
}
/** Rideau de scène rouge ; `p` = sol, milieu, plan xy ; `ouvert` 0..1. */
export function rideauScene(L: ListeO, p: V3, l: number, h: number, ouvert: number, T: number, c = "#A8202E"): void {
  const n = 11, w = (l / 2) * (1 - 0.82 * borne(ouvert)); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = s * (l / 2 - w * (1 - u)); bx(L, [p[0] + x, p[1] + h / 2, p[2] + 0.05 * Math.sin(T * 1.4 + i)], [w / n + 0.03, h, 0.16 + 0.08 * (i % 2)], i % 2 ? c : "#8A1824", "tissu", undefined, null, undefined, false); }
  for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12; bx(L, [p[0] - l / 2 + u * l, p[1] + h - 0.28 - 0.2 * Math.sin(PI * ((u * 3) % 1)), p[2] + 0.18], [l / 12 + 0.02, 0.7, 0.12], c, "tissu", undefined, null, undefined, false); bx(L, [p[0] - l / 2 + u * l, p[1] + h - 0.66 - 0.2 * Math.sin(PI * ((u * 3) % 1)), p[2] + 0.2], [l / 12 + 0.02, 0.08, 0.12], "#F0C452", "metal", undefined, null, undefined, false); }
}
/** Lustre à bougies ; `p` = centre. Renvoie les flammes utiles (le milieu suffit pour une lampe). */
export function lustre(L: ListeO, p: V3, T: number, r = 1, plafond = p[1] + 3, n = 8): V3 {
  tube(L, [p[0], p[1] + 0.3, p[2]], [p[0], plafond, p[2]], 0.035, "#C8923A", "metal"); sp(L, p, [0.3 * r, 0.42 * r, 0.3 * r], "#E8C060", "metal");
  for (let i = 0; i < n; i++) { const a = (i * 2 * PI) / n, q: V3 = [p[0] + Math.cos(a) * r, p[1] + 0.06, p[2] + Math.sin(a) * r]; tube(L, [p[0], p[1] - 0.1, p[2]], q, 0.05, "#E8C060", "metal"); bougie(L, q, T + i, 0.62); for (let j = 0; j < 3; j++) sp(L, [q[0], q[1] - 0.12 - 0.13 * j, q[2]], [0.07, 0.11, 0.07], "#EAF4FF", "verre"); }
  return [p[0], p[1] + 0.2, p[2]];
}
/** Calendrier d'écriture : part écrite 0..1 entre t0 et t1, par à-coups de plume. */
export const ecrit = (T: number, t0: number, t1: number): number => { const u = k01(T, t0, t1); return borne(u + 0.012 * Math.sin(T * 23) * (u > 0 && u < 1 ? 1 : 0)); };
