/**
 * Lieu « bordeaux » — LE STADE de Bordeaux : un seul étage, voiles de béton en arcs sans aucun poteau, quatre pylônes, tableau d'affichage à la main tenu par son
 * bonhomme, et la ville autour (pierre blonde, tuiles, flèche, fleuve et pont à arches). Terrain et buts : `commun.ts`. PUR.
 */
import type * as THREE from "three";
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { texHalo } from "../../../atelier/toile";
import { PI, alea, borne, tr, type M4, type V3 } from "../../../fleurs/poses";
import { TERRAIN, pelouse } from "../../commun";
import { tronconne } from "../stade98/stade";
import { HABITS, PEAUX, texChiffre, texDrap, texGradin, texNoms, type Public } from "./toile";

export type Vue = { pos: V3; look: V3; fov: number };
const N = false as const;
const q5 = (x: number) => Math.round(x * 20) / 20;
export const S = { hx: 31, hz: 46, r: 17, rangs: 6, marche: 0.55, y0: 1.2 };

// ------------------------------------------------------------------ Les travées
type Piece = { x: number; z: number; nx: number; nz: number; ry: number; l: (off: number) => number };
const PIECES: Piece[] = (() => {
  const P: Piece[] = [], { hx, hz, r } = S, ax = hx - r, az = hz - r;
  const droit = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number, n: number) => { const l = Math.hypot(x1 - x0, z1 - z0) / n; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; P.push({ x: x0 + (x1 - x0) * u, z: z0 + (z1 - z0) * u, nx, nz, ry: Math.atan2(-nx, -nz), l: () => l }); } };
  const arc = (cx: number, cz: number, a0: number) => { for (let i = 0; i < 3; i++) { const a = a0 + ((i + 0.5) * PI) / 6, nx = Math.sin(a), nz = Math.cos(a); P.push({ x: cx + nx * r, z: cz + nz * r, nx, nz, ry: Math.atan2(-nx, -nz), l: (o) => 2 * (r + o) * Math.tan(PI / 12) }); } };
  droit(-ax, hz, ax, hz, 0, 1, 3); arc(ax, az, 0); droit(hx, az, hx, -az, 1, 0, 7); arc(ax, -az, PI / 2); droit(ax, -hz, -ax, -hz, 0, -1, 3); arc(-ax, -az, PI); droit(-hx, -az, -hx, az, -1, 0, 7); arc(-ax, az, (3 * PI) / 2);
  return P;
})();
const sur = (p: Piece, off: number, y: number): M4 => tr(null, [p.x + p.nx * off, y, p.z + p.nz * off], [0, p.ry, 0]);
const HAUT = { o: 6.2, p: 9, y: 4.75, h: 6.4 };
/** Place d'un spectateur sur un côté droit : `s` = +1 (x = +31) ou −1, rang 0..5, z. */
export const place = (s: 1 | -1, rang: number, z: number): V3 => [s * (S.hx + rang + 0.62), S.y0 + rang * S.marche, z];
export const PYLONES: V3[] = [[43, 33, 59], [-43, 33, 59], [43, 33, -59], [-43, 33, -59]];
/** Banc de touche (Bleus 1994) : assise, le long de z, les gens regardent vers +x. */
export const BANC = { x: -28.7, h: 0.5, z0: 2.6, z1: 10.4 };

