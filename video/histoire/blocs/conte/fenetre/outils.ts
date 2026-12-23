/** « Règle n°22 » (fenetre) — petits outils : pas posés sur place, mains à doigts, mémoire, vecteurs. PUR. */
import { bx, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { PI, borne, debout, lisse, mel, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { jambeVers, melAngle, plante, respire, squelette } from "../physique/mouvement";

export type SqP = ReturnType<typeof squelette>;
export const memo = (f: () => ListeO): (() => ListeO) => { let L: ListeO | undefined; return () => (L ??= f()); };
export const mv = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Lacet de `a` vers `b`. */
export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Point du repère d'un corps (pieds + lacet). */
export const loc = (p: V3, ry: number, ech: number, q: V3): V3 => [p[0] + (q[0] * Math.cos(ry) + q[2] * Math.sin(ry)) * ech, p[1] + q[1] * ech, p[2] + (-q[0] * Math.sin(ry) + q[2] * Math.cos(ry)) * ech];
export const teteA = (p: V3, ech: number, y = 2.35): V3 => [p[0], p[1] + y * ech, p[2]];
/** Debout, pieds plantés, respiration ; `haut` remplace le haut du corps. */
export const tient = (T: number, p: V3, ry: number, ech: number, haut: Partial<Pose> = {}, g = 0, fort = 0): Pose => plante(p, ry, ech, { ...respire({ ...debout(T, g), y: -0.015 }, T, g, fort), ...haut, y: -0.015 + (haut.y ?? 0) });
/** Petit déplacement à PAS POSÉS de `a` à `b` (`n` pas), avec changement d'orientation. */
export function pas(T: number, a: V3, b: V3, ry0: number, ry1: number, t0: number, t1: number, ech: number, haut: Partial<Pose> = {}, g = 0, n = 2, premier: 1 | -1 = 1): { p: V3; ry: number; pose: Pose } {
  const u = borne((T - t0) / (t1 - t0)), k = lisse(u), p = mv(a, b, k), ry = melAngle(ry0, ry1, k);
  if (u <= 0 || u >= 1) { const q = u <= 0 ? a : b, r = u <= 0 ? ry0 : ry1; return { p: q, ry: r, pose: tient(T, q, r, ech, haut, g) }; }
  const repos = (f: number, c: number): V3 => { const q = mv(a, b, f), r = melAngle(ry0, ry1, f); return [q[0] + Math.cos(r) * 0.23 * ech * c, q[1], q[2] - Math.sin(r) * 0.23 * ech * c]; };
  const pied = (c: 1 | -1): V3 => {
    const dec = c === premier ? 0 : 1;
    let f0 = 0, f1 = 0, v = 0;
    for (let i = dec; i < n; i += 2) {
      const ta = i / n, tb = (i + 0.94) / n, but = i + 2 >= n ? 1 : (i + 1.5) / n;
      if (u >= tb) { f0 = f1 = but; v = 0; } else if (u > ta) { f1 = but; v = (u - ta) / (tb - ta); break; } else break;
    }
    const q = mv(repos(f0, c), repos(f1, c), lisse(v));
    return [q[0], q[1] + Math.sin(PI * v) * 0.11 * ech, q[2]];
  };
  const G = pied(1), D = pied(-1);
  const r = Math.min(0.62, Math.max(...[G, D].map((q, i) => { const c = i ? -1 : 1; return Math.hypot(q[0] - p[0] - Math.cos(ry) * 0.23 * ech * c, q[2] - p[2] + Math.sin(ry) * 0.23 * ech * c); })) / ech);
  const pose: Pose = { ...respire({ ...debout(T, g) }, T, g), ...haut, y: -0.02 - (0.945 - Math.sqrt(0.945 * 0.945 - r * r)) + (haut.y ?? 0), pg: 0, pd: 0 };
  const sq = squelette(p, ry, pose, ech);
  pose.jg = jambeVers(sq, "g", G);
  pose.jd = jambeVers(sq, "d", D);
  return { p, ry, pose };
}
/** Quatre doigts en deux phalanges (repère du coude ; `s` = +1 main gauche). `pli` 0 = tendus, 1 = poing. */
export function doigts(L: ListeO, M: M4, s: number, peau: string, pli: number | number[] = 0.35): void {
  for (let i = 0; i < 4; i++) {
    const q = Array.isArray(pli) ? pli[i] : pli, A = tr(M, [0, -0.5, -0.113 + i * 0.08], [0, 0, -s * q * 0.8]);
    bx(L, [0, -0.055, 0], [0.16, 0.13, 0.071], peau, "peau", undefined, A, undefined, false);
    const B = tr(A, [0, -0.112, 0], [0, 0, -s * q * 1.1]);
    bx(L, [0, -0.04, 0], [0.145, 0.1, 0.066], nuance(peau, 0.985), "peau", undefined, B, undefined, false);
  }
}
/** Point du bras (monde), repère du coude. */
export const avantBras = (sq: SqP, c: "g" | "d", p: V3 = [0, -0.3, 0]): V3 => pt(c === "g" ? sq.coudeG : sq.coudeD, p);
export { PI };
