/**
 * Lieu « ponton » : LE bateau jaune (et ses cousins du port). Repère local : +z = l'avant, y = 0 = la ligne d'eau, 1 unité ≈ 0,6 m. PUR.
 *   const M = flotte([x, z], ry, mer(T))     où il est, bercé par la houle ;   barque(L, M, { oeil: 2 })   la coque et ses deux yeux inégaux (le gros à bâbord, +x local) ;
 *   rames(L, M, ph, { … })                   les deux rames, et les deux poignées en points du monde (à donner à `saisir`).
 * Partir : l'avant vers le large, papa debout (z = −1,55) pousse sur les rames, face à la mer. Rentrer : l'avant vers la ville, assis, dos à l'avant : il voit toujours la mer.
 */
import * as THREE from "three";
import { bx, cy, liste, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { PI, mel, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { hMer } from "../../../plage/monde";
import { oeil, type Mer } from "../../commun";

/** Pose les pièces de `src` (dessinées une fois, en repère local) dans le repère `M`. */
export function placer(L: ListeO, src: ListeO, M: M4): void { for (const k of ["b", "c", "s"] as const) for (const x of src[k]) L[k].push({ ...x, m: M.clone().multiply(x.m) }); for (const x of src.p) L.p.push({ ...x, m: M.clone().multiply(x.m) }); }

// ------------------------------------------------------------------ La coque : bordés posés entre des couples
/** Couples, de l'arrière à l'avant : [z, demi-largeur en haut, hauteur du plat-bord]. L'avant est rond, presque plat : on y voit les deux yeux à la fois. */
const COUPLES: V3[] = [[-2.75, 0.74, 0.88], [-1.9, 0.95, 0.82], [-0.6, 1.07, 0.78], [0.7, 1.05, 0.8], [1.75, 0.92, 0.88], [2.7, 0.14, 1.06]];
/** Dessus du plancher et dessus des bancs (repère local). */
export const FOND = 0.14, BANC = 0.62, BANCS_Z = [-2.35, 0, 1.4] as const;
/** Les tolets : devant le rameur assis au milieu (dos à l'avant) comme devant celui qui pousse debout, derrière eux (face à l'avant). */
export const TOLETS = -0.72;
export const LONG = 5.6;
const BAS = -0.3;
const bord = (i: number, s: number, v: number): V3 => { const [z, w, y] = COUPLES[i]; return [s * w * mel(0.58, 1, v ** 0.7), mel(BAS, y, v), z]; };
const V = (p: V3) => new THREE.Vector3(...p);
/** Repère d'un panneau A-B (bas), D-C (haut) : x = longueur, y = hauteur, z = dehors. */
function base(A: V3, B: V3, C: V3, D: V3, dehors: V3): { M: M4; l: number; h: number } {
  const a = V(A), b = V(B), c = V(C), d = V(D), o = a.clone().add(b).add(c).add(d).multiplyScalar(0.25), x = b.clone().add(c).sub(a).sub(d), y = c.clone().add(d).sub(a).sub(b), l = x.length() / 2, h = y.length() / 2;
  x.normalize(); let z = x.clone().cross(y).normalize(); if (z.dot(V(dehors)) < 0) { x.negate(); z = z.negate(); } const u = z.clone().cross(x).normalize();
  return { M: new THREE.Matrix4().makeBasis(x, u, z).setPosition(o), l, h };
}
function panneau(L: ListeO, A: V3, B: V3, C: V3, D: V3, dehors: V3, ep: number, c: string, k: Fam, nom: string | false = false): void { const q = base(A, B, C, D, dehors); bx(L, [0, 0, 0], [q.l * 1.03, q.h * 1.04, ep], c, k, undefined, q.M, undefined, nom); }
const RANGS = 4;
export type SpecBarque = { c?: string; bas?: string; liston?: string; /** 0 : pas encore peint ; 1 : le petit œil seul ; 2 : les deux */ oeil?: 0 | 1 | 2; /** mât et voile ferlée (les autres bateaux du port) */ mat?: boolean; charge?: boolean };
const memo = new Map<string, ListeO>();
function modele(o: SpecBarque): ListeO {
  const cle = JSON.stringify(o), vu = memo.get(cle); if (vu) return vu;
  const L = liste(), c = o.c ?? "#F2C21E", bas = o.bas ?? "#C2452F", li = o.liston ?? "#D8941A", int = "#C89A5E";
  for (const s of [-1, 1]) for (let i = 0; i < COUPLES.length - 1; i++) {
    const n = COUPLES[i + 1][0] - COUPLES[i][0], dw = COUPLES[i + 1][1] - COUPLES[i][1], de: V3 = [s * n, 0, -dw];
    for (let r = 0; r < RANGS; r++) { const v0 = r / RANGS, v1 = (r + 1) / RANGS; panneau(L, bord(i, s, v0), bord(i + 1, s, v0), bord(i + 1, s, v1), bord(i, s, v1), de, 0.075, r === 0 ? bas : c, "bois"); }
    const a = bord(i, s, 1), b = bord(i + 1, s, 1); tube(L, [a[0], a[1] + 0.02, a[2]], [b[0], b[1] + 0.02, b[2]], 0.13, li, "bois"); sp(L, [b[0], b[1] + 0.02, b[2]], [0.13, 0.13, 0.13], li, "bois");
    tube(L, bord(i, s, 0.5), bord(i + 1, s, 0.5), 0.05, li, "bois");
    if (i > 0) bx(L, [s * (COUPLES[i][1] - 0.13), 0.36, COUPLES[i][0]], [0.07, 0.72, 0.08], int, "bois", [0, 0, -s * 0.22], null, undefined, false); // membrures
  }
  for (let r = 0; r < RANGS; r++) { const v0 = r / RANGS, v1 = (r + 1) / RANGS; panneau(L, bord(0, -1, v0), bord(0, 1, v0), bord(0, 1, v1), bord(0, -1, v1), [0, 0, -1], 0.08, r === 0 ? bas : c, "bois"); } // tableau arrière
  for (const [z, w, l] of [[-1.8, 1.4, 1.8], [0, 1.7, 1.9], [1.4, 1.4, 1.1]]) bx(L, [0, FOND - 0.04, z], [w, 0.08, l], int, "parquet", undefined, null, undefined, "plancher");
  bx(L, [0, BAS + 0.02, -0.4], [1.1, 0.1, 4.6], bas, "bois", undefined, null, undefined, false); bx(L, [0, BAS - 0.14, -0.2], [0.13, 0.28, 5.0], bas, "bois", undefined, null, undefined, false); // fond, quille
  bx(L, [0, 0.42, 2.76], [0.17, 1.62, 0.2], li, "bois", [0.07, 0, 0], null, undefined, false); sp(L, [0, 1.25, 2.82], [0.24, 0.2, 0.24], li, "bois"); // étrave
  BANCS_Z.forEach((z, i) => bx(L, [0, BANC - 0.04, z], [[1.5, 1.96, 1.72][i], 0.08, 0.46], "#E0B878", "bois", undefined, null, undefined, "banc"));
  for (const s of [-1, 1]) for (const z of [TOLETS]) { cy(L, [s * 1.07, 0.88, z], [0.05, 0.2, 0.05], "#8A9098", "metal", undefined, null, undefined, false); cy(L, [s * 1.07, 0.98, z], [0.13, 0.05, 0.13], "#8A9098", "metal", undefined, null, undefined, false); } // tolets
  for (let i = 0; i < 3; i++) cy(L, [0.3, FOND + 0.05 + 0.07 * i, 2.02], [0.42 - 0.05 * i, 0.07, 0.42 - 0.05 * i], "#D8C49A", "laine", undefined, null, undefined, false); // cordage lové à l'avant
  if (o.oeil) for (const s of [-1, 1]) { if (s > 0 && o.oeil < 2) continue; const i = COUPLES.length - 2, q = base(bord(i, s, 0.4), bord(i + 1, s, 0.4), bord(i + 1, s, 1), bord(i, s, 1), [s, 0, 0.8]); oeil(L, [s * -0.05, 0, 0.05], s > 0 ? 0.62 : 0.4, undefined, q.M); }
  if (o.mat) { cy(L, [0, 2.1, 0.75], [0.13, 4.2, 0.13], "#9A6A3E", "bois", undefined, null, undefined, false); cy(L, [0, 1.65, -0.45], [0.09, 2.5, 0.09], "#9A6A3E", "bois", [PI / 2 - 0.06, 0, 0], null, undefined, false); for (let i = 0; i < 5; i++) cy(L, [0, 1.74 + 0.012 * i, -1.4 + i * 0.5], [0.24, 0.46, 0.24], "#F0E8D4", "tissu", [PI / 2 - 0.06, 0, 0], null, undefined, false); tube(L, [0, 4.1, 0.75], [0, 1.2, 2.8], 0.025, "#D8C49A"); tube(L, [0, 4.1, 0.75], [0, 0.95, -2.7], 0.025, "#D8C49A"); }
  if (o.charge) { bx(L, [-0.32, FOND + 0.2, -1.5], [0.6, 0.4, 0.5], "#A8743E", "bois", [0, 0.2, 0], null, undefined, false); sp(L, [0.35, FOND + 0.2, -1.55], [0.42, 0.4, 0.42], "#E8703A", "lisse"); sp(L, [-0.32, FOND + 0.42, -1.5], [0.5, 0.2, 0.4], "#3E7A72", "laine"); }
  memo.set(cle, L); return L;
}
export const barque = (L: ListeO, M: M4, o: SpecBarque = {}): void => placer(L, modele(o), M);
/** Un bateau posé sur l'eau `m` en [x, z], l'avant vers `ry` : hauteur, tangage et roulis de la houle (`mou` = part du mouvement gardée). */
export function flotte([x, z]: [number, number], ry: number, m: Mer, mou = 0.55, e = 1): M4 {
  const s = Math.sin(ry), c = Math.cos(ry), h = (a: number, b: number) => hMer(x + s * a * e + c * b * e, z + c * a * e - s * b * e, m).h, av = h(2.1, 0), ar = h(-2.1, 0), g = h(0, 0.9), d = h(0, -0.9), y = (av + ar + g + d + 2 * h(0, 0)) / 6;
  return tr(null, [x, y * mel(mou, 1, m.tempete), z], [-Math.atan2(av - ar, 4.2 * e) * mou, ry, Math.atan2(g - d, 1.8 * e) * mou * 0.6], e, "YXZ");
}
/** Un point du bateau, en monde ; le cap du bateau. */
export const dans = (M: M4, p: V3): V3 => pt(M, p);
export const cap = (M: M4): number => Math.atan2(M.elements[8], M.elements[10]);

// ------------------------------------------------------------------ Les rames
/** Poignées des rames à la phase `ph` (repère local) : dans l'eau de 0 à π (la pelle va vers l'arrière), levées de π à 2π. `rentre` 0..1 : rames levées, immobiles. */
export function poignees(ph: number, o: { rentre?: number } = {}): { g: V3; d: V3; bouts: [V3, V3]; tolets: [V3, V3]; mouille: number } {
  const z0 = TOLETS, r = o.rentre ?? 0, a = 0.46 * Math.cos(ph) * (1 - r), dip = mel(0.2 + 0.15 * Math.sin(ph), 0.02, r), y0 = 0.98;
  const q = (s: number, l: number): V3 => [s * (1.07 + l * Math.cos(a) * Math.cos(dip)), y0 - l * Math.sin(dip), z0 + l * Math.sin(a) * Math.cos(dip)];
  return { g: q(1, -0.86), d: q(-1, -0.86), bouts: [q(1, 2.5), q(-1, 2.5)], tolets: [q(1, 0), q(-1, 0)], mouille: Math.max(0, Math.sin(ph)) * (1 - r) };
}
export function rames(L: ListeO, M: M4, ph: number, o: { rentre?: number } = {}): { g: V3; d: V3; bouts: [V3, V3]; mouille: number } {
  const q = poignees(ph, o), W = (p: V3) => pt(M, p), R = liste();
  ([[q.g, q.bouts[0]], [q.d, q.bouts[1]]] as Array<[V3, V3]>).forEach(([a, b]) => {
    tube(R, a, b, 0.075, "#C8925A", "bois"); const u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...u), m = (k: number): V3 => [a[0] + u[0] * k, a[1] + u[1] * k, a[2] + u[2] * k];
    tube(R, m(0), m(0.07), 0.1, "#5A3A2A", "cuir"); bx(R, m(0.9), [0.62, 0.26, 0.045], "#F4F0E4", "bois", [0, -Math.atan2(u[2], u[0]), Math.asin(u[1] / l)], null, undefined, false); // pelle
  });
  placer(L, R, M);
  return { g: W(q.g), d: W(q.d), bouts: [W(q.bouts[0]), W(q.bouts[1])], mouille: q.mouille };
}
