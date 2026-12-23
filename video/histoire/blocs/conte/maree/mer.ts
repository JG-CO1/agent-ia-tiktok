/**
 * LA MER, personnage — PUR (maths) : une vague debout. Une épine qui se penche et dont la crête s'enroule vers l'avant ; autour, des anneaux en
 * super-ellipse (large comme une porte, plus mince de profil), une frange d'écume, deux remous à la place des yeux, des bras d'eau qui finissent en goutte,
 * et la place des choses qui nagent dedans. MerVive.tsx en fait un maillage ; `merEnBlocs` en donne une version en boîtes pour les croquis.
 */
import { PI, alea, borne, lisse, mel, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, sp, tube, type ListeO } from "../atelier/dessin";

export type Bras = { /** épaule : 1 = sa gauche (+x local), −1 = sa droite */ cote: 1 | -1; /** bout de la goutte (monde) */ cible: V3; /** 0 = rentré, 1 = tendu */ k?: number; r?: number; creux?: number; s?: number };
export type Yeux = { taille?: number; ouv?: number; /** > 0 : attendri, < 0 : têtu */ tilt?: number; reg?: [number, number]; s?: number; ec?: number; /** un seul remous (rideau) */ seul?: 1 | -1; vus?: number };
export type Corps = {
  p: V3; ry: number; /** longueur de l'épine */ h: number; /** demi-largeur */ l: number; /** demi-épaisseur */ ep?: number;
  penche?: number; roulis?: number; /** enroulement de la crête 0..1,3 */ boucle?: number; /** tête tournée (rad) */ tord?: number; agite?: number; etale?: number; frange?: number;
  yeux?: Yeux; bras?: Bras[]; ph?: number; /** choses qui nagent (monde) et rayon où l'eau s'éclaircit */ clairs?: Array<[V3, number]>; /** pans de rideau : plis verticaux */ plis?: number; opac?: number;
};
export const NV = 60, NU = 56;
const sgn = (x: number, p: number) => Math.sign(x) * Math.abs(x) ** p;
type Ep = { y: Float64Array; z: Float64Array; th: Float64Array };
const memo = new WeakMap<Corps, Ep>();
/** Épine dans le plan (avant, haut) du corps. */
export function epine(C: Corps): Ep {
  let e = memo.get(C); if (e) return e;
  e = { y: new Float64Array(NV + 1), z: new Float64Array(NV + 1), th: new Float64Array(NV + 1) };
  const ds = C.h / NV, b = C.boucle ?? 0.6, pe = C.penche ?? 0;
  for (let i = 0; i <= NV; i++) {
    const s = i / NV; e.th[i] = pe * lisse(s / 0.55) + b * 2.3 * lisse((s - 0.77) / 0.23) - 0.1 * Math.sin(PI * borne(s / 0.7));
    if (i) { e.y[i] = e.y[i - 1] + Math.cos((e.th[i] + e.th[i - 1]) / 2) * ds; e.z[i] = e.z[i - 1] + Math.sin((e.th[i] + e.th[i - 1]) / 2) * ds; }
  }
  memo.set(C, e); return e;
}
export function largeur(C: Corps, s: number): number {
  const pied = (C.etale ?? 0.5) * (1 - lisse(s / 0.13)) ** 1.5, haut = s > 0.74 ? Math.sqrt(Math.max(0.12, 1 - ((s - 0.74) / 0.27) ** 2.4)) : 1;
  return C.l * (0.9 + 0.1 * Math.cos((s - 0.62) * 5) + 0.42 * pied) * haut;
}
export function epaisseur(C: Corps, s: number): number {
  const e = C.ep ?? 0.42 * C.l; return e * (1 + 0.95 * (C.etale ?? 0.5) * (1 - lisse(s / 0.14)) - 0.18 * lisse(s / 0.6)) * mel(1, 0.2, lisse((s - 0.68) / 0.32));
}
/** Repère de l'anneau à la hauteur s : [centre avant, centre haut, angle]. */
const au = (C: Corps, s: number): [number, number, number] => { const e = epine(C), x = borne(s) * NV, i = Math.min(NV - 1, Math.floor(x)), k = x - i; return [mel(e.z[i], e.z[i + 1], k), mel(e.y[i], e.y[i + 1], k), mel(e.th[i], e.th[i + 1], k)]; };
/** Point du corps → monde. `X` en unités, `Z` = vers l'avant de l'anneau, `w` = le long de l'épine. */
export function versMonde(C: Corps, T: number, X: number, s: number, Z: number, w = 0): V3 {
  const [cz, cy, th] = au(C, s), to = (C.tord ?? 0) * lisse((s - 0.22) / 0.45), ph = C.ph ?? 0;
  const x1 = X * Math.cos(to) + Z * Math.sin(to), z1 = -X * Math.sin(to) + Z * Math.cos(to);
  const ro = C.roulis ?? 0, lx = x1 + Math.sin(ro) * cy * lisse(s) + 0.035 * (C.agite ?? 1) * Math.sin(T * 1.5 + s * 3.2 + ph) * s;
  const ly = (cy - z1 * Math.sin(th) + w * Math.cos(th)) * mel(1, Math.cos(ro), s) - Math.sin(ro) * x1 * 0.35 * lisse(s), lz = cz + z1 * Math.cos(th) + w * Math.sin(th);
  const c = Math.cos(C.ry), k = Math.sin(C.ry);
  return [C.p[0] + lx * c + lz * k, C.p[1] + ly, C.p[2] - lx * k + lz * c];
}
/** Avant de la surface en X (super-ellipse). */
const devantZ = (C: Corps, s: number, X: number) => epaisseur(C, s) * (1 - Math.min(0.97, Math.abs(X / largeur(C, s))) ** 2.5) ** (1 / 2.5);
export const OEIL = { s: 0.655, ec: 0.42, r: 0.27 };
/** Yeux : centre (monde), axes droite et haut, rayon. */
export function yeuxDe(C: Corps, T: number): { c: [V3, V3]; x: V3; y: V3; z: V3; r: number } {
  const Y = C.yeux ?? {}, s = Y.s ?? OEIL.s, ec = (Y.ec ?? OEIL.ec) * C.l, r = OEIL.r * (Y.taille ?? 1) * Math.min(1.1, C.l), ctr = Y.seul ? 0 : ec;
  const q = (x: number) => versMonde(C, T, x, s, devantZ(C, s, x)), m = q(0), a = versMonde(C, T, 0.1, s, devantZ(C, s, 0)), b = versMonde(C, T, 0, s, devantZ(C, s, 0), 0.1);
  const n = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const x = n([a[0] - m[0], a[1] - m[1], a[2] - m[2]]), y = n([b[0] - m[0], b[1] - m[1], b[2] - m[2]]);
  return { c: [q(ctr), q(-ctr)], x, y, z: [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], r };
}
/** Place d'une chose DANS l'eau : x de −1 à 1 (largeur), s de 0 à 1 (hauteur), z de −1 à 1 (épaisseur). */
export const dedans = (C: Corps, T: number, x: number, s: number, z = 0): V3 => versMonde(C, T, x * largeur(C, s), s, z * epaisseur(C, s));
/** Départ d'un bras d'eau. */
export const epaule = (C: Corps, T: number, b: Bras): V3 => { const s = b.s ?? 0.5; return versMonde(C, T, b.cote * largeur(C, s) * 0.72, s, epaisseur(C, s) * 0.25); };
/** Ligne d'un bras : `n` + 1 points de l'épaule à la goutte. */
export function ligneBras(C: Corps, T: number, b: Bras, n = 14): V3[] {
  const a = epaule(C, T, b), k = b.k ?? 1, d: V3 = [a[0] + (b.cible[0] - a[0]) * k, a[1] + (b.cible[1] - a[1]) * k, a[2] + (b.cible[2] - a[2]) * k], cr = b.creux ?? 0.28, R: V3[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, o = 0.03 * Math.sin(u * 7 - T * 5) * Math.sin(PI * u); R.push([mel(a[0], d[0], u) + o, mel(a[1], d[1], lisse(u) * 0.5 + u * 0.5) - cr * 4 * u * (1 - u) * k, mel(a[2], d[2], u) + o]); }
  return R;
}
const rayonBras = (u: number, r: number) => r * (u < 0.8 ? mel(1.45, 0.62, lisse(u / 0.8)) : mel(0.62, 1.12, lisse((u - 0.8) / 0.13)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.93) / 0.07) ** 2)));

