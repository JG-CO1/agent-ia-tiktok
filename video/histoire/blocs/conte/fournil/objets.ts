/** « Au pain d'hier » (fournil-souvenirs) — les pains (LA star : ils s'ouvrent), les pièces des souvenirs (ballons, gâteau, vélo, luge…), les vêtements. PUR. */
import { PI, alea, tr, type M4, type V3 } from "./histoire";
import { bx, cy, nuance, pq, sp, tube, type ListeO } from "./outils";
import { texNappe } from "./toile";

type K = Parameters<typeof bx>[4];
export const B = (L: ListeO, p: V3, s: V3, c: string, k: K = "mat", M: M4 | null = null, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
export const Y = (L: ListeO, p: V3, s: V3, c: string, k: K = "mat", M: M4 | null = null, r?: V3, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);
export const S = (L: ListeO, p: V3, s: V3, c: string, k: K = "mat", M: M4 | null = null, r?: V3, lum?: number): void => sp(L, p, s, c, k, r, M, lum);
export const mc = (a: string, b: string, k: number): string => { const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = p(a), Q = p(b); return `#${A.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (Q[i] - v) * k))).toString(16).padStart(2, "0")).join("")}`; };

// ------------------------------------------------------------------ Les pains
export const CROUTE = "#C97B2E", CLAIR = "#EDB45E", MIE = "#FFF0CC", SOMBRE = "#8A4E1C";
export type Sorte = "croissant" | "boule" | "baguette" | "brioche" | "bretzel" | "mie" | "couronne" | "tresse" | "petit";
/**
 * Un pain, à l'échelle `s` (≈ sa largeur en u). `k` = ouverture 0..1 : la croûte se fend en deux, la lumière `coul` déborde de la mie.
 * `pale` = pain ordinaire, sans souvenir. Repère `M` : le pain est couché, sa face vers +z, son dessous en y = 0.
 */
export function pain(L: ListeO, M: M4, quoi: Sorte, s: number, k = 0, coul = "#FFD36A", pale = 0): void {
  const c = mc(CROUTE, "#E8C48A", pale), l = mc(CLAIR, "#F6E2B8", pale), d = mc(SOMBRE, "#C49A5C", pale), G = tr(M, [0, 0, 0], undefined, s);
  const moities = (f: (q: M4, c: 1 | -1) => void, y = 0, a = 0.62): void => { for (const q of [-1, 1] as const) f(tr(G, [q * 0.1 * k, y, 0], [0, q * 0.16 * k, -q * a * k]), q); };
  const coeur = (y: number, h: number, w = 0.34): void => { if (k > 0.02) { S(L, [0, y, 0], [w * k + 0.04, h, 0.26], coul, "lum", G, undefined, 1.9); S(L, [0, y, 0.02], [(w * k) * 0.5 + 0.02, h * 0.7, 0.3], "#FFFFFF", "lum", G, undefined, 2.2); } };
  switch (quoi) {
    case "croissant": {
      moities((q, sd) => { for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, a = sd * u * 1.32, r = 0.3 * (1 - 0.62 * u * u); S(L, [Math.sin(a) * 0.46, 0.36 + (Math.cos(a) - 1) * 0.5, 0.02 * (i % 2)], [0.21, r, r * 0.92], i % 2 ? l : c, "lisse", q, [0, 0, -a]); if (i < 4) B(L, [Math.sin(a + sd * 0.12) * 0.46, 0.36 + (Math.cos(a + sd * 0.12) - 1) * 0.5, 0.02], [0.022, r * 0.92, r * 0.86], d, "mat", q, [0, 0, -a - sd * 0.12]); } if (k > 0.02) S(L, [sd * 0.03, 0.36, 0], [0.07, 0.27, 0.25], pale > 0.5 ? "#FBEBCB" : MIE, "laine", q); }, 0, 0.42);
      coeur(0.36, 0.3); return;
    }
    case "boule": moities((q, sd) => { S(L, [sd * 0.2, 0.29, 0], [0.58, 0.58, 0.8], c, "mat", q); S(L, [sd * 0.2, 0.4, 0.04], [0.42, 0.4, 0.66], l, "mat", q); for (let i = 0; i < 2; i++) B(L, [sd * (0.12 + 0.17 * i), 0.585 - 0.04 * i, 0.02], [0.03, 0.03, 0.42], "#FFF0D0", "mat", q, [0, sd * 0.3, 0]); if (k > 0.02) S(L, [sd * 0.02, 0.3, 0], [0.08, 0.46, 0.66], MIE, "laine", q); }); coeur(0.34, 0.5); return;
    case "baguette": S(L, [0, 0.13, 0], [1.5, 0.26, 0.28], c, "mat", G); for (let i = 0; i < 5; i++) S(L, [-0.48 + i * 0.24, 0.23, 0.01], [0.2, 0.07, 0.17], l, "mat", G, [0, 0.6, 0]); return;
    case "brioche": Y(L, [0, 0.15, 0], [0.64, 0.3, 0.64], d, "mat", G); S(L, [0, 0.36, 0], [0.78, 0.46, 0.78], c, "lisse", G); S(L, [0, 0.62, 0.02], [0.36, 0.34, 0.36], l, "lisse", G); return;
    case "bretzel": for (let i = 0; i < 14; i++) { const a = (i / 13) * 2 * PI * 0.92 + 0.25, x = Math.sin(a) * 0.4 * (1 + 0.15 * Math.cos(2 * a)), y = 0.4 + Math.cos(a) * 0.32; S(L, [x, y, 0], [0.2, 0.19, 0.17], i % 2 ? c : d, "lisse", G); } for (const q of [-1, 1]) tube(L, ...(([a, b]: V3[]) => [a, b] as [V3, V3])([[q * 0.32, 0.12, 0.05], [-q * 0.14, 0.62, 0.05]].map((v) => { const m = tr(G, v as V3).elements; return [m[12], m[13], m[14]] as V3; })), 0.13 * s, c, "lisse"); return;
    case "mie": B(L, [0, 0.27, 0], [0.86, 0.52, 0.5], c, "mat", G); S(L, [0, 0.52, 0], [0.92, 0.3, 0.54], l, "mat", G); return;
    case "couronne": for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; S(L, [Math.sin(a) * 0.33, 0.42 + Math.cos(a) * 0.33, 0], [0.31, 0.29, 0.29], i % 2 ? c : l, "mat", G); } return;
    case "tresse": for (let i = 0; i < 7; i++) S(L, [-0.54 + i * 0.18, 0.17 + 0.05 * (i % 2), 0.07 * (i % 2 ? 1 : -1)], [0.27, 0.27 - 0.05 * Math.abs(i - 3) * 0.6, 0.3], i % 2 ? l : c, "lisse", G, [0, i % 2 ? 0.6 : -0.6, 0]); return;
    default: petit(L, M, s, k, coul);
  }
}
/** LE petit pain : tout de travers, un coin noir. Il s'ouvre comme un livre : le dessus bascule vers l'arrière, la lumière monte. */
export function petit(L: ListeO, M: M4, s: number, k = 0, coul = "#7CC4FF", rabat = 1): void {
  const G = tr(M, [0, 0, 0], undefined, s), D = tr(G, [0, 0.28, -0.34], [-1.95 * k * rabat, 0, 0.05]);
  S(L, [0, 0.2, 0], [1.0, 0.42, 0.78], "#B8702E", "mat", G); S(L, [-0.3, 0.17, 0.16], [0.44, 0.34, 0.42], "#A9642A", "mat", G); S(L, [0.24, 0.16, 0.2], [0.42, 0.3, 0.4], "#C07A36", "mat", G);
  // le dessus : quatre bosses, la fente, le coin brûlé
  S(L, [0, 0.12, 0.34], [0.94, 0.36, 0.74], "#C8853C", "mat", D); S(L, [-0.27, 0.22, 0.3], [0.42, 0.28, 0.42], "#D79A4C", "mat", D); S(L, [0.12, 0.27, 0.42], [0.36, 0.24, 0.34], "#CC8A40", "mat", D); S(L, [-0.05, 0.25, 0.16], [0.36, 0.22, 0.34], "#B87634", "mat", D);
  S(L, [0.35, 0.15, 0.46], [0.36, 0.3, 0.36], "#2A1C14", "mat", D); S(L, [0.24, 0.22, 0.56], [0.2, 0.14, 0.16], "#4A3020", "mat", D); for (let i = 0; i < 3; i++) B(L, [-0.2 + i * 0.12, 0.32 - 0.03 * i, 0.3 + 0.08 * i], [0.2, 0.02, 0.028], "#5A3416", "mat", D, [0, 0.5 + 0.5 * i, 0]);
  if (k > 0.02) { S(L, [0, 0.31, 0.02], [0.84, 0.16, 0.64], MIE, s > 2 ? "mat" : "laine", G); S(L, [0, 0.36, 0.02], [0.66 * k, 0.12, 0.48 * k], coul, "lum", G, undefined, 1.7); S(L, [0, 0.02, 0.33], [0.8, 0.14, 0.62], MIE, "laine", D); }
}
/** Sac de papier, deux croissants qui dépassent. */
export function sacPapier(L: ListeO, M: M4, s = 1): void {
  const G = tr(M, [0, 0, 0], undefined, s); for (const q of [-1, 1]) pain(L, tr(G, [q * 0.13, 0.52, 0], [0, 0.2 * q, q * 0.5 + PI / 2]), "croissant", 0.46, 0, undefined, 0.85);
  B(L, [0, 0.32, 0], [0.56, 0.66, 0.3], "#D8B27C", "papier", G); B(L, [0, 0.62, 0.0], [0.6, 0.09, 0.34], "#E6C694", "papier", G); B(L, [0, 0.34, 0.156], [0.26, 0.2, 0.012], "#B0322A", "papier", G);
}
// ------------------------------------------------------------------ La fête
export const BALLONS = ["#FF4F6E", "#FFC52E", "#38B6FF", "#7ED957", "#FF8A3D", "#B57BFF"];
export function ballon(L: ListeO, p: V3, e: number, c: string, T: number, g: number, fil?: V3): void {
  const M = tr(null, p, [0.1 * Math.sin(T * 1.6 + g), g, 0.12 * Math.sin(T * 1.9 + g)]);
  S(L, [0, 0, 0], [0.74 * e, 0.9 * e, 0.74 * e], c, "lisse", M); S(L, [-0.16 * e, 0.2 * e, 0.27 * e], [0.13 * e, 0.2 * e, 0.06 * e], "#FFFFFF", "lisse", M, [0, 0, 0.4]); S(L, [0, -0.48 * e, 0], [0.12 * e, 0.1 * e, 0.12 * e], nuance(c, 0.8), "lisse", M);
  if (fil) { const m: V3 = [(p[0] + fil[0]) / 2 + 0.12 * Math.sin(T * 2 + g), (p[1] + fil[1]) / 2, (p[2] + fil[2]) / 2], h: V3 = [p[0], p[1] - 0.5 * e, p[2]]; tube(L, h, m, 0.022, "#FFF4DC"); tube(L, m, fil, 0.022, "#FFF4DC"); }
}
/** Gâteau : deux étages, crème, bougies. `f` = flamme de chaque bougie (0 = soufflée), `vent` = flammes couchées. */
export function gateau(L: ListeO, M: M4, f: (i: number) => number, T: number, vent: V3 = [0, 0, 0]): void {
  Y(L, [0, 0.03, 0], [1.3, 0.06, 1.3], "#F4F0E8", "lisse", M); Y(L, [0, 0.24, 0], [1.1, 0.38, 1.1], "#FF9DB4", "mat", M); Y(L, [0, 0.43, 0], [1.14, 0.08, 1.14], "#FFF6EC", "lisse", M); Y(L, [0, 0.6, 0], [0.74, 0.3, 0.74], "#FFC2D0", "mat", M); Y(L, [0, 0.76, 0], [0.78, 0.07, 0.78], "#FFF6EC", "lisse", M);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; S(L, [Math.sin(a) * 0.56, 0.41, Math.cos(a) * 0.56], [0.15, 0.13, 0.15], i % 2 ? "#FFFFFF" : "#FFE08A", "lisse", M); if (i % 2) S(L, [Math.sin(a) * 0.47, 0.5, Math.cos(a) * 0.47], [0.12, 0.13, 0.12], "#E8203A", "lisse", M); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI + 0.3, x = Math.sin(a) * 0.25, z = Math.cos(a) * 0.25, k = f(i); Y(L, [x, 0.93, z], [0.055, 0.28, 0.055], BALLONS[i], "mat", M); if (k > 0.02) { S(L, [x + 0.1 * vent[0], 1.15 + 0.012 * Math.sin(T * 9 + i * 2), z + 0.1 * vent[2]], [0.09 * k, 0.17 * k, 0.09 * k], "#FFC04A", "lum", M, [vent[2] * 0.8, 0, -vent[0] * 0.8], 2.2); S(L, [x + 0.07 * vent[0], 1.13, z + 0.07 * vent[2]], [0.05 * k, 0.09 * k, 0.05 * k], "#FFF6D0", "lum", M, undefined, 2.6); } }
}
export function fraise(L: ListeO, M: M4, s = 0.2): void { S(L, [0, 0, 0], [s, s * 1.15, s], "#E8182E", "lisse", M); S(L, [0, s * 0.55, 0], [s * 0.7, s * 0.2, s * 0.7], "#3E9A3A", "mat", M); for (let i = 0; i < 4; i++) S(L, [Math.sin(i * 1.6) * s * 0.42, s * 0.1 * (i % 2), Math.cos(i * 1.6) * s * 0.42], [s * 0.09, s * 0.12, s * 0.09], "#FFE08A", "mat", M); }
export function tarte(L: ListeO, M: M4, manque = false): void { Y(L, [0, 0.04, 0], [1.24, 0.05, 1.24], "#F4F0E8", "lisse", M); Y(L, [0, 0.13, 0], [1.1, 0.15, 1.1], "#D8943E", "mat", M); Y(L, [0, 0.2, 0], [0.98, 0.05, 0.98], "#FFE9B0", "lisse", M); for (let i = 0; i < 16; i++) { const a = [0, 0.9][i > 0 ? 1 : 0] + (i < 7 ? (i / 6) * 2 * PI : (i / 9) * 2 * PI), r = i === 0 ? 0 : i < 7 ? 0.2 : 0.4; if (manque && i === 9) continue; fraise(L, tr(M, [Math.sin(a) * r, 0.3, Math.cos(a) * r], [0.3 * Math.sin(i), i, 0]), 0.19); } }
export function chapeauPointu(L: ListeO, M: M4, s = 1): void { for (let i = 0; i < 9; i++) { const u = i / 9; Y(L, [0, 0.05 + u * 0.92, 0], [0.66 * (1 - u) + 0.03, 0.115, 0.66 * (1 - u) + 0.03], i % 2 ? "#FFD12E" : "#FF3F78", "lisse", tr(M, [0, 0, 0], undefined, s)); } S(L, [0, 1.0, 0], [0.24, 0.24, 0.24], "#FFFFFF", "laine", tr(M, [0, 0, 0], undefined, s)); for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; S(L, [Math.sin(a) * 0.33, 0.02, Math.cos(a) * 0.33], [0.13, 0.11, 0.13], "#FFFFFF", "laine", tr(M, [0, 0, 0], undefined, s)); } }
export function paquet(L: ListeO, M: M4, s: V3, c: string, r: string): void { B(L, [0, s[1] / 2, 0], s, c, "papier", M); B(L, [0, s[1] / 2, 0], [s[0] * 0.18, s[1] + 0.015, s[2] + 0.015], r, "lisse", M); B(L, [0, s[1] / 2, 0], [s[0] + 0.015, s[1] + 0.015, s[2] * 0.18], r, "lisse", M); for (const q of [-1, 1]) S(L, [q * 0.12, s[1] + 0.07, 0], [0.24, 0.13, 0.11], r, "lisse", M, [0, 0, q * 0.5]); }
export function fanions(L: ListeO, a: V3, b: V3, n: number, k: number, T: number): void { const c: V3[] = []; for (let i = 0; i <= n; i++) { const u = i / n; c.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 1.0 * 4 * u * (1 - u) * 0.4, a[2] + (b[2] - a[2]) * u]); } const m = Math.ceil(n * k); for (let i = 0; i < m; i++) { tube(L, c[i], c[i + 1], 0.03, "#FFF4DC"); const q: V3 = [(c[i][0] + c[i + 1][0]) / 2, (c[i][1] + c[i + 1][1]) / 2, (c[i][2] + c[i + 1][2]) / 2], M = tr(null, q, [0.16 * Math.sin(T * 2.2 + i), 0, 0]); for (let j = 0; j < 4; j++) B(L, [0, -0.07 - j * 0.11, 0], [0.4 * (1 - j * 0.24), 0.12, 0.022], BALLONS[i % 6], "tissu", M); } }
// ------------------------------------------------------------------ Les autres souvenirs
/** Vélo d'enfant, roue avant vers +z ; `r` = tour de roue. */
export function velo(L: ListeO, M: M4, s: number, r: number, c = "#E8303A"): void {
  const G = tr(M, [0, 0, 0], undefined, s), R = (z: number): void => { const W = tr(G, [0, 0.42, z], [r, 0, 0]); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; B(L, [0, Math.sin(a) * 0.38, Math.cos(a) * 0.38], [0.075, 0.075, 0.19], "#2A2A34", "mat", W, [-a + PI / 2, 0, 0]); } for (let i = 0; i < 4; i++) B(L, [0, 0, 0], [0.022, 0.74, 0.022], "#E8ECF4", "metal", W, [(i * PI) / 4, 0, 0]); Y(L, [0, 0, 0], [0.12, 0.16, 0.12], "#C8CCD4", "metal", W, [0, 0, PI / 2]); };
  R(-0.62); R(0.62);
  const T3 = (a: V3, b: V3, e = 0.075, k = c): void => { const p = tr(G, a).elements, q = tr(G, b).elements; tube(L, [p[12], p[13], p[14]], [q[12], q[13], q[14]], e * s, k, "lisse"); };
  T3([0, 0.42, -0.62], [0, 0.44, -0.05]); T3([0, 0.44, -0.05], [0, 0.98, -0.28]); T3([0, 0.42, -0.62], [0, 0.94, -0.26]); T3([0, 0.9, -0.24], [0, 0.98, 0.42]); T3([0, 0.44, -0.05], [0, 0.94, 0.42]); T3([0, 0.42, 0.62], [0, 1.16, 0.4]); T3([-0.3, 1.2, 0.34], [0.3, 1.2, 0.34], 0.06, "#C8CCD4");
  B(L, [0, 1.03, -0.3], [0.2, 0.09, 0.36], "#5A3A2A", "cuir", G); for (const q of [-1, 1]) S(L, [q * 0.33, 1.2, 0.32], [0.13, 0.1, 0.1], "#FFD12E", "mat", G); B(L, [0, 0.98, 0.56], [0.34, 0.24, 0.24], "#F2D8A0", "bois", G);
}
export function ballonFoot(L: ListeO, p: V3, e: number, r: number): void { const M = tr(null, p, [r, 0.4, r * 0.3]); S(L, [0, 0, 0], [e, e, e], "#FFFFFF", "lisse", M); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = -0.8 + (i / 8) * 1.6, q = Math.sqrt(Math.max(0, 1 - y * y)); S(L, [Math.sin(a) * q * e * 0.44, y * e * 0.44, Math.cos(a) * q * e * 0.44], [e * 0.25, e * 0.25, e * 0.25], "#1E2230", "lisse", M); } }
export function coupe(L: ListeO, M: M4, s: number): void { const G = tr(M, [0, 0, 0], undefined, s); B(L, [0, 0.1, 0], [0.5, 0.2, 0.5], "#5A3A22", "bois", G); Y(L, [0, 0.34, 0], [0.14, 0.34, 0.14], "#F2C040", "metal", G); S(L, [0, 0.74, 0], [0.66, 0.6, 0.66], "#FFD24A", "metal", G); Y(L, [0, 0.98, 0], [0.7, 0.12, 0.7], "#FFE07A", "metal", G); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.6; S(L, [q * (0.36 + 0.2 * Math.cos(a)), 0.76 + 0.2 * Math.sin(a), 0], [0.09, 0.14, 0.09], "#F2C040", "metal", G, [0, 0, q * a]); } }
/** Petit but de foot, filet blanc. */
export function but(L: ListeO, M: M4, s: number): void { const G = tr(M, [0, 0, 0], undefined, s); for (const q of [-1, 1]) B(L, [q * 0.9, 0.55, 0], [0.09, 1.1, 0.09], "#FFFFFF", "lisse", G); B(L, [0, 1.1, 0], [1.89, 0.09, 0.09], "#FFFFFF", "lisse", G); for (let i = 0; i < 8; i++) B(L, [-0.78 + i * 0.223, 0.54, -0.3], [0.02, 1.1, 0.02], "#E8F0FF", "mat", G, [0.28, 0, 0]); for (let i = 0; i < 4; i++) B(L, [0, 0.15 + i * 0.28, -0.42 + 0.08 * i], [1.8, 0.02, 0.02], "#E8F0FF", "mat", G); }
/** Arbre de papier découpé : trois couches plates, comme dans un livre en relief. */
export function arbrePapier(L: ListeO, M: M4, h: number, c: string, neige = 0): void { B(L, [0, h * 0.16, 0], [h * 0.1, h * 0.34, 0.07], "#8A5A34", "papier", M); for (let i = 0; i < 4; i++) { B(L, [0, h * (0.36 + 0.17 * i), 0.03 * i], [h * (0.62 - 0.13 * i), h * 0.2, 0.06], mc(c, "#FFFFFF", 0.09 * i), "papier", M); if (neige) B(L, [0, h * (0.455 + 0.17 * i), 0.03 * i + 0.01], [h * (0.6 - 0.13 * i), h * 0.05, 0.1], "#FFFFFF", "neige", M); } }
export function nappe(L: ListeO, M: M4, s: [number, number]): void { B(L, [0, 0.025, 0], [s[0], 0.05, s[1]], "#FFF6E8", "tissu", M); pq(L, [0, 0.056, 0], [s[0] * 0.98, s[1] * 0.98], texNappe(), { M, r: [-PI / 2, 0, 0], rug: 0.9 }); }
export function panier(L: ListeO, M: M4, pains = true): void { for (let i = 0; i < 4; i++) B(L, [0, 0.07 + i * 0.11, 0], [0.74 + 0.05 * i, 0.1, 0.52 + 0.04 * i], i % 2 ? "#C08A4A" : "#D8A25C", "bois", M); for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i / 6) * PI; S(L, [Math.sin(a) * 0.4, 0.46 + Math.cos(a) * 0.36, 0], [0.13, 0.13, 0.09], "#C08A4A", "bois", M); } if (pains) { pain(L, tr(M, [-0.12, 0.42, 0.06], [0, 0.4, 0.5]), "baguette", 0.62); pain(L, tr(M, [0.16, 0.42, 0]), "brioche", 0.34); } }
export function bonhomme(L: ListeO, M: M4): void { S(L, [0, 0.46, 0], [1.08, 1.0, 1.04], "#F6FAFF", "neige", M); S(L, [0, 1.2, 0], [0.78, 0.74, 0.76], "#FFFFFF", "neige", M); S(L, [0, 1.78, 0], [0.56, 0.54, 0.56], "#FFFFFF", "neige", M); for (const q of [-1, 1]) S(L, [q * 0.11, 1.86, 0.26], [0.07, 0.08, 0.05], "#1E2230", "lisse", M); B(L, [0, 1.76, 0.36], [0.07, 0.07, 0.3], "#FF8A2E", "mat", M); Y(L, [0, 1.5, 0], [0.62, 0.13, 0.62], "#2F8FD8", "laine", M); for (const q of [-1, 1]) B(L, [q * 0.6, 1.34, 0], [0.62, 0.05, 0.05], "#6A4A32", "bois", M, [0, 0, q * 0.5]); Y(L, [0, 2.1, 0], [0.42, 0.3, 0.42], "#2A3350", "tissu", M); Y(L, [0, 1.98, 0], [0.7, 0.05, 0.7], "#2A3350", "tissu", M); }
export function glace(L: ListeO, M: M4, c: string): void { for (let i = 0; i < 4; i++) Y(L, [0, -0.02 + i * 0.07, 0], [0.05 + 0.04 * i, 0.08, 0.05 + 0.04 * i], "#D8A050", "mat", M); S(L, [0, 0.32, 0], [0.26, 0.24, 0.26], c, "mat", M); S(L, [0.02, 0.48, 0], [0.21, 0.19, 0.21], mc(c, "#FFFFFF", 0.5), "mat", M); }
/** Balance ancienne, deux plateaux de laiton ; `a` = penchant. */
export function balance(L: ListeO, M: M4, a: number): void { B(L, [0, 0.06, 0], [0.9, 0.12, 0.4], "#5A3422", "bois", M); Y(L, [0, 0.5, 0], [0.09, 0.86, 0.09], "#D8A83A", "metal", M); const F = tr(M, [0, 0.92, 0], [0, 0, a]); B(L, [0, 0, 0], [1.1, 0.06, 0.06], "#E8BC4A", "metal", F); for (const q of [-1, 1]) { const x = q * 0.52 * Math.cos(a), y = 0.92 + q * 0.52 * Math.sin(a); for (const z of [-0.12, 0.12]) B(L, [x, y - 0.19, z * 0.6], [0.015, 0.38, 0.015], "#C8982E", "metal", M, [z * 1.1, 0, 0]); Y(L, [x, y - 0.4, 0], [0.48, 0.04, 0.42], "#F2CC5A", "metal", M); } }
export function bouillotte(L: ListeO, M: M4, s = 1): void { const G = tr(M, [0, 0, 0], undefined, s); B(L, [0, 0, 0], [0.6, 0.74, 0.22], "#F27E9A", "laine", G); for (const y of [-0.18, 0.02, 0.22]) B(L, [0, y, 0], [0.615, 0.07, 0.235], "#FFD0DC", "laine", G); Y(L, [0, 0.44, 0], [0.24, 0.18, 0.18], "#F27E9A", "laine", G); Y(L, [0, 0.55, 0], [0.18, 0.08, 0.16], "#FFFFFF", "lisse", G); }
// ------------------------------------------------------------------ Les vêtements qui comptent
type Sq = { torse: M4; bassin: M4; tete: M4; brasG: M4; brasD: M4; coudeG: M4; coudeD: M4 };
/** L'écharpe rouge : deux tours, un pan devant, des franges. `c` = sa couleur (dans l'ombre, puis rouge). */
export function echarpe(L: ListeO, sq: Sq, c: string, T = 0, vent = 0): void {
  const d = nuance(c, 0.78); B(L, [0, 0.99, 0.01], [0.92, 0.19, 0.84], c, "laine", sq.torse); B(L, [0, 1.09, 0.02], [0.84, 0.14, 0.78], nuance(c, 1.08), "laine", sq.torse, [0.03, 0, 0.03]);
  const P = tr(sq.torse, [0.22, 0.95, 0.42], [-0.05 + vent * 0.9, 0, 0.05 + 0.03 * Math.sin(T * 2.3)]); for (let i = 0; i < 5; i++) B(L, [0, -0.09 - i * 0.145, 0], [0.27, 0.15, 0.085], i % 2 ? d : c, "laine", P); for (let i = 0; i < 4; i++) B(L, [-0.09 + i * 0.06, -0.84, 0], [0.035, 0.13, 0.05], c, "laine", P);
}
/** La doudoune trop grande : bourrelets autour du buste et des bras. */
export function doudoune(L: ListeO, sq: Sq, c: string): void { const l = nuance(c, 1.16); for (let i = 0; i < 5; i++) B(L, [0, 0.04 + i * 0.205, 0], [1.13, 0.19, 0.74], i % 2 ? c : l, "tissu", sq.torse); B(L, [0, 0.45, 0.375], [0.045, 0.94, 0.03], "#F2F4F8", "metal", sq.torse); for (const M of [sq.brasG, sq.brasD]) for (let i = 0; i < 2; i++) B(L, [0, -0.06 - i * 0.2, 0], [0.5, 0.19, 0.52], i % 2 ? c : l, "tissu", M); for (const M of [sq.coudeG, sq.coudeD]) { for (let i = 0; i < 2; i++) B(L, [0, -0.05 - i * 0.18, 0], [0.48, 0.17, 0.5], i % 2 ? l : c, "tissu", M); B(L, [0, -0.35, 0], [0.45, 0.08, 0.47], nuance(c, 0.7), "laine", M); } }
/** La veste jaune de Romane, par-dessus le gilet. */
export function veste(L: ListeO, sq: Sq, assis = false): void { const c = "#F6B02A", d = "#D8921A"; B(L, [0, 0.5, -0.01], [1.02, 1.02, 0.6], c, "tissu", sq.torse); B(L, [0, 0.5, 0.3], [0.34, 1.0, 0.025], "#2F8A50", "laine", sq.torse); for (const q of [-1, 1]) { B(L, [q * 0.21, 0.5, 0.31], [0.06, 1.0, 0.03], d, "tissu", sq.torse); B(L, [q * 0.33, 0.2, 0.31], [0.24, 0.2, 0.035], d, "tissu", sq.torse); } B(L, [0, 0.94, -0.24], [0.7, 0.24, 0.24], d, "tissu", sq.torse); if (!assis) B(L, [0, -0.14, -0.01], [1.03, 0.4, 0.62], c, "tissu", sq.bassin); for (const M of [sq.brasG, sq.brasD]) B(L, [0, -0.14, 0], [0.47, 0.56, 0.49], c, "tissu", M); for (const M of [sq.coudeG, sq.coudeD]) { B(L, [0, -0.15, 0], [0.45, 0.4, 0.46], c, "tissu", M); B(L, [0, -0.33, 0], [0.47, 0.08, 0.48], d, "tissu", M); } }
/** La tresse châtain, ramenée devant l'épaule gauche. */
export function tresse(L: ListeO, sq: Sq, c: string, T: number): void { const l = nuance(c, 1.22), o = 0.03 * Math.sin(T * 1.9); for (let i = 0; i < 7; i++) S(L, [0.41 + o * i * 0.2 - 0.012 * i, 0.3 - i * 0.145, 0.2 + 0.05 * Math.min(i, 3)], [0.25 - 0.018 * i, 0.21, 0.24 - 0.016 * i], i % 2 ? l : c, "mat", tr(sq.tete, [0, 0, 0])); S(L, [0.36, -0.7, 0.36], [0.16, 0.1, 0.16], "#F06A8A", "tissu", sq.tete); S(L, [0.36, -0.8, 0.36], [0.14, 0.19, 0.13], c, "mat", sq.tete); }
/** Farine sur la boulangère : tablier, bras, joue. */
export function farine(L: ListeO, sq: Sq): void { for (let i = 0; i < 9; i++) S(L, [(alea(i) - 0.5) * 0.62, 0.08 + 0.7 * alea(i * 3), 0.345], [0.1 + 0.12 * alea(i * 5), 0.08 + 0.1 * alea(i * 7), 0.012], "#FFFFFF", "sans", sq.torse); for (const M of [sq.coudeG, sq.coudeD]) for (let i = 0; i < 4; i++) S(L, [0.17 * (i % 2 ? 1 : -1), -0.08 - 0.08 * i, 0.12], [0.05, 0.13, 0.13], "#FFFFFF", "sans", M); }
