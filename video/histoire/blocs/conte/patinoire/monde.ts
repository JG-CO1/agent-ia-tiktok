/**
 * « Dans cette patinoire, si tu patines seule… » (patinoire, lot 33 A) — géographie du monde. Fichier PUR (aucun DOM).
 *
 * Repère : la glace est à y = 0, +y en haut ; avatars adultes ≈ 2,9 u ; Jade (15 ans) ≈ 2,6 u ; Lou (10 ans) ≈ 2,1 u.
 * - LA PATINOIRE couverte : glace arrondie x ∈ [−15 ; 15], z ∈ [−26 ; 26] ; balustrades blanches et rouges ; gradins de bois à l'ouest ;
 *   baies vitrées à l'est et au nord (la nuit, la neige, les sapins) ; tableau d'affichage éteint au nord ; au sud : le PORTILLON (x de 6 à 9),
 *   la PANCARTE « INTERDIT DE SUIVRE LA DEUXIÈME TRACE », la cabine de location, la porte d'entrée. Six rangées de guirlandes au plafond.
 * - LA MAISON (loin à l'est, x = MX) : un couloir, la porte de la chambre de Lou au fond.
 * - LES CHEMINS : la trace de Jade (MAIN), le cercle de Lou dans le noir (C7), la grande boucle du matin (LOOP), la glissade du souvenir (SOUV).
 *   Un point d'un chemin est repéré par sa longueur d'arc s ; un décalage > 0 est à GAUCHE du sens de la marche.
 */
import * as THREE from "three";

export type V3 = [number, number, number];
export const ECH_JADE = 0.9;
export const ECH_LOU = 0.74;
export const ECH_GARDIEN = 1;

export const GLACE = { x: 15, z: 26, r: 8 };
export const SALLE = { x0: -24, x1: 21, z0: -33, z1: 39, h: 14 };
export const H_BORD = 1.15;
/** Rangées de guirlandes (z), du nord au sud. */
export const RANGEES = [-23, -14, -5, 4, 13, 22];
export const Y_LAMPES = 10.2;
export const PORTILLON = { x0: 6, x1: 9, z: GLACE.z };
export const PANCARTE: V3 = [10.6, 0, 28.0];
export const PORTE_SUD = { x: 0.4, l: 3.4, h: 4.2 };
export const CABINE: V3 = [-9, 0, 35.5];
export const TABLEAU: V3 = [-14.5, 7.4, SALLE.z0 + 0.9];
/** Origine du couloir de la maison (x) ; le mur du fond (porte de Lou) est à z = −7. */
export const MX = 200;
export const COULOIR = { x: 2.6, z0: -7, z1: 9, h: 4.4 };
export const PORTE_LOU = { l: 1.9, h: 3.3 };

