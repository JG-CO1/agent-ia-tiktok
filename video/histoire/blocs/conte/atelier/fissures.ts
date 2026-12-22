/**
 * ATELIER — PORCELAINE : fissures lumineuses qui courent sur le corps d'un personnage, scotch translucide, agrafes de métal, coque brisée en
 * morceaux. Jamais de sang : une ligne brisée sombre, et la lumière dorée qui sort de son cœur. Tout est attaché aux OS (la fissure suit le
 * visage, le bras, le torse) et posé juste à la surface des blocs, en tournant autour des arêtes. Fonctions pures : l'avancement est donné.
 *   fissures(L, sq, ech, "joueG", avancement 0..1, graine, { T, soude, reste, lum, ep, nu })  -> pointes actives (monde) : y poser éclats et lampe
 *   scotch(L, sq, ech, "avantD", [u0, v0], [u1, v1], largeur)      agrafe(L, sq, ech, "front", [u, v], angle, pose 0..1)
 *   morceaux(L, M, centre, taille, { … })  : un bloc (main, vase…) fait de tessons séparés par la lumière
 * Repère d'une zone : u = distance au milieu de la face avant en suivant le tour du bloc (u > demi-largeur : on passe sur le côté gauche du
 * personnage, +x), v = hauteur depuis le centre du bloc. Unités du squelette (tête 0,8 u). Réparation à l'or : `soude` 0..1, puis `reste`.
 */
import * as THREE from "three";
import { alea, pt, type M4, type Sq, type V3 } from "../fleurs/poses";
import type { Fam, ListeO } from "./dessin";

type P2 = [number, number];
type Bloc = { os: keyof Sq; c: V3; s: V3 };
export type NomZone = "visage" | "front" | "joueG" | "joueD" | "machoire" | "cou" | "torse" | "brasG" | "brasD" | "avantG" | "avantD" | "mainG" | "mainD" | "jambeG" | "jambeD" | "tibiaG" | "tibiaD";
const TETE: Bloc = { os: "tete", c: [0, 0.4, 0], s: [0.8, 0.8, 0.8] };
const BUSTE: Bloc = { os: "torse", c: [0, 0.5, 0], s: [0.94, 1.0, 0.52] };
const BLOCS: Record<NomZone, Bloc> = {
  visage: TETE, front: TETE, joueG: TETE, joueD: TETE, machoire: TETE, cou: BUSTE, torse: BUSTE,
  brasG: { os: "brasG", c: [0, -0.14, 0], s: [0.42, 0.54, 0.44] }, brasD: { os: "brasD", c: [0, -0.14, 0], s: [0.42, 0.54, 0.44] },
  avantG: { os: "coudeG", c: [0, -0.15, 0], s: [0.4, 0.38, 0.41] }, avantD: { os: "coudeD", c: [0, -0.15, 0], s: [0.4, 0.38, 0.41] },
  mainG: { os: "coudeG", c: [0, -0.43, 0.01], s: [0.32, 0.17, 0.33] }, mainD: { os: "coudeD", c: [0, -0.43, 0.01], s: [0.32, 0.17, 0.33] },
  jambeG: { os: "jambeG", c: [0, -0.2375, 0], s: [0.42, 0.5, 0.43] }, jambeD: { os: "jambeD", c: [0, -0.2375, 0], s: [0.42, 0.5, 0.43] },
  tibiaG: { os: "genouG", c: [0, -0.14, 0], s: [0.37, 0.42, 0.37] }, tibiaD: { os: "genouD", c: [0, -0.14, 0], s: [0.37, 0.42, 0.37] },
};
/** Avant-bras NU (manche remontée) : bloc plus fin. */
const NU: V3 = [0.34, 0.42, 0.35];
const bloc = (z: NomZone, nu = false, carrure = 1): Bloc => {
  const b = BLOCS[z];
  if (nu && (z === "avantG" || z === "avantD")) return { ...b, c: [0, -0.13, 0], s: NU };
  if (carrure !== 1 && b.os === "torse") return { ...b, s: [b.s[0] * carrure, b.s[1], b.s[2] * carrure] };
  return b;
};