function structure(L: ListeO, nuit: boolean, bandes: string[]): void {
  const b = nuit ? "#A8A498" : "#D8D0BC";
  bx(L, [0, -0.36, 0], [104, 0.3, 136], "#8A7E6A", "beton", undefined, null, undefined, "sol du stade");
  PIECES.forEach((p, i) => {
    for (let k = 0; k < S.rangs; k++) { const h = S.y0 + k * S.marche; bx(L, [0, h / 2, 0], [p.l(k + 0.5) + 0.04, h, 1], k % 2 ? nuance(b, 0.9) : b, "sans", undefined, sur(p, k + 0.5, 0), undefined, "gradin"); }
    bx(L, [0, 0.72, 0], [p.l(-0.15) + 0.05, 1.44, 0.24], bandes[i % bandes.length], "beton", undefined, sur(p, -0.15, 0), undefined, "muret");
    bx(L, [0, 1.47, 0.02], [p.l(-0.15), 0.08, 0.32], "#F2EEE2", "sans", undefined, sur(p, -0.15, 0), undefined, N);
    const pen = Math.atan2(HAUT.h, HAUT.p);
    bx(L, [0, 0, 0], [p.l(HAUT.o + HAUT.p) + 0.1, 0.4, Math.hypot(HAUT.h, HAUT.p) + 0.3], nuance(b, 0.6), "sans", [pen, 0, 0], sur(p, HAUT.o + HAUT.p / 2, HAUT.y + HAUT.h / 2 - 0.35), undefined, N);
    bx(L, [0, 4.4, 0], [p.l(HAUT.o) + 0.05, 1.3, 0.2], nuance(b, 0.95), "sans", undefined, sur(p, HAUT.o - 0.1, 0), undefined, N);
    // mur du fond : pierre blonde, grandes baies en arc
    bx(L, [0, 6.6, 0], [p.l(15.6) + 0.1, 13.2, 0.5], nuance("#DCC89E", nuit ? 0.72 : 1), "pierre", undefined, sur(p, 15.6, 0), undefined, N);
    for (const s of [-0.26, 0.26]) { bx(L, [s * p.l(15.9), 4.4, -0.3], [p.l(15.9) * 0.3, 6.4, 0.12], nuit ? "#FFC878" : "#5E5648", nuit ? "lum" : "sans", undefined, sur(p, 15.6, 0), nuit ? 0.5 : undefined, N); }
    // le voile : une coque par travée, en arc, portée par l'arrière seulement
    const n = 6, le = p.l(11), lg = 11.4;
    for (let j = 0; j < n; j++) { const u = (j + 0.5) / n - 0.5, y = 1.75 * (1 - 4 * u * u), t = (-14 * u) / le; bx(L, [u * p.l(10.8), y, 0], [p.l(16) / n + 0.24, 0.3, lg], nuance(nuit ? "#C8C4B4" : "#F0EADA", 0.94 + 0.03 * (j % 2)), "sans", [-0.24, 0, Math.atan(t)], sur(p, 10.8, 14.35), undefined, N); }
    bx(L, [p.l(16.4) / 2, 7.2, 0], [0.55, 14.4, 1.3], nuance(b, 0.92), "sans", undefined, sur(p, 16.2, 0), undefined, N);
  });
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    cy(L, [x * TERRAIN.l, 1.25, z * TERRAIN.p], [0.08, 2.5, 0.08], "#F6F4EE", "lisse", undefined, null, undefined, N); bx(L, [x * TERRAIN.l + 0.28, 2.3, z * TERRAIN.p], [0.5, 0.36, 0.05], "#E8B83A", "tissu", undefined, null, undefined, N);
  }
  for (const [x, y, z] of PYLONES) {
    cy(L, [x, y / 2 - 1, z], [1.1, y, 1.1], "#B8BCC4", "sans", undefined, null, undefined, N);
    const M = tr(null, [x, y, z], [0, Math.atan2(-x, -z), 0]); bx(L, [0, 0, 0], [8.4, 5.8, 0.5], "#4A505C", "sans", [0.22, 0, 0], M, undefined, N);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) cy(L, [-3.2 + i * 1.6, 2.0 - j * 1.32, 0.32 - (2.0 - j * 1.32) * -0.22], [1.16, 0.22, 1.16], "#D8DCE4", "sans", [PI / 2 + 0.22, 0, 0], M, undefined, N);
  }
  // le banc : assise longue, dossier bas ; sacs, bouteilles, serviettes, trousse, ballons de réserve
  const zc = (BANC.z0 + BANC.z1) / 2, l = BANC.z1 - BANC.z0;
  bx(L, [BANC.x - 0.05, BANC.h - 0.06, zc], [0.86, 0.12, l], "#2E5AA8", "lisse", undefined, null, undefined, "banc"); bx(L, [BANC.x - 0.62, 0.95, zc], [0.1, 0.9, l], "#D8E2EC", "lisse", [0, 0, 0.08], null, undefined, "dossier");
  for (const k of [0.4, l / 2, l - 0.4]) bx(L, [BANC.x - 0.1, 0.2, BANC.z0 + k], [0.5, 0.4, 0.14], "#4A505C", "metal", undefined, null, undefined, "pied de banc");
  for (let i = 0; i < 5; i++) { cy(L, [BANC.x + 0.62 + 0.1 * (i % 2), 0.2, BANC.z0 + 0.35 + i * 0.19], [0.13, 0.4, 0.13], ["#7AC0E8", "#F2F4F6"][i % 2], "verre", undefined, null, undefined, N); cy(L, [BANC.x + 0.62 + 0.1 * (i % 2), 0.43, BANC.z0 + 0.35 + i * 0.19], [0.07, 0.08, 0.07], "#D8323A", "lisse", undefined, null, undefined, N); }
}

