/** Lieu « banc » — quatre-vingt mille maillots blancs, tous le numéro 5 : premiers rangs en blocs (numéro dans le dos), étages hauts en panneaux, tifo en cartons. PUR. */
import { nuance } from "../../../atelier/decors";
import { PIECES, STADE } from "../stade98/stade";
import { texNumero } from "../../toile";
import { PI, alea, borne, bx, k01, lisse, pq, tr, type ListeO, type M4, type V3, type Vue } from "./outils";
import { BLANCS, PEAUX, texTribune } from "./toile";

type P = (typeof PIECES)[number];
const q5 = (x: number) => Math.round(x * 20) / 20;
const sur = (p: P, off: number, y: number): M4 => tr(null, [p.x + p.nx * off, y, p.z + p.nz * off], [0, p.ry, 0]);
const ETAGES = [{ o: 8.8, p: 11, y: 7.4, h: 7.8, n: 13, r: 9 }, { o: 21.6, p: 11.5, y: 17, h: 10, n: 14, r: 10 }];
type Gens = { x: number; y: number; z: number; ry: number; q: number; h: string; p: string; c: string; a: number; b: number; f: number; v: number };
let places: Gens[] | null = null;
function gens(): Gens[] {
  if (places) return places;
  const G: Gens[] = [];
  PIECES.forEach((p, i) => { for (let k = 0; k < STADE.rangs; k++) {
    const l = p.l(k + 0.5), n = Math.floor(l / 1.02), c = Math.cos(p.ry), s = Math.sin(p.ry);
    for (let j = 0; j < n; j++) {
      const q = i * 977 + k * 97 + j * 13, b = alea(q * 3), u = (j + 0.5 - n / 2) * (l / n) + (b - 0.5) * 0.2, o = k + 0.62;
      G.push({ x: p.x + p.nx * o + c * u, y: STADE.y0 + k * STADE.marche, z: p.z + p.nz * o - s * u, ry: p.ry + (alea(q * 7) - 0.5) * 0.4, q, h: BLANCS[Math.floor(alea(q * 5) * 0.999 * BLANCS.length)], p: PEAUX[Math.floor(alea(q * 11) * 0.999 * PEAUX.length)], c: alea(q * 17) > 0.82 ? "#8A5E34" : "#1E1614", a: alea(q), b, f: alea(q * 23), v: alea(q * 19) });
    }
  } });
  return (places = G);
}
/** `energie(x, z)` : ferveur 0..1,2 à chaque place ; `lum` 0..1,1. `coeur` : place(x, z, y) → couleur du carton levé, ou rien. */
export function publicBlanc(L: ListeO, T: number, cam: Vue, en: (x: number, z: number) => number, lum = 0.95, sauf?: (x: number, z: number) => boolean): void {
  PIECES.forEach((p, i) => ETAGES.forEach((e, k) => {
    const pen = Math.atan2(e.p, e.h), xm = p.x + p.nx * (e.o + e.p / 2), zm = p.z + p.nz * (e.o + e.p / 2), E = en(xm, zm), v = E > 0.14 + 0.62 * alea(i * 3 + k * 11), t = Math.floor(T * 3.4 + alea(i + k * 7) * 5) % 2;
    const M = sur(p, e.o + e.p / 2, e.y + e.h / 2 + 0.12 + 0.16 * Math.max(0, E) * Math.sin(T * 7 + i * 1.9 + k));
    pq(L, [0, 0, 0], [p.l(e.o + e.p * 0.62) + 0.2, Math.hypot(e.p, e.h)], texTribune(e.n, e.r, v ? ((1 + t) as 1 | 2) : 0, (i * 5 + k * 3) % 3), { M, r: [-pen, 0, 0], brut: q5(lum * (k ? 0.66 : 0.78) * (0.92 + 0.16 * alea(i * 7 + k))) });
  }));
  const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], lf = Math.hypot(...f) || 1, N0: V3 = [f[0] / lf, f[1] / lf, f[2] / lf], cosM = Math.cos(Math.min(1.45, Math.atan(Math.tan((cam.fov * PI) / 360) * 2.04) + 0.1));
  for (const g of gens()) {
    const vx = g.x - cam.pos[0], vy = g.y + 1 - cam.pos[1], vz = g.z - cam.pos[2], d = Math.hypot(vx, vy, vz), av = (vx * N0[0] + vy * N0[1] + vz * N0[2]) / (d || 1);
    if (d < 2.2 || (av < cosM && d > 5) || av < 0 || sauf?.(g.x, g.z)) continue;
    const dos = Math.sin(g.ry) * vx + Math.cos(g.ry) * vz > 0; // on le voit de dos
    const E = en(g.x, g.z), s = Math.max(0, Math.sin(T * (5 + 3 * g.b) + g.q)), y = g.y + borne(E, 0, 1.2) ** 2 * 0.36 * s, nu = lum * (0.98 - 0.02 * (g.q % 5)), leve = borne((E * 0.95 - 0.12 - g.v) * 5), N = tr(null, [g.x, y, g.z], [0.05 * E * Math.sin(T * 2 + g.q), g.ry, 0.04 * Math.sin(T * 1.7 + g.q)], 0.92 + 0.14 * g.a);
    const ha = nuance(g.h, nu), pe = nuance(g.p, nu), Bx = (p: V3, z: V3, c: string, r?: V3, M: M4 = N) => bx(L, p, z, c, "sans", r, M, undefined, false);
    Bx([0, 0.62, 0], [0.74, 0.92, 0.42], ha); Bx([0, 1.36, 0.02], [0.54, 0.54, 0.52], pe);
    if (d < 75) Bx([0, dos ? 1.58 : 1.66, -0.03], [0.58, dos ? 0.34 : 0.18, 0.58], nuance(g.c, nu));
    if (d < 34) pq(L, [0, 0.7, dos ? -0.222 : 0.222], [dos ? 0.62 : 0.4, dos ? 0.62 : 0.4], texNumero(5, "#26304E", "rgba(255,255,255,0.2)"), { r: dos ? [0, PI, 0] : undefined, M: N, alpha: true });
    if (d < 20 && !dos) { for (const m of [-1, 1]) Bx([m * 0.12, 1.42, 0.285], [0.075, E > 0.9 ? 0.05 : 0.1, 0.02], "#120C0C"); if (E > 0.45) Bx([0, 1.23, 0.285], [0.2, 0.06 + 0.09 * s * Math.min(1, E), 0.02], "#5A1A1E"); }
    if (d < 60 || leve > 0.4) for (const m of [-1, 1]) { const A = tr(N, [m * 0.45, 0.96, 0.02], [-0.35 - 2.55 * leve + 0.14 * leve * Math.sin(T * 6 + g.q + m), 0, m * (0.05 + 0.16 * leve)]); Bx([0, -0.32, 0], [0.19, 0.72, 0.2], leve > 0.5 ? pe : ha, undefined, A); }
    if (d < 45 && E > 0.6 && g.f > 0.93) Bx([0, 2.02, 0.1], [1.1, 0.24, 0.05], nuance("#E8C050", nu), [0, 0, 0.12 * Math.sin(T * 4 + g.q)]);
  }
}
// ------------------------------------------------------------------ Le tifo : un cœur d'or, un 5 dedans, en cartons qui se retournent
const CINQ = ["11111", "10000", "11110", "00001", "00001", "10001", "01110"];
const NX = 27, NY = 21, PAS = 0.565;
function couleur(i: number, j: number): string {
  const x = (i - (NX - 1) / 2) / ((NX - 1) / 2), y = (j - (NY - 1) / 2) / ((NY - 1) / 2), X = x * 1.32, Y = y * 1.24 + 0.12, h = (X * X + Y * Y - 1) ** 3 - X * X * Y * Y * Y;
  const u = Math.floor((i - 9.5) / 1.6), v = Math.floor((NY - 1 - j - 5) / 1.6);
  if (h < 0) return u >= 0 && u < 5 && v >= 0 && v < 7 && CINQ[v][u] === "1" ? "#26304E" : (i + j) % 7 === 0 ? "#F6C84A" : "#EDB430";
  return (i * 3 + j) % 5 ? "#F8F8F4" : "#E6EAF2";
}
/** Toile de cartons tendue devant la tribune z = +48 : elle se déroule du bas vers le haut à partir de `t0`, puis ondule. */
export function tifo(L: ListeO, T: number, t0: number, lum = 1): void {
  const M = tr(null, [0, 6.4, STADE.hz + 6.9], [0, PI, 0]);
  for (let j = 0; j < NY; j++) {
    const k = lisse((T - t0 - j * 0.028) / 0.34); if (k <= 0.01) continue;
    for (let i = 0; i < NX; i++) {
      const x = ((i - (NX - 1) / 2) * PAS), o = 0.34 * Math.sin(T * 2.6 + i * 0.42 + j * 0.24) + 0.16 * Math.sin(T * 4.1 + i * 0.8);
      bx(L, [x, j * PAS * mix(k) + 0.4, 0.2 + o * k], [PAS * 0.965, PAS * 0.965, 0.05], nuance(couleur(i, j), lum * (0.9 + 0.12 * Math.sin(T * 2.6 + i * 0.42 + 1.2))), "sans", [(1 - k) * 2.6, 0.2 * Math.cos(T * 2.6 + i * 0.42), 0], M, undefined, false);
    }
  }
}
const mix = (k: number) => 0.4 + 0.6 * k;
export const montee = (T: number, t0: number) => k01(T, t0, t0 + 0.9);