// ================================================================== Chemins
export type Chemin = { id: string; L: number; pts: Array<[number, number]>; pas: number };
function echantillonne(id: string, src: Array<[number, number]>, pas = 0.15): Chemin {
  const cum = [0];
  for (let i = 1; i < src.length; i++) cum.push(cum[i - 1] + Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]));
  const L = cum[cum.length - 1];
  const n = Math.ceil(L / pas);
  const pts: Array<[number, number]> = [];
  let k = 0;
  for (let i = 0; i <= n; i++) {
    const s = (L * i) / n;
    while (k < cum.length - 2 && cum[k + 1] < s) k++;
    const f = (s - cum[k]) / Math.max(1e-6, cum[k + 1] - cum[k]);
    pts.push([src[k][0] + (src[k + 1][0] - src[k][0]) * f, src[k][1] + (src[k + 1][1] - src[k][1]) * f]);
  }
  return { id, L, pts, pas: L / n };
}
function courbe(id: string, ctrl: Array<[number, number]>): Chemin {
  const c = new THREE.CatmullRomCurve3(ctrl.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  const p = c.getPoints(ctrl.length * 60);
  return echantillonne(id, p.map((v) => [v.x, v.z]));
}
/** Point du chemin à la longueur s (prolongé tout droit hors bornes), décalé de `off` vers la gauche ; `ry` = cap. */
export function en(c: Chemin, s: number, off = 0): { p: V3; ry: number } {
  const n = c.pts.length - 1;
  const u = Math.max(0, Math.min(n - 1e-6, s / c.pas));
  const i = Math.floor(u);
  const f = u - i;
  const a = c.pts[i];
  const b = c.pts[i + 1];
  // cap lissé sur ± 0,6 u
  const i0 = c.pts[Math.max(0, i - 4)];
  const i1 = c.pts[Math.min(n, i + 5)];
  const ry = Math.atan2(i1[0] - i0[0], i1[1] - i0[1]);
  const hors = s < 0 ? s : s > c.L ? s - c.L : 0;
  const x = a[0] + (b[0] - a[0]) * f + Math.sin(ry) * hors + Math.cos(ry) * off;
  const z = a[1] + (b[1] - a[1]) * f + Math.cos(ry) * hors - Math.sin(ry) * off;
  return { p: [x, 0, z], ry };
}
/** Longueur d'arc du point du chemin le plus proche de (x, z), à partir de `s0`. */
export function sPres(c: Chemin, x: number, z: number, s0 = 0): number {
  let best = 1e9;
  let k = 0;
  for (let i = Math.floor(s0 / c.pas); i < c.pts.length; i++) {
    const d = Math.hypot(c.pts[i][0] - x, c.pts[i][1] - z);
    if (d < best - 1e-6) {
      best = d;
      k = i;
    }
  }
  return k * c.pas;
}
/** La trace de Jade : du portillon au bout de la piste, avec ses virages. */
export const MAIN = courbe("main", [[7.5, 26.5], [8.8, 20], [6, 13.5], [-1, 11], [-8, 13.5], [-9, 19.5], [-3.5, 22], [1.5, 17.5], [3, 10], [8.2, 5], [11.5, -2], [9.5, -10], [3, -14.5], [-4, -16.5], [-10.5, -12], [-10.5, -3.5], [-7, 3.5], [-1.5, 5.2], [1.5, 1.2], [1.6, -3.5]]);
/** Décalage de la deuxième trace (à gauche de celle de Jade) et demi-écart de ses deux lignes. */
export const OFF = 1.25;
export const DEMI = 0.27;
/** Là où Lou s'arrête, face à Jade (S7) ; le cercle qu'elle décrit dans le noir. */
export const LOU7: V3 = [-0.9, 0, -8];
const R7 = 5;
export const C7 = echantillonne("c7", Array.from({ length: 600 }, (_, i) => {
  const phi = -2.2 * 2 * Math.PI * (1 - i / 599);
  return [LOU7[0] + R7 * Math.sin(phi), LOU7[2] - R7 + R7 * Math.cos(phi)] as [number, number];
}));
/** Là où Jade se fige (bout de la piste, sur les deux lignes) ; là où elle rejoint Lou. */
export const JADE7: V3 = [1.6 - OFF, 0, -3.5];
export const JADE8: V3 = [1.0, 0, -7.7];
/** La grande boucle du matin. */
export const LOOP = courbe("loop", [[3, 23.5], [8.5, 15], [9.8, 3], [6.5, -11], [-1.5, -17.5], [-9, -12.5], [-10.6, 0], [-8.8, 8], [-5.6, 13], [-2.6, 15.2], [-1.2, 18]]);
export const COTE_JADE = 0.95;
export const COTE_LOU = -0.75;
/** Le souvenir : elles viennent vers nous, plein sud. */
export const SOUV = courbe("souv", [[-3.5, -20], [2.5, -13], [2.2, -6], [-1.2, 0], [-1.4, 7], [0.5, 14]]);
/** Miniature : Jade en gros plan ; les deux lignes viennent de loin jusque dans son dos. */
export const FOV_MINI = 34.25;
export const P_MINI: V3 = [0, 0, 12];
export const CH_MINI = courbe("mini", [[0.9, -9], [2.1, -3], [1.8, 3.5], [1.4, 6.7], [1.22, 8.6], [1.0, 10.9]]);
