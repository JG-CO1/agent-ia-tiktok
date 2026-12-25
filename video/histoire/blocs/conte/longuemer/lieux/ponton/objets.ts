/** Lieu « ponton » : objets et bêtes. PUR. */
import { bx, cy, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, borne, mel, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { CREME, ROUGE_ECHARPE, type ActeurM } from "../../commun";

export type Sq = Parameters<NonNullable<ActeurM["plus"]>>[1];
/** Mouette posée, vers +z du repère. `aile` 0..1 : l'aile gauche se pose sur la tête ; `cou` : elle rentre la tête ; `t` : phase. */
export function mouettePosee(L: ListeO, p: V3, ry: number, T: number, o: { e?: number; aile?: number; cou?: number; g?: number } = {}): void {
  const g = o.g ?? 0, a = o.aile ?? 0, r = 0.012 * Math.sin(T * 2.4 + g), M = tr(null, p, [0, ry, 0], o.e ?? 0.8), B = (q: V3, s: V3, c: string, rr?: V3, m: M4 = M) => bx(L, q, s, c, "mat", rr, m, undefined, false);
  for (const s of [-1, 1]) { cy(L, [s * 0.09, 0.1, 0.02], [0.035, 0.2, 0.035], "#F2A83A", "lisse", undefined, M, undefined, false); B([s * 0.09, 0.012, 0.07], [0.13, 0.02, 0.15], "#F2A83A"); }
  sp(L, [0, 0.36 + r, -0.02], [0.36, 0.34, 0.68], "#FFFFFF", "mat", [-0.25, 0, 0], M); B([0, 0.3, -0.42], [0.2, 0.05, 0.3], "#E8ECF0", [-0.3, 0, 0]);
  const H = tr(M, [0, 0.62 - 0.12 * (o.cou ?? 0) + r, 0.22], [0.1 + 0.35 * a, 0.35 * Math.sin(T * 1.3 + g) * (1 - a), 0.2 * a]);
  sp(L, [0, 0.02, 0], [0.27, 0.27, 0.28], "#FFFFFF", "mat", undefined, H); B([0, -0.01, 0.2], [0.07, 0.06, 0.17], "#F2A83A", undefined, H); for (const s of [-1, 1]) { sp(L, [s * 0.11, 0.05, 0.07], [0.045, 0.05, 0.045], "#1E1E22", "lisse", undefined, H); if (a > 0.3) B([s * 0.115, 0.075, 0.08], [0.03, 0.05, 0.09], "#FFFFFF", undefined, H); }
  B([-0.19, 0.38 + r, -0.08], [0.05, 0.22, 0.56], "#C4CCD6", [-0.2, 0, 0]); B([-0.17, 0.33, -0.42], [0.04, 0.1, 0.18], "#2A2A30", [-0.2, 0, 0]);
  const A = tr(M, [0.18, mel(0.42, 0.5, a), 0.02], [mel(-0.2, -0.1, a), mel(0, -0.35, a), mel(0, 2.25, a)]); // l'aile gauche se déplie et couvre la tête
  B([0, mel(-0.04, -0.2, a), -0.08], [0.05, mel(0.22, 0.4, a), 0.5], "#C4CCD6", undefined, A); B([0, mel(-0.09, -0.42, a), mel(-0.4, -0.02, a)], [0.04, mel(0.1, 0.22, a), mel(0.18, 0.42, a)], "#AEB8C4", undefined, A);
}
/** L'écharpe qui vole au vent depuis un point (la main de maman qui court). `dir` : vers où elle flotte. */
export function echarpeVole(L: ListeO, a: V3, dir: V3, T: number, l = 2.0, n = 11): void {
  let p = a; const h = Math.hypot(dir[0], dir[2]) || 1, nx = -dir[2] / h, nz = dir[0] / h;
  for (let i = 0; i < n; i++) {
    const w = 0.16 * Math.sin(T * 11 - i * 0.85) * (0.3 + i / n), v = 0.1 * Math.sin(T * 9 - i * 0.7 + 1), e = l / n, q: V3 = [p[0] + (dir[0] + nx * w) * e, p[1] + (dir[1] + v - 0.05 * i) * e, p[2] + (dir[2] + nz * w) * e];
    const d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L0 = Math.hypot(...d); bx(L, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [0.07, 0.26, L0 + 0.04], i === 1 || i === n - 2 ? CREME : ROUGE_ECHARPE, "laine", [-Math.asin(borne(d[1] / Math.max(1e-4, L0), -1, 1)), Math.atan2(d[0], d[2]), 0], null, undefined, false); p = q;
  }
  for (let k = 0; k < 4; k++) tube(L, [p[0], p[1] - 0.1 + 0.066 * k, p[2]], [p[0] + dir[0] * 0.14, p[1] - 0.13 + 0.066 * k, p[2] + dir[2] * 0.14], 0.03, CREME, "laine");
}
/** Filet plein de poissons au bout de sa corde, sorti de l'eau en `p` ; `k` 0..1 : sa part hors de l'eau. */
export function filet(L: ListeO, haut: V3, p: V3, T: number): void {
  tube(L, haut, [p[0], p[1] + 0.5, p[2]], 0.045, "#D8C49A", "laine"); const M = tr(null, p, [0.06 * Math.sin(T * 5), T * 0.4, 0.08 * Math.sin(T * 4.1)]);
  for (let j = 0; j < 7; j++) { const y = 0.42 - j * 0.15, r = 0.52 * Math.sin(PI * borne((j + 0.7) / 7.6)) + 0.05; for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI + j * 0.31, b = a + 0.63, y2 = y - 0.15, r2 = 0.52 * Math.sin(PI * borne((j + 1.7) / 7.6)) + 0.05; if (j < 6) { const A = pt(M, [r * Math.cos(a), y, r * Math.sin(a)]), B = pt(M, [r2 * Math.cos(b - 0.31), y2, r2 * Math.sin(b - 0.31)]); tube(L, A, B, 0.022, "#5E8A7A"); } } }
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.24 * ((i % 3) / 2), F0 = tr(M, [r * Math.cos(a), 0.12 - i * 0.052, r * Math.sin(a)], [0.5 * Math.sin(i), a, 0.5 * Math.sin(T * 13 + i * 2) * (i % 3 === 0 ? 1 : 0.2)]); sp(L, [0, 0, 0], [0.15, 0.2, 0.5], i % 3 ? "#C8D8E4" : "#8FB4CC", "metal", undefined, F0); bx(L, [0, 0, -0.28], [0.03, 0.18, 0.12], "#8FB4CC", "metal", undefined, F0, undefined, false); sp(L, [0.07, 0.04, 0.16], [0.04, 0.05, 0.05], "#1A1A1E", "lisse", undefined, F0); }
}
/** Pinceau : du poing vers +z du repère, poils chargés de blanc. */
export function pinceau(L: ListeO, a: V3, vers: V3, c = "#1C2A44"): void {
  const d: V3 = [vers[0] - a[0], vers[1] - a[1], vers[2] - a[2]], n = Math.hypot(...d) || 1, P = (k: number): V3 => [a[0] + (d[0] / n) * k, a[1] + (d[1] / n) * k, a[2] + (d[2] / n) * k];
  tube(L, P(-0.16), P(0.24), 0.05, "#D88A3A", "bois"); tube(L, P(0.24), P(0.32), 0.078, "#C8CCD4", "metal"); tube(L, P(0.32), P(0.45), 0.09, c, "laine");
}
/** Pot de peinture ouvert, coulures sur le côté. */
export function pot(L: ListeO, p: V3, c: string): void { cy(L, [p[0], p[1] + 0.17, p[2]], [0.34, 0.34, 0.34], "#C8CCD4", "metal", undefined, null, undefined, false); cy(L, [p[0], p[1] + 0.325, p[2]], [0.29, 0.02, 0.29], c, "lisse", undefined, null, undefined, false); for (let i = 0; i < 3; i++) bx(L, [p[0] - 0.1 + 0.1 * i, p[1] + 0.26 - 0.03 * i, p[2] - 0.168], [0.05, 0.12 + 0.05 * i, 0.02], c, "lisse", undefined, null, undefined, false); }
/** Canne à pêche dans la main, fil jusqu'à l'eau. */
export function canne(L: ListeO, main: V3, bout: V3, eau: V3, T: number): void { tube(L, [main[0] - (bout[0] - main[0]) * 0.16, main[1] - (bout[1] - main[1]) * 0.16, main[2] - (bout[2] - main[2]) * 0.16], bout, 0.045, "#A8743E", "bois"); tube(L, bout, eau, 0.012, "#F4F4F0"); sp(L, [eau[0], eau[1] + 0.04 + 0.03 * Math.sin(T * 2.2), eau[2]], [0.14, 0.16, 0.14], "#D8343A", "lisse"); }
