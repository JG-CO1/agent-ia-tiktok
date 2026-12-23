/**
 * Lieu « glasgow » — la cuvette ovale d'un seul tenant (nuit de pluie, ou plein soleil et sièges vides), pelouse mouillée en tronçons courts, public blanc et rouge,
 * ville de pierre autour, lune, nuages, écran géant, filet. Terrain et but : `commun.ts` (52 × 80 u, but visé en z = +40). PUR.
 */
import type * as THREE from "three";
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { texHalo } from "../../../atelier/toile";
import { R as RB, TERRAIN } from "../../commun";
import { HABITS, PEAUX, texLune, texNuage, texPublicG, type Public } from "./toile";
import { PI, alea, borne, dist3, halo, q5, tr, type M4, type V3, type Vue } from "./outils";

const N = false as const;
export const ST = { hx: 34, hz: 49, r: 20, rangs: 8, marche: 0.5, y0: 1.3, toit: 25.6 };
type Piece = { x: number; z: number; nx: number; nz: number; ry: number; l: (off: number) => number };
export const PIECES: Piece[] = (() => {
  const P: Piece[] = [], { hx, hz, r } = ST, ax = hx - r, az = hz - r, na = 4;
  const droit = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number, n: number) => { const l = Math.hypot(x1 - x0, z1 - z0) / n; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; P.push({ x: x0 + (x1 - x0) * u, z: z0 + (z1 - z0) * u, nx, nz, ry: Math.atan2(-nx, -nz), l: () => l }); } };
  const arc = (cx: number, cz: number, a0: number) => { for (let i = 0; i < na; i++) { const a = a0 + ((i + 0.5) * PI) / 2 / na, nx = Math.sin(a), nz = Math.cos(a); P.push({ x: cx + nx * r, z: cz + nz * r, nx, nz, ry: Math.atan2(-nx, -nz), l: (o) => 2 * (r + o) * Math.tan(PI / 4 / na) }); } };
  droit(-ax, hz, ax, hz, 0, 1, 3); arc(ax, az, 0); droit(hx, az, hx, -az, 1, 0, 6); arc(ax, -az, PI / 2); droit(ax, -hz, -ax, -hz, 0, -1, 3); arc(-ax, -az, PI); droit(-hx, -az, -hx, az, -1, 0, 6); arc(-ax, az, (3 * PI) / 2);
  return P;
})();
const sur = (p: Piece, off: number, y: number): M4 => tr(null, [p.x + p.nx * off, y, p.z + p.nz * off], [0, p.ry, 0]);
/** Le grand talus unique, en deux nappes séparées par une allée. */
const NAPPES = [{ o: 8.7, p: 12.2, y: 5.6, h: 6.2, n: 15, r: 10 }, { o: 21.8, p: 13.4, y: 12.4, h: 7.6, n: 18, r: 11 }];
export type Ambiance = "nuit" | "jour";

