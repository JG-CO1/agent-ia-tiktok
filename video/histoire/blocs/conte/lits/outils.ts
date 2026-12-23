/** « Règle n°24 » (lits) — petits outils : vecteurs, mémoire, corps posé SUR un lit qui vole (squelette calculé dans le repère du lit). PUR. */
import * as THREE from "three";
import { nuance } from "../atelier/decors";
import { bx, sp, type ListeO } from "../atelier/dessin";
import { acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { PI, borne, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { saisir, squelette } from "../physique/mouvement";

export type SqP = ReturnType<typeof squelette>;
export const memo = (f: () => ListeO): (() => ListeO) => { let L: ListeO | undefined; return () => (L ??= f()); };
export const mv = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Place d'un corps dans le repère d'un lit : pieds, lacet, bascule. */
export type Loc = { p: V3; ry?: number; rx?: number };
export const emporte = (M: M4, sq: SqP): SqP => Object.fromEntries(Object.entries(sq).map(([k, m]) => [k, (m as M4).clone().premultiply(M)])) as unknown as SqP;
/** Avant-bras dirigés vers un point du repère du BUSTE (le coude du squelette ne plie que vers l'avant : bras croisés, mains jointes). */
export type AvB = { g?: V3; d?: V3; k?: number; /** les coudes rentrent vers le ventre */ r?: number };
export type OptA = Partial<ActeurM> & { mains?: { g?: V3; d?: V3 }; kMains?: number; av?: AvB };
export const CR = (k = 1): AvB => ({ g: [-0.5, 0.52, 0.5], d: [0.5, 0.72, 0.66], k, r: 0.2 });
export const FR = (k = 1): AvB => ({ g: [-0.5, 0.68, 0.48], d: [0.5, 0.86, 0.62], k, r: 0.2 });
export const PRIE = (k = 1): AvB => ({ g: [0.1, 0.82, 0.86], d: [-0.1, 0.82, 0.86], k });
function dirige(sq: SqP, a: AvB): SqP {
  const r = { ...sq }, inv = sq.torse.clone().invert(), k = a.k ?? 1; if (k < 0.01) return sq;
  for (const [n, c] of [["coudeG", a.g], ["coudeD", a.d]] as Array<["coudeG" | "coudeD", V3 | undefined]>) {
    if (!c) continue; const m = inv.clone().multiply(sq[n]), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s); p.x -= Math.sign(p.x) * (a.r ?? 0) * k;
    const y = p.clone().sub(new THREE.Vector3(...c)).normalize(), z = new THREE.Vector3(0, 0.55, 1); z.addScaledVector(y, -z.dot(y)).normalize(); const x = new THREE.Vector3().crossVectors(y, z);
    q.slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), k); r[n] = sq.torse.clone().multiply(new THREE.Matrix4().compose(p, q, s));
  }
  return r;
}
/** Personnage posé sur (ou accroché à) un lit de repère `M` et de lacet `ryL`. Les points de `mains` sont dans le repère du lit. */
export function sur(id: string, M: M4, ryL: number, loc: Loc, ech: number, pose: Pose, style: Style, face: Face, o: OptA = {}): ActeurM {
  const { mains, kMains, av, ...r } = o, ry = loc.ry ?? 0, rx = loc.rx ?? 0;
  const q = mains ? saisir(loc.p, ry, ech, pose, mains, kMains ?? 1, rx) : pose;
  return acteur(id, pt(M, loc.p), ryL + ry, ech, q, style, face, { posture: "assis", ...r, sq: emporte(M, av ? dirige(squelette(loc.p, ry, q, ech, rx), av) : squelette(loc.p, ry, q, ech, rx)), etat: { enLair: true, saisit: ["montant", "panneau-lit", "barreau", "longeron"], ...(r.etat ?? {}) } });
}
/** Assis sur une assise à `h` (repère du lit, pieds de la pose à y = 0), jambes pendantes. */
export const assisBord = (T: number, h: number, ech: number, haut: Partial<Pose> = {}, g = 0): Pose => {
  const r = Math.sin(T * 1.6 + g), b = Math.sin(T * 1.9 + g);
  return { y: h / ech + 0.23 - 0.95 + 0.006 * r, torse: 0.05 + 0.012 * r, tete: [0, 0, 0], jg: [-1.48, 0.05, 1.42 + 0.1 * b], jd: [-1.48, 0.05, 1.42 - 0.1 * b], bg: [-0.5, 0.06, -0.8], bd: [-0.5, 0.06, -0.8], ...haut };
};
/** Assis en tailleur (jambes repliées sous lui). */
export const tailleur = (T: number, h: number, ech: number, haut: Partial<Pose> = {}, g = 0): Pose => ({ ...assisBord(T, h, ech, {}, g), y: h / ech + 0.24 - 0.95, jg: [-1.42, 0.62, 2.28], jd: [-1.42, 0.62, 2.28], ...haut });
/** Assis jambes allongées. */
export const allonge = (T: number, h: number, ech: number, haut: Partial<Pose> = {}, g = 0): Pose => ({ ...assisBord(T, h, ech, {}, g), y: h / ech + 0.22 - 0.95, jg: [-1.54, 0.03, 0.03], jd: [-1.54, 0.03, 0.03], ...haut });
/** À plat ventre, buste relevé (`lev`), tête droite. `ech` = taille ; la poitrine touche la couette de hauteur `h`. */
export const ventre = (lev: number, tete: V3 = [0, 0, 0], haut: Partial<Pose> = {}): Pose => ({ y: 0, torse: -lev, tete: [tete[0], -(PI / 2 - lev) * 0.86 + tete[1], tete[2]], jg: [0.05, 0.03, 0.1], jd: [0.05, 0.03, 0.1], bg: [-1.2, 0.2, -0.8], bd: [-1.2, 0.2, -0.8], ...haut });
/** Couché sur le dos, tête un peu relevée par l'oreiller. */
export const dos = (T: number, haut: Partial<Pose> = {}, g = 0): Pose => { const r = Math.sin(T * 1.5 + g) * 0.02; return { y: 0, torse: 0.1 + r, tete: [0, 0.12, 0], jg: [0, 0.03, 0.02], jd: [0, 0.03, 0.02], bg: [0.02, 0.05, -0.1], bd: [0.02, 0.05, -0.1], ...haut }; };
export const CROISE: { bg: Mb; bd: Mb } = { bg: [-0.72, -0.2, -1.4], bd: [-0.92, -0.2, -1.4] };
/** Bras serrés contre soi (froid). */
export const SERRE: { bg: Mb; bd: Mb } = { bg: [-0.82, -0.22, -1.6], bd: [-1.02, -0.22, -1.6] };

