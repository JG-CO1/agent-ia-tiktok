/** Lieu « rue » : la couleur, c'est la mémoire. `fane(c, k)` : k = 1 la couleur entière, k = 0 le gris pâle des gens et des murs qui ont tout donné. PUR. Aucun rouge, aucun or. */
import type { ListeO } from "../../../atelier/dessin";

const memo = new Map<string, string>();
export function fane(c: string, k: number): string {
  const q = Math.round(Math.min(1.25, Math.max(0, k)) * 25) / 25;
  if (q === 1) return c;
  const cle = `${c}${q}`; let r = memo.get(cle); if (r) return r;
  const n = parseInt(c.slice(1), 16), v = [(n >> 16) & 255, (n >> 8) & 255, n & 255], g = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2], p = g * 0.8 + 178 * 0.2, gris = [p * 0.965, p * 0.985, p * 1.04];
  r = `#${v.map((x, i) => Math.max(0, Math.min(255, Math.round(gris[i] + (x - gris[i]) * q))).toString(16).padStart(2, "0")).join("")}`;
  memo.set(cle, r); return r;
}
/** Une copie de la liste, plus ou moins fanée (mêmes places, mêmes matières ; ce qui éclaire garde sa couleur). */
export const teinter = (L: ListeO, k: number): ListeO => (k === 1 ? L : { b: L.b.map((x) => (x.k === "lum" ? x : { ...x, c: fane(x.c, k) })), c: L.c.map((x) => (x.k === "lum" ? x : { ...x, c: fane(x.c, k) })), s: L.s.map((x) => (x.k === "lum" ? x : { ...x, c: fane(x.c, k) })), p: L.p });
/** La rue de tous les jours : pâle, déjà à moitié oubliée. */
export const K_JOUR = 0.46;
