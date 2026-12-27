/** LE DERNIER PRÉNOM — ESSAI DE L'ENTRAÎNEMENT : l'escalier, les seaux, l'eau, la craie, le balai, l'assiette. PUR, fonctions de T (secondes de l'essai). */
import { nuance } from "../atelier/decors";
import { bx, cy, liste, sp, tube, type ListeO } from "../atelier/dessin";
import type { LieuAtelier } from "../atelier/longue";
import type { Eclairage } from "../atelier/Scene";
import { personnage, type ActeurM } from "../atelier/persos";
import { PI, alea, borne, k01, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { add, anneau, av, choc, etoile, gravats, rayons, sub, trainee } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import { eclabousse, goutte, onde } from "./combat1-decor";
import { contour, miroir } from "./encre";
import { E, MARCHES, MP, MX, MY, PE, PLATP, POING, SAISIE, TRAITS, U, balai, enCage, etage, jour, mael, mamie, metre, presents, solEsc } from "./entrainement";
import { ORANGE_PRENOM, etincelles, lueur, mot, prenom, type Cam3 } from "./neon";
import { ombre } from "./ombre";
import { surTete } from "./persos";
import { CYAN, NUIT, ROSE, pluie } from "./rue";
import { CITERNE, HC, RC, YC, citerne, linge, lumiereToit, toitFixe, trait } from "./toit";

export const TRAIN0 = 200;
const TONS = ["#5E78D6", "#43579E", "#8EA2E6"];
export const CHOCS: Array<[number, V3, number, string]> = [[E.c21, POING, 0.7, "#FFFFFF"], ...E.c26.map((t, i): [number, V3, number, string] => [t, POING, 1.0 + 0.25 * i, "#FFB050"]), [E.c30, POING, 2.6, "#FFB050"], [E.b45, [0.1, 2.35, 0.3], 0.9, "#FFD21E"], [E.b70, [0.1, 2.35, 0.3], 0.9, "#FFD21E"], [E.prise, SAISIE, 1.3, "#FFB050"]];
/** 0..1 : la tôle se creuse de jour en jour. */
export const bosse = (T: number): number => (T < E.f26 ? (T > E.c21 ? 0.06 : 0) : E.c26.reduce((s, t) => s + (T > t ? 0.2 : 0), 0.12) + (T > E.c30 ? 0.5 : 0));

// ------------------------------------------------------------------ La cage d'escalier
let memo: ListeO | null = null;
function cageFixe(): ListeO {
  if (memo) return memo; const L = liste(), haut = MY * MARCHES, xT = MX * (MARCHES + 1);
  bx(L, [-3, -0.15, 0], [6.4, 0.3, 4.4], "#4A5CB0", "mouille", undefined, null, undefined, "sol"); bx(L, [xT + 2.6, haut - 0.15, 0], [6.2, 0.3, 4.4], "#4A5CB0", "mouille", undefined, null, undefined, "palier"); bx(L, [xT + 2.6, haut - 0.55, 1.9], [6.2, 0.5, 0.3], "#26357C", "beton", undefined, null, undefined, false);
  for (let i = 1; i <= MARCHES; i++) { const x = MX * i + MX / 2; bx(L, [x, (MY * i) / 2 - 0.5, 0], [MX, MY * i + 1.0, 2.5], i % 2 ? "#3C4FA4" : "#4558B2", "beton", undefined, null, undefined, "marche"); bx(L, [x - MX / 2 + 0.05, MY * i - 0.02, 0], [0.12, 0.06, 2.52], "#FFD36A", "sans", undefined, null, undefined, false); }
  // le mur du fond : briques peintes, une bande claire qui suit la pente, une plinthe
  bx(L, [3, 4.5, -1.75], [26, 13, 0.4], "#2C3E94", "brique", undefined, null, undefined, "mur"); const a = Math.atan2(MY, MX), l = Math.hypot(xT, haut); bx(L, [xT / 2 + 0.1, haut / 2 + 0.95, -1.52], [l, 0.16, 0.05], "#FFFFFF", "sans", [0, 0, a], null, undefined, false); bx(L, [xT / 2 + 0.1, haut / 2 + 0.75, -1.52], [l, 0.1, 0.05], "#FF6A14", "sans", [0, 0, a], null, undefined, false);
  tube(L, [0.4, 1.15, -1.25], [xT, haut + 1.15, -1.25], 0.09, "#B9C6F2", "metal"); tube(L, [xT, haut + 1.15, -1.25], [xT + 5, haut + 1.15, -1.25], 0.09, "#B9C6F2", "metal"); for (let i = 0; i <= 6; i++) { const x = 0.6 + i * 1.05, y = MY * (x / MX) - 0.1; tube(L, [x, y, -1.25], [x, y + 1.05, -1.25], 0.05, "#7E93DC", "metal"); }
  for (const x of [-3.6, xT + 3.0]) { const y = x < 0 ? 0 : haut; bx(L, [x, y + 1.35, -1.5], [1.6, 2.7, 0.12], "#C8463C", "tole", undefined, null, undefined, false); bx(L, [x, y + 1.35, -1.53], [1.84, 2.94, 0.08], "#1B2766", "sans", undefined, null, undefined, false); bx(L, [x + 0.55, y + 1.3, -1.4], [0.1, 0.26, 0.08], "#FFD27A", "metal", undefined, null, undefined, false); }
  for (const x of [1.6, 6.4]) { const y = x < 3 ? 3.7 : 6.4; bx(L, [x, y, -1.5], [0.9, 0.22, 0.2], "#FFE9B8", "lum", undefined, null, 1.7, false); bx(L, [x, y + 0.14, -1.5], [1.0, 0.1, 0.26], "#1B2766", "sans", undefined, null, undefined, false); }
  for (const [x, c] of [[-1.2, "#35C6E8"], [7.5, "#FF6FA8"]] as const) { const y = x < 0 ? 2.6 : haut + 2.3; bx(L, [x, y, -1.52], [1.5, 1.7, 0.06], "#1B2766", "sans", undefined, null, undefined, false); bx(L, [x, y, -1.5], [1.3, 1.5, 0.06], c, "lum", undefined, null, 0.55, false); bx(L, [x, y, -1.46], [0.06, 1.5, 0.05], "#1B2766", "sans", undefined, null, undefined, false); bx(L, [x, y, -1.46], [1.3, 0.06, 0.05], "#1B2766", "sans", undefined, null, undefined, false); }
  tube(L, [-0.4, 7, -1.4], [-0.4, 0, -1.4], 0.14, "#5A70C4", "tole"); tube(L, [xT + 0.9, 9, -1.4], [xT + 0.9, haut, -1.4], 0.1, "#5A70C4", "tole"); bx(L, [-2.2, 0.35, -1.1], [0.9, 0.7, 0.6], "#8A5A3C", "bois", undefined, null, undefined, "caisse"); bx(L, [-2.1, 0.9, -1.1], [0.6, 0.4, 0.5], "#B87A4E", "bois", undefined, null, undefined, false);
  return (memo = L);
}
// ------------------------------------------------------------------ Les seaux
/** Un seau : `p` = le fond, posé ; `M` éventuel pour un seau qui tombe ; `eau` 0..1. */
export function seau(L: ListeO, M: M4, eau: number, T: number, anse: number): void {
  for (let i = 0; i < 4; i++) cy(L, [0, 0.06 + 0.115 * i, 0], [0.4 + 0.035 * i, 0.12, 0.4 + 0.035 * i], i === 2 ? "#FFFFFF" : "#E2573F", "tole", undefined, M, undefined, false); cy(L, [0, 0.47, 0], [0.56, 0.045, 0.56], "#FFD36A", "metal", undefined, M, undefined, false);
  if (eau > 0.03) cy(L, [0, 0.12 + 0.35 * eau, 0], [0.47, 0.02, 0.47], "#9ADCFF", "lum", [0.05 * Math.sin(T * 9), 0, 0.05 * Math.cos(T * 8)], M, 0.8, false); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI, b = ((i + 1) / 6) * PI; tube(L, pt(M, [0, 0.45 + anse * Math.sin(a), 0.26 * Math.cos(a)]), pt(M, [0, 0.45 + anse * Math.sin(b), 0.26 * Math.cos(b)]), 0.035, "#C9D6FF", "metal"); }
}
export const aLaMain = (L: ListeO, a: ActeurM, q: "mainG" | "mainD", eau: number, T: number, roule = 0): void => { const p = ou(a, q); seau(L, tr(null, [p[0], p[1] - 0.86, p[2] + (q === "mainG" ? -0.08 : 0.08)], [0.04 * Math.sin(T * 9 + (q === "mainG" ? 1 : 0)), 0, roule]), eau, T, 0.4); };
function lesSeaux(L: ListeO, T: number): void {
  const m = mael(T);
  if (T < E.p9) { if (T < E.bute) { for (const q of ["mainG", "mainD"] as const) aLaMain(L, m, q, 0.9, T); return; } for (const [z, g] of [[-0.6, 1], [0.6, 2]] as const) { const v = T - E.bute, x = mel(3.4, -2.2 - 0.6 * g, k01(v, 0.02, 0.85 + 0.12 * g)), y = solEsc(Math.max(0, x)) + 0.26 + 0.55 * Math.abs(Math.sin(v * 9 + g)) * Math.max(0, 1 - v); seau(L, tr(null, [x, y, z], [PI / 2 * 0.15, 0, 1.6 + v * 9 * Math.max(0, 1 - 0.5 * v)]), 0, T, 0.18); } return; }
  if (T < E.p20) { if (T < E.assis) { for (const q of ["mainG", "mainD"] as const) aLaMain(L, m, q, 0.6, T); if (T > E.p9 + 0.1) for (let j = 0; j < 5; j++) { const v = (T * 2.2 + alea(j)) % 1; goutte(L, add(ou(m, "mainD"), [0.2 * alea(j * 3) - 0.1, -0.4 - 0.9 * v * v, 0.25]), [0, -1, 0], 0.05, 0.8); } return; } for (const z of [-0.78, 0.98]) seau(L, tr(null, [MX * 4 + 0.24, MY * 4, z], undefined), 0.35, T, 0.1); return; }
  for (const q of ["mainG", "mainD"] as const) aLaMain(L, m, q, 1, T, T < E.haut ? 0 : 0.12 * Math.exp(-(T - E.haut) * 4) * Math.sin(T * 30));
}
/** L'eau qui redescend l'escalier sans lui. */
function cascade(L: ListeO, T: number): void {
  const u = T - E.bute; if (u <= 0 || T > E.p9) return; for (let i = 0; i < 110; i++) { const q = i * 5 + 3, t = u - 0.35 * alea(q); if (t < 0) continue; const x = 3.3 + 0.7 * alea(q + 1) - (3.2 + 1.8 * alea(q + 2)) * t, z = 2.0 * (alea(q + 3) - 0.5), y = solEsc(Math.max(0, x)) + 0.05 + 0.35 * Math.abs(Math.sin((x * PI) / MX)) * (0.4 + alea(q + 4)); if (x < -5) continue; const r = 0.05 + 0.1 * alea(q + 5); if (i % 2) sp(L, [x, y, z], [r * 1.5, r, r], i % 4 === 1 ? "#CDEBFF" : "#8FCBFF", "verre"); else goutte(L, [x, y, z], [-1, -0.6, 0], 0.06, 1); }
  for (let i = 0; i <= 6; i++) { const x = MX * (i + 0.5), k = k01(u, 0.1 + 0.09 * (6 - i), 0.25 + 0.09 * (6 - i)); if (k > 0) bx(L, [x, solEsc(x) + 0.02, 0], [MX, 0.03, 2.3 * k], "#9ADCFF", "verre", undefined, null, undefined, false); } const f = borne((u - 0.75) / 0.6); if (f > 0) cy(L, [-1.6, 0.02, 0], [4.4 * f, 0.02, 2.6 * f], "#9ADCFF", "verre", undefined, null, undefined, false); eclabousse(L, [3.5, 1.6, 0], u, 22, 3.4, 91); for (let j = 0; j < 4; j++) eclabousse(L, [2.4 - 0.8 * j, solEsc(Math.max(0, 2.4 - 0.8 * j)), 0.3], u - 0.3 - 0.14 * j, 12, 2.4, 95 + j);
}
/** Jour 30 : l'eau saute par-dessus bord, puis elle retombe sur lui. */
function geyser(L: ListeO, T: number): void {
  const u = U(T) - E.c30; if (u <= 0 || T > E.m4) return; const [x, , z] = CITERNE, y0 = YC + HC + 0.7;
  for (let i = 0; i < 130; i++) { const q = i * 7 + 5, t = u - 0.06 - 0.12 * alea(q); if (t < 0) continue; const a = 2 * PI * alea(q + 1), v = 1.4 + 3.6 * alea(q + 2), h = 4.5 + 5.5 * alea(q + 3), p: V3 = [x - 1.0 * alea(q + 6) + Math.cos(a) * v * t - 2.2 * t, y0 + h * t - 8.5 * t * t, z + Math.sin(a) * v * t]; if (p[1] < 0.05) continue; const r = (0.1 + 0.3 * alea(q + 4)) * (1 - 0.4 * t); if (i % 3) sp(L, p, [r, r * 1.25, r], i % 2 ? "#CDEBFF" : "#8FCBFF", "verre"); else goutte(L, p, [-1, h - 17 * t, 0], 0.08, 1); }
  for (let j = 0; j < 9; j++) eclabousse(L, [x - 2.4 - 1.6 * alea(j * 3), 0, z + 2.4 * (alea(j * 5) - 0.4)], u - 0.62 - 0.05 * j, 10, 2.2, 60 + j);
}
/** Le bandeau : une bande de tissu nouée derrière la tête. */
function bandeau(L: ListeO, a: ActeurM, T: number): void { const M = (a.sq as unknown as { tete: M4 }).tete; bx(L, [0, 0.5, 0.0], [0.94, 0.25, 0.94], "#F4F1EA", "tissu", undefined, M, undefined, false); bx(L, [0, 0.5, 0.475], [0.95, 0.06, 0.02], "#D9D2C2", "tissu", undefined, M, undefined, false); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [s * (0.08 + 0.04 * i), 0.46 - 0.13 * i, -0.52 - 0.05 * i], [0.13, 0.16, 0.05], i % 2 ? "#E8E2D4" : "#F4F1EA", "tissu", [0.3 + 0.1 * Math.sin(T * 6 + i), 0, s * 0.2], M, undefined, false); }
function leBalai(L: ListeO, T: number): void { const { h, d } = balai(T), a = add(h, d, -0.62), b = add(h, d, 0.98); tube(L, a, b, 0.075, "#C8874A", "bois"); tube(L, add(h, d, 0.92), add(h, d, 1.02), 0.2, "#E2573F", "tissu"); const n: V3 = Math.abs(d[1]) > 0.8 ? [0, 0, 1] : [-d[2], 0, d[0]]; for (let i = -3; i <= 3; i++) tube(L, add(add(h, d, 1.0), n, 0.045 * i), add(add(h, d, 1.36), n, 0.075 * i), 0.075, i % 2 ? "#FFD36A" : "#F2B93A", "laine"); }
function lAssiette(L: ListeO, T: number): void { if (T < E.fin1) return; const pose = T >= E.assiette - 0.02, p: V3 = pose ? [PLATP[0], 0.045, PLATP[2]] : (() => { const q = ou(mamie(T)!, "mainD"); return [q[0], q[1] - 0.05, q[2]] as V3; })(); const M = tr(null, p, pose ? undefined : [0.25, 0, 0]); cy(L, [0, 0, 0], [0.62, 0.05, 0.62], "#F4F1EA", "lisse", undefined, M, undefined, false); cy(L, [0, 0.03, 0], [0.98, 0.04, 0.98], "#FFFFFF", "lisse", undefined, M, undefined, false); cy(L, [0, 0.045, 0], [0.9, 0.03, 0.9], "#3E6BE0", "lisse", undefined, M, undefined, false); cy(L, [0, 0.055, 0], [0.8, 0.03, 0.8], "#FFFFFF", "lisse", undefined, M, undefined, false); }

