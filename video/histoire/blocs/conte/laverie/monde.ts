/**
 * « La treize » (laverie) — le lieu et les objets. Une seule scène continue : la laverie (x −4,4…4,4 ; z −7,4…6,6), la vitrine en z = 6,75, puis la rue
 * sous la pluie (z > 7). La TREIZE est au fond, seule, en (0, −6,45), face vers +z ; les machines 1 à 6 longent le mur de gauche, 7 à 12 celui de droite.
 * Fonctions pures ; les objets mobiles reçoivent leur état de histoire.ts.
 */
import * as THREE from "three";
import { PI, alea, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cable, cy, fondre, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { affiche, cadre, carton, lampadaire, maison, mur, nuance, pileLivres, plante, porte as battant, repere, sol, table } from "../atelier/decors";
import { texPanneau } from "../atelier/toile";
import { BLEU, OR, RATIO_ENS, RATIO_ZOE, ROUGE, tex13, texBouton, texBuee, texHaloDe, texLaverie, texMamie, texNoye, texNum, texPendule, texRoute, texRouille, texTourb, texZoe } from "./toile";

// ------------------------------------------------------------------ Repères
export const X = 4.4, FOND = -7.4, AVANT = 6.6, PLAFOND = 4.6;
/** La treize : centre au sol, largeur, hauteur, profondeur ; hublot : hauteur et demi-ouverture. */
export const T13 = { z: -6.45, W: 2.1, H: 2.3, D: 1.6, y: 1.18, r: 0.66 };
/** Plan de la façade de la treize, et centre du hublot. */
export const FACE = T13.z + T13.D / 2;
export const HUB: V3 = [0, T13.y, FACE];
export const BOUTON: V3 = [0.68, 2.05, FACE + 0.14];
export const BANC = { x: -0.6, z: 1.0, l: 2.6, p: 0.8, h: 0.46 };
/** Position (z) des machines ordinaires de chaque rangée. */
export const RANG = [-4.375, -3.125, -1.875, -0.625, 0.625, 1.875];
export const PATERE: V3 = [X, 2.62, 3.1];
export const PHOTO: V3 = [0, 3.55, FOND + 0.03];
export const TROPHEE: V3 = [2.75, 2.75, FOND + 0.05];
const CREME = "#E9DBBB", CHROME = "#C4CAD0", ACIER = "#8E969E";

// ------------------------------------------------------------------ La treize
export type EtatTreize = {
  /** secousse : décalage et roulis */ dx: number; saut: number; roulis: number; tangage: number;
  /** ouverture du hublot (rad) */ porte: number; vitre: boolean; /** angle du tambour */ tour: number;
  /** lumière dorée 0..1,4 */ lux: number; plein: "eau" | "vide" | "pull" | "chemise"; /** éclat rouge au fond 0..1 */ rouge: number; /** bouton enfoncé */ appui?: number; /** première image : le « 13 » peint en plus grand */ gros13?: boolean;
};
export const baseTreize = (e: EtatTreize): M4 => tr(null, [e.dx, e.saut, T13.z], [e.tangage, 0, e.roulis]);
/** Charnière du hublot (repère de la machine). */
const CH: V3 = [-0.74, T13.y, 0.88];
export const porteM = (e: EtatTreize): M4 => tr(baseTreize(e), CH, [0, -e.porte, 0]);
/** Poignée du hublot (monde). */
export const poignee = (e: EtatTreize): V3 => pt(porteM(e), [1.4, 0, 0.1]);
export function treize(L: ListeO, e: EtatTreize): void {
  const M = baseTreize(e), z = T13.D / 2;
  const B = (p: V3, s: V3, c = CREME, nom: string | false = "treize", r?: V3) => bx(L, p, s, c, "tole", r, M, undefined, nom);
  for (const x of [-0.8, 0.8]) for (const q of [-0.6, 0.6]) cy(L, [x, 0.06, q], [0.24, 0.12, 0.24], "#33302C", "metal", undefined, M, undefined, false);
  B([-1.0, 1.2, 0], [0.1, 2.16, 1.6]); B([1.0, 1.2, 0], [0.1, 2.16, 1.6]);
  B([0, 1.2, -0.76], [2.1, 2.16, 0.08], nuance(CREME, 0.8));
  B([0, 2.26, 0], [2.14, 0.12, 1.66], nuance(CREME, 1.04)); B([0, 0.16, 0], [2.04, 0.12, 1.56], nuance(CREME, 0.8));
  B([0, 0.31, z - 0.05], [1.92, 0.42, 0.1]); B([0, 2.03, z - 0.05], [1.92, 0.4, 0.1]);
  for (const s of [-1, 1]) B([s * 0.805, 1.18, z - 0.05], [0.29, 1.34, 0.1]);
  // collerette ronde : émail puis chrome
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 2 * PI, R = tr(M, [0, T13.y, z], [0, 0, a]);
    bx(L, [0.82, 0, 0.015], [0.28, 0.21, 0.08], nuance(CREME, 0.93), "tole", undefined, R, undefined, false);
    bx(L, [0.7, 0, 0.04], [0.1, 0.19, 0.1], CHROME, "metal", undefined, R, undefined, false);
  }
  // bandeau : 13 peint, bouton rond usé, voyant
  if (e.gros13) B([-0.66, 2.06, z + 0.045], [0.74, 0.5, 0.05], nuance(CREME, 1.08), false);
  else B([-0.7, 2.05, z + 0.02], [0.6, 0.34, 0.03], nuance(CREME, 1.06), false);
  B([0.7, 2.05, z + 0.02], [0.6, 0.36, 0.03], nuance(CREME, 0.86), false);
  pq(L, e.gros13 ? [-0.66, 2.06, z + 0.08] : [-0.7, 2.05, z + 0.04], e.gros13 ? [0.72, 0.54] : [0.52, 0.39], tex13(), { M, alpha: true, rug: 0.5 });
  const q = e.appui ?? 0;
  cy(L, [0.68, 2.05, z + 0.05], [0.44, 0.06, 0.44], "#A8843E", "metal", [PI / 2, 0, 0], M, undefined, false);
  cy(L, [0.68, 2.05, z + 0.1 - 0.03 * q], [0.36, 0.1, 0.36], "#E8D9B4", "lisse", [PI / 2, 0, 0], M, undefined, false);
  pq(L, [0.68, 2.05, z + 0.153 - 0.03 * q], [0.35, 0.35], texBouton(), { M, alpha: true, rug: 0.34 });
  sp(L, [0.44, 2.17, z + 0.05], [0.07, 0.07, 0.05], e.lux > 0.1 ? "#FFB83A" : "#4A3A28", e.lux > 0.1 ? "lum" : "lisse", undefined, M, 1.6 * e.lux);
  // rouille
  pq(L, [-0.6, 0.62, z + 0.012], [0.72, 1.0], texRouille(3), { M, alpha: true, rug: 0.8 }); pq(L, [0.72, 1.5, z + 0.012], [0.46, 0.7], texRouille(40), { M, alpha: true, rug: 0.8 });
  for (const s of [-1, 1]) pq(L, [s * 1.056, 1.55, 0.1], [1.3, 1.3], texRouille(60 + s * 9), { M, r: [0, (s * PI) / 2, 0], alpha: true, rug: 0.8 });
  // tuyau et câble à l'arrière
  tube(L, pt(M, [-0.7, 2.0, -0.8]), [-0.7, 2.9, FOND + 0.08], 0.09, "#B87A4A", "metal"); cable(L, pt(M, [0.7, 1.6, -0.8]), [1.7, 0.5, FOND + 0.05], 0.35, 0.05, "#2A2830");
  // tambour
  const TA = tr(M, [0, T13.y, 0], [0, 0, e.tour]);
  const dore = e.plein === "chemise" ? e.lux : 0;
  for (let i = 0; i < 20; i++) bx(L, [0, 0.66, 0.02], [0.225, 0.04, 1.36], i % 2 ? "#6E767E" : "#7C848C", "metal", undefined, tr(TA, [0, 0, 0], [0, 0, (i / 20) * 2 * PI]), undefined, false);
  for (let i = 0; i < 3; i++) bx(L, [0, 0.57, 0], [0.09, 0.17, 1.2], "#9AA2AA", "metal", undefined, tr(TA, [0, 0, 0], [0, 0, (i / 3) * 2 * PI]), undefined, false);
  cy(L, [0, T13.y, -0.66], [1.34, 0.04, 1.34], dore > 0.1 ? "#FFC25A" : "#262A30", dore > 0.1 ? "lum" : "metal", [PI / 2, 0, 0], M, 0.55 * dore, false);
  const face = (zz: number, d: number, tex: THREE.Texture, o: object, a = e.tour) => pq(L, [0, 0, 0], [d, d], tex, { M: tr(M, [0, T13.y, zz], [0, 0, a]), ...o });
  if (e.plein === "eau") {
    face(z - 0.5, 1.3, texTourb(0), { alpha: true, brut: 0.4 + 0.25 * e.lux });
    const linge: Array<[Habit, string, number]> = [["tshirt", "#D8483A", 0.62], ["chaussette", "#3E8FD0", 0.95], ["serviette", "#4FA878", 0.52], ["chaussette", "#8A5AC0", 0.9]];
    linge.forEach(([k, c, q], i) => { const a = e.tour + i * (PI / 2) + 0.25 * Math.sin(e.tour * 0.7 + i), r = 0.34 + 0.05 * Math.sin(e.tour * 1.3 + i * 2); habit(L, tr(M, [Math.cos(a) * r, T13.y + Math.sin(a) * r, z - 0.3 + 0.03 * i], [0.25 * Math.sin(e.tour + i), 0.2, a - PI / 2]), k, c, q * 0.72); });
    for (let i = 0; i < 26; i++) { const a = e.tour * (1.1 + 0.05 * (i % 3)) + i * 2.4, r = 0.16 + 0.42 * Math.sqrt(alea(i)), q = 0.07 + 0.11 * alea(i * 3); sp(L, [Math.cos(a) * r, T13.y + Math.sin(a) * r, z - 0.14 + 0.05 * alea(i * 7)], [q, q, q * 0.6], i % 4 ? "#FFF3DA" : "#FFD98A", e.lux > 1.3 && i % 2 ? "lum" : "mat", undefined, M, 0.72); }
  } else if (e.plein === "chemise") {
    // une chemise à carreaux monte, retombe, remonte
    const a = -e.tour * 1.0 + 1.2, r = 0.27, C = tr(M, [Math.cos(a) * r, T13.y + Math.sin(a) * r, z - 0.42], [0.2, 0.25, a + 0.6]);
    chemise(L, C, 0.78);
    face(z - 0.2, 1.28, texTourb(1), { alpha: true, brut: 1.0, opac: 0.75 }, e.tour * 0.8);
  } else if (e.plein === "pull") {
    for (let i = 0; i < 7; i++) bx(L, [-0.32 + 0.11 * i, T13.y - 0.42 + 0.1 * alea(i * 3), -0.1 + 0.36 * (alea(i * 5) - 0.5)], [0.4, 0.26, 0.42], i % 2 ? "#C01E28" : "#DA2A32", "laine", [0.5 * (alea(i) - 0.5), i, 0.6 * (alea(i * 7) - 0.5)], M, undefined, false);
    if (e.rouge > 0.02) { pq(L, [0, T13.y - 0.24, 0.18], [1.5, 1.2], texHaloDe(ROUGE), { M, alpha: true, additif: true, brut: 0.8, opac: Math.round(0.75 * e.rouge * 20) / 20 }); }
  }
  // hublot : cadre chromé, vitre bombée, poignée
  const P = porteM(e);
  for (let i = 0; i < 24; i++) bx(L, [0.62, 0, 0.0], [0.17, 0.18, 0.13], i % 2 ? CHROME : nuance(CHROME, 0.94), "metal", undefined, tr(P, [0.74, 0, 0], [0, 0, (i / 24) * 2 * PI]), undefined, "~hublot");
  bx(L, [0.02, 0, 0], [0.16, 0.42, 0.14], nuance(CHROME, 0.8), "metal", undefined, P, undefined, false);
  bx(L, [1.4, 0, 0.09], [0.13, 0.44, 0.09], "#9A2C22", "lisse", undefined, P, undefined, false);
  if (e.vitre) { cy(L, [0.74, 0, 0.0], [1.12, 0.05, 1.12], "#FFF0D0", "verre", [PI / 2, 0, 0], P, undefined, false); bx(L, [0.52, 0.26, 0.05], [0.34, 0.07, 0.01], "#FFFFFF", "verre", [0, 0, 0.7], P, undefined, false); }
  else for (let i = 0; i < 9; i++) { const a = i * 0.72 + 0.3; bx(L, [0.74 + Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0], [0.12 + 0.1 * alea(i), 0.1, 0.02], "#DFF2F8", "verre", [0, 0, a + 0.7], P, undefined, false); }
  // halo doré autour du hublot
  if (e.lux > 0.03) pq(L, [0, T13.y, z + 0.07], [3.0, 3.0], texHaloDe(OR), { M, alpha: true, additif: true, brut: 0.6, opac: Math.round(Math.min(1, 0.2 * e.lux) * 40) / 40 });
}

