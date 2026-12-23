/** Aides du lieu « castellane » : course à pied posé (pistes courbes), corps debout, accroupis, assis par terre, chutes, bras seul en gros plan, linge au vent, caméra. PUR. */
import { Matrix4, Vector3 } from "three";
import type { Cam } from "../../../../maths";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { F, acteur, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { PI, alea, borne, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { jambeVers, melAngle, mixP, plante, regarde, respire, saisir, squelette } from "../../../physique/mouvement";
export { F, PI, acteur, alea, borne, bx, cy, debout, fen, jambeVers, k01, lisse, liste, mel, melAngle, mixP, nuance, plante, pq, pt, regarde, respire, saisir, sp, squelette, tr, tube };
export type { ActeurM, Fam, Face, ListeO, M4, Mb, Pose, Style, V3 };

export type P2 = [number, number];
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const dist = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const vers = (a: V3 | P2, b: V3 | P2): number => Math.atan2(b[0] - a[0], b[b.length - 1] - a[a.length - 1]);
/** Point du repère d'un corps (pieds, lacet) vers le monde. */
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + Math.cos(ry) * v[0] + Math.sin(ry) * v[2], p[1] + v[1], p[2] - Math.sin(ry) * v[0] + Math.cos(ry) * v[2]];
export const cligne = (T: number, g = 0): boolean => (T * 0.31 + alea(g) * 3) % 1 < 0.03;

// ------------------------------------------------------------------ Courir sur une piste courbe
export type Piste = { x: number[]; z: number[]; s: number[]; l: number };
/** Courbe lisse (Catmull-Rom) qui passe par tous les points, avec la distance cumulée. */
export function piste(P: P2[], n = 16): Piste {
  const x: number[] = [], z: number[] = [], s = [0], N = P.length - 1;
  for (let i = 0; i < N; i++) for (let k = i ? 1 : 0; k <= n; k++) {
    const u = k / n, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(N, i + 2)];
    const q = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u);
    x.push(q(0)); z.push(q(1));
    const m = x.length - 1; if (m) s.push(s[m - 1] + Math.hypot(x[m] - x[m - 1], z[m] - z[m - 1]));
  }
  return { x, z, s, l: s[s.length - 1] };
}
/** Point et cap à la distance `s` (prolongée tout droit avant le départ et après l'arrivée). */
export function sur(q: Piste, s: number): { x: number; z: number; ry: number } {
  let i = 1; const n = q.s.length - 1;
  while (i < n && q.s[i] < s) i++;
  const k = (s - q.s[i - 1]) / Math.max(1e-6, q.s[i] - q.s[i - 1]);
  return { x: mel(q.x[i - 1], q.x[i], k), z: mel(q.z[i - 1], q.z[i], k), ry: Math.atan2(q.x[i] - q.x[i - 1], q.z[i] - q.z[i - 1]) };
}
/** Distance le long d'une piste où passe le plus près le point (x, z). */
export function abscisse(q: Piste, x: number, z: number): number { let m = 1e9, r = 0; for (let i = 0; i < q.s.length; i++) { const e = Math.hypot(q.x[i] - x, q.z[i] - z); if (e < m) { m = e; r = q.s[i]; } } return r; }
/** Distance le long d'une piste qui avance toujours vers +z, à la cote `z` (prolongée aux deux bouts). */
export function sZ(q: Piste, z: number): number { let i = 1; const n = q.z.length - 1; while (i < n && q.z[i] < z) i++; return q.s[i - 1] + ((q.s[i] - q.s[i - 1]) * (z - q.z[i - 1])) / Math.max(1e-6, q.z[i] - q.z[i - 1]); }
/** Semelle posée sur le ballon (centre `b`, rayon `r`), l'autre pied planté. */
export function surBallon(p: V3, ry: number, ech: number, pose: Pose, cote: "g" | "d", b: V3, r: number, k = 1): Pose {
  const q = plante(p, ry, ech, pose), sq = squelette(p, ry, q, ech), P = cote === "g" ? q.jg : q.jd, sol = [p[0] + Math.cos(ry) * 0.23 * ech * (cote === "g" ? 1 : -1), p[1], p[2] - Math.sin(ry) * 0.23 * ech * (cote === "g" ? 1 : -1)] as V3;
  void P; const C: V3 = [mel(sol[0], b[0], k), mel(sol[1], b[1] + r - 0.01, k) + 0.12 * Math.sin(PI * k), mel(sol[2], b[2], k)], J = jambeVers(sq, cote, C);
  return cote === "g" ? { ...q, jg: J, pg: -0.12 * k } : { ...q, jd: J, pd: -0.12 * k };
}
/** Cap lissé (moyenne sur ± e). */
export const cap = (q: Piste, s: number, e = 0.6): number => { const a = sur(q, s - e), b = sur(q, s + e); return Math.atan2(b.x - a.x, b.z - a.z); };
/** Course : chaque pied reste VRAIMENT posé pendant l'appui, puis repasse devant, talon haut. `s` = distance parcourue, `v` = vitesse (u/s). */
export function court(q: Piste, s: number, v: number, ech: number, o: { g?: number; ry?: number; tete?: [number, number, number?]; haut?: Partial<Pose>; plie?: number } = {}): { p: V3; ry: number; pose: Pose } {
  const L = ech * borne(0.62 + 0.17 * v, 0.7, 1.6), a = 0.27, g = o.g ?? 0, f = s / L + g, c0 = sur(q, s), ry = o.ry ?? cap(q, s), p: V3 = [c0.x, 0, c0.z];
  const pied = (c: 1 | -1) => {
    const off = c > 0 ? 0 : 1, k = Math.floor((f - off + a) / 2), u0 = f - off - 2 * k, S = (m: number) => (2 * m + off - g) * L;
    let sf = S(k), h = 0, t = 0;
    if (u0 > a) { const u = (u0 - a) / (2 - 2 * a); sf = mel(S(k), S(k + 1), lisse(u)); h = ech * borne(0.1 + 0.075 * v, 0.1, 0.52) * Math.sin(PI * u ** 0.8); t = 0.95 * Math.sin(PI * borne(u / 0.62)) * borne(v / 4) - 0.3 * Math.sin(PI * borne((u - 0.55) / 0.45)); }
    const w = sur(q, sf), cc = cap(q, sf), e = 0.13 * ech * c;
    return { P: [w.x + Math.cos(cc) * e, h, w.z - Math.sin(cc) * e] as V3, t, rel: (sf - s) / ech };
  };
  const G = pied(1), R = pied(-1), pose: Pose = { ...debout(0), y: -0.11 - 0.03 * Math.cos(2 * PI * f) - (o.plie ?? 0), torse: 0.08 + 0.025 * v, tete: o.tete ?? [0, 0.02, 0], bg: [borne(0.95 * G.rel, -0.95, 0.95), 0.16, -1.25], bd: [borne(0.95 * R.rel, -0.95, 0.95), 0.16, -1.25], ...o.haut };
  const sq = squelette(p, ry, pose, ech);
  return { p, ry, pose: { ...pose, jg: jambeVers(sq, "g", G.P), jd: jambeVers(sq, "d", R.P), pg: G.t, pd: R.t } };
}

