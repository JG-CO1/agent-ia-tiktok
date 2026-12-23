/**
 * « Règle n°20 : on ne dit pas ça va si c'est faux » (cava) — découpage sur les mots, événements nommés, positions, trajets, état des fissures. PUR.
 * LA RÈGLE VISIBLE : un « ça va » qui ment fend le corps comme de la porcelaine, la lumière sort des fentes ; la vérité les referme à l'or.
 */
import { cut, horloge, t, f, type Donnees } from "../atelier/temps";
import { borne, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { trajet, type Trajet } from "../physique/mouvement";
export { N, t, f, cut, dit, bavarde, type Donnees } from "../atelier/temps";

/** [plan, scène, mot] : 32 plans, tous coupés sur un mot. */
export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 6],
  ["s2p1", 1, 0], ["s2p2", 1, 18],
  ["s3p1", 2, 0], ["s3p2", 2, 7], ["s3p3", 2, 16],
  ["s4p1", 3, 0], ["s4p2", 3, 9], ["s4p3", 3, 13],
  ["s5p1", 4, 0], ["s5p2", 4, 8], ["s5p3", 4, 12],
  ["s6p1", 5, 0], ["s6p2", 5, 8], ["s6p3", 5, 16],
  ["s7p1", 6, 0], ["s7p2", 6, 11], ["s7p3", 6, 14], ["s7p4", 6, 19],
  ["s8p1", 7, 0], ["s8p2", 7, 9], ["s8p3", 7, 18],
  ["s9p1", 8, 0], ["s9p2", 8, 5],
  ["s10p1", 9, 0], ["s10p2", 9, 7], ["s10p3", 9, 11],
  ["s11p1", 10, 0], ["s11p2", 10, 14],
  ["s12p1", 11, 0], ["s12p2", 11, 8],
] as const;
export const H = horloge(DECOUPE);
/** Miniature 2 (Sami de face, sa main en morceaux près du visage) : instant ENTRE deux images (n° 1026,4 à 30 i/s), la vidéo ne le montre donc jamais. */
export const T_MINI = 34.2137;
export const estMini = (T: number): boolean => Math.abs(T - T_MINI) < 1e-4;
export type Seg = (typeof DECOUPE)[number][0];
export const seg = (d: Donnees, T: number): Seg => H.seg(d, T);

// ------------------------------------------------------------------ Événements
export type Ev = {
  c: Record<Seg, number>;
  /** main du copain, sursaut */ sursaut: number; /** le « ça va » menteur du voisin, puis son doigt */ ment: number; doigt: number; pose: number; pris: number;
  oreille: number; rattrape: number; colle: number; clac1: number; clac2: number; pouces: number;
  arrive: number; loupe: number; clin: number; crepe1: number; crepe2: number; serre: number; fourchette: number; style: number;
  agrippe: number; cede: number; bout: number; manche: number; col: number; partout: number; pas8: number; or0: number; or1: number;
  tremble: number; lueur: number; boum: number; genoux: number; court: number; serreFort: number;
  stop11: number; montre: number; touche: number; rien: number; montre21: number; ecran: number;
};
const memo = new WeakMap<Donnees, Ev>();
export function E(d: Donnees): Ev {
  let e = memo.get(d);
  if (e) return e;
  const c = {} as Ev["c"];
  for (const [p, s, k] of DECOUPE) c[p] = cut(d, s, k);
  const doigt = t(d, 1, 20) + 0.05, cede = t(d, 5, 7) + 0.1, boum = t(d, 9, 2);
  e = {
    c, sursaut: t(d, 0, 8), ment: t(d, 1, 14), doigt, pose: doigt + 0.62, pris: doigt + 1.28,
    oreille: t(d, 2, 3) - 0.1, rattrape: t(d, 2, 3) + 0.26, colle: t(d, 2, 6), clac1: t(d, 2, 12), clac2: t(d, 2, 15) + 0.05, pouces: t(d, 2, 18),
    arrive: t(d, 3, 5) + 0.3, loupe: t(d, 3, 5) - 0.15, clin: t(d, 3, 12) + 0.12, crepe1: t(d, 3, 15) + 0.05, crepe2: t(d, 3, 20), serre: t(d, 4, 5), fourchette: t(d, 4, 14), style: t(d, 4, 18),
    agrippe: t(d, 5, 2) - 0.1, cede, bout: t(d, 5, 17), manche: t(d, 6, 2) - 0.05, col: t(d, 6, 4) - 0.05, partout: t(d, 6, 8), pas8: t(d, 7, 4), or0: t(d, 7, 20) + 0.1, or1: t(d, 7, 23) + 0.35,
    tremble: t(d, 8, 0), lueur: t(d, 8, 9), boum, genoux: t(d, 9, 15) + 0.1, court: t(d, 9, 16) - 0.12, serreFort: t(d, 9, 17) + 0.12,
    stop11: t(d, 10, 9) + 0.05, montre: t(d, 10, 9), touche: t(d, 10, 18), rien: t(d, 10, 22), montre21: t(d, 11, 5), ecran: f(d, 11, 15) + 0.05,
  };
  memo.set(d, e);
  return e;
}

