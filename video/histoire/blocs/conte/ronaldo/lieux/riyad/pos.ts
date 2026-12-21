/**
 * Lieu « riyad » (vidéo Ronaldo, agent D) — positions et trajets (module PUR, sans React : importé par plans.ts et jeu.ts).
 * Repère du stade : voir stade.ts (x = longueur, buts à x = ±70, un écran géant au-dessus de CHAQUE but, tunnel côté −z).
 * Le stade est posé au milieu du désert (dunes de r ≈ 150 à 530) ; les tours de la ville moderne forment un arc de r ≈ 175 à 285
 * du côté +x → −z → −x (jamais côté +z : les caméras aériennes restent côté +z, sans traverser une tour).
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

export const GARDIEN_X = 69.2;
export const ECRAN_P: V3 = [95.5, 21, 0];
export const ECRAN_M: V3 = [-95.5, 21, 0];

// ---------------------------------------------------------------- l'avion (R01 au couchant, R02 à l'heure bleue) — nez vers +x
/** R01 : l'avion traverse le ciel du couchant au-dessus des dunes (de −x vers +x), devant le soleil */
export const AV1_A: V3 = [-230, 118, 360];
export const AV1_B: V3 = [190, 96, 360];
/** R02 : l'avion descend au-dessus du stade et de la ville */
export const AV2_A: V3 = [-260, 150, 70];
export const AV2_B: V3 = [170, 96, 30];
/** le soleil couchant (direction lointaine, côté −z) */
export const SOLEIL: V3 = [-520, 70, -900];

// ---------------------------------------------------------------- dans le stade
/** R03 : il sort du tunnel (−z) et entre sur la pelouse */
export const TUN_A: V3 = [0, 0, -60];
export const TUN_B: V3 = [0, 0, -34];
/** R05 : coup d'envoi au rond central */
export const CENTRE: V3 = [0, 0, 0];
/** R06 : la course et la frappe (but +x) */
export const TIR6_DE: V3 = [50, 0, 8];
export const TIR6_CIBLE: V3 = [70.3, 1.3, -3.4];
/** S03 : premier but du 16 décembre (frappe en course, but +x) ; S04 : le second, de la tête */
export const TIR_S3_DE: V3 = [54, 0, -9];
export const TIR_S3_CIBLE: V3 = [70.3, 1.0, 3.4];
export const TETE_S4: V3 = [62.5, 0, 1.8];

/** Position et attitude de l'avion entre t0 et t1 (trajet a → b, léger roulis, nez légèrement baissé en descente). */
export function avion(T: number, t0: number, t1: number, a: V3, b: V3): { p: V3; ry: number; rz: number } {
  const k = (T - t0) / (t1 - t0);
  const p = mel3(a, b, k);
  const pente = Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]));
  return { p, ry: -Math.atan2(b[2] - a[2], b[0] - a[0]), rz: pente + 0.02 * Math.sin(T * 0.8) };
}
