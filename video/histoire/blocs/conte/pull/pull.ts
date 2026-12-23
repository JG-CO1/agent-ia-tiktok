/**
 * « Règle n°23 » (pull) — LE PULL : un personnage sans personne dedans. Corps en mailles posées une à une (chaque « V » est modelé), col roulé creux et
 * NOIR, renne raté qui louche, manches de 1,8 u (la longueur des bras de papa) qui pendent, traînent, s'expriment et se referment.
 * `geo(e)` calcule la forme (mémorisée par état), `dessinePull(L, e)` la dessine. Tout est fonction de l'état : PUR.
 */
import { sp, tube, type Bt, type Fam, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import * as THREE from "three";
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { croix, melC, mv, norme, plus, sca, type SqP } from "./outils";

// ------------------------------------------------------------------ Mesures et couleurs
/** Longueur d'une manche ; nombre de segments ; hauteur du corps (ourlet → base du col). */
export const LM = 1.95, K = 12, HP = 1.3;
const NR = 18, NC = 38, NM = 24, CM = 12;
export const LAINE = { moutarde: "#E3A51E", vert: "#2C8A55", rose: "#EE5E9C", brun: "#6E4022", fonce: "#4A2A18" };
const A0 = 0.53, B0 = 0.32;
/** Demi-largeur et demi-profondeur du corps selon la hauteur (0 = ourlet, 1 = base du col). */
const PROF: Array<[number, number, number]> = [[0, 0.445, 0.27], [0.08, 0.455, 0.275], [0.15, 0.515, 0.325], [0.55, 0.52, 0.33], [0.76, 0.545, 0.305], [0.87, 0.5, 0.265], [0.945, 0.33, 0.235], [1, 0.225, 0.205]];
const prof = (v: number): [number, number] => {
  let i = 1;
  while (i < PROF.length - 1 && PROF[i][0] < v) i++;
  const a = PROF[i - 1], b = PROF[i], k = lisse((v - a[0]) / (b[0] - a[0]));
  return [mel(a[1], b[1], k), mel(a[2], b[2], k)];
};
/** Angles des colonnes de mailles, à arcs égaux sur l'ellipse du corps (colonne 0 = plein devant). */
const ANG = (() => {
  const n = 720, c = [0];
  for (let i = 1; i <= n; i++) { const a = (i - 0.5) / n * 2 * PI; c.push(c[i - 1] + Math.hypot(A0 * Math.cos(a), B0 * Math.sin(a))); }
  return Array.from({ length: NC }, (_, k) => { const s = (k / NC) * c[n]; let i = 1; while (c[i] < s) i++; return ((i - 1 + (s - c[i - 1]) / (c[i] - c[i - 1])) / n) * 2 * PI; });
})(); // point = (A sin a, B cos a) : a = 0 devant (+z), a > 0 vers sa gauche (+x)
/** Le renne raté : 13 colonnes centrées, de la rangée 13 (haut) à la rangée 3. b brun, f foncé (bois), c museau clair. */
const RENNE = [
  "f.f........f.",
  "fff......f.f.",
  ".ff..b...fff.",
  "..fbbbbbbf...",
  "..bbbbbbbb...",
  ".bbbbbbbbbb..",
  "..bbbbbbbb...",
  "...bbbbbb....",
  "...bcccbb....",
  "....cccc.....",
  ".....cc......",
];
const bande = (r: number): string => (r < 2 ? LAINE.vert : r === 2 ? LAINE.rose : r === 3 ? LAINE.vert : r <= 10 ? LAINE.moutarde : r === 11 ? LAINE.rose : r <= 14 ? LAINE.vert : r === 15 ? LAINE.rose : LAINE.moutarde);
const maille = (r: number, c: number): string => {
  if (r < 2) return LAINE.vert;
  const x = c > NC / 2 ? c - NC : c;
  if (Math.abs(x) <= 6 && r >= 4 && r <= 14) {
    const q = RENNE[14 - r]?.[x + 6];
    if (q === "b") return LAINE.brun;
    if (q === "f") return "#F6E3BC";
    if (q === "c") return "#E9C9A0";
  }
  return bande(r);
};
const BANDES = [LAINE.vert, LAINE.vert, LAINE.vert, LAINE.rose, LAINE.rose, LAINE.moutarde, LAINE.moutarde, LAINE.moutarde, LAINE.moutarde, LAINE.vert, LAINE.vert, LAINE.rose];
const manchon = (cote: 1 | -1, i: number): string => (i >= NM - 3 ? (cote > 0 ? LAINE.rose : LAINE.moutarde) : BANDES[(i + (cote > 0 ? 0 : 5)) % BANDES.length]);

// ------------------------------------------------------------------ Manches
/** Une manche = K directions (monde) et une longueur : la laine ne s'étire pas quand elle bouge. */
export type Manche = { d: V3[]; l: number };
/** Façon de placer une manche, connaissant l'épaule, le repère du corps et le côté (+1 = sa gauche). */
export type Fab = (ep: V3, M: M4, c: 1 | -1) => Manche;
const echant = (P: V3[], l: number): V3[] => {
  const cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
  const tot = cum[cum.length - 1], n = P.length, der = norme(plus(P[n - 1], P[n - 2], -1));
  const a = (s: number): V3 => { if (s >= tot) return plus(P[n - 1], der, s - tot); let i = 1; while (i < n - 1 && cum[i] < s) i++; return mv(P[i - 1], P[i], (s - cum[i - 1]) / Math.max(1e-5, cum[i] - cum[i - 1])); };
  const d: V3[] = [];
  let q = P[0];
  for (let i = 1; i <= K; i++) { const r = a((i / K) * l); d.push(norme(plus(r, q, -1))); q = r; }
  return d;
};
const lisseP = (P: V3[]): V3[] => { // courbe douce par les points de contrôle
  const R: V3[] = [], n = P.length;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < 6; j++) R.push(cr(P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n - 1, i + 2)], j / 6));
  R.push(P[n - 1]);
  return R;
};
const cr = (a: V3, b: V3, c: V3, d: V3, t: number): V3 => [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)) as V3;
/** Manche qui passe par des points du repère du corps (x en miroir selon le côté). */
export const chemin = (pts: V3[], l = LM): Fab => (ep, M, c) => ({ d: echant(lisseP([ep, ...pts.map((p) => pt(M, [p[0] * c, p[1], p[2]]))]), l), l });
/** Idem, mais la manche s'arrête exactement au dernier point (la laine se tasse ou se détend un peu). */
export const jusqua = (pts: V3[]): Fab => (ep, M, c) => versMonde(pts.map((p) => pt(M, [p[0] * c, p[1], p[2]])), true)(ep, M, c);
/** Manche qui passe par des points du MONDE ; `ajuste` : elle s'arrête exactement au dernier point. */
export const versMonde = (pts: V3[], ajuste = false, l = LM): Fab => (ep) => {
  const P = lisseP([ep, ...pts]);
  let t = 0;
  for (let i = 1; i < P.length; i++) t += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]);
  const L = ajuste ? t : l;
  return { d: echant(P, L), l: L };
};
/** Manche qui pend puis TRAÎNE par terre dans la direction `dir` (monde), avec une ondulation qui suit le mouvement en retard. */
export const traine = (dir: V3, T = 0, o: { amp?: number; w?: number; ecart?: number; tire?: number } = {}): Fab => (_ep, M, c) => {
  const e = M.elements, k = Math.hypot(e[0], e[1], e[2]), X: V3 = [(e[0] / k) * c, (e[1] / k) * c, (e[2] / k) * c], h = norme([dir[0], 0, dir[2]]), lat: V3 = [h[2], 0, -h[0]];
  const amp = o.amp ?? 0.25, w = o.w ?? 5, d: V3[] = [];
  for (let i = 0; i < K; i++) {
    const u = i / (K - 1), s = amp * Math.sin(T * w - i * 0.75 + (c > 0 ? 0 : 1.9)) * lisse(u * 1.6);
    const bas = i === 0 ? 0.75 : i < 6 ? 1 : 0.42, tire = (o.tire ?? 0.35) * lisse(u * 2.4) + (i >= 6 ? 0.75 : 0);
    d.push(norme([X[0] * (i === 0 ? 0.75 : 0.06 + (o.ecart ?? 0) * (1 - u)) + h[0] * tire + lat[0] * s, -bas, X[2] * (i === 0 ? 0.75 : 0.06 + (o.ecart ?? 0) * (1 - u)) + h[2] * tire + lat[2] * s]));
  }
  return { d, l: LM };
};
/** De `a` à `b` ; le bout de la manche suit avec du retard (`ret`) : elle fouette, elle est souple. */
export const melF = (a: Fab, b: Fab, k: number, ret = 0.55): Fab => (ep, M, c) => {
  if (k <= 0.001) return a(ep, M, c);
  if (k >= 0.999) return b(ep, M, c);
  const x = a(ep, M, c), y = b(ep, M, c);
  return { d: x.d.map((v, i) => { const q = lisse(borne(k * (1 + ret) - (ret * i) / (K - 1))); const m = mv(v, y.d[i], q); return Math.hypot(...m) < 0.12 ? norme(plus(m, [0, 0.3, 0.1])) : norme(m); }), l: mel(x.l, y.l, lisse(k)) };
};
/** Ajoute une ondulation (respiration, vent, tremblement). */
export const vague = (a: Fab, T: number, amp = 0.08, w = 2.2, g = 0): Fab => (ep, M, c) => {
  const x = a(ep, M, c);
  return { ...x, d: x.d.map((v, i) => norme(plus(v, [Math.sin(T * w - i * 0.6 + g + c), Math.sin(T * w * 0.8 - i * 0.5 + g), Math.cos(T * w * 0.9 - i * 0.7 + g + c)], amp * (i / K)))) };
};

