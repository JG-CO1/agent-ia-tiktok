/**
 * SOUPLE — le squelette et la peau. PUR.
 *   const film = lire(json)                          mouvement cuit par scripts/mouvement (60 images par seconde, vraies captures humaines retravaillées)
 *   const pose = film.pose("mael", T)                positions et rotations des 22 articulations à l'instant T
 *   const s = peau(piece, pose, avant, chocs, o)     les points de la surface : attache douce (quaternions duaux), traîne du tissu et des cheveux, étirement du geste, creux de l'impact
 */
import type { Piece, V3 } from "./corps";
export type Q = [number, number, number, number];
export const OS = ["bassin", "dos1", "dos2", "torse", "cou", "tete", "clavG", "brasG", "avbG", "mainG", "clavD", "brasD", "avbD", "mainD", "cuisseG", "jambeG", "piedG", "orteilG", "cuisseD", "jambeD", "piedD", "orteilD"] as const;
export type NomOs = (typeof OS)[number];
export const J = Object.fromEntries(OS.map((o, i) => [o, i])) as Record<NomOs, number>;
export const PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20];
/** Position des articulations, bras en croix. */
export const REPOS: V3[] = [[0, 1.02, 0], [0, 1.1, 0], [0, 1.22, 0], [0, 1.34, 0], [0, 1.56, -0.01], [0, 1.64, 0.01], [0.03, 1.5, 0], [0.205, 1.5, -0.01], [0.475, 1.5, -0.01], [0.735, 1.5, -0.01], [-0.03, 1.5, 0], [-0.205, 1.5, -0.01], [-0.475, 1.5, -0.01], [-0.735, 1.5, -0.01], [0.1, 0.97, 0], [0.1, 0.53, 0.01], [0.1, 0.09, -0.01], [0.1, 0.035, 0.13], [-0.1, 0.97, 0], [-0.1, 0.53, 0.01], [-0.1, 0.09, -0.01], [-0.1, 0.035, 0.13]];

export const qm = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qc = (a: Q): Q => [-a[0], -a[1], -a[2], a[3]];
export const qv = (q: Q, v: V3): V3 => { const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
export const axe = (x: number, y: number, z: number, deg: number): Q => { const a = (deg * Math.PI) / 360, l = Math.hypot(x, y, z) || 1, s = Math.sin(a) / l; return [x * s, y * s, z * s, Math.cos(a)]; };
export const melQ = (a: Q, b: Q, k: number): Q => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, r: Q = [0, 1, 2, 3].map((i) => a[i] + (s * b[i] - a[i]) * k) as Q, l = Math.hypot(...r) || 1; return r.map((v) => v / l) as Q; };
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], moins = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export type Pose = { q: Q[]; p: V3[] };
export const articuler = (q: Q[], h: V3): Pose => { const p: V3[] = [h]; for (let j = 1; j < 22; j++) p[j] = plus(p[PARENT[j]], qv(q[PARENT[j]], moins(REPOS[j], REPOS[PARENT[j]]))); return { q, p }; };
/** Pose de modelage : bras à mi-hauteur, coudes et genoux à moitié pliés ; la surface se déforme deux fois moins qu'en partant des bras en croix. */
const G0 = axe(0, 0, 1, -50), GA = qm(G0, axe(0, 1, 0, -60)), D0 = axe(0, 0, 1, 50), DA = qm(D0, axe(0, 1, 0, 60)), I: Q = [0, 0, 0, 1], CG = qm(axe(0, 0, 1, 11), axe(1, 0, 0, -16)), CD = qm(axe(0, 0, 1, -11), axe(1, 0, 0, -16)), JG = qm(axe(0, 0, 1, 11), axe(1, 0, 0, 20)), JD = qm(axe(0, 0, 1, -11), axe(1, 0, 0, 20));
export const MODELE: Pose = articuler([I, I, I, I, I, I, axe(0, 0, 1, -8), G0, GA, GA, axe(0, 0, 1, 8), D0, DA, DA, CG, JG, I, I, CD, JD, I, I], [0, 1.02, 0]);
/** Un point donné bras en croix, attaché à l'os `j`, dans la pose de modelage. */
export const mode = (j: number, p: V3): V3 => plus(MODELE.p[j], qv(MODELE.q[j], moins(p, REPOS[j])));
export const demode = (j: number, p: V3): V3 => plus(REPOS[j], qv(qc(MODELE.q[j]), moins(p, MODELE.p[j])));

type Json = { fps: number; coups: Coup[]; pistes: Record<string, { n: number; q: string; h: string }> };
export type Coup = { T: number; qui: string; sur: string; m: string; ou: string; p: V3; u: V3; force: number; touche: boolean };
const seize = (s: string): Int16Array => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); };
export function lire(d: Json): { fps: number; coups: Coup[]; pose: (qui: string, T: number) => Pose } {
  const P = Object.fromEntries(Object.entries(d.pistes).map(([k, v]) => [k, { n: v.n, q: seize(v.q), h: seize(v.h) }])), memo = new Map<string, Pose>();
  return { fps: d.fps, coups: d.coups, pose: (qui, T) => {
    const cle = `${qui}${T.toFixed(5)}`, vu = memo.get(cle); if (vu) return vu; const c = P[qui], f = Math.max(0, Math.min(c.n - 1.001, T * d.fps)), i = Math.floor(f), k = f - i;
    const q = OS.map((_, j) => { const a = (i * 22 + j) * 4, b = a + 88, r = (o: number): Q => [c.q[o], c.q[o + 1], c.q[o + 2], c.q[o + 3]].map((v) => v / 32767) as Q; return melQ(r(a), r(b), k); }), h = [0, 1, 2].map((j) => (c.h[i * 3 + j] + (c.h[i * 3 + 3 + j] - c.h[i * 3 + j]) * k) / 1000) as V3;
    const r = articuler(q, h); if (memo.size > 400) memo.clear(); memo.set(cle, r); return r;
  } };
}
/** Un point du corps (donné bras en croix) à l'instant de la pose. */
export const point = (s: Pose, o: NomOs, p: V3 = REPOS[J[o]]): V3 => plus(s.p[J[o]], qv(s.q[J[o]], moins(p, REPOS[J[o]])));

