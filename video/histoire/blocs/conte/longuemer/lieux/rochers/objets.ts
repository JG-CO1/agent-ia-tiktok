/** Lieu « rochers » : les objets qui bougent ou qu'on tient (rame, thermos, bonnet, marques à la craie, tasse qui casse, gouttes de thé, crabe). PUR. */
import { vapeur } from "../../../atelier/decors";
import { bx, cy, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { CREME, ROUGE_ECHARPE, TASSES, paume, ySable, type ActeurM } from "../../commun";
import { X_MARQUE, Y_PL, Z_MARQUE } from "./decor";

export type Sq = Parameters<NonNullable<ActeurM["plus"]>>[1];
/** Où la mer a rendu la rame. */
export const RAME: V3 = [-9.2, ySable(3.1) + 0.06, 3.1];
/** La rame du bateau jaune, couchée sur le sable (la même que sur le ponton : manche clair, poignée de cuir, pelle blanche). */
export function rame(L: ListeO): void {
  const [x, y, z] = RAME, M = tr(null, [x, y, z], [0, 0.42, 0.012]);
  cy(L, [0, 0, 0], [0.085, 3.0, 0.085], "#C8925A", "bois", [0, 0, PI / 2], M, undefined, false); cy(L, [-1.42, 0, 0], [0.12, 0.26, 0.12], "#5A3A2A", "cuir", [0, 0, PI / 2], M, undefined, false);
  bx(L, [1.72, 0.01, 0], [0.78, 0.055, 0.32], "#F4F0E4", "bois", undefined, M, undefined, false); bx(L, [2.02, 0.016, 0], [0.1, 0.06, 0.325], "#F2C21E", "bois", undefined, M, undefined, false); bx(L, [1.26, 0.01, 0], [0.24, 0.05, 0.18], "#F4F0E4", "bois", undefined, M, undefined, false);
  // une algue s'y est prise
  for (let i = 0; i < 4; i++) bx(L, [0.5 + 0.09 * i, 0.05, 0.05 - 0.05 * i], [0.07, 0.03, 0.42], "#4E8A52", "herbe", [0, 0.4 * i - 0.5, 0], M, undefined, false);
}
/** Les traces : le sillon laissé par la rame en glissant, les lignes d'écume séchée, des coquillages. */
export function traces(L: ListeO): void {
  const [x, , z] = RAME;
  for (let i = 0; i < 12; i++) { const u = i / 11, X = x - 0.5 + 1.6 * u - 0.5 * Math.sin(u * 2.4), Z = z - 0.25 - 2.5 * u; bx(L, [X, ySable(Z) + 0.012, Z], [0.34 - 0.1 * u, 0.02, 0.34], "#9A7E56", "sans", [0, 0.5 * u, 0], null, undefined, false); for (const s of [-1, 1]) bx(L, [X + s * (0.24 - 0.05 * u), ySable(Z) + 0.03, Z], [0.08, 0.05, 0.3], "#D8C090", "sans", [0, 0.5 * u, 0], null, undefined, false); }
  for (let k = 0; k < 3; k++) for (let i = 0; i < 46; i++) { const X = x - 12 + i * 0.55, Z = 2.0 + 0.95 * k + 0.3 * Math.sin(X * 0.5 + k * 2) + 0.12 * Math.sin(X * 1.7 + k); if (Math.abs(X - x) < 2.4 && Math.abs(Z - z) < 0.75) continue; bx(L, [X, ySable(Z) + 0.014, Z], [0.5, 0.012, 0.045], k === 1 ? "#B89A68" : "#F4ECD8", "sans", [0, -0.25 * Math.cos(X * 0.5 + k * 2) * 0.6, 0], null, undefined, false); }
  for (let i = 0; i < 16; i++) { const X = x - 7 + 14 * alea(i * 3), Z = 1.8 + 4.2 * alea(i * 7 + 2); if (Math.abs(X - x) < 1.9 && Math.abs(Z - z) < 0.8) continue; sp(L, [X, ySable(Z) + 0.03, Z], [0.12, 0.07, 0.15], ["#F2C6BA", "#F4ECD8", "#E8B08A"][i % 3], "lisse", [0, i, 0]); }
}
/** Le bonnet du garçon (repère = la tête qui le porte ; `e` = taille par rapport à une tête). */
export function bonnet(L: ListeO, M: M4, e = 1): void {
  const c = "#3E7A9A";
  bx(L, [0, 0.79 * e, -0.02], [1.0 * e, 0.18 * e, 1.0 * e], "#F2C21E", "laine", undefined, M, undefined, false); bx(L, [0, 0.97 * e, -0.02], [0.96 * e, 0.3 * e, 0.96 * e], c, "laine", undefined, M, undefined, false); bx(L, [0, 1.13 * e, -0.02], [0.7 * e, 0.12 * e, 0.7 * e], c, "laine", undefined, M, undefined, false); sp(L, [0, 1.27 * e, -0.02], [0.3 * e, 0.3 * e, 0.3 * e], "#F4ECD8", "laine", undefined, M);
}
/** Neige sur les épaules, la tête et les genoux (`k` 0..1). */
export function neigeSur(L: ListeO, sq: Sq, k: number, o: { tete?: boolean; genoux?: boolean } = {}): void {
  if (k < 0.03) return; const N = "#F6FAFF", b = (M: M4, p: V3, s: V3) => sp(L, p, [s[0], s[1] * mel(0.3, 1, k), s[2]], N, "neige", undefined, M);
  for (const s of [-1, 1]) { b(sq.torse, [s * 0.4, 1.0, 0], [0.46, 0.17, 0.5]); b(sq.torse, [s * 0.66, 0.95, 0.02], [0.4, 0.15, 0.44]); b(sq.torse, [s * 0.3, 1.0, -0.2], [0.4, 0.18, 0.34]); }
  if (o.tete !== false) for (let i = 0; i < 6; i++) b(sq.tete, [0.62 * (alea(i * 3) - 0.5), 0.9, 0.6 * (alea(i * 5) - 0.5)], [0.4, 0.14, 0.4]);
  if (o.genoux !== false) for (const m of [sq.jambeG, sq.jambeD]) { b(m, [0, -0.62, 0.24], [0.36, 0.4, 0.12]); b(m, [0.02, -0.34, 0.24], [0.34, 0.36, 0.1]); }
}
/** Le thermos rouge et crème : repère au milieu, bouchon vers +y. */
export function thermos(L: ListeO, M: M4, bouchon = true): void {
  cy(L, [0, 0, 0], [0.25, 0.62, 0.25], "#B83A32", "metal", undefined, M, undefined, false); cy(L, [0, -0.12, 0], [0.256, 0.07, 0.256], CREME, "metal", undefined, M, undefined, false); cy(L, [0, 0.33, 0], [0.19, 0.06, 0.19], "#C8CCD4", "metal", undefined, M, undefined, false); if (bouchon) cy(L, [0, 0.42, 0], [0.22, 0.16, 0.22], CREME, "lisse", undefined, M, undefined, false);
  bx(L, [0, 0.02, -0.17], [0.05, 0.3, 0.05], "#2A2A30", "lisse", undefined, M, undefined, false); for (const y of [-0.12, 0.16]) bx(L, [0, y, -0.14], [0.05, 0.05, 0.1], "#2A2A30", "lisse", undefined, M, undefined, false);
}
/** Le panier d'osier, son torchon à carreaux. */
export function osier(L: ListeO, p: V3): void { for (let i = 0; i < 3; i++) bx(L, [p[0], p[1] + 0.07 + 0.13 * i, p[2]], [0.72 + 0.03 * i, 0.12, 0.5 + 0.03 * i], i % 2 ? "#B08040" : "#C89A5A", "bois", undefined, null, undefined, false); bx(L, [p[0] + 0.1, p[1] + 0.41, p[2] + 0.05], [0.5, 0.05, 0.42], "#F4F2EC", "tissu", [0.05, 0.1, 0.06], null, undefined, false); for (let i = 0; i < 3; i++) bx(L, [p[0] - 0.06 + 0.16 * i, p[1] + 0.44, p[2] + 0.05], [0.05, 0.012, 0.42], "#3E6E9A", "tissu", [0.05, 0.1, 0.06], null, undefined, false); for (let i = 0; i < 7; i++) { const a = PI * (i / 6); bx(L, [p[0] + 0.36 * Math.cos(a), p[1] + 0.38 + 0.36 * Math.sin(a), p[2] - 0.12], [0.07, 0.21, 0.06], "#8A5A2A", "bois", [0, 0, a], null, undefined, false); } }
/** Les marques à la craie : `n` traits (le dernier apparaît, 0..1), chacun à la taille du garçon cette année-là. */
export function marques(L: ListeO, tailles: number[], n: number): void {
  tailles.forEach((h, i) => { const k = borne(n - i); if (k < 0.02) return; const y = Y_PL + h; bx(L, [X_MARQUE + 0.004, y, Z_MARQUE + 0.22 * (1 - k)], [0.02, 0.035, 0.46 * k], "#F6F4EE", "sans", undefined, null, undefined, false); sp(L, [X_MARQUE + 0.004, y, Z_MARQUE - 0.34], [0.02, 0.075 * k, 0.075 * k], i % 2 ? "#F2C21E" : "#F29AB4", "sans"); });
  if (n > 0.5) bx(L, [X_MARQUE + 0.002, Y_PL + (tailles[0] + tailles[Math.min(tailles.length - 1, Math.max(0, Math.ceil(n) - 1))]) / 2, Z_MARQUE + 0.24], [0.012, Math.max(0.02, tailles[Math.min(tailles.length - 1, Math.max(0, Math.ceil(n) - 1))] - tailles[0] + 0.06), 0.022], "#D8D6D0", "sans", undefined, null, undefined, false);
}
/** Le filet de thé, du bec du thermos à la tasse. */
export function filet(L: ListeO, a: V3, b: V3, k: number): void { if (k < 0.05) return; const n = 6; for (let i = 0; i < n; i++) { const P = (u: number): V3 => [mel(a[0], b[0], Math.sqrt(u)), mel(a[1], b[1], u * u * 0.6 + u * 0.4), mel(a[2], b[2], Math.sqrt(u))]; tube(L, P(i / n), P((i + 1) / n), 0.045 * k, "#7A4628", "lisse"); } }
/** Les deux mains autour d'une tasse : son fond, en monde. */
export const entreMains = (sq: Sq): V3 => { const g = pt(paume(sq, "g"), [0, 0, 0]), d = pt(paume(sq, "d"), [0, 0, 0]); return [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2 - 0.13, (g[2] + d[2]) / 2]; };
/** La tasse bleue cassée : cinq gros morceaux qui roulent lentement ; `u` = secondes depuis le choc (ralenti ×0,45). */
export function morceaux(L: ListeO, p: V3, u: number): void {
  const t = Math.max(0, u) * 0.62, D: Array<[number, number, number, number]> = [[-1.0, 0.5, 1.5, 0], [0.95, 0.35, 1.3, 1], [0.2, -1.05, 1.75, 2], [-0.35, 1.0, 1.1, 3], [0.7, -0.6, 0.9, 4]];
  D.forEach(([dx, dz, v, i]) => {
    const T1 = (2 * v) / 5.2, a = Math.min(t, T1), r = Math.min(1, t / T1), f = 1 + 0.18 * lisse((t - T1) / 0.5), y = p[1] + 0.07 + Math.max(0, v * a - 2.6 * a * a), x = p[0] + dx * 0.72 * r * f + dx * 0.04, z = p[2] + dz * 0.62 * r * f + dz * 0.04;
    const M = tr(null, [x, y, z], [(PI / 2) * lisse(t / T1) + 2 * PI * (r < 1 ? r : 1), i * 1.26 + 1.4 * r, 0.3 * (1 - r)]);
    if (i === 4) { for (const [yy, h, xx] of [[0.07, 0.04, 0], [-0.07, 0.04, 0], [0, 0.18, 0.05]]) bx(L, [xx, yy, 0], [yy === 0 ? 0.045 : 0.12, h, 0.055], TASSES[0], "lisse", undefined, M, undefined, false); return; } // l'anse
    const l = [0.21, 0.19, 0.2, 0.17][i]; for (let k = -1; k <= 1; k++) { bx(L, [0.075 * k, 0, -0.02 * k * k], [0.085, l + 0.03 * ((i + k) % 2), 0.03], TASSES[0], "lisse", [0, -0.42 * k, 0], M, undefined, false); bx(L, [0.075 * k, l * 0.32, 0.004 - 0.02 * k * k], [0.086, 0.03, 0.034], CREME, "lisse", [0, -0.42 * k, 0], M, undefined, false); }
  });
}
/** Le thé qui a jailli, et qui reste en l'air, comme les vagues : une grosse goutte et ses petites. `u` = secondes depuis le choc. */
export function theSuspendu(L: ListeO, p: V3, u: number, chute = 0): void {
  if (u < 0) return; const k = 1 - Math.exp(-u * 3.4), d = Math.max(0, chute);
  const g = (x: number, y: number, z: number, e: number, i: number) => { const Y = p[1] + y * k - 5 * d * d; if (Y < p[1] - 0.05) return; const s = 0.05 * Math.sin(u * 9 + i) * Math.exp(-u * 1.6); sp(L, [p[0] + x * k, Y, p[2] + z * k], [e * (1 - s), e * (1.12 + s), e * (1 - s)], i % 3 ? "#9A5A30" : "#B8743E", "lisse"); };
  g(0.05, 0.98, -0.05, 0.17, 0); for (let i = 0; i < 16; i++) { const a = alea(i * 7) * 6.28, r = 0.12 + 0.5 * alea(i * 3 + 1); g(r * Math.cos(a), 0.22 + 0.95 * alea(i * 5 + 2), r * Math.sin(a), 0.035 + 0.055 * alea(i * 11), i + 1); }
  bx(L, [p[0], p[1] + 0.012, p[2]], [0.42 * k, 0.012, 0.34 * k], "#5A3420", "lisse", [0, 0.4, 0], null, undefined, false);
}
/** Petit crabe orange qui traverse de travers. */
export function crabe(L: ListeO, p: V3, ry: number, T: number): void {
  const M = tr(null, p, [0, ry, 0]); bx(L, [0, 0.09, 0], [0.24, 0.1, 0.17], "#E8602A", "lisse", undefined, M, undefined, false); for (const s of [-1, 1]) { sp(L, pt(M, [s * 0.06, 0.19, 0.08]), [0.05, 0.06, 0.05], "#FFFFFF", "lisse"); sp(L, pt(M, [s * 0.06, 0.2, 0.105]), [0.025, 0.03, 0.02], "#1A1A1A", "lisse"); bx(L, [s * 0.17, 0.12 + 0.02 * Math.sin(T * 5 + s), 0.11], [0.09, 0.07, 0.07], "#D8481E", "lisse", undefined, M, undefined, false); for (let i = 0; i < 3; i++) bx(L, [s * 0.16, 0.045, -0.06 + 0.06 * i], [0.12, 0.025, 0.025], "#D8481E", "lisse", [0, 0, s * (-0.5 + 0.35 * Math.sin(T * 16 + i * 2 + s))], M, undefined, false); }
}
/** Petit sac de toile en bandoulière (maman, chapitre 6 : l'écharpe y dort). `plein` 0..1. */
export function sacToile(L: ListeO, sq: Sq, plein: number): void {
  bx(L, [0, 0.5, 0], [0.09, 1.12, 0.6], "#8A6A4A", "cuir", [0, 0, -0.6], sq.torse, undefined, false); bx(L, [-0.6, -0.02, 0.06], [0.16, 0.42, 0.5], "#A88A5E", "tissu", undefined, sq.torse, undefined, false); bx(L, [-0.69, 0.08, 0.06], [0.04, 0.24, 0.52], "#8A6A4A", "tissu", undefined, sq.torse, undefined, false);
  if (plein > 0.05) { bx(L, [-0.6, 0.24, 0.1], [0.14, 0.16 * plein, 0.34], ROUGE_ECHARPE, "laine", [0.1, 0, 0.1], sq.torse, undefined, false); bx(L, [-0.7, 0.14, 0.22], [0.05, 0.3 * plein, 0.15], ROUGE_ECHARPE, "laine", undefined, sq.torse, undefined, false); bx(L, [-0.705, 0.04, 0.22], [0.05, 0.06 * plein, 0.155], CREME, "laine", undefined, sq.torse, undefined, false); }
}
/** Vapeur d'une tasse (force 0..1). */
export const fumee = (L: ListeO, p: V3, T: number, cam: V3, k: number): void => { if (k > 0.03) vapeur(L, [p[0], p[1] + 0.3, p[2]], T, cam, { n: 5, h: 0.95, r: 0.26, force: 0.5 * k }); };