// ------------------------------------------------------------------ Chaîne, cadenas, clé
const UP = new THREE.Vector3(0, 1, 0);
/** Chaîne à maillons le long d'une ligne brisée (points du monde). */
export function chaine(L: ListeO, P: V3[], c = "#8C949C", pas = 0.155): void {
  let reste = 0, n = 0;
  for (let i = 1; i < P.length; i++) {
    const a = new THREE.Vector3(...P[i - 1]), b = new THREE.Vector3(...P[i]), l = a.distanceTo(b);
    if (l < 1e-4) continue;
    const d = b.clone().sub(a).divideScalar(l), q = new THREE.Quaternion().setFromUnitVectors(UP, d);
    let s = reste;
    for (; s < l; s += pas, n++) {
      const o = a.clone().addScaledVector(d, s);
      const R = new THREE.Matrix4().compose(o, q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, n % 2 ? 0.6 : 0.6 + PI / 2)), new THREE.Vector3(1, 1, 1));
      const k = n % 5 === 2 ? "#9A7452" : c;
      for (const x of [-0.05, 0.05]) bx(L, [x, 0, 0], [0.037, 0.2, 0.037], k, "metal", undefined, R, undefined, false);
      for (const y of [-0.09, 0.09]) bx(L, [0, y, 0], [0.13, 0.037, 0.037], k, "metal", undefined, R, undefined, false);
    }
    reste = s - l;
  }
}
/** Courbe qui pend de `a` à `b` (flèche `f`), en `n` segments. */
export function pend(a: V3, b: V3, f: number, n = 6): V3[] {
  return Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - f * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u] as V3; });
}
/** Cadenas : `ouvert` 0..1 (l'anse saute et pivote), `cle` = angle de la clé dans la serrure (absente si undefined). */
export function cadenas(L: ListeO, M: M4, ouvert = 0, cleA?: number): void {
  bx(L, [0, 0, 0], [0.34, 0.3, 0.15], "#D8A33A", "metal", undefined, M, undefined, false);
  bx(L, [0, 0, 0], [0.36, 0.07, 0.17], "#B4842A", "metal", undefined, M, undefined, false);
  cy(L, [0, -0.01, 0.08], [0.12, 0.02, 0.12], "#8A6420", "metal", [PI / 2, 0, 0], M, undefined, false);
  bx(L, [0, -0.02, 0.092], [0.025, 0.07, 0.01], "#1A1410", "mat", undefined, M, undefined, false);
  const A = tr(M, [-0.1, 0.13 + 0.1 * ouvert, 0], [0, 1.0 * ouvert, 0]);
  for (const [x, y0] of [[0, 0], [0.2, 0.08 * ouvert]]) cy(L, [x, 0.11 + y0 / 2, 0], [0.055, 0.24 - y0, 0.055], CHROME, "metal", undefined, A, undefined, false);
  for (let i = 0; i < 5; i++) { const a = (i + 0.5) * (PI / 5); bx(L, [0.1 + Math.cos(a) * 0.1, 0.22 + Math.sin(a) * 0.08, 0], [0.055, 0.075, 0.055], CHROME, "metal", [0, 0, a], A, undefined, false); }
  if (cleA !== undefined) cle(L, tr(M, [0, -0.02, 0.09], [PI / 2, 0, 0]), cleA);
}
/** Clé dorée : panneton à l'origine, tige le long de +y, anneau au bout, ruban rouge. */
export function cle(L: ListeO, M: M4, a = 0, e = 1): void {
  const K = tr(M, [0, 0, 0], [0, a, 0], e);
  cy(L, [0, 0.14, 0], [0.04, 0.3, 0.04], "#F2C24A", "metal", undefined, K, undefined, false);
  for (const y of [0.03, 0.08]) bx(L, [0.045, y, 0], [0.07, 0.03, 0.03], "#F2C24A", "metal", undefined, K, undefined, false);
  for (let i = 0; i < 10; i++) { const t = (i / 10) * 2 * PI; bx(L, [Math.cos(t) * 0.085, 0.37 + Math.sin(t) * 0.085, 0], [0.04, 0.06, 0.045], "#F2C24A", "metal", [0, 0, t], K, undefined, false); }
  bx(L, [0.02, 0.5, 0], [0.05, 0.14, 0.02], "#D8262E", "tissu", [0, 0, 0.3], K, undefined, false);
}
/** Croix de chaînes sur la façade de la treize (repère de la machine), `lache` = mou de la chaîne. */
export function croix(e: EtatTreize, lache = 0.05): [V3[], V3[], M4] {
  const M = baseTreize(e), z = T13.D / 2 + 0.14, w = (p: V3) => pt(M, p);
  const c: V3 = [0.06, 1.2 - lache, z + 0.12];
  const A = [w([-1.12, 1.86, -0.75]), w([-1.12, 1.8, z - 0.02]), w([-0.98, 1.76, z]), ...pend(w([-0.98, 1.76, z]), w(c), lache * 0.8, 4).slice(1), ...pend(w(c), w([0.98, 0.6, z]), lache, 4).slice(1), w([1.12, 0.58, z - 0.02]), w([1.12, 0.58, -0.75])];
  const B = [w([1.12, 1.86, -0.75]), w([1.12, 1.8, z - 0.02]), w([0.98, 1.76, z]), ...pend(w([0.98, 1.76, z]), w(c), lache * 0.8, 4).slice(1), ...pend(w(c), w([-0.98, 0.6, z]), lache, 4).slice(1), w([-1.12, 0.58, z - 0.02]), w([-1.12, 0.58, -0.75])];
  return [A, B, tr(M, [c[0], c[1] - 0.2, z + 0.16])];
}
/** Tas de chaîne au sol autour de `p`. */
export function tas(p: V3, tours = 2.6): V3[] {
  return Array.from({ length: 34 }, (_, i) => { const u = i / 33, a = u * tours * 2 * PI, r = 0.52 - 0.36 * u; return [p[0] + Math.cos(a) * r * 1.2, 0.05 + 0.13 * u + 0.03 * Math.sin(i * 2.1), p[2] + Math.sin(a) * r * 0.8] as V3; });
}