// ------------------------------------------------------------------ Le tour d'un bloc
/** Point de la surface, tangente horizontale et normale au paramètre u (repère du bloc). */
function face(b: Bloc, u: number): { p: (v: number) => V3; t: V3; n: V3 } {
  const hx = b.s[0] / 2, hz = b.s[2] / 2, tour = 4 * (hx + hz);
  let q = ((u % tour) + tour) % tour; // 0 = milieu de la face avant, on tourne par +x
  const P = (x: number, z: number) => (v: number): V3 => [b.c[0] + x, b.c[1] + v, b.c[2] + z];
  if (q <= hx) return { p: P(q, hz), t: [1, 0, 0], n: [0, 0, 1] };
  if (q <= hx + 2 * hz) return { p: P(hx, hz - (q - hx)), t: [0, 0, -1], n: [1, 0, 0] };
  if (q <= 3 * hx + 2 * hz) return { p: P(hx - (q - hx - 2 * hz), -hz), t: [-1, 0, 0], n: [0, 0, -1] };
  if (q <= 3 * hx + 4 * hz) return { p: P(-hx, -hz + (q - 3 * hx - 2 * hz)), t: [0, 0, 1], n: [-1, 0, 0] };
  q -= tour;
  return { p: P(q, hz), t: [1, 0, 0], n: [0, 0, 1] };
}
/** Abscisses des arêtes verticales entre u0 et u1 : on coupe le trait dessus, il tourne le coin. */
function aretes(b: Bloc, u0: number, u1: number): number[] {
  const hx = b.s[0] / 2, hz = b.s[2] / 2, tour = 4 * (hx + hz), r: number[] = [];
  const [a, c] = u0 < u1 ? [u0, u1] : [u1, u0];
  for (let k = -1; k <= 1; k++) for (const e of [hx, hx + 2 * hz, 3 * hx + 2 * hz, 3 * hx + 4 * hz]) { const x = e + k * tour; if (x > a + 1e-4 && x < c - 1e-4) r.push(x); }
  r.sort((x, y) => x - y);
  return u0 < u1 ? r : r.reverse();
}
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
type Trait = { w: number; h: number; ep: number; c: string; k: Fam; lum?: number; plus?: number };
/** Trait posé sur la surface de a à b (il tourne les coins) : bande de largeur `w`, d'épaisseur `ep`, centrée à `h` de la peau. */
function trait(L: ListeO, M: M4, b: Bloc, a: P2, z: P2, o: Trait): void {
  const pts: P2[] = [a];
  for (const u of aretes(b, a[0], z[0])) pts.push([u, a[1] + ((z[1] - a[1]) * (u - a[0])) / (z[0] - a[0])]);
  pts.push(z);
  for (let i = 1; i < pts.length; i++) {
    const [p, q] = [pts[i - 1], pts[i]], du = q[0] - p[0], dv = q[1] - p[1], l = Math.hypot(du, dv);
    if (l < 1e-4) continue;
    const f = face(b, (p[0] + q[0]) / 2), m = f.p((p[1] + q[1]) / 2);
    X.set((f.t[0] * du) / l, dv / l, (f.t[2] * du) / l);
    Z.set(...f.n);
    Y.crossVectors(Z, X);
    const mat = new THREE.Matrix4().makeBasis(X, Y, Z);
    mat.setPosition(m[0] + f.n[0] * o.h, m[1] + f.n[1] * o.h, m[2] + f.n[2] * o.h);
    mat.scale(new THREE.Vector3(l + (o.plus ?? o.w * 0.5), o.w, o.ep)).premultiply(M);
    L.b.push({ m: mat, c: o.c, k: o.k, lum: o.lum, nom: false });
  }
}

