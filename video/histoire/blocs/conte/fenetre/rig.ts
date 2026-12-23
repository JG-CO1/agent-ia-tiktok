/**
 * « Règle n°22 » (fenetre) — LE SQUELETTE DE LA STATUE (calcul pur). Même femme de pierre que la règle n°3 (bras ouverts, robe à plis, châle, chignon, visage
 * doux), mais elle marche : 14,4 u de haut, jambes et bras par cinématique inverse, pieds posés à l'instant exact du « boum », mains à cinq doigts, yeux,
 * paupières, sourire. Repère RACINE : pieds au sol, +z devant elle, +x sa gauche. Repère TORSE : origine au bassin.
 */
import * as THREE from "three";
import { borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { melAngle } from "../physique/mouvement";

export const HB = 7.0, CUISSE = 3.45, TIBIA = 3.25, CHEV = 0.34;
export const EPAULE: V3 = [1.5, 3.3, 0], BRAS = 2.65, AVANT = 2.45, COU: V3 = [0, 3.95, 0.02], TETE: V3 = [0, 1.72, 0.12];
/** Œil : centre dans le repère de la tête, rayon du globe. */
export const OEIL: V3 = [0.53, 0.12, 0.8], R_OEIL = 0.46;

export type MainS = { /** poignet visé */ p: V3; /** direction des doigts */ dir: V3; /** normale sortant de la paume */ paume: V3; /** où plie le coude (repère torse) */ pole?: V3; /** pouce, index, majeur, annulaire, auriculaire : 0 tendu, 1 plié */ doigts?: number[]; /** les trois vecteurs sont donnés dans le repère du torse (défaut) ou du monde */ monde?: boolean };
export type PoseS = {
  p: V3; ry: number; ech: number;
  /** bassin : décalage [x, y, z] */ b?: V3; lean?: number; roulis?: number; tors?: number;
  /** tête : lacet, tangage (> 0 vers le bas), roulis */ tete?: V3;
  /** pieds : semelle (repère racine, sans échelle), tangage, lacet */ pg?: V3; pd?: V3; tg?: number; td?: number; rg?: number; rd?: number;
  mg?: MainS; md?: MainS;
  /** regard [lacet, tangage] ; paupières 0 ouvertes, 1 fermées ; grands yeux 0..1 */ oeil?: [number, number]; paup?: number; grand?: number;
  sourire?: number; moue?: number; /** or du médaillon, des yeux et des mains 0..1 */ lueur?: number;
  /** n'afficher que la tête et les épaules (gros plan derrière une vitre) */ buste?: boolean;
};
export type BrasR = { epaule: M4; coude: M4; main: M4 };
export type RigS = { pose: PoseS; racine: M4; bassin: M4; torse: M4; tete: M4; g: BrasR; d: BrasR; pg: M4; pd: M4; /** hanche, genou, cheville (repère racine) */ jg: [V3, V3, V3]; jd: [V3, V3, V3]; oeilG: M4; oeilD: M4 };

const V = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
const T3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
/** Milieu d'un membre à deux os. */
function pli(a: V3, c: V3, l1: number, l2: number, pole: V3): { m: V3; c: V3 } {
  const A = V(a), C = V(c), d = C.clone().sub(A), l = borne(d.length(), Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.998);
  d.normalize();
  const C2 = A.clone().addScaledVector(d, l), x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const P = V(pole); P.addScaledVector(d, -P.dot(d));
  if (P.lengthSq() < 1e-6) P.set(0, 0, 1).addScaledVector(d, -d.z);
  P.normalize();
  return { m: T3(A.addScaledVector(d, x).addScaledVector(P, h)), c: T3(C2) };
}
/** Repère posé en `a`, −y vers `b`, +z le plus proche de `z`. */
function os(a: V3, b: V3, z: V3): M4 {
  const Y = V(a).sub(V(b)).normalize(), Z = V(z); Z.addScaledVector(Y, -Z.dot(Y));
  if (Z.lengthSq() < 1e-6) Z.set(0, 0, 1).addScaledVector(Y, -Y.z);
  Z.normalize();
  return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z).setPosition(V(a));
}
/** Bras au repos, un peu ouverts, paumes vers l'avant (signe de la règle n°3). `o` = ouverture 0..1. */
export const brasOuverts = (c: 1 | -1, o = 0.5, av = 0): MainS => ({ p: [c * mel(1.95, 4.9, o), mel(-1.0, 1.5, o), mel(0.6, 1.5, o) + av], dir: [c * mel(0.12, 0.9, o), mel(-1, -0.25, o), 0.35], paume: [c * mel(-0.6, 0.0, o), mel(0.05, 0.75, o), mel(0.6, 0.7, o)], pole: [c * 0.35, -0.5, -1], doigts: [0.12, 0.14, 0.18, 0.22, 0.28] });

