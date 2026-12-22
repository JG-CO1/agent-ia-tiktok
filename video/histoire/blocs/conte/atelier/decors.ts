/**
 * ATELIER — trousse de décors : sols, murs percés, portes qui pivotent, fenêtres, mobilier, rue, végétation, et la VIE (poussière dans la lumière, vapeur,
 * feuilles, pluie, neige, gouttes, éclats de verre). Tout est posé au bon endroit pour la physique : assises à la hauteur des jambes, plateaux à la hauteur
 * des mains, pièces nommées (`nom`) lues par le détecteur. Unité ≈ 0,6 m ; adulte ≈ 2,9 u ; enfant × 0,62–0,86. Fonctions pures (aucune horloge).
 */
import type * as THREE from "three";
import { PI, alea, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cable, cy, pq, sp, tube, type Fam, type ListeO } from "./dessin";
import { texHalo } from "./toile";

/** Hauteur d'assise d'un siège pour un corps × `ech` (pieds à plat). */
export const ASSISE = (ech = 1) => 0.46 * ech;
/** Hauteur de plateau confortable assis / debout. */
export const PLATEAU = (ech = 1) => 1.18 * ech;
const nuance = (c: string, k: number): string => {
  const n = parseInt(c.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
};
export { nuance };
/** Repère local posé en `p`, tourné de `ry`. */
export const repere = (p: V3, ry = 0, ech = 1): M4 => tr(null, p, [0, ry, 0], ech);

// ------------------------------------------------------------------ Pièce
/** Dalle : dessus à `y`. */
export const sol = (L: ListeO, x: number, z: number, l: number, p: number, c: string, k: Fam = "parquet", y = 0, ep = 0.3): void => bx(L, [x, y - ep / 2, z], [l, ep, p], c, k, undefined, null, undefined, "sol");
export type Ouverture = { /** distance du bord gauche de l'ouverture au point `a` */ d: number; l: number; /** hauteur libre */ h: number; /** hauteur de l'allège (fenêtre) */ y?: number };
/** Mur droit de `a` à `b` (points [x, z]), percé, avec plinthes, encadrements et corniche. */
export function mur(L: ListeO, a: [number, number], b: [number, number], h: number, o: { c: string; k?: Fam; ep?: number; y?: number; plinthe?: string | null; corniche?: string | null; cadre?: string; ouv?: Ouverture[]; soubassement?: { h: number; c: string; k: Fam } } ): void {
  const ep = o.ep ?? 0.3, y = o.y ?? 0;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const M = tr(null, [a[0], y, a[1]], [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0]);
  const pan = (d0: number, d1: number, h0: number, h1: number) => {
    if (d1 - d0 < 0.02 || h1 - h0 < 0.02) return;
    const s = o.soubassement;
    if (s && h0 < 0.01 && h1 > s.h) {
      bx(L, [(d0 + d1) / 2, s.h / 2, 0], [d1 - d0, s.h, ep + 0.06], s.c, s.k, undefined, M, undefined, "mur");
      bx(L, [(d0 + d1) / 2, (s.h + h1) / 2, 0], [d1 - d0, h1 - s.h, ep], o.c, o.k ?? "platre", undefined, M, undefined, "mur");
      bx(L, [(d0 + d1) / 2, s.h, 0], [d1 - d0, 0.07, ep + 0.12], nuance(s.c, 1.15), "bois", undefined, M, undefined, false);
    } else bx(L, [(d0 + d1) / 2, (h0 + h1) / 2, 0], [d1 - d0, h1 - h0, ep], o.c, o.k ?? "platre", undefined, M, undefined, "mur");
    if (h0 < 0.01 && o.plinthe !== null) bx(L, [(d0 + d1) / 2, 0.11, 0], [d1 - d0, 0.22, ep + 0.09], o.plinthe ?? nuance(o.c, 0.7), "bois", undefined, M, undefined, false);
  };
  let d = 0;
  for (const q of [...(o.ouv ?? [])].sort((u, v) => u.d - v.d)) {
    pan(d, q.d, 0, h);
    if (q.y) pan(q.d, q.d + q.l, 0, q.y);
    pan(q.d, q.d + q.l, (q.y ?? 0) + q.h, h);
    const c = o.cadre ?? "#E8E0D0", y0 = q.y ?? 0;
    for (const x of [q.d + 0.05, q.d + q.l - 0.05]) bx(L, [x, y0 + q.h / 2, 0], [0.14, q.h, ep + 0.14], c, "bois", undefined, M, undefined, "cadre");
    bx(L, [q.d + q.l / 2, y0 + q.h - 0.04, 0], [q.l + 0.16, 0.14, ep + 0.16], c, "bois", undefined, M, undefined, "cadre");
    if (q.y) bx(L, [q.d + q.l / 2, y0, 0.05], [q.l + 0.24, 0.1, ep + 0.34], c, "bois", undefined, M, undefined, "appui");
    d = q.d + q.l;
  }
  pan(d, l, 0, h);
  if (o.corniche !== null) bx(L, [l / 2, h - 0.09, 0], [l, 0.18, ep + 0.14], o.corniche ?? nuance(o.c, 1.08), "platre", undefined, M, undefined, false);
}
/** Battant de porte : charnière en `p` (sol), le long de l'axe `ry`, ouvert de `angle` (rad). Largeur 1,5, hauteur 3,3 par défaut. */
export function porte(L: ListeO, p: V3, ry: number, angle: number, o: { l?: number; h?: number; c?: string; vitre?: boolean; k?: Fam; numero?: THREE.Texture } = {}): M4 {
  const l = o.l ?? 1.5, h = o.h ?? 3.3, c = o.c ?? "#8A5A34";
  const M = tr(null, p, [0, ry + angle, 0]);
  bx(L, [l / 2, h / 2, 0], [l - 0.03, h - 0.04, 0.13], c, o.k ?? "bois", undefined, M, undefined, "porte");
  for (const s of [-1, 1]) {
    for (const [y, q] of o.vitre ? [[h * 0.25, h * 0.36]] : [[h * 0.26, h * 0.38], [h * 0.72, h * 0.4]]) bx(L, [l / 2, y, s * 0.075], [l * 0.68, q, 0.04], nuance(c, 1.14), o.k ?? "bois", undefined, M, undefined, false);
    if (o.vitre) bx(L, [l / 2, h * 0.71, s * 0.07], [l * 0.66, h * 0.42, 0.02], "#BFE0EA", "verre", undefined, M, undefined, false);
    sp(L, [l - 0.17, h * 0.45, s * 0.15], [0.14, 0.14, 0.14], "#D8B44A", "metal", undefined, M);
    bx(L, [l - 0.17, h * 0.45, s * 0.08], [0.12, 0.34, 0.03], "#C09A3A", "metal", undefined, M, undefined, false);
  }
  if (o.numero) pq(L, [l / 2, h * 0.78, 0.09], [0.42, 0.42], o.numero, { M, alpha: true });
  return M;
}
/** Fenêtre (croisillons, vitre, rideaux) centrée en `p`, face vers +z local. `lum` : lumière du dehors vue par la vitre. */
export function fenetre(L: ListeO, p: V3, ry: number, l: number, h: number, o: { c?: string; dehors?: string; lum?: number; rideau?: string; vent?: number } = {}): void {
  const M = tr(null, p, [0, ry, 0]);
  const c = o.c ?? "#F0EADC";
  if (o.dehors) bx(L, [0, 0, -0.1], [l, h, 0.02], o.dehors, "lum", undefined, M, o.lum ?? 1.2);
  else bx(L, [0, 0, 0], [l, h, 0.03], "#BFE0EA", "verre", undefined, M, undefined, "vitre");
  for (const x of [-l / 2, 0, l / 2]) bx(L, [x, 0, 0], [0.1, h, 0.12], c, "bois", undefined, M, undefined, false);
  for (const y of [-h / 2, h * 0.12, h / 2]) bx(L, [0, y, 0], [l + 0.1, 0.1, 0.12], c, "bois", undefined, M, undefined, false);
  if (o.rideau) {
    tube(L, [p[0] - Math.cos(ry) * (l / 2 + 0.4) + Math.sin(ry) * 0.24, p[1] + h / 2 + 0.24, p[2] + Math.sin(ry) * (l / 2 + 0.4) + Math.cos(ry) * 0.24], [p[0] + Math.cos(ry) * (l / 2 + 0.4) + Math.sin(ry) * 0.24, p[1] + h / 2 + 0.24, p[2] - Math.sin(ry) * (l / 2 + 0.4) + Math.cos(ry) * 0.24], 0.07, "#8A6A3A", "metal");
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [s * (l / 2 + 0.22 - i * 0.14), -0.1, 0.22 + 0.05 * (i % 2) + (o.vent ?? 0) * 0.1 * i], [0.17, h + 0.6, 0.09], i % 2 ? nuance(o.rideau, 0.88) : o.rideau, "tissu", [(o.vent ?? 0) * 0.12, 0, 0], M, undefined, false);
  }
}

