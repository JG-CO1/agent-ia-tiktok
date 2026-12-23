/**
 * « Le p'tit déj » (metro) — les autres lieux : l'appartement en coupe (elle en haut, lui en bas : ils ne se croisent jamais), la cuisine (le frigo, le mot, la table
 * sous la fenêtre), la voie la nuit (papa resserre les rails), la roue qui freine, la cabine de conduite et la sortie du tunnel. PUR.
 */
import { ASSISE, chaise, commode, etagere, lit, plante, porte, repere, table, tapis } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { PI, borne, k01, mel, tr, type V3 } from "../fleurs/poses";
import { N, al, memo, nuance } from "./outils";
import { C } from "./rame";
import { gobelet, thermos } from "./station";
import { texMot, texPub, texSpot, texVille } from "./toile";

// ------------------------------------------------------------------ L'appartement en coupe (deux étages)
export const ETAGE = 4.05, H_ET = 3.72, FD = -2.7, PORTE_AP = -1.55;
export const LIT_P: V3 = [1.25, 0, -1.35], LIT_J: V3 = [1.25, ETAGE, -1.35], LIT_HA = 0.72;
/** Lits le long du mur du fond, tête à droite : l'endormi est couché le long de x. */
export const appart = memo(() => {
  const L = liste();
  for (const [y, c, sb, sc] of [[0, "#5E7AA0", "#4A628A", "bas"], [ETAGE, "#F0C48A", "#D8926A", "haut"]] as const) {
    bx(L, [0, y - 0.16, -0.7], [5.9, 0.32, 4.1], "#A8743E", "parquet", undefined, null, undefined, "sol"); bx(L, [0, y - 0.16, 1.4], [6.2, 0.36, 0.12], "#F4EEDF", "platre", undefined, null, undefined, N);
    const g = PORTE_AP - 0.72, d = PORTE_AP + 0.72; // mur du fond percé d'une porte
    bx(L, [(-2.95 + g) / 2, y + H_ET / 2, FD], [g + 2.95, H_ET, 0.2], c, "platre", undefined, null, undefined, "mur"); bx(L, [(d + 2.95) / 2, y + H_ET / 2, FD], [2.95 - d, H_ET, 0.2], c, "platre", undefined, null, undefined, "mur"); bx(L, [PORTE_AP, y + (3.1 + H_ET) / 2, FD], [1.44, H_ET - 3.1, 0.2], c, "platre", undefined, null, undefined, "mur");
    bx(L, [(d + 2.95) / 2, y + 0.5, FD + 0.12], [2.95 - d, 1.0, 0.05], sb, "bois", undefined, null, undefined, N); for (const q of [g, d]) bx(L, [q, y + 1.56, FD + 0.06], [0.14, 3.2, 0.26], "#F4EEDF", "bois", undefined, null, undefined, N); bx(L, [PORTE_AP, y + 3.16, FD + 0.06], [1.6, 0.14, 0.26], "#F4EEDF", "bois", undefined, null, undefined, N);
    bx(L, [PORTE_AP, y + 1.6, FD - 1.3], [2.0, 3.4, 0.1], sc === "bas" ? "#8A93A8" : "#C8A07A", "platre", undefined, null, undefined, N);
    for (const s of [-1, 1]) bx(L, [s * 3.03, y + H_ET / 2, -0.65], [0.16, H_ET, 4.1], "#E8DFCC", "platre", undefined, null, undefined, "mur");
  }
  bx(L, [0, ETAGE + H_ET + 0.14, -0.7], [6.2, 0.28, 4.1], "#B8553E", "sans", undefined, null, undefined, N); for (let i = 0; i < 9; i++) bx(L, [-2.8 + i * 0.7, ETAGE + H_ET + 0.36, 1.2], [0.62, 0.2, 0.4], i % 2 ? "#C8604A" : "#B04E38", "brique", undefined, null, undefined, N);
  lit(L, repere([LIT_P[0], 0, LIT_P[2]], -PI / 2), [1.55, 3.1], "#3E4E6A", "#E8ECF2", "#4A6AA8", LIT_HA); lit(L, repere([LIT_J[0], ETAGE, LIT_J[2]], -PI / 2), [1.5, 3.1], "#F4EFE4", "#FFF3DC", "#F2A03A", LIT_HA);
  // en bas, chez papa : patère, bottes, table de chevet
  for (const x of [-0.45, -0.1]) cy(L, [x, 2.5, FD + 0.18], [0.08, 0.2, 0.08], "#B8863A", "metal", [PI / 2, 0, 0], null, undefined, N); bx(L, [-0.28, 2.5, FD + 0.12], [0.8, 0.14, 0.05], "#7A5232", "bois", undefined, null, undefined, N);
  tapis(L, [-1.3, 0.01, -0.2], [1.8, 1.3], "#C8503E", "#F2D8A8"); commode(L, repere([-2.45, 0, -1.6], PI / 2), [1.0, 0.95, 0.7], "#6A4A30", 2); 
  // en haut, chez Jade : guirlande de photos, étoiles, tapis, plante
  tapis(L, [-0.9, ETAGE + 0.01, -0.1], [2.0, 1.3], "#3E9AA8", "#F4EFE4"); etagere(L, repere([-2.6, ETAGE, -1.5], PI / 2), [1.1, 1.7, 0.5], 4, "#F4EFE4", 3); plante(L, [2.55, ETAGE, 0.6], 0.9, 0, "#C86A3E", 3);
  for (let i = 0; i < 7; i++) { const x = 0.0 + i * 0.42, y = ETAGE + 2.95 - 0.14 * Math.sin((i / 6) * PI); for (const r of [0, PI / 4]) bx(L, [x, y, FD + 0.16], [0.17, 0.17, 0.05], "#FFD84A", "mat", [0, 0, r], null, undefined, N); }
  pq(L, [1.35, ETAGE + 2.0, FD + 0.12], [1.5, 0.75], texPub(1)); pq(L, [1.6, 2.35, FD + 0.12], [1.3, 0.65], texPub(0));
  return L;
});
/** Les deux portes du fond ; `a` : ouvertures (rad, vers le fond) en bas et en haut. */
export function portesAppart(L: ListeO, bas: number, haut: number): void {
  porte(L, [PORTE_AP - 0.66, 0, FD], 0, bas, { l: 1.32, h: 3.08, c: "#C8503E" }); porte(L, [PORTE_AP - 0.66, ETAGE, FD], 0, haut, { l: 1.32, h: 3.08, c: "#3E9AA8" });
}