export function rig(q: PoseS): RigS {
  const racine = tr(null, q.p, [0, q.ry, 0], q.ech), inv = racine.clone().invert();
  const b = q.b ?? [0, 0, 0];
  const bassin = tr(null, [b[0], HB + b[1], b[2]], [0, 0, 0]);
  const torse = tr(bassin, [0, 0, 0], [q.lean ?? 0, q.tors ?? 0, q.roulis ?? 0], 1, "YXZ");
  const t = q.tete ?? [0, 0, 0];
  const tete = tr(tr(torse, COU, [t[1], t[0], t[2]], 1, "YXZ"), TETE);
  const itorse = torse.clone().invert();
  const versT = (p: V3): V3 => pt(itorse, pt(inv, p)), dirT = (d: V3): V3 => { const o = versT([0, 0, 0]), e = versT(d); return [e[0] - o[0], e[1] - o[1], e[2] - o[2]]; };
  const bras = (c: 1 | -1): BrasR => {
    const m = (c > 0 ? q.mg : q.md) ?? brasOuverts(c, 0.12), P = m.monde ? versT(m.p) : m.p, dir = m.monde ? dirT(m.dir) : m.dir, pa = m.monde ? dirT(m.paume) : m.paume;
    const S: V3 = [c * EPAULE[0], EPAULE[1], EPAULE[2]], k = pli(S, P, BRAS, AVANT, m.pole ?? [c * 0.3, -0.6, -1]);
    const Y = V(dir).normalize().negate(), Z = V(pa); Z.addScaledVector(Y, -Z.dot(Y)).normalize();
    const M = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z).setPosition(V(k.c));
    const R = (x: M4) => x.premultiply(torse).premultiply(racine);
    return { epaule: R(os(S, k.m, [0, 0, 1])), coude: R(os(k.m, k.c, [0, 0, 1])), main: R(M) };
  };
  const jambe = (c: 1 | -1): { j: [V3, V3, V3]; m: M4 } => {
    const s = (c > 0 ? q.pg : q.pd) ?? [c * 0.62, 0, 0], ta = (c > 0 ? q.tg : q.td) ?? 0, la = (c > 0 ? q.rg : q.rd) ?? c * 0.12;
    const H = pt(bassin, [c * 0.6, -0.1, 0]), P = tr(null, s, [ta, la, 0], 1, "YXZ"), A = pt(P, [0, CHEV, -0.45]), k = pli(H, A, CUISSE, TIBIA, [c * 0.1, 0, 1]);
    return { j: [H, k.m, A], m: P.premultiply(racine) };
  };
  const G = jambe(1), D = jambe(-1), bg = bras(1), bd = bras(-1);
  const o = q.oeil ?? [0, 0], R = (x: M4) => x.premultiply(racine);
  const TM = R(tete.clone());
  return { pose: q, racine, bassin: R(bassin.clone()), torse: R(torse.clone()), tete: TM, g: bg, d: bd, pg: G.m, pd: D.m, jg: G.j, jd: D.j, oeilG: tr(TM, OEIL, [o[1], o[0], 0], 1, "YXZ"), oeilD: tr(TM, [-OEIL[0], OEIL[1], OEIL[2]], [o[1], o[0], 0], 1, "YXZ") };
}
/** Point du visage (repère de la tête) dans le monde. */
export const surTete = (r: RigS, p: V3): V3 => pt(r.tete, p);
/** Tête et yeux tournés vers un point du monde : 70 % la tête, le reste les yeux. */
export function regardeS(q: PoseS, cible: V3, part = 0.7, k = 1): PoseS {
  const r = rig({ ...q, tete: [0, 0, 0], oeil: [0, 0] }), M = r.torse.clone().invert(), c = pt(M, cible), t: V3 = [c[0] - COU[0], c[1] - COU[1] - TETE[1], c[2] - COU[2]];
  const la = Math.atan2(t[0], t[2]), ta = Math.atan2(-t[1], Math.hypot(t[0], t[2])), a = borne(la, -1.6, 1.6);
  const ro = q.tete ?? [0, 0, 0];
  return { ...q, tete: [mel(ro[0], a * part, k), mel(ro[1], borne(ta * part, -0.7, 0.9), k), ro[2]], oeil: [borne(la - a * part, -0.62, 0.62) * k, borne(ta - borne(ta * part, -0.7, 0.9), -0.4, 0.45) * k] };
}

