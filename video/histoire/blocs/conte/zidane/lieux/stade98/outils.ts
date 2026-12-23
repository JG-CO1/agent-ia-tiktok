/** Lieu « stade98 » — petits outils : instants calés sur les mots, ralentis, pivot pieds posés, saut de tête complet, caméra. PUR. */
import type { Cam } from "../../../../maths";
import { cut, t, type Donnees } from "../../../atelier/temps";
import { PI, borne, debout, k01, lisse, mel, pt, type Pose, type V3 } from "../../../fleurs/poses";
import { jambeVers, melAngle, plante, squelette, suit, trajet } from "../../../physique/mouvement";
import { R, saut } from "../../commun";

export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const dist3 = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ------------------------------------------------------------------ Instants
const m = new WeakMap<Donnees, ReturnType<typeof calc>>();
const calc = (d: Donnees) => ({
  /** coupe d'un plan sur le mot k du chapitre 4 / de l'ouverture */ c: (k: number) => cut(d, 4, k), o: (k: number) => cut(d, 0, k),
  /** début du mot k */ w: (k: number) => t(d, 4, k) - d.dec, w0: (k: number) => t(d, 0, k) - d.dec,
});
export const K = (d: Donnees) => { let r = m.get(d); if (!r) m.set(d, (r = calc(d))); return r; };
/** Table temps vidéo → temps du jeu (ralentis, accélérés) ; vitesse 1 hors de la table. */
export function temps(c: Array<[number, number]>, T: number): number {
  if (T <= c[0][0]) return c[0][1] + (T - c[0][0]);
  for (let i = 1; i < c.length; i++) if (T <= c[i][0]) return mel(c[i - 1][1], c[i][1], (T - c[i - 1][0]) / Math.max(1e-6, c[i][0] - c[i - 1][0]));
  const f = c[c.length - 1];
  return f[1] + (T - f[0]);
}

// ------------------------------------------------------------------ Corps
/** Demi-tour (ou quart de tour) sur place, pieds POSÉS : les pieds se déplacent l'un après l'autre, le corps tourne sans patiner. `pas` = nombre de paires de pas. */
export function pivote(T: number, t0: number, t1: number, p: V3, ryA: number, ryB: number, ech: number, base: Pose, pas = 2): { ry: number; pose: Pose } {
  const k = borne((T - t0) / Math.max(0.05, t1 - t0)), ry = melAngle(ryA, ryB, lisse(k)), D = melAngle(ryA, ryB, 1) - ryA, n = pas * 2;
  const pied = (c: 1 | -1): { q: V3; h: number } => {
    let a = 0, h = 0;
    for (let i = 0; i < pas; i++) { const s = (2 * i + (c > 0 ? 0 : 1)) / n, u = borne((k - s) * n); a = u > 0 ? mel(i / pas, (i + 1) / pas, lisse(u)) : a; if (u > 0 && u < 1) h = Math.sin(PI * u) * 0.16 * ech; }
    const r = ryA + D * a;
    return { q: [p[0] + Math.cos(r) * 0.23 * ech * c, p[1] + h, p[2] - Math.sin(r) * 0.23 * ech * c], h };
  };
  const G = pied(1), R = pied(-1), pose: Pose = { ...base, y: (base.y ?? 0) - 0.045 * Math.sin(PI * borne(k)) - 0.012 }, sq = squelette(p, ry, pose, ech);
  return { ry, pose: { ...pose, jg: jambeVers(sq, "g", G.q), jd: jambeVers(sq, "d", R.q), pg: G.h * 1.5, pd: R.h * 1.5 } };
}
export type Tete = { p: V3; ry: number; pose: Pose; /** centre du ballon au contact (constant) */ front: V3; enLair: boolean };
/**
 * Saut de tête complet : course d'élan pieds posés, appel fléchi, envol avec une petite dérive, contact à `t0` au sommet, réception amortie.
 * `P` = pieds au sol sous le point de contact, `elan` = départ de la course (point au sol), `h` = hauteur du saut. Tout est fonction du temps de jeu `u`.
 */
export function monteTete(u: number, t0: number, P: V3, ry: number, h: number, ech: number, elan: [number, number] | null, derive = 1.2, v = 4.4): Tete {
  const d = 2 * Math.sqrt((2 * h) / 26), a = t0 - d / 2, dir: V3 = [Math.sin(ry), 0, Math.cos(ry)], x = borne(u - t0, -d / 2, d / 2), k = (x > 0 ? 0.3 * x : x) * derive;
  // le contact est sur le FRONT (haut du visage), pas sur le nez : les yeux restent visibles sous le ballon
  const S0 = saut(t0, t0, P, ry, h, ech), front = pt(squelette(S0.p, ry, S0.pose, ech).tete, [0, 0.8, 0.4 + (R * 0.94) / ech]);
  const s = { ...saut(u, t0, P, ry, h, ech), front }, p: V3 = [s.p[0] + dir[0] * k, s.p[1], s.p[2] + dir[2] * k];
  if (elan && u < a - 0.24) {
    const but: [number, number] = [P[0] - (dir[0] * derive * d) / 2, P[2] - (dir[2] * derive * d) / 2], l = Math.hypot(but[0] - elan[0], but[1] - elan[1]);
    const q = suit(trajet([elan, but], a - 0.48 - 0.32 - l / v, v, { ryFin: ry }), u, ech, () => P[1], { amp: 1.25 });
    return { p: q.p, ry: q.ry, pose: { ...q.pose, tete: [q.pose.tete?.[0] ?? 0, -0.28, 0] }, front: s.front, enLair: false };
  }
  return { p, ry, pose: s.enLair ? s.pose : plante(p, ry, ech, s.pose), front: s.front, enLair: s.enLair };
}
/** Debout, pieds plantés, bras au choix. */
export const pose0 = (T: number, p: V3, ry: number, ech: number, g = 0, haut: Partial<Pose> = {}): Pose => plante(p, ry, ech, { ...debout(T, g), y: -0.015, ...haut });
/** Sautille de joie (h petit) : `k` = décalage de phase. Renvoie la hauteur et l'état en l'air ; pose à compléter. */
export function sautille(T: number, k: number, h = 0.45, per = 0.62): { y: number; plie: number; enLair: boolean } {
  const u = ((((T + k) / per) % 1) + 1) % 1, vol = 0.62;
  if (u < vol) { const a = u / vol; return { y: 4 * h * a * (1 - a), plie: 0, enLair: a > 0.02 && a < 0.98 }; }
  return { y: 0, plie: 0.17 * Math.sin((PI * (u - vol)) / (1 - vol)), enLair: false };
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
/** Courbe lisse qui passe par des points (Catmull-Rom), k 0..1 : pour les mouvements de grue. */
export function courbe(P: V3[], k: number): V3 {
  const n = P.length - 1, x = borne(k) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u)) as V3;
}
export { k01, lisse, mel, borne };