// ------------------------------------------------------------------ Debout, accroupi, assis par terre
export type Opt = { ech?: number; g?: number; regard?: V3; tete?: [number, number, number?]; torse?: number; roulis?: number; y?: number; bg?: Mb; bd?: Mb; /** points du monde touchés */ mg?: V3; md?: V3; kg?: number; kd?: number; fort?: number; ouv?: number; figurant?: boolean; touche?: string[]; plus?: ActeurM["plus"]; ecart?: number; posture?: ActeurM["posture"]; enLair?: boolean };
const mains = (p: V3, ry: number, e: number, q: Pose, o: Opt): Pose => { let r = q; if (o.mg) r = saisir(p, ry, e, r, { g: o.mg }, o.kg ?? 1); if (o.md) r = saisir(p, ry, e, r, { d: o.md }, o.kd ?? 1); return r; };
/** Debout (ou accroupi : `y` ≈ −0,5), pieds plantés, qui respire et regarde ; `mg` / `md` = points que les mains touchent. */
export function tient(T: number, id: string, style: Style, face: Face, p: V3, ry: number, o: Opt = {}): ActeurM {
  const e = o.ech ?? 1, g = o.g ?? id.length * 1.3, b0 = debout(T, g);
  let q: Pose = { ...b0, y: -0.012 + (o.y ?? 0), torse: o.torse ?? 0.02, roulis: (o.roulis ?? 0) + 0.01 * Math.sin(T * 1.1 + g), bg: o.bg ?? b0.bg, bd: o.bd ?? b0.bd };
  q.tete = o.tete ?? (o.regard ? regarde([p[0], p[1] + (o.y ?? 0) * e, p[2]], ry, e, o.regard) : [0.04 * Math.sin(T * 0.7 + g), 0.02, 0]);
  if (o.tete === undefined && o.regard && o.torse) q.tete = [q.tete[0], q.tete[1] - o.torse * 0.8, 0];
  q = plante(p, ry, e, respire(q, T, g, o.fort ?? 0.06), o.ecart);
  return acteur(id, p, ry, e, mains(p, ry, e, q, o), style, face, { ouv: o.ouv ?? 0, figurant: o.figurant, plus: o.plus, posture: o.posture, etat: { touche: o.touche, enLair: o.enLair } });
}
/** Assis par terre, jambes devant, mains posées derrière. */
export function parTerre(T: number, g = 0): Pose { const r = 0.02 * Math.sin(T * 2 + g); return { y: -0.68, torse: -0.24 + r, tete: [0, 0.16, 0], jg: [-1.56, 0.2, 0.08], jd: [-1.8, 0.16, 0.6], pg: -1.0, pd: -0.8, bg: [0.55, 0.42, -0.15], bd: [0.55, 0.42, -0.15] }; }
/** Tacle glissé : une jambe tendue, l'autre pliée, buste en arrière. */
export const TACLE: Pose = { y: -0.67, torse: -0.5, tete: [0, 0.35, 0], jg: [-1.6, 0.02, 0.04], jd: [-2.0, 0.34, 1.5], pg: -0.9, pd: 0.2, bg: [0.7, 0.7, -0.2], bd: [-0.3, 1.1, -0.4] };
/** Défenseur prêt : jambes fléchies, bras écartés. */
export const pret = (T: number, g = 0): Pose => ({ ...debout(T, g), y: -0.16 + 0.03 * Math.sin(T * 9 + g), torse: 0.28, tete: [0, 0.12, 0], bg: [-0.35, 0.65, -0.7], bd: [-0.35, 0.65, -0.7] });
/** Petit saut de joie répété : hauteur, flexion, en l'air. */
export function sautille(T: number, k: number, h = 0.4, per = 0.6): { y: number; plie: number; enLair: boolean } {
  const u = ((((T + k) / per) % 1) + 1) % 1, v = 0.62;
  if (u < v) { const a = u / v; return { y: 4 * h * a * (1 - a), plie: 0, enLair: a > 0.02 && a < 0.98 }; }
  return { y: 0, plie: 0.17 * Math.sin((PI * (u - v)) / (1 - v)), enLair: false };
}
/** Gosse qui saute de joie, bras en l'air. */
export function joie(T: number, id: string, style: Style, p: V3, ry: number, e: number, g: number, o: { h?: number; regard?: V3; figurant?: boolean; bras?: -1 | 0 | 1 | 2; touche?: string[] } = {}): ActeurM {
  const s = sautille(T, alea(g) * 0.6, o.h ?? 0.4, 0.52 + 0.12 * alea(g * 3)), r = 0.12 * Math.sin(T * 8 + g), q: V3 = [p[0], p[1] + s.y * e, p[2]];
  const up: Mb = [-2.75 + r, 0.32, -0.2], bas: Mb = [-0.9 + r, 0.5, -1.5], b = o.bras ?? 2;
  const pose: Pose = { ...debout(T, g), y: -0.02 - s.plie, torse: 0.02, tete: o.regard ? regarde(p, ry, e, o.regard) : [0, -0.12, 0], bg: b > 0 ? up : bas, bd: b === 2 || b < 0 ? up : bas, ...(s.enLair ? { jg: [-0.25, 0.1, 0.7], jd: [0.05, 0.1, 0.55], pg: 0.5, pd: 0.5 } : {}) };
  return acteur(id, q, ry, e, s.enLair ? pose : plante(q, ry, e, pose), style, F("joie", "haut", "rire", [0, 0], ["joues"]), { ouv: 1 + (Math.sin(T * 11 + g) > 0 ? 1 : 0), figurant: o.figurant, etat: { enLair: s.enLair, touche: o.touche } });
}
/** Tourne la tête sans toucher au corps. */
export function tourne(a: ActeurM, lacet: number, tangage = 0): ActeurM {
  const t0 = a.pose.tete ?? [0, 0, 0], tete: [number, number, number] = [borne(t0[0] + lacet, -1.2, 1.2), borne(t0[1] + tangage, -0.7, 0.7), t0[2] ?? 0];
  return { ...a, pose: { ...a.pose, tete }, sq: { ...a.sq, tete: tr(a.sq.torse, [0, 1.0, 0], [tete[1], tete[0], tete[2]], 1, "YXZ") } };
}