// ------------------------------------------------------------------ Tracés
type Trace = { pts: P2[]; /** part de l'avancement où ce trait court */ a: number; b: number; w: number };
const rot = (d: P2, a: number): P2 => [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a)];
/** Ligne brisée de p à q (porcelaine : segments droits, angles vifs). */
function brisee(p: P2, q: P2, n: number, amp: number, g: number): P2[] {
  const d: P2 = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d) || 1, r: P2[] = [p];
  for (let i = 1; i < n; i++) {
    const u = (i + 0.5 * (alea(g + i * 3) - 0.5)) / n, e = (i % 2 ? 1 : -1) * amp * (0.35 + 0.65 * alea(g + i * 7));
    r.push([p[0] + d[0] * u - (d[1] / l) * e, p[1] + d[1] * u + (d[0] / l) * e]);
  }
  r.push(q);
  return r;
}
/** Un trait principal et ses ramifications. */
function arbre(pts: P2[], a: number, b: number, w: number, g: number, ram = 0.6, long = 0.16): Trace[] {
  const r: Trace[] = [{ pts, a, b, w }];
  for (let i = 1; i < pts.length - 1; i++) {
    if (alea(g + i * 11) > ram) continue;
    const d: P2 = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]], l = Math.hypot(...d) || 1, s = i % 2 ? 1 : -1;
    const e = long * (0.6 + 0.7 * alea(g + i * 13)), v = rot([d[0] / l, d[1] / l], s * (0.7 + 0.5 * alea(g + i * 17)));
    const fin: P2 = [pts[i][0] + v[0] * e, pts[i][1] + v[1] * e], t = a + ((b - a) * i) / (pts.length - 1);
    r.push({ pts: brisee(pts[i], fin, 3, e * 0.16, g + i * 19), a: t, b: Math.min(1, t + 0.28), w: w * 0.62 });
  }
  return r;
}
const miroir = (T: Trace[]): Trace[] => T.map((t) => ({ ...t, pts: t.pts.map(([u, v]) => [-u, v] as P2) }));
/** LA fissure de la joue : de la tempe au menton, elle contourne l'œil et la bouche. */
const JOUE: Trace[] = [
  { pts: [[0.66, 0.2], [0.55, 0.12], [0.47, 0.14], [0.375, 0.05], [0.31, 0.015], [0.292, -0.08], [0.222, -0.118], [0.212, -0.185], [0.165, -0.232], [0.18, -0.3], [0.13, -0.355], [0.135, -0.39]], a: 0, b: 0.86, w: 1 },
  { pts: [[0.31, 0.015], [0.335, 0.1], [0.3, 0.155], [0.318, 0.215]], a: 0.36, b: 0.62, w: 0.6 },
  { pts: [[0.292, -0.08], [0.352, -0.135], [0.35, -0.205], [0.42, -0.245], [0.5, -0.23]], a: 0.46, b: 0.8, w: 0.72 },
  { pts: [[0.222, -0.118], [0.165, -0.098], [0.12, -0.118]], a: 0.55, b: 0.72, w: 0.45 },
  { pts: [[0.212, -0.185], [0.268, -0.24], [0.262, -0.315], [0.32, -0.37]], a: 0.64, b: 0.96, w: 0.6 },
  { pts: [[0.375, 0.05], [0.42, -0.03], [0.51, -0.05]], a: 0.28, b: 0.56, w: 0.5 },
];
const memo = new Map<string, Trace[]>();
function traces(z: NomZone, g: number): Trace[] {
  const cle = `${z}|${g}`;
  let r = memo.get(cle);
  if (r) return r;
  const [hx, hy] = [BLOCS[z].s[0] / 2, BLOCS[z].s[1] / 2], q = (i: number) => alea(g * 7 + i) - 0.5;
  switch (z) {
    case "joueG": r = JOUE; break;
    case "joueD": r = miroir(JOUE); break;
    case "front": r = [...arbre([[-0.06, 0.4], [-0.015, 0.3], [-0.045, 0.235], [0.012, 0.15], [-0.018, 0.075]], 0, 0.7, 0.9, g, 0), { pts: [[-0.015, 0.3], [0.07, 0.268], [0.12, 0.295], [0.215, 0.262]], a: 0.2, b: 0.75, w: 0.6 }, { pts: [[-0.045, 0.235], [-0.13, 0.268], [-0.19, 0.245]], a: 0.35, b: 0.8, w: 0.5 }]; break;
    case "machoire": r = [{ pts: [[-0.03, -0.4], [-0.1, -0.325], [-0.19, -0.3], [-0.232, -0.215], [-0.3, -0.175], [-0.302, -0.085], [-0.37, -0.03], [-0.47, -0.045], [-0.56, 0.04]], a: 0, b: 0.85, w: 0.95 }, { pts: [[-0.232, -0.215], [-0.32, -0.26], [-0.43, -0.235]], a: 0.4, b: 0.7, w: 0.6 }, { pts: [[-0.302, -0.085], [-0.262, -0.02], [-0.3, 0.06]], a: 0.55, b: 0.85, w: 0.55 }, { pts: [[-0.1, -0.325], [0.02, -0.3], [0.08, -0.335]], a: 0.15, b: 0.5, w: 0.5 }]; break;
    case "visage": r = [...JOUE, ...traces("front", g), ...traces("machoire", g)]; break;
    case "cou": r = [...arbre(brisee([0.16, hy], [-0.06, 0.08], 5, 0.06, g), 0, 0.75, 1, g, 0.8), ...arbre(brisee([-0.22, hy], [-0.34, 0.16], 4, 0.05, g + 5), 0.1, 0.8, 0.8, g + 5, 0.6), ...arbre(brisee([0.36, hy], [0.5, 0.2], 4, 0.05, g + 9), 0.15, 0.85, 0.8, g + 9, 0.6)]; break;
    case "torse": r = [...arbre(brisee([-0.36 + 0.1 * q(1), hy], [0.3 + 0.2 * q(2), -hy], 8, 0.09, g), 0, 0.8, 1.1, g, 0.95, 0.26), ...arbre(brisee([0.34, hy * 0.8], [0.05, 0.05], 5, 0.07, g + 31), 0.1, 0.75, 0.9, g + 31, 0.7, 0.2), ...arbre(brisee([-0.46, -0.1], [-0.12, -hy], 4, 0.06, g + 57), 0.3, 0.9, 0.8, g + 57, 0.6, 0.18)]; break;
    default: { // membres : deux traits qui tournent autour, reliés
      const s = z.endsWith("D") ? -1 : 1, base = [...arbre(brisee([-hx * 1.2 + 0.1 * q(1), hy], [hx * 1.7, -hy], 6, 0.05, g), 0, 0.8, 0.95, g, 0.8, 0.15), ...arbre(brisee([hx * 1.9, hy * 0.7], [hx * 0.5, -hy], 5, 0.045, g + 23), 0.12, 0.9, 0.8, g + 23, 0.6, 0.13), ...arbre(brisee([-hx * 1.9, hy * 0.5], [-hx * 0.7, -hy * 0.9], 4, 0.04, g + 41), 0.2, 0.95, 0.75, g + 41, 0.6, 0.12)];
      r = s < 0 ? miroir(base) : base;
    }
  }
  memo.set(cle, r);
  return r;
}