// ------------------------------------------------------------------ Tailles et positions
export const ECH = { noe: 0.84, sami: 1.05, adam: 0.86, blanc: 1, boul: 1, prof: 1.02 } as const;
/** Rue, scène 1. */
export const NOE1: V3 = [0.35, 0, 0];
export const ADAM: V3 = [-1.2, 0, -1.55];
export const BLANC: V3 = [0.92, 0, -0.5];
export const BLANC_RY = -0.42;
export const BOUL: V3 = [0.05, 0, -2.0];
export const PROF: V3 = [-0.55, 0, -2.75];
/** Rue, scène 4 : Sami s'arrête là, Noé l'examine. */
export const SAMI4: V3 = [-0.42, 0, -0.35];
export const NOE4: V3 = [0.95, 0, 0.2];
/** Cuisine : les deux frères devant la table, la chaise vide entre eux au fond. */
export const S: V3 = [-0.85, 0, 0.45];
export const S_RY = 1.05;
export const NT: V3 = [0.62, 0, 0.78]; // Noé tire
export const NR: V3 = [1.2, 0, 0.92]; // après le recul
export const NV: V3 = [0.62, 0, 0.72]; // la vérité
export const NB: V3 = [1.32, 0, 0.95]; // derrière son bras
/** Parc, scène 11. */
export const NOE11: V3 = [0.28, 0, -0.6];
export const SAMI11: V3 = [-1.1, 0, -2.0];
export const NOE12: V3 = [0.84, 0, 0.22];
export const SAMI12: V3 = [-0.8, 0, -0.1];

const J = new WeakMap<Donnees, Record<"sami4" | "noe6" | "noe10" | "noe11" | "sami11" | "blancs", Trajet>>();
export function trajets(d: Donnees) {
  let j = J.get(d);
  if (j) return j;
  const e = E(d);
  j = {
    sami4: trajet([[-0.1, -7.4], [-0.35, -3.2], [SAMI4[0], SAMI4[2]]], e.c.s4p1 - 0.45, 3, { ryFin: 0.32, arrivee: e.arrive }),
    noe6: trajet([[2.5, 1.5], [NT[0], NT[2]]], e.c.s6p1 - 0.35, 2.3, { ryFin: Math.atan2(S[0] - NT[0], S[2] - NT[2]) + 0.12, arrivee: e.agrippe - 0.05 }),
    noe10: trajet([[NB[0], NB[2]], [CALIN_N[0], CALIN_N[2]]], e.court, 2.7, { ry0: Math.atan2(S[0] - NB[0], S[2] - NB[2]), ryFin: CALIN_RY }),
    noe11: trajet([[0.5, -6.6], [NOE11[0], NOE11[2]]], e.c.s11p1 - 0.35, 2.4, { ryFin: 0.02, arrivee: e.stop11 }),
    sami11: trajet([[-0.9, -8.4], [SAMI11[0], SAMI11[2]]], e.c.s11p1 - 0.35, 2.4, { ryFin: 0.28, arrivee: e.stop11 + 0.25 }),
    blancs: trajet([[-0.2, -15], [-0.35, -4.6]], e.c.s2p1 - 1, 2.2),
  };
  J.set(d, j);
  return j;
}
/** L'étreinte : Sami à genoux, Noé debout contre lui, têtes côte à côte. */
export const CALIN_S_RY = 1.12;
const fx = Math.sin(CALIN_S_RY), fz = Math.cos(CALIN_S_RY);
export const CALIN_N: V3 = [S[0] + fx * 0.56 + fz * 0.56, 0, S[2] + fz * 0.56 - fx * 0.56];
export const CALIN_RY = CALIN_S_RY - Math.PI;

