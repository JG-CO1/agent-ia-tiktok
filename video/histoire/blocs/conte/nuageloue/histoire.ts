/**
 * « Le nuage à louer » (vidéo d'essai test-reel) — le TEMPS : découpage calé sur les mots, événements nommés, places de la petite rue de marché.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts test-reel`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import type { V3 } from "../fleurs/poses";
import { trajet, type Trajet } from "../physique/mouvement";
export { bavarde, dit, f, N, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 4],
  ["s2p1", 1, 0], ["s2p2", 1, 4],
  ["s3p1", 2, 0], ["s3p2", 2, 2],
  ["s4p1", 3, 0],
  ["s5p1", 4, 0], ["s5p2", 4, 9],
  ["s6p1", 5, 0],
  ["s7p1", 6, 0], ["s7p2", 6, 5],
] as const;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

export type Ev = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Ev>();
export const E = (d: Donnees): Ev => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
function calcul(d: Donnees) {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const deluge = f(d, 5, 1) - 0.12;
  return {
    c, fc,
    /** la laisse passe dans la main de Lina */ laisse: c("s2p2") + 0.55,
    /** « t'es p'tit, toi » : il se fige */ ptit: t(d, 2, 8), fige: t(d, 2, 9) + 0.12,
    /** la lèvre du bas avance ; il passe au gris */ levre: t(d, 3, 2) - 0.08, gris: t(d, 3, 4),
    /** première tête qui tourne (puis une tous les dixièmes de seconde) */ tourne: t(d, 4, 1),
    /** il se met à gonfler ; ÉNORME ; il ne rit plus */ gonfle: t(d, 4, 7) - 0.1, enorme: t(d, 4, 9), vacille: t(d, 4, 11) + 0.05,
    /** la musique s'arrête net */ silence: f(d, 4, 11) + 0.12, trop: t(d, 5, 0),
    /** l'averse géante, puis Lina la reçoit sur la tête (second cadre) */ deluge, coup: deluge + 1.0,
    calme: c("s7p1"), quoi: t(d, 6, 11), /** il éternue */ atchoum: f(d, 6, 11) + 0.62, fin: d.fin,
  };
}
/** Temps de l'averse : elle arrive vite, puis le monde ralentit (les gouttes flottent presque), puis tout retombe. Renvoie des secondes « réelles ». */
export function ralenti(d: Donnees, T: number): number {
  const e = E(d), u = T - e.deluge; if (u <= 0) return u;
  const v = (x: number) => (x < 0.2 ? 1 : x < 0.42 ? 1 - ((x - 0.2) / 0.22) * 0.8 : x < 1.75 ? 0.2 : Math.min(1, 0.2 + (x - 1.75) * 3));
  let s = 0; const n = Math.ceil(u / 0.02); for (let i = 0; i < n; i++) s += v(((i + 0.5) * u) / n) * (u / n);
  return s;
}

// ------------------------------------------------------------------ Places : la rue file vers −z et monte vers le ciel ; le soleil est bas, au bout
export const ECH = { lina: 0.8, loueur: 1.0, fleuriste: 0.95, papi: 0.94, dame: 0.93, noe: 0.62, zoe: 0.58, livreur: 1.0 };
/** début de la pente, et pente (u par u) */
export const Z_PENTE = -9, PENTE = 0.13;
export const hSol = (z: number): number => (z < Z_PENTE ? (Z_PENTE - z) * PENTE : 0);
export const L0: V3 = [0, 0, 0];
/** l'étal du loueur (tourné vers le milieu de la rue) ; le loueur devant */
export const ETAL: V3 = [2.75, 0, -2.3], RY_ETAL = -0.55;
export const LOUEUR: V3 = [2.1, 0, -1.23];
/** pendant l'accroche et la balade, le loueur range son étal, hors du chemin */
export const LOUEUR_FOND: V3 = [2.95, 0, -0.95];
/** au milieu de la rue, il voit tout arriver (scènes 5 à 7) */
export const LOUEUR_RUE: V3 = [1.48, 0, -1.9];
export const LINA2: V3 = [0.66, 0, -1.2], LINA3: V3 = [-0.42, 0, 0.35], LINA5: V3 = [0.25, 0, 0.85];
/** les six occupés */
export const BANC: V3 = [-1.85, 0, -3.3], RY_BANC = 0.35;
export const NOE: V3 = [-1.84, 0, -1.5], ZOE: V3 = [-0.94, 0, -2.32], BILLES: V3 = [-1.3, 0, -1.05];
export const DAME: V3 = [0.9, 0, -4.3], LIVREUR: V3 = [-0.95, 0, -5.2];
export const ETAL_F: V3 = [2.15, 0, -5.5], FLEURISTE: V3 = [2.1, 0, -6.55];
/** Lina s'en va fièrement, le nuage au bout de la laisse */
export const jLina = (d: Donnees): Trajet => trajet([[0.72, -1.05], [0.1, 0.3], [-0.12, 1.15]], E(d).c("s3p1") - 0.35, 1.45, { ryFin: 0 });
/** Accroche : le nuage, au bord des larmes, tire Lina par la laisse ; elle court derrière, déjà lancée à l'image 0. */
export const J_FUITE: Trajet = trajet([[0.35, -3.5], [0.1, -1.5], [-0.15, 0.15]], -0.55, 2.5, { ryFin: 0 });
export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** soleil : direction (du monde vers lui) */
export const SOLEIL: V3 = [-0.16, 0.27, -0.95];