// ------------------------------------------------------------------ La cuisine
export const FRIGO: V3 = [1.35, 0, -2.0], FR_Z = -1.28, MOT: V3 = [1.2, 2.12, FR_Z + 0.03], TABLE_C: V3 = [-1.1, 0, -1.45], H_TC = 1.16;
export const cuisine = memo(() => {
  const L = liste();
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) bx(L, [-2.75 + i * 1.1, -0.1, -2.2 + j * 1.1], [1.09, 0.2, 1.09], (i + j) % 2 ? "#E8DFC8" : "#5E9A94", "carrelage", undefined, null, undefined, "sol");
  const c = "#F0C98A"; // mur du fond, fenêtre au-dessus de la table
  bx(L, [-2.75, 2, -2.75], [0.7, 4, 0.2], c, "platre", undefined, null, undefined, "mur"); bx(L, [1.45, 2, -2.75], [3.3, 4, 0.2], c, "platre", undefined, null, undefined, "mur"); bx(L, [-1.3, 0.75, -2.75], [2.2, 1.5, 0.2], c, "platre", undefined, null, undefined, "mur"); bx(L, [-1.3, 3.75, -2.75], [2.2, 0.5, 0.2], c, "platre", undefined, null, undefined, "mur");
  for (const [p, s] of [[[-2.38, 2.5, -2.66], [0.12, 2.1, 0.2]], [[-0.22, 2.5, -2.66], [0.12, 2.1, 0.2]], [[-1.3, 1.5, -2.62], [2.4, 0.12, 0.36]], [[-1.3, 3.5, -2.66], [2.3, 0.12, 0.2]], [[-1.3, 2.5, -2.7], [0.07, 2.0, 0.1]], [[-1.3, 2.85, -2.7], [2.1, 0.06, 0.1]]] as Array<[V3, V3]>) bx(L, p, s, "#FBF6EA", "bois", undefined, null, undefined, N);
  for (const x of [-2.55, -0.05]) for (let i = 0; i < 4; i++) bx(L, [x + (x < -1 ? 0.09 : -0.09) * i - (x < -1 ? 0.12 : -0.12), 2.55, -2.46 + 0.04 * (i % 2)], [0.12, 2.2, 0.07], "#E8644A", "tissu", undefined, null, undefined, N); tube(L, [-2.85, 3.68, -2.46], [0.25, 3.68, -2.46], 0.06, "#B8863A", "metal");
  for (const s of [-1, 1]) bx(L, [s * 3.1, 2, 0], [0.2, 4, 5.6], nuance(c, 0.96), "platre", undefined, null, undefined, "mur");
  // le frigo, arrondi, bleu pâle ; ses aimants
  bx(L, [FRIGO[0], 1.62, FRIGO[2]], [1.45, 3.1, 1.36], "#A8D4DC", "lisse", undefined, null, undefined, "frigo"); bx(L, [FRIGO[0], 0.72, FR_Z - 0.02], [1.38, 1.1, 0.08], "#B8DEE4", "lisse", undefined, null, undefined, N); bx(L, [FRIGO[0], 2.24, FR_Z - 0.02], [1.38, 1.82, 0.08], "#B8DEE4", "lisse", undefined, null, undefined, N);
  for (const y of [1.6, 1.14]) bx(L, [FRIGO[0] - 0.55, y, FR_Z + 0.08], [0.07, 0.36, 0.1], "#D8DCE4", "metal", undefined, null, undefined, N); for (const x of [-0.55, 0.55]) bx(L, [FRIGO[0] + x, 0.05, FRIGO[2] + 0.4], [0.16, 0.1, 0.16], "#2A2E38", "mat", undefined, null, undefined, N);
  for (const [x, y, k] of [[1.85, 2.9, "#E8504A"], [1.75, 1.95, "#4E9A6A"], [0.86, 2.95, "#7A5AB8"], [1.9, 2.45, "#3E7CC8"]] as Array<[number, number, string]>) cy(L, [x, y, FR_Z + 0.05], [0.14, 0.06, 0.14], k, "lisse", [PI / 2, 0, 0], null, undefined, N); bx(L, [1.72, 2.72, FR_Z + 0.03], [0.34, 0.26, 0.02], "#F4F0E2", "papier", [0, 0, -0.08], null, undefined, N);
  bx(L, [FRIGO[0] - 0.2, 3.3, -2.1], [0.7, 0.26, 0.5], "#C89A5A", "laine", undefined, null, undefined, N); cy(L, [FRIGO[0] + 0.42, 3.42, -2.1], [0.34, 0.5, 0.34], "#E8A03A", "lisse", undefined, null, undefined, N);
  // plan de travail, évier, étagère, bouilloire
  bx(L, [0.28, 0.62, -2.2], [0.62, 1.24, 0.95], "#3E9A94", "bois", undefined, null, undefined, "meuble"); bx(L, [0.28, 1.28, -2.18], [0.68, 0.1, 1.02], "#E8DCC0", "pierre", undefined, null, undefined, "meuble"); sp(L, [0.28, 1.52, -2.2], [0.42, 0.4, 0.42], "#D8443A", "lisse"); tube(L, [0.45, 1.55, -2.2], [0.62, 1.7, -2.2], 0.07, "#D8443A", "lisse"); bx(L, [0.28, 1.78, -2.2], [0.3, 0.06, 0.06], "#2A2E38", "mat", undefined, null, undefined, N);
  bx(L, [0.28, 2.6, -2.5], [0.7, 0.08, 0.34], "#8A5E36", "bois", undefined, null, undefined, N); ["#E8A03A", "#4E9A6A", "#D8506A"].forEach((k, i) => cy(L, [0.06 + i * 0.22, 2.77, -2.48], [0.17, 0.26, 0.17], k, "lisse", undefined, null, undefined, N));
  // la table sous la fenêtre, deux chaises côte à côte (dos à nous)
  table(L, repere(TABLE_C), [2.5, H_TC, 1.05], "#B8743E", "bois"); chaise(L, repere([-1.75, 0, -0.42], PI), undefined, "#4E8A84"); chaise(L, repere([-0.45, 0, -0.42], PI), undefined, "#C8604A");
  cy(L, [-2.1, H_TC + 0.05, -1.75], [0.3, 0.1, 0.3], "#F4EFE4", "lisse", undefined, null, undefined, N); for (let i = 0; i < 3; i++) sp(L, [-2.16 + i * 0.07, H_TC + 0.16, -1.78 + 0.06 * (i % 2)], [0.19, 0.19, 0.19], ["#E8443A", "#F2B43C", "#7AB84A"][i], "lisse");
  tapis(L, [0.2, 0.01, 0.9], [2.6, 1.6], "#D8604A", "#F4E4C0");
  tube(L, [-1.1, 4.0, -1.1], [-1.1, 3.35, -1.1], 0.05, "#2A2E38"); for (let i = 0; i < 4; i++) cy(L, [-1.1, 3.35 - i * 0.075, -1.1], [0.36 + i * 0.16, 0.08, 0.36 + i * 0.16], "#E8A03A", "lisse", undefined, null, undefined, N);
  return L;
});
/** Ville par la fenêtre (0 nuit, 1 matin). */
export const dehors = (L: ListeO, j: number): void => pq(L, [-1.3, 2.4, -3.3], [4.6, 3.4], texVille(j), { brut: j ? 1.0 : 0.9 });
/** Ampoule de la suspension. */
export const ampoule = (L: ListeO, on: number): void => { if (on > 0.02) sp(L, [-1.1, 3.02, -1.1], [0.26, 0.26, 0.26], "#FFE2A8", "lum", undefined, null, 1.0 + 1.3 * on); };
/** Le mot et son aimant en étoile ; `k` 0..1 : l'aimant arrive de la caméra ; `froisse` : il se soulève un peu. */
export function motFrigo(L: ListeO, k: number, T: number, souffle = 0): void {
  const a = 0.05 * souffle * Math.sin(T * 3), M = tr(null, [MOT[0], MOT[1] + 0.34, MOT[2]], [-0.03 - Math.abs(a), 0, 0.05]);
  pq(L, [0, -0.36, 0.005], [0.78, 0.78], texMot(), { M, rug: 0.9 }); bx(L, [0, -0.36, -0.012], [0.78, 0.78, 0.012], "#F2D870", "papier", undefined, M, undefined, N);
  const z = 0.06 + 1.5 * (1 - k), A = tr(M, [0.02, -0.06, z], [0.9 * (1 - k), 1.6 * (1 - k), 0.2]);
  for (let i = 0; i < 5; i++) { const w = (i / 5) * 2 * PI; bx(L, [Math.sin(w) * 0.075, Math.cos(w) * 0.075, 0], [0.07, 0.13, 0.06], "#FFC21A", "lisse", [0, 0, -w], A, undefined, N); } cy(L, [0, 0, 0], [0.13, 0.065, 0.13], "#FFD24A", "lisse", [PI / 2, 0, 0], A, undefined, N);
}
/** Le rond de la lampe frontale sur le frigo. */
export const rond = (L: ListeO, x: number, y: number, r: number, k: number): void => { if (k > 0.03) pq(L, [x, y, FR_Z + 0.045], [r * 2, r * 2], texSpot(), { alpha: true, additif: true, opac: Math.round(k * 10) / 10 * 0.45, brut: 0.8 }); };