// ------------------------------------------------------------------ Maillage
export const NB = 12, NA = 22; // anneau et longueur d'un bras
export const SOMMETS = (NV + 1) * NU + 2 * (NA + 1) * NB;
export function indices(): Uint32Array {
  const I: number[] = [], bande = (o: number, nl: number, nc: number) => { for (let i = 0; i < nl; i++) for (let j = 0; j < nc; j++) { const a = o + i * nc + j, b = o + i * nc + ((j + 1) % nc), c = a + nc, d = b + nc; I.push(a, b, c, b, d, c); } }; // sens vérifié par le volume signé : la FACE (yeux, eau dense) regarde dehors
  bande(0, NV, NU); for (let k = 0; k < 2; k++) bande((NV + 1) * NU + k * (NA + 1) * NB, NA, NB);
  return Uint32Array.from(I);
}
/** Remplit positions (monde), repère local (pour les motifs), hauteur s et écume. */
export function remplir(C: Corps, T: number, P: Float32Array, L: Float32Array, SE: Float32Array): void {
  const ag = C.agite ?? 1, fr = C.frange ?? 1, ph = C.ph ?? 0, Y = C.yeux, se = Y?.s ?? OEIL.s, ec = Y?.seul ? 0 : (Y?.ec ?? OEIL.ec) * C.l, re = OEIL.r * (Y?.taille ?? 1);
  let n = 0;
  for (let i = 0; i <= NV; i++) {
    const s = i / NV, a = largeur(C, s), b = epaisseur(C, s), haut = lisse((s - 0.84) / 0.16);
    for (let j = 0; j < NU; j++, n++) {
      const u = (j / NU) * 2 * PI, cx = Math.cos(u), sz = -Math.sin(u); // sens des faces : vers l'extérieur
      let X = a * sgn(cx, 0.72), Z = b * sgn(sz, 0.72);
      const o = ag * (0.026 * Math.sin(X * 3.1 + s * 10 - T * 3.4 + ph) + 0.018 * Math.sin(X * 6.3 - s * 15 + T * 4.6) + 0.02 * Math.sin(s * 21 + T * 2.4 + cx * 3)) * (1 - 0.5 * haut) + (C.plis ?? 0) * 0.09 * Math.sin(X * 13 + ph) * lisse(s / 0.2);
      X += o * cx * 0.8; Z += o * Math.sign(sz) * Math.min(1, Math.abs(sz) * 2);
      if (Y && sz > 0) for (const c of Y.seul ? [0] : [ec, -ec]) { const q = ((X - c) ** 2 + ((s - se) * C.h) ** 2) / (re * re); if (q < 4) Z -= 0.07 * Math.exp(-q * 1.3); }
      // frange : mèches d'écume inégales qui prolongent la crête
      const meche = haut * fr * C.l * (0.05 + 0.13 * Math.abs(Math.sin(X * 6.1 + 0.7 + ph)) + 0.08 * Math.abs(Math.sin(X * 14.3 + T * 1.3)));
      const q = versMonde(C, T, X, s, Z + haut * 0.05 * Math.sin(X * 11 + T * 2), meche * (sz > -0.3 ? 1 : 0.4));
      P[n * 3] = q[0]; P[n * 3 + 1] = Math.max(C.p[1] + 0.012, q[1]); P[n * 3 + 2] = q[2]; L[n * 3] = X; L[n * 3 + 1] = s * C.h; L[n * 3 + 2] = Z;
      SE[n * 2] = s; SE[n * 2 + 1] = Math.max(lisse((s - 0.79 - 0.03 * Math.sin(X * 5 + ph)) / 0.13) * (0.75 + 0.35 * fr), 1.05 * (1 - lisse(s / 0.055)), 0.32 * lisse((s - 0.7) / 0.2));
    }
  }
  for (let k = 0; k < 2; k++) {
    const b = C.bras?.[k], pts = b && (b.k ?? 1) > 0.03 ? ligneBras(C, T, b, NA) : null, r = b?.r ?? 0.12;
    for (let i = 0; i <= NA; i++) {
      const c = pts ? pts[i] : versMonde(C, T, 0, 0.3, 0), p0 = pts ? pts[Math.max(0, i - 1)] : c, p1 = pts ? pts[Math.min(NA, i + 1)] : [c[0], c[1] + 1, c[2]], u = i / NA, q = pts ? rayonBras(u, r) : 0;
      let d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]; const l = Math.hypot(d[0], d[1], d[2]) || 1; d = d.map((x) => x / l);
      const h = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]; let x = [h[1] * d[2] - h[2] * d[1], h[2] * d[0] - h[0] * d[2], h[0] * d[1] - h[1] * d[0]]; const m = Math.hypot(x[0], x[1], x[2]) || 1; x = x.map((v) => v / m);
      const y = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]];
      for (let j = 0; j < NB; j++, n++) {
        const w = (j / NB) * 2 * PI, cw = Math.cos(w) * q, sw = Math.sin(w) * q;
        P[n * 3] = c[0] + x[0] * cw + y[0] * sw; P[n * 3 + 1] = c[1] + x[1] * cw + y[1] * sw; P[n * 3 + 2] = c[2] + x[2] * cw + y[2] * sw;
        L[n * 3] = k * 5 + Math.cos(w) * 0.1; L[n * 3 + 1] = u * 1.2; L[n * 3 + 2] = Math.sin(w) * 0.1; SE[n * 2] = mel(0.6, 0.86, u); SE[n * 2 + 1] = 0.55 * lisse((u - 0.9) / 0.1);
      }
    }
  }
}