// ------------------------------------------------------------------ Un bras seul (gros plans) : y du repère rendu = vers le coude
export type Manche = { haut: string; peau: string; k?: Fam; nu?: boolean };
export function brasSeul(L: ListeO, coude: V3, main: V3, m: Manche, pouce: V3 = [0, 0, 1], e = 1): M4 {
  const Y: V3 = [coude[0] - main[0], coude[1] - main[1], coude[2] - main[2]], y = new Vector3(...Y).normalize(), z0 = new Vector3(...pouce), z = z0.sub(y.clone().multiplyScalar(z0.dot(y))).normalize(), x = new Vector3().crossVectors(y, z);
  const M = new Matrix4().makeBasis(x, y, z).setPosition(main[0], main[1], main[2]);
  const B = (p: V3, s: V3, c: string, k: Fam, r?: V3) => bx(L, [p[0] * e, p[1] * e, p[2] * e], [s[0] * e, s[1] * e, s[2] * e], c, k, r, M, undefined, false);
  B([0, 0.085, 0], [0.32, 0.17, 0.33], m.peau, "peau"); B([0, 0.12, 0.19], [0.11, 0.13, 0.13], m.peau, "peau", [-0.3, 0, 0]);
  for (let i = 0; i < 4; i++) B([-0.123 + i * 0.082, -0.01, 0.03], [0.07, 0.09, 0.27], m.peau, "peau");
  if (m.nu) { B([0, 0.42, 0], [0.32, 0.56, 0.33], m.peau, "peau"); B([0, 1.0, 0], [0.42, 0.66, 0.44], m.haut, m.k ?? "tissu"); }
  else { B([0, 0.2, 0], [0.42, 0.08, 0.43], nuance(m.haut, 0.85), m.k ?? "tissu"); B([0, 0.62, 0], [0.4, 0.8, 0.41], m.haut, m.k ?? "tissu"); B([0, 1.35, 0], [0.42, 0.8, 0.43], m.haut, m.k ?? "tissu"); }
  return M;
}

