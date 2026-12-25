/**
 * « Règle n°33 » (regle-numero) — LES FILS : un par souvenir. Une seule fabrique (`brins`) pour la tresse tendue, celle qui claque, celle qui pend et celle qui se
 * refait ; les petites images accrochées comme du linge ; les liens fins entre les gens. Tout en cylindres instanciés (un appel de dessin), lueur douce. PUR.
 */
import type { ListeO } from "../atelier/Scene";
import { PI, alea, borne, lisse, mel, tr, type V3 } from "../fleurs/poses";
import { bx, pq, tube } from "./outils";
import { NB_IMAGES, texHaloChaud, texSouvenir } from "./toile";

/** Un fil par souvenir. */
export const FILS = ["#FFC33E", "#FF7F9C", "#54D6C4", "#FFE9A8", "#A98BFF", "#8EE06A", "#FF9A4A", "#7CC4FF"];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], uni = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cr = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const terne = (c: string, k: number): string => { const n = parseInt(c.slice(1), 16), g = [120, 116, 132], q = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => Math.round(mel(v, g[i], k)).toString(16).padStart(2, "0")); return `#${q.join("")}`; };

/** Courbe entre deux poitrines : `creux` > 0 pend, < 0 fait un petit pont ; `vib` = corde qui tremble (m ventres). */
export function arc(A: V3, B: V3, creux: number, n: number, vib = 0, T = 0, m = 2): V3[] {
  return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = vib * Math.sin(PI * m * u) * Math.sin(T * 34); return [mel(A[0], B[0], u), mel(A[1], B[1], u) - creux * 4 * u * (1 - u) + v, mel(A[2], B[2], u) + 0.5 * v] as V3; });
}
/** Corde accrochée en `A`, lâchée : elle fouette l'air vers le haut, revient, puis pend. `dir` = direction (au sol) où elle était tendue, `tau` = secondes depuis la rupture. */
export function corde(A: V3, dir: V3, l: number, tau: number, T: number, n = 14, g = 0): V3[] {
  const P: V3[] = [A], ll = l * (1 - 0.3 * lisse(borne(tau / 0.16))), ds = ll / n;
  for (let i = 1; i <= n; i++) {
    const s = i / n, chute = lisse(borne((tau - 0.1 - 0.16 * s) / 0.62)), fouet = 0.95 * s * Math.sin(2 * PI * 1.9 * tau - 1.9 * s + 0.5) * Math.exp(-tau / 0.42), bal = 0.07 * Math.sin(T * 2.1 + g - 1.3 * s) * chute;
    const a = -1.5 * chute + fouet + bal, p = P[i - 1];
    P.push([p[0] + dir[0] * Math.cos(a) * ds, p[1] + Math.sin(a) * ds, p[2] + dir[2] * Math.cos(a) * ds]);
  }
  return P;
}
export type Brins = { /** nombre de brins */ n?: number; /** rayon de la tresse */ r?: number; ep?: number; /** lumière 0..1 d'un brin */ lum?: (i: number) => number; /** bout effiloché (à la fin) */ eff?: boolean; tours?: number; T?: number; /** les brins poussent depuis les deux bouts (0..1) */ pousse?: (i: number) => number; /** clarté de base */ base?: number };
/** Tresse le long d'une courbe. */
export function brins(L: ListeO, P: V3[], o: Brins = {}): void {
  const n = o.n ?? 8, K = P.length - 1, r = o.r ?? 0.13, ep = o.ep ?? 0.05, tours = o.tours ?? 2.2, base = o.base ?? 1.12;
  const e = sub(P[Math.min(3, K)], P[0]), h: V3 = Math.hypot(e[0], e[2]) > 0.02 ? uni([e[0], 0, e[2]]) : [1, 0, 0], b = cr(h, [0, 1, 0]);
  const N1 = P.map((_, j) => { const t = uni(sub(P[Math.min(K, j + 1)], P[Math.max(0, j - 1)])); return uni(cr(b, t)); });
  for (let i = 0; i < n; i++) {
    const lu = o.lum ? o.lum(i) : 1, pk = o.pousse ? o.pousse(i) : 1; if (pk <= 0.01) continue;
    const c0 = FILS[i % FILS.length], c = lu < 0.98 ? terne(c0, 0.75 * (1 - lu)) : c0, ph = (i / n) * 2 * PI;
    const q = (j: number): V3 => { const u = j / K, env = Math.min(1, 0.22 + 7 * u, o.eff ? 9 : 0.22 + 7 * (1 - u)) * (o.eff ? 1 + 1.5 * Math.max(0, u - 0.72) / 0.28 * (0.5 + alea(i * 3)) : 1), a = ph + u * tours * 2 * PI, x = Math.cos(a) * r * env, z = Math.sin(2 * a) * 0.55 * r * env + Math.sin(a) * 0.35 * r * env; return [P[j][0] + N1[j][0] * x + b[0] * z, P[j][1] + N1[j][1] * x + b[1] * z, P[j][2] + N1[j][2] * x + b[2] * z]; };
    let a = q(0);
    for (let j = 0; j < K; j++) { const z = q(j + 1), u = (j + 0.5) / K; if (pk >= 0.99 || u < pk * 0.5 || u > 1 - pk * 0.5) tube(L, a, z, ep * (0.85 + 0.3 * alea(i * 7)), c, "lum", base * mel(0.42, 1, lu)); a = z; }
  }
}
/** Lueur douce le long d'une courbe (halos additifs très faibles). */
export function lueur(L: ListeO, P: V3[], cam: V3, k = 0.16, e = 0.9, n = 5): void {
  for (let i = 0; i < n; i++) { const p = P[Math.round(((i + 0.5) / n) * (P.length - 1))]; L.p.push({ m: tr(null, p, [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], [e, e * 0.8, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: Math.round(k * 25) / 25, brut: 0.8 }); }
}
/** Petite image de souvenir : une carte blanche à deux faces et sa pince à linge. */
export function image(L: ListeO, p: V3, r: V3, e: number, k: number, pince = true): void {
  const M = tr(null, p, r, e);
  bx(L, [0, 0, 0], [0.4, 0.46, 0.022], "#FFFDF6", "papier", undefined, M, undefined, false);
  pq(L, [0, 0, 0.0135], [0.36, 0.42], texSouvenir(k % NB_IMAGES), { M, rug: 0.8 }); pq(L, [0, 0, -0.0135], [0.36, 0.42], texSouvenir(k % NB_IMAGES), { M, r: [0, PI, 0], rug: 0.8 });
  if (pince) bx(L, [0, 0.25, 0], [0.05, 0.13, 0.05], "#D89A4E", "bois", undefined, M, undefined, false);
}
/** Des images pendues le long d'une courbe, à intervalles réguliers, qui se balancent. */
export function linge(L: ListeO, P: V3[], T: number, n: number, e: number, g = 0, d0 = 0.16, k = 1): void {
  for (let i = 0; i < n; i++) { const u = mel(0.14, 0.86, n > 1 ? i / (n - 1) : 0.5) * (P.length - 1), j = Math.min(P.length - 2, Math.floor(u)), w = u - j, p: V3 = [mel(P[j][0], P[j + 1][0], w), mel(P[j][1], P[j + 1][1], w), mel(P[j][2], P[j + 1][2], w)], s = e * lisse(borne(k * n - i)); if (s > 0.05) image(L, [p[0], p[1] - d0 - 0.25 * s, p[2] + 0.02], [0.05 * Math.sin(T * 2.3 + i), 0.12 * Math.sin(T * 1.1 + i * 2), 0.1 * Math.sin(T * 1.9 + i * 1.7 + g)], s, i + g); }
}
/** Les images arrachées s'envolent : elles montent entre les deux têtes, puis planent. */
export function envol(L: ListeO, A: V3, B: V3, tau: number, n: number, e: number): void {
  for (let i = 0; i < n; i++) {
    const u = mel(0.2, 0.8, i / (n - 1)), v = 1 - Math.exp(-tau / 0.75), a = alea(i * 5 + 1), b = alea(i * 11 + 4), x0 = mel(A[0], B[0], u), xm = (A[0] + B[0]) / 2, y0 = mel(A[1], B[1], u) - 0.3, haut = (1.5 + 1.9 * a) * v - 0.12 * tau * tau, large = lisse(borne((haut - 1.15) / 0.9));
    image(L, [xm + (x0 - xm) * mel(1, 0.7, Math.min(1, tau * 4)) + large * (u - 0.5) * 3.2 + 0.1 * Math.sin(tau * 5 + i), y0 + haut, A[2] + 0.3 - (0.75 + 1.3 * b) * lisse(borne((tau - 0.12) / 0.7))], [0.5 * Math.sin(tau * 6 + i * 2) * v, 0.55 * Math.sin(tau * 4.2 + i) * v, (a - 0.5) * 2.4 * v + 0.3 * Math.sin(tau * 5 + i * 3)], e, i, false);
  }
}
/** Un lien fin entre deux personnes : `n` fils presque collés. */
export function lien(L: ListeO, A: V3, B: V3, creux: number, T: number, g: number, o: { n?: number; ep?: number; k?: number; seg?: number; base?: number } = {}): V3[] {
  const S = o.seg ?? 9, n = o.n ?? 3, k = o.k ?? 1; let R: V3[] = [];
  for (let i = 0; i < n; i++) {
    const c = creux + 0.035 * Math.sin(T * 1.4 + g + i) + 0.05 * i, P = arc([A[0], A[1] + 0.03 * i, A[2]], [B[0], B[1] + 0.03 * i, B[2]], c, S);
    for (let j = 0; j < S; j++) tube(L, P[j], P[j + 1], o.ep ?? 0.035, k < 0.98 ? terne(FILS[(i + g) % 8], 0.6 * (1 - k)) : FILS[(i + g) % 8], "lum", (o.base ?? 1.0) * mel(0.5, 1, k)); if (!i) R = P;
  }
  return R;
}
/** Un bout de tresse arraché qui pend d'une veste. */
export function bout(L: ListeO, A: V3, T: number, l = 0.62, k = 0.55, g = 0, dir: V3 = [0.7, 0, 0.7]): void { brins(L, corde(A, dir, l / 0.7, 6 + g, T, 9, g), { n: 6, r: 0.075, ep: 0.036, eff: true, lum: () => k, tours: 1.3, base: 1.0 }); }
