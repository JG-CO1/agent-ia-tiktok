/** « Le p'tit déj » (metro) — petits outils : mémoire, vecteurs, pieds plantés, petits pas posés, doigts, listes décalées. PUR. */
import * as THREE from "three";
import { bx, liste, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { PI, borne, debout, lisse, mel, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { jambeVers, melAngle, plante, respire, squelette } from "../physique/mouvement";

export { PI, nuance };
export const N = false as const;
export type SqP = ReturnType<typeof squelette>;
export const memo = (f: () => ListeO): (() => ListeO) => { let L: ListeO | undefined; return () => (L ??= f()); };
export const mv = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Opacité arrondie (un matériau par valeur : peu de valeurs). */
export const op = (x: number) => Math.round(borne(x) * 20) / 20;
/** Point du repère d'un personnage (pieds + lacet, unités du squelette). */
export const loc = (p: V3, ry: number, ech: number, q: V3): V3 => [p[0] + (q[0] * Math.cos(ry) + q[2] * Math.sin(ry)) * ech, p[1] + q[1] * ech, p[2] + (-q[0] * Math.sin(ry) + q[2] * Math.cos(ry)) * ech];
/** Debout, pieds plantés, respiration ; `haut` remplace le haut du corps. */
export const tient = (T: number, p: V3, ry: number, ech: number, haut: Partial<Pose> = {}, g = 0, fort = 0): Pose => plante(p, ry, ech, { ...respire({ ...debout(T, g), y: -0.015 }, T, g, fort), ...haut, y: -0.015 + (haut.y ?? 0) });
/** Petit déplacement à PAS POSÉS de `a` à `b` (`n` pas). */
export function pas(T: number, a: V3, b: V3, ry0: number, ry1: number, t0: number, t1: number, ech: number, haut: Partial<Pose> = {}, g = 0, n = 2, premier: 1 | -1 = 1): { p: V3; ry: number; pose: Pose } {
  const u = borne((T - t0) / (t1 - t0)), k = lisse(u), p = mv(a, b, k), ry = melAngle(ry0, ry1, k);
  if (u <= 0 || u >= 1) { const q = u <= 0 ? a : b, r = u <= 0 ? ry0 : ry1; return { p: q, ry: r, pose: tient(T, q, r, ech, haut, g) }; }
  const repos = (f: number, c: number): V3 => { const q = mv(a, b, f), r = melAngle(ry0, ry1, f); return [q[0] + Math.cos(r) * 0.23 * ech * c, q[1], q[2] - Math.sin(r) * 0.23 * ech * c]; };
  const pied = (c: 1 | -1): V3 => {
    const dec = c === premier ? 0 : 1; let f0 = 0, f1 = 0, v = 0;
    for (let i = dec; i < n; i += 2) { const ta = i / n, tb = (i + 0.94) / n, but = i + 2 >= n ? 1 : (i + 1.5) / n; if (u >= tb) { f0 = f1 = but; v = 0; } else if (u > ta) { f1 = but; v = (u - ta) / (tb - ta); break; } else break; }
    if (n < 2 && dec) f0 = f1 = 0;
    const q = mv(repos(f0, c), repos(f1, c), lisse(v)); return [q[0], q[1] + Math.sin(PI * v) * 0.11 * ech, q[2]];
  };
  const G = pied(1), D = pied(-1);
  const r = Math.min(0.62, Math.max(...[G, D].map((q, i) => { const c = i ? -1 : 1; return Math.hypot(q[0] - p[0] - Math.cos(ry) * 0.23 * ech * c, q[2] - p[2] + Math.sin(ry) * 0.23 * ech * c); })) / ech);
  const pose: Pose = { ...respire({ ...debout(T, g) }, T, g), ...haut, y: -0.02 - (0.945 - Math.sqrt(0.945 * 0.945 - r * r)) + (haut.y ?? 0), pg: 0, pd: 0 };
  const sq = squelette(p, ry, pose, ech); pose.jg = jambeVers(sq, "g", G); pose.jd = jambeVers(sq, "d", D);
  return { p, ry, pose };
}
/** Quatre doigts en deux phalanges (repère du coude ; `s` = +1 main gauche). `pli` 0 = tendus, 1 = poing. */
export function doigts(L: ListeO, M: M4, s: number, peau: string, pli = 0.35): void {
  for (let i = 0; i < 4; i++) {
    const A = tr(M, [0, -0.5, -0.113 + i * 0.08], [0, 0, -s * pli * 0.8]);
    bx(L, [0, -0.055, 0], [0.16, 0.13, 0.071], peau, "peau", undefined, A, undefined, N);
    const B = tr(A, [0, -0.112, 0], [0, 0, -s * pli * 1.1]);
    bx(L, [0, -0.04, 0], [0.145, 0.1, 0.066], nuance(peau, 0.985), "peau", undefined, B, undefined, N);
  }
}
export const main = (sq: SqP, c: "g" | "d", p: V3 = [0, -0.5, 0.05]): V3 => pt(c === "g" ? sq.coudeG : sq.coudeD, p);
/** Recopie une liste, décalée de `x` le long de la voie, ou basculée par `M`. */
export function decale(L: ListeO, src: ListeO, x: number, M?: M4): void {
  const D = M ?? new THREE.Matrix4().makeTranslation(x, 0, 0);
  if (!M && Math.abs(x) < 1e-6) { for (const k of ["b", "c", "s"] as const) for (const q of src[k]) L[k].push(q); for (const q of src.p) L.p.push(q); return; }
  for (const k of ["b", "c", "s"] as const) for (const q of src[k]) L[k].push({ ...q, m: q.m.clone().premultiply(D) });
  for (const q of src.p) L.p.push({ ...q, m: q.m.clone().premultiply(D) });
}
/** Toutes les couleurs d'une liste assombries (station noire). */
export function sombre(src: ListeO, k: number): ListeO {
  const L = liste();
  for (const f of ["b", "c", "s"] as const) for (const q of src[f]) L[f].push({ ...q, c: q.k === "lum" ? q.c : nuance(q.c, k) });
  for (const q of src.p) L.p.push(q);
  return L;
}
/** Plaque posée par ses axes (x = droite, y = haut, normale = x ∧ y). */
export const base = (c: V3, x: V3, y: V3, l: number, h: number): M4 => {
  const X = new THREE.Vector3(...x).normalize(), Y = new THREE.Vector3(...y).normalize(), Z = new THREE.Vector3().crossVectors(X, Y).normalize();
  return new THREE.Matrix4().makeBasis(X.multiplyScalar(l), Y.multiplyScalar(h), Z).setPosition(...c);
};
