/**
 * « Règle n°19 : les rires » (rires) — géographie (1 u ≈ 0,6 m ; adulte ≈ 2,9 u). Cinq décors posés loin les uns des autres :
 *   - la RUELLE en pente (x = 0) : elle descend du nord (z négatif) vers nous ; maisons pointues tournées en biais, colline couverte de toits ;
 *   - le MUR DE LA RÈGLE (x = 60) : interrupteur condamné par une croix en bois, panneau n°19, puis affiche n°20 ;
 *   - la MAISON DE NINA en coupe (x = 100) : cave, salon, chambres, grenier ; façade retirée, comme une maison de poupée ;
 *   - la BOULANGERIE (160), la chambre des JUMEAUX (190), la cuisine de monsieur FERNAND (220).
 * Fichier PUR (aucun DOM).
 */
export type V3 = [number, number, number];
export const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
export const FOV_MINI = 41.5;

// ------------------------------------------------------------------ La ruelle
export const pente = (z: number) => (z > -4 ? 0 : (-4 - z) * 0.13);
export type MaisonR = { id: string; x: number; z: number; y: number; ry: number; w: number; p: number; h: number; r: number; mur: string; toit: string; volet: string };
const R = (id: string, x: number, z: number, ry: number, h: number, r: number, mur: string, toit: string, volet: string, w = 6): MaisonR => ({ id, x, z, y: pente(z + 2.5), ry, w, p: 6, h, r, mur, toit, volet });
export const MAISONS: MaisonR[] = [
  R("boul", -5.9, -6, 0.6, 6.2, 4.6, "#E4B9A8", "#6A4AB0", "#5C7FC0"),
  R("nous", 6.0, -8, -0.6, 6.0, 4.8, "#93A6DC", "#7A3FA6", "#F2E6D2"),
  R("m2", -6.6, -16, 0.55, 6.6, 5.0, "#D6C7E6", "#3F5FB4", "#B0567E"),
  R("m3", 6.8, -18, -0.55, 6.4, 4.4, "#E8CFA6", "#5A48A8", "#4E8C94"),
  R("m4", -6.8, -26, 0.5, 6.0, 4.8, "#A9C4DC", "#8A4AA6", "#E8D8B8"),
  R("m5", 7.0, -28, -0.5, 6.6, 5.2, "#DDA9B4", "#4466B8", "#6A4AA0"),
  R("m6", -0.4, -41, 0, 8.4, 6.0, "#CFC2EA", "#6A3FA0", "#4E78B8", 7),
];
export const BOUL = 0;
export const NOUS = 1;
/** Point du repère d'une maison (x à sa gauche vue de face… +z = devant la façade) vers le monde. */
export function surMaison(i: number, p: V3): V3 {
  const m = MAISONS[i];
  const c = Math.cos(m.ry);
  const s = Math.sin(m.ry);
  const z = p[2] + m.p / 2;
  return [m.x + p[0] * c + z * s, m.y + p[1], m.z - p[0] * s + z * c];
}
/** Balcon de la boulangère (repère de sa maison, z depuis la façade). */
export const BALCON: V3 = [0.4, 3.55, 0.85];
/** Colline : rangées de petites maisons, derrière et autour de la ruelle. */
export type Petite = { x: number; y: number; z: number; w: number; h: number; r: number; mur: string; toit: string; ry: number; g: number };
const MURS = ["#CDBBE4", "#E3BFB0", "#A8BEE0", "#E6D0AE", "#D8A8BC", "#B8D0D8"];
const TOITS = ["#6A4AB0", "#3F5FB4", "#8A4AA6", "#4B3F9A", "#5577C0"];
export const COLLINE: Petite[] = [];
for (let r = 0; r < 7; r++) {
  const n = 9 + r * 2;
  for (let i = 0; i < n; i++) {
    const g = r * 40 + i;
    const x = (i - (n - 1) / 2) * 7.6 + (al(g) - 0.5) * 2.4 + (r % 2 ? 3 : 0);
    COLLINE.push({ x, y: 6 + r * 6.2, z: -54 - r * 8.5 + (al(g * 3) - 0.5) * 2, w: 5 + al(g * 5) * 1.4, h: 5 + al(g * 7) * 1.8, r: 3.6 + al(g * 9) * 1.6, mur: MURS[g % 6], toit: TOITS[(g * 3 + r) % 5], ry: (al(g * 11) - 0.5) * 0.7, g });
  }
}
// derrière les maisons de la ruelle : une deuxième rangée, de chaque côté
[[-14.5, -13], [-15.5, -24], [-14, -35], [-10.5, -45], [14.8, -15], [15.6, -26], [14.4, -37], [9.5, -46], [-23, -30], [23, -32]].forEach(([x, z], i) => COLLINE.push({ x, z, y: pente(z + 2.5), w: 5.6, h: 6.4 + al(i * 3) * 1.4, r: 4.4, mur: MURS[(i * 2 + 1) % 6], toit: TOITS[(i * 3) % 5], ry: x < 0 ? 0.35 : -0.35, g: 500 + i }));

// ------------------------------------------------------------------ Le mur de la règle
export const MX = 60;
export const PANNEAU: V3 = [MX - 0.1, 4.55, 0.22];
export const L_PAN = 2.9;
export const LEVIER: V3 = [MX + 1.2, 1.95, 0.2];

// ------------------------------------------------------------------ La maison de Nina, en coupe
export const HX = 100;
export const h = (x: number, y: number, z: number): V3 => [HX + x, y, z];
export const XG = -6;
export const XD = 6.5;
export const PROF = 6.5;
export const Y_CAVE = -5.2;
export const Y_ETAGE = 5.0;
export const Y_TOIT = 9.6;
/** Mur entre la cave de Tom et l'escalier, et sa porte (z). */
export const X_CLOISON = 0.9;
export const PORTE_Z: [number, number] = [-3.35, -1.85];
export const H_PORTE = 3.0;
/** Escalier de la cave : du salon (à droite) à la porte (à gauche). */
export const ESC = { x0: 2.0, x1: 6.0, z: -2.6, l: 1.5, n: 13 };
export const TROU: [number, number] = [3.0, 6.0];
export const yEsc = (x: number) => Y_CAVE * (1 - Math.min(1, Math.max(0, (x - ESC.x0) / (ESC.x1 - ESC.x0))));
/** Tom sur sa caisse. */
export const TOM: V3 = [-3.3, Y_CAVE, -4.3];
export const H_CAISSE = 0.62;
export const FAUTEUIL = { x: -3.7, z: -4.5, ry: 0.3 };
export const H_FAUTEUIL = 0.62;
export const TABLE: V3 = [-0.4, 0, -4.2];
export const H_TABLE = 1.05;
export const H_ASSISE = 0.5;
export const LIT_N: V3 = [-4.0, Y_ETAGE, -4.2];
export const LIT_P: V3 = [4.0, Y_ETAGE, -4.6];
export const LIT_T: V3 = [1.2, Y_ETAGE, -2.6];
export const H_LIT = 0.75;

// ------------------------------------------------------------------ Les trois pièces
export const BX = 160;
export const JX = 190;
export const FX = 220;