// ------------------------------------------------------------------ État et forme
export type Pull = {
  p: V3; ry: number; /** repère du corps imposé (pull porté, posé, tenu) : origine = milieu de l'ourlet, +y vers le col */ M?: M4;
  roulis?: number; tangage?: number; /** dos rond (+ vers l'avant) */ flexion?: number; cote?: number; /** étirement en hauteur (0,5 = affaissé) */ haut?: number; gonfle?: number;
  /** col : [penché vers l'avant, lacet, roulis] ; 0,55 = neutre, 1,2 = triste */ col?: V3; colH?: number;
  g: Fab; d: Fab; /** hauteur du sol sous les manches */ sol?: number;
  mouille?: number; neige?: number; trou?: "trou" | "piece"; /** manche vrillée : le trou regarde le sol */ vrille?: boolean; /** laine qui s'illumine 0..1 */ or?: number; T?: number;
  /** porté par quelqu'un : pas de trou noir, la tête passe */ porte?: boolean; /** partie tricotée 0..1 depuis l'ourlet */ fini?: number; sansCol?: boolean; sansG?: boolean; sansD?: boolean; /** une manche toute seule */ sansCorps?: boolean;
};
type Rep = { p: V3; t: V3; n: V3; u: V3 };
type Anneau = { p: V3; t: V3; /** axe épais */ x: V3; /** axe mince */ n: V3; ra: number; rb: number };
export type Forme = { M: M4; H: number; col: M4; G: Anneau[]; D: Anneau[]; corps: (v: number, a: number, ep?: number) => Rep; axe: (v: number) => { p: V3; X: V3; U: V3; Z: V3 }; epG: V3; epD: V3 };
const formes = new WeakMap<Pull, Forme>();
const dirDe = (M: M4, v: V3): V3 => { const e = M.elements; return norme([e[0] * v[0] + e[4] * v[1] + e[8] * v[2], e[1] * v[0] + e[5] * v[1] + e[9] * v[2], e[2] * v[0] + e[6] * v[1] + e[10] * v[2]]); };
function anneaux(ep: V3, m: Manche, c: 1 | -1, sol: number, X: V3): Anneau[] {
  const s = m.l / K, P: V3[] = [ep];
  for (let i = 0; i < K; i++) {
    const a = P[i], v = m.d[i], r = mel(0.17, 0.1, i / K);
    let q = plus(a, v, s);
    if (q[1] < sol + r) { const dy = Math.max(-s * 0.999, sol + r - a[1]), h = Math.sqrt(Math.max(0, s * s - dy * dy)); let l = Math.hypot(v[0], v[2]), hx = v[0], hz = v[2]; if (l < 0.02) { hx = X[0] * c; hz = X[2] * c; l = Math.hypot(hx, hz) || 1; } q = [a[0] + (hx / l) * h, a[1] + dy, a[2] + (hz / l) * h]; }
    P.push(q);
  }
  const Q: V3[] = [];
  for (let i = 0; i <= NM; i++) { const f = (i / NM) * K, j = Math.min(K - 1, Math.floor(f)); Q.push(cr(P[Math.max(0, j - 1)], P[j], P[j + 1], P[Math.min(K, j + 2)], f - j)); }
  const R: Anneau[] = [];
  let n: V3 = norme([X[0] * c * 0.7, 0.7, X[2] * c * 0.7]);
  for (let i = 0; i <= NM; i++) {
    const t = norme(plus(Q[Math.min(NM, i + 1)], Q[Math.max(0, i - 1)], -1)), u = i / NM;
    n = norme(plus(n, t, -sca(n, t)));
    const pose = borne(1 - (Q[i][1] - sol - 0.1) / 0.3) * (1 - Math.abs(t[1])); // à plat par terre : la manche s'écrase
    let m2 = n;
    if (pose > 0.01) { const up = norme(plus([0, 1, 0], t, -t[1])); m2 = norme(plus(mv(sca(n, up) < 0 ? [-n[0], -n[1], -n[2]] : n, up, pose), t, 0)); m2 = norme(plus(m2, t, -sca(m2, t))); }
    const bout = u > 0.875 ? 1.12 : 1, ra = mel(0.205, 0.158, lisse(u * 1.5)) * bout;
    R.push({ p: Q[i], t, x: norme(croix(t, m2)), n: m2, ra, rb: ra * mel(0.95, 0.66, lisse(u * 1.4)) });
  }
  return R;
}
export function geo(e: Pull): Forme {
  let F = formes.get(e);
  if (F) return F;
  const gf = e.gonfle ?? 1, H = HP * (e.haut ?? 1), rl = e.roulis ?? 0, tg = e.tangage ?? 0;
  const M = e.M ?? tr(null, [e.p[0], e.p[1] + 0.5 * Math.abs(Math.sin(rl)) + 0.29 * Math.abs(Math.sin(tg)), e.p[2]], [tg, e.ry, rl], 1, "YXZ");
  const fx = e.flexion ?? 0, ct = e.cote ?? 0;
  const loc: V3[] = [[0, 0, 0]];
  const n = 20;
  for (let i = 0; i < n; i++) { const v = (i + 0.5) / n, a = fx * v, b = ct * v; loc.push(plus(loc[i], [-Math.sin(b), Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b)], H / n)); }
  const axe = (v: number) => {
    const f = borne(v) * n, i = Math.min(n - 1, Math.floor(f)), p = mv(loc[i], loc[i + 1], f - i), a = fx * v, b = ct * v;
    const U: V3 = [-Math.sin(b), Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b)], Z0: V3 = [0, -Math.sin(a), Math.cos(a)], X = norme(croix(U, Z0));
    return { p: pt(M, p), X: dirDe(M, X), U: dirDe(M, U), Z: dirDe(M, croix(X, U)) };
  };
  const corps = (v: number, a: number, ep = 0): Rep => {
    const q = axe(v), [A, B] = prof(v), s = Math.sin(a), c = Math.cos(a), nl = norme([s / A, c / B, 0]);
    const p = plus(plus(q.p, q.X, A * gf * s), q.Z, B * gf * c), nn = norme(plus(plus([0, 0, 0], q.X, nl[0]), q.Z, nl[1]));
    return { p: plus(p, nn, ep), n: nn, u: q.U, t: norme(croix(q.U, nn)) };
  };
  const q1 = axe(1), c0 = e.col ?? [0.55, 0, 0];
  const base = new THREE.Matrix4().makeBasis(new THREE.Vector3(...q1.X), new THREE.Vector3(...q1.U), new THREE.Vector3(...q1.Z)).setPosition(...q1.p);
  const col = tr(base, [0, -0.02, 0], [c0[0], c0[1], c0[2]], 1, "YXZ");
  const e0 = axe(0.84), [Ae] = prof(0.84), sol = e.sol ?? e.p[1];
  const epG = plus(plus(e0.p, e0.X, Ae * gf - 0.12), e0.U, 0.0), epD = plus(plus(e0.p, e0.X, -(Ae * gf - 0.12)), e0.U, 0.0);
  F = { M, H, col, axe, corps, epG, epD, G: anneaux(epG, e.g(epG, M, 1), 1, sol, e0.X), D: anneaux(epD, e.d(epD, M, -1), -1, sol, e0.X) };
  formes.set(e, F);
  return F;
}
/** Bout d'une manche (monde) et son repère (+y = vers le bout). `u` : position le long de la manche. */
export function bout(e: Pull, cote: "g" | "d", u = 1): M4 {
  const R = cote === "g" ? geo(e).G : geo(e).D, a = R[Math.round(u * NM)];
  return new THREE.Matrix4().makeBasis(new THREE.Vector3(...a.x), new THREE.Vector3(...a.t), new THREE.Vector3(...croix(a.x, a.t))).setPosition(...a.p);
}
export const ptM = (M: M4): V3 => [M.elements[12], M.elements[13], M.elements[14]];