/** La ville : îlots de pierre blonde aux toits de tuiles, flèche gothique, fleuve, pont à arches. */
function ville(L: ListeO, nuit: boolean): void {
  const v = nuit ? 0.36 : 1, pierre = ["#E4D2A8", "#D8C294", "#ECDCB8", "#D0BA90", "#E0CCA0"], tuile = ["#B8623E", "#A8563A", "#C8724A", "#9E5038"];
  const fleuve = (z: number) => 118 + 16 * Math.sin(z / 55);
  bx(L, [0, -0.85, 0], [420, 0.5, 460], nuance("#B8AC8E", nuit ? 0.24 : 1), "sans", undefined, null, undefined, N);
  for (let i = -11; i <= 11; i++) { const z = i * 20; bx(L, [fleuve(z), -0.52, z], [34, 0.3, 22], nuance(nuit ? "#24345E" : "#A8926A", nuit ? 1 : 1), "metal", [0, Math.atan(-(16 / 55) * Math.cos(z / 55)) * -1, 0], null, undefined, N); }
  for (let i = -13; i <= 13; i++) for (let j = -14; j <= 14; j++) {
    const g = i * 53 + j * 17 + 900, x = i * 12.6 + (j % 3 === 0 ? 2.5 : 0), z = j * 13.4 + (alea(g) - 0.5) * 2;
    if ((Math.abs(x) < 57 && Math.abs(z) < 74) || i % 5 === 0 || Math.abs(x - fleuve(z)) < 24 || Math.hypot(x, z) > 176 || alea(g * 3) < 0.12) continue;
    const h = 6 + 5.5 * alea(g * 5), l = 11.4, p = 10.6, c = nuance(pierre[Math.floor(alea(g * 7) * 5)], v), t = nuance(tuile[Math.floor(alea(g * 9) * 4)], v * (nuit ? 0.9 : 1)), pan = p / 2 / Math.cos(0.52) + 0.3;
    bx(L, [x, h / 2 - 0.6, z], [l, h, p], c, "sans", undefined, null, undefined, N);
    for (const s of [-1, 1]) bx(L, [x, h - 0.6 + 1.5, z + s * (p / 4 + 0.1)], [l + 0.5, 0.35, pan], s > 0 ? t : nuance(t, 0.86), "sans", [s * 0.52, 0, 0], null, undefined, N);
    bx(L, [x + 3.4, h + 2.3, z - 1.2], [0.9, 2.4, 0.9], nuance(c, 0.85), "sans", undefined, null, undefined, N);
    for (let k = 0; k < 4; k++) { const f = nuit && alea(g * 11 + k) > 0.45; bx(L, [x - 4 + k * 2.7, h * 0.55, z + (z > 0 ? -1 : 1) * (p / 2 + 0.05)], [1.0, 1.7, 0.1], f ? "#FFC870" : nuance("#6E7684", v), f ? "lum" : "sans", undefined, null, f ? 1.1 : undefined, N); }
  }
  const eglise = (x: number, z: number, e: number) => {
    const c = nuance("#EADBB4", nuit ? 0.62 : 1), k = nuit ? 1 : 0; bx(L, [x + 9 * e, 5 * e, z], [18 * e, 11 * e, 8 * e], c, "sans", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [x + 9 * e, 12.2 * e, z + s * 2.1 * e], [18.4 * e, 0.4, 5.6 * e], nuance("#7A8894", v), "sans", [s * 0.72, 0, 0], null, undefined, N);
    bx(L, [x, 11 * e, z], [6 * e, 23 * e, 6 * e], c, "sans", undefined, null, undefined, N); for (let i = 0; i < 7; i++) bx(L, [x, (24 + i * 3) * e, z], [(4.7 - i * 0.66) * e, 3.1 * e, (4.7 - i * 0.66) * e], nuance(c, 0.97 - 0.02 * i), "sans", [0, PI / 4, 0], null, undefined, N);
    for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [x + a * 2.6 * e, 24.4 * e, z + b * 2.6 * e], [0.8 * e, 4.4 * e, 0.8 * e], c, "sans", undefined, null, undefined, N);
    for (const s of [-1, 1]) bx(L, [x, 16 * e, z + s * 3.05 * e], [1.8 * e, 6 * e, 0.1], k ? "#FFC870" : "#6A6250", k ? "lum" : "sans", undefined, null, k ? 0.8 : undefined, N);
  };
  eglise(-30, 104, 1.15); eglise(44, 128, 0.9); eglise(-104, -20, 1.0); eglise(24, -118, 1.05);
  // le pont de pierre
  for (let i = 0; i < 9; i++) { const x = fleuve(36) - 24 + i * 6; bx(L, [x, 1.3, 36], [1.3, 4.6, 4.6], nuance("#C88A66", nuit ? 0.6 : 1), "sans", undefined, null, undefined, N); sp(L, [x, 5.7, 38], [0.6, 0.6, 0.6], nuit ? "#FFD890" : "#F0E8D0", nuit ? "lum" : "sans", undefined, null, nuit ? 2 : undefined); bx(L, [x + 3, 3.0, 36], [5.2, 1.5, 4.2], nuance("#D8A07A", nuit ? 0.6 : 1), "sans", undefined, null, undefined, N); }
  bx(L, [fleuve(36), 4.0, 36], [56, 0.8, 5.2], nuance("#E4D2A8", nuit ? 0.6 : 1), "sans", undefined, null, undefined, N);
  for (let i = 0; i < 90; i++) { const a = alea(i * 3 + 7) * 2 * PI, x = Math.sin(a) * 53, z = Math.cos(a) * 69, h = 3.4 + 2 * alea(i * 5); cy(L, [x, h / 2 - 0.4, z], [0.5, h, 0.5], nuance("#6A5240", v), "sans", undefined, null, undefined, N); sp(L, [x, h + 0.8, z], [4, 3.4, 4], nuance(i % 2 ? "#6E9A4E" : "#5E8A46", v), "sans"); }
}
export type Ambiance = { nuit: boolean; gens: Public; bandes: string[] };
export const AMB: Record<string, Ambiance> = {
  jour: { nuit: false, gens: "girondins", bandes: ["#1E2A52", "#1E2A52", "#F2EEE2"] }, bleus: { nuit: true, gens: "france", bandes: ["#2448B0", "#F2F0EA", "#D8323A"] },
  euro: { nuit: true, gens: "euro", bandes: ["#1E2A52", "#1E2A52", "#F2EEE2"] }, milan: { nuit: true, gens: "euro", bandes: ["#1E2A52", "#1E2A52", "#F2EEE2"] }, finale: { nuit: true, gens: "finale", bandes: ["#1E2A52", "#1E2A52", "#F2EEE2"] },
};
export function stade(L: ListeO, ou: string): void {
  const a = AMB[ou]; pelouse(L); structure(L, a.nuit, a.bandes); ville(L, a.nuit); tableauFixe(L);
  if (ou === "bleus") { pq(L, [DRAP[0], DRAP[1], DRAP[2]], [5.4, 1.34], texDrap("1994"), { r: [0, PI / 2, 0], rug: 0.9 }); bx(L, [DRAP[0] - 0.03, DRAP[1], DRAP[2]], [0.04, 1.42, 5.5], "#F2EEE2", "tissu", undefined, null, undefined, N); }
  tronconne(L);
}
export const DRAP: V3 = [-30.6, 0.86, 14.2];

