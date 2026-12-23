/** Aides du lieu « banc » : corps debout, marche, joie, bras seul, repère du banc de touche, caméra. PUR. */
import { Matrix4, Vector3 } from "three";
import type { Cam } from "../../../../maths";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { texHalo, texHaloChaud } from "../../../atelier/toile";
import { F, acteur, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, brasVers, jambeVers, mainDe, melAngle, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
export { F, PI, acteur, alea, assisSur, borne, brasVers, bx, cy, debout, fen, jambeVers, k01, lisse, liste, mainDe, mel, melAngle, mixM, mixP, nuance, plante, pq, pt, regarde, respire, saisir, sp, squelette, suit, tr, trajet, tube };
export type { ActeurM, Cam, Fam, Face, ListeO, M4, Mb, Pose, Style, V3 };

export type Vue = { pos: V3; look: V3; fov: number };
export type P2 = [number, number];
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const dist = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Point du repère d'un corps ou d'un meuble (pieds, lacet) vers le monde. */
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + Math.cos(ry) * v[0] + Math.sin(ry) * v[2], p[1] + v[1], p[2] - Math.sin(ry) * v[0] + Math.cos(ry) * v[2]];
export const cligne = (T: number, g = 0): boolean => (T * 0.31 + alea(g) * 3) % 1 < 0.035;
const q5 = (x: number) => Math.round(x * 20) / 20;

// ------------------------------------------------------------------ Le banc de touche (repère commun : x le long du banc, z vers la pelouse)
export const BANC: V3 = [28.6, 0, 0], RB = -PI / 2;
export const HB = 0.47;
/** Point du repère du banc → monde. */
export const B = (x: number, y: number, z: number): V3 => loc(BANC, RB, [x, y, z]);

