/**
 * « Règle n°8 : chaque regret devient un nuage » (nuages) — le monde : constantes et géométrie PURES (aucun DOM, aucun tsx ; lues par l'histoire,
 * les plans, le dessin et les sons). Deux lieux : 0 = l'extérieur (une seule carte continue), 1 = l'intérieur de la maison de la mère.
 *
 * Extérieur (unités ≈ un avatar de 3 u) : la RUE pavée court le long de -z (x = 0, chaussée |x| < 3,2, trottoirs 3,2 → 5,6 à y = 0,14, façades à colombages
 * en |x| = 5,6, de z = +18 à z = -46) ; au bout, le quai et la RIVIÈRE (z -48 → -63) ; le PONT de pierre (|x| < 2,6) ; la COLLINE monte de z = -64 (y 0)
 * à z = -104 (y 9) ; sur le plateau, la MAISON isolée de la mère (façade z = -120, porte en x = 0), son jardin clos (barrière, portillon, lanterne).
 */
export type V3 = [number, number, number];
export const PI = Math.PI;

export const TROT = 0.14;
export const RUE = { trot: 3.2, facade: 5.6, prof: 6.6, z0: 18, z1: -46 };
export const RIVIERE = { z0: -48, z1: -63, eau: -1.6 };
export const PONT = { x: 2.6, z0: -46.4, z1: -64 };
export const COLLINE = { z0: -64, z1: -104, h: 9 };
export const PLATEAU = 9;
/** maison de la mère : façade (z), largeur (x), profondeur, hauteur des murs */
export const MAISON = { z: -120, l: 9, p: 8, h: 5.4, porte: [0, PLATEAU, -120] as V3 };
export const JARDIN = { z0: -108, z1: -119.6, x: 7 };
export const LANTERNE: V3 = [1.75, PLATEAU, -107.6];
/** panneau « RÈGLE N°9 » (au bord du plateau, vu de loin dans le plan calme de l'appel) */
export const PANNEAU9: V3 = [0, PLATEAU + 3.95, MAISON.z + 0.08];
/** panneau municipal « RÈGLE N°8 » sur le trottoir de gauche */
export const PANNEAU8: V3 = [-4.55, TROT, -1.2];

export type Maison = { cote: 1 | -1; za: number; zb: number; h: number; mur: string; toit: string; volet: string; boulangerie?: boolean; voisine?: boolean };
const PAST = ["#BFE3D0", "#F2C6CF", "#F6E3A2", "#C9D9F0", "#E9D2B6", "#D8C8EC", "#F4D3B0"];
const TOITS = ["#4F5966", "#7A4B3E", "#5A5560", "#6B3F37"];
const VOLETS = ["#3E7A6A", "#B0485A", "#3C5E8C", "#8C6A2E"];
function rangee(cote: 1 | -1, bornes: Array<[number, number, number]>, special: Record<number, Partial<Maison>> = {}): Maison[] {
  return bornes.map(([za, zb, h], i) => ({ cote, za, zb, h, mur: PAST[(i * 3 + (cote > 0 ? 1 : 4)) % PAST.length], toit: TOITS[(i + (cote > 0 ? 0 : 2)) % TOITS.length], volet: VOLETS[(i * 2 + (cote > 0 ? 1 : 0)) % VOLETS.length], ...special[i] }));
}
/** Les maisons à colombages des deux côtés de la rue (za > zb : de l'avant vers le fond). */
export const MAISONS: Maison[] = [
  ...rangee(1, [[17.8, 10.6, 7.6], [10.2, 3.4, 8.4], [3.0, -3.4, 7.2], [-3.8, -10.6, 7.8], [-11.0, -17.6, 8.6], [-18.0, -24.8, 7.4], [-25.2, -31.4, 8.2], [-31.8, -38.4, 7.6], [-38.8, -45.6, 8.0]], { 3: { boulangerie: true, mur: "#F6E3A2" } }),
  ...rangee(-1, [[17.6, 11.0, 8.2], [10.6, 3.2, 7.4], [2.8, -4.0, 8.6], [-4.4, -11.2, 7.6], [-11.6, -18.4, 8.0], [-18.8, -25.0, 7.8], [-25.4, -32.0, 8.4], [-32.4, -38.8, 7.2], [-39.2, -45.6, 8.0]], { 1: { voisine: true, mur: "#F2C6CF" } }),
];
export const BOULANGERIE = MAISONS.find((m) => m.boulangerie)!;
export const VOISINE = MAISONS.find((m) => m.voisine)!;
export const zPorte = (m: Maison) => (m.za + m.zb) / 2;
/** Réverbères : trottoirs, tous les 9 u. */
export const REVERBERES: V3[] = [];
for (let z = 13.5; z > -44; z -= 9) {
  REVERBERES.push([5.0, TROT, z]);
  REVERBERES.push([-5.0, TROT, z - 3]);
}
export const H_REVERBERE = 4.6;