// ------------------------------------------------------------------ La voie, la nuit
export const voie = memo(() => {
  const L = liste();
  for (let i = 0; i < 8; i++) {
    const z = 4.5 - i * 5; bx(L, [0, -0.25, z], [7.4, 0.3, 5], "#3E3A38", "pave", undefined, null, undefined, "sol"); for (const s of [-1, 1]) { bx(L, [s * 1.25, 0.08, z], [0.12, 0.24, 5], "#B8BEC8", "metal", undefined, null, undefined, "rail"); bx(L, [s * 1.25, -0.04, z], [0.36, 0.08, 5], "#5A5450", "metal", undefined, null, undefined, N); }
    for (let q = 0; q < 5; q++) bx(L, [0, -0.08, z - 2 + q], [3.8, 0.14, 0.42], "#6A4E38", "bois", undefined, null, undefined, "traverse");
    for (const s of [-1, 1]) { bx(L, [s * 3.7, 1.8, z], [0.4, 4.2, 5], "#4A5062", "beton", undefined, null, undefined, "mur"); bx(L, [s * 2.9, 4.5, z], [2.2, 0.36, 5], "#434959", "sans", [0, 0, -s * 0.75], null, undefined, N); bx(L, [s * 3.42, 2.4, z], [0.12, 0.12, 5], "#8A4A34", "mat", undefined, null, undefined, N); bx(L, [s * 3.42, 2.75, z], [0.12, 0.12, 5], "#3A5A66", "mat", undefined, null, undefined, N); }
    bx(L, [0, 5.2, z], [4.2, 0.3, 5], "#3C4252", "sans", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [s * 3.45, 1.8, z - 2.4], [0.24, 4.2, 0.4], "#5A6074", "beton", undefined, null, undefined, N);
    bx(L, [i % 2 ? 3.3 : -3.3, 3.2, z - 0.4], [0.2, 0.3, 0.8], i % 3 ? "#FFC878" : "#FFE0A8", "lum", undefined, null, 1.9, N);
  }
  bx(L, [0, 2.4, -36], [8, 6, 0.2], "#0A0C14", "sans", undefined, null, undefined, N);
  // caisse à outils, projecteur de chantier, cônes
  bx(L, [-2.35, 0.14, 0.4], [1.0, 0.5, 0.55], "#D8443A", "tole", undefined, null, undefined, "caisse"); bx(L, [-2.35, 0.48, 0.4], [0.5, 0.08, 0.1], "#2A2E38", "mat", undefined, null, undefined, N);
  for (const [x, z] of [[2.4, -1.6], [-2.6, -3.4]]) { cy(L, [x, 0.0, z], [0.6, 0.06, 0.6], "#F0702A", "lisse", undefined, null, undefined, N); for (let i = 0; i < 5; i++) cy(L, [x, 0.1 + i * 0.14, z], [0.42 - 0.075 * i, 0.15, 0.42 - 0.075 * i], i % 2 ? "#F4EFE4" : "#F0702A", "lisse", undefined, null, undefined, N); }
  tube(L, [2.7, -0.1, 0.9], [2.7, 1.9, 0.9], 0.08, "#8A93A2", "metal"); bx(L, [2.7, 2.0, 0.9], [0.7, 0.44, 0.3], "#F2B63A", "tole", [0.3, -1.0, 0], null, undefined, N); bx(L, [2.55, 1.97, 0.98], [0.56, 0.32, 0.12], "#FFF3D0", "lum", [0.3, -1.0, 0], null, 1.5, N);
  return L;
});

