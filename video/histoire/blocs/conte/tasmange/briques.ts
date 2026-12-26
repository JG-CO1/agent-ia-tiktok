/** « T'as mangé ? » (humour-tas-mange) — les petites choses : assiettes et plats, auvent rayé, frigo, poubelle, réverbère trop fin, ficelles. */
import { AUV, FRIGO, LAMP, LARG, PI, alea, borne, mel, pt, tr, type M4, type V3 } from "./histoire";
import { bx, cy, nuance, pq, sp, tube, type ListeO } from "./outils";
import { texDessin } from "./toile";
export * from "./outils";

/** Une assiette bien remplie : `k` = quel plat (0..6), -1 = vide. */
export function assiette(L: ListeO, M: M4, k: number, r = 0.78): void {
  cy(L, [0, 0.03, 0], [r, 0.05, r], "#FBFAF4", "lisse", undefined, M, undefined, false); cy(L, [0, 0.058, 0], [r * 1.12, 0.022, r * 1.12], "#FFFFFF", "lisse", undefined, M, undefined, false); cy(L, [0, 0.071, 0], [r * 1.02, 0.006, r * 1.02], ["#5E8CC8", "#E0637E", "#4AA87A"][Math.abs(k) % 3], "lisse", undefined, M, undefined, false); cy(L, [0, 0.075, 0], [r * 0.94, 0.006, r * 0.94], "#FBFAF4", "lisse", undefined, M, undefined, false);
  const S = (p: V3, s: V3, c: string, f: "mat" | "lisse" = "lisse") => sp(L, [p[0] * r, p[1], p[2] * r], [s[0] * r, s[1], s[2] * r], c, f, undefined, M);
  if (k < 0) return;
  if (k === 0) { S([0, 0.12, 0], [0.8, 0.2, 0.8], "#C8502E"); for (let i = 0; i < 7; i++) S([0.26 * Math.cos(i * 0.9), 0.2, 0.26 * Math.sin(i * 0.9)], [0.17, 0.13, 0.17], i % 2 ? "#F08A2E" : "#8A3E22"); S([0.05, 0.24, 0], [0.14, 0.05, 0.14], "#5E9A3A"); }
  else if (k === 1) { cy(L, [0, 0.16, 0], [r * 0.74, 0.2, r * 0.74], "#E8B04A", "mat", undefined, M, undefined, false); for (let i = 0; i < 9; i++) S([0.24 * Math.cos(i * 2.4) * (0.4 + 0.6 * alea(i)), 0.27, 0.24 * Math.sin(i * 2.4)], [0.15, 0.05, 0.12], i % 2 ? "#C27A2E" : "#F8D67A", "mat"); }
  else if (k === 2) { S([-0.12, 0.2, 0.02], [0.56, 0.34, 0.42], "#B8662E"); S([0.24, 0.16, 0.12], [0.2, 0.14, 0.2], "#C87A3A"); tube(L, pt(M, [0.1 * r, 0.24, -0.02]), pt(M, [0.44 * r, 0.32, -0.1]), 0.07 * r, "#FFF4E0", "lisse"); for (let i = 0; i < 6; i++) S([0.26 * Math.cos(i), 0.12, -0.24 + 0.05 * i], [0.12, 0.1, 0.12], "#6AB04A"); }
  else if (k === 3) { for (let i = 0; i < 16; i++) S([0.27 * Math.cos(i * 2.1) * alea(i + 3), 0.13 + 0.09 * alea(i), 0.27 * Math.sin(i * 2.1) * alea(i + 9)], [0.34, 0.09, 0.13], "#F6D88A"); S([0, 0.25, 0], [0.42, 0.16, 0.42], "#D8402E"); S([0.04, 0.34, 0], [0.16, 0.1, 0.16], "#FFF4D8", "mat"); }
  else if (k === 4) { cy(L, [0, 0.15, 0], [r * 0.7, 0.16, r * 0.7], "#D8944A", "mat", undefined, M, undefined, false); for (let i = 0; i < 10; i++) S([0.27 * Math.cos(i * 0.63), 0.25, 0.27 * Math.sin(i * 0.63)], [0.13, 0.09, 0.13], "#D8304A"); S([0, 0.27, 0], [0.26, 0.16, 0.26], "#FFFFFF", "mat"); }
  else if (k === 5) { S([0, 0.17, 0], [0.62, 0.3, 0.62], "#F6E6A8", "mat"); S([0.02, 0.3, 0], [0.2, 0.1, 0.2], "#8A4A22"); for (let i = 0; i < 3; i++) S([-0.3 + 0.1 * i, 0.12, 0.27], [0.24, 0.13, 0.12], "#A8522E"); }
  else { cy(L, [0, 0.14, 0], [r * 0.82, 0.18, r * 0.82], "#FFFFFF", "lisse", undefined, M, undefined, false); cy(L, [0, 0.235, 0], [r * 0.72, 0.012, r * 0.72], "#E88A3A", "lisse", undefined, M, undefined, false); for (let i = 0; i < 5; i++) S([0.2 * Math.cos(i * 1.4), 0.245, 0.2 * Math.sin(i * 1.4)], [0.09, 0.03, 0.09], i % 2 ? "#5E9A3A" : "#F8C050"); }
}
/** Des assiettes tombent du ciel en anneau autour de `c`, une par une, et s'empilent (`n`) : instants d'arrivée = `chutes`. */
export const chutes = (t0: number, n: number, e = 0.062): number[] => Array.from({ length: n }, (_, i) => t0 + 0.2 + i * e);
export function pluieAssiettes(L: ListeO, T: number, t0: number, c: V3, n: number, o: { r?: number; e?: number; taille?: number; haut?: number; ouvre?: number } = {}): void {
  const r = o.r ?? 1.25, m = Math.ceil(n / 2), tz = o.taille ?? 0.78;
  chutes(t0, n, o.e).forEach((ta, i) => {
    const j = i % m, et = Math.floor(i / m), a = (o.ouvre ?? 0) + (j * 2 * PI) / m + 0.12 * et, rr = r * (0.94 + 0.16 * alea(i * 3)), x = c[0] + rr * Math.sin(a), z = c[2] + rr * Math.cos(a), y0 = c[1] + et * 0.3; if (T < ta - 0.42) return;
    const u = ta - T, y = u > 0 ? y0 + 26 * u * u + 3 * u : y0, w = T - ta, b = w > 0 && w < 0.26 ? 0.17 * Math.sin((w / 0.26) * PI) : 0, w2 = Math.exp(-Math.max(0, w) * 9) * (w > 0 ? 1 : 0);
    assiette(L, tr(null, [x, y + b, z], [0.35 * Math.max(0, u) * 4 * (alea(i) - 0.5) + 0.12 * w2 * Math.sin(w * 40), a + 3 * Math.max(0, u), 0.12 * w2 * Math.cos(w * 37)]), i % 7, tz);
  });
}
/** L'auvent rayé de la boulangerie. `creve` 0..1 : le trou rond ; `bosse` : il pousse dessous. */
export function auvent(L: ListeO, creve: number, bosse: number, T: number, ta: number): void {
  const n = 9, w = AUV.l / n, pente = Math.atan2(AUV.y0 - AUV.y1, AUV.p), lg = Math.hypot(AUV.y0 - AUV.y1, AUV.p);
  for (let i = 0; i < n; i++) {
    const z = AUV.z - AUV.l / 2 + (i + 0.5) * w, c = i % 2 ? "#FFF6E4" : "#E0664A", trou = Math.abs(i - 4) <= 2, M = tr(null, [LARG - 0.02, AUV.y0, z], [0, 0, pente]);
    const seg = (a: number, b: number, dy = 0, r = 0) => bx(L, [-(a + b) / 2, dy, 0], [b - a, 0.05, w + 0.006], c, "tissu", [0, 0, r], M, undefined, false);
    if (trou && creve > 0) { // les lés se retournent vers le haut comme des pétales
      const o = creve * (1.15 - 0.16 * Math.abs(i - 4)) + 0.08 * Math.sin((T - ta) * 21 + i) * Math.exp(-(T - ta) * 3), bord = 0.34 + 0.12 * Math.abs(i - 4); seg(0, bord * 0.6); seg(lg - 0.3, lg);
      for (const s of [-1, 1]) { const N = tr(M, [s < 0 ? -bord * 0.6 : -(lg - 0.3), 0, 0], [0, 0, s < 0 ? -o * 1.2 : o * 1.2]); bx(L, [s < 0 ? -0.3 : 0.3, 0, 0], [0.6, 0.05, w * 0.94], c, "tissu", undefined, N, undefined, false); }
    } else { const b = trou ? bosse * (0.5 - 0.09 * (i - 4) ** 2) : 0; if (b > 0.01) { seg(0, lg * 0.5, b * 0.5, -b * 0.42); seg(lg * 0.5, lg, b * 0.5, b * 0.42); } else seg(0, lg); }
    const e = pt(M, [-lg, 0, 0]); bx(L, [e[0], e[1] - 0.17, e[2]], [0.04, 0.34, w - 0.01], c, "tissu", [0.0, 0, 0.05 * Math.sin(T * 2 + i)], null, undefined, false); cy(L, [e[0], e[1] - 0.34, e[2]], [w - 0.02, 0.04, w - 0.02], c, "tissu", [0, 0, PI / 2], null, undefined, false);
  }
  for (const s of [-1, 1]) tube(L, [LARG - 0.05, AUV.y1 - 0.6, AUV.z + s * (AUV.l / 2 + 0.02)], [LARG - AUV.p, AUV.y1, AUV.z + s * (AUV.l / 2 + 0.02)], 0.06, "#5A5A62", "metal");
}
/** Le réverbère beaucoup trop fin. */
export function reverbere(L: ListeO, p: V3 = LAMP, trem = 0, on = 0): void { const M = tr(null, p, [0, 0, trem]); cy(L, [0, 0.16, 0], [0.34, 0.32, 0.34], "#2F4A4A", "metal", undefined, M, undefined, "reverbere"); cy(L, [0, 2.6, 0], [0.13, 5.0, 0.13], "#2F4A4A", "metal", undefined, M, undefined, "reverbere"); for (const y of [0.42, 2.1, 4.7]) cy(L, [0, y, 0], [0.22, 0.1, 0.22], "#3E5E5C", "metal", undefined, M, undefined, false); bx(L, [0, 5.35, 0], [0.52, 0.6, 0.52], on > 0 ? "#FFE0A0" : "#FFF0CC", on > 0 ? "lum" : "verre", undefined, M, 1.2 + on, false); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(L, [x * 0.27, 5.35, z * 0.27], [0.06, 0.66, 0.06], "#2F4A4A", "metal", undefined, M, undefined, false); bx(L, [0, 5.75, 0], [0.7, 0.14, 0.7], "#2F4A4A", "metal", undefined, M, undefined, false); sp(L, [0, 5.9, 0], [0.24, 0.24, 0.24], "#2F4A4A", "metal", undefined, M); }
/** La poubelle où quelqu'un s'est caché : deux yeux sous le couvercle (`o` 0..1). */
export function poubelle(L: ListeO, p: V3, o: number, reg: number, clin = 0): void { cy(L, [p[0], p[1] + 0.62, p[2]], [0.92, 1.24, 0.92], "#5E8A7A", "tole", undefined, null, undefined, "poubelle"); for (const y of [0.3, 0.7, 1.1]) cy(L, [p[0], p[1] + y, p[2]], [0.97, 0.06, 0.97], "#4A7264", "tole", undefined, null, undefined, false); cy(L, [p[0], p[1] + 1.26, p[2]], [0.84, 0.05, 0.84], "#16201E", "mat", undefined, null, undefined, false); const M = tr(null, [p[0], p[1] + 1.28 + 0.3 * o, p[2] - 0.05], [-0.16 * o, 0, 0]); cy(L, [0, 0.05, 0], [1.02, 0.12, 1.02], "#6E9C8A", "tole", undefined, M, undefined, false); cy(L, [0, 0.14, 0], [0.7, 0.1, 0.7], "#5E8A7A", "tole", undefined, M, undefined, false); cy(L, [0, 0.24, 0], [0.24, 0.1, 0.1], "#3E5E54", "tole", undefined, M, undefined, false);
  if (o > 0.25) for (const s of [-1, 1]) { sp(L, [p[0] + s * 0.17, p[1] + 1.41, p[2] + 0.3], [0.24, 0.24 * (1 - clin) + 0.02, 0.16], "#FFFFFF", "lum", undefined, null, 0.95); if (clin < 0.6) sp(L, [p[0] + s * 0.17 + 0.05 * reg, p[1] + 1.41, p[2] + 0.375], [0.11, 0.12, 0.05], "#1A1214", "lisse"); } }
