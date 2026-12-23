/** Lieu « bordeaux » — petits outils : instants calés sur les mots, ralentis, pivot pieds posés, saut de tête, genou à terre, filet à plusieurs ballons, caméra. PUR. */
import type { Cam } from "../../../../maths";
import { cut, t, type Donnees } from "../../../atelier/temps";
import { cy, tube, type ListeO } from "../../../atelier/dessin";
import { PI, borne, debout, k01, lisse, mel, type Pose, type V3 } from "../../../fleurs/poses";
import { brasVers, jambeVers, melAngle, plante, squelette, suit, trajet } from "../../../physique/mouvement";
import { R, TERRAIN, saut } from "../../commun";

export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const dist3 = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export { borne, k01, lisse, mel };

// ------------------------------------------------------------------ Instants (chapitre 3 = scène 3)
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
const calc = (d: Donnees) => ({ /** coupe d'un plan sur le mot k */ c: (k: number) => cut(d, 3, k), /** début du mot k */ w: (k: number) => t(d, 3, k) - d.dec, /** fin du chapitre */ fin: cut(d, 4, 0) });
export const K = (d: Donnees) => { let r = memo.get(d); if (!r) memo.set(d, (r = calc(d))); return r; };
/** Table temps vidéo → temps du jeu (ralentis) ; vitesse 1 hors de la table. */
export function temps(c: Array<[number, number]>, T: number): number {
  if (T <= c[0][0]) return c[0][1] + (T - c[0][0]);
  for (let i = 1; i < c.length; i++) if (T <= c[i][0]) return mel(c[i - 1][1], c[i][1], (T - c[i - 1][0]) / Math.max(1e-6, c[i][0] - c[i - 1][0]));
  const f = c[c.length - 1];
  return f[1] + (T - f[0]);
}