// ------------------------------------------------------------------ Fissures
export type OptFissure = {
  /** temps : la lumière respire */ T?: number; /** éclat de la lumière du cœur (≈ 2,4 ; 0 = éteinte) */ lum?: number; /** épaisseur (1 = 2 cm) */ ep?: number;
  /** réparation à l'or 0..1 : la soudure suit le même chemin */ soude?: number; /** épaisseur du filet d'or qui reste après la soudure 0..1 */ reste?: number;
  /** avant-bras nu */ nu?: boolean; carrure?: number; /** couleur de la lumière */ c?: string; /** vibration (porcelaine qui tremble) */ tremble?: number;
};
/** Dessine les fissures d'une zone jusqu'à `avancement` ; renvoie les pointes actives (monde), pour y accrocher éclats, étincelles et lampe. */
export function fissures(L: ListeO, sq: Sq, ech: number, zone: NomZone, avancement: number, graine = 1, o: OptFissure = {}): V3[] {
  const pointes: V3[] = [];
  if (avancement <= 0.001) return pointes;
  const b = bloc(zone, o.nu, o.carrure), M = sq[b.os] as M4, T = o.T ?? 0, so = o.soude ?? 0, re = o.reste ?? 1;
  const w0 = (0.024 * (o.ep ?? 1)) / Math.sqrt(ech), base = (o.lum ?? 2.4) * (0.88 + 0.12 * Math.sin(T * 5.2 + graine)), c = o.c ?? "#FFBE48";
  traces(zone, graine).forEach((t, q) => {
    const k = Math.min(1, (avancement - t.a) / Math.max(0.01, t.b - t.a));
    if (k <= 0) return;
    const ks = Math.min(1, Math.max(0, (so - t.a * 0.7) / Math.max(0.01, (t.b - t.a) * 0.9)));
    const n = t.pts.length - 1, cum = [0];
    for (let i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.hypot(t.pts[i][0] - t.pts[i - 1][0], t.pts[i][1] - t.pts[i - 1][1]));
    const l = cum[n], lk = l * k, ls = l * ks;
    const en = (s: number, i: number): P2 => { const u = (s - cum[i - 1]) / Math.max(1e-5, cum[i] - cum[i - 1]); return [t.pts[i - 1][0] + (t.pts[i][0] - t.pts[i - 1][0]) * u, t.pts[i - 1][1] + (t.pts[i][1] - t.pts[i - 1][1]) * u]; };
    for (let i = 1; i <= n && cum[i - 1] < lk; i++) {
      const s0 = cum[i - 1], s1 = Math.min(cum[i], lk), mi = (s0 + s1) / 2 / l;
      const w = w0 * t.w * (0.45 + 0.75 * Math.sin(Math.PI * Math.min(0.94, 0.16 + mi * 0.84))) * (1 + 0.25 * (alea(graine + q * 7 + i) - 0.5));
      const dep: P2 = o.tremble ? [o.tremble * 0.006 * Math.sin(T * 71 + i * 2 + q), o.tremble * 0.006 * Math.sin(T * 83 + i + q * 3)] : [0, 0];
      const P = (s: number): P2 => { const v = en(s, i); return [v[0] + dep[0], v[1] + dep[1]]; };
      if (s1 > ls) {
        const a = Math.max(s0, ls);
        trait(L, M, b, P(a), P(s1), { w: w * 1.25, h: 0.004, ep: 0.012, c: "#2C130B", k: "sans" });
        if (base > 0.02) trait(L, M, b, P(a), P(s1), { w: w * 0.6, h: 0.0085, ep: 0.009, c, k: "lum", lum: base * (0.75 + 0.5 * alea(q * 5 + i)) });
      }
      if (ls > s0 && re > 0.02) trait(L, M, b, P(s0), P(Math.min(s1, ls)), { w: w * 1.15 * re, h: 0.007, ep: 0.014, c: "#FFCB5A", k: "lum", lum: 0.75 + 1.6 * Math.max(0, 1 - (ls - s0) / 0.22) * (so < 1 ? 1 : 0) });
    }
    if (k < 1 || (ks > 0 && ks < 1)) {
      const s = k < 1 ? lk : ls;
      let i = 1;
      while (i < n && cum[i] < s) i++;
      const [u, v] = en(s, i), f = face(b, u), p = f.p(v);
      pointes.push(pt(M, [p[0] + f.n[0] * 0.02, p[1], p[2] + f.n[2] * 0.02]));
    }
  });
  return pointes;
}
/** Point de la surface d'une zone (monde), `h` au-dessus : pour poser une main, un éclat, une lampe. */
export function surface(sq: Sq, zone: NomZone, uv: P2, h = 0, nu = false): V3 {
  const b = bloc(zone, nu), f = face(b, uv[0]), p = f.p(uv[1]);
  return pt(sq[b.os] as M4, [p[0] + f.n[0] * h, p[1], p[2] + f.n[2] * h]);
}

