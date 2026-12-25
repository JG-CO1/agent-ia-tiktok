/** Lieu « flaque » : le relief à marée basse et la forme des flaques. PUR (maths seulement). */
import { PI, alea, type V3 } from "../../../fleurs/poses";
import { ySable } from "../../commun";
import type { Ou } from "./coupe";

/** La plage est plate autour des flaques (une terrasse que la mer vient de quitter), puis remonte vers la promenade. */
export const YF = 0.22, Z_T0 = 1.0, Z_T1 = 8.0;
/** Niveau de l'eau dans les flaques : 3,5 cm sous le sable. */
export const Y_EAU = YF - 0.035;
/** Niveau de la mer à marée basse, et rivage. */
export const Y_MER = -0.3;
export const solF = (_x: number, z: number): number => (z < Z_T0 ? YF + (z - Z_T0) * 0.062 : z < Z_T1 ? YF : z < 12 ? YF + ((z - Z_T1) / (12 - Z_T1)) * (ySable(12) - YF) : ySable(z));
export const Z_RIVE = Z_T0 + (Y_MER - YF) / 0.062;

export type Flaque = { c: [number, number]; rx: number; rz: number; g: number };
/** La flaque de chaque coin (centre x, z ; demi-axes). */
export const FLAQUES: Record<Ou, Flaque> = {
  s1: { c: [11.2, 3.9], rx: 2.5, rz: 1.45, g: 1 },
  s2: { c: [18.2, 3.8], rx: 2.0, rz: 1.6, g: 4 },
  s3: { c: [-12.4, 3.9], rx: 2.8, rz: 1.3, g: 7 },
  lou: { c: [0.3, 3.8], rx: 2.7, rz: 1.4, g: 3 },
  miroir: { c: [0.3, 3.8], rx: 2.7, rz: 1.4, g: 3 },
  compte: { c: [-20.4, 3.9], rx: 2.7, rz: 1.5, g: 9 },
};
/** Contour : `n` points [x, z], une forme molle, jamais un ovale parfait. */
export function contour(f: Flaque, k = 1, n = 144): Array<[number, number]> {
  const a = alea(f.g) * 6.28, b = alea(f.g + 11) * 6.28, c = alea(f.g + 23) * 6.28;
  return Array.from({ length: n }, (_, i) => { const t = (i / n) * 2 * PI, r = k * (1 + 0.075 * Math.sin(2 * t + a) + 0.065 * Math.sin(3 * t + b) + 0.03 * Math.sin(5 * t + c) + 0.012 * Math.sin(11 * t + a)); return [f.c[0] + f.rx * r * Math.cos(t), f.c[1] + f.rz * r * Math.sin(t)]; });
}
/** Bornes en x de la flaque sur la ligne z (null hors de la flaque). */
export function largeurA(P: Array<[number, number]>, z: number): [number, number] | null {
  let a = Infinity, b = -Infinity;
  for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; if ((p[1] - z) * (q[1] - z) > 0 || p[1] === q[1]) continue; const x = p[0] + ((z - p[1]) / (q[1] - p[1])) * (q[0] - p[0]); a = Math.min(a, x); b = Math.max(b, x); }
  return b > a ? [a, b] : null;
}
/** Un point de la flaque : u, v de −1 à 1 (v > 0 : vers la ville), à la surface. */
export const surEau = (ou: Ou, u: number, v: number, dy = 0): V3 => { const f = FLAQUES[ou]; return [f.c[0] + u * f.rx, Y_EAU + dy, f.c[1] + v * f.rz]; };
/** Les autres flaques du coin, simples miroirs de ciel : [dx, z, demi-largeur, demi-profondeur, graine]. */
export function petites(ou: Ou): Flaque[] {
  const f = FLAQUES[ou], r: Flaque[] = [];
  for (let i = 0; i < 26; i++) {
    const x = f.c[0] + (alea(i * 7 + f.g) - 0.5) * 62, z = -5.6 + 12.6 * alea(i * 13 + f.g * 3), rx = 0.8 + 1.7 * alea(i * 5 + f.g), rz = 0.3 + 0.42 * alea(i * 3 + f.g);
    if (Math.abs(x - f.c[0]) < f.rx + rx + 1.7 && Math.abs(z - f.c[1]) < f.rz + rz + 2.6) continue; // la place des enfants reste nette
    if (r.some((q) => Math.abs(q.c[0] - x) < q.rx + rx + 0.3 && Math.abs(q.c[1] - z) < q.rz + rz + 0.25)) continue;
    r.push({ c: [x, z], rx, rz, g: 40 + i });
  }
  return r;
}
