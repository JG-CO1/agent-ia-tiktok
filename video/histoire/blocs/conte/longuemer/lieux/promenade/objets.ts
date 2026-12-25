/** Lieu « promenade » : objets et bêtes. PUR. */
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { lampion, paume, type ActeurM } from "../../commun";
import { LAMPIONS } from "./decor";

export type Sq = Parameters<NonNullable<ActeurM["plus"]>>[1];
const TEINTES = ["#E0506A", "#F2C21E", "#4AB8C8", "#F0903A", "#8AC86A", "#F08AB0"];
/** Les lampions des guirlandes, qui se balancent (`k` 0..1 = allumés). `vent` : force du balancement. */
export function lampions(L: ListeO, T: number, k: number): void { LAMPIONS.forEach((p, i) => lampion(L, p, 0.5 + 0.1 * alea(i), TEINTES[(i * 5) % 6], k, T, i * 1.9)); }

/** Chien couché, museau posé sur les pattes, vers +z du repère. `dresse` 0..1 : il lève la tête et la tourne de `tourne` (rad). */
export function chien(L: ListeO, p: V3, ry: number, T: number, o: { c: string; c2: string; e?: number; g?: number; dresse?: number; tourne?: number; oreilles?: "tombe" | "pointe"; dort?: boolean }): void {
  const e = o.e ?? 1, g = o.g ?? 0, r = 0.02 * Math.sin(T * 1.9 + g), M = tr(null, p, [0, ry, 0], e), B = (q: V3, s: V3, c: string, rr?: V3, m: M4 = M) => bx(L, q, s, c, "laine", rr, m, undefined, false);
  B([0, 0.3 + r / 2, -0.35], [0.62, 0.5 + r, 1.15], o.c); B([0, 0.34 + r / 2, 0.18], [0.66, 0.52 + r, 0.42], o.c2); B([0, 0.5, -0.6], [0.5, 0.2, 0.5], o.c2);
  for (const s of [-1, 1]) { B([s * 0.26, 0.1, 0.72], [0.17, 0.17, 0.85], o.c); B([s * 0.26, 0.1, 1.16], [0.19, 0.18, 0.18], "#F4EEE2"); B([s * 0.36, 0.2, -0.62], [0.2, 0.36, 0.52], o.c); B([s * 0.38, 0.08, -0.36], [0.17, 0.15, 0.5], o.c); }
  const q = tr(M, [0, 0.42, -0.92], [0.5, 0.28 * Math.sin(T * 2.6 + g), 0]); B([0, 0, -0.26], [0.13, 0.13, 0.55], o.c, undefined, q); // queue
  const d = o.dresse ?? 0, H = tr(M, [0, 0.4 + 0.42 * d, 0.5 - 0.06 * d], [0.1 * (1 - d) + r, (o.tourne ?? 0) * d, 0]);
  B([0, 0.1, 0.12], [0.54, 0.48, 0.5], o.c, undefined, H); B([0, -0.04, 0.5], [0.3, 0.26, 0.4], "#F4EEE2", undefined, H); sp(L, [0, 0.08, 0.71], [0.15, 0.12, 0.1], "#1E1A1C", "lisse", undefined, H);
  for (const s of [-1, 1]) {
    if (o.oreilles === "pointe") B([s * 0.19, 0.42, 0.0], [0.15, 0.26, 0.08], o.c2, [0, 0, -s * 0.16], H); else B([s * 0.32, 0.08, 0.04], [0.09, 0.44, 0.26], o.c2, [0, 0, s * 0.12], H);
    if (o.dort && d < 0.5) bx(L, [s * 0.14, 0.17, 0.375], [0.13, 0.03, 0.02], "#2A2226", "mat", undefined, H, undefined, false); else { sp(L, [s * 0.14, 0.18, 0.37], [0.1, 0.12, 0.05], "#1E1A1C", "lisse", undefined, H); sp(L, [s * 0.14 + 0.025, 0.21, 0.395], [0.035, 0.035, 0.02], "#FFFFFF", "lum", undefined, H, 1); }
  }
  if (d > 0.02) B([0, 0.44 + 0.2 * d, 0.34], [0.42, 0.3 + 0.24 * d, 0.36], o.c); // le cou se déplie avec la tête
  bx(L, [0, 0.3 + 0.36 * d, 0.4 - 0.06 * d], [0.5, 0.09, 0.44], "#C2452F", "cuir", undefined, M, undefined, false);
}
/** Le chat qui triche, couché en pain, vers +z du repère. `oeil` 0..1 : un œil s'ouvre (l'autre reste fermé). */
export function chat(L: ListeO, p: V3, ry: number, T: number, oeil: number): void {
  const r = 0.018 * Math.sin(T * 2.1), M = tr(null, p, [0, ry, 0]), c = "#E8954A", c2 = "#C8702A", B = (q: V3, s: V3, k: string, rr?: V3, m: M4 = M) => bx(L, q, s, k, "laine", rr, m, undefined, false);
  B([0, 0.27 + r / 2, -0.2], [0.58, 0.46 + r, 0.95], c); for (let i = 0; i < 3; i++) B([0, 0.28 + r / 2, -0.52 + i * 0.26], [0.6, 0.48 + r, 0.09], c2); B([0, 0.24, 0.24], [0.44, 0.34, 0.16], "#FBF2E2"); for (const s of [-1, 1]) B([s * 0.13, 0.08, 0.34], [0.17, 0.14, 0.24], "#FBF2E2");
  let q = tr(M, [0.3, 0.12, -0.6], [0, 0.4, 0]); for (let i = 0; i < 5; i++) { B([0, 0, 0.13], [0.14, 0.14, 0.27], i % 2 ? c2 : c, undefined, q); q = tr(q, [0, 0, 0.24], [0, 0.32 + 0.12 * Math.sin(T * 2.4 - i * 0.7), 0]); }
  const H = tr(M, [0, 0.6 + r, 0.3], [0.05, 0, 0.05 * Math.sin(T * 0.8)]);
  B([0, 0, 0], [0.56, 0.46, 0.46], c, undefined, H); B([0, 0.17, 0.02], [0.12, 0.14, 0.45], c2, undefined, H); B([0, -0.09, 0.22], [0.32, 0.18, 0.1], "#FBF2E2", undefined, H); bx(L, [0, -0.03, 0.28], [0.08, 0.05, 0.03], "#E0708A", "lisse", undefined, H, undefined, false);
  for (const s of [-1, 1]) {
    B([s * 0.19, 0.3, -0.02], [0.17, 0.2, 0.1], c, [0, 0, -s * 0.25], H); B([s * 0.19, 0.29, 0.035], [0.09, 0.12, 0.02], "#F2B8B0", [0, 0, -s * 0.25], H);
    const k = s > 0 ? oeil : 0; // un seul œil
    if (k > 0.08) { bx(L, [s * 0.14, 0.055, 0.232], [0.15, 0.13 * k, 0.012], "#BFE05A", "lisse", undefined, H, undefined, false); bx(L, [s * 0.14, 0.055, 0.24], [0.045, 0.12 * k, 0.012], "#1A1A1E", "lisse", undefined, H, undefined, false); }
    else { bx(L, [s * 0.14, 0.05, 0.234], [0.14, 0.026, 0.012], "#4A2A1A", "mat", undefined, H, undefined, false); bx(L, [s * 0.215, 0.068, 0.234], [0.03, 0.04, 0.012], "#4A2A1A", "mat", undefined, H, undefined, false); }
    for (const v of [-0.4, 0.1]) bx(L, [s * 0.34, -0.09 + 0.05 * v, 0.24], [0.26, 0.012, 0.012], "#FBF2E2", "mat", [0, 0, s * v * 0.4], H, undefined, false);
  }
}
/** Mouette en vol, vers +z du repère. */
export function mouette(L: ListeO, p: V3, ry: number, T: number, e = 1, g = 0): void {
  const a = Math.sin(T * 7 + g) * 0.55, M = tr(null, p, [0.05, ry, 0.12 * Math.sin(T + g)], e);
  sp(L, [0, 0, 0], [0.26, 0.24, 0.72], "#FFFFFF", "mat", undefined, M); sp(L, [0, 0.09, 0.36], [0.22, 0.2, 0.24], "#FFFFFF", "mat", undefined, M); bx(L, [0, 0.07, 0.53], [0.06, 0.05, 0.16], "#F2A83A", "lisse", undefined, M, undefined, false); bx(L, [0, 0.02, -0.42], [0.2, 0.03, 0.22], "#E8ECF0", "mat", undefined, M, undefined, false);
  for (const s of [-1, 1]) { sp(L, [s * 0.09, 0.13, 0.42], [0.04, 0.04, 0.04], "#1E1E22", "lisse", undefined, M); const A = tr(M, [s * 0.1, 0.04, 0.05], [0, 0, s * a]); bx(L, [s * 0.32, 0, 0], [0.62, 0.035, 0.3], "#C4CCD6", "mat", undefined, A, undefined, false); const B = tr(A, [s * 0.62, 0, 0], [0, s * 0.3, -s * a * 0.7]); bx(L, [s * 0.26, 0, -0.03], [0.52, 0.03, 0.2], "#C4CCD6", "mat", undefined, B, undefined, false); bx(L, [s * 0.56, 0, -0.05], [0.14, 0.03, 0.14], "#2A2A30", "mat", undefined, B, undefined, false); }
}
/** Cornet de glace : `M` = la main (pointe vers −y), boule penchée de `penche` (rad). */
export function cornet(L: ListeO, p: V3, penche: number, r: V3 = [0, 0, 0]): void {
  const M = tr(null, p, r);
  for (let i = 0; i < 5; i++) cy(L, [0, -0.2 + i * 0.09, 0], [0.09 + i * 0.045, 0.1, 0.09 + i * 0.045], i % 2 ? "#D8A45A" : "#C8904A", "papier", undefined, M, undefined, false);
  sp(L, [0, 0.27, 0], [0.34, 0.3, 0.34], "#F4E2B0", "mat", undefined, M);
  const B = tr(M, [0, 0.36, 0], [0, 0, penche]); sp(L, [0, 0.16, 0], [0.33, 0.31, 0.33], "#F29AB4", "mat", undefined, B); sp(L, [0.02, 0.33, 0], [0.1, 0.1, 0.1], "#C2243A", "lisse", undefined, B);
}
/** Morceau de craie, au bout des doigts. */
export const craie = (L: ListeO, M: M4): void => cy(L, [0, 0, 0.14], [0.055, 0.2, 0.055], "#FFFFFF", "mat", [PI / 2, 0, 0], M, undefined, false);
/** Le plat qui passe de main en main (soupière fumante sur un torchon). */
export function plat(L: ListeO, p: V3): void {
  cy(L, [p[0], p[1] + 0.05, p[2]], [0.42, 0.1, 0.42], "#2E5A8A", "lisse", undefined, null, undefined, false); sp(L, [p[0], p[1] + 0.2, p[2]], [0.72, 0.36, 0.62], "#3E7AB0", "lisse"); cy(L, [p[0], p[1] + 0.26, p[2]], [0.7, 0.06, 0.6], "#F4F0E4", "lisse", undefined, null, undefined, false); cy(L, [p[0], p[1] + 0.3, p[2]], [0.58, 0.03, 0.48], "#E8903A", "mat", undefined, null, undefined, false);
  for (let i = 0; i < 6; i++) sp(L, [p[0] + 0.18 * Math.cos(i * 1.9), p[1] + 0.33, p[2] + 0.14 * Math.sin(i * 1.9)], [0.12, 0.07, 0.1], ["#F2C21E", "#C2452F", "#8AAA4A"][i % 3], "mat");
}
/** La casquette pliée, laissée sur le banc. */
export function casquette(L: ListeO, p: V3, ry: number): void {
  const M = tr(null, p, [0, ry, 0]); bx(L, [0, 0.07, 0], [0.46, 0.14, 0.42], "#2E4A6A", "laine", undefined, M, undefined, false); bx(L, [0.02, 0.155, -0.03], [0.42, 0.06, 0.34], "#3A5A7E", "laine", [0.05, 0, 0.04], M, undefined, false); bx(L, [0, 0.03, 0.27], [0.4, 0.04, 0.2], "#22364E", "cuir", [0.12, 0, 0], M, undefined, false); bx(L, [0, 0.1, 0.215], [0.12, 0.08, 0.02], "#F2C21E", "lisse", undefined, M, undefined, false);
}
/** Trompette : de la bouche vers l'avant (repère de la tête). */
export function trompette(L: ListeO, H: M4): void {
  const M = tr(H, [0, 0.2, 0.44], [0.06, 0, 0]); cy(L, [0, 0, 0.42], [0.07, 0.84, 0.07], "#E8B83A", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0, 0.03], [0.12, 0.06, 0.12], "#F4D060", "metal", [PI / 2, 0, 0], M, undefined, false); for (let i = 0; i < 4; i++) cy(L, [0, 0, 0.82 + i * 0.05], [0.14 + i * 0.09, 0.06, 0.14 + i * 0.09], "#F2C64A", "metal", [PI / 2, 0, 0], M, undefined, false);
  for (let i = 0; i < 3; i++) cy(L, [0, 0.07, 0.34 + i * 0.1], [0.05, 0.16, 0.05], "#F4E0A0", "metal", undefined, M, undefined, false); bx(L, [0, -0.09, 0.44], [0.05, 0.05, 0.46], "#D8A42E", "metal", undefined, M, undefined, false);
}
/** Grosse caisse portée sur le ventre ; battue de face par la mailloche. Repère : torse. */
export function grosseCaisse(L: ListeO, M: M4, coup: number): void {
  cy(L, [0, 0.36, 0.78], [1.28, 0.5, 1.28], "#C2452F", "lisse", [0, 0, PI / 2], M, undefined, false); for (const s of [-1, 1]) { cy(L, [s * 0.26, 0.36, 0.78], [1.34 + 0.02 * coup, 0.05, 1.34 + 0.02 * coup], "#F2C21E", "metal", [0, 0, PI / 2], M, undefined, false); cy(L, [s * 0.285, 0.36, 0.78], [1.2, 0.02, 1.2], "#F8F2E2", "papier", [0, 0, PI / 2], M, undefined, false); }
  for (const s of [-1, 1]) bx(L, [s * 0.26, 0.7, 0.29], [0.1, 0.8, 0.05], "#F4F2EC", "cuir", undefined, M, undefined, false);
}
/** Deux cymbales, une par main. */
export function cymbales(L: ListeO, sq: Sq): void { for (const [m, s] of [["g", -1], ["d", 1]] as const) { const M = paume(sq, m), p = pt(M, [0, 0, 0.06]); void s; cy(L, p, [0.62, 0.035, 0.62], "#F2C64A", "metal", [0, 0, PI / 2], null, undefined, false); sp(L, p, [0.16, 0.2, 0.2], "#C8942E", "metal"); } }
/** Tige qui porte un lampion au-dessus de la main. */
export function porteLampion(L: ListeO, sq: Sq, i: number, k: number, T: number, main: "g" | "d" = "d"): void {
  const a = pt(paume(sq, main), [0, 0, 0.04]), b: V3 = [a[0] + 0.12 * Math.sin(i * 2.1), a[1] + 0.86, a[2] - 0.14]; tube(L, [a[0], a[1] - 0.28, a[2] + 0.04], b, 0.05, "#8A5A36", "bois"); lampion(L, b, 0.4, TEINTES[i % 6], k, T, i * 2.3);
}
/** Ombre plate (plaque transparente) sur un mur vertical tourné vers `r`. */
export const ombre = (L: ListeO, p: V3, s: [number, number], tex: Parameters<typeof pq>[3], ry: number, opac: number): void => pq(L, p, s, tex, { r: [0, ry, 0], alpha: true, opac });
/** Petit voilier, au loin. */
export function voilier(L: ListeO, p: V3, T: number, c = "#2E6AA8"): void {
  const M = tr(null, [p[0], p[1] + 0.12 * Math.sin(T * 0.9 + p[0]), p[2]], [0.03 * Math.sin(T * 0.8), 0.5, 0.05 * Math.sin(T * 0.7 + 1)]);
  bx(L, [0, 0.3, 0], [3.6, 0.7, 1.2], "#F4F2EC", "lisse", undefined, M, undefined, false); bx(L, [0, 0.55, 0], [3.7, 0.18, 1.26], c, "lisse", undefined, M, undefined, false); cy(L, [0.2, 2.9, 0], [0.12, 5, 0.12], "#8A5A36", "bois", undefined, M, undefined, false);
  for (let i = 0; i < 6; i++) { const h = 0.7, l = 2.3 * (1 - i / 6.6); bx(L, [0.1 - l / 2, 1.3 + i * h, 0], [l, h - 0.03, 0.05], i % 2 ? c : "#F8F4EA", "tissu", undefined, M, undefined, false); }
}
/** Ballon oublié sur le sable. */
export function ballon(L: ListeO, p: V3): void { sp(L, [p[0], p[1] + 0.3, p[2]], [0.62, 0.62, 0.62], "#F4F2EC", "lisse"); for (let i = 0; i < 3; i++) sp(L, [p[0], p[1] + 0.3, p[2]], [0.63, 0.63, 0.16], ["#C2452F", "#2E6AA8", "#F2C21E"][i], "lisse", [0.3, (i * PI) / 3, 0]); }