// ------------------------------------------------------------------ Vêtements et petits objets
/** Chemise à carreaux vert et crème, à plat dans le repère `M`. */
export function chemise(L: ListeO, M: M4, e = 1): void {
  const c = "#5E8A5C", K = tr(M, [0, 0, 0], undefined, e);
  bx(L, [0, 0, 0], [0.62, 0.74, 0.14], c, "tissu", undefined, K, undefined, false);
  for (const x of [-0.2, 0, 0.2]) bx(L, [x, 0, 0], [0.05, 0.75, 0.155], "#E8E2C8", "tissu", undefined, K, undefined, false);
  for (const y of [-0.24, 0, 0.24]) bx(L, [0, y, 0], [0.63, 0.05, 0.16], "#E8E2C8", "tissu", undefined, K, undefined, false);
  for (const s of [-1, 1]) { bx(L, [s * 0.42, 0.12, 0.02], [0.22, 0.56, 0.13], nuance(c, 0.92), "tissu", [0, 0, s * 0.6], K, undefined, false); bx(L, [s * 0.12, 0.38, 0.03], [0.2, 0.1, 0.12], "#F2EDDC", "tissu", [0, 0, s * -0.4], K, undefined, false); }
}
export type Habit = "tshirt" | "chaussette" | "serviette" | "calecon" | "pantalon";
export function habit(L: ListeO, M: M4, k: Habit, c: string, e = 1): void {
  const K = tr(M, [0, 0, 0], undefined, e);
  const B = (p: V3, s: V3, q = c, r?: V3) => bx(L, p, s, q, "tissu", r, K, undefined, false);
  if (k === "tshirt") { B([0, 0, 0], [0.6, 0.72, 0.07]); for (const s of [-1, 1]) B([s * 0.38, 0.22, 0.01], [0.28, 0.26, 0.07], nuance(c, 0.92), [0, 0, s * -0.35]); B([0, 0.32, 0.01], [0.26, 0.08, 0.075], nuance(c, 0.7)); }
  else if (k === "chaussette") { B([0, 0.08, 0], [0.17, 0.4, 0.09]); B([0.09, -0.13, 0], [0.32, 0.17, 0.09]); B([0, 0.24, 0], [0.18, 0.07, 0.1], "#FFFFFF"); B([0, 0.13, 0], [0.18, 0.05, 0.1], "#FFFFFF"); }
  else if (k === "serviette") { B([0, 0.2, 0], [0.7, 0.5, 0.05]); B([0, -0.24, 0.05], [0.7, 0.44, 0.05], nuance(c, 0.94), [-0.25, 0, 0]); B([0, -0.38, 0.09], [0.71, 0.07, 0.055], "#FFFFFF", [-0.25, 0, 0]); }
  else if (k === "calecon") { B([0, 0.06, 0], [0.6, 0.34, 0.08]); for (const s of [-1, 1]) B([s * 0.17, -0.18, 0], [0.27, 0.24, 0.08]); B([0, 0.23, 0], [0.61, 0.07, 0.09], "#FFFFFF"); for (let i = 0; i < 6; i++) sp(L, [-0.22 + 0.09 * i, 0.03 + 0.12 * (i % 2 ? -1 : 0.6), 0.045], [0.08, 0.08, 0.02], "#FFFFFF", "tissu", undefined, K); }
  else { B([0, 0.36, 0], [0.5, 0.26, 0.09]); for (const s of [-1, 1]) B([s * 0.14, -0.12, 0], [0.22, 0.8, 0.08], nuance(c, 0.95), [0, 0, s * 0.06]); }
}
/** Panier de linge (centre du fond en M). */
export function panier(L: ListeO, M: M4, nom: string | false = "~panier"): void {
  const c = "#3E8FC0";
  bx(L, [0, 0.03, 0], [0.94, 0.06, 0.6], nuance(c, 0.8), "lisse", undefined, M, undefined, nom);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) { bx(L, [0, 0.1 + 0.15 * i, s * 0.31], [0.98 + 0.03 * i, 0.09, 0.05], c, "lisse", undefined, M, undefined, false); bx(L, [s * 0.48, 0.1 + 0.15 * i, 0], [0.05, 0.09, 0.62], c, "lisse", undefined, M, undefined, false); }
    for (const x of [-0.36, -0.12, 0.12, 0.36]) bx(L, [x, 0.24, s * 0.3], [0.05, 0.42, 0.045], nuance(c, 0.9), "lisse", undefined, M, undefined, false);
  }
  const C = ["#E8E2D4", "#D8604A", "#F0C050", "#7AA6D8", "#9A6AA8"];
  for (let i = 0; i < 9; i++) bx(L, [-0.3 + 0.15 * (i % 5), 0.36 + 0.1 * alea(i * 3) + (i > 4 ? 0.1 : 0), 0.24 * (alea(i * 5) - 0.5)], [0.36, 0.17, 0.4], C[i % 5], "tissu", [0.6 * (alea(i) - 0.5), i, 0.6 * (alea(i * 7) - 0.5)], M, undefined, false);
  bx(L, [0.42, 0.3, 0.34], [0.14, 0.42, 0.05], "#F0C050", "tissu", [0, 0, 0.15], M, undefined, false);
}
export function tabouret(L: ListeO, p: V3, h: number, c = "#9A5E34", nom = "tabouret"): void {
  cy(L, [p[0], p[1] + h - 0.045, p[2]], [0.82, 0.09, 0.82], c, "bois", undefined, null, undefined, nom);
  for (let i = 0; i < 4; i++) { const a = i * (PI / 2) + 0.785; tube(L, [p[0] + Math.sin(a) * 0.24, p[1] + h - 0.08, p[2] + Math.cos(a) * 0.24], [p[0] + Math.sin(a) * 0.36, p[1], p[2] + Math.cos(a) * 0.36], 0.075, nuance(c, 0.8), "bois"); }
}
/** Le pull rouge, immense, tenu par les épaules : `M` = milieu de l'encolure, il pend vers −y, prénom vers +z. `k` 0..1 : déplié ; `T` : balancement. */
export function pull(L: ListeO, M: M4, k: number, T: number, e = 1): void {
  const R = "#D0212B", D = "#A8161F", h = 0.3 + 0.92 * k, K = tr(M, [0, 0, 0], undefined, e), v = 0.05 * Math.sin(T * 5);
  const n = 5;
  for (let i = 0; i < n; i++) bx(L, [0.012 * Math.sin(i * 2.2 + T * 3), -(h * (i + 0.5)) / n, v * (i / n) + 0.012 * Math.sin(i * 1.7 + T * 4)], [1.16 + 0.03 * i, h / n + 0.03, 0.15], i % 2 ? R : nuance(R, 0.97), "laine", [0.06 * Math.sin(T * 4 + i), 0, 0], K, undefined, false);
  bx(L, [0, -h - 0.02, v], [1.28, 0.12, 0.18], D, "laine", undefined, K, undefined, false);
  bx(L, [0, 0.03, 0], [0.5, 0.13, 0.2], D, "laine", undefined, K, undefined, false);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [s * (0.66 + 0.045 * i), -0.14 - (h * 0.86 * (i + 0.3)) / 4, v * (i / 4)], [0.3 - 0.01 * i, (h * 0.9) / 4 + 0.04, 0.15], i === 3 ? D : nuance(R, 0.93), "laine", [0.1 * Math.sin(T * 4 + i + s), 0, s * 0.13], K, undefined, false);
  if (k > 0.35) pq(L, [0, -h * 0.4, 0.094 + v * 0.35], [1.02, 1.02 * RATIO_ZOE * Math.min(1, 0.4 + 0.6 * k)], texZoe(), { M: K, alpha: true, rug: 0.9 });
}