// ------------------------------------------------------------------ Mobilier (repère `M` posé au sol, face avant vers +z)
export function table(L: ListeO, M: M4, s: V3, c = "#A8743E", k: Fam = "bois", nom = "table"): void {
  bx(L, [0, s[1] - 0.06, 0], [s[0], 0.12, s[2]], c, k, undefined, M, undefined, nom);
  bx(L, [0, s[1] - 0.2, 0], [s[0] - 0.24, 0.16, s[2] - 0.24], nuance(c, 0.82), k, undefined, M, undefined, false);
  for (const x of [-1, 1]) for (const z of [-1, 1]) bx(L, [x * (s[0] / 2 - 0.13), (s[1] - 0.12) / 2, z * (s[2] / 2 - 0.13)], [0.14, s[1] - 0.12, 0.14], nuance(c, 0.86), k, undefined, M, undefined, `pied de ${nom}`);
}
/** Chaise : assise à `h`, dossier derrière (−z local). */
export function chaise(L: ListeO, M: M4, h = ASSISE(), c = "#9A6236", k: Fam = "bois", coussin?: string): void {
  bx(L, [0, h - 0.05 - (coussin ? 0.06 : 0), 0], [0.86, 0.1, 0.8], c, k, undefined, M, undefined, "chaise");
  if (coussin) bx(L, [0, h - 0.045, 0], [0.8, 0.09, 0.74], coussin, "tissu", undefined, M, undefined, "~coussin");
  for (const x of [-1, 1]) {
    bx(L, [x * 0.37, h + 0.5, -0.41], [0.09, 1.15, 0.09], c, k, [-0.06, 0, 0], M, undefined, false);
    for (const z of [-1, 1]) bx(L, [x * 0.36, (h - 0.1) / 2, z * 0.33], [0.09, h - 0.1, 0.09], nuance(c, 0.88), k, undefined, M, undefined, false);
  }
  for (const y of [0.42, 0.74, 1.0]) bx(L, [0, h + y, -0.43 - y * 0.03], [0.72, 0.15, 0.06], nuance(c, 1.08), k, [-0.06, 0, 0], M, undefined, "dossier");
}
export function canape(L: ListeO, M: M4, l = 3.2, c = "#4A6A8A", h = ASSISE(), coussins: string[] = ["#E8B04A", "#D86A5A"]): void {
  bx(L, [0, h / 2 - 0.02, 0.02], [l - 0.5, h - 0.14, 1.3], nuance(c, 0.9), "tissu", undefined, M, undefined, "canape");
  const n = Math.max(1, Math.round((l - 0.7) / 1.2));
  for (let i = 0; i < n; i++) {
    const w = (l - 0.72) / n, x = -((n - 1) * w) / 2 + i * w;
    bx(L, [x, h - 0.07, 0.1], [w - 0.03, 0.16, 1.24], c, "tissu", undefined, M, undefined, "~assise");
    bx(L, [x, h + 0.5, -0.55], [w - 0.03, 1.0, 0.26], nuance(c, 1.06), "tissu", [-0.14, 0, 0], M, undefined, "~dossier");
  }
  bx(L, [0, h + 0.36, -0.78], [l - 0.3, 1.5, 0.24], nuance(c, 0.86), "tissu", undefined, M, undefined, "canape");
  for (const s of [-1, 1]) bx(L, [s * (l / 2 - 0.17), h * 0.5 + 0.24, 0.0], [0.34, h + 0.5, 1.5], nuance(c, 0.94), "tissu", undefined, M, undefined, "accoudoir");
  coussins.forEach((k, i) => bx(L, [(i ? 1 : -1) * (l / 2 - 0.62), h + 0.32, -0.28], [0.56, 0.54, 0.2], k, "laine", [-0.3, (i ? -1 : 1) * 0.3, 0.1], M, undefined, "~coussin"));
}
export function lit(L: ListeO, M: M4, s: [number, number], c = "#7A4A2A", drap = "#F2ECE0", couette = "#5A7ABA", h = 0.75): void {
  bx(L, [0, h * 0.4, 0], [s[0], h * 0.5, s[1]], c, "bois", undefined, M, undefined, "lit");
  bx(L, [0, h - 0.13, 0], [s[0] - 0.12, 0.28, s[1] - 0.12], drap, "tissu", undefined, M, undefined, "~matelas");
  bx(L, [0, h + 0.06, s[1] * 0.14], [s[0] + 0.04, 0.17, s[1] * 0.7], couette, "tissu", undefined, M, undefined, "~couette");
  bx(L, [0, h + 0.08, -s[1] * 0.2], [s[0] + 0.05, 0.19, 0.34], nuance(drap, 0.96), "tissu", undefined, M, undefined, "~drap");
  bx(L, [0, h + 0.1, -s[1] * 0.38], [s[0] * 0.66, 0.24, 0.62], "#FFFFFF", "tissu", [0.12, 0, 0], M, undefined, "~oreiller");
  bx(L, [0, h * 0.95, -s[1] / 2 - 0.06], [s[0] + 0.1, h * 1.5, 0.14], c, "bois", undefined, M, undefined, "tete de lit");
}
/** Étagère remplie (livres, boîtes, bibelots) ; `g` = graine. */
export function etagere(L: ListeO, M: M4, s: V3, g = 0, c = "#8A5E36", n = 4, plein = 0.85): void {
  bx(L, [0, s[1] / 2, -s[2] / 2 + 0.03], [s[0], s[1], 0.06], nuance(c, 0.7), "bois", undefined, M, undefined, "etagere");
  for (const x of [-1, 1]) bx(L, [x * (s[0] / 2 - 0.05), s[1] / 2, 0], [0.1, s[1], s[2]], c, "bois", undefined, M, undefined, "etagere");
  const COUL = ["#B84A3A", "#3A6A9A", "#D8A03A", "#4A8A5A", "#7A4A8A", "#E8DCC4", "#2E4A5A", "#C87A4A"];
  for (let i = 0; i <= n; i++) {
    const y = 0.05 + (i * (s[1] - 0.1)) / n;
    bx(L, [0, y, 0], [s[0], 0.09, s[2]], c, "bois", undefined, M, undefined, "etagere");
    if (i === n) break;
    const H = (s[1] - 0.1) / n - 0.12;
    let x = -s[0] / 2 + 0.16;
    for (let k = 0; x < s[0] / 2 - 0.22 && k < 40; k++) {
      const q = alea(g + i * 31 + k * 7), e = 0.09 + 0.1 * alea(g + i * 17 + k * 3);
      if (q > plein) { x += 0.2; continue; }
      if (q < 0.07) { bx(L, [x + 0.22, y + 0.05 + H * 0.22, 0.02], [0.42, H * 0.44, s[2] * 0.7], COUL[(k + i) % 8], "papier", undefined, M, undefined, false); x += 0.5; continue; }
      const hh = H * (0.62 + 0.3 * alea(g + k * 5 + i)), pen = q > plein - 0.07 ? 0.16 : 0;
      bx(L, [x + e / 2, y + 0.045 + hh / 2, 0.02], [e, hh, s[2] * 0.66], COUL[Math.floor(alea(g + k * 11 + i * 3) * 8)], "papier", [0, 0, pen], M, undefined, false);
      x += e + 0.012 + pen * 0.4;
    }
  }
}
export function commode(L: ListeO, M: M4, s: V3, c = "#7A5232", n = 3): void {
  bx(L, [0, s[1] / 2 + 0.05, 0], [s[0], s[1] - 0.1, s[2]], c, "bois", undefined, M, undefined, "commode");
  bx(L, [0, s[1] - 0.03, 0], [s[0] + 0.1, 0.09, s[2] + 0.08], nuance(c, 1.15), "bois", undefined, M, undefined, "commode");
  for (let i = 0; i < n; i++) {
    const h = (s[1] - 0.24) / n, y = 0.16 + h * (i + 0.5);
    bx(L, [0, y, s[2] / 2 + 0.015], [s[0] - 0.14, h - 0.06, 0.05], nuance(c, 1.08), "bois", undefined, M, undefined, false);
    for (const x of [-0.26, 0.26]) sp(L, [x * s[0], y, s[2] / 2 + 0.07], [0.09, 0.09, 0.09], "#D8B44A", "metal", undefined, M);
  }
}
export function tapis(L: ListeO, p: V3, s: [number, number], c: string, c2: string, ry = 0): void {
  const M = repere(p, ry);
  bx(L, [0, 0.02, 0], [s[0], 0.04, s[1]], c, "laine", undefined, M, undefined, false);
  bx(L, [0, 0.026, 0], [s[0] * 0.84, 0.04, s[1] * 0.78], c2, "laine", undefined, M, undefined, false);
  bx(L, [0, 0.032, 0], [s[0] * 0.7, 0.04, s[1] * 0.6], c, "laine", undefined, M, undefined, false);
  for (const x of [-1, 1]) for (let i = 0; i < 12; i++) bx(L, [x * (s[0] / 2 + 0.05), 0.012, -s[1] / 2 + 0.08 + (i * (s[1] - 0.16)) / 11], [0.12, 0.02, 0.03], c2, "laine", undefined, M, undefined, false);
}
/** Suspension : câble depuis le plafond, abat-jour, ampoule. Renvoie la position de l'ampoule. */
export function suspension(L: ListeO, p: V3, plafond: number, c = "#D86A3A", on = 1, bal = 0): V3 {
  const q: V3 = [p[0] + Math.sin(bal) * (plafond - p[1]), plafond - Math.cos(bal) * (plafond - p[1]), p[2]];
  tube(L, [p[0], plafond, p[2]], q, 0.04, "#22201E");
  cy(L, [q[0], q[1] + 0.04, q[2]], [0.2, 0.18, 0.2], "#2A2826", "metal", [0, 0, bal], null, undefined, false);
  cy(L, [q[0], q[1] - 0.12, q[2]], [0.66, 0.16, 0.66], c, "tole", [0, 0, bal], null, undefined, false);
  cy(L, [q[0], q[1] - 0.24, q[2]], [0.86, 0.1, 0.86], c, "tole", [0, 0, bal], null, undefined, false);
  sp(L, [q[0], q[1] - 0.3, q[2]], [0.24, 0.26, 0.24], on > 0.05 ? "#FFE2A0" : "#8A8A80", on > 0.05 ? "lum" : "lisse", undefined, null, 1.2 + 1.6 * on);
  return [q[0], q[1] - 0.4, q[2]];
}
export function lampadaireSalon(L: ListeO, p: V3, on = 1, c = "#F2D8A8"): V3 {
  cy(L, [p[0], p[1] + 0.04, p[2]], [0.6, 0.08, 0.6], "#3A3230", "metal", undefined, null, undefined, "lampe");
  cy(L, [p[0], p[1] + 1.5, p[2]], [0.07, 2.9, 0.07], "#3A3230", "metal", undefined, null, undefined, "lampe");
  cy(L, [p[0], p[1] + 3.05, p[2]], [0.86, 0.66, 0.86], c, on > 0.05 ? "lum" : "tissu", undefined, null, 0.7 + 0.5 * on, false);
  return [p[0], p[1] + 2.9, p[2]];
}
export function plante(L: ListeO, p: V3, h: number, T: number, pot = "#C86A3E", g = 0): void {
  cy(L, [p[0], p[1] + 0.26, p[2]], [0.56, 0.52, 0.56], pot, "beton", undefined, null, undefined, "pot");
  cy(L, [p[0], p[1] + 0.52, p[2]], [0.62, 0.1, 0.62], nuance(pot, 1.1), "beton", undefined, null, undefined, false);
  cy(L, [p[0], p[1] + 0.54, p[2]], [0.5, 0.06, 0.5], "#3A2A1E", "beton", undefined, null, undefined, false);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + g, q = 0.3 + 0.7 * alea(g + i * 3), v = 0.04 * Math.sin(T * 1.1 + i);
    const M = tr(null, [p[0], p[1] + 0.52, p[2]], [0, a, 0]);
    bx(L, [0, h * q * 0.32, 0.1 + 0.12 * q], [0.04, h * q * 0.66, 0.04], "#3E7A3A", "mat", [0.25 + v, 0, 0], M, undefined, false);
    bx(L, [0, h * q * 0.66, 0.34 + 0.12 * q], [0.24, 0.035, 0.6], i % 3 ? "#4E9A46" : "#6AB858", "mat", [0.5 + v * 2, 0, 0.1], M, undefined, false);
  }
}
/** Cadre au mur (face +z local) avec une image. */
export function cadre(L: ListeO, p: V3, ry: number, s: [number, number], tex: THREE.Texture, c = "#5A3A22", pen = 0): void {
  const M = tr(null, p, [0, ry, pen]);
  bx(L, [0, 0, 0.02], [s[0] + 0.18, s[1] + 0.18, 0.08], c, "bois", undefined, M, undefined, false);
  bx(L, [0, 0, 0.045], [s[0] + 0.04, s[1] + 0.04, 0.05], "#F4EEDF", "papier", undefined, M, undefined, false);
  pq(L, [0, 0, 0.078], [s[0], s[1]], tex, { M, rug: 0.4 });
}
/** Affiche ou feuille punaisée / scotchée, un coin qui rebique. */
export function affiche(L: ListeO, p: V3, ry: number, s: [number, number], tex: THREE.Texture, pen = 0.03): void {
  const M = tr(null, p, [0, ry, pen]);
  pq(L, [0, 0, 0.012], [s[0], s[1]], tex, { M, rug: 0.9 });
  for (const x of [-1, 1]) bx(L, [x * (s[0] / 2 - 0.05), s[1] / 2 - 0.03, 0.02], [0.22, 0.09, 0.012], "#E8DDB0", "papier", [0, 0, x * 0.5], M, undefined, false);
}
export function radiateur(L: ListeO, M: M4, l = 1.8, h = 1.1): void {
  const n = Math.round(l / 0.17);
  for (let i = 0; i < n; i++) bx(L, [-l / 2 + 0.085 + i * 0.17, 0.2 + h / 2, 0], [0.13, h, 0.26], "#E4E0D6", "tole", undefined, M, undefined, i ? false : "radiateur");
  tube(L, ...(([a, b]: V3[]) => [a, b] as [V3, V3])([[M.elements[12], M.elements[13] + 0.3, M.elements[14]], [M.elements[12], M.elements[13] + 0.02, M.elements[14]]]), 0.08, "#B8863A", "metal");
}
/** Tasse fumante, pile de livres, cartons, prise électrique et son câble… petits objets de vie. */
export function tasse(L: ListeO, p: V3, c = "#E8E4DA", plein = "#5A3420"): void {
  cy(L, [p[0], p[1] + 0.11, p[2]], [0.2, 0.22, 0.2], c, "lisse", undefined, null, undefined, false);
  cy(L, [p[0], p[1] + 0.222, p[2]], [0.16, 0.01, 0.16], plein, "lisse", undefined, null, undefined, false);
  bx(L, [p[0] + 0.13, p[1] + 0.12, p[2]], [0.08, 0.12, 0.04], c, "lisse", undefined, null, undefined, false);
}
export function pileLivres(L: ListeO, p: V3, n: number, g = 0): void {
  const C = ["#B84A3A", "#3A6A9A", "#D8A03A", "#4A8A5A", "#E8DCC4"];
  for (let i = 0; i < n; i++) bx(L, [p[0] + 0.05 * (alea(g + i) - 0.5), p[1] + 0.05 + i * 0.1, p[2]], [0.52 - 0.04 * (i % 3), 0.09, 0.38], C[(i + g) % 5], "papier", [0, 0.5 * (alea(g + i * 3) - 0.5), 0], null, undefined, false);
}
export function carton(L: ListeO, p: V3, s: V3, ry = 0, ouvert = false): void {
  const M = repere(p, ry);
  bx(L, [0, s[1] / 2, 0], s, "#B88A56", "papier", undefined, M, undefined, "carton");
  bx(L, [0, s[1] / 2, 0], [0.14, s[1] + 0.012, s[2] + 0.012], "#D8B888", "papier", undefined, M, undefined, false);
  if (ouvert) for (const x of [-1, 1]) bx(L, [x * (s[0] / 2 + 0.16), s[1] + 0.05, 0], [0.42, 0.03, s[2]], "#C89A66", "papier", [0, 0, x * -0.4], M, undefined, false);
}
export function prise(L: ListeO, p: V3, ry: number, vers?: V3): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 0, 0.01], [0.2, 0.2, 0.04], "#F4F2EA", "mat", undefined, M, undefined, false);
  for (const x of [-0.035, 0.035]) sp(L, [x, 0, 0.032], [0.03, 0.03, 0.01], "#2A2A2A", "mat", undefined, M);
  if (vers) cable(L, [p[0], p[1], p[2]], vers, 0.12, 0.035, "#24222A");
}

