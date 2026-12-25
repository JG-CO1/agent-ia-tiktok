/** « Les tentes se souviennent » (camping-ombres) — les objets : LA tente, les pins, sacs de couchage, lampe, table pliante, tabourets, bols, chaussure, hérisson. PUR. */
import type * as THREE from "three";
import { bx, cable, cy, nuance, pq, repere, sp, tube, type ListeO } from "./outils";
import { PI, PORTE, TF, TM, TP, TW, alea, hToile, pt, tr, trouPorte, type M4, type V3 } from "./histoire";

const N = false as const;
// ------------------------------------------------------------------ LA tente
export type SpecTente = { c: string; clair: string; fonce: string; /** toile de jour (texture) : absente la nuit */ jour?: THREE.Texture; cordes?: boolean; dedans?: boolean };
const PAN = Math.hypot(TW, TF - TM), PENTE = Math.atan2(TF - TM, TW);
/** Corps de la tente : côtés, toit, mâts, ourlets, cordes. Le pignon (la toile) est ajouté par `lattes`. */
export function tente(L: ListeO, M: M4, s: SpecTente): void {
  for (const q of [-1, 1]) {
    bx(L, [q * TW, TM / 2, -TP / 2], [0.07, TM, TP], nuance(s.c, 0.92), "tissu", undefined, M, undefined, "~toile");
    bx(L, [(q * TW) / 2, (TM + TF) / 2, -TP / 2 + 0.06], [PAN + 0.1, 0.07, TP + 0.3], s.c, "tissu", [0, 0, -q * PENTE], M, undefined, "~toile");
    for (let i = 0; i < 3; i++) bx(L, [(q * TW) / 2, (TM + TF) / 2 + 0.012, -0.9 - i * 1.7], [PAN + 0.12, 0.085, 0.16], nuance(s.c, 1.22), "tissu", [0, 0, -q * PENTE], M, undefined, N);
    // ourlets du pignon et mâts
    bx(L, [(q * TW) / 2, (TM + TF) / 2, 0.07], [PAN + 0.16, 0.15, 0.13], "#FFE6B4", "tissu", [0, 0, -q * PENTE], M, undefined, N); cy(L, [q * TW, TM / 2, 0.06], [0.13, TM + 0.1, 0.13], "#E8D2A0", "bois", undefined, M, undefined, "mât");
    if (s.cordes !== false) for (const z of [0.05, -TP]) { const a = pt(M, [q * TW, TM, z]), b = pt(M, [q * (TW + 1.15), 0.05, z + (z ? -0.8 : 0.55)]); tube(L, a, b, 0.035, "#F6EBD0", "mat"); L.b.push({ m: tr(M, [q * (TW + 1.15), 0.12, z + (z ? -0.8 : 0.55)], [0, 0, -q * 0.4], [0.07, 0.3, 0.07]), c: "#C8CCD4", k: "metal", nom: N }); }
  }
  // fond et faîtage
  for (let i = 0; i < 16; i++) { const y = (i + 0.5) * (TF / 16), l = y < TM ? TW : (TW * (TF - y)) / (TF - TM); bx(L, [0, y, -TP], [l * 2, TF / 16 + 0.01, 0.05], nuance(s.c, 0.86), "tissu", undefined, M, undefined, N); }
  cy(L, [0, TF + 0.05, -TP / 2], [0.1, TP + 0.4, 0.1], "#E8D2A0", "bois", [PI / 2, 0, 0], M, undefined, N); sp(L, [0, TF + 0.1, 0.12], [0.22, 0.22, 0.22], "#FFD24A", "lisse", undefined, M);
  bx(L, [0, 0.05, 0.1], [TW * 2 + 0.1, 0.12, 0.1], nuance(s.c, 0.7), "tissu", undefined, M, undefined, N);
  if (s.jour) pq(L, [0, TF / 2, 0.03], [TW * 2, TF], s.jour, { M, alpha: true, rug: 0.9 });
}
/** Le pignon : lattes de toile, percées par la porte. `lum` = allumée de l'intérieur. */
export function lattes(L: ListeO, M: M4, c: string, lum: number, porte: { h: number; e: number } | null, sens = 1): void {
  const n = 46, dy = TF / n;
  for (let i = 0; i < n; i++) {
    const y = (i + 0.5) * dy, l = Math.min(TW, y < TM ? TW : (TW * (TF - y)) / (TF - TM)), t = porte ? trouPorte(y, porte.h, porte.e) : 0, B = (a: number, b: number): void => { if (b - a > 0.01) bx(L, [(sens * (a + b)) / 2, y, 0], [b - a, dy + 0.004, 0.04], c, lum > 0 ? "lum" : "tissu", undefined, M, lum > 0 ? lum : undefined, "~toile"); };
    if (t > 0.012) { B(-l, PORTE.x - t); B(PORTE.x + t, l); } else B(-l, l);
  }
}
/** Les bords de toile qu'on écarte, et le curseur de la fermeture. */
export function pans(L: ListeO, M: M4, c: string, porte: { h: number; e: number }, sens = 1, z = 0.05): void {
  for (const s of [-1, 1]) { let a: V3 | null = null; for (let i = 0; i <= 8; i++) { const y = (porte.h * i) / 8, b = pt(M, [sens * (PORTE.x + s * trouPorte(y, porte.h + 0.001, porte.e)), y, z]); if (a) tube(L, a, b, 0.07 + 0.09 * porte.e, c, "tissu"); a = b; } }
  bx(L, [sens * PORTE.x, porte.h, z + 0.05], [0.12, 0.17, 0.09], "#F2D27A", "metal", undefined, M, undefined, N); bx(L, [sens * PORTE.x, porte.h - 0.17, z + 0.07], [0.06, 0.2, 0.04], "#E8433A", "lisse", undefined, M, undefined, N);
}
// ------------------------------------------------------------------ Les pins : des blocs empilés
export type Pin = { p: V3; h: number; g: number };
export function boitesPin(q: Pin): Array<{ m: M4; c: string }> {
  const R: Array<{ m: M4; c: string }> = [], n = 7;
  for (let i = 0; i < n; i++) { const u = i / (n - 1), l = q.h * (0.4 - 0.31 * u), y = q.p[1] + q.h * (0.24 + 0.7 * u); R.push({ m: tr(null, [q.p[0] + 0.05 * q.h * (alea(q.g + i) - 0.5) * (1 - u), y, q.p[2]], [0, q.g + i * 0.72, 0], [l, q.h * 0.135, l]), c: nuance("#2E7A58", 0.78 + 0.42 * u + 0.16 * alea(q.g * 3 + i)) }); }
  return R;
}
export function pin(L: ListeO, q: Pin): void {
  bx(L, [q.p[0], q.p[1] + q.h * 0.14, q.p[2]], [q.h * 0.055, q.h * 0.3, q.h * 0.055], "#7A4E34", "bois", [0, q.g, 0], null, undefined, "tronc");
  for (const b of boitesPin(q)) L.b.push({ m: b.m, c: b.c, k: "herbe", nom: "~feuillage" });
}
// ------------------------------------------------------------------ Petites choses de camping
/** Lampe à piles : corps, poignée, verre clair. `on` 0..1. */
export function lanterne(L: ListeO, p: V3, on = 1, e = 1, pend?: number): void {
  const M = repere(p, 0.4, e); cy(L, [0, 0.06, 0], [0.34, 0.12, 0.34], "#2E8A6A", "lisse", undefined, M, undefined, N); cy(L, [0, 0.27, 0], [0.26, 0.32, 0.26], on > 0.1 ? "#FFE9B0" : "#C8D0D0", on > 0.1 ? "lum" : "lisse", undefined, M, 0.75 + 0.75 * on, N); cy(L, [0, 0.47, 0], [0.34, 0.1, 0.34], "#2E8A6A", "lisse", undefined, M, undefined, N);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2; bx(L, [0.145 * Math.cos(a), 0.27, 0.145 * Math.sin(a)], [0.03, 0.34, 0.03], "#246A54", "lisse", undefined, M, undefined, N); }
  tube(L, pt(M, [-0.13, 0.5, 0]), pt(M, [0, 0.68, 0]), 0.03, "#C8CCD4", "metal"); tube(L, pt(M, [0.13, 0.5, 0]), pt(M, [0, 0.68, 0]), 0.03, "#C8CCD4", "metal"); if (pend) tube(L, pt(M, [0, 0.68, 0]), [p[0], pend, p[2]], 0.03, "#F6EBD0", "mat");
}
/** Sac de couchage déroulé, VIDE : plat, le haut rabattu, l'oreiller creusé. Le long de x. */
export function sacVide(L: ListeO, M: M4, c = "#8A4AC8", c2 = "#F2C84A"): void {
  bx(L, [0, 0.11, 0], [3.0, 0.2, 1.25], c, "tissu", undefined, M, undefined, "~sac"); for (let i = 0; i < 6; i++) bx(L, [-1.2 + i * 0.46, 0.215, 0], [0.06, 0.03, 1.22], nuance(c, 0.78), "tissu", undefined, M, undefined, N);
  bx(L, [0.78, 0.27, 0.16], [0.95, 0.09, 1.02], c2, "tissu", [0, 0.16, 0.05], M, undefined, N); bx(L, [1.42, 0.27, 0], [0.72, 0.24, 1.0], "#FFF6E4", "tissu", [0, 0.06, 0], M, undefined, "~oreiller"); bx(L, [1.4, 0.375, 0], [0.4, 0.06, 0.6], "#EADDC4", "tissu", [0, 0.06, 0], M, undefined, N);
}
/** Grosse chaussure de marche (Marc). Pointe vers +z. */
export function chaussure(L: ListeO, M: M4, c = "#B0703A"): void {
  bx(L, [0, 0.05, 0.06], [0.42, 0.1, 0.98], "#F0E0C0", "mat", undefined, M, undefined, N); bx(L, [0, 0.2, -0.02], [0.38, 0.24, 0.8], c, "cuir", undefined, M, undefined, N); bx(L, [0, 0.17, 0.4], [0.37, 0.18, 0.26], nuance(c, 1.15), "cuir", [0.15, 0, 0], M, undefined, N); bx(L, [0, 0.42, -0.2], [0.36, 0.34, 0.42], c, "cuir", undefined, M, undefined, N); bx(L, [0, 0.6, -0.2], [0.4, 0.09, 0.46], "#F2E6CC", "laine", undefined, M, undefined, N);
  for (let i = 0; i < 4; i++) bx(L, [0, 0.33 + 0.055 * i, 0.23 - 0.08 * i], [0.26, 0.03, 0.04], "#E8433A", "mat", [-0.5, 0, i % 2 ? 0.2 : -0.2], M, undefined, N);
}
export function glaciere(L: ListeO, M: M4): void { bx(L, [0, 0.36, 0], [1.05, 0.72, 0.68], "#3AA0D8", "lisse", undefined, M, undefined, "glacière"); bx(L, [0, 0.79, 0], [1.1, 0.16, 0.73], "#FFFFFF", "lisse", undefined, M, undefined, N); bx(L, [0, 0.62, 0.36], [0.9, 0.05, 0.03], "#FFFFFF", "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.56, 0.66, 0], [0.05, 0.3, 0.12], "#FFFFFF", "lisse", undefined, M, undefined, N); }
export function sacADos(L: ListeO, M: M4, c = "#E8584A"): void { bx(L, [0, 0.62, 0], [0.86, 1.2, 0.5], c, "tissu", [-0.08, 0, 0], M, undefined, "sac à dos"); bx(L, [0, 0.42, 0.31], [0.62, 0.52, 0.18], nuance(c, 0.86), "tissu", [-0.08, 0, 0], M, undefined, N); bx(L, [0, 1.24, 0], [0.8, 0.16, 0.56], nuance(c, 0.8), "tissu", undefined, M, undefined, N); cy(L, [0, 1.44, 0], [0.34, 0.9, 0.34], "#3A8AC8", "tissu", [0, 0, PI / 2], M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.24, 0.72, 0.29], [0.08, 0.9, 0.03], "#F2D27A", "tissu", [-0.08, 0, 0], M, undefined, N); }
export function tabouret(L: ListeO, p: V3, ry: number, h: number, c: string): void { const M = repere(p, ry); bx(L, [0, h - 0.04, 0], [0.78, 0.09, 0.66], c, "tissu", undefined, M, undefined, "tabouret"); for (const s of [-1, 1]) for (const q of [-1, 1]) L.b.push({ m: tr(M, [s * 0.32, h / 2 - 0.04, 0], [q * 0.62, 0, 0], [0.06, h * 1.12, 0.06]), c: "#C8CCD4", k: "metal", nom: N }); }
/** Table pliante, nappe à carreaux, petit déjeuner. */
export function tablePliante(L: ListeO, p: V3, s: V3): void {
  const M = repere(p, 0); bx(L, [0, s[1] - 0.04, 0], [s[0], 0.08, s[2]], "#F6F0E0", "lisse", undefined, M, undefined, "table"); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) if ((i + k) % 2) bx(L, [-s[0] / 2 + ((i + 0.5) * s[0]) / 6, s[1] + 0.004, -s[2] / 2 + ((k + 0.5) * s[2]) / 4], [s[0] / 6, 0.012, s[2] / 4], "#F2685A", "tissu", undefined, M, undefined, N);
  for (let i = 0; i < 8; i++) bx(L, [-s[0] / 2 + ((i + 0.5) * s[0]) / 8, s[1] - 0.12, s[2] / 2 + 0.01], [s[0] / 8 - 0.01, 0.2, 0.03], i % 2 ? "#F2685A" : "#FFF6E8", "tissu", undefined, M, undefined, N);
  for (const x of [-1, 1]) for (const z of [-1, 1]) L.b.push({ m: tr(M, [x * (s[0] / 2 - 0.16), s[1] / 2 - 0.04, 0], [z * 0.42, 0, 0], [0.06, s[1] * 1.04, 0.06]), c: "#B8BEC8", k: "metal", nom: N });
}
export function bol(L: ListeO, p: V3, c: string, plein = "#C8844A"): void { cy(L, [p[0], p[1] + 0.05, p[2]], [0.26, 0.09, 0.26], c, "lisse", undefined, null, undefined, "~bol"); cy(L, [p[0], p[1] + 0.14, p[2]], [0.4, 0.13, 0.4], c, "lisse", undefined, null, undefined, "~bol"); cy(L, [p[0], p[1] + 0.206, p[2]], [0.34, 0.012, 0.34], plein, "lisse", undefined, null, undefined, N); cy(L, [p[0], p[1] + 0.15, p[2]], [0.415, 0.04, 0.415], "#FFFFFF", "lisse", undefined, null, undefined, N); }
/** Le hérisson du camping : témoin discret. */
export function herisson(L: ListeO, p: V3, ry: number, T: number): void { const M = repere([p[0], p[1] + 0.02 * Math.abs(Math.sin(T * 3)), p[2]], ry, 1); sp(L, [0, 0.2, -0.05], [0.42, 0.36, 0.52], "#6A4632", "laine", undefined, M); for (let i = 0; i < 22; i++) { const a = i * 2.4, u = 0.25 + 0.75 * ((i * 7) % 22) / 22, r = 0.19 * u; bx(L, [Math.sin(a) * r, 0.34 - 0.12 * u, -0.08 + Math.cos(a) * r * 1.2], [0.035, 0.15, 0.035], i % 2 ? "#4A3024" : "#C8A078", "mat", [Math.cos(a) * u, 0, -Math.sin(a) * u], M, undefined, N); } sp(L, [0, 0.16, 0.22], [0.24, 0.2, 0.26], "#E8C49A", "peau", undefined, M); sp(L, [0, 0.16, 0.36], [0.07, 0.07, 0.07], "#2A1A18", "lisse", undefined, M); for (const s of [-1, 1]) sp(L, [s * 0.07, 0.22, 0.31], [0.05, 0.05, 0.05], "#1A1214", "lisse", undefined, M); }
export function pomme(L: ListeO, x: number, z: number, g: number, y = 0): void { const M = tr(null, [x, y + 0.09, z], [0.9 * alea(g), g * 2, 1.2]); for (let i = 0; i < 4; i++) cy(L, [0, -0.1 + i * 0.07, 0], [0.2 - 0.035 * i, 0.06, 0.2 - 0.035 * i], i % 2 ? "#A06A3C" : "#7E4E2C", "bois", undefined, M, undefined, N); }
export function caillou(L: ListeO, x: number, z: number, e: number, g: number, y = 0): void { bx(L, [x, y + e * 0.3, z], [e, e * 0.66, e * 0.8], nuance("#8E98A8", 0.82 + 0.4 * alea(g)), "pierre", [0.1, g * 2.3, 0.1], null, undefined, N); }
export function champignon(L: ListeO, x: number, z: number, e = 1, y = 0): void { cy(L, [x, y + 0.1 * e, z], [0.1 * e, 0.2 * e, 0.1 * e], "#FFF2DC", "mat", undefined, null, undefined, N); sp(L, [x, y + 0.23 * e, z], [0.3 * e, 0.2 * e, 0.3 * e], "#E8584A", "lisse"); sp(L, [x + 0.05 * e, y + 0.31 * e, z + 0.06 * e], [0.06 * e, 0.03 * e, 0.06 * e], "#FFFFFF", "lisse"); }
export function fleur(L: ListeO, x: number, z: number, g: number, c: string, y = 0): void { const h = 0.26 + 0.16 * alea(g); tube(L, [x, y, z], [x + 0.03, y + h, z], 0.03, "#4E9A4A", "mat"); for (let i = 0; i < 5; i++) { const a = i * 1.257 + g; sp(L, [x + 0.03 + 0.065 * Math.cos(a), y + h, z + 0.065 * Math.sin(a)], [0.09, 0.05, 0.09], c, "mat"); } sp(L, [x + 0.03, y + h + 0.02, z], [0.07, 0.06, 0.07], "#FFD24A", "mat"); }
/** Guirlande d'ampoules entre deux troncs. */
export function guirlande(L: ListeO, a: V3, b: V3, creux: number, n: number, on = 1): void { const P = cable(L, a, b, creux, 0.035, "#2A3240", n); P.slice(1, -1).forEach((p, i) => { cy(L, [p[0], p[1] - 0.09, p[2]], [0.09, 0.1, 0.09], "#2A3240", "mat", undefined, null, undefined, N); sp(L, [p[0], p[1] - 0.22, p[2]], [0.2, 0.24, 0.2], on > 0 ? ["#FFD98A", "#FFC46A", "#FFE6B0"][i % 3] : "#E8E0D0", on > 0 ? "lum" : "lisse", undefined, null, 0.8 + 0.6 * on); }); }
void hToile;
