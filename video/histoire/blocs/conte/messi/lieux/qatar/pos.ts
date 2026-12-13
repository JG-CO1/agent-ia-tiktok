/**
 * Lieu « qatar » — positions et trajets (module PUR, sans React : importé par plans.ts et jeu.ts).
 * Repère du stade : voir stade.ts (x = longueur, buts à x = ±70, un écran géant au-dessus de CHAQUE but, tunnel côté −z).
 */
import type { V3 } from "../../../../geo";

export type Ev = Record<string, number>;
export const R = 0.34;
export const PI = Math.PI;
export const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lisse = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
export const mel = (a: number, b: number, k: number) => a + (b - a) * k;
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const kT = (T: number, a: number, b: number) => borne((T - a) / (b - a));

export function trajet(T: number, t0: number, t1: number, a: V3, b: V3): { p: V3; k: number; dist: number; v: number; ry: number } {
  const k = kT(T, t0, t1);
  const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return { p: mel3(a, b, k), k, dist: d * k, v: T > t0 && T < t1 ? d / Math.max(0.01, t1 - t0) : 0, ry: Math.atan2(b[0] - a[0], b[2] - a[2]) };
}

export const SPOT_X = 54;
export const GARDIEN_X = 69.2;
/** centres des écrans (+x et −x) */
export const ECRAN_P: V3 = [95.5, 21, 0];
export const ECRAN_M: V3 = [-95.5, 21, 0];
/** Q02 : Messi, mains sur les hanches, adversaires verts qui fêtent */
export const M02: V3 = [-6, 0, 6];
/** Q04 : escalier symbolique des victoires (marches dorées le long de +x) */
export const MARCHES = 5;
export const MARCHE_L = 3.4;
export const MARCHE_H = 0.85;
export const ESC_X0 = -6;
export const hMarche = (x: number) => {
  const i = Math.floor((x - ESC_X0) / MARCHE_L);
  return i < 0 ? 0 : Math.min(MARCHES, i + 1) * MARCHE_H;
};
/** Q05 : alignement face à la tribune +z */
export const LIGNE_Z = 8;
/** Q08 : action de la prolongation (but +x) */
export const M08_A: V3 = [55, 0, 9];
export const M08_B: V3 = [63.2, 0, 2.2];
/** Q06 : la course du deuxième buteur (but +x) */
export const DM_A: V3 = [40, 0, -22];
export const DM_B: V3 = [56.5, 0, -7.5];
/** Q07 : deux tirs adverses sur le but −x */
export const MB1: V3 = [-54, 0, 0];
export const MB2_A: V3 = [-52, 0, 11];
export const MB2_B: V3 = [-57, 0, 7];
/** Q12-Q14 : célébration et trophées au centre */
export const CENTRE: V3 = [0, 0, 0];
export const SOCLE_A: V3 = [-2.6, 0, 3];
export const SOCLE_B: V3 = [2.6, 0, 3];