// ------------------------------------------------------------------ Le linge qui claque au vent
export type Piece = { l: number; h: number; c: string; /** chemise : deux manches */ chemise?: boolean };
/** Corde tendue de `a` à `b` et pièces accrochées, qui ondulent (trois lames par pièce). */
export function linge(L: ListeO, T: number, a: V3, b: V3, P: Piece[], vent = 1, g = 0): void {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), ry = -Math.atan2(b[2] - a[2], b[0] - a[0]), creux = 0.03 * l, tot = P.reduce((s, p) => s + p.l + 0.22, 0), Y = (u: number) => mel(a[1], b[1], u) - creux * 4 * u * (1 - u);
  const n = Math.max(3, Math.ceil(l / 2)); let pre: V3 = a;
  for (let i = 1; i <= n; i++) { const u = i / n, q: V3 = [mel(a[0], b[0], u), Y(u), mel(a[2], b[2], u)]; tube(L, pre, q, 0.05, "#D8D4C8"); pre = q; }
  let x = (l - tot) / 2 + 0.11;
  P.forEach((p, i) => {
    const u = (x + p.l / 2) / l, M = tr(null, [mel(a[0], b[0], u), Y(u), mel(a[2], b[2], u)], [0, ry, 0]), n3 = p.l > 1 ? 4 : 2, w = p.l / n3;
    for (let k = 0; k < n3; k++) {
      const ph = T * 3.1 + i * 1.7 + g + k * 0.55, o = vent * (0.22 + 0.16 * Math.sin(ph) + 0.08 * Math.sin(ph * 1.9)), S = tr(M, [-p.l / 2 + w * (k + 0.5), 0, 0], [o, 0, 0]);
      bx(L, [0, -p.h * 0.25, 0.02 * Math.sin(ph)], [w + 0.03, p.h * 0.5 + 0.03, 0.045], p.c, "tissu", undefined, S, undefined, false);
      bx(L, [0, -p.h * 0.74, 0.05 + 0.08 * vent * Math.sin(ph + 0.7)], [w + 0.03, p.h * 0.52, 0.045], nuance(p.c, 0.96), "tissu", [0.3 * vent * Math.sin(ph + 0.7), 0, 0], S, undefined, false);
      if (p.chemise && (k === 0 || k === n3 - 1)) bx(L, [(k ? 1 : -1) * (w * 0.5 + 0.1), -p.h * 0.32, 0], [0.22, p.h * 0.5, 0.05], p.c, "tissu", [0, 0, (k ? 1 : -1) * 0.25], S, undefined, false);
    }
    for (const s of [-1, 1]) bx(L, [s * p.l * 0.4, 0.02, 0], [0.06, 0.16, 0.07], "#D8A860", "bois", undefined, M, undefined, false);
    x += p.l + 0.22;
  });
}

// ------------------------------------------------------------------ Caméra
/** Secousse brève, amortie, après chaque instant de `t`. */
export function secoue(cam: Cam, T: number, t0: number[], a = 0.05, r = 0.16): Cam {
  let k = 0; for (const q of t0) if (T > q && T < q + 1) k = Math.max(k, Math.exp(-(T - q) / r));
  if (k < 0.01) return cam;
  const d: V3 = [a * k * Math.sin(T * 83), a * k * Math.cos(T * 71), a * k * Math.sin(T * 97 + 1)];
  return { ...cam, pos: [cam.pos[0] + d[0] * 0.5, cam.pos[1] + d[1], cam.pos[2] + d[2] * 0.5], look: [cam.look[0] - d[0], cam.look[1] - d[1] * 0.6, cam.look[2] + d[2]] };
}