// ------------------------------------------------------------------ Corps
export type Opt = { ech?: number; g?: number; regard?: V3; tete?: [number, number, number?]; torse?: number; roulis?: number; y?: number; bg?: Mb; bd?: Mb; /** points du monde touchés */ mg?: V3; md?: V3; kg?: number; kd?: number; fort?: number; ouv?: number; figurant?: boolean; touche?: string[]; plus?: ActeurM["plus"]; ecart?: number; posture?: ActeurM["posture"]; enLair?: boolean; apparait?: boolean };
const mains = (p: V3, ry: number, e: number, q: Pose, o: Opt): Pose => { let r = q; if (o.mg) r = saisir(p, ry, e, r, { g: o.mg }, o.kg ?? 1); if (o.md) r = saisir(p, ry, e, r, { d: o.md }, o.kd ?? 1); return r; };
/** Debout (ou accroupi : `y` ≈ −0,5), pieds plantés, qui respire et regarde ; `mg` / `md` = points que les mains touchent. */
export function tient(T: number, id: string, style: Style, face: Face, p: V3, ry: number, o: Opt = {}): ActeurM {
  const e = o.ech ?? 1.02, g = o.g ?? id.length * 1.3, b0 = debout(T, g);
  let q: Pose = { ...b0, y: -0.012 + (o.y ?? 0), torse: o.torse ?? 0.02, roulis: (o.roulis ?? 0) + 0.01 * Math.sin(T * 1.1 + g), bg: o.bg ?? b0.bg, bd: o.bd ?? b0.bd };
  q.tete = o.tete ?? (o.regard ? regarde([p[0], p[1] + (o.y ?? 0) * e, p[2]], ry, e, o.regard) : [0.04 * Math.sin(T * 0.7 + g), 0.02, 0]);
  if (o.tete === undefined && o.regard && o.torse) q.tete = [q.tete[0], q.tete[1] - o.torse * 0.8, 0];
  q = plante(p, ry, e, respire(q, T, g, o.fort ?? 0.06), o.ecart);
  return acteur(id, p, ry, e, mains(p, ry, e, q, o), style, face, { ouv: o.ouv ?? 0, figurant: o.figurant, plus: o.plus, posture: o.posture, etat: { touche: o.touche, enLair: o.enLair, apparait: o.apparait } });
}
/** Assis sur une assise à la hauteur `h` (monde). `ballant` : jambes trop courtes, qui se balancent. */
export function assisA(T: number, id: string, style: Style, face: Face, p: V3, ry: number, h: number, o: Opt & { ballant?: number } = {}): ActeurM {
  const e = o.ech ?? 1.02, g = o.g ?? id.length;
  let q = assisSur(T, h, e, g);
  q = { ...q, torse: (q.torse ?? 0) + (o.torse ?? 0), roulis: o.roulis, bg: o.bg ?? q.bg, bd: o.bd ?? q.bd };
  if (o.ballant !== undefined) { const s = o.ballant; q = { ...q, jg: [-1.48, 0.05, 1.2 + 0.42 * s], jd: [-1.48, 0.05, 1.2 - 0.42 * s], pg: 0.18 - 0.2 * s, pd: 0.18 + 0.2 * s }; }
  q.tete = o.tete ?? (o.regard ? regarde([p[0], p[1] + (q.y ?? 0) * e, p[2]], ry, e, o.regard) : [0, 0.03, 0]);
  if (o.regard && !o.tete) q.tete = [q.tete[0], q.tete[1] - (q.torse ?? 0) * 0.8, 0];
  return acteur(id, p, ry, e, mains(p, ry, e, respire(q, T, g, o.fort ?? 0.04), o), style, face, { ouv: o.ouv ?? 0, figurant: o.figurant, plus: o.plus, posture: "assis", etat: { touche: o.touche, enLair: o.ballant !== undefined, apparait: o.apparait } });
}
/** Marche ou course le long de points, pieds posés. */
export function va(T: number, id: string, style: Style, face: Face, pts: P2[], t0: number, v: number, o: Opt & { ryFin?: number; arrivee?: number; haut?: Partial<Pose>; amp?: number } = {}): ActeurM {
  const e = o.ech ?? 1.02, j = trajet(pts, t0, v, { ryFin: o.ryFin, arrivee: o.arrivee }), q = suit(j, T, e, () => 0, { g: o.g, haut: o.haut, regard: o.regard, amp: o.amp });
  let pose = q.pose; if (o.tete) pose = { ...pose, tete: o.tete };
  return acteur(id, q.p, q.ry, e, mains(q.p, q.ry, e, pose, o), style, face, { ouv: o.ouv ?? 0, figurant: o.figurant, plus: o.plus, etat: { touche: o.touche, apparait: o.apparait } });
}
/** Petit saut de joie répété. */
export function sautille(T: number, k: number, h = 0.4, per = 0.6): { y: number; plie: number; enLair: boolean } {
  const u = ((((T + k) / per) % 1) + 1) % 1, v = 0.62;
  if (u < v) { const a = u / v; return { y: 4 * h * a * (1 - a), plie: 0, enLair: a > 0.02 && a < 0.98 }; }
  return { y: 0, plie: 0.17 * Math.sin((PI * (u - v)) / (1 - v)), enLair: false };
}
export function joie(T: number, id: string, style: Style, p: V3, ry: number, e: number, g: number, o: { h?: number; regard?: V3; figurant?: boolean; bras?: -1 | 0 | 1 | 2; touche?: string[]; plus?: ActeurM["plus"] } = {}): ActeurM {
  const s = sautille(T, alea(g) * 0.6, o.h ?? 0.4, 0.52 + 0.12 * alea(g * 3)), r = 0.12 * Math.sin(T * 8 + g), q: V3 = [p[0], p[1] + s.y * e, p[2]];
  const up: Mb = [-2.75 + r, 0.32, -0.2], bas: Mb = [-0.9 + r, 0.5, -1.5], b = o.bras ?? 2;
  const pose: Pose = { ...debout(T, g), y: -0.02 - s.plie, torse: 0.02, tete: o.regard ? regarde(p, ry, e, o.regard) : [0, -0.12, 0], bg: b > 0 ? up : bas, bd: b === 2 || b < 0 ? up : bas, ...(s.enLair ? { jg: [-0.25, 0.1, 0.7], jd: [0.05, 0.1, 0.55], pg: 0.5, pd: 0.5 } : {}) };
  return acteur(id, q, ry, e, s.enLair ? pose : plante(q, ry, e, pose), style, F("joie", "haut", "rire", [0, 0], ["joues"]), { ouv: 1 + (Math.sin(T * 11 + g) > 0 ? 1 : 0), figurant: o.figurant, plus: o.plus, etat: { enLair: s.enLair, touche: o.touche } });
}
/** Demi-tour (ou quart de tour) sur place, pieds posés l'un après l'autre. */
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
/** Tourne la tête sans toucher au corps. */
export function tourne(a: ActeurM, lacet: number, tangage = 0): ActeurM {
  const t0 = a.pose.tete ?? [0, 0, 0], tete: [number, number, number] = [borne(t0[0] + lacet, -1.2, 1.2), borne(t0[1] + tangage, -0.7, 0.7), t0[2] ?? 0];
  return { ...a, pose: { ...a.pose, tete }, sq: { ...a.sq, tete: tr(a.sq.torse, [0, 1.0, 0], [tete[1], tete[0], tete[2]], 1, "YXZ") } };
}
export const avecPlus = (a: ActeurM, f: NonNullable<ActeurM["plus"]>): ActeurM => ({ ...a, plus: (L, sq, T) => { a.plus?.(L, sq, T); f(L, sq, T); } });

