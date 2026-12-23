/** « Gaston » (pinces) — les peluches de la machine et GASTON, l'éléphant gris à une oreille, recousu. Tout est mou : traversable pour la physique. */
import type { V3, M4 } from "../fleurs/poses";
import { PI, alea, tr } from "../fleurs/poses";
import { bx, cy, type Fam, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";

/** Sphère traversable (tissu, mousse). */
export function so(L: ListeO, p: V3, s: V3, c: string, k: Fam = "laine", r?: V3, M: M4 | null = null, lum?: number): void {
  L.s.push({ m: tr(M, p, r, s), c, k, lum, nom: false });
}
const COUL = ["#E8604A", "#F2B83A", "#58B87A", "#4AA0D8", "#C86AD0", "#F08AB0", "#F2EDE0", "#A8744A", "#7AD0C0", "#F0803A"];
/** Peluche de fête foraine, haute de 1 u environ, assise, face vers +z. `k` : 0 ours, 1 lapin, 2 poussin, 3 grenouille, 4 chat, 5 pingouin. */
export function peluche(L: ListeO, M: M4, k: number, g: number): void {
  const c = [COUL[(g * 7) % 10], ["#F2EDE0", "#F2B8CC", "#B8C8F0", "#D8C0A0"][g % 4], ["#FFD23A", "#FFC02A"][g % 2], "#6CC04A", ["#F0803A", "#8A8E9A", "#3A3A48", "#F2D8B0"][g % 4], ["#2E3A5E", "#3A5E8A"][g % 2]][k];
  const clair = k === 5 ? "#FFFFFF" : nuance(c, 1.28);
  so(L, [0, 0.31, 0], [0.6, 0.6, 0.54], c, "laine", undefined, M);
  so(L, [0, 0.29, 0.14], [0.42, 0.44, 0.32], clair, "laine", undefined, M);
  so(L, [0, 0.76, 0.05], [0.54, 0.5, 0.5], c, "laine", undefined, M);
  for (const s of [-1, 1]) {
    so(L, [s * 0.18, 0.09, 0.27], [0.22, 0.2, 0.3], k === 2 || k === 5 ? "#F08A2A" : nuance(c, 0.9), "laine", undefined, M);
    so(L, [s * 0.3, 0.38, 0.1], [0.18, 0.34, 0.2], nuance(c, 0.94), "laine", [-0.5, 0, s * 0.5], M);
    if (k === 3) { so(L, [s * 0.16, 1.0, 0.1], [0.22, 0.22, 0.2], "#FFFFFF", "lisse", undefined, M); so(L, [s * 0.16, 1.01, 0.19], [0.1, 0.12, 0.06], "#15151C", "lisse", undefined, M); }
    else so(L, [s * 0.13, 0.81, 0.28], [0.085, 0.1, 0.05], "#15151C", "lisse", undefined, M);
    if (k === 0) so(L, [s * 0.22, 1.0, 0.0], [0.2, 0.2, 0.12], c, "laine", undefined, M);
    if (k === 1) so(L, [s * 0.13, 1.2, -0.02], [0.15, 0.5, 0.1], c, "laine", [-0.1, 0, -s * 0.2], M);
    if (k === 4) bx(L, [s * 0.17, 1.02, 0.02], [0.17, 0.2, 0.08], c, "laine", [0, 0, s * 0.35 + PI / 4], M, undefined, false);
  }
  if (k === 5) so(L, [0, 0.74, 0.17], [0.42, 0.36, 0.28], "#FFFFFF", "laine", undefined, M);
  if (k === 2 || k === 5) so(L, [0, 0.72, 0.33], [0.2, 0.09, 0.16], "#F08A2A", "tissu", undefined, M);
  else if (k !== 3) { so(L, [0, 0.7, 0.26], [0.24, 0.17, 0.16], clair, "laine", undefined, M); so(L, [0, 0.745, 0.345], [0.08, 0.055, 0.05], k === 1 ? "#E86A8A" : "#2A1E22", "lisse", undefined, M); }
}
const FIL = "#3A2E2A";
/** Gaston : 1 u de haut, assis, face vers +z. Une seule oreille (sa gauche, +x), l'autre côté est recousu. */
export function gaston(L: ListeO, M: M4): void {
  const G = "#8D929E", G2 = "#7C818D", G3 = "#A4A8B2", R = "#D29AA2";
  so(L, [0, 0.31, 0], [0.62, 0.62, 0.54], G, "laine", undefined, M);
  so(L, [0, 0.29, 0.12], [0.46, 0.48, 0.38], G3, "laine", undefined, M);
  so(L, [0, 0.78, 0.05], [0.58, 0.54, 0.52], G, "laine", undefined, M);
  so(L, [0.05, 0.97, 0.02], [0.3, 0.16, 0.28], G2, "laine", undefined, M);
  // la trompe, un peu molle
  ([[0, 0.7, 0.3, 0.23], [0.01, 0.62, 0.38, 0.2], [0.02, 0.53, 0.42, 0.18], [0.04, 0.44, 0.44, 0.165], [0.07, 0.36, 0.47, 0.155], [0.11, 0.31, 0.53, 0.15]] as Array<[number, number, number, number]>).forEach(([x, y, z, e], i) => so(L, [x, y, z], [e, e, e], i % 2 ? G2 : G, "laine", undefined, M));
  so(L, [0.13, 0.31, 0.585], [0.09, 0.09, 0.05], R, "tissu", undefined, M);
  // l'oreille qui reste : grande, tombante
  so(L, [0.43, 0.78, -0.02], [0.46, 0.56, 0.12], G2, "laine", [0, -0.45, -0.2], M);
  so(L, [0.435, 0.77, 0.035], [0.32, 0.4, 0.07], R, "tissu", [0, -0.45, -0.2], M);
  // l'oreille perdue : une cicatrice de gros points, un peu de bourre
  for (let i = 0; i < 7; i++) {
    const a = -0.72 + i * 0.24, y = 0.8 + 0.2 * Math.sin(a), z = 0.03 + 0.02 * Math.cos(i), x = -0.262 * Math.cos(a * 0.72) - 0.016;
    bx(L, [x, y, z], [0.03, 0.028, 0.15], FIL, "mat", [0.1 * (i % 2 ? 1 : -1), 0, 0], M, undefined, false);
  }
  for (let i = 0; i < 6; i++) { const a = -0.6 + i * 0.24; bx(L, [-0.262 * Math.cos(a * 0.72) - 0.01, 0.8 + 0.2 * Math.sin(a), 0.03], [0.03, 0.1, 0.03], FIL, "mat", undefined, M, undefined, false); }
  so(L, [-0.27, 0.93, -0.02], [0.08, 0.07, 0.08], "#FFFFFF", "laine", undefined, M);
  // yeux dépareillés : un bouton noir, un gros bouton marron cousu en croix
  cy(L, [0.135, 0.85, 0.285], [0.105, 0.035, 0.105], "#16161C", "lisse", [PI / 2 - 0.2, 0, -0.2], M, undefined, false);
  so(L, [0.12, 0.872, 0.308], [0.03, 0.03, 0.014], "#FFFFFF", "lum", undefined, M, 1.2);
  cy(L, [-0.135, 0.85, 0.285], [0.135, 0.035, 0.135], "#7A4A2A", "lisse", [PI / 2 - 0.2, 0, 0.2], M, undefined, false);
  for (const a of [PI / 4, -PI / 4]) bx(L, [-0.14, 0.853, 0.31], [0.075, 0.016, 0.014], "#F2E6C8", "mat", [-0.2, 0.2, a], M, undefined, false);
  // bras, jambes, semelles usées
  for (const s of [-1, 1]) {
    so(L, [s * 0.31, 0.39, 0.12], [0.21, 0.4, 0.22], G2, "laine", [-0.6, 0, s * 0.5], M);
    so(L, [s * 0.19, 0.1, 0.26], [0.25, 0.23, 0.38], G, "laine", undefined, M);
    so(L, [s * 0.19, 0.1, 0.435], [0.17, 0.16, 0.05], R, "tissu", undefined, M);
  }
  // pièce à carreaux recousue sur le ventre
  bx(L, [-0.1, 0.27, 0.3], [0.2, 0.18, 0.03], "#C8553D", "tissu", [-0.08, -0.25, 0.14], M, undefined, false);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; bx(L, [-0.1 + 0.105 * Math.cos(a), 0.27 + 0.095 * Math.sin(a), 0.315], [0.045, 0.014, 0.014], "#F2E6C8", "mat", [0, -0.25, a], M, undefined, false); }
  // vieux ruban bleu délavé
  so(L, [0, 0.55, 0.03], [0.5, 0.12, 0.46], "#5E84B8", "tissu", undefined, M);
  for (const s of [-1, 1]) so(L, [s * 0.1 - 0.1, 0.53, 0.26], [0.17, 0.11, 0.07], "#6E94C8", "tissu", [0, 0, s * 0.4], M);
  so(L, [0, 0.2, -0.29], [0.06, 0.2, 0.06], G2, "laine", [0.6, 0, 0], M);
}
/** Couche de peluches serrées sur un rectangle (centre `c`, taille `s`), hauteur `y`. */
export function couche(L: ListeO, c: [number, number], s: [number, number], y: number, n: [number, number], e: number, g: number, sauf?: (x: number, z: number) => boolean): void {
  for (let i = 0; i < n[0]; i++) for (let k = 0; k < n[1]; k++) {
    const q = g + i * 13 + k * 7;
    const x = c[0] + s[0] * ((i + 0.5) / n[0] - 0.5) + (alea(q) - 0.5) * 0.18, z = c[1] + s[1] * ((k + 0.5) / n[1] - 0.5) + (alea(q * 3) - 0.5) * 0.18;
    if (sauf?.(x, z)) continue;
    peluche(L, tr(null, [x, y + 0.12 * alea(q * 5), z], [(alea(q * 7) - 0.5) * 1.6, alea(q * 9) * 6.28, (alea(q * 11) - 0.5) * 1.5], e * (0.86 + 0.3 * alea(q * 13)), "YXZ"), Math.floor(alea(q * 17) * 6), Math.floor(alea(q * 19) * 50));
  }
}