/** Hauteur du sol (pieds) en (x, z). */
export function solY(x: number, z: number): number {
  if (z > RUE.z1) return Math.abs(x) > RUE.trot ? TROT : 0;
  if (z > COLLINE.z0) return 0;
  if (z > COLLINE.z1) return (COLLINE.h * (COLLINE.z0 - z)) / (COLLINE.z0 - COLLINE.z1);
  return PLATEAU;
}
export const pose3 = (x: number, z: number): V3 => [x, solY(x, z), z];

/** La traînée grise (scène 5) : courbe paramétrée u = 0 (au-dessus du narrateur, dans la rue) → u = 1 (au-dessus de la maison). */
export const NUAGE_MAISON: V3 = [0, PLATEAU + 9.2, MAISON.z + 1.2];
export function trainee(u: number, z0: number): V3 {
  const z = z0 + (NUAGE_MAISON[2] - z0) * u;
  const y = 7.6 + (NUAGE_MAISON[1] - 7.6) * u + 4.2 * Math.sin(PI * u);
  const x = 5.5 * Math.sin(2.4 * PI * u) * (1 - u) * u * 3;
  return [x, y, z];
}

// ------------------------------------------------------------------ Intérieur (lieu 1) : salle de 10 × 8, plafond à 4,6
export const SALLE = { x: 5, z: 4, h: 4.6 };
export const FENETRE = { x: SALLE.x, z0: -0.9, z1: 1.3, y0: 1.2, y1: 3.3 };
/** étagères : y des planches (une rangée de bocaux posée sur chacune) */
export const PLANCHES = [0.42, 1.04, 1.66, 2.28, 2.9, 3.52];
export const PAS_BOCAL = 0.5;
/** rangées de bocaux : mur, origine, direction, nombre (le premier bocal de la première rangée est le « 14 MARS ») */
export type Rangee = { o: V3; dir: V3; n: number; ry: number };
export const RANGEES: Rangee[] = [];
for (const y of PLANCHES) {
  RANGEES.push({ o: [-SALLE.x + 0.75, y, -SALLE.z + 0.36], dir: [1, 0, 0], n: 18, ry: 0 });
  RANGEES.push({ o: [-SALLE.x + 0.36, y, SALLE.z - 1.0], dir: [0, 0, -1], n: 13, ry: PI / 2 });
  RANGEES.push({ o: [SALLE.x - 0.36, y, -SALLE.z + 0.75], dir: [0, 0, 1], n: 6, ry: -PI / 2 });
}
/** Le bocal « héros » (gros plan de l'étiquette « 14 MARS ») : sur le mur de gauche, à hauteur d'yeux. */
export const BOCAL_HEROS = { rangee: 3 * 3 + 1, j: 5 };
export function posBocal(r: number, j: number): V3 {
  const R = RANGEES[r];
  return [R.o[0] + R.dir[0] * j * PAS_BOCAL, R.o[1], R.o[2] + R.dir[2] * j * PAS_BOCAL];
}
export const CORDE = { a: [-4.4, 3.2, 0.85] as V3, b: [-0.8, 3.2, 0.85] as V3 };
export const TABLE: V3 = [-0.6, 0, 0.6];
