/**
 * Lieu « maison » (règle n°9) — repère et constantes du décor, SANS React ni three.js (utilisables par les plans et par les scripts de contrôle).
 * Repère : y = haut ; la rue file le long de l'axe z (la caméra d'ouverture est vers +z, la fin de la rue vers -z) ; la maison familiale du narrateur
 * borde le côté ouest (x < 0) de la rue : sa façade est le plan x = -12, la cuisine est derrière (x de -29,4 à -12,6). Un adulte mesure ≈ 3 unités.
 */
export type V3 = [number, number, number];

/** Plan de la façade de la maison familiale. */
export const FAC = -12;
/** Intérieur de la cuisine : x de -29,4 à -12,6 ; z de -9,4 à 9,4 ; plafond à 7. */
export const CUI = { x0: -29.4, x1: -12.6, z0: -9.4, z1: 9.4, h: 7 };
/** Porte d'entrée : centre z, demi-largeur, hauteur ; charnière côté +z (la porte s'ouvre vers l'intérieur). */
export const PORTE = { z: 5, demi: 1.8, h: 5.4, charniere: 6.8 };
/** Fenêtre de la cuisine (vue de la rue) et fenêtre de l'étage éclairée (silhouette). */
export const FEN_CUI = { z: -4, y0: 2.4, y1: 5.8, demi: 2.6 };
export const FEN_ETAGE = { z: -4, y0: 8.8, y1: 12.2, demi: 2.2 };
/** Table de la cuisine (centre, hauteur du plateau, demi-dimensions). */
export const TABLE = { x: -21, z: 0, haut: 2.1, dx: 2.2, dz: 4 };
export const LAMPE: V3 = [-21, 4.55, 0];
/** Objets sur la table. */
export const TASSE: V3 = [-21.5, 2.2, -2.9];
export const ASSIETTE_A: V3 = [-22.3, 2.2, -1.7];
export const ASSIETTE_B: V3 = [-19.7, 2.2, 1.9];
export const LETTRE: V3 = [-21.0, 2.2, 0.35];
/** Calendrier au mur du fond (centre) et horloge. */
export const CALENDRIER: V3 = [-29.3, 4.7, -3.2];
export const HORLOGE: V3 = [-29.3, 5.6, 2.6];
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
export const SEUIL: V3 = [-13.4, 0, PORTE.z];

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lisse = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
export const mel = (a: number, b: number, k: number) => a + (b - a) * k;
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