// ------------------------------------------------------------------ Le pyjama à fusées : même tissu pour les deux frères
/** Petite fusée cousue, à plat sur une face de tissu (repère `M`, centre `p`, taille `e`, penchée de `a`). */
function fusee(L: ListeO, M: M4, p: V3, r: V3, e: number, c: string): void {
  const Q = tr(M, p, r);
  bx(L, [0, 0, 0], [0.42 * e, 0.8 * e, 0.03], c, "tissu", undefined, Q, undefined, false);
  bx(L, [0, 0.42 * e, 0], [0.3 * e, 0.3 * e, 0.026], "#FF5A3C", "tissu", [0, 0, PI / 4], Q, undefined, false);
  for (const s of [-1, 1]) bx(L, [s * 0.26 * e, -0.34 * e, 0], [0.2 * e, 0.26 * e, 0.024], "#FF5A3C", "tissu", [0, 0, s * -0.5], Q, undefined, false);
  sp(L, [0, 0.12 * e, 0.014], [0.2 * e, 0.2 * e, 0.02], "#7AD0F0", "mat", undefined, Q);
  bx(L, [0, -0.52 * e, 0], [0.18 * e, 0.2 * e, 0.022], "#FFC23A", "tissu", [0, 0, PI / 4], Q, undefined, false);
}
const MOTIFS: Array<[number, number, number, number]> = [[-0.3, 0.3, 0.5, 0.2], [0.27, 0.36, -0.4, 0.21], [-0.27, 0.68, -0.3, 0.17], [0.34, 0.12, 0.7, 0.15], [-0.06 - 0.12, 0.06, -0.8, 0.13]];
export function pyjama(L: ListeO, sq: SqP, court: boolean, bas: string, haut: string): void {
  MOTIFS.forEach(([x, y, a, e], i) => { fusee(L, sq.torse, [x, y, 0.272], [0, 0, a], e, i % 2 ? "#FFF2D0" : "#FFD860"); fusee(L, sq.torse, [-x, y, -0.272], [0, PI, a], e, "#FFF2D0"); });
  for (const [j, s] of [[sq.jambeG, 1], [sq.jambeD, -1]] as Array<[M4, number]>) { fusee(L, j, [0.03 * s, -0.16, 0.226], [0, 0, 0.5 * s], 0.2, "#FFD860"); fusee(L, j, [-0.04 * s, -0.36, 0.226], [0, 0, -0.7 * s], 0.16, "#FFF2D0"); }
  for (const [b, s] of [[sq.brasG, 1], [sq.brasD, -1]] as Array<[M4, number]>) { fusee(L, b, [0, -0.12, 0.232], [0, 0, 0.6 * s], 0.17, "#FFF2D0"); fusee(L, b, [s * 0.222, -0.16, 0.02], [0, s * PI / 2, 0.4], 0.17, "#FFD860"); }
  if (court) { // le pantalon et les manches s'arrêtent bien trop haut
    for (const g of [sq.genouG, sq.genouD]) { bx(L, [0, -0.045, 0], [0.41, 0.17, 0.415], bas, "tissu", undefined, g, undefined, false); bx(L, [0, -0.125, 0], [0.43, 0.045, 0.435], nuance(bas, 0.82), "tissu", undefined, g, undefined, false); }
    for (const k of [sq.coudeG, sq.coudeD]) { bx(L, [0, -0.04, 0], [0.4, 0.16, 0.41], haut, "tissu", undefined, k, undefined, false); bx(L, [0, -0.12, 0], [0.42, 0.045, 0.43], "#FFD860", "tissu", undefined, k, undefined, false); }
  }
}
/** Chaussette épaisse (cache la chaussure) ou pied nu. */
export function chaussette(L: ListeO, pied: M4, c: string, bande?: string, nu = false): void {
  const k = nu ? "peau" : "laine";
  bx(L, [0, -0.05, 0.045], [0.485, 0.2, 0.74], c, k, undefined, pied, undefined, false);
  bx(L, [0, 0.07, -0.05], [0.45, 0.16, 0.47], c, k, undefined, pied, undefined, false);
  if (nu) for (let i = 0; i < 5; i++) bx(L, [-0.18 + 0.09 * i, -0.07, 0.42], [0.082, 0.12, 0.09], nuance(c, 1.03), "peau", undefined, pied, undefined, false);
  if (bande) { bx(L, [0, -0.05, 0.17], [0.495, 0.205, 0.1], bande, k, undefined, pied, undefined, false); bx(L, [0, -0.05, 0.39], [0.495, 0.205, 0.1], bande, k, undefined, pied, undefined, false); bx(L, [0, 0.12, -0.05], [0.47, 0.07, 0.49], bande, k, undefined, pied, undefined, false); }
}
export { PI, borne, lisse, mel };