// ------------------------------------------------------------------ Décor fixe
function machine(L: ListeO, M: M4, n: number): void {
  const B = (p: V3, s: V3, c: string, k: "lisse" | "metal" | "mat" = "lisse", nom: string | false = false) => bx(L, p, s, c, k, undefined, M, undefined, nom);
  B([0, 0.94, 0], [1.19, 1.68, 1.18], "#EEF1EE", "lisse", "machine");
  B([0, 0.05, 0.02], [1.12, 0.1, 1.1], "#3A424A", "mat");
  B([0, 1.79, -0.04], [1.21, 0.06, 1.16], "#D4DAD8", "metal");
  B([0, 1.58, 0.6], [1.12, 0.26, 0.04], "#C8D4D4", "metal");
  B([0.3, 1.58, 0.625], [0.34, 0.14, 0.02], "#1E2E38"); // écran éteint
  for (const x of [0.02, -0.08]) sp(L, [x - 0.02, 1.58, 0.63], [0.06, 0.06, 0.03], x > 0 ? "#3AB878" : "#E0A030", "lisse", undefined, M);
  pq(L, [-0.4, 1.58, 0.626], [0.24, 0.24], texNum(n), { M, alpha: true, rug: 0.4 });
  cy(L, [0, 0.86, 0.6], [0.98, 0.09, 0.98], CHROME, "metal", [PI / 2, 0, 0], M, undefined, false);
  cy(L, [0, 0.86, 0.63], [0.78, 0.07, 0.78], "#1C2833", "lisse", [PI / 2, 0, 0], M, undefined, false);
  B([0.42, 0.86, 0.67], [0.09, 0.28, 0.07], "#5A646C", "metal");
  B([-0.3, 0.22, 0.6], [0.36, 0.14, 0.02], "#C2CCCC", "metal");
}
/** Repère d'une machine ordinaire (n = 1..12), face vers l'allée. */
export const reperMachine = (n: number): M4 => (n <= 6 ? repere([-X + 0.65, 0, RANG[6 - n]], PI / 2) : repere([X - 0.65, 0, RANG[n - 7]], -PI / 2));
function salle(L: ListeO, noye: boolean): void {
  if (!noye) sol(L, 0, -0.4, 9.4, 14.6, "#5E6E70", "carrelage", 0);
  if (!noye) for (let i = 0; i < 10; i++) for (let k = 0; k < 16; k++) bx(L, [-X + 0.44 + i * 0.88, -0.008, FOND + 0.4375 + k * 0.875], [0.872, 0.026, 0.867], (i + k) % 2 ? "#ECE6D6" : "#2F6068", "lisse", undefined, null, undefined, false);
  const m = { c: "#C4DCCF", soubassement: { h: 1.25, c: "#4E9A94", k: "carrelage" as const }, plinthe: "#28464C" };
  mur(L, [-X - 0.15, AVANT + 0.15], [-X - 0.15, FOND - 0.15], PLAFOND, m);
  mur(L, [-X - 0.3, FOND - 0.15], [X + 0.3, FOND - 0.15], PLAFOND, { ...m, c: "#D6E2D2", soubassement: { h: 2.5, c: "#5EA49C", k: "carrelage" } });
  mur(L, [X + 0.15, FOND - 0.15], [X + 0.15, AVANT + 0.15], PLAFOND, { ...m, ouv: [{ d: 11.25, l: 2.2, h: 3.3 }], cadre: "#E8E0CE" });
  mur(L, [-X - 0.3, AVANT + 0.15], [X + 0.3, AVANT + 0.15], PLAFOND, { ...m, ouv: [{ d: 1.0, l: 1.6, h: 3.3 }, { d: 3.2, l: 5.4, h: 2.6, y: 0.9 }], cadre: "#24585A" });
  bx(L, [0, PLAFOND + 0.06, -0.4], [9.2, 0.12, 14.6], "#DCE4DC", "sans", undefined, null, undefined, "plafond");
  for (const z of [-5.4, -1.8, 1.8, 5.2]) bx(L, [0, PLAFOND - 0.08, z], [8.8, 0.16, 0.2], "#C4D0C8", "sans", undefined, null, undefined, false);
  // porte vitrée de la rue, vitrine embuée
  battant(L, [-3.7, 0, AVANT + 0.15], 0, 0, { l: 1.6, vitre: true, c: "#2E6E6A" });
  bx(L, [1.2, 2.2, AVANT + 0.15], [5.3, 2.5, 0.03], "#CFE6EE", "verre", undefined, null, undefined, "vitre");
  for (const x of [-0.6, 3.0]) bx(L, [x, 2.2, AVANT + 0.15], [0.09, 2.6, 0.14], "#24585A", "bois", undefined, null, undefined, false);
  pq(L, [1.2, 2.2, AVANT + 0.1], [5.3, 2.5], texBuee(), { alpha: true, brut: 0.55, r: [0, PI, 0] });
  // les douze
  for (let n = 1; n <= 12; n++) machine(L, reperMachine(n), n);
  // tuyaux, câbles, étagère, bidons
  for (const s of [-1, 1]) {
    tube(L, [s * (X - 0.12), 2.12, -5.0], [s * (X - 0.12), 2.12, 2.5], 0.1, "#B87A4A", "metal"); tube(L, [s * (X - 0.12), 2.3, -5.0], [s * (X - 0.12), 2.3, 2.5], 0.07, "#8A9AA4", "metal");
    for (const z of RANG) { tube(L, [s * (X - 0.12), 2.12, z], [s * (X - 0.14), 1.7, z], 0.07, "#B87A4A", "metal"); sp(L, [s * (X - 0.12), 2.12, z], [0.15, 0.15, 0.15], "#A86A3A", "metal"); }
    cable(L, [s * (X - 0.05), 3.9, 4.4], [s * (X - 0.05), 3.9, -5.4], 0.35, 0.035, "#2C3438", 12);
  }
  bx(L, [X - 0.24, 2.78, -2.6], [0.46, 0.07, 3.2], "#A87444", "bois", undefined, null, undefined, false);
  for (let i = 0; i < 9; i++) { const c = ["#E87A3A", "#3A8AC8", "#F2D048", "#58A868", "#D85A7A"][i % 5]; bx(L, [X - 0.26, 3.02, -4.0 + i * 0.34], [0.22, 0.4 + 0.12 * (i % 3), 0.22], c, "lisse", [0, 0.2 * (i % 3), 0], null, undefined, false); cy(L, [X - 0.26, 3.28 + 0.06 * (i % 3), -4.0 + i * 0.34], [0.1, 0.08, 0.1], "#F4F2EA", "mat", undefined, null, undefined, false); }
  // affiches, pendule
  affiche(L, [-X + 0.02, 3.25, 0.95], PI / 2, [1.3, 1.5], texPanneau({ titre: "PERDUES", lignes: ["47", "CHAUSSETTES"], ratio: 1.15, bord: "#B8402E" }), 0.04);
  affiche(L, [X - 0.02, 3.3, 0.6], -PI / 2, [1.0, 1.25], texPanneau({ lignes: ["SOURIEZ,", "ÇA RINCE !"], ratio: 1.25, fond: "#FFE9A8", bord: "#2F6068" }), -0.05);
  affiche(L, [-2.75, 3.2, FOND + 0.02], 0, [1.15, 1.35], texPanneau({ titre: "OUVERT", lignes: ["7 H", "–", "22 H"], ratio: 1.17, bord: "#2F6068" }), 0.03);
  affiche(L, [X - 0.02, 3.72, 4.8], -PI / 2, [1.5, 0.45], texPanneau({ lignes: ["PRIVÉ"], ratio: 0.3, neuf: true, fond: "#F4F0E2", bord: "#8A2E22" }), 0);
  cy(L, [-X + 0.06, 3.4, 2.5], [0.9, 0.1, 0.9], "#2E4A50", "lisse", [0, 0, PI / 2], null, undefined, false);
  pq(L, [-X + 0.125, 3.4, 2.5], [0.8, 0.8], texPendule(), { r: [0, PI / 2, 0], alpha: true, rug: 0.4 });
  // la photo de mamie, son étagère fleurie
  cadre(L, PHOTO, 0, [0.92, 1.15], texMamie(), "#8A5A2A");
  bx(L, [0, 2.78, FOND + 0.2], [1.3, 0.07, 0.36], "#8A5A34", "bois", undefined, null, undefined, false);
  cy(L, [0.5, 2.92, FOND + 0.22], [0.15, 0.24, 0.15], "#E8F0F0", "lisse", undefined, null, undefined, false);
  for (let i = 0; i < 4; i++) { const a = i * 1.7; tube(L, [0.5, 3.0, FOND + 0.22], [0.5 + 0.13 * Math.sin(a), 3.22 + 0.05 * i, FOND + 0.24 + 0.06 * Math.cos(a)], 0.02, "#4E8E3E"); sp(L, [0.5 + 0.13 * Math.sin(a), 3.25 + 0.05 * i, FOND + 0.24 + 0.06 * Math.cos(a)], [0.13, 0.11, 0.13], i % 2 ? "#F2C83A" : "#E8506A", "mat"); }
  tube(L, [-0.45, 2.82, FOND + 0.22], [-0.45, 2.96, FOND + 0.22], 0.1, "#F6F0DC"); // bougie éteinte
  // banc de lattes, table à plier, piles, corbeilles, distributeur, plante, cartons
  for (let i = 0; i < 4; i++) bx(L, [BANC.x, BANC.h - 0.04, BANC.z - 0.3 + i * 0.2], [BANC.l, 0.08, 0.17], "#B07A44", "bois", undefined, null, undefined, i === 0 || i === 3 ? "banc" : false);
  bx(L, [BANC.x, BANC.h - 0.11, BANC.z], [BANC.l - 0.1, 0.06, 0.7], "#2E3A40", "metal", undefined, null, undefined, "banc");
  for (const s of [-1, 1]) bx(L, [BANC.x + s * (BANC.l / 2 - 0.3), 0.18, BANC.z], [0.1, 0.36, 0.68], "#2E3A40", "metal", undefined, null, undefined, "banc");
  table(L, repere([1.35, 0, 5.75]), [3.0, 1.18, 1.1], "#D8CDB4", "bois", "table a plier");
  const C = ["#E8E2D4", "#7AA6D8", "#D8604A", "#F0C050", "#8AB88A", "#C88AB0"];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 3 + k; i++) bx(L, [0.45 + k * 0.85, 1.25 + i * 0.11, 5.7 + 0.03 * alea(i + k)], [0.62, 0.1, 0.5], C[(i * 2 + k) % 6], "tissu", [0, 0.12 * (alea(i * 3 + k) - 0.5), 0], null, undefined, false);
  panier(L, repere([0.9, 0.02, 5.6], 0.1), "corbeille"); panier(L, repere([-2.7, 0.0, 5.75], 0.3), "corbeille");
  const D = repere([-X + 0.4, 0, 3.75], PI / 2);
  bx(L, [0, 1.15, 0], [1.4, 2.3, 0.78], "#E07A34", "lisse", undefined, D, undefined, "distributeur"); bx(L, [0, 1.4, 0.4], [1.16, 1.2, 0.03], "#24343C", "lisse", undefined, D, undefined, false);
  for (let i = 0; i < 9; i++) bx(L, [-0.38 + (i % 3) * 0.38, 1.04 + Math.floor(i / 3) * 0.38, 0.42], [0.24, 0.28, 0.05], C[(i * 5) % 6], "papier", undefined, D, undefined, false);
  pq(L, [0, 2.13, 0.4], [1.2, 0.26], texPanneau({ lignes: ["LESSIVE"], ratio: 0.22, neuf: true, fond: "#FFF2D0", bord: "#B8501E", encre: "#B8501E" }), { M: D, rug: 0.5 });
  bx(L, [0, 0.42, 0.4], [0.7, 0.26, 0.03], "#1A2228", "mat", undefined, D, undefined, false);
  plante(L, [-3.7, 0, -6.65], 1.9, 0, "#C86A3E");
  carton(L, [3.55, 0, -6.75], [0.95, 0.75, 0.8], 0.2, true); pileLivres(L, [3.5, 0.76, -6.8], 3, 2);
  // patère, arrière-boutique (escalier éclairé)
  bx(L, [X - 0.05, 2.66, 3.1], [0.08, 0.16, 1.0], "#8A5A34", "bois", undefined, null, undefined, false);
  for (const z of [2.85, 3.1, 3.35]) tube(L, [X - 0.08, 2.64, z], [X - 0.24, 2.7, z], 0.05, "#D8B44A", "metal");
  sol(L, X + 1.6, 4.8, 2.8, 2.6, "#B08A5A", "parquet", 0);
  bx(L, [X + 2.9, 2.0, 4.8], [0.2, 4.2, 2.8], "#E8C48A", "platre", undefined, null, undefined, "mur"); for (const s of [-1, 1]) bx(L, [X + 1.6, 2.0, 4.8 + s * 1.42], [2.8, 4.2, 0.2], "#D8B07A", "platre", undefined, null, undefined, "mur");
  for (let i = 0; i < 6; i++) bx(L, [X + 2.62 - 0.0 * i, 0.14 + 0.28 * i, 5.9 - 0.42 * i], [0.5, 0.28, 0.42], "#9A6A3E", "bois", undefined, null, undefined, false);
  // chaussette perdue, sous-verre, papiers
  habit(L, tr(null, [1.75, 0.05, -1.3], [-PI / 2, 0, 0.7]), "chaussette", "#E8604A", 0.95);
}
function rue(L: ListeO, mouille: boolean): void {
  sol(L, 0, 8.6, 44, 3.5, "#6E757E", "pave", -0.02);
  if (!mouille) sol(L, 0, 13.6, 44, 6.8, "#2C323A", "lisse", -0.16);
  sol(L, 0, 19.0, 44, 4.2, "#6E757E", "pave", -0.02);
  bx(L, [0, -0.08, 10.36], [44, 0.2, 0.18], "#9AA0A6", "beton", undefined, null, undefined, "bordure");
  for (const [x, z, a, b] of [[-1.4, 8.6, 2.2, 0.9], [2.6, 9.3, 1.6, 0.6], [-4.8, 9.0, 1.4, 0.7]]) cy(L, [x, -0.014, z], [a, 0.02, b], "#26364A", "lisse", undefined, null, undefined, false);
  // habillage de la façade : montants, soubassement, bandeau de l'enseigne, store
  const bois = "#1E5A58";
  for (const [x, w] of [[-4.27, 1.1], [-1.8, 0.5], [4.35, 0.8]]) bx(L, [x, 1.75, 7.0], [w, 3.5, 0.16], bois, "bois", undefined, null, undefined, "facade");
  bx(L, [1.2, 0.42, 7.0], [5.6, 0.84, 0.16], bois, "bois", undefined, null, undefined, "facade");
  for (let i = 0; i < 5; i++) bx(L, [-1.0 + i * 1.1, 0.42, 7.09], [0.9, 0.56, 0.05], nuance(bois, 1.25), "bois", undefined, null, undefined, false);
  // façades voisines, maisons d'en face
  maison(L, repere([-9.4, 0, 6.9]), { l: 9, h: 7, p: 6, c: "#B08A6A", toit: "#4A3A42", volets: "#3A5A6A", lum: (i) => (i % 3 === 1 ? 0.8 : 0) });
  maison(L, repere([9.6, 0, 6.9]), { l: 9, h: 6.4, p: 6, c: "#8A96A8", toit: "#3A424E", volets: "#6A3A3A", k: "brique", lum: (i) => (i % 4 === 2 ? 0.7 : 0) });
  maison(L, repere([-8.2, 0, 20.8], PI), { l: 8, h: 7.2, p: 6, c: "#9A8478", toit: "#3A3440", volets: "#4A6A5A", lum: (i) => (i % 3 === 0 ? 0.9 : 0.05) });
  maison(L, repere([0.4, 0, 20.8], PI), { l: 8.6, h: 6.2, p: 6, c: "#A8604A", toit: "#34343E", volets: "#2E4A5A", k: "brique", lum: (i) => (i % 2 ? 0.8 : 0) });
  maison(L, repere([9.4, 0, 20.8], PI), { l: 8.6, h: 7.6, p: 6, c: "#8A98A0", toit: "#3A3440", volets: "#7A4A3A", lum: (i) => (i % 4 === 1 ? 0.9 : 0) });
  lampadaire(L, [-5.0, -0.02, 9.6], 0.4, 1); lampadaire(L, [5.6, -0.02, 9.6], -0.4, 1); lampadaire(L, [1.6, -0.02, 18.2], PI, 1);
  // poubelle, vélo posé contre la façade
  cy(L, [4.75, 0.5, 8.1], [0.75, 1.0, 0.75], "#3A5A4A", "tole", undefined, null, undefined, "poubelle"); cy(L, [4.75, 1.03, 8.1], [0.8, 0.09, 0.8], "#2E4A3C", "tole", undefined, null, undefined, false);
}
/** Étage et enseigne : seulement pour les plans vus de la rue (sinon ils couperaient la lumière de la salle). */
function etage(L: ListeO): void {
  bx(L, [0, 4.05, 7.02], [9.5, 1.3, 0.22], "#143A40", "bois", undefined, null, undefined, false);
  pq(L, [0, 4.07, 7.15], [4.7, 4.7 * RATIO_ENS], texLaverie(), { brut: 0.62 });
  bx(L, [0, 6.6, 6.6], [9.5, 3.9, 0.6], "#B47A5A", "brique", undefined, null, undefined, false);
  bx(L, [0, 4.78, 7.05], [9.7, 0.18, 0.5], "#D8CFBC", "pierre", undefined, null, undefined, false);
  for (const [x, on] of [[-2.6, 1], [0.1, 0], [2.7, 0]]) {
    bx(L, [x, 6.5, 6.93], [1.3, 1.8, 0.06], on ? "#FFCB7A" : "#26323E", on ? "lum" : "lisse", undefined, null, 1.1, false);
    for (const [dx, dy, a, b] of [[0, 0, 0.08, 1.8], [0, 0.2, 1.3, 0.08], [-0.68, 0, 0.12, 1.95], [0.68, 0, 0.12, 1.95], [0, 0.95, 1.5, 0.14], [0, -0.96, 1.6, 0.14]]) bx(L, [x + dx, 6.5 + dy, 6.98], [a, b, 0.12], "#F0EADC", "bois", undefined, null, undefined, false);
    for (const s of [-1, 1]) bx(L, [x + s * 1.02, 6.5, 6.96], [0.6, 1.9, 0.08], "#2E6E6A", "bois", undefined, null, undefined, false);
  }
  bx(L, [0, 8.75, 6.4], [10, 0.4, 1.4], "#4A3A42", "beton", undefined, null, undefined, false);
  // store rayé au-dessus de la vitrine
  for (let i = 0; i < 12; i++) bx(L, [-1.58 + i * 0.505, 3.32, 7.62], [0.5, 0.06, 1.2], i % 2 ? "#F2EDE0" : "#D8503E", "tissu", [0.42, 0, 0], null, undefined, false);
  for (let i = 0; i < 12; i++) bx(L, [-1.58 + i * 0.505, 2.98, 8.19], [0.48, 0.26, 0.04], i % 2 ? "#F2EDE0" : "#D8503E", "tissu", undefined, null, undefined, false);
}
const memo = new Map<string, ListeO>();
/** Image d'une liste dans le plan d'eau `y = y0` (pièces symétriques : la rotation est conjuguée, aucune face retournée). */
export function miroir(L: ListeO, S: ListeO, y0 = 0): void {
  const f = (m: M4): M4 => { const r = m.clone(), e = r.elements; e[1] = -e[1]; e[9] = -e[9]; e[4] = -e[4]; e[6] = -e[6]; e[13] = 2 * y0 - e[13]; return r; };
  for (const k of ["b", "c", "s"] as const) for (const x of S[k]) if (x.k !== "verre") L[k].push({ ...x, m: f(x.m), nom: false });
  for (const x of S.p) if (!x.dessus) L.p.push({ ...x, m: f(x.m) });
}
export function fixe(ou: string): ListeO {
  let L = memo.get(ou);
  if (!L) {
    const S = liste();
    salle(S, ou === "inonde");
    L = liste();
    fondre(L, S);
    rue(L, ou === "dehors");
    if (ou === "inonde") { miroir(L, S); pq(L, [0, 0.008, -0.4], [8.8, 14.0], texNoye(), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.06, metal: 0.1 }); }
    if (ou === "dehors") {
      etage(L);
      const F = liste();
      etage(F); lampadaire(F, [-5.0, -0.02, 9.6], 0.4, 1); lampadaire(F, [5.6, -0.02, 9.6], -0.4, 1);
      pq(F, [1.2, 2.2, 7.0], [5.2, 2.5], texHaloDe("190,235,235"), { brut: 0.9, alpha: true });
      miroir(L, F, -0.16);
      pq(L, [0, -0.15, 13.6], [44, 6.8], texRoute(), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.08, metal: 0.1 });
      bx(L, [0, -14, 13.6], [60, 0.2, 40], "#0A101C", "sans", undefined, null, undefined, false);
    }
    memo.set(ou, L);
  }
  return L;
}
/** Veste de papi à la patère (mur de droite). `poche` : main dedans. */
export function veste(L: ListeO, T: number, tire = 0): void {
  const M = tr(null, [X - 0.22, 2.52, 3.1], [0, -PI / 2, 0.02 * Math.sin(T * 1.3) + 0.05 * tire]);
  const c = "#5E4632";
  const B = (p: V3, s: V3, q = c, r?: V3) => bx(L, p, s, q, "tissu", r, M, undefined, "~veste");
  B([0, -0.62, 0], [0.84, 1.16, 0.22]); B([0, -1.2, 0.01], [0.88, 0.1, 0.24], nuance(c, 0.8));
  for (const s of [-1, 1]) { B([s * 0.5, -0.55, 0.0], [0.24, 0.98, 0.22], nuance(c, 0.92), [0, 0, s * 0.1]); B([s * 0.2, -0.16, 0.12], [0.24, 0.26, 0.07], nuance(c, 1.25), [0.1, 0, s * 0.35]); }
  B([0, -0.62, 0.115], [0.05, 1.1, 0.02], nuance(c, 0.6));
  B([0.24, -0.84, 0.125 + 0.03 * tire], [0.32, 0.32, 0.04], nuance(c, 1.15)); B([0.24, -0.68, 0.15 + 0.05 * tire], [0.34, 0.08, 0.04], nuance(c, 0.85));
}
/** Ouverture de la poche de la veste (monde). */
export const POCHE: V3 = [X - 0.42, 1.86, 3.1 + 0.24];
/** Rideau à lanières de l'arrière-boutique : `k` = lanières écartées. */
export function lanieres(L: ListeO, T: number, k: number): void {
  for (let i = 0; i < 13; i++) {
    const z = 3.82 + i * 0.165, a = 0.04 * Math.sin(T * 1.7 + i) + k * (0.7 + 0.5 * alea(i)) * (0.8 + 0.2 * Math.sin(T * 13 + i));
    const c = ["#E8C04A", "#D8604A", "#4E9A94", "#E8E2D0"][i % 4];
    for (let q = 0; q < 2; q++) { const A = a * (q ? 1.25 : 1); bx(L, [X + 0.12 - Math.sin(a) * (0.8 + q * 1.5), 3.2 - (0.8 + q * 1.5) * Math.cos(a), z], [0.03, 1.56, 0.13], c, "mat", [0, 0, -A], null, undefined, false); }
  }
}
export { BLEU, OR, ROUGE, texHaloDe };
