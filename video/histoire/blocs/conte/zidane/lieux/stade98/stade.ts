/**
 * LE GRAND STADE (réutilisable par les autres lieux) : cuvette fermée de trois étages, toit en anneau ouvert sur le ciel, rampes de lumière, public qui se lève en vague,
 * écrans géants, filet et ballon dans le filet, halo doré (tête / pied gauche). Terrain et buts : `commun.ts` (TERRAIN : 52 × 80 u, buts en z = ± 40). PUR.
 *   fixe    : `cuvette(L, { … })` (structure, à garder en mémoire par `memoLieu`)
 *   effets  : `public98(L, T, cam, { gens, energie, lum })`, `rampes(L, cam, on)`, `ecranGeant(L, 1 | -1, tex)`, `confettis(L, T, …)`, `gerbe(…)`
 *   filet   : `ballonFilet(u, choc)` (le ballon pousse le filet puis retombe), à dessiner avec `but(L, u, 40, 1, choc)`
 *   signe   : `haloFront(L, sq, cam, k)` et `haloPied(L, sq, cam, k)` : le SEUL signe « tête / pied gauche » du film.
 */
import type * as THREE from "three";
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { texHalo, texHaloChaud } from "../../../atelier/toile";
import { PI, alea, borne, tr, type M4, type V3 } from "../../../fleurs/poses";
import type { ActeurM } from "../../../atelier/persos";
import type { squelette } from "../../../physique/mouvement";
import { R as RB, TERRAIN } from "../../commun";
import { HABITS, PEAUX, texPublic, type Public } from "./toile";

export type Vue = { pos: V3; look: V3; fov: number };
export type { Public };
const q5 = (x: number) => Math.round(x * 20) / 20;
export const STADE = { hx: 33, hz: 48, r: 14, rangs: 7, marche: 0.55, y0: 1.5, toit: 30 };

// ------------------------------------------------------------------ La cuvette, morceau par morceau
type Piece = { x: number; z: number; nx: number; nz: number; ry: number; l: (off: number) => number };
export const PIECES: Piece[] = (() => {
  const P: Piece[] = [], { hx, hz, r } = STADE, ax = hx - r, az = hz - r;
  const droit = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number, n: number) => { const l = Math.hypot(x1 - x0, z1 - z0) / n; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; P.push({ x: x0 + (x1 - x0) * u, z: z0 + (z1 - z0) * u, nx, nz, ry: Math.atan2(-nx, -nz), l: () => l }); } };
  const arc = (cx: number, cz: number, a0: number) => { for (let i = 0; i < 3; i++) { const a = a0 + ((i + 0.5) * PI) / 6, nx = Math.sin(a), nz = Math.cos(a); P.push({ x: cx + nx * r, z: cz + nz * r, nx, nz, ry: Math.atan2(-nx, -nz), l: (o) => 2 * (r + o) * Math.tan(PI / 12) }); } };
  droit(-ax, hz, ax, hz, 0, 1, 5); arc(ax, az, 0); droit(hx, az, hx, -az, 1, 0, 8); arc(ax, -az, PI / 2); droit(ax, -hz, -ax, -hz, 0, -1, 5); arc(-ax, -az, PI); droit(-hx, -az, -hx, az, -1, 0, 8); arc(-ax, az, (3 * PI) / 2);
  return P;
})();
const sur = (p: Piece, off: number, y: number): M4 => tr(null, [p.x + p.nx * off, y, p.z + p.nz * off], [0, p.ry, 0]);
const ETAGES = [{ o: 8.8, p: 11, y: 7.4, h: 7.8, n: 13, r: 9 }, { o: 21.6, p: 11.5, y: 17, h: 10, n: 14, r: 10 }];

