/**
 * Lieu « manchester » (vidéo Ronaldo, agent C) — positions et trajets (module PUR, sans React : importé par plans.ts, jeu.ts et Decor.tsx).
 * Un seul repère pour tout le lieu ; chaque décor a sa zone :
 *   - stade de briques rouges à l'origine (x = longueur, buts à x = ±70, écran géant au-dessus du but +x, tunnel côté −z ; voir stade.ts),
 *     entouré d'une ville de briques (maisons mitoyennes, usines, cheminées) ; la finale de MOSCOU réutilise la même cuvette (autre palette) ;
 *   - une rue de briques (axe z, de z = 105 à z = 330, x = 0) qui mène au stade ;
 *   - le terrain d'entraînement trempé (centre TR) et son banc ;
 *   - le vestiaire (VE), la salle de la sphère dorée (SA), le tarmac de l'aéroport (AE).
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
export const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Trajet rectiligne à vitesse constante entre t0 et t1 (immobile avant / après). */
export function trajet(T: number, t0: number, t1: number, a: V3, b: V3): { p: V3; k: number; dist: number; v: number; ry: number } {
  const k = kT(T, t0, t1);
  const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return { p: mel3(a, b, k), k, dist: d * k, v: T > t0 && T < t1 ? d / Math.max(0.01, t1 - t0) : 0, ry: Math.atan2(b[0] - a[0], b[2] - a[2]) };
}
/** Joueur qui conduit le ballon (touches de balle toutes les 0,55 s). */
export function conduite(T: number, t0: number, t1: number, a: V3, b: V3): { p: V3; ry: number; balle: V3; dist: number; v: number } {
  const tr = trajet(T, t0, t1, a, b);
  const ph = (Math.max(0, T - t0) / 0.55) % 1;
  const av = tr.v > 0 ? 0.9 + 0.9 * Math.sin(PI * ph) : 0.95;
  return { p: tr.p, ry: tr.ry, balle: [tr.p[0] + Math.sin(tr.ry) * av, R, tr.p[2] + Math.cos(tr.ry) * av], dist: tr.dist, v: tr.v };
}

// ------------------------------------------------------------------ stade (origine) : écran géant, tunnel, bancs
export const ECRAN_C: V3 = [95.5, 21, 0];
export const SPOT_X = 54;
export const GARDIEN_X = 69.2;
export const BALLE_SPOT: V3 = [SPOT_X + 0.3, R, 0];

/** C01 : vue aérienne → stade. C02 : Ronaldo entre en jeu par la touche −z et conduit le ballon vers +x. */
export const C02_A: V3 = [-6, 0, -44];
export const C02_B: V3 = [-2, 0, -32];
export const C02_C: V3 = [24, 0, -20];
/** C03 : l'entraîneur-silhouette au bord du terrain (devant le banc), Ronaldo qui trottine sur la pelouse. */
export const COACH: V3 = [-8, 0, -46.5];
export const C03_A: V3 = [-14, 0, -30];
export const C03_B: V3 = [6, 0, -27];

// ------------------------------------------------------------------ rue de briques (axe z) qui mène au stade
export const RUE_X = 0;
export const RUE_Z0 = 105;
export const RUE_Z1 = 330;
export const RUE_DEMI = 13; // façades à x = ±13
export const C04_A: V3 = [-8.6, 0, 236];
export const C04_B: V3 = [-8.6, 0, 224];
/** bus à impériale : voie de droite (x = +3,4), roule vers −z */
export const BUS_X = 3.4;
export const busZ = (T: number, t0: number) => 330 - Math.max(0, T - t0) * 21;

// ------------------------------------------------------------------ terrain d'entraînement trempé
export const TR: V3 = [300, 0, 0];
/** cage du terrain d'entraînement (ouverture vers −x) */
export const TR_BUT_X = TR[0] + 30;
export const C05_CR: V3 = [TR[0] + 8, 0, 3];
/** banc au bord du terrain (assise le long de x, face à −z) ; la veste verte posée à droite (+x), Ronaldo assis à gauche */
export const BANC: V3 = [TR[0] - 14, 0, 25];
export const H_ASSISE = 1.25;
export const VESTE: V3 = [BANC[0] + 2.6, H_ASSISE + 0.06, BANC[2] + 0.05];
export const D02_CR: V3 = [BANC[0] - 2.1, 0, BANC[2] - 0.15];
export const D03_FIN: V3 = [BANC[0] - 14, 0, BANC[2] - 5];

// ------------------------------------------------------------------ actions dans le stade (scène 3)
/** D04 : deux buts (frappes vers le but +x), trois coupes sur socles derrière la ligne de but */
export const D04_T1: V3 = [52, 0, 9];
export const D04_T2: V3 = [51, 0, -3];
export const COUPES_D04: V3[] = [[61, 0, -17], [61, 0, -22.5], [61, 0, -28]];
/** D05 : coup franc (2007-2008) : ballon, mur de quatre défenseurs, cible en haut du but */
export const D05_BALLE: V3 = [43.5, R, -9];
export const D05_MUR_X = 57.5;
export const D05_CIBLE: V3 = [70.4, 3.55, 3.4];
/** D06 : célébration sobre (bras levés) */
export const D06_CR: V3 = [58, 0, 12];

// ------------------------------------------------------------------ Moscou (même cuvette, autre palette)
/** D08 : alignement des deux équipes, face à la tribune +z */
export const LIGNE_Z = 8;
/** D09 : la tête (centre venu de la droite) */
export const D09_CR: V3 = [56, 0, -2.6];
export const D09_CENTRE: V3 = [63, R, -30];
export const D09_TETE: V3 = [56.3, 4.35, -2.4];
export const D09_CIBLE: V3 = [70.4, 1.5, 3.6];
/** D10 : alignés au rond central, bras sur les épaules (face au but +x) */
export const ALIGN_X = -1.5;
/** D12 : explosion de joie */
export const D12_CR: V3 = [40, 0, 4];

// ------------------------------------------------------------------ vestiaire, salle, aéroport
export const VE: V3 = [0, 0, -620];
/** porte du vestiaire (mur +x) */
export const PORTE: V3 = [VE[0] + 16.7, 0, VE[2] - 1.0];
export const SA: V3 = [640, 0, -620];
export const AE: V3 = [-640, 0, 620];
/** avion au seuil de piste (cap +x) */
export const AVION0: V3 = [AE[0] + 6, 0, AE[2] - 16];
export const D15_B0: V3 = [AE[0] - 34, R, AE[2] + 6];
export const D15_B1: V3 = [AE[0] - 6, R, AE[2] - 6];
/** décollage : position du nez de l'avion et assiette (u = secondes depuis le départ) */
export function avion(u: number): { p: V3; tangage: number } {
  if (u <= 0) return { p: AVION0, tangage: 0 };
  const x = 2.2 * u * u + 2 * u;
  const lev = Math.max(0, u - 2.4);
  return { p: [AVION0[0] + x, lev * lev * 2.6, AVION0[2]], tangage: Math.min(0.2, lev * 0.18) };
}

// ------------------------------------------------------------------ retour (2021-2022)
/** R01 : sortie du tunnel (côté −z), marche vers le rond central */
export const R01_A: V3 = [1.2, 0, -57];
export const R01_B: V3 = [1.2, 0, -30];