// ------------------------------------------------------------------ La roue qui freine
export function roue(L: ListeO, x: number): void {
  for (let i = -2; i <= 2; i++) { bx(L, [i * 4, -1.02, 0], [4, 0.3, 0.42], "#C4CBD6", "metal", undefined, null, undefined, N); bx(L, [i * 4, -1.25, 0], [4, 0.2, 0.8], "#5A5450", "metal", undefined, null, undefined, N); bx(L, [i * 4, -1.6, -1], [4, 0.5, 8], "#3A3634", "pave", undefined, null, undefined, "sol"); }
  for (let i = -9; i <= 9; i++) bx(L, [i * 1.1 - (((x % 1.1) + 1.1) % 1.1), -1.38, -0.6], [0.5, 0.2, 4.4], "#6A4E38", "bois", undefined, null, undefined, N);
  const a = -x / 0.92;
  for (const X of [-1.85, 1.85]) {
    const M = tr(null, [X, 0.05, 0], [0, 0, a]);
    cy(L, [0, 0, 0], [1.86, 0.36, 1.86], "#8A93A2", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, 0, -0.2], [2.1, 0.12, 2.1], "#6E7684", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, 0, 0.17], [1.5, 0.06, 1.5], "#5A6270", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, 0, 0.24], [0.56, 0.16, 0.56], "#C4CBD6", "metal", [PI / 2, 0, 0], M, undefined, N);
    for (let i = 0; i < 6; i++) { const w = (i / 6) * 2 * PI; cy(L, [Math.cos(w) * 0.5, Math.sin(w) * 0.5, 0.21], [0.16, 0.06, 0.16], "#2A2F3A", "metal", [PI / 2, 0, 0], M, undefined, N); }
    const s = X < 0 ? 1 : -1; bx(L, [X + s * 1.08, 0.05, 0.02], [0.24, 0.8, 0.34], "#B8442E", "metal", undefined, null, undefined, N); bx(L, [X + s * 1.26, 0.35, 0.02], [0.2, 1.3, 0.22], "#3A4252", "metal", undefined, null, undefined, N);
  }
  bx(L, [0, 0.62, 0.1], [4.6, 0.42, 0.5], "#39404E", "tole", undefined, null, undefined, N); for (const q of [-0.5, 0, 0.5]) for (let i = 0; i < 5; i++) cy(L, [q, 0.95 + i * 0.13, 0.12], [0.34, 0.07, 0.34], i % 2 ? "#E0A93A" : "#C48A2A", "metal", undefined, null, undefined, N);
  for (let i = -1; i <= 1; i++) { bx(L, [i * 5, 2.3, 0.2], [5, 1.2, 0.3], C.teal, "tole", undefined, null, undefined, N); bx(L, [i * 5, 2.85, 0.24], [5, 0.14, 0.3], C.corail, "tole", undefined, null, undefined, N); bx(L, [i * 5, 1.62, 0.15], [5, 0.24, 0.3], "#2A2F3A", "tole", undefined, null, undefined, N); bx(L, [i * 5, 3.6, 0.2], [5, 1.4, 0.3], C.ext, "tole", undefined, null, undefined, N); }
  bx(L, [0, 1.5, -3.6], [22, 7, 0.3], "#1A1D26", "sans", undefined, null, undefined, N);
}

