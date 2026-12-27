/**
 * LE DERNIER PRÉNOM — ce que partagent les scènes jouées (hors combats) : les gens de la ville, la file grise, l'oiseau d'Elma, les ombres sur les murs, la pluie, la lumière. PUR.
 *  citoyen(id, i, p, ry, pose, face, k)   un habitant ; k 0..1 = il devient gris (on lui a pris son prénom)
 *  oiseau(L, c, ry, e, T, k)              l'oiseau : les deux mains croisées par les pouces, les doigts en ailes
 *  ombreMur(L, G, ref, vers, k, z, c)     la liste G projetée sur un mur : le point `ref` (x, y) tombe en `vers`, agrandi `k` fois
 */
import * as THREE from "three";
import { bx, liste, type ListeO } from "../atelier/dessin";
import type { Eclairage, Lampe } from "../atelier/Scene";
import { acteur, personnage, type ActeurM, type Face, type Style } from "../atelier/persos";
import { PI, alea, borne, k01, pt, tr, type Pose, type V3 } from "../fleurs/poses";
import { suit, trajet, type P2, type Trajet } from "../physique/mouvement";
import { HABITS } from "../niveau99/gens";
import { gris } from "../niveau99/persos";
import { contour, miroir } from "./encre";
import type { Cam3 } from "./neon";
import { CYAN, NUIT, ROSE, pluie } from "./rue";
import { FACE } from "./persos";

export function citoyen(id: string, i: number, p: V3, ry: number, pose: Pose, face: Face, k = 0, o: Partial<ActeurM> & { rx?: number; ech?: number } = {}): ActeurM {
  const { ech, ...r } = o, s = HABITS[((i % 12) + 12) % 12], g = (c: string | undefined, h: number): string | undefined => (c === undefined || k < 0.01 ? c : gris(c, borne((k * 1.5 - h) / 0.5))), st = { ...s, peau: g(s.peau, 0.2), poil: g(s.poil, 0), haut: g(s.haut, 0.5), bas: g(s.bas, 0.8), pied: g(s.pied, 1), c2: g(s.c2, 0.5), c3: g(s.c3, 0.4), iris: g(s.iris ?? "#4A3A2A", 0.1) } as Style;
  return acteur(id, p, ry, ech ?? 1, pose, st, face, r);
}
/** La file grise : chacun derrière l'autre, sans prénom au-dessus de la tête. `pts` : le chemin ; `t0` : départ du premier. */
export const chemin = (pts: P2[], t0: number, v: number, n: number, ecart: number): Trajet => trajet(pts, t0 + (n * ecart) / v, v, { arrivee: n * ecart });
export function gens(T: number, J: Trajet[], g0 = 0): ActeurM[] { return J.map((j, n) => { const m = suit(j, T, 1, () => 0, { amp: 0.72, g: n * 1.7 }); return citoyen(`gris${n}`, n * 5 + 1 + g0, m.p, m.ry, { ...m.pose, tete: [0.24, 0, 0] }, FACE.vide, 1, { figurant: true, ech: 0.92 + 0.14 * alea(n * 7 + 3) }); }); }

export function oiseau(L: ListeO, c: V3, ry: number, e: number, T: number, k = 0, bat = 1, noir?: string): void {
  const M = tr(null, c, [0.95, ry, 0], e, "YXZ"), p = noir ?? (k > 0.02 ? gris("#F2C6A2", k) : "#F2C6A2"), f = noir ? "lum" as const : "peau" as const, a = 0.2 + 0.55 * bat * Math.sin(T * 8.5); bx(L, [0, 0.0, -0.02], [0.22, 0.085, 0.4], p, f, undefined, M, noir ? 1 : undefined, false);
  for (const s of [-1, 1]) { const W = tr(M, [s * 0.07, 0, 0], [0, 0, s * a]); for (let j = 0; j < 4; j++) bx(L, [s * (0.3 - 0.025 * Math.abs(j - 1)), 0, -0.2 + 0.13 * j], [0.56 - 0.07 * Math.abs(j - 1.2), 0.075, 0.105], p, f, [0, s * (0.34 - 0.2 * j), 0], W, noir ? 1 : undefined, false); bx(L, [s * 0.05, 0.05, -0.2], [0.1, 0.09, 0.28], p, f, [0, s * 0.5, 0], W, noir ? 1 : undefined, false); }
}
/** Une ombre sur un mur (z = `z`) : bien noire, bordée de la couleur du prénom. */
export function ombreMur(L: ListeO, G: ListeO, ref: [number, number], vers: [number, number], k: number, z: number, c: string, bord = 0.07): void {
  const F = (dz: number): THREE.Matrix4 => new THREE.Matrix4().set(k, 0, 0, vers[0] - k * ref[0], 0, k, 0, vers[1] - k * ref[1], 0, 0, 0.0006, z + dz, 0, 0, 0, 1), A = F(0.02), B = F(0), S = new THREE.Vector3();
  for (const f of ["b", "c", "s"] as const) for (const x of G[f]) { if (x.k === "encre" || x.k === "verre") continue; const e = x.m.elements, q = [Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])], g = Math.max(...q); if (g * k < 0.16) continue; L[f].push({ m: x.m.clone().premultiply(A), c: "#03040C", k: "lum", lum: 1, nom: false } as never); if (g * k > 0.4) L[f].push({ m: x.m.clone().scale(S.set(1 + bord / q[0], 1 + bord / q[1], 1 + bord / q[2])).premultiply(B), c, k: "lum", lum: 1.4, nom: false } as never); }
}
export const silhouetteDe = (a: ActeurM, T: number): ListeO => { const G = liste(); personnage(G, a, T); return G; };
/** Contours, reflets, pluie : le dessin commun à toutes les scènes de la rue. */
export function socle(L: ListeO, P: ActeurM[], T: number, cam: Cam3, o: { pluie?: number; Tp?: number; proche?: number } = {}): void {
  const C = liste(); for (const a of P) personnage(C, a, T); contour(L, C, cam); miroir(L, C);
  if ((o.pluie ?? 1) > 0) pluie(L, o.Tp ?? T, cam, { n: Math.round(620 * (o.pluie ?? 1)), l: 0.95, k: 0.95, vent: [-0.14, 0, 0.05], v: 24 });
}
/** Deux contre-jours de couleur et une douce de face, qui suivent l'action. `k` : la rue s'éteint. */
export function eclaire(x: number, z = 0, k = 1, plus: Lampe[] = [], face = 72): Eclairage { const l: Lampe[] = [{ p: [x - 5, 4.6, -6.4 + z], c: ROSE, i: 120 * k, dd: 20 }, { p: [x + 5, 5.0, -6.2 + z], c: CYAN, i: 120 * k, dd: 20 }, { p: [x, 3.7, 5.2 + z], c: "#F2EEFF", i: face * (0.35 + 0.65 * k), dd: 17 }, ...plus]; return { ...NUIT, soleil: { ...NUIT.soleil, dir: [0.3, 0.75, 0.8], c: "#E2E6FF", i: 2.5 * (0.55 + 0.45 * k) }, hemi: ["#B0BEFF", "#3E4396", 1.15 * (0.6 + 0.4 * k)], lampes: l.slice(0, 6) }; }
export const sommet = (a: ActeurM, h = 0.95): V3 => pt(a.sq.tete, [0, h, 0]);
void k01; void PI;
