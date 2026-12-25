/** « Règle n°35 » (regle-gant) — LE gant (vide : laine, ouverture, trou au pouce), sa seule fonction de marche, les autres gants et moufles, les mains, le panneau, la grille, le manège, les petits objets. PUR. */
import * as THREE from "three";
import { tr, pt, type M4, type Sq } from "../fleurs/poses";
import type { Fam } from "../atelier/dessin";
import { EG, PI, alea, borne, k01, lisse, mel, type V3 } from "./histoire";
import { bx, cy, pq, sp, tube, type ListeO } from "./outils";
import { texDemain, texRegle, texTelephone } from "./toile";

export type { M4, Sq };
export const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
export const Y = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);
export const S = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => sp(L, p, s, c, k, r, M, lum);
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const centre = (M: M4): V3 => [M.elements[12], M.elements[13], M.elements[14]];
/** Mélange de deux repères (position, rotation, échelle) : pour qu'un objet passe d'une main à l'autre sans saut. */
export function melM(a: M4, b: M4, k: number): M4 { if (k <= 0) return a; if (k >= 1) return b; const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), R = new THREE.Vector3(); a.decompose(p, q, s); b.decompose(P, Q, R); return new THREE.Matrix4().compose(p.lerp(P, k), q.slerp(Q, k), s.lerp(R, k)); }
const teinte = (c: string, k: number): string => { const n = parseInt(c.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0"); return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`; };

// ------------------------------------------------------------------ LE GANT
/** Couleurs : [laine, liseré]. Le premier est LE gant. */
export const GANTS: Array<[string, string]> = [["#E3202E", "#FFF3DC"], ["#2F7FC8", "#E6F2FF"], ["#3FA05A", "#FFF0C0"], ["#F2B52A", "#7A4A1E"], ["#8A56C0", "#F6E4FF"], ["#F2784A", "#FFF3DC"], ["#2B9A98", "#F6FFF6"], ["#D8568A", "#FFE6F0"], ["#5A6478", "#F0C84A"], ["#F4EEE0", "#C8384A"]];
/** Articulations : index, majeur, annulaire, petit doigt (`a` à la racine, `b` à mi-doigt ; > 0 = vers la paume) ; `pouce` = [vers la paume, ouvert] ; `cou` = le poignet se penche (tête du gant). */
export type Main = { a: number[]; b: number[]; pouce: [number, number]; cou?: [number, number]; ec?: number };
export const REPOS: Main = { a: [0.12, 0.08, 0.1, 0.16], b: [0.2, 0.2, 0.24, 0.3], pouce: [0.35, 0.6], ec: 0.05 };
export const OUVERT: Main = { a: [-0.05, -0.05, -0.05, 0], b: [0.05, 0.05, 0.05, 0.05], pouce: [0.05, 0.85], ec: 0.13 };
/** Agrippé au dos d'une main. */
export const TIENT: Main = { a: [0.02, 0.02, 0.02, 0.03], b: [0.16, 0.16, 0.18, 0.2], pouce: [1.45, 0.08], ec: 0.02 };
export const melMain = (a: Main, b: Main, k: number): Main => ({ a: a.a.map((x, i) => mel(x, b.a[i], k)), b: a.b.map((x, i) => mel(x, b.b[i], k)), pouce: [mel(a.pouce[0], b.pouce[0], k), mel(a.pouce[1], b.pouce[1], k)], cou: [mel(a.cou?.[0] ?? 0, b.cou?.[0] ?? 0, k), mel(a.cou?.[1] ?? 0, b.cou?.[1] ?? 0, k)], ec: mel(a.ec ?? 0, b.ec ?? 0, k) });
const RX = [0.112, 0.038, -0.036, -0.108], L1 = [0.125, 0.14, 0.13, 0.1], L2 = [0.105, 0.12, 0.11, 0.085], RACINE = -0.13;
/** Un gant VIDE. Repère : centre de la paume ; doigts vers −y, manchette vers +y, dos de la main vers +z ; `s` = côté du pouce ; `trou` = lumière qui passe par le trou du pouce (0..1). */
export function gant(L: ListeO, M: M4, m: Main, o: { c?: number; s?: 1 | -1; trou?: number; moufle?: boolean; motif?: boolean; large?: number } = {}): void {
  const [c, l] = GANTS[o.c ?? 0], f = teinte(c, 0.84), s = o.s ?? 1, q = o.large ?? 0.155, k: Fam = "laine";
  B(L, [0, 0, 0], [0.31, 0.27, 0.155], c, k, M); B(L, [0, 0.12, 0], [0.275, 0.12, 0.145], c, k, M);
  if (o.motif !== false) for (let i = 0; i < 3; i++) B(L, [0, 0.02, 0.079], [0.17, 0.026, 0.012], l, k, M, [0, 0, (i * PI) / 3]);
  if (o.moufle) { const D = tr(M, [-0.02 * s, RACINE, 0], [m.a[1], 0, 0]); B(L, [0, -0.07, 0], [0.29, 0.18, 0.15], c, k, D); const G = tr(D, [0, -0.13, 0], [m.b[1], 0, 0]); B(L, [0, -0.055, 0], [0.25, 0.16, 0.14], c, k, G); }
  else for (let i = 0; i < 4; i++) { const w = i === 3 ? 0.066 : 0.074, F = tr(M, [s * RX[i], RACINE, 0], [m.a[i], 0, s * (1.5 - i) * (m.ec ?? 0.05)]); B(L, [0, -L1[i] / 2 + 0.01, 0], [w, L1[i] + 0.035, w + 0.03], i % 2 ? c : f, k, F); const G = tr(F, [0, -L1[i], 0], [m.b[i], 0, 0]); B(L, [0, -L2[i] / 2, 0], [w - 0.004, L2[i] + 0.035, w + 0.022], i % 2 ? c : f, k, G); }
  // le pouce : le bout est troué, trois brins de laine s'effilochent autour
  const P = tr(M, [s * 0.15, 0.04, 0], [m.pouce[0], 0, s * m.pouce[1]], undefined, "ZXY"); B(L, [0, -0.06, 0], [0.082, 0.15, 0.1], c, k, P);
  if ((o.c ?? 0) !== 0 || o.moufle) B(L, [0, -0.155, 0], [0.076, 0.1, 0.092], f, k, P);
  else { for (const [x, z, a, b] of [[0.031, 0, 0.022, 0.092], [-0.031, 0, 0.022, 0.092], [0, 0.036, 0.05, 0.022], [0, -0.036, 0.05, 0.022]]) B(L, [x, -0.15, z], [a, 0.085, b], f, k, P); const t = o.trou ?? 0; Y(L, [0, -0.17, 0], [0.046, 0.02, 0.052], t > 0.02 ? "#FFE9A8" : "#2A070A", t > 0.02 ? "lum" : "mat", P, undefined, 1.6 * t + 0.1); for (let i = 0; i < 3; i++) B(L, [0.03 * Math.cos(i * 2.1), -0.205, 0.03 * Math.sin(i * 2.1)], [0.011, 0.04, 0.011], c, "sans", P, [0.5 * Math.sin(i * 2.1), 0, 0.5 * Math.cos(i * 2.1)]); }
  // la manchette : un tube ouvert, sombre au fond
  const C = tr(M, [0, 0.165, 0], [m.cou?.[0] ?? 0, 0, m.cou?.[1] ?? 0]), n = 12; Y(L, [0, 0.02, 0], [2 * q - 0.03, 0.03, 0.2], "#4A0E12", "mat", C); if ((o.trou ?? 0) > 0.02) Y(L, [s * 0.05, 0.038, 0], [0.07, 0.012, 0.06], "#FFE9A8", "lum", C, undefined, 1.5 * (o.trou ?? 0));
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, x = Math.sin(a) * (q - 0.012), z = Math.cos(a) * 0.1, ang = Math.atan2(Math.sin(a) / q, Math.cos(a) / 0.1), w = ((2 * PI) / n) * mel(q, 0.1, Math.cos(a) ** 2 * 0.4 + 0.3) * 1.25; B(L, [x, 0.085, z], [w, 0.16, 0.034], i % 2 ? c : f, k, C, [0, ang, 0]); B(L, [x * 1.03, 0.178, z * 1.04], [w * 1.06, 0.05, 0.046], l, k, C, [0, ang, 0]); }
}
/** Angles [racine, milieu] d'un doigt dont le bout doit être en (y, z) depuis sa racine : le milieu plie toujours vers la paume. */
function doigtVers(y: number, z: number, l1: number, l2: number): [number, number] { const D = borne(Math.hypot(y, z), 0.05, l1 + l2 - 0.002), b = Math.acos(borne((D * D - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1)); return [Math.atan2(-z, -y) - Math.atan2(l2 * Math.sin(b), l1 + l2 * Math.cos(b)), b]; }
/** Longueur d'un pas du gant (u, échelle 1). */
export const PAS_G = 0.21;
/**
 * LA marche du gant, la seule : il trotte sur l'index et le majeur, dos en avant ; chaque bout de doigt reste POSÉ pendant l'appui (aucun patinage).
 * `s` = distance parcourue (u), `ry` = cap ; `flair` = il baisse la « tête » pour renifler ; `h` = il se dresse (> 0) ou s'aplatit ; `agite` = petits doigts et pouce qui frétillent ; `g` = phase du frétillement.
 */
export function marcheGant(p: V3, ry: number, s: number, o: { e?: number; flair?: number; h?: number; agite?: number; T?: number; tremble?: number; rz?: number; saute?: number } = {}): { M: M4; main: Main } {
  const e = o.e ?? EG, n = PAS_G * e, ph = s / n, T = o.T ?? 0, tb = (o.tremble ?? 0) * 0.02 * Math.sin(T * 41), fl = o.flair ?? 0, inc = 0.16 + 0.55 * fl, haut = (0.335 + (o.h ?? 0) - 0.05 * fl) * e, bob = 0.018 * e * Math.abs(Math.sin(ph * PI)) * (s > 0 ? 1 : 0), sa = o.saute ?? 0;
  const M = tr(null, [p[0] + tb, p[1] + haut + bob + sa, p[2]], [inc, ry, (o.rz ?? 0) + 0.07 * Math.sin(ph * PI) + tb * 2], e, "YXZ"), a = [0, 0, -1.0 + 0.25 * Math.sin(T * 9) * (o.agite ?? 0.4), -1.15 + 0.3 * Math.sin(T * 9 + 0.8) * (o.agite ?? 0.4)], b = [0, 0, 1.5, 1.6];
  for (const i of [0, 1]) {
    const u = (((ph + i + 0.5) % 2) + 2) % 2, z = u < 1 ? mel(-0.5, 0.5, lisse(u)) * n : (0.5 - (u - 1)) * n, y = u < 1 ? 0.05 * e * Math.sin(PI * u) : 0;
    const Yr = haut + bob + RACINE * e * Math.cos(inc), Zr = RACINE * e * Math.sin(inc), dy = (y - Yr) / e + 0.03, dz = (z - Zr) / e; [a[i], b[i]] = doigtVers(dy * Math.cos(inc) + dz * Math.sin(inc), -dy * Math.sin(inc) + dz * Math.cos(inc), L1[i], L2[i]);
  }
  return { M, main: { a, b, pouce: [-0.2 + 0.3 * Math.sin(T * 8 + 1) * (o.agite ?? 0.4), 1.0], cou: [0.18 - 0.5 * fl + 0.1 * Math.sin(ph * PI + 0.6), 0.09 * Math.sin(ph * PI)], ec: 0.02 } };
}
/** Traces de deux doigts dans la neige, tous les pas entre `s0` et `s1`, le long de `ou(s)` = [x, z, cap]. */
export function traces(L: ListeO, ou: (s: number) => [number, number, number], s0: number, s1: number, e = EG, y = 0): void { const n = PAS_G * e; for (let i = Math.max(0, Math.ceil(s0 / n)); i * n < s1; i++) { const [x, z, a] = ou(i * n), c = i % 2 ? 0.112 * e : 0.038 * e; S(L, [x + Math.cos(a) * c, y + 0.004, z - Math.sin(a) * c], [0.08, 0.012, 0.11], "#A9BCDA", "sans", null, [0, a, 0]); } }
/** Le gant agrippé au bout du bras de quelqu'un, manchette en avant, comme si une main invisible tirait. `e` = échelle de la personne. */
export function tenu(sq: Sq, cote: "g" | "d", e: number, o: { secoue?: number; T?: number; eg?: number } = {}): M4 { const q = (o.eg ?? EG) / e, T = o.T ?? 0, k = o.secoue ?? 0; return tr(cote === "g" ? sq.coudeG : sq.coudeD, [0.02 * k * Math.sin(T * 23), -0.56 - 0.135 * q, 0.18 + 0.083 * q], [0.07 * k * Math.sin(T * 19), 0, PI + 0.1 * k * Math.sin(T * 15)], q); }
/** Planté sur une pointe de la grille : doigts en l'air. */
export const surPointe = (p: V3, ry: number, o: { r?: number; e?: number; dy?: number } = {}): M4 => tr(null, [p[0], p[1] + 0.33 * (o.e ?? EG) + (o.dy ?? 0), p[2]], [0, ry, PI + (o.r ?? 0)], o.e ?? EG, "YXZ");

// ------------------------------------------------------------------ Les mains
/** Doigts au bout de la main d'un personnage : `plie` 0 = tendus, 1 = repliés. `c` = peau, ou laine d'un gant porté. */
export function doigts(L: ListeO, sq: Sq, cote: "g" | "d", plie: number, c: string, k: Fam = "peau", lev: number[] = [0, 0, 0, 0], gros = 0): void {
  const M = cote === "g" ? sq.coudeG : sq.coudeD, s = cote === "g" ? 1 : -1;
  for (let i = 0; i < 4; i++) { const x = -s * (0.118 - i * 0.079), l = [0.17, 0.195, 0.18, 0.145][i], p = plie * (1 - lev[i]), F = tr(M, [x, -0.505, 0.02], [-1.25 * p, 0, s * 0.05 * (i - 1.5)]), e = 0.068 + gros; B(L, [0, -l * 0.32, 0], [e, l * 0.78, e + 0.03], c, k, F); B(L, [0, -l * 0.8, -0.012 * p], [e * 0.94, l * 0.5, e + 0.02], c, k, F, [-0.5 * p, 0, 0]); }
}
/** Un gant porté : la main disparaît sous la laine. */
export function gantPorte(L: ListeO, sq: Sq, cote: "g" | "d", c = 0, plie = 0.25): void { const M = cote === "g" ? sq.coudeG : sq.coudeD, s = cote === "g" ? 1 : -1, [r, l] = GANTS[c]; B(L, [0, -0.43, 0.01], [0.36, 0.2, 0.37], r, "laine", M); B(L, [-s * 0.14, -0.4, 0.21], [0.13, 0.15, 0.15], r, "laine", M, [0.3, 0, 0]); B(L, [0, -0.33, 0], [0.45, 0.07, 0.46], l, "laine", M); doigts(L, sq, cote, plie, r, "laine", [0, 0, 0, 0], 0.008); }
/**
 * Grande main posée, paume en haut ou en bas, prolongeant l'avant-bras : repère horizontal en `p` (bout du poignet), direction `ry`. `fl` = doigts repliés 0..1 (vers le haut si la paume est en haut).
 * Repère : doigts vers +z, dessus vers +y. `s` = côté du pouce (+1 = +x).
 */
export function mainPosee(L: ListeO, p: V3, ry: number, e: number, peau: string, o: { paume?: boolean; fl?: number[] | number; s?: 1 | -1; pouce?: number; rx?: number } = {}): M4 {
  const M = tr(null, p, [o.rx ?? 0, ry, 0], e, "YXZ"), s = o.s ?? 1, F = Array.isArray(o.fl) ? o.fl : [0, 0, 0, 0].map(() => (o.fl as number) ?? 0), sg = o.paume ? 1 : -1, sombre = teinte(peau, 0.93);
  B(L, [0, 0, 0.13], [0.36, 0.13, 0.32], peau, "peau", M); if (o.paume) { S(L, [s * 0.1, 0.045, 0.06], [0.17, 0.09, 0.2], teinte(peau, 1.04), "peau", M); B(L, [0, 0.068, 0.17], [0.24, 0.006, 0.014], sombre, "peau", M, [0, 0.25, 0]); B(L, [-0.02, 0.068, 0.1], [0.22, 0.006, 0.014], sombre, "peau", M, [0, -0.2, 0]); }
  for (let i = 0; i < 4; i++) { const x = s * (0.135 - i * 0.09), l = [0.13, 0.145, 0.135, 0.105][i], a = -sg * F[i] * 1.15, A = tr(M, [x, 0, 0.28], [a, 0, 0]); B(L, [0, 0, l / 2], [0.082, 0.1, l + 0.03], peau, "peau", A); const D = tr(A, [0, 0, l], [-sg * F[i] * 1.2, 0, 0]); B(L, [0, 0, l * 0.42], [0.078, 0.092, l * 0.9], peau, "peau", D); if (!o.paume) B(L, [0, 0.047, l * 0.66], [0.05, 0.008, 0.05], "#F8E0D0", "peau", D); }
  const t = o.pouce ?? 0, Q = tr(M, [s * 0.17, 0, 0.05], [0, s * mel(0.75, 0.1, t), 0]); B(L, [0, 0, 0.08], [0.09, 0.1, 0.2], peau, "peau", Q); B(L, [0, 0, 0], [0.084, 0.092, 0.14], peau, "peau", tr(Q, [0, 0.02 * t, 0.2], [0, -s * 0.3 - s * 0.8 * t, 0])); return M;
}
/** Deux mains qui se tiennent, au point `p` : les doigts de l'un passent sur la main de l'autre. `d` = direction (unitaire, au sol) de A vers B ; `av` = vers l'avant. */
export function mainsJointes(L: ListeO, p: V3, ry: number, e: number, peau: string, k: Fam = "peau"): void { const M = tr(null, p, [0, ry, 0], e, "YXZ"); for (let i = 0; i < 4; i++) B(L, [0.015, -0.13 + i * 0.075, 0.19], [0.24, 0.066, 0.07], peau, k, M); }

// ------------------------------------------------------------------ Panneau, grille, manège
/** Le panneau de la ville : la règle devant, celle de demain derrière ; `r` = il a tourné (0..1). Centre de la plaque à `h`. */
export function panneau(L: ListeO, p: V3, ry: number, h: number, r = 0, neige = true): void {
  const M = tr(null, p, [0, ry, 0]); cy(L, [0, h / 2, -0.12], [0.16, h, 0.16], "#3A4660", "metal", undefined, M, undefined, "poteau"); S(L, [0, 0.03, -0.1], [0.9, 0.24, 0.8], "#F4F8FF", "neige", M); const R = tr(M, [0, h, 0], [0, r * PI, 0]); Y(L, [0, 0, 0], [0.2, 2.5, 0.2], "#3A4660", "metal", R); B(L, [0, 0, 0], [2.0, 2.32, 0.24], "#24304E", "tole", R); pq(L, [0, 0, 0.128], [1.88, 2.2], texRegle(), { M: R, rug: 0.6 }); pq(L, [0, 0, -0.128], [1.88, 2.2], texDemain(), { M: R, r: [0, PI, 0], rug: 0.6 }); if (neige) for (let i = 0; i < 6; i++) S(L, [-0.8 + i * 0.32, 1.2, 0], [0.5, 0.22 + 0.06 * alea(i), 0.36], "#FFFFFF", "neige", R);
}
/** Une travée de grille basse : barreaux à pointes, deux lisses. */
export function grille(L: ListeO, x0: number, x1: number, z: number, h: number): void {
  const n = Math.round((x1 - x0) / 0.4), F = "#23422F"; for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; B(L, [x, (h - 0.1) / 2, z], [0.06, h - 0.1, 0.06], F, "metal"); B(L, [x, h - 0.06, z], [0.075, 0.11, 0.075], "#D8A83A", "metal", null, [0, PI / 4, 0]); if (i % 10 === 0) { bx(L, [x, h * 0.55, z], [0.26, h * 1.1, 0.26], "#C8BBA4", "pierre", undefined, null, undefined, "pilier"); S(L, [x, h * 1.12, z], [0.36, 0.2, 0.36], "#FFFFFF", "neige"); } }
  for (let x = x0; x < x1 - 0.1; x += 4) { const l = Math.min(4, x1 - x); for (const y of [0.2, h - 0.24]) B(L, [x + l / 2, y, z], [l, 0.06, 0.07], F, "metal"); B(L, [x + l / 2, h - 0.2, z], [l, 0.05, 0.1], "#FFFFFF", "neige"); }
}
/** Le manège. `bache` : endormi sous sa bâche grise et ses cordes. Sinon il tourne (T) et brille (`lum`). */
export function manege(L: ListeO, p: V3, T: number, bache: boolean, lum = 1): void {
  const M0 = tr(null, p, [0, 0.3, 0], 1.55);
  if (bache) {
    cy(L, [0, 0.14, 0], [4.3, 0.28, 4.3], "#8E6A5A", "bois", undefined, M0, undefined, "manege"); cy(L, [0, 1.75, 0], [4.05, 3.0, 4.05], "#7E93A8", "tissu", undefined, M0, undefined, "bache"); for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; B(L, [2.02 * Math.sin(a), 1.72, 2.02 * Math.cos(a)], [0.2, 3.02, 0.13], i % 2 ? "#6E8398" : "#8CA1B6", "tissu", M0, [0.03, a, 0]); }
    for (let k = 0; k < 6; k++) { Y(L, [0, 3.36 + k * 0.27, 0], [4.35 - k * 0.72, 0.29, 4.35 - k * 0.72], k % 2 ? "#7E93A8" : "#728799", "tissu", M0); } S(L, [0.4, 3.85, 0.5], [3.4, 0.9, 3.2], "#FFFFFF", "neige", M0); S(L, [0, 5.0, 0], [0.7, 0.5, 0.7], "#FFFFFF", "neige", M0); for (const y of [0.9, 2.5]) for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; B(L, [2.1 * Math.sin(a), y + 0.05 * Math.sin(i), 2.1 * Math.cos(a)], [0.68, 0.07, 0.07], "#E8D8B0", "tissu", M0, [0, a, 0]); } return;
  }
  const M = tr(M0, [0, 0, 0], [0, T * 0.75, 0]); cy(L, [0, 0.14, 0], [4.3, 0.28, 4.3], "#C8283A", "bois", undefined, M, undefined, "manege"); Y(L, [0, 0.3, 0], [4.1, 0.06, 4.1], "#F2C84A", "bois", M); Y(L, [0, 1.9, 0], [0.9, 3.2, 0.9], "#FFF0D8", "lisse", M);
  for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; B(L, [0.45 * Math.sin(a), 1.9, 0.45 * Math.cos(a)], [0.14, 3.1, 0.06], i % 2 ? "#E8485A" : "#2E9AD8", "lisse", M, [0, a, 0]); S(L, [0.52 * Math.sin(a), 2.4, 0.52 * Math.cos(a)], [0.12, 0.12, 0.12], "#FFE9A0", "lum", M, undefined, 1.15 * lum + 0.05); }
  for (let k = 0; k < 7; k++) Y(L, [0, 3.62 + k * 0.23, 0], [4.7 - k * 0.66, 0.25, 4.7 - k * 0.66], k % 2 ? "#FFF4E0" : "#E0304A", "tissu", M); S(L, [0, 5.35, 0], [0.4, 0.4, 0.4], "#FFD84A", "lum", M, undefined, 1.1 * lum + 0.05);
  for (let i = 0; i < 18; i++) { const a = (i * PI) / 9; B(L, [2.33 * Math.sin(a), 3.36, 2.33 * Math.cos(a)], [0.8, 0.34, 0.06], i % 2 ? "#FFF4E0" : "#2E9AD8", "bois", M, [0, a, 0]); S(L, [2.4 * Math.sin(a), 3.16, 2.4 * Math.cos(a)], [0.17, 0.17, 0.17], i % 2 ? "#FFE08A" : "#FFC05A", "lum", M, undefined, 1.25 * lum + 0.04); }
  for (let i = 0; i < 6; i++) { const a = (i * PI) / 3, y = 1.35 + 0.24 * Math.sin(T * 3 + i * 1.6), c = ["#FFFFFF", "#7AC8F0", "#FFB0C8", "#F6D86A", "#C8E87A", "#D8B0F0"][i], K = tr(M, [1.6 * Math.sin(a), y, 1.6 * Math.cos(a)], [0, a + PI / 2, 0]); tube(L, pt(M, [1.6 * Math.sin(a), 0.3, 1.6 * Math.cos(a)]), pt(M, [1.6 * Math.sin(a), 3.4, 1.6 * Math.cos(a)]), 0.09, "#F2C84A", "metal"); B(L, [0, 0, 0], [0.34, 0.38, 0.98], c, "lisse", K); B(L, [0, 0.36, 0.48], [0.26, 0.62, 0.28], c, "lisse", K, [0.5, 0, 0]); B(L, [0, 0.64, 0.74], [0.24, 0.26, 0.44], c, "lisse", K, [0.2, 0, 0]); B(L, [0, 0.42, 0.32], [0.1, 0.5, 0.12], "#8A4A2A", "laine", K, [0.5, 0, 0]); B(L, [0, 0.22, 0], [0.38, 0.09, 0.38], "#E0304A", "cuir", K); for (const x of [-1, 1]) for (const z of [-1, 1]) B(L, [x * 0.11, -0.36, z * 0.34], [0.1, 0.44, 0.11], c, "lisse", K, [z * 0.5, 0, 0]); }
}