// ------------------------------------------------------------------ Corps
/** Repère d'un personnage : point du monde à (x vers sa gauche, y, z devant lui). */
export const local = (p: V3, ry: number) => { const s = Math.sin(ry), c = Math.cos(ry); return (x: number, y: number, z: number): V3 => [p[0] + c * x + s * z, p[1] + y, p[2] - s * x + c * z]; };
/** Debout, pieds plantés, haut du corps au choix. */
export const pose0 = (T: number, p: V3, ry: number, ech: number, g = 0, haut: Partial<Pose> = {}): Pose => plante(p, ry, ech, { ...debout(T, g), y: -0.015, ...haut });
/** Demi-tour sur place, pieds POSÉS l'un après l'autre. */
export function pivote(T: number, t0: number, t1: number, p: V3, a: number, b: number, ech: number, base: Pose, pas = 2): { ry: number; pose: Pose } {
  const k = borne((T - t0) / Math.max(0.05, t1 - t0)), ry = melAngle(a, b, lisse(k)), D = melAngle(a, b, 1) - a, n = pas * 2;
  const pied = (c: 1 | -1): { q: V3; h: number } => {
    let v = 0, h = 0;
    for (let i = 0; i < pas; i++) { const s = (2 * i + (c > 0 ? 0 : 1)) / n, u = borne((k - s) * n); v = u > 0 ? mel(i / pas, (i + 1) / pas, lisse(u)) : v; if (u > 0 && u < 1) h = Math.sin(PI * u) * 0.15 * ech; }
    const r = a + D * v;
    return { q: [p[0] + Math.cos(r) * 0.23 * ech * c, p[1] + h, p[2] - Math.sin(r) * 0.23 * ech * c], h };
  };
  const G = pied(1), Q = pied(-1), pose: Pose = { ...base, y: (base.y ?? 0) - 0.04 * Math.sin(PI * k) - 0.012 }, sq = squelette(p, ry, pose, ech);
  return { ry, pose: { ...pose, jg: jambeVers(sq, "g", G.q), jd: jambeVers(sq, "d", Q.q), pg: G.h * 1.5, pd: Q.h * 1.5 } };
}
export type Tete = { p: V3; ry: number; pose: Pose; front: V3; enLair: boolean };
/** Saut de tête complet : élan pieds posés, appel, envol, contact à `t0` au sommet, réception. `P` = pieds au sol sous le contact ; `front` = centre du ballon au contact (constant). */
export function monteTete(u: number, t0: number, P: V3, ry: number, h: number, ech: number, elan: [number, number] | null, derive = 1.0, v = 4.2): Tete {
  const d = 2 * Math.sqrt((2 * h) / 26), a = t0 - d / 2, D: V3 = [Math.sin(ry), 0, Math.cos(ry)], k = borne(u - t0, -d / 2, d / 2) * derive, s = saut(u, t0, P, ry, h, ech), p: V3 = [s.p[0] + D[0] * k, s.p[1], s.p[2] + D[2] * k];
  if (elan && u < a - 0.24) {
    const b: [number, number] = [P[0] - (D[0] * derive * d) / 2, P[2] - (D[2] * derive * d) / 2], l = Math.hypot(b[0] - elan[0], b[1] - elan[1]), q = suit(trajet([elan, b], a - 0.8 - l / v, v, { ryFin: ry }), u, ech, () => P[1], { amp: 1.25 });
    return { p: q.p, ry: q.ry, pose: { ...q.pose, tete: [0, -0.28, 0] }, front: s.front, enLair: false };
  }
  return { p, ry, pose: s.enLair ? s.pose : plante(p, ry, ech, s.pose), front: s.front, enLair: s.enLair };
}
/** Un genou à terre (le droit), pied GAUCHE à plat devant, mains croisées sur le genou gauche. */
export function genou(T: number, p: V3, ry: number, ech: number, tete: [number, number, number], torse = 0.4): Pose {
  const W = local(p, ry), base: Pose = { y: -0.28, torse: torse + 0.012 * Math.sin(T * 2), tete, bg: [-0.8, 0.1, -0.6], bd: [-0.8, 0.1, -0.6], jg: [0], jd: [0.08, 0.06, 1.5], pd: 1.35 }, sq = squelette(p, ry, base, ech);
  const jg = jambeVers(sq, "g", W(0.27 * ech, 0, 0.56 * ech)), q: Pose = { ...base, jg, pg: 0 }, s2 = squelette(p, ry, q, ech), g = s2.genouG.elements, k: V3 = [g[12], g[13] + 0.36 * ech, g[14]], c = Math.cos(ry), s = Math.sin(ry);
  return { ...q, bg: brasVers(s2, "g", [k[0] + 0.1 * c + 0.1 * s, k[1], k[2] - 0.1 * s + 0.1 * c]).m, bd: brasVers(s2, "d", [k[0] - 0.12 * c, k[1] + 0.12, k[2] + 0.12 * s]).m };
}
/** Sautille de joie. */
export function sautille(T: number, k: number, h = 0.4, per = 0.6): { y: number; plie: number; enLair: boolean } {
  const u = ((((T + k) / per) % 1) + 1) % 1, v = 0.62;
  if (u < v) { const a = u / v; return { y: 4 * h * a * (1 - a), plie: 0, enLair: a > 0.02 && a < 0.98 }; }
  return { y: 0, plie: 0.17 * Math.sin((PI * (u - v)) / (1 - v)), enLair: false };
}