// ------------------------------------------------------------------ Un bras seul (gros plans) : y du repère rendu = vers le coude
export type Manche = { haut: string; peau: string; k?: Fam; nu?: boolean };
export function brasSeul(L: ListeO, coude: V3, main: V3, m: Manche, pouce: V3 = [0, 0, 1], e = 1): M4 {
  const Y: V3 = [coude[0] - main[0], coude[1] - main[1], coude[2] - main[2]], y = new Vector3(...Y).normalize(), z0 = new Vector3(...pouce), z = z0.sub(y.clone().multiplyScalar(z0.dot(y))).normalize(), x = new Vector3().crossVectors(y, z);
  const M = new Matrix4().makeBasis(x, y, z).setPosition(main[0], main[1], main[2]);
  const Q = (p: V3, s: V3, c: string, k: Fam, r?: V3) => bx(L, [p[0] * e, p[1] * e, p[2] * e], [s[0] * e, s[1] * e, s[2] * e], c, k, r, M, undefined, false);
  Q([0, 0.085, 0], [0.32, 0.17, 0.33], m.peau, "peau"); Q([0, 0.12, 0.19], [0.11, 0.13, 0.13], m.peau, "peau", [-0.3, 0, 0]);
  for (let i = 0; i < 4; i++) Q([-0.123 + i * 0.082, -0.01, 0.03], [0.07, 0.09, 0.27], m.peau, "peau");
  if (m.nu) { Q([0, 0.42, 0], [0.32, 0.56, 0.33], m.peau, "peau"); Q([0, 1.0, 0], [0.42, 0.66, 0.44], m.haut, m.k ?? "tissu"); }
  else { Q([0, 0.2, 0], [0.42, 0.08, 0.43], nuance(m.haut, 0.85), m.k ?? "tissu"); Q([0, 0.62, 0], [0.4, 0.8, 0.41], m.haut, m.k ?? "tissu"); Q([0, 1.35, 0], [0.42, 0.8, 0.43], m.haut, m.k ?? "tissu"); }
  return M;
}
/** Main OUVERTE au bout du bras (repère du coude) : quatre doigts tendus, joints ; à dessiner dans `plus`. */
export function mainOuverte(L: ListeO, C: M4, peau: string): void {
  for (let i = 0; i < 4; i++) bx(L, [-0.123 + i * 0.082, -0.585 + (i === 0 || i === 3 ? 0.025 : 0), 0.0], [0.07, 0.19, 0.12], peau, "peau", undefined, C, undefined, false);
}

// ------------------------------------------------------------------ Lumières collées à la caméra
export const halo = (L: ListeO, p: V3, cam: Vue, e: number, opac: number, chaud = true, brut = 0.9): void => { if (opac < 0.04 || dist(p, cam.pos) < e * 0.5) return; L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [e, e, 1]), tex: chaud ? texHaloChaud() : texHalo(), additif: true, alpha: true, opac: q5(opac), brut }); };
/** Éclat de lumière à quatre branches qui s'ouvre et s'éteint (0,6 s). */
export function etincelle(L: ListeO, p: V3, cam: V3, u: number, e = 1): void {
  const k = Math.sin(PI * borne((u + 0.06) / 0.62)); if (k < 0.02) return; const M = tr(null, p, [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0.2 + u * 0.5]);
  for (const [w, h] of [[0.95, 0.09], [0.09, 0.95], [0.5, 0.5]] as const) L.p.push({ m: tr(M, [0, 0, 0.12], undefined, [w * k * 1.1 * e, h * k * 1.1 * e, 1]), tex: texHalo(), alpha: true, additif: true, opac: 0.95, brut: 1.8 });
}

// ------------------------------------------------------------------ Caméra
/** Secousse brève, amortie, après chaque instant de `t`. */
export function secoue(cam: Cam, T: number, t0: readonly number[], a = 0.05, r = 0.16): Cam {
  let k = 0; for (const q of t0) if (T > q && T < q + 1) k = Math.max(k, Math.exp(-(T - q) / r));
  if (k < 0.01) return cam;
  const d: V3 = [a * k * Math.sin(T * 83), a * k * Math.cos(T * 71), a * k * Math.sin(T * 97 + 1)];
  return { ...cam, pos: [cam.pos[0] + d[0] * 0.5, cam.pos[1] + d[1], cam.pos[2] + d[2] * 0.5], look: [cam.look[0] - d[0], cam.look[1] - d[1] * 0.6, cam.look[2] + d[2]] };
}
/** Courbe lisse qui passe par des points, k 0..1 : mouvements de grue. */
export function courbe(P: V3[], k: number): V3 {
  const n = P.length - 1, x = borne(k) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u)) as V3;
}
