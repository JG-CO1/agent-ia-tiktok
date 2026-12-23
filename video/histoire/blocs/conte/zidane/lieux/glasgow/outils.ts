/** Lieu « glasgow » — petits outils : instants calés sur les mots, ralentis, corps, caméra, ballon écrasé, gerbes de gouttes, pluie ralentie. PUR. */
import type { Cam } from "../../../../maths";
import { cut, t, type Donnees } from "../../../atelier/temps";
import { bx, sp, type ListeO } from "../../../atelier/dessin";
import { texHalo } from "../../../atelier/toile";
import { PI, alea, borne, debout, fen, k01, lisse, mel, pt, tr, type M4, type Pose, type V3 } from "../../../fleurs/poses";
import { jambeVers, plante, squelette } from "../../../physique/mouvement";
import { ECH, R } from "../../commun";

export { PI, alea, borne, debout, fen, k01, lisse, mel, pt, tr };
export type { M4, Pose, V3 };
export type Vue = { pos: V3; look: V3; fov: number };
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const plus = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const dist3 = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const q5 = (x: number) => Math.round(x * 20) / 20;

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => ({
  /** coupe d'un plan sur le mot k du chapitre 5 / de l'ouverture */ c: (k: number) => cut(d, 5, k), o: (k: number) => cut(d, 0, k),
  /** début du mot k */ w: (k: number) => t(d, 5, k) - d.dec, w0: (k: number) => t(d, 0, k) - d.dec,
  /** fin du chapitre */ fin: cut(d, 6, 0),
});
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const K = (d: Donnees) => { let r = memo.get(d); if (!r) memo.set(d, (r = calc(d))); return r; };
/** Table temps vidéo → temps du jeu (ralentis, accélérés) ; vitesse 1 hors de la table. */
export function temps(c: Array<[number, number]>, T: number): number {
  if (T <= c[0][0]) return c[0][1] + (T - c[0][0]) * 0.8;
  for (let i = 1; i < c.length; i++) if (T <= c[i][0]) return mel(c[i - 1][1], c[i][1], (T - c[i - 1][0]) / Math.max(1e-6, c[i][0] - c[i - 1][0]));
  const f = c[c.length - 1];
  return f[1] + (T - f[0]);
}
/** Course VRAIE : chaque pied se pose, reste fixe au sol pendant l'appui, puis passe talon-fesse ; entre deux appuis, les deux pieds quittent le sol. `s` = distance parcourue. */
export function foulee(v: number, s: number, ech = ECH.adulte): Pose {
  const a = borne(v / 6.5, 0.45, 1.1), Lp = (0.8 + 1.05 * a) * ech, c = 0.28 * ech, y = -0.03 - 0.055 * Math.cos((2 * PI * s) / Lp), r = (d: number): number => { const x = (s + d * Lp) / (2 * Lp) + 0.5; return (x - Math.floor(x) - 0.5) * 2 * Lp; };
  const pas = (d: number): { z: number; y: number; t: number } => { const q = r(d); if (Math.abs(q) <= c) return { z: -q, y: 0, t: q > 0.6 * c ? 0.35 * ((q - 0.6 * c) / (0.4 * c)) : 0 }; const x = q > 0 ? q : q + 2 * Lp, k = (x - c) / (2 * Lp - 2 * c); return { z: -c * Math.cos(PI * lisse(k)) - 0.2 * Math.sin(PI * k) * (1 - 1.7 * k) * a, y: (0.62 * Math.sin(PI * Math.min(1, k * 1.35)) * (1 - 0.4 * k) + 0.16 * Math.sin(PI * k)) * a, t: 1.15 * Math.sin(PI * Math.min(1, k * 1.5)) - 0.32 * k01(k, 0.62, 0.92) }; };
  const g = pas(0), d = pas(1), A = Math.sin((PI * r(0)) / Lp), q: Pose = { ...debout(0), y, torse: 0.1 + 0.17 * a, tete: [0, 0, 0], bg: [0.15 - 1.05 * a * A, 0.16, -1.45], bd: [0.15 + 1.05 * a * A, 0.16, -1.45], jg: [0, 0, 0], jd: [0, 0, 0] }, sq = squelette([0, 0, 0], 0, q, ech);
  q.jg = jambeVers(sq, "g", [0.17 * ech, g.y, g.z]); q.jd = jambeVers(sq, "d", [-0.17 * ech, d.y, d.z]); q.pg = g.t; q.pd = d.t; return q;
}
/** Debout, pieds plantés, haut du corps au choix. */
export const pose0 = (T: number, p: V3, ry: number, ech: number, g = 0, haut: Partial<Pose> = {}): Pose => plante(p, ry, ech, { ...debout(T, g), y: -0.015, ...haut });