// ------------------------------------------------------------------ Rue et nature
export function arbre(L: ListeO, p: V3, h: number, T: number, o: { c?: string; tronc?: string; g?: number; nu?: boolean } = {}): void {
  const g = o.g ?? 0, tc = o.tronc ?? "#6A4A32", c = o.c ?? "#4E8E3E";
  bx(L, [p[0], p[1] + h * 0.26, p[2]], [0.42, h * 0.54, 0.42], tc, "bois", [0, g, 0], null, undefined, "tronc");
  for (let i = 0; i < 4; i++) { const a = g + i * 1.57; bx(L, [p[0] + Math.sin(a) * 0.3, p[1] + 0.12, p[2] + Math.cos(a) * 0.3], [0.2, 0.24, 0.42], nuance(tc, 0.85), "bois", [0.3, a, 0], null, undefined, false); }
  for (let i = 0; i < 5; i++) { const a = g + i * 1.3, M = tr(null, [p[0], p[1] + h * (0.42 + 0.05 * i), p[2]], [0, a, 0]); bx(L, [0, 0.4, 0.42], [0.14, h * 0.26, 0.14], tc, "bois", [0.85, 0, 0], M, undefined, false); }
  if (o.nu) return;
  const v = Math.sin(T * 0.9 + g) * 0.03;
  for (let i = 0; i < 11; i++) {
    const a = g + i * 2.4, q = i / 10, r = h * 0.24 * (1 - 0.6 * q) * (i ? 1 : 0), s = h * (0.3 - 0.1 * q);
    bx(L, [p[0] + Math.sin(a) * r + v * h * q, p[1] + h * (0.56 + 0.4 * q), p[2] + Math.cos(a) * r], [s, s * 0.76, s], nuance(c, 0.82 + 0.4 * alea(g + i * 5)), "herbe", [0.2 * (alea(i) - 0.5), a, 0.2 * (alea(i * 3) - 0.5)], null, undefined, "~feuillage");
  }
}
export function touffes(L: ListeO, x: number, z: number, l: number, p: number, n: number, T: number, c = "#5E9A46", y = 0, g = 0): void {
  for (let i = 0; i < n; i++) {
    const X = x + (alea(g + i * 3) - 0.5) * l, Z = z + (alea(g + i * 7) - 0.5) * p, h = 0.14 + 0.24 * alea(g + i * 5);
    for (let k = 0; k < 3; k++) bx(L, [X + 0.05 * k, y + h / 2, Z + 0.04 * (k % 2)], [0.045, h, 0.03], nuance(c, 0.8 + 0.5 * alea(i + k)), "herbe", [0.1 * Math.sin(T * 1.6 + i), i, 0.25 * (k - 1)], null, undefined, false);
  }
}
export function lampadaire(L: ListeO, p: V3, ry: number, on = 1, h = 5.6): V3 {
  const M = repere(p, ry);
  cy(L, [0, 0.25, 0], [0.42, 0.5, 0.42], "#2E3440", "metal", undefined, M, undefined, "lampadaire");
  cy(L, [0, h / 2, 0], [0.15, h, 0.15], "#2E3440", "metal", undefined, M, undefined, "lampadaire");
  bx(L, [0, h, 0.5], [0.13, 0.13, 1.1], "#2E3440", "metal", undefined, M, undefined, false);
  bx(L, [0, h - 0.09, 1.05], [0.42, 0.18, 0.62], "#3A4250", "metal", undefined, M, undefined, false);
  bx(L, [0, h - 0.2, 1.05], [0.32, 0.05, 0.5], on > 0.05 ? "#FFE0A0" : "#8A8A80", on > 0.05 ? "lum" : "lisse", undefined, M, 1.4 + 1.6 * on, false);
  return [p[0] + Math.sin(ry) * 1.05, p[1] + h - 0.35, p[2] + Math.cos(ry) * 1.05];
}
export function banc(L: ListeO, M: M4, l = 2.6, c = "#9A6A3E", h = ASSISE()): void {
  for (let i = 0; i < 4; i++) bx(L, [0, h - 0.04, -0.3 + i * 0.21], [l, 0.08, 0.18], c, "bois", undefined, M, undefined, i ? false : "banc");
  bx(L, [0, h - 0.05, 0.02], [l - 0.02, 0.05, 0.8], nuance(c, 0.6), "bois", undefined, M, undefined, "banc");
  for (let i = 0; i < 3; i++) bx(L, [0, h + 0.3 + i * 0.26, -0.46 - i * 0.05], [l, 0.2, 0.07], c, "bois", [-0.18, 0, 0], M, undefined, "dossier");
  for (const x of [-1, 1]) { bx(L, [x * (l / 2 - 0.24), h / 2 - 0.05, 0], [0.12, h - 0.1, 0.78], "#2E3440", "metal", undefined, M, undefined, "pied de banc"); bx(L, [x * (l / 2 - 0.24), h + 0.42, -0.5], [0.1, 1.0, 0.09], "#2E3440", "metal", [-0.18, 0, 0], M, undefined, false); }
}
export type SpecMaison = { l: number; h: number; p: number; c: string; toit: string; k?: Fam; volets?: string; porte?: string; lum?: (i: number) => number; etages?: number; cheminee?: boolean };
/** Maison de rue, façade vers +z local (z = 0 au ras de la façade) ; toit à deux pans, fenêtres à volets, porte, gouttière. */
export function maison(L: ListeO, M: M4, s: SpecMaison): void {
  bx(L, [0, s.h / 2, -s.p / 2], [s.l, s.h, s.p], s.c, s.k ?? "platre", undefined, M, undefined, "maison");
  bx(L, [0, 0.35, -s.p / 2], [s.l + 0.1, 0.7, s.p + 0.1], nuance(s.c, 0.72), "pierre", undefined, M, undefined, false);
  const pente = 0.72, lp = (s.p / 2 + 0.4) / Math.cos(pente);
  for (const q of [-1, 1]) {
    bx(L, [0, s.h + (s.p / 4) * Math.tan(pente) + 0.08, -s.p / 2 + (q * (s.p / 2 + 0.4)) / 2], [s.l + 0.5, 0.18, lp], s.toit, "beton", [q * pente, 0, 0], M, undefined, false);
    for (let i = 0; i < 6; i++) bx(L, [0, s.h + 0.24 + (s.p / 2) * Math.tan(pente) * (1 - (i + 0.5) / 6), -s.p / 2 + (q * (s.p / 2 + 0.4) * (i + 0.5)) / 6], [s.l + 0.52, 0.06, 0.1], nuance(s.toit, 0.8), "beton", [q * pente, 0, 0], M, undefined, false);
  }
  for (let i = 0; i < 5; i++) { const y = (s.p / 2) * Math.tan(pente) * (i / 5); for (const x of [-1, 1]) bx(L, [x * (s.l / 2 - 0.1), s.h + y / 2 + 0.05, -s.p / 2], [0.2, y + 0.2, s.p * (1 - i / 5)], s.c, s.k ?? "platre", undefined, M, undefined, false); }
  if (s.cheminee !== false) { bx(L, [s.l * 0.28, s.h + s.p * 0.44, -s.p * 0.6], [0.6, s.p * 0.5, 0.6], "#A85A42", "brique", undefined, M, undefined, false); }
  tube(L, ...(["-", "+"].map((q) => { const v = [q === "-" ? -s.l / 2 : s.l / 2, s.h, 0.3]; const e = M.elements; return [e[0] * v[0] + e[4] * v[1] + e[8] * v[2] + e[12], e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + e[13], e[2] * v[0] + e[6] * v[1] + e[10] * v[2] + e[14]] as V3; }) as [V3, V3]), 0.13, "#6A6E76", "metal");
  const n = Math.max(2, Math.round(s.l / 2.3)), et = s.etages ?? Math.max(1, Math.floor(s.h / 3.3));
  let id = 0;
  for (let e = 0; e < et; e++) for (let i = 0; i < n; i++) {
    const x = -s.l / 2 + (s.l * (i + 0.5)) / n, y = 1.9 + e * (s.h / et), f = s.lum?.(id++) ?? 0;
    if (e === 0 && i === Math.floor(n / 2)) {
      bx(L, [x, 1.65, 0.03], [1.5, 3.3, 0.12], s.porte ?? "#6A3A2A", "bois", undefined, M, undefined, false);
      bx(L, [x, 3.36, 0.06], [1.8, 0.16, 0.24], "#E8E0D0", "pierre", undefined, M, undefined, false);
      bx(L, [x, 0.08, 0.4], [1.9, 0.16, 0.8], "#A8A49A", "pierre", undefined, M, undefined, "marche");
      sp(L, [x + 0.55, 1.5, 0.12], [0.13, 0.13, 0.13], "#D8B44A", "metal", undefined, M);
      continue;
    }
    bx(L, [x, y, 0.02], [1.1, 1.35, 0.08], f > 0.05 ? "#FFD080" : "#3A4656", f > 0.05 ? "lum" : "lisse", undefined, M, 0.4 + 1.5 * f, false);
    for (const [dx, dy, a, b] of [[0, 0, 0.07, 1.35], [0, 0.1, 1.1, 0.07], [-0.56, 0, 0.1, 1.45], [0.56, 0, 0.1, 1.45], [0, 0.7, 1.25, 0.1]]) bx(L, [x + dx, y + dy, 0.07], [a, b, 0.09], "#F0EADC", "bois", undefined, M, undefined, false);
    bx(L, [x, y - 0.74, 0.14], [1.4, 0.11, 0.3], "#D8D0C0", "pierre", undefined, M, undefined, false);
    if (s.volets) for (const q of [-1, 1]) { bx(L, [x + q * 0.92, y, 0.09], [0.58, 1.42, 0.08], s.volets, "bois", undefined, M, undefined, false); for (let k = 0; k < 5; k++) bx(L, [x + q * 0.92, y - 0.5 + k * 0.25, 0.14], [0.46, 0.05, 0.03], nuance(s.volets, 0.8), "bois", undefined, M, undefined, false); }
  }
}
/** Pancarte sur poteau (texte à l'avant). */
export function pancarte(L: ListeO, p: V3, ry: number, s: [number, number], tex: THREE.Texture, h = 2.6): void {
  const M = repere(p, ry);
  for (const x of [-1, 1]) cy(L, [x * s[0] * 0.36, h / 2, -0.07], [0.12, h + s[1] * 0.5, 0.12], "#6A6E76", "metal", undefined, M, undefined, "poteau");
  bx(L, [0, h, 0], [s[0] + 0.12, s[1] + 0.12, 0.09], "#E8E4DA", "tole", undefined, M, undefined, "pancarte");
  pq(L, [0, h, 0.05], [s[0], s[1]], tex, { M, rug: 0.5 });
}