export type SpecCuvette = { /** dalles et marches */ beton?: string; /** bandeau lumineux au pied des tribunes */ bandes?: string[]; lumBande?: number; /** sièges visibles (stade vide) */ sieges?: string; toit?: string; exterieur?: boolean };
/** Structure fixe : marches, murets, dessous des étages, toit en anneau, poutre des lampes, cadres des deux écrans géants. */
export function cuvette(L: ListeO, o: SpecCuvette = {}): void {
  const b = o.beton ?? "#8A92A6", B = o.bandes ?? ["#2448B0", "#F2F0EA", "#D8323A"], t = o.toit ?? "#DDE3EC", N = false as const;
  bx(L, [0, -0.36, 0], [150, 0.3, 180], "#3E444E", "beton", undefined, null, undefined, "sol du stade");
  PIECES.forEach((p, i) => {
    for (let k = 0; k < STADE.rangs; k++) { const h = STADE.y0 + k * STADE.marche; bx(L, [0, h / 2, 0], [p.l(k + 0.5) + 0.04, h, 1], k % 2 ? nuance(b, 0.92) : b, "sans", undefined, sur(p, k + 0.5, 0), undefined, "gradin"); }
    if (o.sieges) for (let k = 0; k < STADE.rangs; k++) { const l = p.l(k + 0.5), n = Math.floor(l / 0.95), y = STADE.y0 + k * STADE.marche, M = sur(p, k + 0.72, 0); for (let j = 0; j < n; j++) { const x = (j + 0.5 - n / 2) * (l / n); bx(L, [x, y + 0.42, -0.05], [0.66, 0.6, 0.12], alea(i * 31 + k * 7 + j) > 0.93 ? nuance(o.sieges, 1.3) : o.sieges, "sans", [-0.12, 0, 0], M, undefined, N); bx(L, [x, y + 0.24, 0.12], [0.62, 0.1, 0.3], nuance(o.sieges, 0.85), "sans", [-0.9, 0, 0], M, undefined, N); } }
    // muret, bandeau lumineux uni (jamais de marque), main courante
    bx(L, [0, 0.95, 0], [p.l(-0.15) + 0.05, 1.9, 0.26], nuance(b, 0.7), "sans", undefined, sur(p, -0.15, 0), undefined, "muret");
    bx(L, [0, 0.62, 0.16], [p.l(-0.32) - 0.03, 0.96, 0.06], B[i % B.length], "lum", undefined, sur(p, -0.15, 0), o.lumBande ?? 0.55, N);
    bx(L, [0, 1.93, 0.02], [p.l(-0.15), 0.08, 0.34], "#E8ECF2", "sans", undefined, sur(p, -0.15, 0), undefined, N);
    ETAGES.forEach((e, k) => {
      const pen = Math.atan2(e.h, e.p), M = sur(p, e.o + e.p / 2, e.y + e.h / 2 - 0.35);
      bx(L, [0, 0, 0], [p.l(e.o + e.p) + 0.1, 0.4, Math.hypot(e.h, e.p) + 0.2], nuance(b, 0.55), "sans", [pen, 0, 0], M, undefined, N);
      const F = sur(p, e.o - 0.2, 0), y0 = k ? 15.1 : 5.2;
      bx(L, [0, (y0 + e.y + 0.5) / 2, 0], [p.l(e.o) + 0.05, e.y + 0.5 - y0, 0.34], nuance(b, k ? 0.6 : 0.66), "sans", undefined, F, undefined, N);
      bx(L, [0, e.y + 0.32, 0.2], [p.l(e.o) + 0.04, 0.2, 0.08], k ? "#CFE0FF" : B[(i + 1) % B.length], "lum", undefined, F, 0.6, N);
      if (k) for (let j = -1; j <= 1; j++) bx(L, [j * p.l(e.o) * 0.3, 16, 0.19], [p.l(e.o) * 0.22, 0.8, 0.05], "#FFDFA0", "lum", undefined, F, 0.5 + 0.5 * alea(i * 3 + j), N);
    });
    // toit : deux couronnes, poutre et rampe de lampes au bord intérieur, haubans
    for (const [a, c, y] of [[5, 20, 30.2], [20, 36.5, 31.6]] as const) bx(L, [0, 0, 0], [p.l(c) + 0.1, 0.5, c - a + 0.3], nuance(t, a > 6 ? 0.94 : 1), "sans", [0.09, 0, 0], sur(p, (a + c) / 2, y), undefined, N);
    bx(L, [0, 0, 0], [p.l(5) + 0.12, 1.3, 0.5], "#9AA4B8", "sans", undefined, sur(p, 5, 29.2), undefined, N);
    for (const s of [-0.3, 0, 0.3]) bx(L, [s * p.l(5), 0, 0], [p.l(5) * 0.2, 0.5, 0.6], "#FFF8E4", "lum", [0.5, 0, 0], sur(p, 4.6, 28.5), 3, N);
    if (i % 2 === 0) { const m = sur(p, 28, 0).elements; cy(L, [m[12], 38, m[14]], [0.5, 14, 0.5], "#C8D0DC", "sans", undefined, null, undefined, N); const q = sur(p, 6, 0).elements; tube(L, [m[12], 44.6, m[14]], [q[12], 30.4, q[14]], 0.12, "#C8D0DC", "sans"); }
  });
  for (const s of [-1, 1] as const) { // cadre des écrans, suspendus au bord du toit
    const M = repereEcranGeant(s); bx(L, [0, 0, -0.3], [23.4, 9.2, 0.5], "#1A2030", "sans", undefined, M, undefined, N); for (const x of [-9, 9]) bx(L, [x, 5.4, -0.3], [0.3, 2.4, 0.3], "#9AA4B8", "sans", undefined, M, undefined, N);
    // bancs de touche
    bx(L, [-29.4, 1.35, s * 9], [1.6, 0.12, 7.4], "#DCE6F4", "sans", [0, 0, -0.12], null, undefined, "abri"); bx(L, [-30.1, 0.68, s * 9], [0.1, 1.3, 7.4], "#8AA8D8", "sans", undefined, null, undefined, "abri"); bx(L, [-29.6, 0.42, s * 9], [0.7, 0.12, 7], "#2448B0", "sans", undefined, null, undefined, "banc");
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { // poteaux de corner
    cy(L, [x * TERRAIN.l, 1.25, z * TERRAIN.p], [0.07, 2.5, 0.07], "#F6F4EE", "lisse", undefined, null, undefined, N);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * (PI / 2) + (x > 0 ? (z > 0 ? PI : -PI / 2) : z > 0 ? PI / 2 : 0); bx(L, [x * TERRAIN.l + 1.6 * Math.sin(a + PI / 18), 0.01, z * TERRAIN.p + 1.6 * Math.cos(a + PI / 18)], [0.3, 0.02, 0.14], "#F4F6F0", "mat", [0, a + PI / 18, 0], null, undefined, N); }
  }
  if (o.exterieur) { // la ville autour, vue d'en haut
    bx(L, [0, -1.4, 0], [700, 0.4, 700], "#141A30", "sans", undefined, null, undefined, N);
    for (let i = 0; i < 230; i++) { const a = alea(i * 3) * 2 * PI, r = 105 + 190 * alea(i * 5), h = 5 + 16 * alea(i * 7) ** 2, x = Math.sin(a) * r, z = Math.cos(a) * r; bx(L, [x, h / 2 - 1, z], [9 + 8 * alea(i), h, 9 + 7 * alea(i * 9)], nuance("#2A3356", 0.7 + 0.6 * alea(i * 11)), "sans", [0, alea(i * 13), 0], null, undefined, N); for (let k = 0; k < 3; k++) bx(L, [x + (alea(i * 7 + k) - 0.5) * 6, h - 0.9, z + (alea(i * 9 + k) - 0.5) * 6], [0.9, 0.3, 0.9], "#FFD890", "lum", undefined, null, 1.1, N); }
    for (let i = 0; i < 150; i++) { const a = (i / 150) * 2 * PI, r = 92 + 8 * Math.sin(i * 1.7); sp(L, [Math.sin(a) * r, 1, Math.cos(a) * r * 1.08], [0.7, 0.7, 0.7], "#FFC870", "lum", undefined, null, 1.6); }
  }
}
export const repereEcranGeant = (s: 1 | -1): M4 => tr(null, [0, 23.2, s * (STADE.hz + 6.4)], [0.16 * s * (s > 0 ? 1 : 1), s > 0 ? PI : 0, 0]);
/** Image d'un écran géant (tableau de score : `texScore`). `s` = +1 derrière le but visé, −1 en face. */
export function ecranGeant(L: ListeO, s: 1 | -1, tex: THREE.Texture, lum = 1.05): void { pq(L, [0, 0, 0.02], [22.4, 8.4], tex, { M: repereEcranGeant(s), brut: q5(lum) }); }

