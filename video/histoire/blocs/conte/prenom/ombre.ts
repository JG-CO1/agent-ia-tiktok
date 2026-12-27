/**
 * LE DERNIER PRÉNOM — LES OMBRES. PUR. La règle du monde : plus ton ombre est petite, plus tu es fort.
 *  ombre(L, a, T, m)  le corps `a` couché au sol, tout noir, bordé de la couleur de son prénom ; `m` = longueur en mètres d'un corps debout (0,4 = une assiette, 0 = Minuit : rien)
 * Le corps entier est dessiné dans une liste, puis chaque pièce est aplatie par la même matrice (cisaillement vers `LUMIERE`) : l'ombre fait exactement les mêmes gestes que lui.
 */
import * as THREE from "three";
import { cy, liste, type ListeO } from "../atelier/dessin";
import { personnage, type ActeurM } from "../atelier/persos";
import { borne, pt, tr, type V3 } from "../fleurs/poses";

/** Là où part l'ombre : la lumière vient de derrière, à droite (l'enseigne du toit). */
export const LUMIERE: V3 = [-0.82, 0, 0.57];
const V = new THREE.Vector3(), NOIR = "#03040C";
export function ombre(L: ListeO, a: ActeurM, T: number, m: number, o: { c?: string; sol?: number; dir?: V3; bord?: number } = {}): void {
  if (m <= 0.02) return; const G = liste(), d = o.dir ?? LUMIERE, h = 2.95 * a.ech, k = Math.max(0, m - 0.35) / h, s = borne(0.34 + 0.42 * m, 0, 1), c = pt(a.sq.bassin, [0, 0, 0]), p: V3 = [c[0] + k * d[0] * Math.max(0, c[1] - 0.9 * a.ech), 0, c[2] + k * d[2] * Math.max(0, c[1] - 0.9 * a.ech)], y = o.sol ?? 0, w = o.bord ?? 0.09;
  if (m < 1.4) { const r = 0.5 * a.ech * borne(0.75 + m / 2, 0, 1.2), sol = c[1] < 1.05 * a.ech ? 1 : 0; p[0] += 0.26 * d[0] * sol; p[2] += 0.3 * d[2] * sol; cy(L, [p[0], y + 0.03, p[2]], [2 * r, 0.004, 1.7 * r], NOIR, "lum", undefined, null, 1, false); cy(L, [p[0], y + 0.02, p[2]], [2 * r + 0.12, 0.004, 1.7 * r + 0.12], o.c ?? "#8FB4FF", "lum", undefined, null, 1.5, false); if (m < 0.62) return; }
  personnage(G, { ...a, plus: a.plus }, T);
  const F = (h0: number): THREE.Matrix4 => tr(null, [p[0], 0, p[2]], undefined, [s, 1, s]).multiply(tr(null, [-p[0], 0, -p[2]])).multiply(new THREE.Matrix4().set(1, k * d[0], 0, 0, 0, 0.0006, 0, y + h0, 0, k * d[2], 1, 0, 0, 0, 0, 1)), A = F(0.03), B = F(0.02);
  for (const f of ["b", "c", "s"] as const) for (const x of G[f]) {
    if (x.k === "encre" || x.k === "verre") continue; const e = x.m.elements, sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]); if (Math.max(sx, sy, sz) < 0.16) continue;
    L[f].push({ m: x.m.clone().premultiply(A), c: NOIR, k: "lum", lum: 1, nom: false } as never); if (Math.max(sx, sy, sz) > 0.3) L[f].push({ m: x.m.clone().scale(V.set((sx + w) / Math.max(sx, 1e-3), (sy + w) / Math.max(sy, 1e-3), (sz + w) / Math.max(sz, 1e-3))).premultiply(B), c: o.c ?? "#8FB4FF", k: "lum", lum: 1.5, nom: false } as never);
  }
}