// ------------------------------------------------------------------ La vie : particules et effets (tous fonctions de T)
export type Zone3 = { c: V3; s: V3 };
const boucle = (x: number) => x - Math.floor(x);
/** Grains de poussière qui flottent dans un rai de lumière. */
export function poussiere(L: ListeO, T: number, z: Zone3, n = 40, c = "#FFE8C0", lum = 1.1): void {
  for (let i = 0; i < n; i++) {
    const u = boucle(alea(i * 3) + T * 0.012 * (0.5 + alea(i))), v = boucle(alea(i * 5) - T * 0.02 * (0.3 + alea(i * 7))), w = boucle(alea(i * 11) + T * 0.009);
    const e = 0.012 + 0.016 * alea(i * 13), k = Math.sin(PI * u) * Math.sin(PI * v);
    if (k < 0.1) continue;
    bx(L, [z.c[0] + (u - 0.5) * z.s[0] + 0.1 * Math.sin(T * 0.7 + i), z.c[1] + (v - 0.5) * z.s[1], z.c[2] + (w - 0.5) * z.s[2]], [e, e, e], c, "lum", [i, i * 2, 0], null, lum * k, false);
  }
}
/** Volutes de vapeur ou de fumée (halos tournés vers la caméra). */
export function vapeur(L: ListeO, p: V3, T: number, cam: V3, o: { n?: number; h?: number; r?: number; force?: number; vite?: number; c?: THREE.Texture } = {}): void {
  const n = o.n ?? 5, h = o.h ?? 0.9, r = o.r ?? 0.35;
  for (let i = 0; i < n; i++) {
    const u = boucle(i / n + T * (o.vite ?? 0.35));
    const q: V3 = [p[0] + Math.sin(T * 1.3 + i * 2 + u * 3) * 0.12 * h * u, p[1] + u * h, p[2]];
    const e = r * (0.4 + u);
    L.p.push({ m: tr(null, q, [0, Math.atan2(cam[0] - q[0], cam[2] - q[2]), 0], [e, e * 1.3, 1]), tex: o.c ?? texHalo(), alpha: true, opac: Math.round((o.force ?? 0.3) * Math.sin(PI * u) * 20) / 20, brut: 0.8 });
  }
}
/** Rai de lumière : lames translucides additives de `a` vers `b`. */
export function rai(L: ListeO, a: V3, b: V3, l: number, cam: V3, force = 0.25): void {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const pen = Math.atan2(b[0] - a[0], -(b[1] - a[1]));
  L.p.push({ m: tr(null, m, [0, Math.atan2(cam[0] - m[0], cam[2] - m[2]), pen], [l * 2, d * 1.7, 1]), tex: texHalo(), alpha: true, additif: true, opac: Math.round(force * 20) / 20, brut: 0.9 });
}
/** Feuilles (ou pétales) qui tombent en tournoyant puis se posent. */
export function feuilles(L: ListeO, T: number, z: Zone3, n = 16, coul = ["#D8893A", "#B8542E", "#E8B84A"], v = 0.7): void {
  for (let i = 0; i < n; i++) {
    const u = boucle(alea(i * 3) + (T * v * (0.7 + 0.5 * alea(i))) / z.s[1]);
    const x = z.c[0] + (alea(i * 5) - 0.5) * z.s[0] + 0.5 * Math.sin(T * 1.2 + i * 2), Z = z.c[2] + (alea(i * 7) - 0.5) * z.s[2] + 0.3 * Math.cos(T + i);
    bx(L, [x, z.c[1] + z.s[1] / 2 - u * z.s[1], Z], [0.17, 0.015, 0.12], coul[i % coul.length], "mat", [Math.sin(T * 2.2 + i) * 0.9, i + T * 1.4, Math.cos(T * 1.8 + i) * 0.7], null, undefined, false);
  }
}
export function pluie(L: ListeO, T: number, z: Zone3, n = 160, c = "#CFE4FF", vent = 0.12, v = 13): void {
  for (let i = 0; i < n; i++) {
    const u = boucle(alea(i * 3) + (T * v * (0.85 + 0.3 * alea(i))) / z.s[1]), y = z.s[1] / 2 - u * z.s[1];
    bx(L, [z.c[0] + (alea(i * 5) - 0.5) * z.s[0] - vent * y, z.c[1] + y, z.c[2] + (alea(i * 7) - 0.5) * z.s[2]], [0.018, 0.5, 0.018], c, "lum", [0, 0, vent], null, 0.75, false);
  }
}
/** Couronnes d'éclaboussures là où la pluie touche le sol. */
export function impacts(L: ListeO, T: number, z: Zone3, n = 26, c = "#CFE4FF"): void {
  for (let i = 0; i < n; i++) {
    const k = T * 3.2 + alea(i) * 7, u = k - Math.floor(k), g = Math.floor(k) * 13 + i;
    const x = z.c[0] + (alea(g) - 0.5) * z.s[0], Z = z.c[2] + (alea(g * 3) - 0.5) * z.s[2];
    for (let q = 0; q < 4; q++) { const a = q * 1.57 + i; bx(L, [x + Math.sin(a) * 0.22 * u, z.c[1] + 0.5 * u * (1 - u), Z + Math.cos(a) * 0.22 * u], [0.03, 0.05, 0.03], c, "lum", undefined, null, 0.8 * (1 - u), false); }
  }
}
export function neige(L: ListeO, T: number, z: Zone3, n = 120, v = 1.1): void {
  for (let i = 0; i < n; i++) {
    const u = boucle(alea(i * 3) + (T * v * (0.7 + 0.6 * alea(i))) / z.s[1]), e = 0.035 + 0.04 * alea(i * 9);
    bx(L, [z.c[0] + (alea(i * 5) - 0.5) * z.s[0] + 0.35 * Math.sin(T * 0.8 + i), z.c[1] + z.s[1] / 2 - u * z.s[1], z.c[2] + (alea(i * 7) - 0.5) * z.s[2]], [e, e, e], "#FFFFFF", "lum", [i, i, 0], null, 0.95, false);
  }
}
export type SpecEclats = { n?: number; v?: number; dir?: V3; c?: string[]; k?: Fam; e?: number; sol?: number; g?: number; /** ralenti : 1 = temps réel */ temps?: number; plat?: boolean };
/** Explosion (verre, assiette, confettis, gouttes) : trajectoires balistiques calculées, un rebond, puis les morceaux RESTENT au sol. */
export function eclats(L: ListeO, T: number, t0: number, p: V3, o: SpecEclats = {}): void {
  const t = (T - t0) * (o.temps ?? 1);
  if (t < 0) return;
  const G = 14, s0 = o.sol ?? 0, C = o.c ?? ["#CFE8F0", "#FFFFFF", "#A8D0E0"], e0 = o.e ?? 0.2;
  for (let i = 0; i < (o.n ?? 60); i++) {
    const q = (o.g ?? 0) + i, a = alea(q * 3) * 2 * PI, b = Math.asin(2 * alea(q * 5) - 1), v = (o.v ?? 5) * (0.35 + 0.8 * alea(q * 7)), d = o.dir ?? [0, 0.4, 0];
    const vx = v * (Math.cos(a) * Math.cos(b) + d[0]), vy = v * (Math.sin(b) + d[1]), vz = v * (Math.sin(a) * Math.cos(b) + d[2]), e = e0 * (0.35 + 0.9 * alea(q * 11));
    const h = p[1] - s0 - 0.02, tc = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * G * h))) / G, vr = 0.28 * (G * tc - vy), t2 = tc + (2 * vr) / G;
    const tt = Math.min(t, t2), xz = tt < tc ? tt : tc + (tt - tc) * 0.45;
    const y = tt < tc ? p[1] + vy * tt - (G / 2) * tt * tt : s0 + 0.02 + vr * (tt - tc) - (G / 2) * (tt - tc) ** 2;
    const pose = t >= t2;
    bx(L, [p[0] + vx * xz, Math.max(s0 + 0.012, y), p[2] + vz * xz], [e, o.plat === false ? e : 0.025, e * (0.5 + 0.6 * alea(q * 13))], C[i % C.length], o.k ?? "verre", pose ? [0, a, 0] : [a + tt * (3 + 5 * alea(q)), a, b + tt * 6 * (alea(q * 2) - 0.5)], null, undefined, false);
  }
}
/** Gouttes projetées (eau, peinture) : sphères étirées par la vitesse, elles disparaissent au sol. */
export function gouttes(L: ListeO, T: number, t0: number, p: V3, o: { n?: number; v?: number; dir?: V3; c?: string; e?: number; sol?: number; g?: number; duree?: number } = {}): void {
  const G = 14;
  for (let i = 0; i < (o.n ?? 40); i++) {
    const q = (o.g ?? 0) + i, t = T - t0 - alea(q * 17) * (o.duree ?? 0.12);
    if (t < 0) continue;
    const a = alea(q * 3) * 2 * PI, v = (o.v ?? 4) * (0.4 + 0.7 * alea(q * 7)), d = o.dir ?? [0, 1, 0], k = 0.45;
    const y = p[1] + v * (d[1] + k * (alea(q * 5) - 0.3)) * t - (G / 2) * t * t;
    if (y < (o.sol ?? 0)) continue;
    const e = (o.e ?? 0.1) * (0.4 + 0.8 * alea(q * 11));
    sp(L, [p[0] + v * (d[0] + k * Math.cos(a)) * t, y, p[2] + v * (d[2] + k * Math.sin(a)) * t], [e, e * 1.35, e], o.c ?? "#9AD8F4", "lisse");
  }
}
/** Avant-plan : position à `dist` u devant la caméra, à l'écran (u, v) de −1 à 1 ; à remplir d'un objet qui sera flou. */
export function devant(cam: { pos: V3; look: V3; fov: number }, u: number, v: number, dist: number, aspect = 9 / 16): V3 {
  const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], l = Math.hypot(...f);
  const n: V3 = [f[0] / l, f[1] / l, f[2] / l], r0 = Math.hypot(n[0], n[2]) || 1, d: V3 = [-n[2] / r0, 0, n[0] / r0];
  const h: V3 = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], k = Math.tan((cam.fov * PI) / 360) * dist;
  return [cam.pos[0] + n[0] * dist + d[0] * u * k * aspect + h[0] * v * k, cam.pos[1] + n[1] * dist + h[1] * v * k, cam.pos[2] + n[2] * dist + d[2] * u * k * aspect + h[2] * v * k];
}