// ------------------------------------------------------------------ Le public
type Gens = { x: number; y: number; z: number; ry: number; q: number; h: string; p: string; c: string; a: number; b: number; f: number; v: number };
const listes = new Map<string, Gens[]>();
/** Un spectateur par place (≈ 2 000) ; `zone(x, z)` = quel public à cet endroit. */
function placesDe(cle: string, zone: (x: number, z: number) => Public): Gens[] {
  let G = listes.get(cle);
  if (G) return G;
  G = [];
  PIECES.forEach((p, i) => { for (let k = 0; k < STADE.rangs; k++) {
    const l = p.l(k + 0.5), n = Math.floor(l / 1.02), c = Math.cos(p.ry), s = Math.sin(p.ry);
    for (let j = 0; j < n; j++) {
      const q = i * 977 + k * 97 + j * 13, a = alea(q), b = alea(q * 3); if (a < 0.03) continue;
      const u = (j + 0.5 - n / 2) * (l / n) + (b - 0.5) * 0.2, o = k + 0.62, x = p.x + p.nx * o + c * u, z = p.z + p.nz * o - s * u, H = HABITS[zone(x, z)];
      G!.push({ x, y: STADE.y0 + k * STADE.marche, z, ry: p.ry + (alea(q * 7) - 0.5) * 0.5, q, h: H[Math.floor(alea(q * 5) * 0.999 * H.length)], p: PEAUX[Math.floor(alea(q * 11) * 0.999 * PEAUX.length)], c: alea(q * 17) > 0.82 ? "#8A5E34" : "#1E1614", a, b, f: alea(q * 23), v: alea(q * 19) });
    }
  } });
  listes.set(cle, G);
  return G;
}
export type SpecPublic = { gens: Public; /** ferveur 0..1,2, éventuellement selon la place (vague) */ energie: number | ((x: number, z: number) => number); /** lumière 0..1,1 */ lum?: number; /** public visiteur : jaune et vert dans un virage */ visiteurs?: boolean };
const VISITE = (x: number, z: number) => x > 6 && z < -30;
export function public98(L: ListeO, T: number, cam: Vue, o: SpecPublic): void {
  const en = typeof o.energie === "function" ? o.energie : () => o.energie as number, lum = o.lum ?? 0.9, zone = (x: number, z: number): Public => (o.visiteurs && VISITE(x, z) ? "bresil" : o.gens);
  // étages hauts : panneaux inclinés, trois temps d'animation
  PIECES.forEach((p, i) => ETAGES.forEach((e, k) => {
    const pen = Math.atan2(e.p, e.h), xm = p.x + p.nx * (e.o + e.p / 2), zm = p.z + p.nz * (e.o + e.p / 2), E = en(xm, zm), v = E > 0.14 + 0.62 * alea(i * 3 + k * 11), t = Math.floor(T * 3.4 + alea(i + k * 7) * 5) % 2;
    const M = sur(p, e.o + e.p / 2, e.y + e.h / 2 + 0.12 + 0.16 * Math.max(0, E) * Math.sin(T * 7 + i * 1.9 + k));
    pq(L, [0, 0, 0], [p.l(e.o + e.p * 0.62) + 0.2, Math.hypot(e.p, e.h)], texPublic(zone(xm, zm), e.n, e.r, v && o.gens !== "vide" ? ((1 + t) as 1 | 2) : 0, (i * 5 + k * 3) % 3), { M, r: [-pen, 0, 0], brut: q5(lum * (k ? 0.66 : 0.8) * (0.9 + 0.2 * alea(i * 7 + k))) });
  }));
  if (o.gens === "vide") return;
  // premiers rangs : des gens en blocs, seulement ceux que l'on voit
  const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], lf = Math.hypot(...f) || 1, F: V3 = [f[0] / lf, f[1] / lf, f[2] / lf], cosM = Math.cos(Math.min(1.45, Math.atan(Math.tan((cam.fov * PI) / 360) * 2.04) + 0.1));
  for (const g of placesDe(`${o.gens}|${!!o.visiteurs}`, zone)) {
    const vx = g.x - cam.pos[0], vy = g.y + 1 - cam.pos[1], vz = g.z - cam.pos[2], d = Math.hypot(vx, vy, vz), av = (vx * F[0] + vy * F[1] + vz * F[2]) / (d || 1);
    if (d < 2.4 || (av < cosM && d > 5) || av < 0) continue;
    const E = en(g.x, g.z), s = Math.max(0, Math.sin(T * (5 + 3 * g.b) + g.q)), y = g.y + borne(E, 0, 1.2) ** 2 * 0.36 * s, nu = Math.round(lum * (0.98 - 0.03 * (g.q % 7)) * (1 + 0.45 * borne((d - 12) / 22)) * 20) / 20, leve = borne((E * 0.95 - 0.12 - g.v) * 5), N = tr(null, [g.x, y, g.z], [0.05 * E * Math.sin(T * 2 + g.q), g.ry, 0.04 * Math.sin(T * 1.7 + g.q)], 0.92 + 0.14 * g.a);
    const ha = nuance(g.h, nu), pe = nuance(g.p, nu), Bx = (p: V3, z: V3, c: string, r?: V3, M: M4 = N) => bx(L, p, z, c, "sans", r, M, undefined, false);
    Bx([0, 0.62, 0], [0.7, 0.88, 0.42], ha); Bx([0, 1.36, 0.02], [0.54, 0.54, 0.52], pe);
    if (d < 75) Bx([0, 1.66, -0.03], [0.58, 0.18, 0.58], nuance(g.c, nu));
    if (d < 20) { for (const m of [-1, 1]) Bx([m * 0.12, 1.42, 0.285], [0.075, E > 0.9 ? 0.05 : 0.1, 0.02], "#120C0C"); if (E > 0.45) Bx([0, 1.23, 0.285], [0.2, 0.06 + 0.09 * s * Math.min(1, E), 0.02], "#5A1A1E"); if (d < 14 && g.f > 0.55) for (const m of [-1, 1]) { Bx([m * 0.19, 1.27, 0.286], [0.09, 0.05, 0.012], m > 0 ? "#D8323A" : "#2448B0"); } }
    if (d < 60 || leve > 0.4) for (const m of [-1, 1]) { const A = tr(N, [m * 0.43, 0.96, 0.02], [-0.35 - 2.55 * leve + 0.14 * leve * Math.sin(T * 6 + g.q + m), 0, m * (0.05 + 0.16 * leve)]); Bx([0, -0.32, 0], [0.19, 0.72, 0.2], leve > 0.5 ? pe : ha, undefined, A); }
    if (d < 45 && g.f < 0.07) { // petit drapeau d'une seule couleur, tenu à la main
      const w = Math.sin(T * 5 + g.q), D = tr(N, [0.5, 1.75, 0.1], [0.1, 0, -0.18 + 0.22 * w]), col = nuance(g.f < 0.023 ? "#2448B0" : g.f < 0.047 ? "#F6F4EE" : "#D8323A", nu);
      Bx([0, 0, 0], [0.05, 1.5, 0.05], nuance("#C8A878", nu), undefined, D); Bx([0.36, 0.5, 0], [0.7, 0.48, 0.03], col, [0, 0.25 * w, 0], D);
    } else if (d < 45 && E > 0.6 && g.f > 0.93) Bx([0, 2.02, 0.1], [1.1, 0.24, 0.05], nuance(g.f > 0.965 ? "#2448B0" : "#D8323A", nu), [0, 0, 0.12 * Math.sin(T * 4 + g.q)]); // écharpe tendue
  }
}
/** Vague qui part du point (x, z) à l'instant `t0` : ferveur `bas` avant, `haut` au passage, puis `apres`. */
export const vague = (T: number, t0: number, x0: number, z0: number, bas: number, haut: number, apres: number, v = 46) => (x: number, z: number): number => { const u = T - t0 - Math.hypot(x - x0, z - z0) / v; return u < 0 ? bas : u < 0.3 ? bas + ((haut - bas) * u) / 0.3 : apres + (haut - apres) * Math.exp(-(u - 0.3) / 1.6); };
/** Halos des rampes de lumière du toit, tournés vers la caméra ; `on` 0..1. */
export function rampes(L: ListeO, cam: Vue, on = 1, e = 1): void {
  if (on < 0.04) return;
  PIECES.forEach((p, i) => { if (i % 2) return; const q: V3 = [p.x + p.nx * 4.3, 28.4, p.z + p.nz * 4.3]; if (Math.hypot(q[0] - cam.pos[0], q[1] - cam.pos[1], q[2] - cam.pos[2]) < 6) return; L.p.push({ m: tr(null, q, [0, Math.atan2(cam.pos[0] - q[0], cam.pos[2] - q[2]), 0], [11 * e, 7.5 * e, 1]), tex: texHalo(), additif: true, alpha: true, opac: q5(0.42 * on), brut: 0.9 }); });
}
/** Confettis qui tombent (et tapissent le sol) dans une zone, à partir de `t0`. */
export function confettis(L: ListeO, T: number, t0: number, c: V3, s: V3, n = 140, coul = ["#2448B0", "#F6F4EE", "#D8323A", "#F2C040"], v = 1.7): void {
  if (T < t0) return;
  for (let i = 0; i < n; i++) { const vv = v * (0.6 + 0.6 * alea(i)), tb = alea(i * 3) * (s[1] / vv) * 0.9, u = (T - t0 + (tb % 1.1)) * vv - alea(i * 3) * s[1] * 0.35, y = c[1] + s[1] / 2 - (((u % s[1]) + s[1]) % s[1]); if (u < 0) continue; bx(L, [c[0] + (alea(i * 5) - 0.5) * s[0] + 0.4 * Math.sin(T * 2.2 + i), y, c[2] + (alea(i * 7) - 0.5) * s[2]], [0.16, 0.11, 0.012], coul[i % coul.length], "sans", [T * 3.3 + i, T * 2.1 + i * 2, i], null, undefined, false); }
}
/** Gerbe de gouttes au point `p`, dans la direction `n` (contact du front, filet mouillé). `u` = temps depuis l'impact. */
export function gerbe(L: ListeO, u: number, p: V3, n: V3, force = 1, g = 0, nb = 40, e0 = 1): void {
  if (u < 0 || u > 1.1) return;
  for (let i = 0; i < nb; i++) { const a = alea(g + i * 3) * 2 * PI, b = alea(g + i * 7), v = (1.2 + 4 * b) * force, o = 0.35 + 0.9 * alea(g + i * 5), e = (0.018 + 0.034 * alea(g + i * 11)) * e0 * (1 - 0.5 * u), y = p[1] + (0.35 + n[1] + Math.sin(a) * o * 0.8) * v * u - 5.5 * u * u; if (y > 0.03) sp(L, [p[0] + (n[0] + Math.cos(a) * o * 0.8) * v * u, y, p[2] + (n[2] + Math.sin(a * 1.7) * o * 0.8) * v * u], [e, e * 1.35, e], "#EAF4FF", "lum", undefined, null, i % 3 ? 0.7 : 1.1); }
}

