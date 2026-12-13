/**
 * Lieu « epreuves » — positions et trajets (module PUR, sans React : importé par plans.ts et jeu.ts).
 * Repère du stade : voir stade.ts (x = longueur, buts à x = ±70, écran géant au-dessus du but +x, tunnel côté −z).
 */
import type { V3 } from "../../../../geo";

export type Ev = Record<string, number>;
export const R = 0.34; // rayon du ballon (commun/ballon.tsx)
export const PI = Math.PI;
export const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lisse = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
export const mel = (a: number, b: number, k: number) => a + (b - a) * k;
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const kT = (T: number, a: number, b: number) => borne((T - a) / (b - a));

/** Trajet rectiligne à vitesse constante entre t0 et t1 (immobile avant / après). */
export function trajet(T: number, t0: number, t1: number, a: V3, b: V3): { p: V3; k: number; dist: number; v: number; ry: number } {
  const k = kT(T, t0, t1);
  const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return { p: mel3(a, b, k), k, dist: d * k, v: T > t0 && T < t1 ? d / Math.max(0.01, t1 - t0) : 0, ry: Math.atan2(b[0] - a[0], b[2] - a[2]) };
}

// ------------------------------------------------------------------ positions fixes
export const SPOT_X = 54;
export const GARDIEN_X = 69.2;
/** P01 : Messi seul au rond central */
export const M01: V3 = [0, 0, 0];
/** P02 : sortie du tunnel (deux files) */
export const TUN_Z0 = -58.6;
export const TUN_V = 2.7;
export const tunnelZ = (T: number, t0: number, rang: number) => TUN_Z0 - rang * 2.3 + Math.max(0, T - t0) * TUN_V;
/** P03 : Messi conduit le ballon vers +x */
export const P03_A: V3 = [-24, 0, 6];
export const P03_B: V3 = [4, 0, 4];
/** P04 : remise du trophée, coupe derrière une vitre */
export const M04: V3 = [-4.5, 0, -33];
export const COUPE04: V3 = [5.5, 0, -37.5];
export const VITRE_Z = -35.4;
/** P05 : alignement (deux files face à la tribune +z), ballon qui roule vers la caméra */
export const LIGNE_Z = 8;
export const B05_A: V3 = [-2.5, R, 16];
export const B05_B: V3 = [-1.0, R, 27];
/** P06 / P08 : tir au but sur le but +x */
export const BALLE_SPOT: V3 = [SPOT_X + 0.3, R, 0];
/** P07 : alignement au rond central pendant les tirs au but (face au but +x) */
export const ALIGN_X = -1.5;
/** P09 : Messi accroupi après son tir manqué */
export const M09: V3 = [50, 0, -2.5];
/** P10 : banc de touche (le brassard posé sur l'assise), tunnel */
export const BANC: V3 = [-16, 0, -52.5];
export const BRASSARD: V3 = [-13.2, 1.2, -52.6];
export const M10_A: V3 = [-13.0, 0, -50.4];
export const M10_B: V3 = [-2.0, 0, -57.6];
/** P11 : 2018, Messi conduit le ballon */
export const P11_A: V3 = [-18, 0, -10];
export const P11_B: V3 = [10, 0, -6];
/** P12 : critiques */
export const M12: V3 = [0, 0, 0];
/** P13 : horloge de stade au-dessus du but −x (face +x) */
export const HORLOGE: V3 = [-95, 20, 0];
export const R_HORLOGE = 7.5;
/** P14 : ballon seul au point central */
export const B14: V3 = [0, R, 0];

/** Messi qui conduit le ballon (P03, P11) : position du joueur et du ballon. */
export function conduite(T: number, t0: number, t1: number, a: V3, b: V3): { p: V3; ry: number; balle: V3; dist: number } {
  const tr = trajet(T, t0, t1, a, b);
  const ry = tr.ry;
  // touches de balle : le ballon s'éloigne puis revient (période 0,55 s)
  const ph = ((T - t0) / 0.55) % 1;
  const av = 0.9 + 0.9 * Math.sin(PI * ph);
  return { p: tr.p, ry, balle: [tr.p[0] + Math.sin(ry) * av, R, tr.p[2] + Math.cos(ry) * av], dist: tr.dist };
}
/** centre de l'écran géant (voir stade.ts : ECRAN) */
export const ECRAN_C: V3 = [95.5, 21, 0];