// ------------------------------------------------------------------ Réparations de fortune
export type OptBande = { /** décollement au-dessus de la surface */ haut?: number; c?: string; /** ruban bien visible (beige mat sous le film) */ mat?: boolean };
/** Bande de scotch autour d'un bloc quelconque (centre `c`, taille `s`, repère `M`), de a à z en coordonnées de surface. */
export function bande(L: ListeO, M: M4, c0: V3, s0: V3, a: P2, z: P2, w: number, o: OptBande = {}): void {
  const b: Bloc = { os: "tete", c: c0, s: s0 }, h = 0.014 + (o.haut ?? 0), c = o.c ?? "#F0DDA0", d: P2 = [z[0] - a[0], z[1] - a[1]], l = Math.hypot(...d) || 1;
  if (o.mat) trait(L, M, b, a, z, { w, h, ep: 0.006, c, k: "papier", plus: 0 });
  for (let i = 0; i < 2; i++) trait(L, M, b, a, z, { w: w * (1 - 0.04 * i), h: h + i * 0.004, ep: 0.004, c, k: "verre", plus: 0 });
  // bords un peu plus denses, bouts coupés en dents de scie
  const nrm: P2 = [-d[1] / l, d[0] / l];
  for (const s of [-1, 1]) trait(L, M, b, [a[0] + nrm[0] * s * w * 0.47, a[1] + nrm[1] * s * w * 0.47], [z[0] + nrm[0] * s * w * 0.47, z[1] + nrm[1] * s * w * 0.47], { w: 0.007, h: h + 0.007, ep: 0.003, c: "#D8BE7C", k: "sans", plus: 0 });
  for (const [e, s] of [[a, -1], [z, 1]] as Array<[P2, number]>) for (let i = 0; i < 5; i++) {
    const q = (i - 2) * w * 0.2;
    trait(L, M, b, [e[0] + nrm[0] * q, e[1] + nrm[1] * q], [e[0] + nrm[0] * q + (d[0] / l) * s * 0.014, e[1] + nrm[1] * q + (d[1] / l) * s * 0.014], { w: w * 0.12, h: h + 0.006, ep: 0.003, c: "#E2CC8E", k: "sans", plus: 0 });
  }
}
/** Bande de scotch beige translucide collée sur une zone du corps ; elle tourne autour du membre. */
export function scotch(L: ListeO, sq: Sq, ech: number, zone: NomZone, a: P2, z: P2, larg = 0.1, o: OptBande & { nu?: boolean; carrure?: number } = {}): void {
  const b = bloc(zone, o.nu, o.carrure);
  bande(L, sq[b.os] as M4, b.c, b.s, a, z, larg / Math.sqrt(ech), o);
}
/** Agrafe de métal plantée en travers d'une fissure. `pose` 0..1 : elle arrive et s'enfonce. */
export function agrafe(L: ListeO, sq: Sq, ech: number, zone: NomZone, uv: P2, angle: number, pose = 1, taille = 0.13): void {
  if (pose <= 0.01) return;
  const b = bloc(zone), M = sq[b.os] as M4, l = taille / Math.sqrt(ech), d: P2 = [Math.cos(angle) * l, Math.sin(angle) * l], h = 0.016 + 0.3 * (1 - pose) ** 2;
  const A: P2 = [uv[0] - d[0] / 2, uv[1] - d[1] / 2], Z2: P2 = [uv[0] + d[0] / 2, uv[1] + d[1] / 2];
  trait(L, M, b, A, Z2, { w: 0.022, h: h + 0.006, ep: 0.02, c: "#E6ECF4", k: "metal", plus: 0.012 });
  trait(L, M, b, A, Z2, { w: 0.007, h: h + 0.0175, ep: 0.004, c: "#FFFFFF", k: "lum", lum: 0.8, plus: -0.02 });
  for (const e of [A, Z2]) trait(L, M, b, [e[0] - 0.008, e[1]], [e[0] + 0.008, e[1]], { w: 0.03, h: h * 0.5, ep: h + 0.012, c: "#AEB6C2", k: "metal", plus: 0 });
}

