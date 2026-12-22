/** « Règle n°20 » (cava) — petits outils : déplacement sur place à pas posés, os d'un acteur, mémoire. PUR. */
import type { ListeO } from "../atelier/dessin";
import { PI, borne, debout, lisse, mel, pt, type M4, type Pose, type V3 } from "../fleurs/poses";
import { jambeVers, melAngle, plante, respire, squelette } from "../physique/mouvement";

export const memo = (f: () => ListeO): (() => ListeO) => { let L: ListeO | undefined; return () => (L ??= f()); };
export const mv = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Direction (lacet) de a vers b. */
export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Point du repère d'un os (monde). */
export const os = (sq: Record<string, unknown>, nom: string, p: V3 = [0, 0, 0]): V3 => pt(sq[nom] as M4, p);
/** Debout, pieds plantés, respiration ; `haut` remplace le haut du corps. */
export const tient = (T: number, p: V3, ry: number, ech: number, haut: Partial<Pose> = {}, g = 0, fort = 0): Pose => plante(p, ry, ech, { ...respire({ ...debout(T, g), y: -0.015 }, T, g, fort), ...haut, y: -0.015 + (haut.y ?? 0) });
/**
 * Petit déplacement (recul, pas en avant, pivot) à PAS POSÉS : le corps glisse de `a` à `b` pendant qu'un pied puis l'autre se lèvent et se posent.
 * L'orientation peut changer (`ry0` → `ry1`). `n` = nombre de pas (2 par défaut ; plus pour > 0,8 u).
 */
export function pas(T: number, a: V3, b: V3, ry0: number, ry1: number, t0: number, t1: number, ech: number, haut: Partial<Pose> = {}, g = 0, n = 2, premier: 1 | -1 = 1): { p: V3; ry: number; pose: Pose } {
  const u = borne((T - t0) / (t1 - t0)), k = lisse(u), p = mv(a, b, k), ry = melAngle(ry0, ry1, k);
  if (u <= 0 || u >= 1) { const q = u <= 0 ? a : b, r = u <= 0 ? ry0 : ry1; return { p: q, ry: r, pose: tient(T, q, r, ech, haut, g) }; }
  const repos = (f: number, c: number): V3 => { const q = mv(a, b, f), r = melAngle(ry0, ry1, f); return [q[0] + Math.cos(r) * 0.23 * ech * c, q[1], q[2] - Math.sin(r) * 0.23 * ech * c]; };
  // chaque pied a ses propres appuis : le premier vole aux pas pairs, l'autre aux impairs
  const pied = (c: 1 | -1): V3 => {
    const dec = c === premier ? 0 : 1;
    let f0 = 0, f1 = 0, v = 0;
    for (let i = dec; i < n; i += 2) {
      const ta = i / n, tb = (i + 0.94) / n, but = i + 2 >= n ? 1 : (i + 1.5) / n;
      if (u >= tb) { f0 = f1 = but; v = 0; } else if (u > ta) { f1 = but; v = (u - ta) / (tb - ta); break; } else break;
    }
    if (n < 2 && dec) f0 = f1 = 0;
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