// ------------------------------------------------------------------ La cabine de conduite (l'avant est vers −z, nous sommes derrière ou devant)
export const PUPITRE_Z = -1.35;
/** `fond` : la cloison du fond ; retirée quand la caméra recule derrière eux (mur amovible). */
const cabineDe = (fond: boolean): ListeO => {
  const L = liste();
  bx(L, [0, -0.12, 0.6], [4.4, 0.24, 4.6], C.sol, "beton", undefined, null, undefined, "sol");
  for (const s of [-1, 1]) { bx(L, [s * 2.2, 0.62, 0.6], [0.16, 1.24, 4.6], C.mur, "mat", undefined, null, undefined, "paroi"); bx(L, [s * 2.2, 3.6, 0.6], [0.16, 0.7, 4.6], C.mur, "mat", undefined, null, undefined, "paroi"); for (const z of [-1.6, 0.9, 2.8]) bx(L, [s * 2.2, 2.25, z], [0.18, 2.1, 0.26], C.mur, "mat", undefined, null, undefined, "paroi"); }
  // pupitre incliné, écrans, boutons, manette
  bx(L, [0, 0.56, PUPITRE_Z - 0.25], [4.2, 1.12, 0.9], "#3A4456", "tole", undefined, null, undefined, "pupitre"); bx(L, [0, 1.2, PUPITRE_Z - 0.2], [4.2, 0.12, 1.02], "#4A566C", "tole", [0.16, 0, 0], null, undefined, "pupitre");
  for (const [x, c] of [[-1.15, "#7AD0F0"], [-0.45, "#5AE08A"]] as const) { bx(L, [x, 1.42, PUPITRE_Z - 0.5], [0.6, 0.42, 0.1], "#20242E", "mat", [-0.35, 0, 0], null, undefined, N); bx(L, [x, 1.425, PUPITRE_Z - 0.44], [0.5, 0.32, 0.05], c, "lum", [-0.35, 0, 0], null, 0.9, N); }
  for (let i = 0; i < 8; i++) cy(L, [0.3 + 0.24 * (i % 4), 1.31 - 0.03 * Math.floor(i / 4), PUPITRE_Z - 0.42 + 0.24 * Math.floor(i / 4)], [0.13, 0.08, 0.13], ["#F0614A", "#FFC23A", "#5AE08A", "#7AD0F0"][(i * 3) % 4], i % 3 ? "lisse" : "lum", undefined, null, 1.1, N);
  // montants du pare-brise, visière, plafond
  for (const x of [-2.05, 2.05]) bx(L, [x, 2.5, PUPITRE_Z - 0.75], [0.26, 2.7, 0.2], C.ext, "tole", undefined, null, undefined, N); bx(L, [0, 1.2, PUPITRE_Z - 0.78], [4.2, 0.2, 0.2], C.ext, "tole", undefined, null, undefined, N); bx(L, [0, 3.86, PUPITRE_Z - 0.75], [4.4, 0.36, 0.24], C.ext, "tole", undefined, null, undefined, N);
  bx(L, [0, 4.02, 0.6], [4.4, 0.12, 4.6], "#EDE5D2", "sans", undefined, null, undefined, N); bx(L, [0, 3.93, 0.8], [1.6, 0.05, 0.4], "#FFF1D4", "lum", undefined, null, 1.1, N);
  if (fond) { bx(L, [0, 2.0, 2.95], [4.4, 4.0, 0.14], C.tealF, "tole", undefined, null, undefined, "cloison"); bx(L, [0.9, 1.9, 2.86], [1.2, 3.2, 0.06], C.corail, "tole", undefined, null, undefined, N); bx(L, [0.9, 2.5, 2.82], [0.8, 1.2, 0.04], "#20304A", "lisse", undefined, null, undefined, N); }
  // la face avant, vue du tunnel : bande corail, phares, tampon
  const zf = PUPITRE_Z - 0.86; bx(L, [0, 0.52, zf], [4.4, 1.24, 0.14], C.teal, "tole", undefined, null, undefined, N); bx(L, [0, 1.06, zf - 0.06], [4.42, 0.14, 0.1], C.corail, "tole", undefined, null, undefined, N); bx(L, [0, -0.28, zf], [4.2, 0.4, 0.3], "#2A2F3A", "metal", undefined, null, undefined, N);
  for (const x of [-1.5, 1.5]) { cy(L, [x, 0.55, zf - 0.1], [0.56, 0.12, 0.56], "#2A2F3A", "metal", [PI / 2, 0, 0], null, undefined, N); cy(L, [x, 0.55, zf - 0.17], [0.42, 0.06, 0.42], "#FFF0C0", "lum", [PI / 2, 0, 0], null, 1.5, N); }
  // siège de papa
  bx(L, [-0.72, ASSISE(1.04) - 0.1, 0.35], [0.98, 0.2, 0.9], C.corail, "cuir", undefined, null, undefined, "~siege"); cy(L, [-0.72, 0.17, 0.35], [0.3, 0.36, 0.3], "#4A5260", "metal", undefined, null, undefined, N); bx(L, [-0.72, ASSISE(1.04) + 0.42, 0.86], [0.92, 0.9, 0.16], C.corail, "cuir", [-0.08, 0, 0], null, undefined, "~siege");
  gobelet(L, tr(null, [1.62, 1.3, PUPITRE_Z - 0.2]), "etoile"); thermos(L, tr(null, [1.85, 0, -0.5], undefined, 0.9), true);
  return L;
};
export const cabine = memo(() => cabineDe(true)), cabineOuverte = memo(() => cabineDe(false));
/** Le mot du frigo, gardé contre le pare-brise ; la manette. */
export function tableauBord(L: ListeO, T: number, k: number): void {
  const M = tr(null, [0.02, 1.7, PUPITRE_Z - 0.55], [-0.2, 0, 0.06 + 0.02 * Math.sin(T * 7)], 0.82); pq(L, [0, 0, 0.012], [0.5, 0.5], texMot(), { M, rug: 0.9 }); pq(L, [0, 0, -0.012], [0.5, 0.5], texMot(), { M, r: [0, PI, 0], rug: 0.9 });
  for (let i = 0; i < 5; i++) { const w = (i / 5) * 2 * PI; bx(L, [Math.sin(w) * 0.05, 0.2 + Math.cos(w) * 0.05, 0.03], [0.05, 0.09, 0.04], "#FFC21A", "lisse", [0, 0, -w], M, undefined, N); }
  const A = tr(null, [-1.55, 1.24, PUPITRE_Z + 0.05], [mel(0.35, -0.35, k), 0, 0]); cy(L, [0, 0.18, 0], [0.08, 0.36, 0.08], "#C4CBD6", "metal", undefined, A, undefined, N); sp(L, [0, 0.4, 0], [0.2, 0.2, 0.2], "#1C2434", "lisse", undefined, A);
}
export const MANETTE = (k: number): V3 => { const a = mel(0.35, -0.35, k); return [-1.55, 1.24 + 0.42 * Math.cos(a), PUPITRE_Z + 0.05 + 0.42 * Math.sin(a)]; };
/** Devant : rails, tunnel qui défile vers nous, puis la sortie (`sx` = distance de la bouche du tunnel, < 0 : on est dehors). `x` chemin. */
export function devantRails(L: ListeO, x: number, sx: number): void {
  const z0 = PUPITRE_Z - 1.2, P = 60;
  for (let i = 0; i < 12; i++) { const z = z0 - 2.9 - i * 5.8; for (const s of [-1, 1]) bx(L, [s * 1.15, -1.3, z], [0.14, 0.2, 5.8], "#D8DCE4", "metal", undefined, null, undefined, N); bx(L, [0, -1.55, z], [9, 0.2, 5.8], "#6E665C", "pave", undefined, null, undefined, N); }
  for (let i = 0; i < 44; i++) { const z = z0 - i * 1.6 + (((x % 1.6) + 1.6) % 1.6); if (z < z0 + 0.5) bx(L, [0, -1.42, z], [3.3, 0.1, 0.5], "#6A4E38", "bois", undefined, null, undefined, N); }
  // le tunnel jusqu'à sa bouche
  if (sx > 0) for (let i = 0; i < 16; i++) {
    const u = i * 4 - (((x % 4) + 4) % 4) * 1, d = u + 4; if (d > sx + 2 || d < 0.6) continue; const z = z0 - d;
    for (const s of [-1, 1]) { bx(L, [s * 3.5, 1.2, z], [0.5, 5.4, 0.5], "#565E72", "beton", undefined, null, undefined, N); bx(L, [s * 2.7, 4.3, z], [2.3, 0.4, 0.5], "#565E72", "sans", [0, 0, -s * 0.7], null, undefined, N); if (i % 2) bx(L, [s * 3.2, 2.7, z + 1], [0.12, 0.2, 0.9], "#FFD9A0", "lum", undefined, null, 2.0, N); } bx(L, [0, 5.0, z], [3.6, 0.4, 0.5], "#565E72", "sans", undefined, null, undefined, N);
  }
  if (sx > 0) { const l = Math.min(sx, P); for (let i = 0; i < Math.ceil(l / 5.8); i++) { const a = i * 5.8, b = Math.min(l, a + 5.8), z = z0 - (a + b) / 2, e = b - a; if (e < 0.1) continue; for (const s of [-1, 1]) { bx(L, [s * 3.8, 1.2, z], [0.3, 5.6, e], "#2E3444", "sans", undefined, null, undefined, N); bx(L, [s * 2.9, 4.5, z], [2.6, 0.3, e], "#2A303E", "sans", [0, 0, -s * 0.7], null, undefined, N); } bx(L, [0, 5.3, z], [4, 0.3, e], "#262C3A", "sans", undefined, null, undefined, N); } }
  // dehors : herbe, arbres, immeubles, au soleil
  const z1 = z0 - Math.max(0, sx);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) { const z = z0 - 2.9 - i * 5.8; if (z - 2.9 < z1 || sx <= 0) { const h = Math.min(z + 2.9, z1), b = z - 2.9; if (h - b > 0.2) bx(L, [s * 8.5, -1.4, (h + b) / 2], [8, 0.4, h - b], "#7AB85A", "herbe", undefined, null, undefined, N); } }
    for (let i = 0; i < 13; i++) { const z = z0 - i * 5.5 + (((x % 5.5) + 5.5) % 5.5), g = Math.floor(x / 5.5) + i + (s > 0 ? 40 : 0); if (z > z1 - 1.5 || z > z0 + 1) continue;
      if (((g % 3) + 3) % 3 === 0) { const h = 6 + 5 * al(g); bx(L, [s * 10.5, h / 2 - 1.3, z], [4.4, h, 4.2], ["#E8A07A", "#F2C98A", "#C8D4DC", "#E8C0B0"][((g % 4) + 4) % 4], "platre", undefined, null, undefined, N); for (let q = 0; q < 6; q++) bx(L, [s * 8.26, 0.4 + 1.5 * Math.floor(q / 2), z - 1 + 2 * (q % 2)], [0.06, 0.8, 0.7], "#5A7A9A", "lisse", undefined, null, undefined, N); bx(L, [s * 10.5, h - 1.1, z], [4.8, 0.4, 4.6], "#B8553E", "brique", undefined, null, undefined, N); }
      else { const X = s * (5.6 + 1.4 * al(g * 3)); cy(L, [X, 0.0, z], [0.36, 2.6, 0.36], "#7A5232", "bois", undefined, null, undefined, N); for (const [a, b, c, r] of [[0, 2.1, 0, 2.2], [0.6, 1.6, 0.3, 1.5], [-0.6, 1.7, -0.3, 1.6]]) sp(L, [X + a, b, z + c], [r, r, r], ["#5EA84A", "#74B85A", "#4E9A46"][((g % 3) + 3) % 3], "herbe"); } }
  }
}
void borne; void k01; void sp;
