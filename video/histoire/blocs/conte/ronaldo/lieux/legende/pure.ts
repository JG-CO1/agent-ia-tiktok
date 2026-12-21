/** Outils purs (sans React) du lieu « legende » (vidéo Ronaldo) : hasard déterministe, interpolations, pistes de déplacement. */
import type { V3 } from "../../../../geo";
import { entre, lisse, mel } from "../../../../maths";

export const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export const dans = (T: number, a: number, b: number) => T >= a && T < b;
/** Opacité d'un élément qui apparaît à `t0` (fondu `f`) et disparaît à `t1`. */
export const apparait = (T: number, t0: number, t1 = Infinity, f = 0.3) => Math.min(Math.max(0, Math.min(1, (T - t0) / f)), Math.max(0, Math.min(1, (t1 - T) / f)));
export { lisse, mel, entre };

/** Piste : points datés [t, x, y, z] (t croissant) ; position interpolée linéairement, distance parcourue cumulée. */
export type Piste = Array<[number, number, number, number]>;
export function surPiste(pi: Piste, T: number): { p: V3; v: number; dist: number; cap: number } {
  if (T <= pi[0][0]) return { p: [pi[0][1], pi[0][2], pi[0][3]], v: 0, dist: 0, cap: capSeg(pi, 0) };
  let dist = 0;
  for (let i = 0; i < pi.length - 1; i++) {
    const a = pi[i];
    const b = pi[i + 1];
    const L = Math.hypot(b[1] - a[1], b[3] - a[3]);
    if (T < b[0]) {
      const k = (T - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return { p: [mel(a[1], b[1], k), mel(a[2], b[2], k), mel(a[3], b[3], k)], v: L / Math.max(1e-6, b[0] - a[0]), dist: dist + L * k, cap: L > 0.02 ? Math.atan2(b[1] - a[1], b[3] - a[3]) : capSeg(pi, i) };
    }
    dist += L;
  }
  const z = pi[pi.length - 1];
  return { p: [z[1], z[2], z[3]], v: 0, dist, cap: capSeg(pi, pi.length - 2) };
}
function capSeg(pi: Piste, i: number): number {
  for (let k = Math.min(i, pi.length - 2); k >= 0; k--) {
    const a = pi[k];
    const b = pi[k + 1];
    if (Math.hypot(b[1] - a[1], b[3] - a[3]) > 0.02) return Math.atan2(b[1] - a[1], b[3] - a[3]);
  }
  return 0;
}
/** Arc parabolique de `a` à `b` (hauteur `h`) à la progression k. */
export function arc(a: V3, b: V3, h: number, k: number): V3 {
  return [mel(a[0], b[0], k), mel(a[1], b[1], k) + 4 * h * k * (1 - k), mel(a[2], b[2], k)];
}
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