/** Pelouse tondue en bandes, tout au même niveau, morceaux de 23 u au plus ; lignes en tronçons ≤ 6 u enfoncées dans l'herbe. */
export function pelouseG(L: ListeO, o: { a?: string; b?: string } = {}): void {
  const { l, p } = TERRAIN, a = o.a ?? "#3E8E48", b = o.b ?? "#35803F";
  for (let i = -12; i < 12; i++) for (let k = -1; k <= 1; k++) bx(L, [k * 22.7, -0.15, (i + 0.5) * 4], [22.72, 0.3, 4.01], i % 2 ? a : b, "herbe", undefined, null, undefined, "sol");
  const W = (x: number, z: number, sx: number, sz: number) => { const long = Math.max(sx, sz), n = Math.ceil(long / 5.8), d = long / n; for (let i = 0; i < n; i++) { const u = (i + 0.5) * d - long / 2; bx(L, [x + (sx >= sz ? u : 0), -0.018, z + (sx >= sz ? 0 : u)], [sx >= sz ? d : sx, 0.06, sx >= sz ? sz : d], "#EEF2F4", "mat", undefined, null, undefined, N); } };
  for (const s of [-1, 1]) {
    W(0, s * p, l * 2, 0.17); W(0, s * (p - 13), 26, 0.17); W(0, s * (p - 4.4), 13, 0.17);
    for (const k of [-1, 1]) { W(k * 13, s * (p - 6.5), 0.17, 13); W(k * 6.5, s * (p - 2.2), 0.17, 4.4); W(k * l, s * (p / 2), 0.17, p); }
    cy(L, [0, 0.0, s * (p - 8.8)], [0.34, 0.03, 0.34], "#EEF2F4", "mat", undefined, null, undefined, N);
    for (let i = 0; i < 9; i++) { const t = -0.92 + (i / 8) * 1.84; bx(L, [7.2 * Math.sin(t), -0.018, s * (p - 8.8 - 7.2 * Math.cos(t))], [1.66, 0.06, 0.17], "#EEF2F4", "mat", [0, s * -t, 0], null, undefined, N); }
  }
  W(0, 0, l * 2, 0.17);
  for (let i = 0; i < 36; i++) { const t = (i / 36) * 2 * PI; bx(L, [7.2 * Math.sin(t), -0.018, 7.2 * Math.cos(t)], [1.28, 0.06, 0.17], "#EEF2F4", "mat", [0, t, 0], null, undefined, N); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { cy(L, [x * l, 1.25, z * p], [0.08, 2.5, 0.08], "#F6F4EE", "lisse", undefined, null, undefined, N); bx(L, [x * l - x * 0.42, 2.2, z * p], [0.8, 0.55, 0.05], "#F2C23A", "tissu", [0, 0.3 * z, 0], null, undefined, N); }
}
/** Flaques fines dans l'herbe : elles brillent sous les projecteurs. */
export function flaques(L: ListeO, P: Array<[number, number, number]>): void { for (const [x, z, d] of P) { cy(L, [x, -0.012, z], [d, 0.05, d * 0.62], "#4A8A8E", "lisse", [0, x * 3, 0], null, undefined, N); cy(L, [x + d * 0.16, -0.013, z + d * 0.1], [d * 0.74, 0.05, d * 0.52], "#4A8A8E", "lisse", undefined, null, undefined, N); } }

/** Structure fixe : marches, murets, talus, toit, rampes, cadre des écrans, bancs. */
export function cuvetteG(L: ListeO, am: Ambiance): void {
  const j = am === "jour", b = j ? "#C8CCD6" : "#5A6688", B = j ? ["#2E5A9E", "#F2F0EA", "#7A6AB0"] : ["#F2F0EA", "#2A3A78", "#C8262E"], t = j ? "#E8ECF2" : "#3A4470";
  bx(L, [0, -0.42, 0], [152, 0.3, 184], j ? "#A8A49A" : "#2E364E", "beton", undefined, null, undefined, "sol du stade");
  PIECES.forEach((p, i) => {
    for (let k = 0; k < ST.rangs; k++) { const h = ST.y0 + k * ST.marche; bx(L, [0, h / 2, 0], [p.l(k + 0.5) + 0.04, h, 1], k % 2 ? nuance(b, 0.92) : b, "sans", undefined, sur(p, k + 0.5, 0), undefined, "gradin"); }
    if (j) for (let k = 0; k < ST.rangs; k++) { const l = p.l(k + 0.5), n = Math.floor(l / 0.95), y = ST.y0 + k * ST.marche, M = sur(p, k + 0.72, 0); for (let q = 0; q < n; q++) { const x = (q + 0.5 - n / 2) * (l / n); bx(L, [x, y + 0.42, -0.05], [0.66, 0.6, 0.12], alea(i * 31 + k * 7 + q) > 0.93 ? "#4A78C0" : "#2E5A9E", "sans", [-0.12, 0, 0], M, undefined, N); bx(L, [x, y + 0.26, 0.14], [0.62, 0.1, 0.36], "#2A5290", "sans", [-0.5, 0, 0], M, undefined, N); } }
    bx(L, [0, 0.9, 0], [p.l(-0.15) + 0.05, 1.8, 0.26], nuance(b, 0.7), "sans", undefined, sur(p, -0.15, 0), undefined, "muret");
    bx(L, [0, 0.6, 0.16], [p.l(-0.32) - 0.03, 0.92, 0.06], B[i % B.length], j ? "lisse" : "lum", undefined, sur(p, -0.15, 0), j ? undefined : 0.42, N);
    bx(L, [0, 1.83, 0.02], [p.l(-0.15), 0.08, 0.34], "#E8ECF2", "sans", undefined, sur(p, -0.15, 0), undefined, N);
    NAPPES.forEach((e, k) => {
      const pen = Math.atan2(e.h, e.p);
      bx(L, [0, 0, 0], [p.l(e.o + e.p) + 0.1, 0.5, Math.hypot(e.h, e.p) + 0.7], nuance(b, 0.6), "sans", [pen, 0, 0], sur(p, e.o + e.p / 2, e.y + e.h / 2 - 0.5), undefined, N);
      bx(L, [0, e.y + 0.12, 0], [p.l(e.o) + 0.05, 1.0, 0.3], nuance(b, 0.72), "sans", undefined, sur(p, e.o - 0.2, 0), undefined, N);
      if (k) bx(L, [0, e.y + 0.68, 0.02], [p.l(e.o) - 0.1, 0.1, 0.34], j ? "#F2F0EA" : "#CFE0FF", j ? "sans" : "lum", undefined, sur(p, e.o - 0.2, 0), 0.55, N);
    });
    // fond : mur extérieur, fenêtres, toit sombre d'un seul anneau, rampe de lampes au bord
    bx(L, [0, 12.4, 0], [p.l(37) + 0.2, 26.4, 0.7], j ? "#D8D0C0" : "#3E4870", "sans", undefined, sur(p, 36.6, 0), undefined, N);
    for (let q = -1; q <= 1; q++) for (let e = 0; e < 3; e++) bx(L, [q * p.l(37) * 0.3, 5 + e * 7, -0.4], [p.l(37) * 0.18, 3.4, 0.12], e === 1 || alea(i * 7 + q + e * 3) > 0.35 ? "#FFD890" : "#26304E", j ? "sans" : "lum", undefined, sur(p, 36.6, 0), 0.8, N);
    for (const [a, c, y] of [[9.5, 23, 25.2], [22.8, 38, 26.2]] as const) bx(L, [0, 0, 0], [p.l(c) + 0.1, 0.55, c - a + 0.3], nuance(t, a > 10 ? 0.92 : 1), "sans", [0.075, 0, 0], sur(p, (a + c) / 2, y), undefined, N);
    bx(L, [0, 0, 0], [p.l(9.5) + 0.12, 1.2, 0.5], j ? "#B8C0CC" : "#5E6C9E", "sans", undefined, sur(p, 9.4, 24.6), undefined, N);
    for (const s of [-0.32, 0, 0.32]) bx(L, [s * p.l(9.5), 0, 0], [p.l(9.5) * 0.22, 0.5, 0.6], j ? "#F4F4F0" : "#FFF8E4", j ? "sans" : "lum", [0.5, 0, 0], sur(p, 9.0, 23.9), 3, N);
    if (i % 2 === 0) bx(L, [0, 12.6, 0], [0.5, 24, 0.5], j ? "#C8CCD6" : "#4A5680", "sans", undefined, sur(p, 34.6, 0), undefined, N);
  });
  for (const s of [-1, 1] as const) {
    bx(L, [0, 0, -0.3], [22.8, 8.8, 0.5], "#141A2C", "sans", undefined, repereEcran(s), undefined, N); for (const x of [-9, 9]) bx(L, [x, 5, -0.6], [0.3, 1.6, 0.3], "#9AA4B8", "sans", undefined, repereEcran(s), undefined, N);
    bx(L, [-30.4, 1.35, s * 9], [1.6, 0.12, 7.4], "#DCE6F4", "sans", [0, 0, -0.12], null, undefined, "abri"); bx(L, [-31.1, 0.68, s * 9], [0.1, 1.3, 7.4], "#8AA8D8", "sans", undefined, null, undefined, "abri"); bx(L, [-30.6, 0.42, s * 9], [0.7, 0.12, 7], s > 0 ? "#F2F0EA" : "#C8262E", "sans", undefined, null, undefined, "banc");
  }
}
export const repereEcran = (s: 1 | -1): M4 => tr(null, [0, 18.9, s * (ST.hz + 8.2)], [0.14 * s, s > 0 ? PI : 0, 0]);
/** Image d'un écran géant. `s` = +1 derrière le but visé. */
export function ecran(L: ListeO, s: 1 | -1, tex: THREE.Texture, lum = 1.05): void { pq(L, [0, 0, 0.02], [21.8, 8.0], tex, { M: repereEcran(s), brut: q5(lum) }); }

// ------------------------------------------------------------------ La ville autour (Glasgow, la nuit) : immeubles de grès, clochers, fleuve, ponts, réverbères
export function ville(L: ListeO): void {
  for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) bx(L, [i * 170, -1.4, k * 170], [170.5, 0.5, 170.5], "#1A2242", "sans", undefined, null, undefined, N);
  // le fleuve, en biais, deux ponts
  const F = tr(null, [0, 0, 178], [0, 0.16, 0]);
  for (let i = -5; i <= 5; i++) { bx(L, [i * 60, -1.0, 0], [60.4, 0.5, 30], "#2E4E8E", "lisse", undefined, F, undefined, N); for (let k = 0; k < 9; k++) bx(L, [i * 60 + (alea(i * 31 + k) - 0.5) * 56, -0.72, (alea(i * 17 + k * 3) - 0.5) * 24], [3 + 5 * alea(k + i), 0.06, 0.4], k % 3 ? "#8AA8E8" : "#FFD890", "lum", undefined, F, 0.5, N); }
  for (const x of [-96, 30]) { bx(L, [x, 1.6, 0], [7, 1.2, 38], "#8A7A68", "sans", undefined, F, undefined, N); for (const z of [-9, 9]) bx(L, [x, 0, z], [6, 3, 2.4], "#6E6254", "sans", undefined, F, undefined, N); for (let k = -4; k <= 4; k++) for (const s of [-1, 1]) sp(L, [x + s * 3.1, 3.4, k * 4], [0.7, 0.7, 0.7], "#FFD070", "lum", undefined, F, 1.6); }
  for (let i = 0; i < 300; i++) {
    const a = alea(i * 3) * 2 * PI, r = 92 + 220 * alea(i * 5) ** 0.8, x = Math.sin(a) * r, z = Math.cos(a) * r * 1.05, zf = (z - 178) + 0.16 * x; if (Math.abs(zf) < 24) continue;
    const h = 7 + 11 * alea(i * 7) ** 1.5, l = 9 + 9 * alea(i), pr = 9 + 6 * alea(i * 9), M = tr(null, [x, -1, z], [0, Math.round(alea(i * 13) * 3) * 0.16 + (i % 2 ? PI / 2 : 0), 0]), c = ["#7A4A40", "#8E6A50", "#5E5468", "#A07A58"][i % 4], n = nuance(c, 0.62 + 0.3 * alea(i * 11));
    bx(L, [0, h / 2, 0], [l, h, pr], n, "sans", undefined, M, undefined, N); bx(L, [0, h + 0.5, 0], [l * 0.92, 1.1, pr * 0.9], "#262E4A", "sans", undefined, M, undefined, N);
    for (const s of [-1, 1]) bx(L, [s * l * 0.32, h + 1.5, 0], [0.9, 2.4, 0.9], nuance(c, 0.5), "sans", undefined, M, undefined, N);
    for (let e = 0; e * 3 + 2.4 < h; e++) for (let k = -1; k <= 1; k++) for (const s of [-1, 1]) if (alea(i * 7 + e * 5 + k * 3 + s) > 0.42) bx(L, [k * l * 0.3, 2 + e * 3, s * (pr / 2 + 0.02)], [1.3, 1.6, 0.12], alea(i + e * 3 + k) > 0.8 ? "#BFD8FF" : "#FFC870", "lum", undefined, M, 0.85, N);
  }
  for (const [x, z, h] of [[-128, 128, 58], [104, 92, 46], [-72, -132, 50], [150, -60, 54]] as const) { const p: V3 = [x, 0, z]; bx(L, [p[0], h * 0.3, p[2]], [8, h * 0.6, 8], "#6A5A5E", "sans", undefined, null, undefined, N); for (let i = 0; i < 5; i++) bx(L, [p[0], h * (0.62 + i * 0.075), p[2]], [6.6 - i * 1.35, h * 0.08, 6.6 - i * 1.35], "#4E4A62", "sans", undefined, null, undefined, N); for (const s of [-1, 1]) for (const q of [0, 1]) bx(L, [p[0] + (q ? 0 : s * 4.05), h * 0.5, p[2] + (q ? s * 4.05 : 0)], [q ? 2.2 : 0.1, 3, q ? 0.1 : 2.2], "#FFE0A0", "lum", undefined, null, 1.0, N); }
  for (let i = 0; i < 210; i++) { const a = (i / 210) * 2 * PI, k = i % 3, r = 84 + 26 * k; sp(L, [Math.sin(a) * r, 1.4, Math.cos(a) * r * 1.12], [0.9, 0.9, 0.9], "#FFC060", "lum", undefined, null, 1.7); }
}