/** Un creux d'impact : centre, direction du coup, rayon, profondeur (m). */
export type Creux = { p: V3; u: V3; r: number; a: number };
export type OptPeau = { creux?: Creux[]; /** 0..1 : étirement du geste */ etire?: number; /** secondes entre les deux poses */ dt: number; tremble?: V3 };
/** Peau à l'instant `s` ; `v` = la pose un court instant plus tôt (traîne et vitesse). */
export function peau(m: Piece, s: Pose, v: Pose, o: OptPeau, P: Float32Array, N: Float32Array): void {
  const D = (x: Pose): Float64Array => { const r = new Float64Array(22 * 8); for (let j = 0; j < 22; j++) { const q = qm(x.q[j], qc(MODELE.q[j])), t = moins(x.p[j], qv(q, MODELE.p[j])), e = qm([t[0], t[1], t[2], 0], q); r.set([...q, e[0] / 2, e[1] / 2, e[2] / 2, e[3] / 2], j * 8); } return r; };
  const A = D(s), B = D(v), n = m.p.length / 3, et = o.etire ?? 1, vb: V3 = [(s.p[0][0] - v.p[0][0]) * 0.85, (s.p[0][1] - v.p[0][1]) * 0.85, (s.p[0][2] - v.p[0][2]) * 0.85], X = new Float64Array(8), out = [0, 0, 0, 0, 0, 0], sec = [0, 0, 0, 0, 0, 0], tr = o.tremble ?? [0, 0, 0];
  const un = (T: Float64Array, i: number, r: number[]): void => {
    X.fill(0); const o0 = m.o[i * 4] * 8;
    for (let k = 0; k < 4; k++) { let w = m.w[i * 4 + k]; if (w < 1e-4) continue; const a = m.o[i * 4 + k] * 8; if (T[a] * T[o0] + T[a + 1] * T[o0 + 1] + T[a + 2] * T[o0 + 2] + T[a + 3] * T[o0 + 3] < 0) w = -w; for (let c = 0; c < 8; c++) X[c] += w * T[a + c]; }
    const l = Math.hypot(X[0], X[1], X[2], X[3]); for (let c = 0; c < 8; c++) X[c] /= l; const [x, y, z, w, dx, dy, dz, dw] = X;
    const rot = (a: number, b: number, c: number, k: number): void => { const p = 2 * (y * c - z * b), q = 2 * (z * a - x * c), u = 2 * (x * b - y * a); r[k] = a + w * p + y * u - z * q; r[k + 1] = b + w * q + z * p - x * u; r[k + 2] = c + w * u + x * q - y * p; };
    rot(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2], 0); rot(m.n[i * 3], m.n[i * 3 + 1], m.n[i * 3 + 2], 3); r[0] += 2 * (w * dx - x * dw + y * dz - z * dy); r[1] += 2 * (w * dy - x * dz - y * dw + z * dx); r[2] += 2 * (w * dz + x * dy - y * dx - z * dw);
  };
  for (let i = 0; i < n; i++) {
    un(A, i, out); un(B, i, sec); const mo = m.mou[i]; let ax = sec[0] - out[0], ay = sec[1] - out[1], az = sec[2] - out[2];
    if (mo > 0.001) { const l = Math.hypot(ax, ay, az) || 1e-6, k = (0.2 * Math.tanh(l / 0.2) * mo) / l; out[0] += ax * k; out[1] += ay * k; out[2] += az * k; }
    if (et > 0 && m.p[i * 3 + 1] < 1.6) { /* jamais la tête : un visage doit rester lisible */ ax += vb[0]; ay += vb[1]; az += vb[2]; const l = Math.hypot(ax, ay, az), vit = l / o.dt; if (vit > 5) { const d = (out[3] * ax + out[4] * ay + out[5] * az) / l; if (d > 0) { const g = Math.min(1, (vit - 5) / 9) * et * d * (0.75 + 0.25 * Math.sin(m.p[i * 3 + 1] * 34 + m.p[i * 3 + 2] * 27)) * 0.15; out[0] += (ax / l) * g; out[1] += (ay / l) * g; out[2] += (az / l) * g; } } }
    for (const c of o.creux ?? []) { const a = out[0] - c.p[0], b = out[1] - c.p[1], e = out[2] - c.p[2], d2 = (a * a + b * b + e * e) / (c.r * c.r); if (d2 > 9) continue; const d = Math.sqrt(d2), g = c.a * (Math.exp(-d2) + 0.28 * Math.exp(-((d - 1.5) ** 2) * 5)), l = d * c.r || 1, z = c.a * 0.42 * Math.exp(-((d - 1.15) ** 2) * 6); out[0] += c.u[0] * g + (a / l) * z; out[1] += c.u[1] * g + (b / l) * z; out[2] += c.u[2] * g + (e / l) * z; }
    P[i * 3] = out[0] + tr[0]; P[i * 3 + 1] = out[1] + tr[1]; P[i * 3 + 2] = out[2] + tr[2]; N[i * 3] = out[3]; N[i * 3 + 1] = out[4]; N[i * 3 + 2] = out[5];
  }
}