// ------------------------------------------------------------------ Petits objets
/** Le bonnet d'Inès, tout seul (repère : centre de la tête, en bas du bonnet). */
export function bonnet(L: ListeO, M: M4, corps: string, revers: string): void { B(L, [0, 0.17, 0], [0.96, 0.34, 0.96], corps, "laine", M); B(L, [0, 0, 0], [1.0, 0.16, 1.0], revers, "laine", M); S(L, [0, 0.45, 0], [0.3, 0.3, 0.3], revers, "laine", M); }
export function telephone(L: ListeO, M: M4, on: number): void { B(L, [0, 0, 0], [0.52, 0.94, 0.07], "#1A1E2A", "lisse", M); if (on > 0.02) pq(L, [0, 0, 0.039], [0.47, 0.88], texTelephone(), { M, lum: Math.round(10 * mel(0.15, 1.0, on)) / 10 }); else B(L, [0, 0, 0.037], [0.47, 0.88, 0.004], "#0B1020", "lisse", M); }
export function lunettes(L: ListeO, M: M4): void { for (const s of [-1, 1]) { for (const [x, y, a, b] of [[0, 0.09, 0.24, 0.03], [0, -0.09, 0.24, 0.03], [0.11, 0, 0.03, 0.2], [-0.11, 0, 0.03, 0.2]]) B(L, [s * 0.17 + x, y, 0], [a, b, 0.035], "#4A2E1E", "lisse", M); B(L, [s * 0.29, 0.06, -0.14], [0.03, 0.03, 0.3], "#4A2E1E", "lisse", M); } B(L, [0, 0.04, 0], [0.1, 0.03, 0.035], "#4A2E1E", "lisse", M); }
export function gaufre(L: ListeO, M: M4, mord = 0): void { B(L, [0, 0, 0], [0.44, 0.56, 0.08], "#D8963E", "papier", M); for (let i = 0; i < 4; i++) { B(L, [-0.165 + i * 0.11, 0, 0.045], [0.026, 0.54, 0.02], "#B8742A", "papier", M); B(L, [0, -0.2 + i * 0.135, 0.045], [0.42, 0.026, 0.02], "#B8742A", "papier", M); } for (let i = 0; i < 7; i++) S(L, [-0.16 + 0.32 * alea(i * 3), -0.2 + 0.4 * alea(i * 5), 0.056], [0.09, 0.07, 0.02], "#FFFFFF", "neige", M); if (mord) for (let i = 0; i < 3; i++) S(L, [-0.1 + i * 0.1, 0.27, 0], [0.13, 0.1, 0.12], "#F7E3B8", "papier", M); B(L, [0, -0.24, 0.0], [0.48, 0.2, 0.12], "#FFF8E8", "papier", M); }
/** Neige soulevée par quelqu'un qui dérape : flocons lancés le long du passage `ou(t)`, retombés en 0,5 s. */
export function poudre(L: ListeO, T: number, a: number, b: number, ou: (t: number) => V3, dir: number, n = 26, f = 1): void {
  for (let i = 0; i < n * 2; i++) { const cyc = 0.62, t0 = a + ((i / (n * 2)) * cyc), k = Math.floor((T - t0) / cyc), te = t0 + k * cyc, u = T - te; if (k < 0 || te < a || te > b || u < 0) continue; const g = i * 7 + k * 31, p = ou(te), an = dir + (alea(g) - 0.5) * 1.5, v = (1.0 + 2.0 * alea(g + 1)) * f, y = 0.05 + (1.2 + 2.0 * alea(g + 2)) * f * u - 5.2 * u * u; if (y < 0) continue; const e = (0.07 + 0.13 * alea(g + 3)) * (1 - 0.5 * u); S(L, [p[0] + Math.sin(an) * v * u + (alea(g + 4) - 0.5) * 0.3, y, p[2] + Math.cos(an) * v * u + (alea(g + 5) - 0.5) * 0.3], [e, e, e], "#FFFFFF", "neige"); }
}
/** Le radiateur, la radio, le bouquet de cuillères… : la radio de papi (voyant allumé ou éteint). */
export function radio(L: ListeO, M: M4, on: number): void { B(L, [0, 0.27, 0], [0.98, 0.54, 0.32], "#8E4A2A", "bois", M); B(L, [-0.2, 0.27, 0.165], [0.46, 0.4, 0.02], "#E8D2A0", "tissu", M); for (let i = 0; i < 5; i++) B(L, [-0.2, 0.12 + i * 0.075, 0.178], [0.44, 0.018, 0.012], "#8E4A2A", "bois", M); B(L, [0.26, 0.36, 0.165], [0.32, 0.18, 0.02], on > 0.05 ? "#FFDf8A" : "#4A4436", on > 0.05 ? "lum" : "mat", M, undefined, on); for (const s of [0.18, 0.34]) Y(L, [s, 0.15, 0.18], [0.1, 0.05, 0.1], "#F0E0B8", "lisse", M, [PI / 2, 0, 0]); tube(L, pt(M, [0.4, 0.54, -0.1]), pt(M, [0.72, 1.15, -0.1]), 0.022, "#C8CCD4", "metal"); }
void k01; void pq;