// ------------------------------------------------------------------ Dessin
function boite(L: ListeO, c: V3, X: V3, Y: V3, Z: V3, s: V3, col: string, k: Fam, rot = 0, dx = 0, lum?: number, nom: string | false = false): void {
  const cr0 = Math.cos(rot), sr = Math.sin(rot);
  const x: V3 = [X[0] * cr0 + Y[0] * sr, X[1] * cr0 + Y[1] * sr, X[2] * cr0 + Y[2] * sr], y: V3 = [Y[0] * cr0 - X[0] * sr, Y[1] * cr0 - X[1] * sr, Y[2] * cr0 - X[2] * sr];
  const m = new THREE.Matrix4();
  m.set(x[0] * s[0], y[0] * s[1], Z[0] * s[2], c[0] + X[0] * dx, x[1] * s[0], y[1] * s[1], Z[1] * s[2], c[1] + X[1] * dx, x[2] * s[0], y[2] * s[1], Z[2] * s[2], c[2] + X[2] * dx, 0, 0, 0, 1);
  L.b.push({ m, c: col, k, lum, nom } as Bt);
}
function cylindre(L: ListeO, a: V3, x: V3, t: V3, n: V3, s: V3, col: string, k: Fam, nom: string | false, lum?: number): void {
  const m = new THREE.Matrix4();
  m.set(x[0] * s[0], t[0] * s[1], n[0] * s[2], a[0], x[1] * s[0], t[1] * s[1], n[1] * s[2], a[1], x[2] * s[0], t[2] * s[1], n[2] * s[2], a[2], 0, 0, 0, 1);
  L.c.push({ m, c: col, k, lum, nom } as Bt);
}
const NOIR = "#040305";
const neg = (v: V3): V3 => [-v[0], -v[1], -v[2]];
export function dessinePull(L: ListeO, e: Pull): Forme {
  const n0 = [L.b.length, L.c.length, L.s.length], F = geo(e), mo = e.mouille ?? 0, or = e.or ?? 0, T = e.T ?? 0, fini = e.fini ?? 1;
  const teinte = (c: string, i: number): string => { const q = nuance(c, 0.93 + 0.035 * Math.floor(alea(i) * 5)); return mo ? melC(q, melC(nuance(c, 0.84), "#24304C", 0.1), mo) : q; };
  const v = (c: V3, X: V3, Y: V3, Z: V3, w: number, h: number, coul: string, i: number, ep = 0.052) => {
    const dore = or > 0 && alea(i * 7 + 3) < or;
    for (const s of [-1, 1]) boite(L, c, X, Y, Z, [w * 0.47, h * 1.3, ep], dore ? melC("#FFC453", "#FFE9A6", 0.5 + 0.5 * Math.sin(T * 5 + i * 0.7)) : coul, "laine", -s * 0.44, s * w * 0.25);
  };
  // corps : fourreau sombre, puis les mailles
  const nr = e.sansCorps ? 0 : Math.max(2, Math.round(NR * fini));
  for (let r = 0; r < nr; r++) {
    const vv = (r + 0.5) / NR, q = F.axe(vv), [A, B] = prof(vv), g = e.gonfle ?? 1;
    cylindre(L, q.p, q.X, q.U, q.Z, [2 * (A * g - 0.018), (F.H / NR) * 1.5, 2 * (B * g - 0.018)], teinte(nuance(bande(r), 0.62), r), "laine", false);
    for (let c = 0; c < NC; c++) {
      const a = ANG[c], R = F.corps(vv, a), w = (2 * PI * Math.sqrt((A * A + B * B) / 2) * g) / NC, h = F.H / NR, i = r * 57 + c * 3 + 11;
      if (r < 2) boite(L, R.p, R.t, R.u, R.n, [w * (c % 2 ? 0.62 : 0.86), h * 1.12, c % 2 ? 0.03 : 0.085], teinte(c % 2 ? nuance(LAINE.vert, 0.72) : LAINE.vert, i), "laine");
      else v(R.p, R.t, R.u, R.n, w, h, teinte(maille(r, c), i), i);
    }
  }
  if (fini > 0.95 && !e.sansCorps) {
    // le renne : deux yeux de feutre de tailles différentes, qui louchent ; pompon de nez de travers ; bouche cousue
    const oeil = (cc: number, r: number, d: number, dx: number, dy: number) => {
      const R = F.corps((r + 0.5) / NR, (cc / NC) * 2 * PI * 0.86, 0.04);
      cylindre(L, R.p, R.t, R.n, neg(R.u), [d, 0.05, d], mo ? "#B9C2CC" : "#FFFDF4", "tissu", false);
      cylindre(L, plus(plus(plus(R.p, R.n, 0.03), R.t, dx * d), R.u, dy * d), R.t, R.n, neg(R.u), [d * 0.46, 0.035, d * 0.46], "#17120F", "lisse", false);
      boite(L, plus(plus(plus(R.p, R.n, 0.052), R.t, dx * d + 0.018), R.u, dy * d + 0.02), R.t, R.u, R.n, [0.022, 0.022, 0.012], "#FFFFFF", "mat");
    };
    oeil(-2.0, 9.5, 0.17, 0.2, -0.05); oeil(1.7, 9.8, 0.125, -0.22, 0.16);
    const N = F.corps(6.4 / NR, 0.03, 0.075);
    sp(L, N.p, [0.17, 0.16, 0.16], mo ? "#8E1D22" : "#E2262C", "laine");
    for (let i = 0; i < 9; i++) { const a = i * 0.7; sp(L, plus(plus(plus(N.p, N.t, Math.cos(a) * 0.05), N.u, Math.sin(a) * 0.05), N.n, 0.05), [0.06, 0.06, 0.06], mo ? "#7E181E" : i % 2 ? "#F2484A" : "#C81E26", "laine"); }
    for (let i = 0; i < 5; i++) { const R = F.corps((4.9 - 0.18 * Math.sin((i / 4) * PI) + 0.12 * i) / NR, -0.13 + i * 0.075, 0.035); boite(L, R.p, R.t, R.u, R.n, [0.05, 0.018, 0.02], "#2A1610", "mat", 0.3 - i * 0.05); }
    // brins ratés qui dépassent
    for (let i = 0; i < 5; i++) { const R = F.corps(0.18 + 0.13 * i, 1.2 + i * 2.1, 0.03), b = plus(plus(R.p, R.n, 0.07), R.u, -0.05), c2 = plus(plus(R.p, R.t, 0.05), R.u, -0.09); tube(L, R.p, b, 0.02, [LAINE.rose, LAINE.moutarde, LAINE.vert][i % 3], "laine"); tube(L, b, c2, 0.02, [LAINE.rose, LAINE.moutarde, LAINE.vert][i % 3], "laine"); }
  }
  if (!e.sansCol && !e.sansCorps && fini > 0.95) {
    // col roulé : un entonnoir de côtes, creux, NOIR dedans
    const C = F.col, h = 0.25 * (e.colH ?? 1), n = 20;
    if (!e.porte) {
      const o = pt(C, [0, h * 0.32, 0]), X = dirDe(C, [1, 0, 0]), U = dirDe(C, [0, 1, 0]), Z = dirDe(C, [0, 0, 1]);
      cylindre(L, o, X, U, Z, [0.42, h * 0.5, 0.39], NOIR, "lum", false, 1);
    }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI + 0.05, s = Math.sin(a), c = Math.cos(a), dehors = dirDe(C, norme([s / 0.24, 0, c / 0.215])), U = dirDe(C, [0, 1, 0]), t = norme(croix(U, dehors)), cote = i % 2;
      const P = (r: number, y: number): V3 => pt(C, [s * 0.238 * r, y, c * 0.215 * r]);
      const penche = norme(plus(U, dehors, 0.16));
      const n2 = norme(croix(t, penche));
      boite(L, P(1.02, h * 0.46), t, penche, n2, [0.076, h * 1.02, cote ? 0.045 : 0.075], teinte(cote ? nuance(LAINE.rose, 0.7) : LAINE.rose, 900 + i), "laine");
      boite(L, P(1.13, h * 0.98), t, U, dehors, [0.084, 0.08, 0.115], teinte(cote ? nuance(LAINE.rose, 0.82) : nuance(LAINE.rose, 1.06), 940 + i), "laine"); // bord roulé
      if (!e.porte) boite(L, P(0.93, h * 0.44), t, penche, n2, [0.08, h * 0.9, 0.03], NOIR, "lum", 0, 0, 1); // la paroi intérieure, dans le noir
    }
  }
  // manches
  for (const [R, cote, sans] of [[F.G, 1, e.sansG], [F.D, -1, e.sansD]] as Array<[Anneau[], 1 | -1, boolean | undefined]>) {
    if (sans) continue;
    const pas = Math.hypot(R[8].p[0] - R[7].p[0], R[8].p[1] - R[7].p[1], R[8].p[2] - R[7].p[2]) || 0.07;
    sp(L, R[0].p, [0.4, 0.38, 0.38], teinte(nuance(LAINE.vert, 0.66), 5), "laine");
    const dehors: V3 = norme(plus([0, 0.25, 0], dirDe(F.M, [cote, 0, 0.85])));
    for (let i = 0; i < NM; i++) {
      const a = R[i], b = R[i + 1], m = mv(a.p, b.p, 0.5), coul = manchon(cote, i), cotes = i >= NM - 3, ra = (a.ra + b.ra) / 2, rb = (a.rb + b.rb) / 2;
      if (i < NM - 1) cylindre(L, m, a.x, a.t, croix(a.x, a.t), [2 * (ra - 0.016), pas * 1.55, 2 * (rb - 0.016)], teinte(nuance(coul, 0.6), i * 5), "laine", false);
      const w = (2 * PI * Math.sqrt((ra * ra + rb * rb) / 2)) / CM, Zb = croix(a.x, a.t);
      for (let c = 0; c < CM; c++) {
        const an = (c / CM) * 2 * PI, s = Math.sin(an), co = Math.cos(an), nn = norme(plus(plus([0, 0, 0], a.x, s / ra), Zb, co / rb)), q = plus(plus(m, a.x, s * ra), Zb, co * rb), t = norme(croix(a.t, nn)), id = 2000 + (cote > 0 ? 0 : 700) + i * 23 + c;
        if (e.trou === "trou" && cote > 0 && i >= 10 && i <= 13 && (e.vrille ? -nn[1] : sca(nn, dehors)) > (i === 10 || i === 13 ? 0.86 : 0.62)) { boite(L, plus(q, nn, -0.004), t, a.t, nn, [w * 1.15, pas * 1.25, 0.03], NOIR, "lum", 0, 0, 1); continue; }
        if (cotes) boite(L, q, t, a.t, nn, [w * (c % 2 ? 0.7 : 0.9), pas * 1.1, c % 2 ? 0.035 : 0.075], teinte(c % 2 ? nuance(coul, 0.74) : coul, id), "laine");
        else v(q, neg(t), neg(a.t), nn, w, pas, teinte(coul, id), id, 0.05);
      }
    }
    const z = R[NM], y = R[NM - 1];
    if (!e.porte) cylindre(L, mv(y.p, z.p, 0.86), z.x, z.t, croix(z.x, z.t), [2 * (z.ra - 0.045), pas * 0.5, 2 * (z.rb - 0.035)], NOIR, "lum", false, 1); // vide aussi par là
    if (cote > 0 && e.trou) {
      const a = R[12], Zb = croix(a.x, a.t);
      let meilleur = -2, q: V3 = a.p, nn: V3 = Zb;
      for (let c = 0; c < 24; c++) { const an = (c / 24) * 2 * PI, s = Math.sin(an), co = Math.cos(an), k = norme(plus(plus([0, 0, 0], a.x, s / a.ra), Zb, co / a.rb)); if (sca(k, dehors) > meilleur) { meilleur = sca(k, dehors); nn = k; q = plus(plus(a.p, a.x, s * a.ra), Zb, co * a.rb); } }
      const t = norme(croix(a.t, nn));
      if (e.trou === "piece") { boite(L, plus(q, nn, 0.03), t, a.t, nn, [0.23, 0.25, 0.04], "#D83A3A", "tissu", 0.12); for (let i = 0; i < 8; i++) { const h = i % 2 ? 1 : -1, j = Math.floor(i / 2); const cc = j < 2 ? plus(plus(q, t, h * 0.115), a.t, (j - 0.5) * 0.13) : plus(plus(q, a.t, h * 0.125), t, (j - 2.5) * 0.12); boite(L, plus(cc, nn, 0.055), t, a.t, nn, [0.06, 0.018, 0.015], "#FFF6E0", "mat", j < 2 ? 0.12 : PI / 2 + 0.12); } }
      else if (!e.vrille) for (let i = 0; i < 9; i++) { const an = i * 0.72, r0 = 0.13, b = plus(plus(q, t, Math.cos(an) * r0), a.t, Math.sin(an) * r0 * 1.15), c2 = plus(plus(plus(b, nn, 0.05 + 0.04 * alea(i)), t, -Math.cos(an) * (0.05 + 0.05 * alea(i * 3))), [0, -1, 0], 0.03 + 0.07 * alea(i * 5)); tube(L, plus(b, nn, 0.02), c2, 0.022, teinte(manchon(1, 10 + (i % 4)), i), "laine"); }
    }
  }
  // neige accrochée
  if (e.neige && !e.sansCorps) for (let i = 0; i < 16; i++) { const a = alea(i * 3) * 2 * PI, vv = i < 11 ? 0.82 + 0.12 * alea(i) : 0.12 + 0.5 * alea(i), R = F.corps(vv, a, 0.02); sp(L, R.p, [0.2 * e.neige * (0.5 + alea(i * 7)), 0.09 * e.neige + 0.02, 0.17 * e.neige], "#F4F8FF", "neige"); }
  if (e.neige) for (const R of [F.G, F.D]) for (let i = 0; i < 6; i++) { const a = R[2 + i * 3]; sp(L, plus(a.p, [0, a.rb * 0.95, 0]), [0.15 * e.neige, 0.07 * e.neige, 0.15 * e.neige], "#F4F8FF", "neige"); }
  // de la laine vide : on passe au travers, elle ne porte personne (détecteur)
  [L.b, L.c, L.s].forEach((q, j) => { for (let i = n0[j]; i < q.length; i++) q[i].nom ??= false; });
  return F;
}