// ------------------------------------------------------------------ Le filet
export type Choc = { t: number; x: number; y: number; force?: number };
/** Où est le ballon après avoir touché le filet du but z = +40 : il le pousse, revient un peu, retombe et s'arrête au sol. Même loi que `but()`. */
export function ballonFilet(u: number, c: Choc, s: 1 | -1 = 1): { p: V3; rot: V3 } {
  const h = TERRAIN.hBut, v = Math.max(0, u - c.t), f = (c.force ?? 1) * (v < 0.09 ? v / 0.09 : Math.exp(-(v - 0.09) / 0.45) * (0.55 + 0.45 * Math.cos(v * 11)));
  let y = c.y, w = Math.max(0, v - 0.16), H = Math.max(0, c.y - RB); const d = Math.sqrt((2 * H) / 20); // chute freinée par le filet, puis petits rebonds
  if (w < d) y = c.y - 10 * w * w; else { y = RB; w -= d; for (let i = 0; i < 6; i++) { H *= 0.16; const q = 2 * Math.sqrt((2 * H) / 20); if (w < q) { y = RB + 10 * w * (q - w); break; } w -= q; } }
  y = Math.max(RB, y);
  const fond = 2.4 * (1 - 0.35 * (y / h)), recul = 0.55 * (1 - Math.exp(-2.2 * Math.max(0, v - 0.16)));
  return { p: [c.x + 0.25 * recul, y, s * (TERRAIN.p + fond + 1.02 * Math.max(-0.1, f) - RB - recul)], rot: [v * 3 * Math.exp(-v), 0.4, 0] };
}

