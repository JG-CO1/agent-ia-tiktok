/** Aides du lieu « cannes » : course pied posé, corps debout / assis / à genoux, chute, bras seul (gros plans), secousse de caméra. PUR. */
import { Matrix4, Vector3 } from "three";
import type { Cam } from "../../../../maths";
import { nuance } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, brasVers, jambeVers, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
export { F, PI, acteur, alea, assisSur, borne, brasVers, bx, cy, debout, fen, jambeVers, k01, lisse, liste, mel, mixM, mixP, nuance, plante, pq, pt, regarde, respire, saisir, sp, squelette, suit, tr, trajet, tube };
export type { ActeurM, Fam, Face, ListeO, M4, Mb, Pose, Style, V3 };

export type P2 = [number, number];
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const dist = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Point du repère d'un corps (pieds, lacet) vers le monde : x à sa gauche, z devant lui. */
export const loc = (p: V3, ry: number, v: V3, e = 1): V3 => [p[0] + (Math.cos(ry) * v[0] + Math.sin(ry) * v[2]) * e, p[1] + v[1] * e, p[2] + (-Math.sin(ry) * v[0] + Math.cos(ry) * v[2]) * e];
export const cligne = (T: number, g = 0): boolean => (T * 0.31 + alea(g) * 3) % 1 < 0.03;
const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, false);
export { B };