// ------------------------------------------------------------------ L'état des fissures
const lire = (P: Array<[number, number]>, T: number): number => {
  if (T <= P[0][0]) return P[0][1];
  for (let i = 1; i < P.length; i++) if (T <= P[i][0]) return mel(P[i - 1][1], P[i][1], lisse((T - P[i - 1][0]) / (P[i][0] - P[i - 1][0])));
  return P[P.length - 1][1];
};
export { lire };
/** Joue de Noé : elle se fend par à-coups dès l'image 0 ; la vérité la referme ; il reste un fil d'or. */
export function joueNoe(d: Donnees, T: number): { av: number; soude: number; reste: number; lum: number } {
  const e = E(d);
  const av = lire([[0, 0.74], [0.14, 0.81], [0.36, 0.83], [0.48, 0.9], [0.8, 0.91], [0.98, 0.97], [1.5, 0.98], [e.sursaut + 0.1, 0.94], [e.sursaut + 0.4, 1]], T);
  const soude = borne((T - e.or0) / (e.or1 - e.or0));
  return { av, soude, reste: T > e.c.s9p1 ? 0.5 : mel(1, 0.62, k01(T, e.or1, e.or1 + 0.5)), lum: T < e.c.s2p1 ? 2.7 : 2.2 };
}
/** Fissures de Sami : cachées, puis partout, puis la lumière monte jusqu'à l'explosion. */
export function etatSami(d: Donnees, T: number): { visage: number; torse: number; lum: number; tremble: number } {
  const e = E(d);
  return {
    visage: k01(T, e.col + 0.1, e.partout + 0.75), torse: k01(T, e.col - 0.2, e.partout + 0.5),
    lum: lire([[e.c.s7p1, 2.2], [e.tremble, 2.2], [e.tremble + 1.2, 2.9], [e.c.s9p2, 2.8], [e.lueur, 3.1], [e.lueur + 0.8, 3.6], [e.boum - 0.4, 3.6], [e.boum, 7]], T) * (T > e.tremble && T < e.boum ? 0.86 + 0.14 * Math.sin(T * 23) : 1),
    tremble: lire([[e.tremble, 0], [e.tremble + 1.2, 0.8], [e.c.s9p2, 0.4], [e.lueur, 0.5], [e.c.s10p1, 0.9], [e.boum - 0.3, 0.25], [e.boum, 0.2]], T),
  };
}
/** Avant ou après l'explosion ? */
export const apres = (d: Donnees, T: number) => T >= E(d).boum + 0.05;
/** Temps ralenti de l'explosion (s de simulation) : départ foudroyant, longue suspension, puis retour au temps réel. */
export function tempsEclats(tau: number): number {
  if (tau <= 0) return 0;
  const v = (x: number) => (x < 0.13 ? 1.15 : x < 0.34 ? mel(1.15, 0.24, lisse((x - 0.13) / 0.21)) : x < 2.35 ? 0.24 : x < 2.95 ? mel(0.24, 1, lisse((x - 2.35) / 0.6)) : 1);
  let s = 0;
  const n = Math.max(1, Math.ceil(tau / 0.02)), h = tau / n;
  for (let i = 0; i < n; i++) s += v((i + 0.5) * h) * h;
  return s;
}
/** Balancement de la lampe : à peine, puis le souffle de l'explosion. */
export function balance(d: Donnees, T: number): number {
  const e = E(d), s = tempsEclats(T - e.boum);
  return 0.018 * Math.sin(T * 1.3) + (T > e.boum ? 0.62 * Math.min(1, s / 0.12) * Math.exp(-s / 1.9) * Math.cos(s * 3.6 - 0.5) : 0);
}