// ------------------------------------------------------------------ Le signe : halo doré très fin
type Sq = ReturnType<typeof squelette>;
function anneau(L: ListeO, M: M4, a: number, b: number, k: number, plan: "face" | "sol", ep = 0.017): void {
  const n = 30, P = (i: number): V3 => { const t = (i / n) * 2 * PI; return plan === "face" ? [a * Math.sin(t), b * Math.cos(t), 0] : [a * Math.sin(t), 0, b * Math.cos(t)]; };
  const E = M.elements, w = (p: V3): V3 => [E[0] * p[0] + E[4] * p[1] + E[8] * p[2] + E[12], E[1] * p[0] + E[5] * p[1] + E[9] * p[2] + E[13], E[2] * p[0] + E[6] * p[1] + E[10] * p[2] + E[14]];
  for (let i = 0; i < n; i++) tube(L, w(P(i)), w(P(i + 1)), ep, "#FFC23A", "lum", 0.9 + 1.7 * k);
}
/** Halo du FRONT : ovale d'or très fin posé sur le haut du visage, au-dessus des sourcils. `k` 0..1. */
export function haloFront(L: ListeO, sq: ActeurM["sq"], k: number): void {
  if (k < 0.03) return;
  const M = tr((sq as Sq).tete, [0, 0.75, 0.425]);
  anneau(L, M, 0.34, 0.11, k, "face", 0.013); L.p.push({ m: tr(M, [0, 0.01, 0.012], undefined, [1.25, 0.62, 1]), tex: texHaloChaud(), additif: true, alpha: true, opac: q5(0.34 * k), brut: 0.8 });
}
/** Halo du PIED GAUCHE : même anneau, autour de la chaussure, et sa lueur. */
export function haloPied(L: ListeO, sq: ActeurM["sq"], cam: Vue, k: number): void {
  if (k < 0.03) return;
  const M = tr((sq as Sq).piedG, [0, -0.05, 0.07]), e = M.elements, p: V3 = [e[12], e[13], e[14]];
  anneau(L, M, 0.4, 0.54, k, "sol", 0.016); L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [2.1, 1.2, 1]), tex: texHaloChaud(), additif: true, alpha: true, opac: q5(0.4 * k), brut: 0.8 });
}
/** Coupe en tronçons (≤ `max` u) et épaissit (≥ `ep`, sommet inchangé) les boîtes trop longues et trop fines : lignes, bandes de tonte (elles noircissent des pixels quand elles traversent le plan de la caméra). */
export function tronconne(L: ListeO, max = 6, ep = 0.05): ListeO {
  const b: ListeO["b"] = [];
  for (const q of L.b) {
    const e = q.m.elements, t = [0, 4, 8].map((i) => Math.hypot(e[i], e[i + 1], e[i + 2])), lo = Math.max(...t), fin = Math.min(...t), a = t.indexOf(lo) * 4, f = t.indexOf(fin) * 4;
    if (fin >= ep || lo / fin < 100) { b.push(q); continue; }
    const n = Math.max(1, Math.ceil(lo / max)), k = ep / fin, bas = f === 4 ? (ep - fin) / 2 : 0;
    for (let i = 0; i < n; i++) { const m = q.m.clone(), g = m.elements, u = (i + 0.5) / n - 0.5; for (let j = 0; j < 3; j++) { g[12 + j] = e[12 + j] + e[a + j] * u - (e[f + j] / fin) * bas; g[a + j] = (e[a + j] / n) * (1 + 0.004 / (lo / n)); g[f + j] = e[f + j] * k; } b.push({ ...q, m }); }
  }
  L.b = b; return L;
}
