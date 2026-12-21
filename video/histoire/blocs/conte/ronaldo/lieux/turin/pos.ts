/**
 * Lieu « turin » (vidéo Ronaldo, agent C) — positions et trajets (module PUR, sans React : importé par plans.ts, jeu.ts et Decor.tsx).
 * Un seul repère pour tout le lieu :
 *   - stade moderne gris et blanc à l'origine (x = longueur, buts à x = ±70, écran géant au-dessus du but +x ; voir stade.ts) ;
 *   - la ville autour (immeubles crème, ocre et gris, toits de tuiles), une place à arcades (centre PZ) et sa ligne de tram ;
 *   - une couronne de montagnes enneigées au loin ; le vestiaire blanc (VT), loin de tout.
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
/** Joueur qui conduit le ballon (touches de balle toutes les 0,5 s), avec un léger slalom latéral (`slalom` en unités). */
export function conduite(T: number, t0: number, t1: number, a: V3, b: V3, slalom = 0): { p: V3; ry: number; balle: V3; dist: number; v: number } {
  const tr = trajet(T, t0, t1, a, b);
  const nx = Math.cos(tr.ry);
  const nz = -Math.sin(tr.ry);
  const s = slalom * Math.sin(tr.k * PI * 3);
  const p: V3 = [tr.p[0] + nx * s, 0, tr.p[2] + nz * s];
  const ds = slalom * 3 * PI * Math.cos(tr.k * PI * 3) / Math.max(1, Math.hypot(b[0] - a[0], b[2] - a[2]));
  const ry = tr.ry + (tr.v > 0 ? Math.atan(ds) : 0);
  const ph = (Math.max(0, T - t0) / 0.5) % 1;
  const av = tr.v > 0 ? 0.9 + 0.8 * Math.sin(PI * ph) : 0.95;
  return { p, ry, balle: [p[0] + Math.sin(ry) * av, R, p[2] + Math.cos(ry) * av], dist: tr.dist, v: tr.v };
}

// ------------------------------------------------------------------ stade (origine)
export const ECRAN_C: V3 = [95.5, 21, 0];
export const GARDIEN_X = 69.2;
/** T04 : la défense à battre (cinq silhouettes en quinconce sur sa route), Ronaldo conduit de A à B */
export const T04_A: V3 = [2, 0, -5];
export const T04_B: V3 = [32, 0, 3];
export const DEFENSE: V3[] = [[11, 0, -1.4], [15.5, 0, -4.4], [19.5, 0, 0.6], [23.5, 0, -2.8], [27.5, 0, 2.4]];
/** T05 : trois coupes sur socles au bord de la pelouse (devant la tribune −z) */
export const COUPES_T05: V3[] = [[-9, 0, -38], [0, 0, -38], [9, 0, -38]];
/** T06 : la frappe de loin */
export const T06_CR: V3 = [35, 0, -7];
export const T06_CIBLE: V3 = [70.3, 3.0, -2.4];
/** T07 : célébration sobre près du poteau de corner */
export const T07_CR: V3 = [60, 0, -24];
/** T08 : trois drapeaux unis et trois souliers dorés sur le rond central */
export const DRAPEAUX_X = [-10, 0, 10];
export const DRAPEAUX_Z = -9;
export const SOULIERS_Z = -2.5;
/** T09 : Ronaldo trottine seul avec le ballon */
export const T09_A: V3 = [-24, 0, 10];
export const T09_B: V3 = [6, 0, 2];

// ------------------------------------------------------------------ la place à arcades et le tram
export const PZ: V3 = [0, 0, 330];
export const PZ_DX = 62; // demi-largeur (x) de la place : arcades à x = ±PZ_DX
export const PZ_DZ = 48; // demi-profondeur (z)
/** ligne de tram : axe z, à x = TRAM_X ; le tram roule vers −z */
export const TRAM_X = -41;
export const tramZ = (T: number, t0: number, z0: number, v = 14) => z0 - Math.max(0, T - t0) * v;
/** T03 : Ronaldo longe les arcades ouest (axe z, vers +z) */
export const T03_A: V3 = [-53, 0, 305];
export const T03_B: V3 = [-53, 0, 319];

// ------------------------------------------------------------------ vestiaire blanc (T01)
export const VT: V3 = [0, 0, -700];
export const PORTE_T: V3 = [VT[0] + 16.7, 0, VT[2] - 1.0];
/** le casier vidé (porte ouverte) devant lequel il se tient */
export const CASIER: V3 = [VT[0] - 2.5, 0, VT[2] - 5.6];