// ------------------------------------------------------------------ Le tableau d'affichage, à la main
/** Passerelle : sol en y = TAB.y, z = TAB.z ; tableau face à +z. */
export const TAB = { y: 16.9, z: -57.2, xa: -2.2, xb: 2.2, yc: 1.82, c: 1.86 };
function tableauFixe(L: ListeO): void {
  const y = TAB.y, z = TAB.z; bx(L, [0, y - 0.1, z], [11.6, 0.2, 1.9], "#8A5E36", "bois", undefined, null, undefined, "passerelle");
  for (const x of [-5.4, 0, 5.4]) { cy(L, [x, y - 1.5, z - 0.5], [0.2, 3, 0.2], "#5A6270", "metal", undefined, null, undefined, N); cy(L, [x, y + 2.4, z - 1.15], [0.2, 5, 0.2], "#5A6270", "metal", undefined, null, undefined, N); }
  bx(L, [0, y + 2.3, z - 0.98], [9.5, 3.86, 0.2], "#1A2A4A", "bois", undefined, null, undefined, "tableau"); bx(L, [0, y + 4.35, z - 0.9], [9.9, 0.24, 0.6], "#B8623E", "bois", undefined, null, undefined, N);
  // la vie du bonhomme du tableau : caisse de chiffres, thermos, casse-croûte, lampe
  bx(L, [4.75, y + 0.34, z + 0.1], [0.9, 0.68, 0.7], "#A8743E", "bois", undefined, null, undefined, "caisse"); for (let i = 0; i < 3; i++) bx(L, [4.5 + i * 0.24, y + 0.72, z + 0.1], [0.08, 0.62, 0.6], "#0A1426", "bois", [0, 0, 0.05 * i], null, undefined, N);
  cy(L, [-4.8, y + 0.24, z + 0.3], [0.24, 0.48, 0.24], "#3E7A5A", "metal", undefined, null, undefined, N); cy(L, [-4.8, y + 0.53, z + 0.3], [0.2, 0.12, 0.2], "#F2EEE2", "metal", undefined, null, undefined, N); bx(L, [-4.4, y + 0.08, z + 0.4], [0.5, 0.12, 0.2], "#E0B068", "mat", [0, 0.4, 0], null, undefined, N);
  for (const x of [-4.4, 4.4]) { tube(L, [x, y + 4.3, z - 0.7], [x * 0.94, y + 4.75, z + 0.15], 0.07, "#5A6270", "metal"); bx(L, [x * 0.93, y + 4.7, z + 0.2], [0.5, 0.18, 0.34], "#FFF0D0", "lum", [0.5, 0, 0], null, 1.4, N); }
}
/** Les noms et les deux volets ; `ta` / `tb` : bascule du volet (rad, 0 = en place), `da`/`db` : plaque absente (portée ailleurs). */
export function tableauNoms(L: ListeO, a: string, b: string): void { pq(L, [0, TAB.y + 2.3, TAB.z - 0.865], [9.3, 3.49], texNoms(a, b), { brut: 0.95 }); }
export function plaque(L: ListeO, n: number, M: M4, dos = false): void { bx(L, [0, 0, -0.03], [TAB.c, TAB.c, 0.06], "#0A1426", "bois", undefined, M, undefined, N); pq(L, [0, 0, 0.006], [TAB.c, TAB.c], texChiffre(n), { M, brut: 1.0 }); for (const x of [-0.7, 0.7]) bx(L, [x, TAB.c / 2 + 0.05, -0.02], [0.1, 0.16, 0.05], "#C8CCD4", "metal", undefined, M, undefined, N); void dos; }
export const crochet = (cote: "a" | "b", r = 0): M4 => tr(null, [cote === "a" ? TAB.xa : TAB.xb, TAB.y + TAB.yc, TAB.z - 0.82], [0, 0, r]);

