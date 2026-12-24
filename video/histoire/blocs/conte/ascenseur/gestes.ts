/** « Dans cet ascenseur, les boutons, c'est des âges » (ascenseur-ages) — petits outils de pose : pieds plantés, petits pas posés, regard, vitesses. PUR. */
import { PI, borne, debout, lisse, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { jambeVers, melAngle, plante, respire, squelette } from "../physique/mouvement";
export { PI, borne, debout, lisse, mel, mixM, pt, tr };
export type { M4, Mb, Pose, V3 };
export const mv = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vif = (k: number) => 1 - (1 - borne(k)) ** 2.6;
export const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
/** Debout, pieds plantés, respiration ; `haut` remplace le haut du corps ; `ecart` = demi-écart des pieds. */
export const tient = (T: number, p: V3, ry: number, ech: number, haut: Partial<Pose> = {}, g = 0, ecart = 0.23): Pose => plante(p, ry, ech, { ...respire(debout(T, g), T, g), ...haut, y: -0.015 + (haut.y ?? 0) }, ecart);
/** Petit déplacement (ou demi-tour) à PAS POSÉS de `a` à `b` (`n` pas). */
export function pas(T: number, a: V3, b: V3, ry0: number, ry1: number, t0: number, t1: number, ech: number, haut: Partial<Pose> = {}, g = 0, n = 2, ecart = 0.23): { p: V3; ry: number; pose: Pose } {
  const u = borne((T - t0) / (t1 - t0)), k = lisse(u), p = mv(a, b, k), ry = melAngle(ry0, ry1, k);
  if (u <= 0 || u >= 1) { const q = u <= 0 ? a : b, r = u <= 0 ? ry0 : ry1; return { p: q, ry: r, pose: tient(T, q, r, ech, haut, g, ecart) }; }
  const repos = (f: number, c: number): V3 => { const q = mv(a, b, f), r = melAngle(ry0, ry1, f); return [q[0] + Math.cos(r) * ecart * ech * c, q[1], q[2] - Math.sin(r) * ecart * ech * c]; };
  const pied = (c: 1 | -1): V3 => {
    const dec = c === 1 ? 0 : 1; let f0 = 0, f1 = 0, v = 0;
    for (let i = dec; i < n; i += 2) { const ta = i / n, tb = (i + 0.94) / n, but = i + 2 >= n ? 1 : (i + 1.5) / n; if (u >= tb) { f0 = f1 = but; v = 0; } else if (u > ta) { f1 = but; v = (u - ta) / (tb - ta); break; } else break; }
    if (n < 2 && dec) f0 = f1 = 0;
    const q = mv(repos(f0, c), repos(f1, c), lisse(v)); return [q[0], q[1] + Math.sin(PI * v) * 0.11 * ech, q[2]];
  };
  const G = pied(1), D = pied(-1);
  const r = Math.min(0.62, Math.max(...[G, D].map((q, i) => { const c = i ? -1 : 1; return Math.hypot(q[0] - p[0] - Math.cos(ry) * 0.23 * ech * c, q[2] - p[2] + Math.sin(ry) * 0.23 * ech * c); })) / ech);
  const pose: Pose = { ...respire(debout(T, g), T, g), ...haut, y: -0.02 - (0.945 - Math.sqrt(0.945 * 0.945 - r * r)) + (haut.y ?? 0), pg: 0, pd: 0 };
  const sq = squelette(p, ry, pose, ech); pose.jg = jambeVers(sq, "g", G); pose.jd = jambeVers(sq, "d", D);
  return { p, ry, pose };
}
/** Un genou à terre, à hauteur d'enfant. */
export const genou = (T: number, haut: Partial<Pose> = {}, g = 0): Pose => ({ y: -0.43 + 0.01 * h(T, 2, g), torse: 0.05, tete: [0, 0, 0], jg: [-1.52, 0.1, 1.5], jd: [0.08, 0.04, 1.42], bg: [-0.7, 0, -1.0], bd: [-0.6, 0, -1.0], pg: 0, pd: 1.4, ...haut });
/** À genoux, assis sur les talons. */
export const talons = (T: number, haut: Partial<Pose> = {}, g = 0): Pose => ({ y: -0.56 + 0.008 * h(T, 2, g), torse: 0.03, tete: [0, 0, 0], jg: [-0.95, 0.14, 2.45], jd: [-0.95, 0.14, 2.45], bg: [-0.5, 0.02, -0.7], bd: [-0.5, 0.02, -0.7], pg: 1.45, pd: 1.45, ...haut });
export const cligne = (T: number, g = 0): boolean => { const c = T / 3.1 + g; return (c - Math.floor(c)) * 3.1 < 0.12; };