/** Le frigo de Léo : `o` = porte ouverte (rad). */
export function frigo(L: ListeO, o: number, carotte = false): void {
  const M = tr(null, FRIGO), c = "#F2A65A", w = 1.75, h = 3.7, p = 1.35, B = (q: V3, s: V3, k: string, f: "tole" | "lisse" | "lum" | "verre" | "metal" = "tole", nom: string | false = false, lum?: number) => bx(L, q, s, k, f, undefined, M, lum, nom);
  B([0, h / 2, -p / 2 + 0.05], [w, h, 0.1], c, "tole", "frigo"); for (const s of [-1, 1]) B([s * (w / 2 - 0.06), h / 2, 0], [0.12, h, p], c, "tole", "frigo"); B([0, h - 0.06, 0], [w, 0.12, p], c, "tole", "frigo"); B([0, 0.12, 0], [w, 0.24, p], nuance(c, 0.8), "tole", "frigo");
  if (o > 0.02) { B([0, h / 2, -p / 2 + 0.12], [w - 0.26, h - 0.4, 0.03], "#FFF9E8", "lum", false, 0.9); for (const s of [-1, 1]) B([s * (w / 2 - 0.14), h / 2, 0], [0.03, h - 0.4, p - 0.14], "#F4F8F6", "lisse"); for (const y of [2.55, 1.2]) B([0, y, -0.12], [w - 0.3, 0.05, p - 0.35], "#CFE6EC", "verre"); cy(L, [-0.4, 2.72, -0.2], [0.26, 0.32, 0.26], "#F6F1E6", "lisse", undefined, M, undefined, false); cy(L, [-0.4, 2.9, -0.2], [0.27, 0.05, 0.27], "#4A86D8", "lisse", undefined, M, undefined, false); if (carotte) { // vu du dedans : l'étagère du devant, ses bocaux
    B([0, 1.2, 0.12], [w - 0.3, 0.05, 0.75], "#CFE6EC", "verre"); cy(L, [0.4, 1.4, 0.1], [0.2, 0.34, 0.2], "#E8604A", "lisse", undefined, M, undefined, false); cy(L, [0.4, 1.6, 0.1], [0.215, 0.06, 0.215], "#FFF6E4", "tole", undefined, M, undefined, false); for (let i = 0; i < 3; i++) sp(L, [-0.1 + 0.11 * (i - 1), 1.265, 0.2], [0.1, 0.09, 0.1], "#D8402E", "lisse", undefined, M); } B([0, h - 0.2, 0.2], [0.5, 0.08, 0.3], "#FFF4D0", "lum", false, 1.5); }
  const D = tr(M, [w / 2 - 0.02, 0, p / 2 + 0.01], [0, o, 0]); bx(L, [-w / 2 + 0.02, h / 2 + 0.05, 0.08], [w - 0.02, h - 0.12, 0.16], nuance(c, 1.04), "tole", undefined, D, undefined, "~porte du frigo"); bx(L, [-w + 0.22, h * 0.56, 0.21], [0.08, 0.9, 0.08], "#E8ECF0", "metal", undefined, D, undefined, false); for (let i = 0; i < 2; i++) pq(L, [-w / 2 + 0.05 + 0.32 * (i ? 1 : -0.5), h * 0.66 - 0.5 * i, 0.166], [0.55, 0.55], texDessin(i), { r: [0, 0, 0.09 * (i ? -1 : 1)], M: D });
}
/** Ficelle entre un ballon et sa cheminée, avec un peu de mou. */
export function ficelle(L: ListeO, a: V3, b: V3, mou: number, T: number, g: number): void { let p = a; for (let i = 1; i <= 6; i++) { const u = i / 6, q: V3 = [mel(a[0], b[0], u) + 0.12 * Math.sin(u * PI) * Math.sin(T * 1.6 + g), mel(a[1], b[1], u) - mou * 4 * u * (1 - u), mel(a[2], b[2], u)]; tube(L, p, q, 0.045, "#FFF6DC", "mat"); p = q; } }
/** La carotte de Léo (repère de la main). */
export function carotte(L: ListeO, M: M4): void { cy(L, [0, -0.52, 0.2], [0.13, 0.5, 0.13], "#F2782A", "mat", [PI / 2, 0, 0], M, undefined, false); sp(L, [0, -0.52, 0.45], [0.1, 0.1, 0.18], "#F2782A", "mat", undefined, M); for (let i = 0; i < 4; i++) bx(L, [0.04 * (i - 1.5), -0.52, -0.16], [0.04, 0.05, 0.3], "#5EA83A", "herbe", [0.2 * (i - 1.5), 0.25 * (i - 1.5), 0], M, undefined, false); }
export { borne };
