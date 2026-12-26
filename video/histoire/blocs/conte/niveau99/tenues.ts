/**
 * NIVEAU 99 (version 2) — LES TENUES DE COMBAT (docs/NIVEAU-99-COMBATS.md, partie 6). PUR. Chacune se reconnaît à sa seule silhouette ; tout ce qui pend vit avec le vent et les gestes.
 *  pan(L, M, p, n, T, o)  un pan de tissu en maillons, qui pend dans le MONDE (jamais dans une jambe ni sous le sol), porté par `vent`
 *  ruban(…)               la même chose, étroit : bouts de ceinture, lanières, bandages défaits
 *  TENUES[nom]            la tenue de chacun, posée par `perso()` ; réglages dans `Habit` : `vent` (monde ; 1 ≈ 45°), `charge` 0..1 (les lignes s'allument en blanc bleuté), `sol` (hauteur du sol),
 *                         `masque` (le 40 : 1 = sur le visage, 0 = relevé), `tenue` (Nino : 0, 9, 41 ou 97), `gants` (Bako : false = ses gantelets ont éclaté)
 * Loi des couleurs : le seul rouge est l'écharpe, le seul or est la bille dorée ; le bracelet de laine jaune d'Elio est la couleur de Nino.
 */
import * as THREE from "three";
import { nuance } from "../atelier/decors";
import { bx, cy, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import type { squelette } from "../physique/mouvement";
import { BARRES, IVOIRE } from "./objets";

type Sq = ReturnType<typeof squelette>;
export type Habit = { vent?: V3; charge?: number; sol?: number; masque?: number; /** la capuche de Nino (41) : 1 = relevée, 0 = arrachée par le vent */ capuche?: number; tenue?: 0 | 9 | 41 | 97; gants?: boolean; /** le col d'Elio : 1 = droit, 0.4 = retombé */ col?: number };
export type Teinte = (c: string, h: number) => string;
type H = { vent: V3; charge: number; sol: number; e: number };
type Tenue = (L: ListeO, sq: Sq, T: number, g: Teinte, o: Habit & { n: number }) => void;

const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const dirDe = (M: M4, d: V3): THREE.Vector3 => v3(d).transformDirection(M);
const echelle = (M: M4): number => Math.hypot(M.elements[0], M.elements[1], M.elements[2]);
/** Fil de couture : du tissu clair, qui devient lumière quand le personnage charge son coup. */
const LIGNE = "#CFE4FF";
function fil(L: ListeO, p: V3, s: V3, M: M4 | null, charge: number, c: string, r?: V3): void {
  if (charge > 0.04) bx(L, p, [s[0] * (1 + 0.25 * charge), s[1] * (1 + 0.05 * charge), s[2]], LIGNE, "lum", r, M, 0.25 + 1.25 * charge, false); else bx(L, p, s, c, "tissu", r, M, undefined, false);
}

// ------------------------------------------------------------------ Le tissu
export type OptPan = {
  /** longueur, largeur en haut, largeur en bas (repère du corps) */ l: number; w: number; w1?: number; /** épaisseur */ ep?: number; /** maillons */ m?: number; c: string; k?: Fam; /** ourlet */ ourlet?: string;
  /** écart naturel vers l'extérieur */ ouvre?: number; /** 0 = tombe comme du drap, 1 = flotte comme de la fumée */ flotte?: number; /** prise au vent */ prise?: number; ph?: number;
  /** jambe à ne pas traverser */ jambe?: readonly [M4, M4]; /** bas déchiré : nombre de lambeaux */ lambeaux?: number; /** lignes de couture qui s'allument */ ligne?: string; /** petites lumières de la doublure (nombre) */ lumieres?: number; doublure?: string;
};
/** Pan accroché au point `p` du repère `M`, face extérieure vers `n` (repère `M`). Rend les points du milieu, de l'attache au bout (monde). */
export function pan(L: ListeO, M: M4, p: V3, n: V3, T: number, h: H, o: OptPan): V3[] {
  const e = h.e, m = o.m ?? 5, lm = (o.l * e) / m, ep = (o.ep ?? 0.055) * e, ph = o.ph ?? 0, fl = o.flotte ?? 0, prise = o.prise ?? 1, N = dirDe(M, n);
  const X = dirDe(M, [n[2], 0, -n[0]]); // le large du tissu
  const W = v3(h.vent).multiplyScalar(prise), fw = Math.min(1.6, W.length()), P: THREE.Vector3[] = [v3(pt(M, p))];
  const jb = o.jambe && (() => { const [a, b] = o.jambe!, A = v3(pt(a, [0, 0, 0])), B = v3(pt(b, [0, 0, 0])), C = v3(pt(b, [0, -0.36, 0])); return { A, B, C }; })();
  for (let i = 0; i < m; i++) {
    const u = (i + 1) / m, a = (0.035 + 0.13 * fw + 0.16 * fl) * (0.35 + u), w1 = 2.1 + 3.4 * fw, d = new THREE.Vector3(0, -1, 0);
    d.y += fl * 1.15 * u * u; d.addScaledVector(N, (o.ouvre ?? 0.1) * (1 - 0.5 * u) + fl * 0.75 * u + a * Math.sin(T * w1 + ph - i * 0.85));
    d.addScaledVector(X, a * 0.6 * Math.sin(T * w1 * 0.73 + ph * 1.7 - i * 0.7)); d.addScaledVector(W, 0.45 + 0.85 * u);
    d.normalize();
    let q = P[i].clone().addScaledVector(d, lm);
    if (jb) { // le tissu glisse sur la jambe, il ne passe pas dedans
      const y = q.y, [A, B] = y > jb.B.y ? [jb.A, jb.B] : [jb.B, jb.C], t = borne((A.y - y) / Math.max(0.02, A.y - B.y)), J = A.clone().lerp(B, t), r = 0.255 * e + ep / 2, ec = q.clone().sub(J), lat = Math.abs(ec.dot(X));
      if (lat < 0.42 * e) { const s = ec.dot(N); if (s < r) { q.addScaledVector(N, r - s); q = P[i].clone().add(q.sub(P[i]).normalize().multiplyScalar(lm)); } }
    }
    const sol = h.sol + ep * 0.8 + 0.012 * i * e; // arrivé par terre, il traîne
    if (q.y < sol) { const dy = Math.min(lm, Math.max(0, P[i].y - sol)), z = new THREE.Vector3(q.x - P[i].x, 0, q.z - P[i].z); if (z.length() < 0.05 * lm) z.set(N.x, 0, N.z); z.normalize().multiplyScalar(Math.sqrt(Math.max(0, lm * lm - dy * dy))); q = P[i].clone().add(z); q.y = P[i].y - dy; }
    P.push(q);
  }
  for (let i = 0; i < m; i++) {
    const A = P[i], B = P[i + 1], Y = A.clone().sub(B), l = Y.length(); if (l < 1e-4) continue; Y.normalize();
    const X1 = X.clone().addScaledVector(Y, -X.dot(Y)).normalize(), Z = X1.clone().cross(Y), w = mel(o.w, o.w1 ?? o.w, (i + 0.7) / m) * e, base = (x: number, y: number, z: number, sx: number, sy: number, sz: number): M4 => new THREE.Matrix4().makeBasis(X1.clone().multiplyScalar(sx), Y.clone().multiplyScalar(sy), Z.clone().multiplyScalar(sz)).setPosition(A.clone().add(B).multiplyScalar(0.5).addScaledVector(X1, x).addScaledVector(Y, y).addScaledVector(Z, z));
    const dernier = i === m - 1, c = i % 2 ? nuance(o.c, 0.965) : o.c;
    if (dernier && o.lambeaux) for (let j = 0; j < o.lambeaux; j++) { // déchiré : des lambeaux inégaux
      const lw = w / o.lambeaux, k = 0.45 + 0.95 * alea(ph * 7 + j * 3 + 1); L.b.push({ m: base((j + 0.5) * lw - w / 2, (l * (1 - k)) / 2, 0.012 * e * (j % 2), lw * 0.94, l * k * 1.04, ep), c: j % 2 ? nuance(o.c, 0.92) : c, k: o.k ?? "tissu", nom: false });
    } else L.b.push({ m: base(0, 0, 0, w, l * 1.1, ep), c, k: o.k ?? "tissu", nom: false });
    if (o.doublure) L.b.push({ m: base(0, 0, -ep * 0.62, w * 0.94, l * 1.08, ep * 0.5), c: o.doublure, k: "sans", nom: false });
    if (dernier && o.ourlet && !o.lambeaux) L.b.push({ m: base(0, -l * 0.44, 0, w * 1.03, l * 0.16, ep * 1.25), c: o.ourlet, k: o.k ?? "tissu", nom: false });
    if (o.ligne) for (const s of [-1, 1]) L.b.push({ m: base(s * w * 0.42, 0, ep * 0.5, 0.032 * e * (1 + 0.5 * h.charge), l * 1.08, ep * 0.3), c: h.charge > 0.04 ? LIGNE : o.ligne, k: h.charge > 0.04 ? "lum" : "tissu", lum: 0.25 + 1.25 * h.charge, nom: false });
    if (o.lumieres && i) for (let j = 0; j < o.lumieres; j++) { // les souvenirs pris, dans la doublure
      const a = alea(ph * 13 + i * 5 + j * 2.3), b = alea(ph * 5 + i * 3 + j * 7.1), t = (0.045 + 0.05 * alea(j + i * 11)) * e, q = pt(base(0, 0, 0, 1, 1, 1), [(a - 0.5) * w * 0.8, (b - 0.5) * l * 0.9, -ep * 1.1]);
      sp(L, q, [t, t, t], "#DCEBFF", "lum", undefined, null, 0.75 + 0.45 * Math.sin(T * (1.1 + a) + 6 * b));
    }
  }
  return P.map((q) => [q.x, q.y, q.z]);
}
/** Bout de ceinture, lanière, bandage défait : étroit et léger. */
export const ruban = (L: ListeO, M: M4, p: V3, n: V3, T: number, h: H, o: Partial<OptPan> & { l: number; c: string }): V3[] => pan(L, M, p, n, T, h, { w: 0.13, m: 6, ep: 0.035, prise: 1.35, ouvre: 0.25, ...o });
export const H0 = (sq: Sq, o: Habit): H => ({ vent: o.vent ?? [0, 0, 0], charge: borne(o.charge ?? 0), sol: o.sol ?? pt(sq.racine, [0, 0, 0])[1], e: echelle(sq.racine) });

// ------------------------------------------------------------------ Pièces communes
/** Bandes de tissu enroulées sur un avant-bras, un tibia… de `y0` à `y1`. */
export function bandes(L: ListeO, M: M4, y0: number, y1: number, w: number, d: number, n: number, c: string, charge = 0): void {
  const pas = (y1 - y0) / n; for (let i = 0; i < n; i++) bx(L, [0, y0 + pas * (i + 0.5), 0], [w + 0.012 * (i % 2), Math.abs(pas) * 0.96, d + 0.012 * (i % 2)], i % 2 ? c : nuance(c, 0.94), "tissu", [0.05 * (i % 2 ? 1 : -1), 0, 0.1 * (i % 2 ? 1 : -1)], M, undefined, false);
  if (charge > 0.04) for (let i = 1; i < n; i++) bx(L, [0, y0 + pas * i, 0], [w + 0.03, 0.022, d + 0.03], LIGNE, "lum", [0, 0, 0.1 * (i % 2 ? 1 : -1)], M, 0.2 + 1.3 * charge, false);
}
/** « 61 » brodé dans le dos, point par point. */
function broderie(L: ListeO, M: M4, p: V3, h: number, c: string, charge: number): void {
  const R = tr(M, p, [0, PI, 0]);
  [6, 1].forEach((n, i) => { for (const [x, y, l, k] of BARRES[n]) { const X = (x + (i ? 0.38 : -0.38)) * h; if (charge > 0.04) bx(L, [X, y * h, 0.012], [l * h * 1.04, k * h, 0.03], LIGNE, "lum", undefined, R, 0.3 + 1.2 * charge, false); else { bx(L, [X, y * h, 0], [l * h * 1.16, k * h + 0.03, 0.02], nuance(c, 0.6), "tissu", undefined, R, undefined, false); bx(L, [X, y * h, 0.012], [l * h, k * h * 0.99, 0.03], c, "laine", undefined, R, undefined, false); } } });
}
type OptManteau = { c: string; /** largeur : 1 = à sa taille */ a: number; /** longueur des pans */ l: number; k?: Fam; ligne?: string; lambeaux?: number; flotte?: number; col?: number; brode?: string; doublure?: string; lumieres?: number; prise?: number; ouvert?: number; m?: number };
/** Un long manteau ouvert sans manches : dos, devants, col haut, et sept pans qui vivent. */
function manteau(L: ListeO, sq: Sq, T: number, h: H, o: OptManteau): void {
  const M = sq.torse, B = sq.bassin, k = o.k ?? "tissu", a = o.a, c = o.c, d = nuance(c, 0.86), cl = nuance(c, 1.22), P = (p: V3, s: V3, q = c, r?: V3) => bx(L, p, s, q, k, r, M, undefined, false), ecart = o.ouvert ?? 0;
  P([0, 0.47, -0.315 * a], [1.06 * a, 1.1, 0.1]); P([0, 0.93, -0.27 * a], [1.3 * a, 0.22, 0.24], d);
  for (const s of [-1, 1]) {
    P([s * 0.505 * a, 0.42, -0.02], [0.09, 0.98, 0.62 * a]); P([s * (0.37 * a + 0.05 * ecart), 0.47, 0.3 * a], [0.27, 1.08, 0.08], c, [0, s * 0.1, 0]); P([s * (0.27 * a + 0.05 * ecart), 0.62, 0.335 * a], [0.13, 0.72, 0.06], cl, [0, 0, s * 0.13]);
    P([s * 0.62 * a, 1.02, -0.01], [0.46 * a, 0.1, 0.62 * a], c, [0, 0, -s * 0.13]); P([s * 0.84 * a, 0.93, -0.01], [0.08, 0.16, 0.6 * a], d, [0, 0, -s * 0.2]);
    if (o.ligne) { fil(L, [s * (0.225 * a + 0.05 * ecart), 0.46, 0.345 * a], [0.035, 1.0, 0.03], M, h.charge, o.ligne); fil(L, [s * 0.885 * a, 0.92, -0.01], [0.03, 0.05, 0.6 * a], M, h.charge, o.ligne, [0, 0, -s * 0.2]); fil(L, [s * 0.44 * a, 0.45, -0.37 * a], [0.035, 1.0, 0.02], M, h.charge, o.ligne); }
  }
  const col = o.col ?? 0.44; if (col) { P([0, 0.98 + col / 2, -0.47 * a], [0.98 * a, col, 0.09], c, [-0.12, 0, 0]); for (const s of [-1, 1]) { P([s * 0.52 * a, 0.96 + col / 2, -0.13], [0.09, col * 0.94, 0.7], c, [0, s * 0.1, -s * 0.12]); P([s * 0.5 * a, 0.95 + col * 0.4, 0.26], [0.09, col * 0.72, 0.16], cl, [0.25, -s * 0.5, -s * 0.12]); if (o.ligne) fil(L, [s * 0.545 * a, 0.97 + col, -0.13], [0.1, 0.03, 0.7], M, h.charge, o.ligne, [0, s * 0.1, -s * 0.12]); } if (o.ligne) fil(L, [0, 0.99 + col, -0.5 * a], [0.98 * a, 0.03, 0.1], M, h.charge, o.ligne, [-0.12, 0, 0]); }
  if (o.brode) broderie(L, M, [0, 0.52, -0.38 * a], 0.52 * a, o.brode, h.charge);
  const G = [sq.jambeG, sq.genouG] as const, D = [sq.jambeD, sq.genouD] as const, com = { c, k, flotte: o.flotte, ourlet: o.lambeaux ? undefined : d, lambeaux: o.lambeaux, doublure: o.doublure ?? nuance(c, 0.6), lumieres: o.lumieres, prise: o.prise, m: o.m ?? 5 };
  pan(L, B, [0, 0.04, -0.33 * a], [0, 0, -1], T, h, { ...com, l: o.l * 0.94, w: 0.46 * a, w1: 0.5 * a, ph: 1.1 });
  for (const s of [-1, 1]) {
    const J = s > 0 ? G : D, f = s > 0 ? 0 : 2.4;
    pan(L, B, [s * 0.36 * a, 0.04, -0.3 * a], [s * 0.34, 0, -0.94], T, h, { ...com, l: o.l, w: 0.44 * a, w1: 0.6 * a, ph: 2.3 + f, jambe: J, ligne: o.ligne });
    pan(L, B, [s * 0.53 * a, 0.04, 0.0], [s, 0, -0.1], T, h, { ...com, l: o.l * 0.97, w: 0.6 * a, w1: 0.72 * a, ph: 3.9 + f, jambe: J, ouvre: 0.16 });
    pan(L, B, [s * (0.41 * a + 0.05 * ecart), 0.04, 0.29 * a], [s * 0.42, 0, 0.9], T, h, { ...com, l: o.l * 0.93, w: 0.28 * a, w1: 0.34 * a, ph: 5.2 + f, jambe: J, ouvre: 0.16, ligne: o.ligne });
  }
}
export function bottes(L: ListeO, sq: Sq, c: string, h: number, revers: string, sangles: number): void {
  for (const [g, p] of [[sq.genouG, sq.piedG], [sq.genouD, sq.piedD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.36 + h / 2, 0.005], [0.47, h, 0.49], c, "cuir", undefined, g, undefined, false); bx(L, [0, -0.36 + h, 0.005], [0.52, 0.09, 0.54], revers, "cuir", [0.04, 0, 0], g, undefined, false);
    for (let i = 0; i < sangles; i++) { bx(L, [0, -0.28 + i * 0.12, 0.005], [0.49, 0.045, 0.51], revers, "cuir", [0, 0, 0.05 * (i % 2 ? 1 : -1)], g, undefined, false); bx(L, [0.2, -0.28 + i * 0.12, 0.255], [0.07, 0.07, 0.03], "#C3CCD8", "metal", undefined, g, undefined, false); }
    bx(L, [0, -0.02, 0.02], [0.48, 0.17, 0.6], c, "cuir", undefined, p, undefined, false); bx(L, [0, -0.04, 0.32], [0.46, 0.13, 0.18], nuance(c, 1.15), "cuir", [0.1, 0, 0], p, undefined, false);
  }
}
/** Ceinture large ; `bouts` = longueur des deux bouts qui volent (hanche gauche, vers l'arrière). */
export function ceinture(L: ListeO, sq: Sq, T: number, h: H, c: string, a: number, haut: number, bouts: number, boucle = "#C3CCD8"): void {
  const M = sq.torse; bx(L, [0, 0.07, 0], [1.13 * a, haut, 0.74 * a], c, "tissu", undefined, M, undefined, false); bx(L, [0, 0.07 + haut * 0.36, 0], [1.145 * a, 0.03, 0.755 * a], nuance(c, 0.8), "tissu", undefined, M, undefined, false); bx(L, [0, 0.07 - haut * 0.36, 0], [1.145 * a, 0.03, 0.755 * a], nuance(c, 0.8), "tissu", undefined, M, undefined, false);
  bx(L, [0.02, 0.07, 0.385 * a], [0.24, haut * 0.86, 0.05], boucle, "metal", undefined, M, undefined, false); bx(L, [0.02, 0.07, 0.412 * a], [0.13, haut * 0.4, 0.03], "#566076", "metal", undefined, M, undefined, false);
  if (bouts) { bx(L, [0.5 * a, 0.06, -0.26 * a], [0.24, 0.24, 0.24], c, "tissu", [0.3, 0.5, 0.2], M, undefined, false); for (const [i, l] of [[0, 1], [1, 0.82]]) ruban(L, M, [0.5 * a - 0.1 * i, 0.02, -0.4 * a], [0.45 - 0.5 * i, 0, -0.9], T, h, { l: bouts * l, c, w: 0.17, w1: 0.23, m: 7, ph: 1 + i * 2, flotte: 0.34, ourlet: nuance(c, 0.78) }); }
}
/** Mitaines : le bout des doigts dépasse. */
const mitaines = (L: ListeO, sq: Sq, c: string): void => { for (const [k, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[M4, number]>) { bx(L, [0, -0.415, 0.01], [0.345, 0.13, 0.355], c, "cuir", undefined, k, undefined, false); bx(L, [-s * 0.13, -0.39, 0.19], [0.13, 0.09, 0.14], c, "cuir", [0.3, 0, 0], k, undefined, false); bx(L, [0, -0.345, 0], [0.4, 0.05, 0.41], nuance(c, 1.35), "cuir", undefined, k, undefined, false); } };
const epis = (L: ListeO, sq: Sq, c: string): void => { for (let i = 0; i < 11; i++) { const x = -0.34 + 0.17 * (i % 5), r = Math.floor(i / 5), z = 0.22 - 0.27 * r; bx(L, [x + 0.05 * r, 1.13 + 0.05 * alea(i), z - 0.08], [0.19 - 0.02 * r, 0.62 + 0.2 * alea(i * 5 + 2) - 0.1 * Math.abs(x), 0.17], i % 3 ? c : nuance(c, 1.25), "mat", [-0.5 - 0.28 * r, 0.3, -x * 1.35], sq.tete, undefined, false); } };
/** Bloc de pierre fendu ; les fentes s'allument avec la charge. */
function pierre(L: ListeO, M: M4, p: V3, s: V3, r: V3, c: string, charge: number, g: number): void {
  const R = tr(M, p, r); bx(L, [0, 0, 0], s, c, "pierre", undefined, R, undefined, false);
  for (let i = 0; i < 3; i++) { const x = (alea(g + i) - 0.5) * s[0] * 0.7, a = 0.5 * (alea(g + i * 3) - 0.5); for (const [q, d] of [[[x, 0, s[2] / 2 + 0.004], [0.03, s[1] * 0.9, 0.016]], [[x, s[1] / 2 + 0.004, 0], [0.03, 0.016, s[2] * 0.9]]] as Array<[V3, V3]>) { if (charge > 0.04) bx(L, q, d, LIGNE, "lum", [0, d[1] < 0.02 ? a : 0, d[1] < 0.02 ? 0 : a], R, 0.4 + 1.3 * charge, false); else bx(L, q, d, nuance(c, 0.45), "mat", [0, d[1] < 0.02 ? a : 0, d[1] < 0.02 ? 0 : a], R, undefined, false); } }
}
const NUIT = "#1E2F6C", BANDE = "#EEF0EA", FIL = "#B9CBEE";

// ------------------------------------------------------------------ Elio, et le manteau qu'il laisse
const elio: Tenue = (L, sq, T, g, o) => {
  const h = H0(sq, o), c = g(NUIT, 0.6), b = g(BANDE, 0.6);
  manteau(L, sq, T, h, { c, a: 1.04, l: 1.12, ligne: g(FIL, 0.6), brode: "#EAF0FA", m: 6, prise: 1, col: 0.44 * (o.col ?? 1) });
  ceinture(L, sq, T, h, "#DCE5F4", 0.99, 0.23, 1.25); bottes(L, sq, g("#2A3350", 0.1), 0.33, g("#55648C", 0.1), 2);
  for (const k of [sq.coudeG, sq.coudeD]) bandes(L, k, 0.05, -0.33, 0.375, 0.385, 5, b, h.charge);
  ruban(L, sq.coudeD, [-0.18, -0.12, -0.1], [-0.7, 0, -0.7], T, h, { l: 0.5, w: 0.09, c: b, ph: 4, flotte: 0.3 }); mitaines(L, sq, g("#25304E", 0.5)); epis(L, sq, g("#4A2C1A", 1));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; sp(L, [0.225 * Math.sin(a), -0.315 + 0.022 * (i % 2 ? 1 : -1), 0.225 * Math.cos(a)], [0.13, 0.085, 0.13], i % 2 ? "#FFE617" : "#F6D400", "laine", undefined, sq.coudeG); } // tressé par Nino
  ruban(L, sq.coudeG, [0.2, -0.32, 0.14], [0.8, 0, 0.6], T, h, { l: 0.2, w: 0.045, c: "#FFE617", m: 3, k: "laine" });
};
/** Nino : le manteau de son frère, qui change avec lui. */
const nino: Tenue = (L, sq, T, g, o) => {
  const q = o.tenue ?? (o.n < 2 ? 0 : o.n < 30 ? 9 : o.n < 90 ? 41 : 97), h = H0(sq, o); if (!q) return;
  const c = g(NUIT, 0.6), b = g(BANDE, 0.6), fi = g(FIL, 0.6), jaune = g("#FFE617", 0.6);
  if (q === 9) { // beaucoup trop grand : il traîne par terre, les manches jaunes sont tenues par des bandes
    manteau(L, sq, T, h, { c, a: 1.24, l: 1.42, ligne: fi, brode: "#EAF0FA", col: 0.5, m: 7, prise: 0.9, ouvert: 0.4 }); ceinture(L, sq, T, h, "#DCE5F4", 1.12, 0.2, 1.3);
    for (const k of [sq.coudeG, sq.coudeD]) bandes(L, k, -0.02, -0.36, 0.44, 0.45, 4, b, h.charge); ruban(L, sq.coudeG, [0.2, -0.2, -0.1], [0.7, 0, -0.7], T, h, { l: 0.5, w: 0.09, c: b, ph: 2, flotte: 0.3 });
    bx(L, [0, 1.02, -0.36], [0.76, 0.34, 0.34], nuance(jaune, 0.94), "tissu", [0.35, 0, 0], sq.torse, undefined, false); // sa capuche passe par-dessus le col
  } else if (q === 41) { // presque à sa taille, bas déchiré, capuche relevée
    manteau(L, sq, T, h, { c, a: 1.1, l: 1.08, ligne: fi, brode: g("#EAF0FA", 0.5), col: 0.3, lambeaux: 3, m: 6 }); ceinture(L, sq, T, h, g("#DCE5F4", 0.4), 1.04, 0.2, 1.2);
    for (const k of [sq.coudeG, sq.coudeD]) bandes(L, k, 0.03, -0.35, 0.43, 0.44, 5, b, h.charge); mitaines(L, sq, g("#25304E", 0.5)); bottes(L, sq, g("#39435A", 0.1), 0.24, g("#55648C", 0.1), 1);
    if ((o.capuche ?? 1) < 0.5) { // le vent du coup l'a jetée en arrière : elle pend dans le dos, et ses cheveux se couchent
      bx(L, [0, 1.02, -0.36], [0.76, 0.34, 0.34], nuance(jaune, 0.94), "tissu", [0.35, 0, 0], sq.torse, undefined, false); bx(L, [0, 0.78, -0.42], [0.6, 0.36, 0.16], nuance(jaune, 0.86), "tissu", [0.12, 0, 0], sq.torse, undefined, false);
      const poil = g("#4A2C1A", 1); for (let i = 0; i < 15; i++) { const x = -0.36 + 0.18 * (i % 5), r = Math.floor(i / 5); pan(L, sq.tete, [x, 0.92 + 0.03 * (r === 1 ? 1 : 0), 0.34 - 0.32 * r], [0.2 * x, 1, 0.3 - 0.3 * r], T, h, { l: 0.36 + 0.14 * alea(i * 5), w: 0.2, w1: 0.09, ep: 0.09, m: 3, c: i % 3 ? poil : nuance(poil, 1.25), k: "mat", ph: i * 0.9, ouvre: 1.5 - 0.25 * r, prise: 1.7 }); }
      return;
    }
    const H1 = sq.tete, j = nuance(jaune, 0.96), C = (p: V3, s: V3, r?: V3, k = j) => bx(L, p, s, k, "tissu", r, H1, undefined, false); // la capuche
    C([0, 0.98, -0.06], [1.02, 0.12, 1.0]); C([0, 0.45, -0.53], [1.02, 1.1, 0.12]); C([0, 1.02, -0.32], [0.8, 0.2, 0.5], [-0.25, 0, 0], nuance(jaune, 0.88)); for (const s of [-1, 1]) { C([s * 0.51, 0.45, -0.1], [0.1, 1.06, 0.92]); C([s * 0.49, 0.42, 0.4], [0.13, 1.0, 0.1], undefined, nuance(jaune, 1.1)); } C([0, 0.97, 0.45], [1.06, 0.15, 0.1], [0.12, 0, 0], nuance(jaune, 1.1)); C([0, -0.02, 0.36], [0.92, 0.14, 0.16], undefined, nuance(jaune, 0.88));
  } else { // gris, et il flotte tout seul : on dirait le 99
    const G = g("#5C6A8E", 0.6); manteau(L, sq, T, h, { c: G, a: 1.08, l: 1.34, col: 0.46, lambeaux: 4, flotte: 0.42, m: 7, ligne: h.charge > 0.04 ? fi : undefined, brode: g("#8E98AE", 0.5), lumieres: 1, doublure: "#3A4152", ouvert: 0.8 }); ceinture(L, sq, T, h, g("#B8C2D2", 0.4), 1.02, 0.18, 1.35);
    for (const k of [sq.coudeG, sq.coudeD]) bandes(L, k, 0.03, -0.35, 0.43, 0.44, 5, b, h.charge); mitaines(L, sq, "#7E858F"); bottes(L, sq, g("#39435A", 0.1), 0.3, g("#6A748C", 0.1), 2);
  }
};

// ------------------------------------------------------------------ Le 99
const n99: Tenue = (L, sq, T, g, o) => {
  const h = H0(sq, o), k = borne(o.n / 99), c = g("#3E8468", 0.5), d = nuance(c, 0.86), M = sq.torse, B = sq.bassin, am = 1 + 0.3 * (1 - k), P = (p: V3, s: V3, q = c, r?: V3) => bx(L, p, s, q, "laine", r, M, undefined, false), fl = 0.2 + 0.5 * k;
  P([0, 0.46, -0.33], [1.14, 1.14, 0.13]); P([0, 1.02, -0.5], [1.12, 0.3, 0.2], d); for (const s of [-1, 1]) { P([s * 0.41, 0.46, 0.3], [0.3, 1.12, 0.1], c, [0, s * 0.12, 0]); P([s * 0.29, 0.6, 0.345], [0.16, 0.82, 0.07], nuance(c, 1.14), [0, 0, s * 0.16]); P([s * 0.53, 0.4, 0], [0.1, 1.0, 0.66]); P([s * 0.54, 1.24, -0.14], [0.1, 0.52, 0.72], c, [0, s * 0.12, -s * 0.2]); P([s * 0.56, 1.2, 0.24], [0.1, 0.4, 0.16], nuance(c, 1.14), [0.3, -s * 0.5, -s * 0.2]); }
  P([0, 1.27, -0.52], [1.08, 0.6, 0.11], c, [-0.18, 0, 0]);
  for (const s of [-1, 1]) { // épaules de pierre fendue
    const q = (v: string) => g(v, 0.7); pierre(L, M, [s * 0.8, 1.06, -0.02], [0.66, 0.3, 0.78], [0, 0, -s * 0.2], q("#A6ACB8"), h.charge, 3 + s); pierre(L, M, [s * 0.74, 1.26, -0.1], [0.4, 0.2, 0.46], [0.1, s * 0.3, -s * 0.32], q("#B8BEC8"), h.charge, 9 + s); pierre(L, M, [s * 1.06, 0.86, 0], [0.2, 0.3, 0.6], [0, 0, -s * 0.34], q("#969DAA"), h.charge, 15 + s);
    const b = s > 0 ? sq.brasG : sq.brasD, a = s > 0 ? sq.coudeG : sq.coudeD; bx(L, [0, -0.2, 0], [0.47, 0.46, 0.49], c, "laine", undefined, b, undefined, false); bx(L, [0, -0.1, 0], [0.47 * am, 0.4 * am, 0.48 * am], c, "laine", undefined, a, undefined, false); bx(L, [0, -0.3, 0], [0.54 * am, 0.1, 0.55 * am], d, "laine", undefined, a, undefined, false);
    for (let i = 0; i < 2; i++) ruban(L, a, [s * (0.22 - 0.3 * i), -0.26, -0.24], [s * 0.3, 0, -1], T, h, { l: 0.62 - 0.16 * i, w: 0.2, w1: 0.08, c: d, k: "laine", ph: 7 + s + i, flotte: fl, m: 4, lambeaux: 2 });
    bx(L, [0, -0.44, 0.01], [0.36, 0.2, 0.37], "#8C939E", "cuir", undefined, a, undefined, false); bx(L, [-s * 0.13, -0.4, 0.2], [0.14, 0.15, 0.15], "#8C939E", "cuir", [0.3, 0, 0], a, undefined, false); // gants gris
  }
  const G = [sq.jambeG, sq.genouG] as const, D = [sq.jambeD, sq.genouD] as const, long = 1.24 + 0.4 * k, com = { c, k: "laine" as Fam, flotte: fl, lambeaux: 4, doublure: "#232A3C", m: 7, ep: 0.07 }, lu = Math.round(4 * k);
  for (const [x, a, ph] of [[-0.18, -0.12, 0.4], [0.18, 0.12, 1.7]]) pan(L, B, [x * 1.1, 0.08, -0.36], [a, 0, -1], T, h, { ...com, l: long * 1.06, w: 0.5, w1: 0.78, ph, lumieres: lu });
  for (const s of [-1, 1]) {
    const J = s > 0 ? G : D, f = s > 0 ? 0 : 3.1; pan(L, B, [s * 0.46, 0.08, -0.3], [s * 0.6, 0, -0.8], T, h, { ...com, l: long, w: 0.5, w1: 0.86, ph: 2.9 + f, lumieres: lu, ouvre: 0.2 });
    pan(L, B, [s * 0.58, 0.08, -0.06], [s * 0.9, 0, -0.42], T, h, { ...com, l: long * 0.95, w: 0.52, w1: 0.8, ph: 4.4 + f, jambe: J, lumieres: lu, ouvre: 0.34 });
    pan(L, B, [s * 0.44, 0.08, 0.3], [s * 0.72, 0, 0.7], T, h, { ...com, l: long * 0.84, w: 0.28, w1: 0.34, ph: 5.8 + f, jambe: J, ouvre: 0.24, lambeaux: 3 });
  }
  if (k > 0.5) for (let i = 0; i < 14; i++) { // le bas se défait en fumée
    const u = (T * 0.32 + alea(i)) % 1, a = -PI / 2 + (alea(i * 3) - 0.5) * 3.6, r = 0.75 + 0.7 * u, q = pt(B, [Math.cos(a) * r, -1.02 + 0.55 * u, Math.sin(a) * r * 0.9 - 0.1]), t = 0.12 * h.e * (1 - u) * (0.5 + alea(i * 7)); if (q[1] > h.sol + 0.05) bx(L, [q[0] + h.vent[0] * u * 0.8, q[1] + h.vent[1] * u * 0.8, q[2] + h.vent[2] * u * 0.8], [t, t, t], c, "sans", [u * 3 + i, i, 0], null, undefined, false);
  }
};

// ------------------------------------------------------------------ Les trois gardiens
const MOTIF = [["#8FD6C2", "#FFFFFF"], ["#B9A8EA", "#FFFFFF"], ["#9CCBF2", "#3E6AA8"], ["#A9DC9A", "#FFFFFF"]];
/** Pansement d'enfant : pastel, à pois ou à étoile. */
function pansement(L: ListeO, M: M4, p: V3, r: V3, t: number, i: number): void {
  const [a, b] = MOTIF[i % 4], R = tr(M, p, r); bx(L, [0, 0, 0], [t, t * 0.38, 0.03], a, "tissu", undefined, R, undefined, false); bx(L, [0, 0, 0.012], [t * 0.34, t * 0.34, 0.03], nuance(a, 1.16), "tissu", undefined, R, undefined, false);
  if (i % 2) for (const s of [0, PI / 4]) bx(L, [0, 0, 0.03], [t * 0.17, t * 0.17, 0.012], b, "sans", [0, 0, s], R, undefined, false); else for (const s of [-1, 1]) for (const q of [-1, 1]) cy(L, [s * t * 0.34, q * t * 0.09, 0.018], [t * 0.08, 0.012, t * 0.08], b, "sans", [PI / 2, 0, 0], R, undefined, false);
}
const bako: Tenue = (L, sq, T, g, o) => {
  const h = H0(sq, o), M = sq.torse, w = 1.32, pi = "#9AA1AC", pc = "#B2B8C1", H1 = sq.tete, bosse = g("#B9805A", 0.9), b = "#EDE6D6";
  for (const [a, t] of [[[0.24, 0.95, 0.2], 0.24], [[-0.26, 0.96, 0.02], 0.3], [[0.04, 0.98, -0.2], 0.22]] as Array<[V3, number]>) sp(L, a, [t, t * 0.8, t], bosse, "peau", undefined, H1);
  pierre(L, M, [0.98, 1.1, 0], [0.92, 0.42, 0.98], [0, 0, -0.16], pi, h.charge, 21); pierre(L, M, [0.86, 1.42, -0.06], [0.6, 0.32, 0.68], [0.05, 0.3, -0.26], pc, h.charge, 27); pierre(L, M, [1.36, 0.82, 0.02], [0.3, 0.52, 0.8], [0, 0, -0.2], pi, h.charge, 33); pierre(L, M, [0.62, 1.62, -0.16], [0.26, 0.26, 0.3], [0.2, 0.5, 0.1], pi, h.charge, 39); // l'épaule taillée dans la tour
  bx(L, [0.02, 0.62, 0.02], [0.2, 1.2, 0.76 * 1.0], "#4E3B2C", "cuir", [0, 0, -0.72], M, undefined, false); bx(L, [-0.3, 0.42, 0.39], [0.22, 0.2, 0.05], "#B4BCC6", "metal", [0, 0, -0.72], M, undefined, false); // la sangle qui la tient
  for (const [k, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[M4, number]>) if (o.gants !== false) { // gantelets : deux blocs de la tour
    pierre(L, k, [0, -0.1, 0], [0.66, 0.42, 0.66], [0, 0, 0], pi, h.charge, 45 + s); pierre(L, k, [0, -0.5, 0.04], [0.74, 0.42, 0.74], [0, 0.04 * s, 0], pc, h.charge, 51 + s); for (let i = 0; i < 4; i++) bx(L, [-0.27 + 0.18 * i, -0.7, 0.12], [0.165, 0.16, 0.5], i % 2 ? pi : pc, "pierre", undefined, k, undefined, false); bx(L, [-s * 0.42, -0.42, 0.22], [0.2, 0.34, 0.26], pi, "pierre", [0.4, 0, -s * 0.2], k, undefined, false); bx(L, [0, -0.29, 0], [0.7, 0.07, 0.7], "#4E3B2C", "cuir", undefined, k, undefined, false);
  } else bandes(L, k, 0.0, -0.3, 0.4, 0.41, 4, b);
  bx(L, [0, 0.12, 0], [1.36, 0.42, 0.84], "#55402F", "cuir", undefined, M, undefined, false); for (const y of [0.3, -0.06]) bx(L, [0, y, 0], [1.38, 0.05, 0.86], "#7D6148", "cuir", undefined, M, undefined, false); // la ceinture de lutteur
  cy(L, [0, 0.12, 0.44], [0.62, 0.09, 0.56], "#AEB7C2", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0.12, 0.485], [0.46, 0.05, 0.4], "#7E8896", "metal", [PI / 2, 0, 0], M, undefined, false); bx(L, [0, 0.12, 0.52], [0.1, 0.28, 0.04], "#D3DAE2", "metal", undefined, M, undefined, false); bx(L, [0, 0.12, 0.52], [0.26, 0.1, 0.04], "#D3DAE2", "metal", undefined, M, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.5, 0.12, 0.43], [0.2, 0.26, 0.05], "#AEB7C2", "metal", undefined, M, undefined, false);
  for (const s of [-1, 1]) ruban(L, M, [s * 0.52, -0.06, -0.42], [s * 0.4, 0, -0.9], T, h, { l: 0.85, w: 0.24, w1: 0.3, c: "#6B513B", k: "cuir", ph: 2 + s, m: 5, prise: 0.8 });
  bandes(L, sq.jambeD, -0.12, -0.42, 0.47, 0.48, 3, b); bandes(L, sq.genouG, 0.03, -0.24, 0.45, 0.46, 3, b); bandes(L, sq.brasD, -0.04, -0.36, 0.46, 0.48, 3, b); ruban(L, sq.brasD, [-0.24, -0.3, -0.1], [-0.9, 0, -0.4], T, h, { l: 0.5, w: 0.11, c: b, ph: 6 }); bottes(L, sq, "#4A3A2C", 0.2, "#7D6148", 1);
  pansement(L, H1, [-0.27, 0.7, 0.42], [0, 0, 0.5], 0.24, 0); pansement(L, H1, [0.27, 0.2, 0.42], [0, 0, -0.35], 0.22, 1); pansement(L, M, [0.3, 0.76, 0.36], [0, 0, 0.5], 0.3, 2); pansement(L, sq.brasG, [0.03, -0.24, 0.235], [0, 0, 0.6], 0.26, 3); pansement(L, sq.jambeG, [0, -0.3, 0.23], [0, 0, -0.4], 0.28, 0); pansement(L, sq.brasD, [-0.24, -0.06, 0], [0, -PI / 2, 0.4], 0.24, 1);
};
const g40: Tenue = (L, sq, T, g, o) => {
  const h = H0(sq, o), c = g("#6B482E", 0.5), d = nuance(c, 0.8), M = sq.torse, B = sq.bassin, P = (p: V3, s: V3, q = c, r?: V3) => bx(L, p, s, q, "cuir", r, M, undefined, false), li = g("#D8CDB8", 0.4);
  P([0, 0.5, -0.3], [1.02, 1.04, 0.1]); for (const s of [-1, 1]) { P([s * 0.33, 0.5, 0.28], [0.34, 1.04, 0.08], c, [0, s * 0.1, 0]); P([s * 0.6, 1.0, 0], [0.42, 0.12, 0.6], d, [0, 0, -s * 0.12]); P([s * 0.47, 1.12, -0.12], [0.08, 0.34, 0.6], d, [0, 0, -s * 0.2]); for (let i = 0; i < 3; i++) P([0, 0.22 + 0.26 * i, 0.335], [0.86, 0.07, 0.03], d, [0, 0, 0.28 * s]); }
  P([0, 1.14, -0.42], [0.9, 0.36, 0.08], d, [-0.14, 0, 0]); P([0, 0.06, 0], [1.08, 0.18, 0.7], "#3A2A20"); bx(L, [0, 0.06, 0.36], [0.2, 0.14, 0.05], "#C6CDD6", "metal", undefined, M, undefined, false);
  // le manteau fendu : de longues lanières qui tracent des lignes derrière lui
  for (let i = 0; i < 13; i++) { const a = PI / 2 + ((i + 0.5) / 13 - 0.5) * 5.2 + PI, x = Math.cos(a), z = Math.sin(a), s = x > 0; pan(L, B, [x * 0.53, 0.06, z * 0.33], [x, 0, z], T, h, { l: 1.05 + 0.75 * alea(i * 3 + 1) * (z < 0.3 ? 1 : 0.1), w: 0.18, w1: 0.13, ep: 0.045, m: 8, c: i % 2 ? c : d, k: "cuir", ph: i * 1.3, flotte: 0.16, prise: 1.5, ouvre: 0.18, jambe: s ? [sq.jambeG, sq.genouG] : [sq.jambeD, sq.genouD], ourlet: li }); }
  for (const [k, s] of [[sq.brasG, 1], [sq.brasD, -1]] as Array<[M4, number]>) for (let i = 0; i < 3; i++) ruban(L, k, [s * 0.1 * (i - 1), 0.02 - 0.1 * i, -0.23], [s * 0.2, 0, -1], T, h, { l: 1.0 - 0.15 * i, w: 0.1, w1: 0.07, c: i % 2 ? c : d, k: "cuir", ph: 20 + i + s, m: 7, prise: 1.6, flotte: 0.2 });
  for (const k of [sq.coudeG, sq.coudeD]) { bandes(L, k, 0.02, -0.34, 0.43, 0.44, 4, d); bx(L, [0, -0.43, 0.01], [0.345, 0.19, 0.355], "#33261E", "cuir", undefined, k, undefined, false); } bottes(L, sq, "#33261E", 0.34, d, 3);
  // le masque lisse : sur le visage (1), ou relevé sur le front (0)
  const m = borne(o.masque ?? 1), H1 = sq.tete, R = tr(tr(H1, [0, 0.8, 0.3]), [mel(-1.42, 0, m), 0, 0], undefined), bl = "#F5F6F4"; bx(L, [0, 0.56, 0], [0.86, 0.08, 0.86], "#2A211C", "cuir", undefined, H1, undefined, false);
  const F = tr(R, [0, mel(0.02, 0, m), mel(-0.02, 0, m)]); bx(L, [0, -0.39, 0.14], [0.94, 1.02, 0.2], bl, "lisse", undefined, F, undefined, false); bx(L, [0, -0.39, 0.03], [0.98, 1.06, 0.05], "#B9C0CB", "lisse", undefined, F, undefined, false); if (h.charge > 0.04) for (const s of [-1, 1]) fil(L, [s * 0.2, -0.34, 0.245], [0.16, 0.022, 0.02], F, h.charge, bl);
};
const g60: Tenue = (L, sq, T, g, o) => {
  const h = H0(sq, o), c = g("#0F6274", 0.5), d = nuance(c, 0.8), cl = nuance(c, 1.22), iv = "#EFE9DA", M = sq.torse, P = (p: V3, s: V3, q = c, r?: V3, k: Fam = "laine") => bx(L, p, s, q, k, r, M, undefined, false);
  P([0, 0.5, 0], [1.02, 1.06, 0.62]); P([0.04, 0.5, 0.325], [0.5, 1.04, 0.04], cl); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cy(L, [0.04 + s * 0.18, 0.9 - 0.22 * i, 0.352], [0.085, 0.03, 0.085], iv, "lisse", [PI / 2, 0, 0], M, undefined, false); // deux rangs de boutons
  P([0, 1.17, -0.44], [1.0, 0.42, 0.1], c, [-0.08, 0, 0]); for (const s of [-1, 1]) { P([s * 0.5, 1.15, -0.08], [0.1, 0.38, 0.78], c, [0, 0, -s * 0.06]); P([s * 0.505, 1.33, -0.08], [0.11, 0.035, 0.79], iv, [0, 0, -s * 0.06]); P([s * 0.34, 1.06, 0.33], [0.32, 0.2, 0.08], cl, [0.1, -s * 0.3, s * 0.12]); } P([0, 1.38, -0.455], [1.01, 0.035, 0.11], iv, [-0.08, 0, 0]);
  const G = [sq.jambeG, sq.genouG] as const, D = [sq.jambeD, sq.genouD] as const, com = { c, k: "laine" as Fam, ourlet: iv, m: 5, prise: 0.7, ep: 0.075, doublure: d }; // un manteau lourd, droit, jusqu'aux chevilles
  pan(L, sq.bassin, [0, 0.04, -0.34], [0, 0, -1], T, h, { ...com, l: 1.0, w: 0.5, w1: 0.56, ph: 1 }); for (const s of [-1, 1]) { const J = s > 0 ? G : D, f = s > 0 ? 0 : 2; pan(L, sq.bassin, [s * 0.38, 0.04, -0.3], [s * 0.4, 0, -0.9], T, h, { ...com, l: 1.0, w: 0.46, w1: 0.6, ph: 2 + f, jambe: J }); pan(L, sq.bassin, [s * 0.53, 0.04, 0], [s, 0, 0], T, h, { ...com, l: 1.0, w: 0.62, w1: 0.72, ph: 3 + f, jambe: J }); pan(L, sq.bassin, [s * 0.32, 0.04, 0.33], [s * 0.2, 0, 1], T, h, { ...com, l: 0.98, w: 0.44, w1: 0.5, ph: 4 + f, jambe: J }); }
  P([0, 0.07, 0], [1.08, 0.17, 0.7], "#26343C", undefined, "cuir"); bx(L, [0.04, 0.07, 0.36], [0.2, 0.15, 0.05], "#D3DAE2", "metal", undefined, M, undefined, false);
  // la cape courte, sur une épaule
  bx(L, [0.62, 1.02, 0], [0.66, 0.13, 0.86], cl, "laine", [0, 0, -0.16], M, undefined, false); for (const [x, z, a, b, w, ph] of [[0.6, -0.42, 0.35, -0.94, 0.62, 0], [0.92, 0.0, 1, 0, 0.84, 1.4], [0.62, 0.42, 0.35, 0.94, 0.62, 2.8]]) pan(L, M, [x, 0.99, z], [a, 0, b], T, h, { l: 0.74, w, w1: w * 1.18, c: cl, k: "laine", ourlet: iv, doublure: "#D3E6E8", ph, m: 4, ouvre: 0.24, ep: 0.06, prise: 1.1 });
  cy(L, [0.36, 1.0, 0.36], [0.15, 0.05, 0.15], "#D3DAE2", "metal", [PI / 2, 0, 0], M, undefined, false);
  for (const [k, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[M4, number]>) { bx(L, [0, -0.43, 0.01], [0.35, 0.2, 0.36], "#FBFBF8", "tissu", undefined, k, undefined, false); bx(L, [-s * 0.13, -0.4, 0.19], [0.13, 0.15, 0.15], "#FBFBF8", "tissu", [0.3, 0, 0], k, undefined, false); bx(L, [0, -0.29, 0], [0.45, 0.11, 0.46], "#FBFBF8", "tissu", undefined, k, undefined, false); bx(L, [0, -0.2, 0], [0.43, 0.04, 0.44], iv, "laine", undefined, k, undefined, false); }
  for (const s of [-1, 1]) { const R = tr(sq.tete, [0, 0.98, -0.3 + 0.03 * s], [0.12, 0, s * 1.02]); cy(L, [0, 0, 0], [0.038, 0.74, 0.038], "#C9D2DC", "metal", undefined, R, undefined, false); fil(L, [0, 0.27, 0], [0.05, 0.12, 0.05], R, h.charge, "#C9D2DC"); } // deux aiguilles croisées DANS le chignon, sans boule (demande de Gabriel : pas d'antennes)
  // le téléphone : le cordon fait le tour du cou et descend jusqu'à la ceinture
  const C = "#26343C", A = pt(M, [-0.3, 1.02, 0.36]), Q = pt(M, [-0.46, 0.1, 0.44]), mi = pt(M, [-0.47, 0.56, 0.47]); tube(L, pt(M, [0.3, 1.06, 0.34]), pt(M, [0, 0.93, 0.4]), 0.04 * h.e, C, "lisse"); tube(L, pt(M, [0, 0.93, 0.4]), A, 0.04 * h.e, C, "lisse"); tube(L, A, mi, 0.04 * h.e, C, "lisse"); tube(L, mi, Q, 0.04 * h.e, C, "lisse");
  const b = 0.05 * Math.sin(T * 1.7), t = tr(null, Q, [0, Math.atan2(sq.racine.elements[8], sq.racine.elements[10]), 0], h.e), S = tr(t, [0, 0, 0], [borne(-h.vent[2] * 0.3, -0.5, 0.5) + b, 0, b + borne(h.vent[0] * 0.3, -0.5, 0.5)]);
  tube(L, Q, pt(S, [0, -0.16, 0.06]), 0.04 * h.e, C, "lisse"); bx(L, [0, -0.3, 0.08], [0.34, 0.2, 0.19], iv, "lisse", undefined, S, undefined, false); bx(L, [0, -0.18, 0.08], [0.25, 0.09, 0.14], iv, "lisse", undefined, S, undefined, false); cy(L, [0, -0.29, 0.18], [0.15, 0.02, 0.15], C, "lisse", [PI / 2, 0, 0], S, undefined, false); for (let i = 0; i < 8; i++) cy(L, [0.052 * Math.cos(i * 0.72), -0.29 + 0.052 * Math.sin(i * 0.72), 0.192], [0.024, 0.01, 0.024], iv, "lisse", [PI / 2, 0, 0], S, undefined, false); bx(L, [0, -0.11, 0.08], [0.38, 0.065, 0.09], iv, "lisse", undefined, S, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.16, -0.14, 0.08], [0.08, 0.08, 0.12], iv, "lisse", undefined, S, undefined, false);
};
export const TENUES = { elio, nino, n99, bako, g40, g60 } as const satisfies Record<string, Tenue>;
void IVOIRE;