// ------------------------------------------------------------------ Attitudes toutes faites
/** Manches qui pendent le long du corps et reposent par terre, un peu devant lui (repos humble). */
export const REPOS: Fab = chemin([[0.64, 0.86, 0.02], [0.7, 0.5, 0.05], [0.73, 0.16, 0.14], [0.8, 0.08, 0.5], [0.74, 0.08, 0.9]]);
/** Les deux bouts joints devant lui, col baissé : il s'excuse. */
export const JOINTES: Fab = chemin([[0.66, 0.82, 0.08], [0.68, 0.5, 0.3], [0.44, 0.44, 0.54], [0.1, 0.54, 0.6], [0.07, 0.25, 0.62], [0.09, -0.1, 0.62]]);
/** Bras au ciel. */
export const LEVEES: Fab = chemin([[0.7, 1.4, 0.05], [0.86, 1.85, 0.1], [0.86, 2.4, 0.12], [0.72, 2.95, 0.12]]);
/** Grand ouvertes, prêtes à serrer. */
export const OUVERTES: Fab = chemin([[0.75, 1.22, 0.1], [1.15, 1.36, 0.3], [1.55, 1.48, 0.55], [1.85, 1.5, 0.95]]);
/** Tombées au large, à hauteur de taille, avant de se refermer : elles ne passent jamais devant un visage. */
export const LARGES: Fab = chemin([[0.74, 1.1, 0.06], [1.12, 1.0, 0.1], [1.5, 0.93, 0.16], [1.8, 0.88, 0.26]]);
/** Vexé : poings sur les hanches. */
export const HANCHES: Fab = chemin([[0.8, 1.0, -0.02], [1.06, 0.8, 0.02], [0.92, 0.56, 0.14], [0.6, 0.52, 0.26], [0.5, 0.25, 0.36], [0.52, -0.1, 0.4]]);
/** Les manches font le tour de quelqu'un placé `z` devant (repère du corps) et se rejoignent EXACTEMENT dans son dos quand k = 1. `y0`, `y1` : hauteur devant, derrière. */
export const etreinte = (k: number, o: { z?: number; y0?: number; y1?: number; serre?: number } = {}): Fab => {
  const z = o.z ?? 0.68, y0 = o.y0 ?? 0.95, y1 = o.y1 ?? 0.86, w = 1 + 0.42 * (1 - k) - 0.05 * (o.serre ?? 0), b = 0.4 + 0.3 * (1 - k) - 0.03 * (o.serre ?? 0);
  const P: V3[] = [[0.62 * w, mel(y0, y1, 0.1) + 0.03, z * 0.32], [0.87 * w, mel(y0, y1, 0.45), z * 0.86], [0.74 * w, mel(y0, y1, 0.75), z + b * 0.62], [0.37 * w + 0.3 * (1 - k), mel(y0, y1, 0.95), z + b * 0.98], [0.035 + 0.62 * (1 - k), y1, z + b]];
  return jusqua(P);
};
/** Démarche sur le bas des côtes : à partir de la distance parcourue `s`. */
export function dandine(s: number, v: number): Pick<Pull, "roulis" | "haut" | "tangage" | "flexion" | "cote"> & { lacet: number; col: V3 } {
  const f = (s / 0.36) * PI, k = borne(v / 0.6);
  return { roulis: 0.14 * Math.sin(f) * k, haut: 1 + 0.045 * Math.cos(2 * f) * k, tangage: 0.05 * k, flexion: 0.12 + 0.06 * Math.sin(2 * f - 0.8) * k, cote: -0.1 * Math.sin(f - 0.7) * k, lacet: 0.14 * Math.cos(f) * k, col: [0.55 + 0.09 * Math.sin(2 * f - 1.2) * k, -0.1 * Math.cos(f) * k, -0.12 * Math.sin(f - 0.9) * k] };
}
/** Le pull porté par quelqu'un : le corps suit le buste, les manches suivent les bras puis tombent bien plus bas que les mains. */
export function porte(sq: SqP, ech: number, sol: number, o: Partial<Pull> & { suite?: (c: "g" | "d", main: V3) => V3[] } = {}): Pull {
  const { suite, ...r } = o;
  const M = tr(sq.torse, [0, -0.66, 0.0], [0, 0, 0], 1.02 / ech);
  const bras = (c: "g" | "d"): Fab => {
    const cou = c === "g" ? sq.coudeG : sq.coudeD, B = c === "g" ? sq.brasG : sq.brasD, main = pt(cou, [0, -0.52, 0]);
    return versMonde([pt(B, [0, -0.2, 0]), pt(cou, [0, 0, 0]), pt(cou, [0, -0.25, 0]), main, ...(suite?.(c, main) ?? [[main[0], main[1] - 0.35, main[2]], [main[0], main[1] - 0.8, main[2]]] as V3[])]);
  };
  return { p: [0, sol, 0], ry: 0, M, haut: 1.0, flexion: 0, col: [0.05, 0, 0], porte: true, colH: 0.75, g: bras("g"), d: bras("d"), sol, ...r };
}