// ------------------------------------------------------------------ Versions simples
/** Croquis : la vague en tranches (le vrai rendu utilise MerVive.tsx). */
export function merEnBlocs(L: ListeO, C: Corps, T: number): void {
  const n = 13;
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5) / n, q = versMonde(C, T, 0, s, 0), [, , th] = au(C, s), to = (C.tord ?? 0) * lisse((s - 0.22) / 0.45), M = tr(null, q, [th, C.ry + to, 0], 1, "YXZ");
    bx(L, [0, 0, 0], [2 * largeur(C, s), (C.h / n) * 1.12, 2 * epaisseur(C, s)], s > 0.85 || i === 0 ? "#F0FAFC" : ["#1E6FA8", "#2C93BC", "#3CB4C8", "#66D0D2"][Math.min(3, Math.floor(s * 4.4))], "sans", undefined, M, undefined, false);
  }
  if (C.yeux) { const y = yeuxDe(C, T), g = C.yeux.reg ?? [0, 0]; for (const c of C.yeux.seul ? [y.c[0]] : y.c) { const M = tr(null, c, [0, C.ry + (C.tord ?? 0), 0]); sp(L, [0, 0, 0], [y.r * 1.7, y.r * 1.7 * (C.yeux.ouv ?? 1), 0.1], "#F4FCFF", "sans", undefined, M); sp(L, [g[0] * y.r * 0.4, g[1] * y.r * 0.4, 0.03], [y.r * 0.95, y.r * 0.95 * (C.yeux.ouv ?? 1), 0.1], "#0A2458", "sans", undefined, M); } }
  for (const b of C.bras ?? []) { if ((b.k ?? 1) < 0.04) continue; const P = ligneBras(C, T, b, 7); for (let i = 1; i < P.length; i++) tube(L, P[i - 1], P[i], 2 * rayonBras((i - 0.5) / 7, b.r ?? 0.12), "#4CC0D0", "sans"); sp(L, P[7], [0.24, 0.26, 0.24], "#8FE4E4", "sans"); }
}
/** Pour le cadrage : la mer compte comme un personnage. */
export function boitesMer(C: Corps, T: number): Array<{ c: V3; h: V3 }> {
  const b = (s: number, dy: number, m = 1): { c: V3; h: V3 } => { const a = largeur(C, s) * m, e = Math.max(0.25, epaisseur(C, s)), c = Math.abs(Math.cos(C.ry)), k = Math.abs(Math.sin(C.ry)); return { c: versMonde(C, T, 0, s, 0), h: [a * c + e * k, dy, a * k + e * c] }; };
  return [b(0.72, 0.2 * C.h), b(0.36, 0.12 * C.h), b(0.12, 0.1 * C.h, 0.85)];
}
export const poseDans = (p: V3, ry: number, rx = 0, rz = 0, e = 1): M4 => tr(null, p, [rx, ry, rz], e, "YXZ");
export { alea };