// ------------------------------------------------------------------ Coque en morceaux
export type OptMorceaux = { /** couleur de la porcelaine */ c: string; /** tessons par face (largeur, hauteur) */ n?: [number, number]; /** écart entre les tessons */ jeu?: number; lum?: number; g?: number; /** 0..1 : les tessons s'écartent du cœur */ ouvre?: number; coeur?: string; bas?: boolean };
/** Un bloc fait de tessons : cœur de lumière, plaques de porcelaine tout autour, un peu de travers. `M` = repère parent. */
export function morceaux(L: ListeO, M: M4, c: V3, s: V3, o: OptMorceaux): void {
  const g = o.g ?? 1, jeu = o.jeu ?? 0.016, ep = Math.min(0.03, Math.min(...s) * 0.2), ouv = (o.ouvre ?? 0) * 0.05, [nu, nv] = o.n ?? [3, 2];
  const coeur = new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion(), new THREE.Vector3(s[0] - ep, s[1] - ep, s[2] - ep)).premultiply(M);
  L.b.push({ m: coeur, c: o.coeur ?? "#FFB83C", k: "lum", lum: o.lum ?? 2, nom: false });
  const F: Array<[V3, V3, number, number, number]> = [[[1, 0, 0], [0, 0, 1], s[2], s[1], s[0] / 2], [[-1, 0, 0], [0, 0, 1], s[2], s[1], s[0] / 2], [[0, 0, 1], [1, 0, 0], s[0], s[1], s[2] / 2], [[0, 0, -1], [1, 0, 0], s[0], s[1], s[2] / 2]];
  if (o.bas !== false) F.push([[0, -1, 0], [1, 0, 0], s[0], s[2], s[1] / 2]);
  F.forEach(([n, t, la, ha, d], f) => {
    const v: V3 = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]], N1 = Math.max(1, Math.round(nu * (la / Math.max(...s)))), N2 = Math.max(1, nv);
    for (let j = 0; j < N2; j++) {
      const y0 = -ha / 2 + (ha * (j + (j ? 0.4 * (alea(g + f * 3 + j) - 0.5) : 0))) / N2, y1 = -ha / 2 + (ha * (j + 1 + (j + 1 < N2 ? 0.4 * (alea(g + f * 3 + j + 1) - 0.5) : 0))) / N2;
      const co = Array.from({ length: N1 + 1 }, (_, i) => -la / 2 + (la * (i + (i && i < N1 ? 0.55 * (alea(g + f * 7 + j * 5 + i) - 0.5) : 0))) / N1);
      for (let i = 0; i < N1; i++) {
        const x = (co[i] + co[i + 1]) / 2, y = (y0 + y1) / 2, r = 0.16 * (alea(g + f * 11 + i * 3 + j) - 0.5), e = d + ouv * (0.5 + alea(g + i + j * 3 + f));
        X.set(...t).applyAxisAngle(Z.set(...n), r);
        Y.crossVectors(Z, X);
        const m = new THREE.Matrix4().makeBasis(X, Y, Z);
        m.setPosition(c[0] + t[0] * x + v[0] * y + n[0] * (e - ep / 2), c[1] + t[1] * x + v[1] * y + n[1] * (e - ep / 2), c[2] + t[2] * x + v[2] * y + n[2] * (e - ep / 2));
        m.scale(new THREE.Vector3(Math.max(0.01, co[i + 1] - co[i] - jeu), Math.max(0.01, y1 - y0 - jeu), ep)).premultiply(M);
        L.b.push({ m, c: o.c, k: "lisse", nom: false });
      }
    }
  });
}
