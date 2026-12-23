/**
 * « Règle n°21 » (promis) — LE FIL ROUGE, personnage principal. Tendu = droit et vibrant ; détendu = il pend et fait des boucles au sol.
 * Tout est une ligne de points (`V3[]`) dessinée par `corde` : deux brins torsadés lumineux de près, un trait lumineux de loin (jamais trop fin à l'écran). PUR.
 */
import { bx, sp, tube, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { dist, type SqP } from "./outils";

export const ROUGE = "#FF1E34", SOMBRE = "#A80A20";
const n3 = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const croix = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Fil TENDU de a à b : droit, il vibre (`amp` en u). `serre` : points plus denses près de a. */
export function tendu(a: V3, b: V3, T: number, o: { amp?: number; n?: number; g?: number } = {}): V3[] {
  const n = o.n ?? 26, amp = o.amp ?? 0.02, g = o.g ?? 0, d = n3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  const u1 = n3(croix(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), u2 = croix(u1, d), P: V3[] = [];
  const l = dist(a, b);
  for (let i = 0; i <= n; i++) {
    const u = l > 20 ? (i / n) ** 2 : i / n; // un long fil : points serrés près de nous
    const e = Math.min(1, (u * l) / 0.6, ((1 - u) * l) / 0.6) * amp, x = u * l;
    const v = e * (0.75 * Math.sin(x * 2.3 + T * 57 + g) + 0.5 * Math.sin(x * 1.1 - T * 83 + g)), w = e * 0.7 * Math.sin(x * 1.7 + T * 71 + g * 2);
    P.push([a[0] + (b[0] - a[0]) * u + u1[0] * v + u2[0] * w, a[1] + (b[1] - a[1]) * u + u1[1] * v + u2[1] * w, a[2] + (b[2] - a[2]) * u + u1[2] * v + u2[2] * w]);
  }
  return P;
}
/** Fil lâche entre deux points tenus : il pend (`creux` = flèche). */
export function pend(a: V3, b: V3, creux: number, n = 16): V3[] {
  const P: V3[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n; P.push([mel(a[0], b[0], u), mel(a[1], b[1], u) - creux * 4 * u * (1 - u), mel(a[2], b[2], u)]); }
  return P;
}
/**
 * Fil DÉTENDU : il tombe du poignet `a`, touche le sol, y fait des boucles (`mou` 0..1 = leur taille), puis court jusqu'à `b` (au sol).
 * Quand `mou` baisse, les boucles se resserrent et le fil redevient droit. `ph` : les boucles défilent. `sol(x,z)` = hauteur du terrain.
 */
export function boucles(a: V3, b: V3, mou: number, o: { r?: number; tours?: number; ph?: number; sol?: (x: number, z: number) => number; n?: number; chute?: number; leve?: number; ep?: number } = {}): V3[] {
  const sol = o.sol ?? (() => 0), n = o.n ?? 120, r = (o.r ?? 0.5) * mou, tours = o.tours ?? 5, ph = o.ph ?? 0, P: V3[] = [], ep = o.ep ?? 0.05;
  const d = n3([b[0] - a[0], 0, b[2] - a[2]]), cote: V3 = [-d[2], 0, d[0]];
  const h = a[1] - sol(a[0], a[2]), av = (o.chute ?? 0.3) * (1 + 1.6 * (o.leve ?? 0)); // avancée du point de contact
  const c: V3 = [a[0] + d[0] * av, 0, a[2] + d[2] * av];
  for (let i = 0; i <= 14; i++) { // la chute : presque verticale, qui s'arrondit en touchant le sol
    const u = i / 14, q = u ** 2.2;
    P.push([mel(a[0], c[0], q), Math.max(sol(c[0], c[2]) + ep / 2, a[1] - (h - ep / 2) * (1 - (1 - u) ** 1.35)), mel(a[2], c[2], q)]);
  }
  const L = Math.hypot(b[0] - c[0], b[2] - c[2]);
  for (let i = 1; i <= n; i++) {
    const u = i / n, th = 2 * PI * (tours * u + ph), f = lisse(borne(u / 0.12)) * lisse(borne((1 - u) / 0.1)), rr = r * f * (0.65 + 0.6 * alea(Math.floor(tours * u + ph) + 3));
    const x = c[0] + d[0] * L * u + d[0] * rr * Math.sin(th) + cote[0] * rr * (1 - Math.cos(th)) * (Math.floor(tours * u + ph) % 2 ? 1 : -1);
    const z = c[2] + d[2] * L * u + d[2] * rr * Math.sin(th) + cote[2] * rr * (1 - Math.cos(th)) * (Math.floor(tours * u + ph) % 2 ? 1 : -1);
    P.push([x, sol(x, z) + ep / 2 + (rr > 0.03 ? 0.6 * ep * (0.5 + 0.5 * Math.sin(th * 0.5)) : 0), z]);
  }
  return P;
}
/** Mélange de deux lignes de même nombre de points. */
export const melFil = (A: V3[], B: V3[], k: number): V3[] => A.map((p, i) => [mel(p[0], B[i][0], k), mel(p[1], B[i][1], k), mel(p[2], B[i][2], k)]);
/** Même ligne, rééchantillonnée en `n` pas égaux (jusqu'à la fraction `fin` de la longueur). */
export function pasEgaux(P: V3[], n: number, fin = 1, deb = 0): V3[] {
  const c = [0];
  for (let i = 1; i < P.length; i++) c.push(c[i - 1] + dist(P[i], P[i - 1]));
  const l = c[c.length - 1], R: V3[] = [];
  let j = 1;
  for (let i = 0; i <= n; i++) {
    const s = l * (deb + ((fin - deb) * i) / n);
    while (j < P.length - 1 && c[j] < s) j++;
    const k = borne((s - c[j - 1]) / Math.max(1e-6, c[j] - c[j - 1]));
    R.push([mel(P[j - 1][0], P[j][0], k), mel(P[j - 1][1], P[j][1], k), mel(P[j - 1][2], P[j][2], k)]);
  }
  return R;
}
export const longueur = (P: V3[]): number => P.slice(1).reduce((s, p, i) => s + dist(p, P[i]), 0);

export type OptFil = { /** épaisseur (u) */ ep?: number; lum?: number; /** le brin défile (u) : le fil glisse */ glisse?: number; /** vieux fil : raccommodé, effiloché */ vieux?: boolean; /** distance au-delà de laquelle on ne torsade plus */ pres?: number; c?: string };
/** Dessine le fil. */
export function corde(L: ListeO, P: V3[], cam: V3, o: OptFil = {}): void {
  const ep = o.ep ?? 0.055, lum = o.lum ?? 1.1, pres = o.pres ?? 7;
  let s = o.glisse ?? 0, serie = 0;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = dist(a, b);
    if (l < 1e-4) continue;
    const da = Math.min(dist(a, cam), dist(b, cam));
    if (da > pres + l) {
      // de loin : un trait, au moins ≈ 3 px
      const m = Math.max(1, Math.min(6, Math.ceil(l / (0.5 * da))));
      for (let k = 0; k < m; k++) { const A = mel3(a, b, k / m), B = mel3(a, b, (k + 1) / m); tube(L, A, B, Math.max(ep, 0.0034 * dist(mel3(A, B, 0.5), cam)), o.c ?? ROUGE, "lum", lum); }
      s += l;
      continue;
    }
    const d = n3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u1 = n3(croix(d, Math.abs(d[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0])), u2 = croix(u1, d);
    const m = Math.max(1, Math.ceil(l / (ep * 0.8))), W = (2 * PI) / (ep * 4.2);
    const q = (x: number, ph: number): V3 => { const t = (s + x * l) * W + ph, c = Math.cos(t) * ep * 0.27, e = Math.sin(t) * ep * 0.27, k = 0; return [a[0] + (b[0] - a[0]) * x + u1[0] * c + u2[0] * e + k, a[1] + (b[1] - a[1]) * x + u1[1] * c + u2[1] * e, a[2] + (b[2] - a[2]) * x + u1[2] * c + u2[2] * e]; };
    for (let k = 0; k < m; k++) for (const ph of [0, PI]) tube(L, q(k / m, ph), q((k + 1.25) / m, ph), ep * 0.62, ph ? o.c ?? ROUGE : SOMBRE, "lum", ph ? lum : lum * 0.95);
    if (o.vieux) for (let x = Math.ceil((s - (o.glisse ?? 0)) / 0.34) * 0.34; x < s - (o.glisse ?? 0) + l; x += 0.34) {
      const p = mel3(a, b, (x - s + (o.glisse ?? 0)) / l), g = Math.round(x / 0.34);
      if (g % 3 === 1) { const C = ["#F2C23C", "#4AA0D8", "#F4EFE2"][(g >> 1) % 3], M = new Rep(p, d).m; for (let j = 0; j < 3; j++) bx(L, [0, 0.03 * (j - 1), 0], [ep * 1.7, 0.024, ep * 1.7], C, "laine", [0, j, 0.1 * (j - 1)], M, undefined, false); } // raccommodage
      else for (let j = 0; j < 3; j++) { const t = alea(g * 7 + j) * 6.3, e = ep * (1.1 + 1.1 * alea(g + j * 3)); tube(L, p, [p[0] + (u1[0] * Math.cos(t) + u2[0] * Math.sin(t)) * e + d[0] * 0.04, p[1] + (u1[1] * Math.cos(t) + u2[1] * Math.sin(t)) * e, p[2] + (u1[2] * Math.cos(t) + u2[2] * Math.sin(t)) * e + d[2] * 0.04], ep * 0.13, o.c ?? ROUGE, "lum", lum * 0.9); }
    }
    s += l; serie++;
  }
}
const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Repère posé en p, axe y le long de d. */
class Rep { m: M4; constructor(p: V3, d: V3) { const r = Math.hypot(d[0], d[2]); this.m = tr(null, p, [0, Math.atan2(d[0], d[2]), 0]).multiply(tr(null, [0, 0, 0], [Math.atan2(r, d[1]), 0, 0])); } }

/** Le nœud au poignet : trois tours de laine, une boucle à deux oreilles. `serre` 0..1 : il se referme. */
export function noeud(L: ListeO, sq: SqP, c: "g" | "d", o: { k?: number; T?: number; y?: number; petit?: boolean } = {}): void {
  const M = c === "g" ? sq.coudeG : sq.coudeD, k = o.k ?? 1, s = c === "g" ? 1 : -1, y = o.y ?? -0.3;
  if (k <= 0.02) return;
  const e = 1 + 0.5 * (1 - k);
  for (let i = 0; i < 3; i++) bx(L, [0, y - 0.05 + i * 0.05, 0], [0.45 * e, 0.045, 0.46 * e], i === 1 ? ROUGE : "#D81428", i === 1 ? "lum" : "laine", [0.05 * (i - 1), 0, 0.05 * (1 - i)], M, 0.95, false);
  if (o.petit) return;
  const N: V3 = [s * 0.24 * e, y, 0.05], bal = 0.12 * Math.sin((o.T ?? 0) * 5);
  sp(L, N, [0.1, 0.11, 0.11], ROUGE, "laine", undefined, M);
  for (const q of [-1, 1]) {
    const R = tr(M, N, [q * 0.75 + bal * 0.4, 0, s * 0.2]);
    let p0: V3 = [0, 0, 0];
    for (let i = 1; i <= 8; i++) { const a = (i / 8) * 2 * PI, p1: V3 = [0.02 * s, q * 0 + 0.13 * (1 - Math.cos(a)) * 0.62, 0.075 * Math.sin(a)]; tube(L, pt(R, p0), pt(R, p1), 0.034 * ech(M), ROUGE, "laine"); p0 = p1; }
    tube(L, pt(M, N), pt(M, [N[0] + s * 0.05, N[1] - 0.17, N[2] + q * 0.08 + bal * 0.3]), 0.03 * ech(M), "#D81428", "laine");
  }
}
const ech = (M: M4) => Math.hypot(M.elements[0], M.elements[1], M.elements[2]);