// ------------------------------------------------------------------ Marche : une liste de poses de pied, calées sur les « boum »
/** Pied posé à l'instant `t` (contact) au point (x, z) ; `c` = +1 gauche. `vol` = durée du pas en l'air. */
export type Appui = { t: number; c: 1 | -1; x: number; z: number; vol?: number };
/** Pas réguliers le long d'une droite, de `a` à `b` (x, z) : premier contact à t0, un pas toutes les `per` secondes. */
export function appuis(a: [number, number], b: [number, number], t0: number, per: number, n: number, premier: 1 | -1 = 1): Appui[] {
  const ry = Math.atan2(b[0] - a[0], b[1] - a[1]), r: Appui[] = [];
  const pose = (u: number, c: 1 | -1): [number, number] => [mel(a[0], b[0], u) + Math.cos(ry) * 0.62 * c, mel(a[1], b[1], u) - Math.sin(ry) * 0.62 * c];
  for (const c of [premier, -premier] as Array<1 | -1>) { const [x, z] = pose(0, c); r.push({ t: -99, c, x, z }); }
  for (let i = 0; i < n; i++) { const c = (i % 2 ? -premier : premier) as 1 | -1, [x, z] = pose(i === n - 1 ? 1 : (i + 1) / n, c); r.push({ t: t0 + i * per, c, x, z, vol: per * 0.82 }); }
  const [x, z] = pose(1, (n % 2 ? -premier : premier) as 1 | -1); // le dernier pied rejoint
  r.push({ t: t0 + n * per, c: (n % 2 ? -premier : premier) as 1 | -1, x, z, vol: per * 0.82 });
  return r;
}
/** Position, bassin et pieds à l'instant T. Le pied monte, passe, puis se POSE lentement ; le corps glisse au-dessus du pied d'appui. */
export function marcheS(A: Appui[], T: number, ry: number, ech = 1): Pick<PoseS, "p" | "ry" | "ech" | "b" | "pg" | "pd" | "tg" | "td" | "roulis" | "tors" | "lean"> {
  const pied = (c: 1 | -1) => {
    const L = A.filter((q) => q.c === c), i = Math.max(0, L.findLastIndex((q) => q.t <= T)), a = L[i], n = L[i + 1];
    if (!n || T < n.t - (n.vol ?? 0.6)) return { x: a.x, z: a.z, h: 0, t: 0, v: 0, da: T - a.t };
    const u = borne((T - n.t + (n.vol ?? 0.6)) / (n.vol ?? 0.6)), k = lisse(borne(u / 0.86));
    return { x: mel(a.x, n.x, k), z: mel(a.z, n.z, k), h: 1.05 * Math.sin(Math.PI * Math.min(1, u ** 0.85)) ** 1.2 * Math.min(1, Math.hypot(n.x - a.x, n.z - a.z) / 2.4), t: 0.5 * Math.sin(Math.PI * borne(u / 0.5)) - 0.3 * Math.sin(Math.PI * borne((u - 0.45) / 0.55)), v: Math.sin(Math.PI * u), da: 0 };
  };
  const g = pied(1), d = pied(-1);
  // centre du corps : moyenne lissée des pieds sur 0,5 s
  let x = 0, z = 0, w = 0;
  const mi = (t: number): [number, number] => { const q = [1, -1].map((c) => { const L = A.filter((o) => o.c === c), i = Math.max(0, L.findLastIndex((o) => o.t <= t)), a = L[i], n = L[i + 1]; if (!n || t < n.t - (n.vol ?? 0.6)) return [a.x, a.z]; const k = lisse((t - n.t + (n.vol ?? 0.6)) / (n.vol ?? 0.6)); return [mel(a.x, n.x, k), mel(a.z, n.z, k)]; }); return [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]; };
  for (let i = -4; i <= 4; i++) { const p = mi(T + i * 0.07), k = 5 - Math.abs(i); x += p[0] * k; z += p[1] * k; w += k; }
  const p: V3 = [x / w, 0, z / w], co = Math.cos(ry), si = Math.sin(ry);
  const loc = (q: { x: number; z: number; h: number }): V3 => { const dx = (q.x - p[0]) / ech, dz = (q.z - p[2]) / ech; return [dx * co - dz * si, q.h, dx * si + dz * co]; };
  const pg = loc(g), pd = loc(d), ecart = Math.abs(pg[2] - pd[2]), bal = d.v - g.v; // > 0 : appui à gauche
  const tasse = Math.max(0, 0.16 * Math.exp(-g.da / 0.18), d.da < 9 ? 0.16 * Math.exp(-d.da / 0.18) : 0) * ((g.da < 1 && g.da > 0) || (d.da < 1 && d.da > 0) ? 1 : 0);
  return { p, ry, ech, pg, pd, tg: g.t, td: d.t, b: [0.26 * bal, -0.1 - 0.055 * ecart * ecart - tasse, 0], roulis: -0.035 * bal, tors: 0.05 * borne(pd[2] - pg[2], -2, 2), lean: 0.03 };
}
/** Mélange de deux poses de statue (les deux doivent donner les mêmes champs utiles). */
export function mixS(a: PoseS, b: PoseS, k0: number): PoseS {
  const k = borne(k0);
  if (k <= 0.001) return a;
  if (k >= 0.999) return b;
  const n = (x = 0, y = 0) => mel(x, y, k), v = (x: V3 = [0, 0, 0], y: V3 = [0, 0, 0]): V3 => [n(x[0], y[0]), n(x[1], y[1]), n(x[2], y[2])];
  const m = (x: MainS | undefined, y: MainS | undefined, c: 1 | -1): MainS => {
    const X = x ?? brasOuverts(c, 0.12), Y = y ?? brasOuverts(c, 0.12), da = X.doigts ?? [0.2, 0.2, 0.2, 0.2, 0.2], db = Y.doigts ?? da;
    return { p: v(X.p, Y.p), dir: v(X.dir, Y.dir), paume: v(X.paume, Y.paume), pole: v(X.pole ?? [c * 0.3, -0.6, -1], Y.pole ?? [c * 0.3, -0.6, -1]), doigts: da.map((q, i) => n(q, db[i])), monde: X.monde };
  };
  return { ...a, p: v(a.p, b.p), ry: melAngle(a.ry, b.ry, k), ech: n(a.ech, b.ech), b: v(a.b, b.b), lean: n(a.lean, b.lean), roulis: n(a.roulis, b.roulis), tors: n(a.tors, b.tors), tete: v(a.tete, b.tete), pg: v(a.pg ?? [0.62, 0, 0], b.pg ?? [0.62, 0, 0]), pd: v(a.pd ?? [-0.62, 0, 0], b.pd ?? [-0.62, 0, 0]), tg: n(a.tg, b.tg), td: n(a.td, b.td), mg: m(a.mg, b.mg, 1), md: m(a.md, b.md, -1), oeil: [n(a.oeil?.[0], b.oeil?.[0]), n(a.oeil?.[1], b.oeil?.[1])], paup: n(a.paup, b.paup), grand: n(a.grand, b.grand), sourire: n(a.sourire, b.sourire), moue: n(a.moue, b.moue), lueur: n(a.lueur, b.lueur) };
}
/** Main donnée dans le monde ramenée au repère du torse (pour mélanger deux gestes). */
export function mainTorse(q: PoseS, m: MainS): MainS {
  if (!m.monde) return m;
  const M = rig({ ...q, mg: undefined, md: undefined }).torse.clone().invert(), o = pt(M, [0, 0, 0]), d = (x: V3): V3 => { const e = pt(M, x); return [e[0] - o[0], e[1] - o[1], e[2] - o[2]]; };
  return { ...m, p: pt(M, m.p), dir: d(m.dir), paume: d(m.paume), monde: false };
}
/** Clignement lent de pierre à `t0` : 0 → 1 → 0 en `d` secondes. */
export const cligne = (T: number, t0: number, d = 0.42) => k01(T, t0, t0 + d * 0.4) * (1 - k01(T, t0 + d * 0.5, t0 + d));
