/**
 * « Règle n°32 » (regle-vu) — les objets : LE « VU » (œil rond, paupière de feutre, deux pattes, « VU » brodé), son lampion, et les objets tenus
 * (téléphone, gamelle, cuillère, trottinette, cartable, barquette). Tout en pièces instanciées : aucun maillage propre à un œil, 46 yeux = quelques appels de dessin.
 */
import type * as THREE from "three";
import type { squelette } from "../physique/mouvement";
import { PI, borne, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, nuance, pq, type ListeO } from "./outils";
import type { Fam } from "../atelier/dessin";
import { texHaloChaud, texPapaRond, texVisagePapa } from "./toile";

export type Sq = ReturnType<typeof squelette>;
/** Sphère traversable (les yeux flottent, se poussent et se posent partout : ils ne sont jamais des murs). */
export function S(L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, lum?: number, r?: V3): void { L.s.push({ m: tr(M, p, r, s), c, k, lum, nom: false }); }
const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, false);
const Y = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null, r?: V3, lum?: number) => cy(L, p, s, c, k, r, M, lum, false);

// ------------------------------------------------------------------ Le « vu »
export const NUIT = "#24356F", NUIT2 = "#1B2755", BLANC = "#FBF7EC", NOISETTE = "#9A6230";
/** Rayon du ballon (u) à l'échelle 1. */
export const RV = 0.35;
export type Vu = {
  i: number; /** centre du ballon */ p: V3; ry: number; rx?: number; rz?: number; e: number;
  /** regard : décalage de l'iris (rad) */ reg?: [number, number]; /** fermeture 0..1 : vient TOUJOURS de `paupiere` */ ferme: number; /** 0..1 : devient lampion */ lampion?: number;
  /** pattes : 0 = pendantes (il flotte), 1 = posées ; `phase` = pas */ pose?: number; phase?: number;
  /** la pupille est devenue une petite fenêtre (0..1), avec le père dedans : temps qu'il fait */ fenetre?: number; meteo?: number;
  larme?: number; iris?: string; /** lettres « VU » (défaut : oui) */ lettres?: boolean; halo?: number;
};
/** n° 0 = le plus vieux (paupière rapiécée) ; n° 1 = des lunettes. */
export function oeil(L: ListeO, v: Vu, cam?: V3): void {
  const base = tr(null, v.p, [0, v.ry, v.rz ?? 0], v.e, "YXZ"), M = tr(base, [0, 0, 0], [v.rx ?? 0, 0, 0]), l = borne(v.lampion ?? 0), k = borne(v.ferme), R = RV;
  // --- lampion : une boule de papier qui gonfle à travers la paupière close
  if (l > 0.01) {
    const g = 1 - (1 - l) ** 2, r = 2 * mel(R * 0.9, R * 1.38, g), lu = mel(0.35, 1.45, l);
    S(L, [0, 0, 0], [r, r * 0.94, r], l < 0.5 ? "#F0A050" : "#FFAE55", "lum", base, lu);
    for (const y of [-0.3, -0.12, 0.08, 0.27]) { const w = Math.sqrt(Math.max(0, 0.25 - (y / 0.94) ** 2)) * 2 * r + 0.012; Y(L, [0, y * r, 0], [w, 0.014, w], "#E07A2C", "lum", base, undefined, lu * 0.62); }
    Y(L, [0, r * 0.47, 0], [0.3, 0.07, 0.3], NUIT, "laine", base); Y(L, [0, r * 0.53, 0], [0.05, 0.12, 0.05], NUIT2, "tissu", base);
    Y(L, [0, -r * 0.47, 0], [0.24, 0.06, 0.24], NUIT, "laine", base); Y(L, [0, -r * 0.47 - 0.13, 0], [0.05, 0.22, 0.05], NUIT2, "tissu", base); S(L, [0, -r * 0.47 - 0.26, 0], [0.1, 0.12, 0.1], "#F2C24A", "mat", base);
    if (cam && (v.halo ?? 1) > 0) { const q = v.p, h = 2.5 * v.e * (0.6 + 0.4 * l); L.p.push({ m: tr(null, [q[0], q[1], q[2]], [0, Math.atan2(cam[0] - q[0], cam[2] - q[2]), 0], [h, h, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: Math.round(0.3 * l * (v.halo ?? 1) * 20) / 20, brut: 0.7 }); }
    if (l > 0.55) return;
  }
  // --- le ballon, l'iris, la pupille, l'éclat
  S(L, [0, 0, 0], [2 * R, 2 * R, 2 * R], BLANC, "lisse", M);
  const I = tr(M, [0, 0, 0], [-(v.reg?.[1] ?? 0), v.reg?.[0] ?? 0, 0], 1, "YXZ"), fe = borne(v.fenetre ?? 0), ci = v.iris ?? NOISETTE;
  if (k < 0.97) {
    S(L, [0, 0, 0.155], [0.46, 0.46, 0.46], ci, "lisse", I);
    if (fe < 0.02) { S(L, [0, 0, 0.252], [0.325, 0.325, 0.325], "#17120F", "lisse", I); S(L, [0.062, 0.075, 0.376], [0.082, 0.082, 0.05], "#FFFFFF", "lum", I, 1.05); S(L, [-0.05, -0.06, 0.392], [0.036, 0.036, 0.03], "#FFFFFF", "lum", I, 0.8); }
    else { S(L, [0, 0, 0.23], [0.3, 0.3, 0.3], "#17120F", "lisse", I); const w = 0.5 * mel(0.35, 1, fe); pq(L, [0, 0, 0.402], [w, w], texPapaRond(v.meteo ?? 0), { M: I, alpha: true, brut: 1.0 }); }
  }
  // --- la paupière de feutre : une calotte qui bascule du dessus vers l'avant
  { const a = mel(1.72, 0.14, k), p = mel(0.2, -0.03, k), b = mel(0.026, 0.09, k), q = R + b, dd = (q * q - R * R) / (2 * (q - p)), r2 = 2 * (q - dd), sh = l > 0 ? 1 - 0.25 * l : 1;
    const n: V3 = [0, Math.sin(a) * dd, Math.cos(a) * dd]; S(L, n, [r2 * sh, r2 * sh, r2 * sh], NUIT, "laine", M);
    // la couture claire du bord
    const n0: V3 = [0, Math.sin(a), Math.cos(a)], u: V3 = [0, -n0[2], n0[1]], rr = Math.sqrt(Math.max(0.01, R * R - p * p)) + 0.012;
    if (v.lettres !== false) for (let j = 0; j < 9; j++) { const w = mel(-1.15, 1.15, j / 8), c = Math.cos(w), s = Math.sin(w), f = p + 0.03; B(L, [s * rr, n0[1] * f + u[1] * c * rr, n0[2] * f + u[2] * c * rr], [0.05, 0.016, 0.016], "#8FA6EE", "tissu", M, [0, 0, 0]); }
    if (v.i === 0) { const z = (x: number): V3 => { const W = 0.62; const h = q + 0.004; return [x * 0.1, (n0[1] * Math.cos(W) + u[1] * Math.sin(W)) * h, (n0[2] * Math.cos(W) + u[2] * Math.sin(W)) * h]; }; const m = tr(M, z(1.0), [-a + 0.62 + 0.0, 0, 0.12]); B(L, [0, 0, 0], [0.19, 0.15, 0.02], "#C8553A", "tissu", m); B(L, [0, 0.0, 0.006], [0.19, 0.03, 0.02], "#F2D9A0", "tissu", m); B(L, [0.0, 0, 0.007], [0.03, 0.15, 0.02], "#F2D9A0", "tissu", m); for (const x of [-1, 1]) for (const y of [-1, 1]) B(L, [x * 0.09, y * 0.07, 0.012], [0.05, 0.012, 0.014], "#F6F0E0", "tissu", m, [0, 0, x * y * 0.7]); }
  }
  // --- « VU », en petites lettres sous la paupière
  if (v.lettres !== false && k < 0.6) { const q = tr(tr(M, [0, 0, 0], [0.8, 0, 0]), [0, 0, R + 0.004]), c = "#22305F";
    B(L, [-0.075, 0, 0], [0.022, 0.1, 0.012], c, "sans", q, [0, 0, 0.27]); B(L, [-0.045, 0, 0], [0.022, 0.1, 0.012], c, "sans", q, [0, 0, -0.27]);
    B(L, [0.028, 0.008, 0], [0.022, 0.086, 0.012], c, "sans", q); B(L, [0.088, 0.008, 0], [0.022, 0.086, 0.012], c, "sans", q); B(L, [0.058, -0.04, 0], [0.07, 0.022, 0.012], c, "sans", q); }
  if (v.i === 1) { const G = tr(M, [0, 0, 0.36]); for (let j = 0; j < 14; j++) { const w = (j * PI) / 7; B(L, [Math.cos(w) * 0.215, Math.sin(w) * 0.215, 0.03], [0.026, 0.105, 0.026], "#D8483A", "lisse", G, [0, 0, w]); } for (const x of [-1, 1]) B(L, [x * 0.29, 0.02, -0.12], [0.03, 0.03, 0.34], "#D8483A", "lisse", G, [0, x * 0.32, 0]); }
  if (v.larme) { const q = tr(tr(M, [0, 0, 0], [0.62, -0.42, 0]), [0, 0, R + 0.02]); S(L, [0, -0.02 * v.larme, 0], [0.1 * v.larme, 0.135 * v.larme, 0.07 * v.larme], "#7FC8FA", "lisse", q); S(L, [0.015, 0.012, 0.035 * v.larme], [0.026, 0.03, 0.02], "#FFFFFF", "lum", q, 0.9); }
  // --- deux petites pattes (elles restent d'aplomb quand il lève les yeux)
  const po = v.pose ?? 1, ph = v.phase;
  for (const s of [-1, 1]) {
    const w = ph === undefined ? 0 : Math.sin(ph + (s > 0 ? PI : 0)), a = ph === undefined ? (1 - po) * 0.25 : 0.55 * w, h = ph === undefined ? 0 : 0.05 * Math.max(0, Math.cos(ph + (s > 0 ? PI : 0)));
    const J = tr(base, [s * 0.12, -0.3 + h, 0.02], [a, 0, s * (1 - po) * 0.18]);
    Y(L, [0, -0.08, 0], [0.055, 0.2, 0.055], NUIT2, "tissu", J); S(L, [0, -0.185, 0.045], [0.14, 0.08, 0.2], NUIT, "laine", J);
  }
}
/** Hauteur du centre d'un « vu » posé sur une surface à `y`. */
export const surSol = (y: number, e: number): number => y + 0.525 * e;
/** Se tourner vers un point : lacet et tangage. */
export function vers(p: V3, c: V3): { ry: number; rx: number } { const dx = c[0] - p[0], dy = c[1] - p[1], dz = c[2] - p[2]; return { ry: Math.atan2(dx, dz), rx: -Math.atan2(dy, Math.hypot(dx, dz)) }; }

// ------------------------------------------------------------------ Samir : cheveux en brosse, casque autour du cou
export function brosse(L: ListeO, sq: Sq, c = "#17151C"): void { for (let i = 0; i < 20; i++) { const x = -0.32 + 0.16 * (i % 5), z = 0.32 - 0.2 * Math.floor(i / 5); B(L, [x, 1.02, z], [0.13, 0.17, 0.15], i % 3 ? c : "#26232E", "mat", sq.tete, [(z - 0.05) * 0.5, 0, -x * 0.6]); } }
export function casqueCou(L: ListeO, sq: Sq, c = "#F4F1EA"): void {
  const M = sq.torse; for (const s of [-1, 1]) { Y(L, [s * 0.3, 0.88, 0.31], [0.3, 0.13, 0.3], c, "lisse", M, [1.25, 0, s * 0.35]); Y(L, [s * 0.305, 0.875, 0.39], [0.2, 0.05, 0.2], "#2456D6", "lisse", M, [1.25, 0, s * 0.35]); B(L, [s * 0.42, 0.98, 0.0], [0.07, 0.08, 0.52], "#2A2C36", "lisse", M, [0.12, 0, 0]); }
  B(L, [0, 1.02, -0.3], [0.86, 0.08, 0.08], "#2A2C36", "lisse", M);
}
/** Téléphone dans la paume `M` (dos vers +z local) ; `lum` : l'écran éclaire. */
export function telephone(L: ListeO, M: M4, lum = 0.8, c = "#22242E"): void { B(L, [0, 0, 0], [0.24, 0.42, 0.045], c, "lisse", M); B(L, [0, 0, -0.026], [0.205, 0.37, 0.01], "#CFE2FF", "lum", M, undefined, lum); B(L, [-0.06, 0.14, 0.026], [0.07, 0.07, 0.012], "#4A4E5C", "lisse", M); }
export function cuillere(L: ListeO, M: M4, lait: number): void { Y(L, [0, 0.02, 0.16], [0.028, 0.5, 0.028], "#D8DCE4", "metal", M, [PI / 2, 0, 0]); S(L, [0, 0.02, 0.46], [0.15, 0.05, 0.2], "#D8DCE4", "metal", M); if (lait > 0) { S(L, [0, 0.045, 0.46], [0.125, 0.05, 0.17], "#FFFDF6", "lisse", M); Y(L, [0.02, 0.08, 0.48], [0.055, 0.03, 0.055], "#F0B040", "mat", M, [0.4, 0, 0.3]); Y(L, [-0.02, 0.08, 0.42], [0.05, 0.03, 0.05], "#E0673A", "mat", M, [-0.3, 0, 0.2]); } }

// ------------------------------------------------------------------ Le père : gilet orange, mains larges, casque de chantier, neige
export function gilet(L: ListeO, sq: Sq, w = 1.1): void {
  const M = sq.torse, o = "#FF7A1A", g = "#E9EEF0";
  B(L, [0, 0.49, 0], [0.98 * w, 0.9, 0.58 * w], o, "tissu", M);
  for (const y of [0.22, 0.47]) B(L, [0, y, 0], [0.995 * w, 0.1, 0.595 * w], g, "lisse", M);
  for (const s of [-1, 1]) { B(L, [s * 0.27, 0.72, 0], [0.11, 0.46, 0.594 * w], g, "lisse", M); B(L, [s * 0.36, 0.955, 0], [0.22, 0.06, 0.5], o, "tissu", M); }
  B(L, [0, 0.49, 0.292 * w], [0.028, 0.9, 0.016], "#8A4210", "mat", M);
  for (const k of [sq.coudeG, sq.coudeD]) B(L, [0, -0.45, 0.012], [0.38, 0.2, 0.37], "#BE8258", "peau", k); // des mains larges
}
export function casqueChantier(L: ListeO, sq: Sq, neige = 0): void { const M = sq.tete; S(L, [0, 0.84, -0.02], [1.02, 0.62, 1.04], "#FFC72E", "lisse", M); B(L, [0, 0.82, 0.4], [0.86, 0.05, 0.36], "#F2B51E", "lisse", M, [0.1, 0, 0]); Y(L, [0, 0.83, -0.02], [1.1, 0.06, 1.1], "#F2B51E", "lisse", M); B(L, [0, 1.13, -0.02], [0.14, 0.06, 0.8], "#F2B51E", "lisse", M); if (neige) S(L, [0, 1.07, -0.04], [0.76, 0.26 * neige, 0.78], "#FFFFFF", "neige", M); }
export function neigeEpaules(L: ListeO, sq: Sq, k: number): void { const M = sq.torse; for (const s of [-1, 1]) { S(L, [s * 0.48, 1.0, 0], [0.52, 0.2 * k, 0.56], "#FFFFFF", "neige", M); S(L, [s * 0.68, 0.98, 0.02], [0.4, 0.18 * k, 0.46], "#F4F8FF", "neige", M); } }
/** Gamelle en métal : boîte ronde, couvercle, anse ; `ouverte` : on voit le repas. */
export function gamelle(L: ListeO, M: M4, ouverte = false, plein = true): void {
  Y(L, [0, 0.13, 0], [0.5, 0.26, 0.5], "#C9CFD6", "metal", M); Y(L, [0, 0.255, 0], [0.53, 0.03, 0.53], "#E4E8EC", "metal", M);
  for (const s of [-1, 1]) B(L, [s * 0.27, 0.2, 0], [0.04, 0.1, 0.1], "#8A9098", "metal", M);
  if (ouverte) { Y(L, [0, 0.262, 0], [0.44, 0.02, 0.44], plein ? "#E8C98A" : "#B8BEC6", "mat", M); if (plein) { S(L, [0.07, 0.28, 0.05], [0.16, 0.09, 0.14], "#D8573A", "lisse", M); S(L, [-0.09, 0.28, 0.02], [0.13, 0.08, 0.13], "#7FA84A", "mat", M); S(L, [0.01, 0.28, -0.1], [0.12, 0.08, 0.1], "#E8A23A", "mat", M); } }
  else { Y(L, [0, 0.3, 0], [0.5, 0.07, 0.5], "#D8DDE2", "metal", M); S(L, [0, 0.35, 0], [0.1, 0.07, 0.1], "#8A9098", "metal", M); for (const s of [-1, 1]) B(L, [s * 0.25, 0.4, 0], [0.03, 0.34, 0.04], "#8A9098", "metal", M, [0, 0, s * 0.18]); Y(L, [0, 0.58, 0], [0.06, 0.4, 0.06], "#7A4E30", "bois", M, [0, 0, PI / 2]); }
}
/** Bonnet de bain et chaussons (la douche). */
export function bonnetBain(L: ListeO, sq: Sq): void { const M = sq.tete; S(L, [0, 0.8, -0.05], [1.04, 0.72, 1.02], "#FF9EC0", "lisse", M); Y(L, [0, 0.77, -0.04], [1.03, 0.07, 1.01], "#FFFFFF", "lisse", M); for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 0.86 + 0.2 * ((i * 7) % 5) / 5, r = 0.51 * Math.sqrt(Math.max(0.05, 1 - ((y - 0.8) / 0.36) ** 2)); S(L, [Math.sin(a) * r, y, -0.05 + Math.cos(a) * r * 0.98], [0.1, 0.1, 0.1], "#FFFFFF", "lisse", M); } }
export function chaussons(L: ListeO, sq: Sq, peau: string): void { for (const [g, p] of [[sq.genouG, sq.piedG], [sq.genouD, sq.piedD]] as Array<[M4, M4]>) { B(L, [0, -0.2, 0.005], [0.405, 0.34, 0.425], peau, "peau", g); B(L, [0, -0.045, 0.08], [0.49, 0.12, 0.42], "#4FB8C8", "laine", p); B(L, [0, -0.09, 0.3], [0.45, 0.06, 0.24], "#4FB8C8", "laine", p); } }
/** Trottinette (repère : milieu du plateau au sol, avant vers +z). */
export function trottinette(L: ListeO, M: M4, roule = 0): void {
  bx(L, [0, 0.2, 0], [0.34, 0.07, 1.3], "#2FB3A6", "tole", undefined, M, undefined, "trottinette"); B(L, [0, 0.24, 0.0], [0.28, 0.015, 1.1], "#2A2E38", "mat", M);
  for (const z of [-0.68, 0.72]) { Y(L, [0, 0.16, z], [0.32, 0.09, 0.32], "#22242C", "mat", M, [0, 0, PI / 2]); Y(L, [0, 0.16, z], [0.15, 0.1, 0.15], "#F2C040", "lisse", M, [roule, 0, PI / 2]); }
  Y(L, [0, 0.98, 0.62], [0.08, 1.66, 0.08], "#C8CCD4", "metal", M, [-0.08, 0, 0]); Y(L, [0, 1.78, 0.55], [0.07, 0.84, 0.07], "#22242C", "mat", M, [0, 0, PI / 2]);
}
/** Le cartable rouge posé debout ; `ouv` 0..1 = le rabat se lève. */
export function cartable(L: ListeO, M: M4, ouv: number): void {
  const c = "#D8452F"; bx(L, [0, 0.42, 0.14], [0.96, 0.84, 0.07], c, "cuir", undefined, M, undefined, "cartable"); bx(L, [0, 0.42, -0.2], [0.96, 0.84, 0.07], nuance(c, 0.85), "cuir", undefined, M, undefined, "cartable");
  for (const s of [-1, 1]) bx(L, [s * 0.46, 0.42, -0.03], [0.07, 0.84, 0.32], nuance(c, 0.92), "cuir", undefined, M, undefined, "cartable"); B(L, [0, 0.04, -0.03], [0.96, 0.08, 0.36], nuance(c, 0.7), "cuir", M);
  const R = tr(M, [0, 0.85, -0.22], [mel(0, -2.0, ouv), 0, 0]); B(L, [0, 0.02, 0.2], [1.0, 0.06, 0.42], nuance(c, 1.1), "cuir", R); B(L, [0, -0.12, 0.405], [1.0, 0.32, 0.05], nuance(c, 1.1), "cuir", R); for (const s of [-1, 1]) B(L, [s * 0.28, -0.24, 0.42], [0.1, 0.12, 0.05], "#F2C040", "metal", R);
  for (const s of [-1, 1]) B(L, [s * 0.28, 0.4, 0.185], [0.1, 0.12, 0.03], "#F2C040", "metal", M); B(L, [0, 0.2, 0.185], [0.62, 0.24, 0.03], nuance(c, 0.88), "cuir", M);
}
export function barquette(L: ListeO, p: V3, n = 13): void {
  const M = tr(null, p, [0, 0.2, 0]); B(L, [0, 0.09, 0], [0.42, 0.18, 0.3], "#F4F0E4", "papier", M); B(L, [0, 0.185, 0], [0.48, 0.03, 0.36], "#E8503A", "papier", M);
  for (let i = 0; i < n; i++) B(L, [-0.16 + 0.08 * (i % 5), 0.24 + 0.02 * ((i * 3) % 4), -0.08 + 0.08 * Math.floor(i / 5)], [0.045, 0.24, 0.045], i % 2 ? "#FFC93E" : "#F2B02E", "mat", M, [0.35 * Math.sin(i * 2.1), i, 0.4 * Math.cos(i * 1.7)]);
}
/** Le petit père peint (très loin, dans une fenêtre de l'autre côté) : réexporté pour les lieux. */
export { texVisagePapa };
export type Tex = THREE.Texture;
export { pt };
