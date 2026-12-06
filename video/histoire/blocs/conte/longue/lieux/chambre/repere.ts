/**
 * Lieu « chambre » (règles n°10 et conclusion) — repère et constantes du décor, SANS React ni three.js (utilisables par les plans et par les scripts de contrôle).
 * Repère : y = haut ; la chambre d'enfant abandonnée occupe x de -8 à 8 et z de -7 à 7 (plafond à 6,2). Fenêtre sur le mur ouest (x = -8, la lumière dorée du
 * couchant entre en diagonale vers +x), mur nord (z = -7) couvert de dessins, lit dans l'angle nord-est, bureau dans l'angle nord-ouest, porte sur le mur sud
 * (z = 7) ouvrant sur un couloir sombre. Un adulte mesure ≈ 3 unités.
 */
import type { Cam } from "../../../../maths";

export type V3 = [number, number, number];

export const SALLE = { x0: -8, x1: 8, z0: -7, z1: 7, h: 6.2 };
/** Fenêtre (mur ouest) : centre z, demi-largeur, bas, haut. */
export const FEN = { z: 0, demi: 3.0, y0: 1.9, y1: 5.3 };
/** Porte (mur sud) : centre x, demi-largeur, hauteur ; le couloir s'étend de z = 7 à 14. */
export const PORTE = { x: 3.8, demi: 1.4, h: 4.0 };
export const COULOIR = { x0: 1.6, x1: 6.0, z0: 7, z1: 14, h: 5.0 };
/** Tapis rond. */
export const TAPIS: V3 = [0.4, 0, 1.6];
/** Boîte métallique (centre au sol, dimensions) ; le couvercle pivote autour de l'arête arrière (z - dz/2). */
export const BOITE = { x: 0.2, z: 0.6, dx: 2.4, h: 1.1, dz: 1.6 };
/** Charnière du couvercle. */
export const CHARNIERE: V3 = [BOITE.x, BOITE.h, BOITE.z - BOITE.dz / 2];
/** Le narrateur assis par terre devant la boîte (regarde vers -z). */
export const NAR_SOL: V3 = [0.2, 0, 3.7];
/** Bureau (angle nord-ouest) et chaise. */
export const BUREAU = { x0: -7.6, x1: -4.0, z0: -7, z1: -5.1, haut: 1.75 };
export const CHAISE: V3 = [-5.8, 0, -4.3];
export const LAMPE_B: V3 = [-6.9, 1.8, -6.1];
/** Lit (angle nord-est). */
export const LIT = { x0: 3.2, x1: 7.4, z0: -7, z1: -1.8, haut: 1.1 };
/** Mur des dessins (mur nord) : x de -3,8 à 2,6, y de 1,9 à 5,3. */
export const MUR_DESSINS = { x0: -3.8, x1: 2.6, y0: 1.9, y1: 5.3, z: -6.93 };
/** Tricycle oublié dans le couloir, balle, lampe du couloir. */
export const TRICYCLE: V3 = [3.6, 0, 9.4];
export const BALLE: V3 = [4.6, 0.5, 11.0];
export const LAMPE_COULOIR: V3 = [3.8, 4.2, 13.4];
/** Où le narrateur se tient à la porte, puis dans la pièce. */
export const SEUIL: V3 = [3.8, 0, 7.6];

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lisse = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
export const mel = (a: number, b: number, k: number) => a + (b - a) * k;
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

/**
 * Oriente la caméra en `pos` pour que `sujet` apparaisse à (sx, sy) de l'écran (0,0 = haut gauche) — version 16:9 de `viser` (le décalage horizontal tient compte du format).
 * `fov` est le champ VERTICAL.
 */
export function vis(pos: V3, sujet: V3, fov: number, sx = 0.5, sy = 0.42): Cam {
  const dx = sujet[0] - pos[0];
  const dy = sujet[1] - pos[1];
  const dz = sujet[2] - pos[2];
  const dh = Math.hypot(dx, dz);
  const lacet0 = Math.atan2(dx, -dz);
  const tang0 = Math.atan2(dy, dh);
  const tf = Math.tan((fov * Math.PI) / 360);
  const ny = 1 - 2 * sy;
  const nx = 2 * sx - 1;
  const tang = tang0 - Math.atan(ny * tf);
  const lacet = lacet0 - Math.atan((nx * tf * (16 / 9)) / Math.max(0.2, Math.cos(tang)));
  const d = Math.max(1, Math.hypot(dh, dy));
  return { pos, look: [pos[0] + Math.sin(lacet) * Math.cos(tang) * d, pos[1] + Math.sin(tang) * d, pos[2] - Math.cos(lacet) * Math.cos(tang) * d], fov };
}
/** Mélange de deux couleurs hexadécimales « #RRGGBB » (k = 0 → a, k = 1 → b). */
export function mixHex(a: string, b: string, k: number): string {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const c = (i: number) => Math.round(mel(p(a, i), p(b, i), clamp01(k))).toString(16).padStart(2, "0");
  return `#${c(0)}${c(1)}${c(2)}`;
}