// ------------------------------------------------------------------ Course sur une piste courbe, pied d'appui vraiment posé
export type Piste = { x: number[]; z: number[]; s: number[]; l: number };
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
export function sur(q: Piste, s: number): { x: number; z: number } {
  let i = 1; const n = q.s.length - 1;
  while (i < n && q.s[i] < s) i++;
  const k = (s - q.s[i - 1]) / Math.max(1e-6, q.s[i] - q.s[i - 1]);
  return { x: mel(q.x[i - 1], q.x[i], k), z: mel(q.z[i - 1], q.z[i], k) };
}
export const cap = (q: Piste, s: number, e = 0.6): number => { const a = sur(q, s - e), b = sur(q, s + e); return Math.atan2(b.x - a.x, b.z - a.z); };
export type Allure = { p: V3; ry: number; pose: Pose };
/** Course : `s` = distance parcourue, `v` = vitesse (u/s). Chaque pied reste posé pendant l'appui, puis repasse devant, talon haut. */
export function court(q: Piste, s: number, v: number, ech: number, o: { g?: number; ry?: number; tete?: [number, number, number?]; haut?: Partial<Pose>; plie?: number } = {}): Allure {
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

// ------------------------------------------------------------------ Corps immobiles
export type Opt = { ech?: number; g?: number; regard?: V3; tete?: [number, number, number?]; torse?: number; roulis?: number; y?: number; bg?: Mb; bd?: Mb; /** points du monde touchés */ mg?: V3; md?: V3; kg?: number; kd?: number; fort?: number; ouv?: number; figurant?: boolean; touche?: string[]; plus?: ActeurM["plus"]; ecart?: number; enLair?: boolean; apparait?: boolean; saisit?: string[]; pieds?: V3 };
const mains = (p: V3, ry: number, e: number, q: Pose, o: Opt): Pose => { let r = q; if (o.mg) r = saisir(p, ry, e, r, { g: o.mg }, o.kg ?? 1); if (o.md) r = saisir(p, ry, e, r, { d: o.md }, o.kd ?? 1); return r; };
const etat = (o: Opt): ActeurM["etat"] => ({ touche: o.touche, enLair: o.enLair, apparait: o.apparait, saisit: o.saisit });
const tete = (T: number, p: V3, ry: number, e: number, g: number, bas: number, torse: number, o: Opt): [number, number, number?] => {
  if (o.tete) return o.tete;
  if (!o.regard) return [0.04 * Math.sin(T * 0.7 + g), 0.02, 0];
  const r = regarde([p[0], p[1] + bas * e, p[2]], ry, e, o.regard); return [r[0], borne(r[1] - torse * 0.8, -0.7, 0.7), 0];
};
/** Debout (ou fléchi : `y` < 0), pieds plantés, qui respire et regarde. */
export function tient(T: number, id: string, style: Style, face: Face, p: V3, ry: number, o: Opt = {}): ActeurM {
  const e = o.ech ?? 1, g = o.g ?? id.length * 1.3, b0 = debout(T, g);
  let q: Pose = { ...b0, y: -0.012 + (o.y ?? 0), torse: o.torse ?? 0.02, roulis: (o.roulis ?? 0) + 0.01 * Math.sin(T * 1.1 + g), bg: o.bg ?? b0.bg, bd: o.bd ?? b0.bd };
  q.tete = tete(T, p, ry, e, g, o.y ?? 0, o.torse ?? 0, o);
  q = plante(p, ry, e, respire(q, T, g, o.fort ?? 0.06), o.ecart);
  return acteur(id, p, ry, e, mains(p, ry, e, q, o), style, face, { ouv: o.ouv ?? 0, figurant: o.figurant, plus: o.plus, etat: etat(o) });
}
/** Assis sur une assise de hauteur `h`. */
export function assied(T: number, id: string, style: Style, face: Face, p: V3, ry: number, h: number, o: Opt = {}): ActeurM {
  const e = o.ech ?? 1, g = o.g ?? id.length * 1.3;
  let q = assisSur(T, h, e, g);
  q.y = (q.y ?? 0) + (o.y ?? 0); if (o.torse !== undefined) q.torse = o.torse; q.roulis = o.roulis; if (o.bg) q.bg = o.bg; if (o.bd) q.bd = o.bd;
  q.tete = tete(T, p, ry, e, g, q.y ?? 0, q.torse ?? 0, o);
  q = respire(q, T, g, o.fort ?? 0.06);
  return acteur(id, p, ry, e, mains(p, ry, e, q, o), style, face, { posture: "assis", ouv: o.ouv ?? 0, figurant: o.figurant, plus: o.plus, etat: etat(o) });
}
/** À genoux. `y` (< 0) : plus il est bas, plus il s'assoit sur ses talons (−0,29 : dressé ; −0,5 : penché au ras du sol). */
export function agenoux(T: number, id: string, style: Style, face: Face, p: V3, ry: number, o: Opt = {}): ActeurM {
  const e = o.ech ?? 1, g = o.g ?? 1, y = -0.29 + (o.y ?? 0), a = Math.acos(borne((0.95 + y - 0.2) / 0.475, 0.05, 1)), j: Mb = [-a, 0.14, a + 1.52];
  let q: Pose = { ...debout(T, g), y, torse: o.torse ?? 0.2, roulis: o.roulis, jg: j, jd: j, pg: 1.25, pd: 1.25, bg: o.bg ?? [-0.5, 0.2, -0.6], bd: o.bd ?? [-0.5, 0.2, -0.6] };
  q.tete = tete(T, p, ry, e, g, y, q.torse ?? 0, o);
  q = respire(q, T, g, o.fort ?? 0.1);
  return acteur(id, p, ry, e, mains(p, ry, e, q, o), style, face, { posture: "genoux", ouv: o.ouv ?? 0, plus: o.plus, etat: etat(o) });
}
/** Personnage qui suit une allure (marche, course). */
export const va = (id: string, a: Allure, ech: number, style: Style, face: Face, o: Partial<ActeurM> = {}): ActeurM => acteur(id, a.p, a.ry, ech, a.pose, style, face, o);
/** Défenseur prêt : jambes fléchies, bras écartés. */
export const PRET = (T: number, g = 0): Opt => ({ y: -0.14 + 0.03 * Math.sin(T * 9 + g), torse: 0.26, bg: [-0.35, 0.65, -0.7], bd: [-0.35, 0.65, -0.7] });
/** Tacle glissé : une jambe tendue, l'autre pliée, buste en arrière. */
export const TACLE: Pose = { y: -0.7, torse: -0.5, tete: [0, 0.35, 0], jg: [-1.62, 0.02, 0.05], jd: [-0.95, 0.25, 1.75], pg: -0.9, pd: 0.4, bg: [0.7, 0.7, -0.2], bd: [-0.3, 1.1, -0.4] };

// ------------------------------------------------------------------ Un bras seul (gros plans) : y du repère rendu = vers le coude
export function brasSeul(L: ListeO, coude: V3, main: V3, m: { haut: string; peau: string; k?: Fam; nu?: boolean }, pouce: V3 = [0, 0, 1], e = 1): M4 {
  const y = new Vector3(coude[0] - main[0], coude[1] - main[1], coude[2] - main[2]).normalize(), z0 = new Vector3(...pouce), z = z0.sub(y.clone().multiplyScalar(z0.dot(y))).normalize(), x = new Vector3().crossVectors(y, z);
  const M = new Matrix4().makeBasis(x, y, z).setPosition(main[0], main[1], main[2]);
  const b = (p: V3, s: V3, c: string, k: Fam, r?: V3) => B(L, [p[0] * e, p[1] * e, p[2] * e], [s[0] * e, s[1] * e, s[2] * e], c, k, M, r);
  b([0, 0.085, 0], [0.32, 0.17, 0.33], m.peau, "peau"); b([0, 0.12, 0.19], [0.11, 0.13, 0.13], m.peau, "peau", [-0.3, 0, 0]);
  for (let i = 0; i < 4; i++) b([-0.123 + i * 0.082, -0.01, 0.03], [0.07, 0.09, 0.27], m.peau, "peau");
  if (m.nu) { b([0, 0.42, 0], [0.32, 0.56, 0.33], m.peau, "peau"); b([0, 1.0, 0], [0.42, 0.66, 0.44], m.haut, m.k ?? "tissu"); }
  else { b([0, 0.2, 0], [0.42, 0.08, 0.43], nuance(m.haut, 0.85), m.k ?? "tissu"); b([0, 0.62, 0], [0.4, 0.8, 0.41], m.haut, m.k ?? "tissu"); b([0, 1.35, 0], [0.42, 0.8, 0.43], m.haut, m.k ?? "tissu"); }
  return M;
}

// ------------------------------------------------------------------ Caméra
/** Secousse brève, amortie, après chaque instant de `t`. */
export function secoue(cam: Cam, T: number, t0: number[], a = 0.05, r = 0.16): Cam {
  let k = 0; for (const q of t0) if (T > q && T < q + 1) k = Math.max(k, Math.exp(-(T - q) / r));
  if (k < 0.01) return cam;
  const d: V3 = [a * k * Math.sin(T * 83), a * k * Math.cos(T * 71), a * k * Math.sin(T * 97 + 1)];
  return { ...cam, pos: [cam.pos[0] + d[0] * 0.5, cam.pos[1] + d[1], cam.pos[2] + d[2] * 0.5], look: [cam.look[0] - d[0], cam.look[1] - d[1] * 0.6, cam.look[2] + d[2]] };
}
