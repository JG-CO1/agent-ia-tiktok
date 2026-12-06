/**
 * Lieu « maison » (règle n°9) — repère et constantes du décor, SANS React ni three.js (utilisables par les plans et par les scripts de contrôle).
 * Repère : y = haut ; la rue file le long de l'axe z (la caméra d'ouverture est vers +z, la fin de la rue vers -z) ; la maison familiale du narrateur
 * borde le côté ouest (x < 0) de la rue : sa façade est le plan x = -12, la cuisine est derrière (x de -29,4 à -12,6). Un adulte mesure ≈ 3 unités.
 */
export type V3 = [number, number, number];

/** Plan de la façade de la maison familiale. */
export const FAC = -12;
/** Intérieur de la cuisine : x de -29,4 à -12,9 ; z de -9,4 à 9,4 ; plafond à 5,6. */
export const CUI = { x0: -29.4, x1: -12.9, z0: -9.4, z1: 9.4, h: 5.6 };
/** Porte d'entrée : centre z, demi-largeur, hauteur ; charnière côté +z (la porte s'ouvre vers l'intérieur). */
export const PORTE = { z: 5, demi: 1.4, h: 4.0, charniere: 6.4 };
/** Fenêtre de la cuisine (vue de la rue) et fenêtre de l'étage éclairée (silhouette). */
export const FEN_CUI = { z: -4, y0: 1.9, y1: 4.3, demi: 2.4 };
export const FEN_ETAGE = { z: -4, y0: 7.3, y1: 9.7, demi: 2.0 };
/** Table de la cuisine (centre, hauteur du plateau, demi-dimensions). */
export const TABLE = { x: -21, z: 0, haut: 1.65, dx: 2.2, dz: 3.6 };
export const LAMPE: V3 = [-21, 3.9, 0];
/** Objets sur la table. */
export const TASSE: V3 = [-21.5, 1.7, -2.6];
export const ASSIETTE_A: V3 = [-22.3, 1.7, -1.6];
export const ASSIETTE_B: V3 = [-19.7, 1.7, 1.7];
export const LETTRE: V3 = [-21.0, 1.72, 0.3];
/** Calendrier au mur du fond (centre) et horloge. */
export const CALENDRIER: V3 = [-29.3, 3.7, -0.8];
export const HORLOGE: V3 = [-29.3, 4.5, 3.4];
/** Chaises (centre au sol, lacet = direction du regard de qui s'y assoit). */
export const CHAISES: Array<{ p: V3; ry: number }> = [
  { p: [-24.7, 0, -1.8], ry: Math.PI / 2 },
  { p: [-24.7, 0, 1.8], ry: Math.PI / 2 },
  { p: [-17.3, 0, -1.8], ry: -Math.PI / 2 },
  { p: [-17.3, 0, 1.8], ry: -Math.PI / 2 },
];
/** Lampadaires (éteints) de la rue : x = ±7,6 tous les 24 en z. */
export const LAMPADAIRES: V3[] = [];
for (let k = -2; k <= 5; k++) {
  LAMPADAIRES.push([-7.6, 0, k * 24 + 12], [7.6, 0, k * 24]);
}
/** Position de départ du narrateur et du gardien dans la rue. */
export const NAR_RUE: V3 = [-2.4, 0, 35];
export const GARDIEN_RUE: V3 = [-2.1, 0, 31.2];
/** Seuil (porche) : devant la porte. */
export const SEUIL: V3 = [-10.9, 0, PORTE.z];

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lisse = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
export const mel = (a: number, b: number, k: number) => a + (b - a) * k;
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

import type { Cam } from "../../../../maths";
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