// ------------------------------------------------------------------ Caméra
/** Secousse brève, amortie, après chaque instant de `t`. */
export function secoue(cam: Cam, T: number, t0: number[], a = 0.05, r = 0.16): Cam {
  let k = 0; for (const q of t0) if (T > q && T < q + 1) k = Math.max(k, Math.exp(-(T - q) / r));
  if (k < 0.01) return cam;
  const d: V3 = [a * k * Math.sin(T * 83), a * k * Math.cos(T * 71), a * k * Math.sin(T * 97 + 1)];
  return { ...cam, pos: [cam.pos[0] + d[0] * 0.5, cam.pos[1] + d[1], cam.pos[2] + d[2] * 0.5], look: [cam.look[0] - d[0], cam.look[1] - d[1] * 0.6, cam.look[2] + d[2]] };
}
/** Fond franchement flou, net sur `s`. */
export const flou = (cam: Cam, s: V3, o: Record<string, number> = {}) => ({ focus: dist3(cam.pos as V3, s), ouverture: 0.001, flou: 0.009, ...o });
/** Courbe lisse qui passe par des points (Catmull-Rom), k 0..1. */
export function courbe(P: V3[], k: number): V3 {
  const n = P.length - 1, x = borne(k) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u)) as V3;
}

// ------------------------------------------------------------------ Ballon qui s'écrase au contact
const PENTA: V3[] = (() => { const f = (1 + Math.sqrt(5)) / 2, P: V3[] = []; for (const a of [-1, 1]) for (const b of [-f, f]) P.push([0, a, b], [a, b, 0], [b, 0, a]); return P.map((q) => { const l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l] as V3; }); })();
/** Ballon mouillé. `ecrase` 0..1 aplatit le ballon le long de `axe` (unitaire) ; `e` = échelle (1 = vrai ballon). */
export function balle(L: ListeO, p: V3, rot: V3 = [0, 0, 0], o: { e?: number; ecrase?: number; axe?: V3; c?: string; c2?: string; metal?: boolean } = {}): void {
  const e = o.e ?? 1, k = o.ecrase ?? 0, a = o.axe ?? [0, 0, 1], ry = Math.atan2(a[0], a[2]), rx = -Math.atan2(a[1], Math.hypot(a[0], a[2]));
  const E = tr(null, p, [rx, ry, 0], [e * (1 + 0.16 * k), e * (1 + 0.16 * k), e * (1 - 0.3 * k)], "YXZ"), M = k > 0.01 ? tr(tr(E, [0, 0, 0], [-rx, 0, 0]), [0, 0, 0], [rot[0], rot[1] - ry, rot[2]]) : tr(null, p, rot, e), f = o.metal ? "metal" : "lisse";
  sp(L, [0, 0, 0], [2 * R, 2 * R, 2 * R], o.c ?? "#F8F6F0", f, undefined, M);
  for (const q of PENTA) sp(L, [q[0] * 0.1, q[1] * 0.1, q[2] * 0.1], [0.42, 0.42, 0.42], o.c2 ?? "#22242C", f, undefined, M);
}

