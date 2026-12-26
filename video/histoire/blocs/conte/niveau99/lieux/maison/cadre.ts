/** Lieu « maison » : le cadreur. PUR. On donne QUI doit tenir dans l'image et d'OÙ on regarde ; il rend la caméra la plus proche qui garde tout le monde, chiffre compris, dans les marges. */
import type { Cam } from "../../../../maths";
import { PI, mel, type V3 } from "../../../fleurs/poses";
import { ou, type ActeurM } from "../../commun";

export type Coupe = "entier" | "buste" | "tete" | "chiffre";
/** Les points à garder : pieds, épaules, tête, sommet du chiffre. `dedans` = sans le chiffre. */
export function points(a: ActeurM, c: Coupe = "entier", sansChiffre = false): V3[] {
  const e = a.ech, h = ou(a, "tete"), t = 0.4 + 0.3 * e, top = h[1] + 0.9 * e + 1.35 * t, L: V3[] = [[h[0], sansChiffre ? h[1] + 0.62 * e : top, h[2]]], rx = Math.cos(a.ry), rz = -Math.sin(a.ry);
  for (const s of [-1, 1]) { L.push([h[0] + s * 0.62 * e, h[1] - 0.4 * e, h[2]], [h[0], h[1], h[2] + s * 0.62 * e]); if (c === "tete" || c === "chiffre") continue; L.push([a.p[0] + s * 0.9 * e * rx, h[1] - 1.0 * e, a.p[2] + s * 0.9 * e * rz]); if (c === "entier") L.push([a.p[0] + s * 0.5 * e * rx, a.p[1], a.p[2] + s * 0.5 * e * rz]); }
  return L;
}
export type Regard = { /** d'où l'on regarde : 0 = depuis le fond du salon (+z), π/2 = depuis la fenêtre (+x) */ az: number; el: number; fov: number; /** marges gauche, droite, haut, bas (parts de l'image) */ m?: [number, number, number, number]; /** recul (1 = au plus juste) */ z?: number; min?: number; /** place de la caméra dans le jeu qui reste, de gauche (0 : sujets à droite de l'image) à droite (1) */ px?: number };
export function tient(P: V3[], r: Regard, ratio = 16 / 9): Cam {
  const [ml, mr, mt, mb] = r.m ?? [0.07, 0.07, 0.06, 0.1], ce = Math.cos(r.el), d: V3 = [Math.sin(r.az) * ce, Math.sin(r.el), Math.cos(r.az) * ce], f: V3 = [-d[0], -d[1], -d[2]], n = Math.hypot(f[0], f[2]), R: V3 = [-f[2] / n, 0, f[0] / n], U: V3 = [R[1] * f[2] - R[2] * f[1], R[2] * f[0] - R[0] * f[2], R[0] * f[1] - R[1] * f[0]];
  const c: V3 = [0, 1, 2].map((i) => P.reduce((s, p) => s + p[i], 0) / P.length) as V3, th = Math.tan((r.fov * PI) / 360), tw = th * ratio, dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], q = P.map((p): V3 => { const v: V3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; return [dot(v, R), dot(v, U), dot(v, f)]; });
  // bords utiles, en tangentes : [−(1−2ml)·tw ; (1−2mr)·tw] et [−(1−2mb)·th ; (1−2mt)·th]
  const axe = (i: 0 | 1, lo: number, hi: number): [number, number] => { let A = -1e9, B = -1e9; for (const p of q) { A = Math.max(A, p[i] / hi - p[2]); B = Math.max(B, -p[i] / lo - p[2]); } const D = (A * hi + B * lo) / (hi + lo); return [D, D]; };
  const [Dx] = axe(0, (1 - 2 * ml) * tw, (1 - 2 * mr) * tw), [Dy] = axe(1, (1 - 2 * mb) * th, (1 - 2 * mt) * th), D = Math.max(r.min ?? 0.6, Dx, Dy) * (r.z ?? 1);
  const mid = (i: 0 | 1, lo: number, hi: number, w = 0.5): number => { let a = -1e9, b = 1e9; for (const p of q) { a = Math.max(a, p[i] - hi * (D + p[2])); b = Math.min(b, p[i] + lo * (D + p[2])); } return mel(a, b, w); };
  const x = mid(0, (1 - 2 * ml) * tw, (1 - 2 * mr) * tw, r.px), y = mid(1, (1 - 2 * mb) * th, (1 - 2 * mt) * th), pos: V3 = [0, 1, 2].map((i) => c[i] + d[i] * D + R[i] * x + U[i] * y) as V3;
  return { pos, look: [pos[0] + f[0] * D, pos[1] + f[1] * D, pos[2] + f[2] * D], fov: r.fov };
}
/** Entre deux regards. */
export const entreR = (a: Regard, b: Partial<Regard>, k: number): Regard => ({ az: mel(a.az, b.az ?? a.az, k), el: mel(a.el, b.el ?? a.el, k), fov: mel(a.fov, b.fov ?? a.fov, k), m: a.m && b.m ? (a.m.map((v, i) => mel(v, b.m![i], k)) as Regard["m"]) : a.m ?? b.m, z: mel(a.z ?? 1, b.z ?? a.z ?? 1, k), min: a.min, px: mel(a.px ?? 0.5, b.px ?? a.px ?? 0.5, k) });