// ------------------------------------------------------------------ Le public
type Gens = { x: number; y: number; z: number; ry: number; q: number; h: string; p: string; c: string; a: number; b: number; f: number; v: number; g: Public };
/** Les blancs derrière le but de Zidane et à gauche, les rouges en face. */
export const camp = (x: number, z: number): Public => (z * 0.8 + x * 0.5 > 4 ? "blanc" : "rouge");
let places: Gens[] | null = null;
function lesPlaces(): Gens[] {
  if (places) return places;
  const G: Gens[] = [];
  PIECES.forEach((p, i) => { for (let k = 0; k < ST.rangs; k++) {
    const l = p.l(k + 0.5), n = Math.floor(l / 1.02), c = Math.cos(p.ry), s = Math.sin(p.ry);
    for (let j = 0; j < n; j++) {
      const q = i * 977 + k * 97 + j * 13, a = alea(q), b = alea(q * 3); if (a < 0.03) continue;
      const u = (j + 0.5 - n / 2) * (l / n) + (b - 0.5) * 0.2, o = k + 0.62, x = p.x + p.nx * o + c * u, z = p.z + p.nz * o - s * u, g = camp(x, z), H = HABITS[g];
      G.push({ x, y: ST.y0 + k * ST.marche, z, ry: p.ry + (alea(q * 7) - 0.5) * 0.5, q, h: H[Math.floor(alea(q * 5) * 0.999 * H.length)], p: PEAUX[Math.floor(alea(q * 11) * 0.999 * PEAUX.length)], c: alea(q * 17) > 0.8 ? "#9A6234" : "#1E1614", a, b, f: alea(q * 23), v: alea(q * 19), g });
    }
  } });
  return (places = G);
}
export type SpecPublic = { /** ferveur 0..1,2, éventuellement selon la place */ energie: number | ((x: number, z: number, g: Public) => number); lum?: number; vide?: boolean; /** toutes les têtes levées (la cloche) 0..1 */ leve?: number };
export function publicG(L: ListeO, T: number, cam: Vue, o: SpecPublic): void {
  const en = typeof o.energie === "function" ? o.energie : () => o.energie as number, lum = o.lum ?? 0.9, up = o.leve ?? 0;
  PIECES.forEach((p, i) => NAPPES.forEach((e, k) => {
    const pen = Math.atan2(e.p, e.h), xm = p.x + p.nx * (e.o + e.p / 2), zm = p.z + p.nz * (e.o + e.p / 2), g: Public = o.vide ? "vide" : camp(xm, zm), E = en(xm, zm, g), v = E > 0.14 + 0.62 * alea(i * 3 + k * 11), t = Math.floor(T * 3.4 + alea(i + k * 7) * 5) % 2;
    const M = sur(p, e.o + e.p / 2, e.y + e.h / 2 + 0.3 + (o.vide ? 0 : 0.14 * Math.max(0, E) * Math.sin(T * 7 + i * 1.9 + k)));
    pq(L, [0, 0, 0], [p.l(e.o + e.p * 0.62) + 0.2, Math.hypot(e.p, e.h)], texPublicG(g, e.n, e.r, v && !o.vide ? ((1 + t) as 1 | 2) : 0, (i * 5 + k * 3) % 3), { M, r: [-pen, 0, 0], brut: q5(lum * (k ? 0.68 : 0.84) * (0.92 + 0.16 * alea(i * 7 + k))) });
  }));
  if (o.vide) return;
  const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], lf = Math.hypot(...f) || 1, F: V3 = [f[0] / lf, f[1] / lf, f[2] / lf], cosM = Math.cos(Math.min(1.45, Math.atan(Math.tan((cam.fov * PI) / 360) * 2.04) + 0.1));
  for (const g of lesPlaces()) {
    const vx = g.x - cam.pos[0], vy = g.y + 1 - cam.pos[1], vz = g.z - cam.pos[2], d = Math.hypot(vx, vy, vz), av = (vx * F[0] + vy * F[1] + vz * F[2]) / (d || 1);
    if (d < 2.4 || d > 170 || (av < cosM && d > 5) || av < 0) continue;
    const E = en(g.x, g.z, g.g), s = Math.max(0, Math.sin(T * (5 + 3 * g.b) + g.q)), y = g.y + borne(E, 0, 1.2) ** 2 * 0.36 * s, nu = lum * (0.98 - 0.03 * (g.q % 7)), leve = borne((E * 0.95 - 0.12 - g.v) * 5), M0 = tr(null, [g.x, y, g.z], [0.05 * E * Math.sin(T * 2 + g.q), g.ry, 0.04 * Math.sin(T * 1.7 + g.q)], 0.92 + 0.14 * g.a);
    const ha = nuance(g.h, nu), pe = nuance(g.p, nu), Bx = (p: V3, z: V3, c: string, r?: V3, M: M4 = M0) => bx(L, p, z, c, "sans", r, M, undefined, N), Te = up > 0.02 ? tr(M0, [0, 1.12, -0.05], [-0.62 * up, 0, 0]) : tr(M0, [0, 1.12, -0.05]);
    Bx([0, 0.62, 0], [0.7, 0.88, 0.42], ha); Bx([0, 0.24, 0.07], [0.54, 0.54, 0.52], pe, undefined, Te);
    if (d < 80) Bx([0, 0.54, 0.02], [0.58, 0.18, 0.58], nuance(g.c, nu), undefined, Te);
    if (d < 20) { for (const m of [-1, 1]) Bx([m * 0.12, 0.3, 0.335], [0.075, E > 0.9 ? 0.05 : 0.1, 0.02], "#120C0C", undefined, Te); if (E > 0.45 || up > 0.4) Bx([0, 0.11, 0.335], [0.2, 0.06 + 0.09 * Math.max(s * Math.min(1, E), up), 0.02], "#5A1A1E", undefined, Te); }
    if (d < 60 || leve > 0.4) for (const m of [-1, 1]) { const A = tr(M0, [m * 0.43, 0.96, 0.02], [-0.35 - 2.55 * leve + 0.14 * leve * Math.sin(T * 6 + g.q + m), 0, m * (0.05 + 0.16 * leve)]); Bx([0, -0.32, 0], [0.19, 0.72, 0.2], leve > 0.5 ? pe : ha, undefined, A); }
    if (d < 60 && g.f > 0.9 && E < 0.8) { const c = nuance(g.g === "blanc" ? (g.f > 0.95 ? "#F2F2F6" : "#5A4A94") : g.f > 0.95 ? "#C8262E" : "#2A2A32", nu); Bx([0.34, 1.7, 0.1], [0.04, 1.5, 0.04], "#C8CCD4"); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; Bx([0.34 + 0.34 * Math.sin(a), 2.42, 0.1 + 0.34 * Math.cos(a)], [0.62, 0.05, 0.72], i % 2 ? c : nuance(c, 0.86), [0.42, a, 0]); } }
    else if (d < 45 && E > 0.6 && g.f < 0.1) Bx([0, 2.02, 0.1], [1.1, 0.24, 0.05], nuance(g.g === "blanc" ? (g.f < 0.05 ? "#FFFFFF" : "#6A5AA0") : "#C8262E", nu), [0, 0, 0.12 * Math.sin(T * 4 + g.q)]); // écharpe tendue
  }
}
/** Vague qui part du point (x, z) à l'instant `t0`. */
export const vague = (T: number, t0: number, x0: number, z0: number, bas: number, haut: number, apres: number, v = 46) => (x: number, z: number): number => { const u = T - t0 - Math.hypot(x - x0, z - z0) / v; return u < 0 ? bas : u < 0.3 ? bas + ((haut - bas) * u) / 0.3 : apres + (haut - apres) * Math.exp(-(u - 0.3) / 1.6); };
/** Halos des rampes de lumière du toit ; `e` = taille. */
export function rampes(L: ListeO, cam: Vue, on = 1, e = 1): void {
  PIECES.forEach((p, i) => { if (i % 2) return; const q: V3 = [p.x + p.nx * 8.6, 23.7, p.z + p.nz * 8.6]; if (dist3(q, cam.pos) < 9) return; L.p.push({ m: tr(null, q, [0, Math.atan2(cam.pos[0] - q[0], cam.pos[2] - q[2]), 0], [12 * e, 7 * e, 1]), tex: texHalo(), additif: true, alpha: true, opac: q5(0.42 * on), brut: 0.9 }); });
}
/** Pleine lune dans la direction `dir` depuis la caméra : disque de `deg` degrés de rayon, halo. */
export function lune(L: ListeO, cam: Vue, dir: V3, deg: number, on = 1): void {
  const l = Math.hypot(...dir), D = 520, p: V3 = [cam.pos[0] + (dir[0] / l) * D, cam.pos[1] + (dir[1] / l) * D, cam.pos[2] + (dir[2] / l) * D], r = D * Math.tan((deg * PI) / 180), M = tr(null, p, [Math.asin(dir[1] / l), Math.atan2(-dir[0], -dir[2]), 0], 1, "YXZ");
  L.p.push({ m: tr(M, [0, 0, -6], undefined, [r * 6.4, r * 6.4, 1]), tex: texHalo(), additif: true, alpha: true, opac: q5(0.5 * on), brut: 0.7 });
  L.p.push({ m: tr(M, [0, 0, 0], undefined, [r * 2, r * 2, 1]), tex: texLune(), alpha: true, brut: 1.15 });
}
/** Nappe de nuages à `y`, trouée autour de l'axe caméra → stade. */
export function nuages(L: ListeO, cam: Vue, T: number, y: number, vers: V3, ouvert = 0.3): void {
  const d: V3 = [vers[0] - cam.pos[0], vers[1] - cam.pos[1], vers[2] - cam.pos[2]], l = Math.hypot(...d);
  for (let i = 0; i < 130; i++) {
    const p: V3 = [cam.pos[0] + (alea(i * 3) - 0.5) * 420 + T * 1.2, y + 8 * (alea(i * 7) - 0.5), cam.pos[2] - 20 - alea(i * 5) * 420], v: V3 = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]], lv = Math.hypot(...v), cos = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (l * lv);
    if (Math.acos(borne(cos, -1, 1)) < ouvert || lv < 26) continue;
    const s = 38 + 44 * alea(i * 11); L.p.push({ m: tr(null, p, [-Math.atan2(cam.pos[1] - p[1], Math.hypot(v[0], v[2])) * 0.7, Math.atan2(-v[0], -v[2]), 0], [s, s * 0.42, 1], "YXZ"), tex: texNuage(i % 4), alpha: true, opac: q5(0.75), brut: 0.95 });
  }
}