// ------------------------------------------------------------------ Eau
/** Gerbe de gouttes au point `p`, direction `n`. `u` = temps (de jeu) depuis l'impact. */
export function gerbe(L: ListeO, u: number, p: V3, n: V3, force = 1, g = 0, nb = 40, e0 = 1, vie = 1.1, sol = 0.03): void {
  if (u < 0 || u > vie) return;
  for (let i = 0; i < nb; i++) {
    const a = alea(g + i * 3) * 2 * PI, b = alea(g + i * 7), v = (1.2 + 4 * b) * force, o = 0.35 + 0.9 * alea(g + i * 5), e = (0.022 + 0.042 * alea(g + i * 11)) * e0 * (1 - 0.5 * (u / vie));
    const y = p[1] + (0.3 + n[1] + Math.sin(a) * o * 0.8) * v * u - 6 * u * u;
    if (y > sol) sp(L, [p[0] + (n[0] + Math.cos(a) * o * 0.8) * v * u, y, p[2] + (n[2] + Math.sin(a * 1.7) * o * 0.8) * v * u], [e, e * 1.3, e], i % 4 ? "#CFE2F8" : "#FFFFFF", "lum", undefined, null, i % 4 ? 0.75 : 1.15);
  }
}
/** Couronne de gouttes : anneau perpendiculaire à `axe`, qui s'ouvre depuis le contact (LE choc de la volée). `r` = rayon atteint. */
export function couronne(L: ListeO, u: number, p: V3, axe: V3, r: number, g = 0, nb = 110, e0 = 1): void {
  if (u < 0) return;
  const M = tr(null, p, [-Math.atan2(axe[1], Math.hypot(axe[0], axe[2])), Math.atan2(axe[0], axe[2]), 0], 1, "YXZ");
  for (let i = 0; i < nb; i++) {
    const a = (i / nb) * 2 * PI + 0.3 * alea(g + i), v = 0.55 + 0.65 * alea(g + i * 7), rr = R * 0.92 + r * v, av = r * (0.55 * alea(g + i * 3) - 0.1), e = (0.02 + 0.05 * alea(g + i * 11) ** 1.6) * e0;
    const q = pt(M, [Math.cos(a) * rr, Math.sin(a) * rr, av]), y = q[1] - 0.35 * u * u * 13;
    if (y < 0.03) continue;
    sp(L, [q[0], y, q[2]], [e, e * (1 + 0.5 * v), e], i % 3 ? "#D8E8FA" : "#FFFFFF", "lum", undefined, null, i % 3 ? 0.85 : 1.35);
  }
}
/** Pluie autour de la caméra, au temps de jeu `u` : `long` = longueur des traits (0,5 temps réel ; 0,06 au ralenti extrême : des perles en suspens). */
export function averse(L: ListeO, u: number, cam: Vue, o: { n?: number; long?: number; r?: number; min?: number; lum?: number; e?: number } = {}): void {
  const n = o.n ?? 200, lg = o.long ?? 0.5, r = o.r ?? 12, f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], l = Math.hypot(...f) || 1, h = r * 0.85, min = o.min ?? 1.3, e = o.e ?? 0.018;
  const c: V3 = plus(cam.pos, f, (r * 0.5) / l);
  for (let i = 0; i < n; i++) {
    // cases fixes dans le monde : la pluie ne suit pas la caméra
    const X = alea(i * 5) * r, Z = alea(i * 7) * r, Y = alea(i * 3) * h - u * 13 * (0.85 + 0.3 * alea(i)), m = (v: number, k: number, w: number) => k + ((((v - k) % w) + w) % w) - w / 2;
    const p: V3 = [m(X, c[0], r), m(Y, c[1], h), m(Z, c[2], r)], d = dist3(p, cam.pos);
    if (p[1] < 0.06 || d < min) continue;
    const k = Math.min(1, d / 4), w = e * (0.7 + 0.3 * k);
    if (lg < 0.2) sp(L, p, [w * 1.9, w * 2.2 + lg * 0.3, w * 1.9], "#E4F0FF", "lum", undefined, null, 0.7 + 0.5 * alea(i * 13)); else bx(L, p, [w, lg, w], "#CFE4FF", "lum", [0, 0, 0.1], null, (o.lum ?? 0.62) * (0.6 + 0.4 * k), false);
  }
}
/** Éclaboussures au sol, autour d'un point, au temps de jeu `u`. */
export function ricochets(L: ListeO, u: number, c: V3, r: number, n = 40): void {
  for (let i = 0; i < n; i++) {
    const k = u * 3 + alea(i) * 7, v = k - Math.floor(k), g = Math.floor(k) * 13 + i, x = c[0] + (alea(g) - 0.5) * 2 * r, z = c[2] + (alea(g * 3) - 0.5) * 2 * r;
    for (let q = 0; q < 4; q++) { const a = q * 1.57 + i; sp(L, [x + Math.sin(a) * 0.18 * v, 0.03 + 0.5 * v * (1 - v), z + Math.cos(a) * 0.18 * v], [0.035, 0.045, 0.035], "#CFE4FF", "lum", undefined, null, 0.8 * (1 - v)); }
  }
}
/** Lueur ronde tournée vers la caméra. */
export function halo(L: ListeO, p: V3, cam: Vue, e: number, opac: number, tex = texHalo(), brut = 0.9): void {
  if (opac < 0.04 || dist3(p, cam.pos) < 0.7) return;
  const dx = cam.pos[0] - p[0], dy = cam.pos[1] - p[1], dz = cam.pos[2] - p[2];
  L.p.push({ m: tr(null, p, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], [e, e, 1], "YXZ"), tex, additif: true, alpha: true, opac: q5(opac), brut });
}
/** Confettis qui tombent dans une zone, à partir de `t0`. */
export function confettis(L: ListeO, T: number, t0: number, c: V3, s: V3, n: number, coul: string[], v = 1.7): void {
  if (T < t0) return;
  for (let i = 0; i < n; i++) {
    const vv = v * (0.6 + 0.6 * alea(i)), y = c[1] + s[1] / 2 - ((((T - t0) * vv + alea(i * 3) * s[1]) % s[1]) + s[1]) % s[1];
    if ((T - t0) * vv < c[1] + s[1] / 2 - y - 0.001 && T - t0 < s[1] / vv && c[1] + s[1] / 2 - y > (T - t0) * vv + s[1] * 0.75) continue;
    bx(L, [c[0] + (alea(i * 5) - 0.5) * s[0] + 0.4 * Math.sin(T * 2.2 + i), Math.max(0.03, y), c[2] + (alea(i * 7) - 0.5) * s[2]], [0.17, 0.11, 0.02], coul[i % coul.length], "lisse", [T * 3.3 + i, T * 2.1 + i * 2, i], null, undefined, false);
  }
}
