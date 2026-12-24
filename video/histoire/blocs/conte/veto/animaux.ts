/** « Veto » — les autres clients, un geste chacun : la chatte persane qui tend sa gamelle, le poisson rouge qui a oublié, le perroquet (non merci), la tortue (trop lente). PUR. */
import { PI, borne, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, sp, type Fam, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { os } from "./chien";

const N = false as const, P: Fam = "herbe";
/** Œil rond en volume ; `paup` descend la paupière. */
function oeil(L: ListeO, M: M4, p: V3, r: number, iris: string, paup: number, peau: string, reg: [number, number] = [0, 0], pen = 0): void {
  const O = tr(M, p, undefined, r);
  if (paup > 0.94) { sp(L, [0, 0, 0], [1, 1, 0.42], nuance(peau, 0.95), "tissu", undefined, O); bx(L, [0, -0.06, 0.2], [0.8, 0.12, 0.08], "#3A2218", "mat", undefined, O, undefined, N); return; }
  sp(L, [0, 0, 0], [1, 1, 0.42], "#FFFDF4", "lisse", undefined, O); sp(L, [0.12 * reg[0], -0.12 * reg[1], 0.08], [0.82, 0.84, 0.38], iris, "lisse", undefined, O); sp(L, [0.14 * reg[0], -0.14 * reg[1], 0.15], [0.44, 0.5, 0.3], "#140C10", "lisse", undefined, O); sp(L, [0.14 * reg[0] + 0.16, -0.14 * reg[1] + 0.2, 0.29], [0.18, 0.2, 0.08], "#FFFFFF", "lum", undefined, O, 1.2);
  if (paup > 0.03) bx(L, [0, 0.56 - paup * 0.54, 0.04], [1.08, 1.08 * paup, 0.5], nuance(peau, 0.94), "tissu", [0, 0, pen], O, undefined, N);
}
/** Gamelle : `plein` = part de saumon dedans. */
export function gamelle(L: ListeO, M: M4, plein = 1): void {
  cy(L, [0, 0.07, 0], [0.52, 0.14, 0.52], "#E05A8A", "lisse", undefined, M, undefined, N); cy(L, [0, 0.15, 0], [0.46, 0.03, 0.46], "#F6F2EA", "lisse", undefined, M, undefined, N); cy(L, [0, 0.02, 0], [0.58, 0.04, 0.58], "#C8487A", "lisse", undefined, M, undefined, N);
  if (plein > 0.05) for (const [x, z, r] of [[-0.08, 0.02, 0.3], [0.09, -0.05, -0.5], [0.02, 0.1, 1.1]] as const) { bx(L, [x, 0.2, z], [0.2, 0.08, 0.13], "#FF9A78", "peau", [0.1, r, 0.08], M, undefined, N); for (const k of [-0.05, 0.02]) bx(L, [x + k * Math.cos(r), 0.242, z - k * Math.sin(r)], [0.018, 0.008, 0.12], "#FFD8C4", "mat", [0, r, 0], M, undefined, N); }
}
/** La chatte persane, assise : énorme fourrure crème, face plate, moue. `tend` 0..1 : la gamelle au bout de la patte ; `moue` ; `v` paupière. */
export function chatte(L: ListeO, p: V3, ry: number, e: number, o: { T: number; tend?: number; paup?: number; tourne?: number; parle?: number; gamelle?: boolean; plein?: number; lueur?: number; vue?: V3 }): void {
  const M = tr(null, p, [0, ry, 0], e), c = "#F6E8D6", d = "#DCC4AA", B = (Q: M4, q: V3, s: V3, k = c, r?: V3, f: Fam = P) => bx(L, q, s, k, f, r, Q, undefined, N), s0 = Math.sin(o.T * 1.8) * 0.01, te = o.tend ?? 0;
  B(M, [0, 0.36 + s0 * 0.5, -0.08], [0.98, 0.72, 0.86]); B(M, [0, 0.62 + s0, 0.0], [0.84, 0.62, 0.72]); B(M, [0, 0.72 + s0, 0.2], [0.66, 0.6, 0.5], "#FFF8EE"); for (const s of [-1, 1]) { B(M, [s * 0.42, 0.2, 0.16], [0.34, 0.38, 0.58], d); B(M, [s * 0.4, 0.07, 0.44], [0.26, 0.14, 0.24], "#FFF8EE"); }
  for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.36; B(M, [0.5 * Math.cos(a) + 0.18, 0.15 + 0.02 * i, 0.36 * Math.sin(a) + 0.16 + 0.02 * Math.sin(o.T * 1.6 + i)], [0.32, 0.28, 0.32], i > 4 ? d : c, [0, a, 0]); } // queue en plumeau autour d'elle
  // pattes avant : la gauche posée, la droite tend la gamelle
  os(L, M, [0.17, 0.52, 0.28], [0.17, 0.1, 0.42], 0.22, 0.22, "#FFF8EE", P, 0.08); B(M, [0.17, 0.07, 0.47], [0.23, 0.14, 0.28], "#FFF8EE");
  const F: V3 = [mel(-0.17, -0.12, te), mel(0.08, 0.46, te), mel(0.45, 0.98, te)]; os(L, M, [-0.17, 0.56, 0.26], F, 0.21, 0.21, "#FFF8EE", P, 0.1); B(M, [F[0], F[1], F[2] + 0.04], [0.23, 0.16, 0.24], "#FFF8EE");
  if (o.gamelle !== false) gamelle(L, tr(M, te > 0.02 ? [F[0], F[1] + 0.08, F[2] + 0.12] : [-0.17, 0, 0.8], [0.2 * te, 0, 0]), o.plein ?? 1);
  // tête : large, plate, toute en joues
  const H = tr(M, [0, 1.16 + s0 * 1.4, 0.16], [0.02, o.tourne ?? 0, 0.03 * Math.sin(o.T * 1.1)], 1, "YXZ");
  B(H, [0, 0, 0], [0.8, 0.6, 0.6]); B(H, [0, -0.12, 0.02], [0.98, 0.36, 0.56]); B(H, [0, -0.26, 0.06], [0.78, 0.2, 0.52], "#FFF8EE"); B(H, [0, 0.3, -0.02], [0.6, 0.12, 0.46], d); for (const s of [-1, 1]) { B(H, [s * 0.5, -0.14, -0.02], [0.18, 0.3, 0.36], "#FFF8EE", [0, 0, s * 0.35]); const O = tr(H, [s * 0.27, 0.36, -0.02], [0, 0, -s * 0.2]); B(O, [0, 0, 0], [0.2, 0.2, 0.09], d, [0, 0, PI / 4]); B(O, [0, 0, 0.04], [0.12, 0.12, 0.03], "#F0A79C", [0, 0, PI / 4], "tissu"); }
  for (const s of [-1, 1]) { oeil(L, H, [s * 0.2, 0.04, 0.3], 0.25, "#F0A02A", o.paup ?? 0.42, c, [0, 0.1], -s * 0.16); bx(L, [s * 0.09, -0.19, 0.335], [0.15, 0.03, 0.03], "#6A3A2A", "mat", [0, 0, -s * 0.5], H, undefined, N); }
  sp(L, [0, -0.07, 0.335], [0.11, 0.08, 0.07], "#E8808C", "lisse", undefined, H); B(H, [0, -0.145, 0.33], [0.016, 0.06, 0.02], "#6A3A2A", undefined, "mat"); if ((o.parle ?? 0) > 0) B(H, [0, -0.225 - 0.012 * (o.parle ?? 0), 0.33], [0.1, 0.02 + 0.03 * (o.parle ?? 0), 0.03], "#5A2230", undefined, "mat");
  B(M, [0, 0.9 + s0, 0.28], [0.56, 0.08, 0.34], "#D05A8A", undefined, "cuir");
}
/** Le poisson rouge : `p` milieu du corps, cap `ry`, bouche `o` 0..1, `pense` : il lève les yeux. */
export function poisson(L: ListeO, p: V3, ry: number, e: number, T: number, bouche = 0, pense = 0): void {
  const M = tr(null, p, [0, ry, 0.06 * Math.sin(T * 3)], e), w = 0.35 * Math.sin(T * 9), c = "#FF7A28";
  sp(L, [0, 0, 0], [0.42, 0.5, 0.78], c, "lisse", undefined, M); sp(L, [0, -0.06, 0.06], [0.36, 0.38, 0.62], "#FFB45A", "lisse", undefined, M); for (const z of [-0.12, 0.02]) sp(L, [0, 0.02, z], [0.435, 0.4, 0.06], "#F05A18", "lisse", undefined, M);
  const Q = tr(M, [0, 0, -0.36], [0, w, 0]); for (const s of [-1, 1]) bx(L, [0, s * 0.13, -0.17], [0.05, 0.3, 0.32], "#FF9A48", "lisse", [s * 0.6, 0, 0], Q, undefined, N); bx(L, [0, 0.29, -0.02], [0.05, 0.2, 0.36], "#FF9A48", "lisse", [-0.2, 0, 0], M, undefined, N);
  for (const s of [-1, 1]) { bx(L, [s * 0.25, -0.1, 0.06], [0.22, 0.04, 0.15], "#FF9A48", "lisse", [0, s * 0.4, s * (-0.4 + 0.3 * Math.sin(T * 7))], M, undefined, N); oeil(L, tr(M, [s * 0.15, 0.09, 0.24], [0, s * 0.62, 0]), [0, 0, 0.03], 0.22, "#F6E6B0", 0.04, c, [0, -0.9 * pense]); }
  sp(L, [0, -0.05, 0.385], [0.13 + 0.07 * bouche, 0.05 + 0.15 * bouche, 0.08], "#E0501A", "lisse", undefined, M); if (bouche > 0.1) sp(L, [0, -0.05, 0.415], [0.09 + 0.05 * bouche, 0.12 * bouche, 0.05], "#5A1A0A", "mat", undefined, M);
}
/** Bocal rond : eau, gravier, une algue. `p` = dessous. */
export function bocal(L: ListeO, p: V3, r: number, T: number): void {
  sp(L, [p[0], p[1] + r * 0.95, p[2]], [2 * r, 1.9 * r, 2 * r], "#CFEFF8", "verre"); cy(L, [p[0], p[1] + r * 1.78, p[2]], [1.3 * r, 0.05, 1.3 * r], "#E4F6FA", "verre", undefined, null, undefined, N); cy(L, [p[0], p[1] + r * 1.5, p[2]], [1.68 * r, 0.02, 1.68 * r], "#8AD4EC", "verre", undefined, null, undefined, N); cy(L, [p[0], p[1] + 0.03, p[2]], [1.2 * r, 0.06, 1.2 * r], "#B8DCE4", "lisse", undefined, null, undefined, "bocal");
  for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.62 * r * Math.sqrt(i / 26); sp(L, [p[0] + Math.cos(a) * q, p[1] + 0.12 + 0.02 * (i % 3), p[2] + Math.sin(a) * q], [0.13, 0.1, 0.13], ["#F2D9A4", "#E8A868", "#FFF0CC"][i % 3], "mat"); }
  let q: V3 = [p[0] - 0.42 * r, p[1] + 0.16, p[2] - 0.3 * r]; for (let i = 0; i < 6; i++) { const b: V3 = [q[0] + 0.05 * Math.sin(T * 1.4 + i * 0.8), q[1] + 0.15 * r * 1.2, q[2]]; os(L, null, q, b, 0.09 - 0.01 * i, 0.03, "#3E9A5A", "mat", 0.02); q = b; }
}
/** Le perroquet sur son perchoir : `aile` 0..1 levée, `tete` lacet, `cligne`. */
export function perroquet(L: ListeO, p: V3, ry: number, e: number, o: { T: number; aile?: number; lacet?: number; tang?: number; paup?: number; bec?: number }): void {
  const M = tr(null, p, [0, ry, 0], e), B = (Q: M4, q: V3, s: V3, k: string, r?: V3, f: Fam = "laine") => bx(L, q, s, k, f, r, Q, undefined, N), a = o.aile ?? 0;
  const T0 = tr(M, [0, 0.1, 0], [-0.16, 0, 0]); B(T0, [0, 0.42, 0], [0.5, 0.74, 0.46], "#E8402E"); B(T0, [0, 0.36, 0.2], [0.38, 0.56, 0.12], "#FF7A48"); for (const [x, k, l] of [[-0.09, "#2E6CE0", 0.72], [0.09, "#2E6CE0", 0.66], [0, "#E8402E", 0.84]] as const) B(T0, [x, -0.2, -0.24], [0.13, l, 0.06], k, [0.5, 0, 0]);
  { const W = tr(T0, [0.27, 0.68, -0.02], [0, 0, 0.1]); B(W, [0.02, -0.28, 0], [0.09, 0.56, 0.4], "#F6C02E"); B(W, [0.03, -0.48, -0.04], [0.08, 0.42, 0.34], "#2E6CE0"); }
  { const W = tr(T0, [-0.27, 0.68, 0.02], [0.15 * a, 0.5 * a, mel(-0.1, -2.25, lisse(a)) + 0.09 * Math.sin(o.T * 11) * a]); B(W, [-0.02, -0.28, 0], [0.09, 0.56, 0.4], "#F6C02E"); B(W, [-0.03, -0.5, 0], [0.08, 0.4, 0.42], "#2E6CE0"); for (let i = 0; i < 4; i++) B(W, [-0.03, -0.72 + 0.03 * Math.abs(i - 1.5), -0.16 + i * 0.105], [0.06, 0.24, 0.09], i % 2 ? "#4A8AF0" : "#2E6CE0", [0.12 * (1.5 - i), 0, 0]); } // il lève une aile : non merci
  const H = tr(M, [0, 1.06, 0.1], [o.tang ?? 0, o.lacet ?? 0, 0], 1, "YXZ"); B(H, [0, 0, 0], [0.52, 0.5, 0.5], "#E8402E"); for (const s of [-1, 1]) { B(H, [s * 0.18, -0.01, 0.235], [0.2, 0.28, 0.05], "#FFF6E8"); oeil(L, H, [s * 0.16, 0.05, 0.262], 0.16, "#F6D24A", o.paup ?? 0.25, "#E8402E", [0, 0]); } for (let i = 0; i < 3; i++) B(H, [0, 0.3 + 0.03 * i, -0.02 - 0.12 * i], [0.12, 0.24, 0.08], ["#F6C02E", "#FF7A48", "#2E6CE0"][i], [-0.4 - 0.3 * i, 0, 0]);
  B(H, [0, 0.0, 0.34], [0.17, 0.17, 0.2], "#2A2A34", [0.25, 0, 0], "lisse"); B(H, [0, -0.11, 0.42], [0.13, 0.16, 0.1], "#2A2A34", [-0.25, 0, 0], "lisse"); B(H, [0, -0.14 - 0.04 * (o.bec ?? 0), 0.3], [0.13, 0.07, 0.12], "#3A3A46", [0.3 * (o.bec ?? 0), 0, 0], "lisse");
  for (const s of [-1, 1]) B(M, [s * 0.12, 0.02, 0.06], [0.13, 0.09, 0.2], "#8A8A96", undefined, "mat");
}
export function perchoir(L: ListeO, p: V3, h: number): void { cy(L, [p[0], 0.04, p[2]], [0.86, 0.08, 0.86], "#7A5232", "bois", undefined, null, undefined, "perchoir"); cy(L, [p[0], h / 2, p[2]], [0.1, h, 0.1], "#8A5E36", "bois", undefined, null, undefined, "perchoir"); cy(L, [p[0], h, p[2]], [0.1, 1.05, 0.1], "#A8743E", "bois", [0, 0, PI / 2], null, undefined, N); for (const s of [-1, 1]) { cy(L, [p[0] + s * 0.44, h + 0.07, p[2]], [0.22, 0.14, 0.22], s > 0 ? "#D8E0DC" : "#5EB4E8", "metal", undefined, null, undefined, N); } }
/** La tortue : `sort` 0..1 tête sortie, `bouche` 0..1, `paup`. */
export function tortue(L: ListeO, p: V3, ry: number, e: number, o: { T: number; sort?: number; bouche?: number; paup?: number; leve?: number }): void {
  const M = tr(null, p, [0, ry, 0], e), s = o.sort ?? 0.6, V = "#8CBF62", C = "#7A5A34", B = (Q: M4, q: V3, t: V3, k: string, r?: V3, f: Fam = "cuir") => bx(L, q, t, k, f, r, Q, undefined, N);
  B(M, [0, 0.3, -0.05], [1.12, 0.16, 1.3], "#D8B878"); B(M, [0, 0.48, -0.05], [1.2, 0.3, 1.36], C); B(M, [0, 0.7, -0.05], [0.96, 0.24, 1.1], nuance(C, 1.14)); B(M, [0, 0.86, -0.05], [0.62, 0.14, 0.74], nuance(C, 1.28));
  for (const x of [-0.38, 0, 0.38]) for (const z of [-0.45, 0, 0.42]) B(M, [x, x ? 0.73 : 0.9, z - 0.05], [0.24, 0.13, 0.28], "#B4823E", [0, 0, -x * 0.5]);
  for (const x of [-1, 1]) for (const z of [-0.5, 0.46]) { B(M, [x * 0.5, 0.17, z], [0.3, 0.34, 0.34], V); B(M, [x * 0.52, 0.05, z + 0.08], [0.32, 0.1, 0.3], nuance(V, 0.88)); }
  const z = mel(0.62, 1.04, s), y = mel(0.42, 0.86, s) + (o.leve ?? 0) * 0.1; os(L, M, [0, 0.42, 0.5], [0, y - 0.06, z - 0.05], 0.28, 0.26, V, "cuir", 0.1); const H = tr(M, [0, y, z], [-0.06, 0, 0]); B(H, [0, 0, 0.06], [0.46, 0.4, 0.5], V); B(H, [0, -0.06, 0.28], [0.4, 0.24, 0.16], nuance(V, 1.1)); const mo = o.bouche ?? 0; B(H, [0, -0.1 - 0.03 * mo, 0.362], [0.26, 0.02 + 0.09 * mo, 0.02], "#4A2A2A", undefined, "mat"); for (const x of [-1, 1]) { oeil(L, tr(H, [x * 0.2, 0.09, 0.24], [0, x * 0.45, 0]), [0, 0, 0.03], 0.19, "#6A4A22", o.paup ?? 0.5, V); sp(L, [x * 0.05, 0.0, 0.37], [0.03, 0.03, 0.02], "#4A6A34", "mat", undefined, H); }
}
export { borne, pt };
