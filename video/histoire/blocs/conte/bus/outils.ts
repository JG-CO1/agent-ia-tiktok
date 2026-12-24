/** « Le bus » (bus) — petits outils : vecteurs, pieds plantés, petits pas posés, listes déplacées, gant et main ouverte. PUR. */
import * as THREE from "three";
import { bx, liste, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { jambeVers, melAngle, plante, respire, squelette } from "../physique/mouvement";

export { PI, alea, borne, fen, k01, lisse, mel, mixM, nuance, pt, tr };
export type { M4, Mb, Pose, V3 };
export const N = false as const;
export type Sq = ReturnType<typeof squelette>;
export const memo = (f: () => ListeO): (() => ListeO) => { let L: ListeO | undefined; return () => (L ??= f()); };
export const mv = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vif = (k: number) => 1 - (1 - borne(k)) ** 2.4;
/** Opacité arrondie (un matériau par valeur : peu de valeurs). */
export const op = (x: number) => Math.round(borne(x) * 20) / 20;
/** Debout, pieds plantés, respiration ; `haut` remplace le haut du corps. */
export const tient = (T: number, p: V3, ry: number, ech: number, haut: Partial<Pose> = {}, g = 0, fort = 0): Pose => plante(p, ry, ech, { ...respire({ ...debout(T, g), y: -0.015 }, T, g, fort), ...haut, y: -0.015 + (haut.y ?? 0) });
/** Petit déplacement (ou demi-tour) à PAS POSÉS de `a` à `b` (`n` pas). */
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
/** Recopie une liste, transformée par `M` (bus qui roule). */
export function pose(L: ListeO, src: ListeO, M: M4): void {
  for (const k of ["b", "c", "s"] as const) for (const q of src[k]) L[k].push({ ...q, m: q.m.clone().premultiply(M) });
  for (const q of src.p) L.p.push({ ...q, m: q.m.clone().premultiply(M) });
}
/** Garde ce qui passe le filtre (paroi retirée derrière la caméra, jamais visible à l'image). */
export function garde(src: ListeO, f: (c: V3, demi: V3) => boolean): ListeO {
  const L = liste(), ok = (m: M4) => { const e = m.elements, h: V3 = [0, 1, 2].map((i) => (Math.abs(e[i]) + Math.abs(e[4 + i]) + Math.abs(e[8 + i])) / 2) as V3; return f([e[12], e[13], e[14]], h); };
  for (const k of ["b", "c", "s"] as const) for (const q of src[k]) if (ok(q.m)) L[k].push(q);
  for (const q of src.p) if (ok(q.m)) L.p.push(q);
  return L;
}
/** Main ouverte (paume vers −z de `M`, doigts vers +y) : quatre doigts écartés et un pouce ; `s` = +1 pouce vers +x. `gros` = gant. */
export function mainOuverte(L: ListeO, M: M4, s: number, c: string, k: "cuir" | "peau", e = 1): void {
  const B = (p: V3, t: V3, r?: V3, q = c) => bx(L, [p[0] * e, p[1] * e, p[2] * e], [t[0] * e, t[1] * e, t[2] * e], q, k, r, M, undefined, N);
  B([0, 0, 0], [0.4, 0.36, 0.15]);
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.105, a = -(i - 1.5) * 0.11; B([x * 1.22, 0.29 - 0.03 * Math.abs(i - 1.4), 0], [0.088, 0.25, 0.12], [0, 0, a]); }
  B([s * 0.255, 0.05, 0], [0.1, 0.23, 0.12], [0, 0, -s * 0.75]);
}
export { THREE };