// ------------------------------------------------------------------ Le public
type Gens = { x: number; y: number; z: number; ry: number; q: number; h: string; p: string; c: string; a: number; b: number; f: number; v: number };
const listes = new Map<string, Gens[]>();
function placesDe(q0: Public): Gens[] {
  let G = listes.get(q0);
  if (G) return G;
  G = []; const H = HABITS[q0];
  PIECES.forEach((p, i) => { for (let k = 0; k < S.rangs; k++) {
    const l = p.l(k + 0.5), n = Math.floor(l / 1.02), c = Math.cos(p.ry), s = Math.sin(p.ry);
    for (let j = 0; j < n; j++) {
      const q = i * 977 + k * 97 + j * 13, a = alea(q), b = alea(q * 3); if (a < 0.03) continue;
      const u = (j + 0.5 - n / 2) * (l / n) + (b - 0.5) * 0.2, o = k + 0.62;
      G!.push({ x: p.x + p.nx * o + c * u, y: S.y0 + k * S.marche, z: p.z + p.nz * o - s * u, ry: p.ry + (alea(q * 7) - 0.5) * 0.4, q, h: H[Math.floor(alea(q * 5) * 0.999 * H.length)], p: PEAUX[Math.floor(alea(q * 11) * 0.999 * PEAUX.length)], c: alea(q * 17) > 0.8 ? "#8A5E34" : "#1E1614", a, b, f: alea(q * 23), v: alea(q * 19) });
    }
  } });
  listes.set(q0, G);
  return G;
}
export type SpecPublic = { gens: Public; energie: number | ((x: number, z: number) => number); lum?: number; /** vers qui tournent les têtes : point du monde et part 0..1 selon la place */ vers?: (x: number, z: number) => [V3, number]; /** places prises par de vrais personnages */ sauf?: (x: number, z: number) => boolean; /** écharpes et drapeaux */ coul?: string[] };
const tourne = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
export function publicBx(L: ListeO, T: number, cam: Vue, o: SpecPublic): void {
  const en = typeof o.energie === "function" ? o.energie : () => o.energie as number, lum = o.lum ?? 0.9, C = o.coul ?? ["#1E2A52", "#F6F4EE", "#1E2A52"];
  PIECES.forEach((p, i) => {
    const pen = Math.atan2(HAUT.p, HAUT.h), xm = p.x + p.nx * 10.7, zm = p.z + p.nz * 10.7, E = en(xm, zm), t = Math.floor(T * 3.4 + alea(i) * 5) % 2;
    pq(L, [0, 0, 0], [p.l(HAUT.o + HAUT.p * 0.6) + 0.2, Math.hypot(HAUT.p, HAUT.h)], texGradin(o.gens, 11, 7, E > 0.14 + 0.6 * alea(i * 3) ? ((1 + t) as 1 | 2) : 0, (i * 5) % 3), { M: sur(p, HAUT.o + HAUT.p / 2, HAUT.y + HAUT.h / 2 + 0.12 + 0.14 * Math.max(0, E) * Math.sin(T * 7 + i * 1.9)), r: [-pen, 0, 0], brut: q5(lum * 0.78 * (0.92 + 0.16 * alea(i * 7))) });
  });
  const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], lf = Math.hypot(...f) || 1, F: V3 = [f[0] / lf, f[1] / lf, f[2] / lf], cosM = Math.cos(Math.min(1.45, Math.atan(Math.tan((cam.fov * PI) / 360) * 2.04) + 0.1));
  for (const g of placesDe(o.gens)) {
    const vx = g.x - cam.pos[0], vy = g.y + 1 - cam.pos[1], vz = g.z - cam.pos[2], d = Math.hypot(vx, vy, vz), av = (vx * F[0] + vy * F[1] + vz * F[2]) / (d || 1);
    if (d < 2.4 || (av < cosM && d > 5) || av < 0 || o.sauf?.(g.x, g.z)) continue;
    const E = en(g.x, g.z), s = Math.max(0, Math.sin(T * (5 + 3 * g.b) + g.q)), y = g.y + borne(E, 0, 1.2) ** 2 * 0.34 * s, nu = lum * (0.98 - 0.03 * (g.q % 7)), leve = borne((E * 0.95 - 0.12 - g.v) * 5);
    let ry = g.ry; if (o.vers) { const [q, k] = o.vers(g.x, g.z); ry = tourne(g.ry, Math.atan2(q[0] - g.x, q[2] - g.z), k); }
    const M0 = tr(null, [g.x, y, g.z], [0.05 * E * Math.sin(T * 2 + g.q), tourne(g.ry, ry, 0.45), 0.04 * Math.sin(T * 1.7 + g.q)], 0.92 + 0.14 * g.a), MT = tr(null, [g.x, y, g.z], [0, ry, 0], 0.92 + 0.14 * g.a);
    const ha = nuance(g.h, nu), pe = nuance(g.p, nu), Bx = (p: V3, z: V3, c: string, M: M4, r?: V3) => bx(L, p, z, c, "sans", r, M, undefined, false);
    Bx([0, 0.62, 0], [0.7, 0.88, 0.42], ha, M0); Bx([0, 1.36, 0.02], [0.54, 0.54, 0.52], pe, MT);
    if (d < 75) Bx([0, 1.66, -0.03], [0.58, 0.18, 0.58], nuance(g.c, nu), MT);
    if (d < 22) { for (const m of [-1, 1]) Bx([m * 0.12, 1.42, 0.285], [0.075, E > 0.9 ? 0.05 : 0.1, 0.02], "#120C0C", MT); if (E > 0.45) Bx([0, 1.23, 0.285], [0.2, 0.06 + 0.09 * s * Math.min(1, E), 0.02], "#5A1A1E", MT); }
    if (d < 60 || leve > 0.4) for (const m of [-1, 1]) { const A = tr(M0, [m * 0.43, 0.96, 0.02], [-0.35 - 2.55 * leve + 0.14 * leve * Math.sin(T * 6 + g.q + m), 0, m * (0.05 + 0.16 * leve)]); Bx([0, -0.32, 0], [0.19, 0.72, 0.2], leve > 0.5 ? pe : ha, A); }
    if (d < 45 && g.f < 0.06) { const w = Math.sin(T * 5 + g.q), D = tr(M0, [0.5, 1.75, 0.1], [0.1, 0, -0.18 + 0.22 * w]), col = nuance(C[g.q % C.length], nu); Bx([0, 0, 0], [0.05, 1.5, 0.05], nuance("#C8A878", nu), D); Bx([0.36, 0.5, 0], [0.7, 0.48, 0.05], col, D, [0, 0.25 * w, 0]); }
    else if (d < 45 && E > 0.55 && g.f > 0.92) Bx([0, 2.02, 0.1], [1.1, 0.24, 0.06], nuance(C[(g.q + 1) % C.length], nu), M0, [0, 0, 0.12 * Math.sin(T * 4 + g.q)]);
  }
}
/** Vague de ferveur partie de (x0, z0) à `t0`. */
export const onde = (T: number, t0: number, x0: number, z0: number, bas: number, haut: number, apres: number, v = 46) => (x: number, z: number): number => { const u = T - t0 - Math.hypot(x - x0, z - z0) / v; return u < 0 ? bas : u < 0.3 ? bas + ((haut - bas) * u) / 0.3 : apres + (haut - apres) * Math.exp(-(u - 0.3) / 1.6); };
/** Pylônes allumés : `on(i, rang)` 0..1 par rangée de lampes ; halo tourné vers la caméra. */
export function pylones(L: ListeO, cam: Vue, on: (i: number, rang: number) => number): void {
  PYLONES.forEach(([x, y, z], k) => {
    const M = tr(null, [x, y, z], [0, Math.atan2(-x, -z), 0]); let tot = 0;
    for (let j = 0; j < 4; j++) { const o = on(k, j); tot += o / 4; if (o > 0.03) for (let i = 0; i < 5; i++) cy(L, [-3.2 + i * 1.6, 2.0 - j * 1.32, 0.45 + (2.0 - j * 1.32) * 0.22], [1.0, 0.1, 1.0], "#FFF8E4", "lum", [PI / 2 + 0.22, 0, 0], M, 3.2 * o, N); }
    if (tot > 0.05 && Math.hypot(x - cam.pos[0], y - cam.pos[1], z - cam.pos[2]) > 6) L.p.push({ m: tr(null, [x * 0.985, y, z * 0.985], [0, Math.atan2(cam.pos[0] - x, cam.pos[2] - z), 0], [22, 16, 1]), tex: texHalo() as THREE.Texture, additif: true, alpha: true, opac: q5(0.62 * tot), brut: 0.9 });
  });
}