// ------------------------------------------------------------------ Le but, avec autant de ballons que l'on veut
export type Choc = { t: number; x: number; y: number; force?: number };
/** Même but que `commun.but`, mais le filet répond à PLUSIEURS chocs. */
export function filet(L: ListeO, T: number, zl: number, s: 1 | -1, chocs: Choc[] = []): void {
  const l = TERRAIN.but, h = TERRAIN.hBut, N = 14, H = 6, c = "#E8ECF0", e = 0.028;
  for (const k of [-1, 1]) cy(L, [k * l, h / 2, zl], [0.2, h, 0.2], "#FBFBF8", "lisse", undefined, null, undefined, "poteau");
  tube(L, [-l - 0.1, h, zl], [0, h, zl], 0.2, "#FBFBF8", "lisse"); tube(L, [0, h, zl], [l + 0.1, h, zl], 0.2, "#FBFBF8", "lisse");
  const onde = (x: number, y: number) => {
    let r = 0.05 * Math.sin(T * 1.3 + x) * Math.sin((PI * y) / h);
    for (const q of chocs) { const u = T - q.t; if (u < 0 || u > 4) continue; const f = (q.force ?? 1) * (u < 0.09 ? u / 0.09 : Math.exp(-(u - 0.09) / 0.45) * (0.55 + 0.45 * Math.cos(u * 11))); r += 1.05 * f * Math.exp(-((x - q.x) ** 2 + (y - q.y) ** 2) / 2.6); }
    return r;
  };
  const f = (x: number, y: number): V3 => [x, y, zl + s * (2.4 * (1 - 0.35 * (y / h)) + onde(x, y))];
  for (let i = 0; i <= N; i++) { const x = -l + (i * 2 * l) / N; for (let j = 0; j < H; j++) tube(L, f(x, (j * h) / H), f(x, ((j + 1) * h) / H), e, c); tube(L, f(x, h), [x, h, zl], e, c); }
  for (let j = 0; j <= H; j++) { const y = (j * h) / H; for (let i = 0; i < N; i++) tube(L, f(-l + (i * 2 * l) / N, y), f(-l + ((i + 1) * 2 * l) / N, y), e, c); for (const k of [-1, 1]) tube(L, f(k * l, y), [k * l, y, zl], e, c); }
}
/** Profondeur du filet au repos à la hauteur y (centre du ballon qui le touche). */
export const fondNet = (y: number) => TERRAIN.p + 2.4 * (1 - 0.35 * (y / TERRAIN.hBut)) - R;
/** Le ballon après le filet : il le pousse, revient, retombe, s'arrête au sol. */
export function dansFilet(T: number, c: Choc, s: 1 | -1 = 1): { p: V3; rot: V3 } {
  const v = Math.max(0, T - c.t), f = (c.force ?? 1) * (v < 0.09 ? v / 0.09 : Math.exp(-(v - 0.09) / 0.45) * (0.55 + 0.45 * Math.cos(v * 11)));
  let y = c.y, w = Math.max(0, v - 0.16), H = Math.max(0, c.y - R); const d = Math.sqrt((2 * H) / 20);
  if (w < d) y = c.y - 10 * w * w; else { y = R; w -= d; for (let i = 0; i < 6; i++) { H *= 0.16; const q = 2 * Math.sqrt((2 * H) / 20); if (w < q) { y = R + 10 * w * (q - w); break; } w -= q; } }
  y = Math.max(R, y);
  const recul = 0.55 * (1 - Math.exp(-2.2 * Math.max(0, v - 0.16)));
  return { p: [c.x + 0.25 * recul, y, s * (fondNet(y) + 1.02 * Math.max(-0.1, f) - recul)], rot: [v * 3 * Math.exp(-v), 0.4, 0] };
}

// ------------------------------------------------------------------ Caméra
/** Secousse brève, amortie, après chaque instant de `t`. */
export function secoue(cam: Cam, T: number, t0: number[], a = 0.05, r = 0.16): Cam {
  let k = 0; for (const q of t0) if (T > q && T < q + 1) k = Math.max(k, Math.exp(-(T - q) / r));
  if (k < 0.01) return cam;
  const d: V3 = [a * k * Math.sin(T * 83), a * k * Math.cos(T * 71), a * k * Math.sin(T * 97 + 1)];
  return { ...cam, pos: [cam.pos[0] + d[0] * 0.5, cam.pos[1] + d[1], cam.pos[2] + d[2] * 0.5], look: [cam.look[0] - d[0], cam.look[1] - d[1] * 0.6, cam.look[2] + d[2]] };
}
/** Fond franchement flou, net sur `s`. */
export const flou = (cam: Cam, s: V3, o: Record<string, number> = {}) => ({ focus: dist3(cam.pos as V3, s), ouverture: 0.0011, flou: 0.009, ...o });
/** Courbe lisse qui passe par des points (Catmull-Rom), k 0..1. */
export function courbe(P: V3[], k: number): V3 {
  const n = P.length - 1, x = borne(k) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u)) as V3;
}