// ------------------------------------------------------------------ Le filet
export type Choc = { t: number; x: number; y: number; force?: number };
/** But : poteaux, barre, filet qui plie (même loi que `commun.but`, tronçons courts). */
export function butG(L: ListeO, u: number, s: 1 | -1, choc?: Choc): void {
  const l = TERRAIN.but, h = TERRAIN.hBut, d = 2.4, zl = s * TERRAIN.p;
  for (const k of [-1, 1]) cy(L, [k * l, h / 2, zl], [0.2, h, 0.2], "#FBFBF8", "lisse", undefined, null, undefined, "poteau");
  tube(L, [-l - 0.1, h, zl], [l + 0.1, h, zl], 0.2, "#FBFBF8", "lisse");
  const v = choc ? u - choc.t : -1, onde = (x: number, y: number) => { const repos = 0.05 * Math.sin(u * 1.3 + x) * Math.sin((PI * y) / h); if (!choc || v < 0) return repos; const r = Math.hypot(x - choc.x, y - choc.y), f = (choc.force ?? 1) * (v < 0.09 ? v / 0.09 : Math.exp(-(v - 0.09) / 0.45) * (0.55 + 0.45 * Math.cos(v * 11))); return repos + 1.05 * f * Math.exp(-(r * r) / 2.6); };
  const fond = (x: number, y: number): V3 => [x, y, zl + s * (d * (1 - 0.35 * (y / h)) + onde(x, y))], n = 14, H = 6, c = "#E8ECF0", e = 0.03;
  for (let i = 0; i <= n; i++) { const x = -l + (i * 2 * l) / n; for (let j = 0; j < H; j++) tube(L, fond(x, (j * h) / H), fond(x, ((j + 1) * h) / H), e, c); tube(L, fond(x, h), [x, h, zl], e, c); }
  for (let j = 0; j <= H; j++) { const y = (j * h) / H; for (let i = 0; i < n; i++) tube(L, fond(-l + (i * 2 * l) / n, y), fond(-l + ((i + 1) * 2 * l) / n, y), e, c); for (const k of [-1, 1]) tube(L, fond(k * l, y), [k * l, y, zl], e, c); }
}
/** Le ballon après le filet : il le pousse, revient, retombe et s'arrête au sol. */
export function ballonFilet(u: number, c: Choc, s: 1 | -1 = 1): { p: V3; rot: V3 } {
  const h = TERRAIN.hBut, v = Math.max(0, u - c.t), f = (c.force ?? 1) * (v < 0.09 ? v / 0.09 : Math.exp(-(v - 0.09) / 0.45) * (0.55 + 0.45 * Math.cos(v * 11)));
  let y = c.y, w = Math.max(0, v - 0.16), H = Math.max(0, c.y - RB); const d = Math.sqrt((2 * H) / 20);
  if (w < d) y = c.y - 10 * w * w; else { y = RB; w -= d; for (let i = 0; i < 6; i++) { H *= 0.16; const q = 2 * Math.sqrt((2 * H) / 20); if (w < q) { y = RB + 10 * w * (q - w); break; } w -= q; } }
  y = Math.max(RB, y);
  const fond = 2.4 * (1 - 0.35 * (y / h)), recul = 0.55 * (1 - Math.exp(-2.2 * Math.max(0, v - 0.16)));
  return { p: [c.x - Math.sign(c.x) * 0.25 * recul, y, s * (TERRAIN.p + fond + 1.02 * Math.max(-0.1, f) - RB - recul)], rot: [v * 3 * Math.exp(-v), 0.4, 0] };
}
export { halo };
