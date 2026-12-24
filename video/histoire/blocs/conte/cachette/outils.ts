/** Humour-cache-cache — raccourcis de dessin : tout ce qui passe par ici est traversable (les solides sont nommés à la main dans lieux.ts). */
import { bx, cy, sp, type Fam, type ListeO } from "../atelier/dessin";
import { mel, type M4, type Mb, type V3 } from "../fleurs/poses";
export * from "../atelier/decors";
export { bx, cable, cy, fondre, liste, pq, repereEcran, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
export { G, PI, alea, borne, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
export const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
export const C = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);
export const S = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => sp(L, p, s, c, k, r, M, lum);
export const h = (T: number, f: number, g = 0): number => Math.sin(T * f + g);
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const mM = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
/** Clignement : 0,12 s toutes les 2,7 s environ (`g` = décalage). */
export const cligne = (T: number, g = 0): boolean => { const c = T / 2.7 + 0.37 + g; return (c - Math.floor(c)) * 2.7 < 0.12; };
export type Cam = { pos: V3; look: V3; fov: number };
export const versCam = (q: V3, cam: Cam): number => Math.atan2(cam.pos[0] - q[0], cam.pos[2] - q[2]);
/** Petit élastique : 0 → 1 avec dépassement, à partir de `t0`. */
export const pop = (T: number, t0: number, v = 9): number => { const u = T - t0; return u <= 0 ? 0 : 1 - Math.exp(-v * u) * Math.cos(1.9 * v * u); };
