/** Lieu « voyage » : le papillon et l'abeille de lumière, l'ombre géante, les feuilles qui volent. PUR (effets). */
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, borne, k01, tr, type V3 } from "../../../fleurs/poses";
import { texJournal } from "./toile";

const AILE = [
  "......bbbb",
  "....bboowb",
  "...boooowb",
  "..booooobb",
  ".boyyooob.",
  "boyyyyob..",
  "byyyyyb...",
  ".byyooob..",
  ".booooowb.",
  "..booowb..",
  "...bbbb...",
];
const TEINTE: Record<string, [string, number]> = { b: ["#4A2A7A", 0.55], o: ["#FF7E22", 1.25], y: ["#FFC93A", 1.35], w: ["#FFE9B0", 1.12] };
/** Papillon géant face à +z. `k` 0..1 : il se déplie depuis le corps ; `bat` : angle d'aile (rad, 0 = grand ouvert). */
export function papillon(L: ListeO, c: V3, e: number, k: number, bat: number, T: number, roulis = 0): void {
  if (k < 0.02) return;
  const M = tr(null, c, [0.05, 0, roulis], e), q = 0.32;
  for (const s of [-1, 1]) {
    const W = tr(M, [s * 0.1, 0, 0], [0, -s * bat, 0]);
    AILE.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === ".") return;
      const u = borne((k * 1.35 - x * 0.035) / 1), h = k01(u, 0, 1), [col, lum] = TEINTE[ch]; if (h < 0.03) return;
      bx(L, [s * (x + 0.5) * q * h, (5 - y) * q * h, 0.05 * Math.sin(T * 5 + x * 0.6 + y * 0.4)], [q * h * 0.96, q * h * 0.96, 0.12], col, "lum", undefined, W, lum, false);
    }));
  }
  sp(L, [0, 0.1, 0.08], [0.34, 1.9 * k, 0.36], "#3A1E56", "lisse", undefined, M); for (let i = 0; i < 4; i++) cy(L, [0, -0.5 + i * 0.3, 0.08], [0.37 - 0.03 * Math.abs(i - 2), 0.07, 0.39 - 0.03 * Math.abs(i - 2)], "#FFB84A", "lum", undefined, M, 1.0, false); sp(L, [0, 1.06 * k, 0.1], [0.4, 0.38, 0.4], "#4A2A6A", "lisse", undefined, M);
  for (const s of [-1, 1]) { sp(L, [s * 0.12, 1.12 * k, 0.26], [0.13, 0.15, 0.1], "#FFF3D0", "lum", undefined, M, 1.3); const a: V3 = [c[0] + s * 0.1 * e, c[1] + 1.2 * k * e, c[2] + 0.1], b: V3 = [c[0] + s * 0.62 * e * k, c[1] + 2.0 * k * e, c[2] + 0.2]; tube(L, a, b, 0.05 * e, "#6A4A9A", "lum", 0.8); sp(L, b, [0.17 * e, 0.17 * e, 0.17 * e], "#FFC93A", "lum", undefined, null, 1.5); }
}
/** Abeille de blocs, qui vole vers `dir` (rad) avec un piqué `pi`. */
export function abeille(L: ListeO, p: V3, e: number, dir: number, pi: number, T: number): void {
  const M = tr(null, p, [pi, dir, 0.2 * Math.sin(T * 21)], e, "YXZ");
  sp(L, [0, 0, 0.42], [0.8, 0.78, 0.8], "#FFC22E", "lum", undefined, M, 1.05); for (let i = 0; i < 5; i++) cy(L, [0, 0, 0.02 - i * 0.24], [[0.92, 1.02, 1.0, 0.82, 0.52][i], 0.25, [0.9, 1.0, 0.98, 0.8, 0.5][i]], i % 2 ? "#FFC22E" : "#2A1E22", i % 2 ? "lum" : "lisse", [PI / 2, 0, 0], M, i % 2 ? 1.1 : undefined, false);
  tube(L, ptM(M, [0, 0, -1.05]), ptM(M, [0, 0, -1.55]), 0.1 * e, "#2A1E22", "lisse");
  for (const s of [-1, 1]) { sp(L, [s * 0.24, 0.12, 0.76], [0.26, 0.32, 0.18], "#2A1E22", "lisse", undefined, M); sp(L, [s * 0.27, 0.2, 0.84], [0.09, 0.11, 0.05], "#FFFFFF", "lum", undefined, M, 1.1); tube(L, ptM(M, [s * 0.14, 0.38, 0.6]), ptM(M, [s * 0.3, 0.72, 0.9]), 0.05 * e, "#2A1E22", "lisse"); const a = 0.55 + 0.75 * Math.sin(T * 95); bx(L, [s * 0.62, 0.52 + 0.24 * a, 0.02], [1.0, 0.05, 0.62], "#CFEFFF", "lum", [0, s * 0.35, s * a * 0.8], M, 0.75, false); }
}
const ptM = (M: ReturnType<typeof tr>, v: V3): V3 => { const a = M.elements; return [a[0] * v[0] + a[4] * v[1] + a[8] * v[2] + a[12], a[1] * v[0] + a[5] * v[1] + a[9] * v[2] + a[13], a[2] * v[0] + a[6] * v[1] + a[10] * v[2] + a[14]]; };
/** Étincelles d'or qui montent et tournent autour d'un point. */
export function lucioles(L: ListeO, c: V3, r: number, T: number, n: number, k = 1): void {
  for (let i = 0; i < n; i++) { const a = i * 2.4 + T * (0.3 + 0.5 * alea(i)), R = r * (0.35 + 0.75 * alea(i * 3)), u = (T * 0.22 + alea(i * 7)) % 1, e = (0.05 + 0.08 * alea(i * 5)) * k * Math.sin(u * PI); bx(L, [c[0] + Math.sin(a) * R, c[1] + (u - 0.5) * r * 1.5, c[2] + Math.cos(a) * R * 0.5], [e, e, e], i % 3 ? "#FFC93A" : "#FF8A2E", "lum", [T + i, i, 0], null, 1.6, false); }
}
/** Feuilles de bloc-notes projetées en l'air, qui tournoient. */
export function paperasse(L: ListeO, T: number, t0: number, c: V3, r: number, n: number): void {
  for (let i = 0; i < n; i++) {
    const u = T - t0 - alea(i * 3) * 1.4; if (u < 0) continue;
    const a = i * 2.4, v = 1.2 + 1.4 * alea(i * 5), h = 1.3 + (3.4 + 1.6 * alea(i * 7)) * u - 1.7 * u * u; if (h < 0.05) continue;
    const M = tr(null, [c[0] + Math.sin(a) * (0.8 + r * alea(i)) + Math.sin(a) * v * u * 0.35, c[1] + h, c[2] + Math.cos(a) * (0.8 + r * alea(i)) + Math.cos(a) * v * u * 0.35], [T * (2 + 3 * alea(i)) + i, T * 1.3 + i, i]);
    bx(L, [0, 0, 0], [0.42, 0.54, 0.012], "#EAE0C8", "papier", undefined, M, undefined, false); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) bx(L, [-0.02, 0.16 - k * 0.1, s * 0.009], [0.3, 0.02, 0.004], "#4A5068", "mat", undefined, M, undefined, false);
  }
}
/** Journal ouvert, tenu à deux mains : `M` = centre, page de une vers +z. */
export function journal(L: ListeO, M: ReturnType<typeof tr>, g = 0): void {
  for (const s of [-1, 1]) { const N = tr(M, [s * 0.36, 0, 0.04], [0, -s * 0.22, 0]); bx(L, [0, 0, 0], [0.74, 0.98, 0.015], "#D8D2C0", "papier", undefined, N, undefined, false); pq(L, [0, 0, 0.012], [0.72, 0.96], texJournal(g + (s > 0 ? 1 : 0)), { M: N, rug: 0.95 }); }
}
