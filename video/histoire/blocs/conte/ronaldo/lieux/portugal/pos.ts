/**
 * Lieu « portugal » (vidéo Ronaldo, agent D) — positions et trajets (module PUR, sans React : importé par plans.ts et jeu.ts).
 * Repère du stade : voir stade.ts (x = longueur, buts à x = ±70, un écran géant au-dessus de CHAQUE but, tunnel côté −z).
 * Le vestiaire (2014) est un décor à part, dessiné seul (mêmes coordonnées d'origine, le stade n'est alors pas dessiné).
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
/** centres des écrans (+x et −x) */
export const ECRAN_P: V3 = [95.5, 21, 0];
export const ECRAN_M: V3 = [-95.5, 21, 0];

// ---------------------------------------------------------------- vestiaire (2014)
/** hauteur de l'assise du banc ; centre du banc ; Ronaldo assis au centre, face +z */
export const BANC_Y = 1.25;
export const CR_BANC: V3 = [0, 0, -0.4];
/** le kiné entre par la gauche de l image (côté −x), puis met un genou à terre devant Ronaldo, légèrement à sa droite (la caméra, côté +x, voit le genou gauche) */
export const KINE_A: V3 = [-12, 0, 4.5];
export const KINE_B: V3 = [-1.9, 0, 1.0];

// ---------------------------------------------------------------- finale 2016 (nuit)
/** P01 : Ronaldo seul au rond central avec le ballon */
export const P01_A: V3 = [-6, 0, 3];
export const P01_B: V3 = [3, 0, 1];
/** P04 : alignement face à la tribune +z */
export const LIGNE_Z = 8;
/** P05 : la course de Ronaldo (vers +x), le contact, la chute */
export const C05_A: V3 = [-26, 0, 6];
export const C05_B: V3 = [-9, 0, 4];
export const DEF05_A: V3 = [2, 0, -2];
export const CHUTE: V3 = [-8.2, 0, 4];
/** P06 : le brancard part vers le tunnel (côté −z) */
export const BRANC_A: V3 = [-8.2, 0, 4];
export const BRANC_B: V3 = [-6, 0, -40];
/** P07 : la frappe de loin (109e minute), but +x */
export const TIR07_DE: V3 = [40, 0, -6];
export const TIR07_CIBLE: V3 = [70.3, 1.2, 3.6];
/** P08-P10 : célébrations au centre */
export const CENTRE: V3 = [0, 0, 0];

// ---------------------------------------------------------------- 2026 (été, crépuscule, nuit vide)
/** Q01 : sortie du tunnel (−z) vers le centre */
export const TUN_A: V3 = [0, 0, -60];
export const TUN_B: V3 = [0, 0, -30];
/** Q04-Q05 : six globes alignés le long de x */
export const GLOBES_X0 = -15;
export const GLOBES_PAS = 6;
export const GLOBES_Z = -2;
export const globe = (i: number): V3 => [GLOBES_X0 + i * GLOBES_PAS, 0, GLOBES_Z];
/** Q06-Q07 : le socle où il pose le bandeau */
export const SOCLE_BANDEAU: V3 = [1.6, 0, 1.4];
export const CR_ADIEU: V3 = [0, 0, 0];
/** Q08 : deux trophées RECORD */
export const SOCLE_A: V3 = [-3.2, 0, 2.6];
export const SOCLE_B: V3 = [3.2, 0, 2.6];