export function matiere(T: number): ListeO {
  const L = liste(); if (enCage(T)) return L; const v = U(T) - E.c30, s = Math.max(0, ...CHOCS.slice(0, 5).map(([t, , f]) => (T > t && T < t + 1 ? (f / 2.6) * Math.exp(-(T - t) * 5) : 0))); citerne(L, -1, T, s * 1.6, T >= E.f21 && T < E.e45 ? bosse(T) : T >= E.e45 ? 1 : 0);
  if (v > 0 && T < E.e45) { etoile(L, tr(null, [POING[0] - 0.9, 0.018, POING[2]], [-PI / 2, 0, 0]), 1.6, borne(v / 0.07), 71, { n: 10, e: 0.06 }); gravats(L, [POING[0] - 0.6, 0.15, POING[2]], T - E.c30, { n: 14, v: 3, dir: [-1.5, 3, 0.5], e: 0.16, g: 700, reste: 8, tons: TONS }); } return L;
}
export function effets(T: number, cam: Cam3): ListeO {
  const L = liste(), G = liste(), P = presents(T), m = P[0], y = mamie(T), cage = enCage(T); for (const a of P) personnage(G, a, T);
  for (const X of [G, L]) { if (cage) lesSeaux(X, T); if (T >= E.e45 && T < E.fin1) { bandeau(X, m, T); leBalai(X, T); } lAssiette(X, T); } contour(L, G, cam); if (!cage) miroir(L, G);
  if (cage) { // le numéro de l'étage, peint sur le mur ; l'ombre, qui traîne sur les marches, n'est pas mesurée ici
    mot(L, tr(null, T < E.p9 ? [0.9, 4.1, -1.5] : T < E.p20 ? [0.75, 3.35, -1.5] : [2.4, 5.0, -1.5], undefined, 2.2), String(etage(T)), { c: "#FFFFFF", lum: 0.85, ep: 0.2, halo: 0.2 }); cascade(L, T); prenom(L, m, "MAËL", T, cam, { c: ORANGE_PRENOM, dy: surTete("mael") });
    if (T > E.p20 && T < E.haut) trainee(L, mael, T, { n: 2, dt: 0.05, c: "#FF9A50" }); if (T > E.p9 && T < E.p20) { const h = ou(m, "tete"); for (let i = 0; i < 6; i++) { const v = (T * 1.5 + alea(i * 7)) % 1; goutte(L, add(h, [0.5 * (alea(i) - 0.5), 0.3 - 0.9 * v * v, 0.5]), [0, -1, 0], 0.05, 0.9 * (1 - v)); } }
    if (T > E.haut + 0.1) { const v = T - E.haut - 0.1; for (const q of ["mainG", "mainD"] as const) if (v < 0.5) anneau(L, add(ou(m, q), [0, -0.38, 0]), [0, 1, 0], v, { r: 0.5, d: 0.45, e: 0.03, c: "#9ADCFF" }); etincelles(L, add(ou(m, "tete"), [0, 0.6, 0]), v, 0, "#FFD36A", 14, 1.2); } return L;
  }
  linge(L, T, Math.max(0, ...CHOCS.map(([t, , f]) => (T > t && T < t + 0.9 ? (f / 3) * Math.exp(-(T - t) * 4) : 0)))); /* le grand compteur reste éteint : le jour est déjà affiché à l'écran */ ombre(L, m, T, metre(T), { c: "#FF8A2A" }); if (y) ombre(L, y, T, 0.3, { c: "#FFD21E" });
  // la craie : les traits d'avant restent
  for (const [d, t0, txt] of TRAITS) if (T > t0) { const vieux = T > t0 + 1.2 || (d > metre(T) + 0.5 && T > t0 + 0.9); trait(L, MP, d, k01(T, t0, t0 + (d === 9 ? 0.6 : 0.25)), txt, { c: vieux ? "#C9D3FF" : "#FFFFFF", e: vieux ? 0.55 : 1, t: d === 9 ? 0.62 : 0.52 }); }
  const large = T < E.p1 || T >= E.fin1; prenom(L, m, "MAËL", T, cam, { c: ORANGE_PRENOM, dy: surTete("mael") }); if (y && (large || T >= E.m6)) prenom(L, y, "MAMIE", T, cam, { c: "#FFD21E", dy: surTete("mamie") }); pluie(L, T, cam, { n: 420, l: 0.8, k: 0.8, vent: [-0.14, 0, 0.05], v: 22 });
  geyser(L, T); if (T > E.c21 && T < E.f26) { const p = ou(m, "mainD"); for (let i = 0; i < 5; i++) { const v = (T * 3 + i / 5) % 1; bx(L, add(p, [0.4 * Math.cos(i * 1.3) * (0.5 + v), 0.25 + 0.3 * v, 0.4 * Math.sin(i * 1.3) * (0.5 + v)]), [0.05, 0.16, 0.05], "#FF4A4A", "lum", [0, 0, 0.6 * Math.cos(i * 1.3)], null, 1.3 * (1 - v), false); } }
  if (T > E.f26 && T < E.c30) trainee(L, mael, T, { n: 2, dt: 0.035, c: "#FF9A50" }); if (T > E.a70 - 0.1 && T < E.c88 + 0.1) trainee(L, mael, T, { n: 2, dt: 0.04, c: "#FF9A50" });
  // le « ting » : la seule chose qu'il entende
  if (y) for (const t of [E.t45, E.t70, E.t88]) { const v = T - t, p: V3 = [1.34, 1.42, 0.5]; if (v > 0 && v < 0.7) { for (const d of [0, 0.12, 0.24]) if (v > d) anneau(L, p, sub(cam.pos, p), v - d, { r: 2.6, d: 0.6, e: 0.035, c: "#9ADCFF" }); lueur(L, p, cam.pos, 1.0, Math.exp(-v * 6), "#9ADCFF"); } }
  for (const [t, p, f, c] of CHOCS) { const v = T - t; if (v < 0 || v > 0.8 || (t < E.e45) !== (T < E.e45) || (t < E.f30 && T >= E.f30)) continue; if (v < 0.1) rayons(L, cam, p, { n: Math.round(10 + 9 * f), g: Math.round(t * 30), r: 0.05 + 0.07 * f, l: 0.18 + 0.2 * f, e: 0.007 + 0.004 * f, c: "#FFFFFF", lum: 1.4 }); lueur(L, p, cam.pos, 1.0 + 0.8 * f, 1.1 * Math.exp(-v * 9), c); const u = U(T); if (u > t && f > 0.95) { if (f < 2) anneau(L, p, [1, 0, 0.2], u - t, { r: 0.8 + 1.2 * f, d: 0.45, e: 0.03 + 0.03 * f, c }); etincelles(L, p, u, t, c, Math.round(8 + 5 * f), 1.2 + 0.4 * f); } if (f > 2) { for (const h of [0.5, 1.5, 2.5]) anneau(L, [CITERNE[0], YC + h, CITERNE[2]], [0, 1, 0], v, { r: RC + 1.6, d: 0.5, e: 0.05, c: "#CDEBFF" }); onde(L, cam, u - t, [p[0] - 0.8, 0, p[2]], 5, 0.5, 0.5, 171); } }
  if (T > E.b45 && T < E.e70 || T > E.b70 && T < E.e88) { const h = ou(m, "tete"), v = T - (T < E.e70 ? E.b45 : E.b70); for (let i = 0; i < 4; i++) { const a = v * 7 + (i * PI) / 2; sp(L, add(h, [0.6 * Math.cos(a), 0.66, 0.6 * Math.sin(a)]), [0.13, 0.13, 0.13], "#FFD36A", "lum", undefined, null, 1.6); } }
  if (T > E.assiette && T < E.assiette + 0.6) { anneau(L, [PLATP[0], 0.08, PLATP[2]], [0, 1, 0], T - E.assiette, { r: 1.6, d: 0.5, e: 0.04, c: "#FFFFFF" }); lueur(L, [PLATP[0], 0.2, PLATP[2]], cam.pos, 1.1, Math.exp(-(T - E.assiette) * 6), "#FFFFFF"); }
  void av; void nuance; void PE; return L;
}
export function tremble(T: number): V3 { let r: V3 = [0, 0, 0]; for (const [t, , f] of CHOCS) r = add(r, choc(T, t, 0.05 + 0.12 * f, 0.14 + 0.12 * f)); return add(r, choc(T, E.bute + 0.22, 0.24, 0.35)); }
const CAGE: Eclairage = { ...NUIT, soleil: { ...NUIT.soleil, dir: [0.4, 0.8, 0.9], c: "#FFF0DC", i: 2.6, ombre: 0.55 }, hemi: ["#C0C8FF", "#5A5AB0", 1.25], lampes: [{ p: [1.6, 3.6, 0.8], c: "#FFD9A0", i: 110, dd: 16 }, { p: [6.4, 6.1, 0.8], c: "#FFD9A0", i: 110, dd: 16 }, { p: [-1.2, 2.6, 1.4], c: CYAN, i: 50, dd: 10 }, { p: [7.5, 5.4, 1.4], c: ROSE, i: 60, dd: 12 }] };
export function lumieres(T: number): Eclairage { if (enCage(T)) return CAGE; let e = 0, p: V3 = [0, 2, 1]; for (const [t, q, f] of CHOCS) if (T >= t && T < t + 0.4) { const k = f * 26 * Math.exp(-(T - t) * 8); if (k > e) { e = k; p = add(q, [-0.3, 0.2, 1.4]); } } return lumiereToit(T >= E.f21 && T < E.m4 ? 6 : T >= E.e45 && T < E.fin1 ? 0.8 : 1.5, e > 1 ? [{ p, c: "#FFB050", i: Math.round(e), dd: 14 }] : []); }
export const ENTRAINEMENT: LieuAtelier = { id: "entrainement", ou: (_d, T) => (enCage(T - TRAIN0) ? "cage" : "toit"), acteurs: (_d, T) => presents(T - TRAIN0), fixe: (d) => (String(d).endsWith("cage") ? cageFixe() : toitFixe()), mobile: (_d, T) => matiere(T - TRAIN0), effets: (_d, T, cam) => effets(T - TRAIN0, cam), lumiere: (_d, T) => lumieres(T - TRAIN0) };
