/**
 * LE DERNIER PRÉNOM — LE TOIT DE MAMIE TONNERRE : là où Maël s'entraîne (épisodes 2 et 3). PUR.
 *  Repère : x le long du toit (−15 à 14), z vers la caméra (parapet du fond en z = −6,2). L'enseigne NOUILLES est derrière, à droite : c'est elle qui couche les ombres vers la caméra.
 *  toitFixe()                      ce qui ne bouge jamais
 *  citerne(L, etat, choc, bosse)   la citerne : 0 entière, 1 crevée (les pattes restent, les tôles volent)
 *  linge(L, T, k)                  le linge qui claque ; ville(L, T, cam, jours)  l'horloge du quartier et son compte à rebours
 *  trait(L, m, k)                  un trait de craie au bout d'une ombre de `m` mètres
 */
import { nuance } from "../atelier/decors";
import { bx, cy, liste, sp, tube, type ListeO } from "../atelier/dessin";
import type { Eclairage, Lampe } from "../atelier/Scene";
import { PI, alea, mel, tr, type V3 } from "../fleurs/poses";
import { lance } from "../niveau99/combat";
import { enseigne, mot, type Cam3 } from "./neon";
import { CYAN, JAUNE, NUIT, ROSE, VERT, VIOLET } from "./rue";
import { LUMIERE } from "./ombre";

export const CITERNE: V3 = [9.4, 0, -0.6], RC = 1.75, HC = 3.0, YC = 1.15, PARAPET = -6.2, BORD_D = 13.6, BORD_G = -15;
let memo: ListeO | null = null;
export function toitFixe(): ListeO {
  if (memo) return memo; const L = liste();
  bx(L, [-0.7, -0.15, 1], [29.4, 0.3, 14.6], "#4A66C8", "mouille", undefined, null, undefined, "sol"); bx(L, [-0.7, -9.3, 1.2], [29, 18, 14.6], "#1A2766", "sans", undefined, null, undefined, false);
  for (let i = -7; i <= 6; i++) bx(L, [i * 2.1, 0.004, 1], [0.05, 0.008, 14.4], "#2B3E92", "sans", undefined, null, undefined, false); for (let i = -2; i <= 3; i++) bx(L, [-0.7, 0.004, i * 2.1], [29, 0.008, 0.05], "#2B3E92", "sans", undefined, null, undefined, false);
  // le grand cercle peint, usé : là où on se bat
  for (let i = 0; i < 44; i++) { if (alea(i * 7) < 0.14) continue; const a = (i / 44) * 2 * PI; bx(L, [3.9 * Math.cos(a), 0.007, 0.2 + 3.9 * Math.sin(a) * 0.92], [0.5, 0.01, 0.2], "#93A9F2", "sans", [0, PI / 2 - a, 0], null, undefined, false); }
  // parapets
  const mur = (p: V3, s: V3) => { bx(L, p, s, "#4256A8", "beton", undefined, null, undefined, "parapet"); bx(L, [p[0], p[1] + s[1] / 2 + 0.06, p[2]], [s[0] + 0.12, 0.13, s[2] + 0.12], "#6C82D2", "beton", undefined, null, undefined, false); };
  mur([-0.7, 0.45, PARAPET], [29.4, 0.9, 0.45]); mur([BORD_D, 0.45, 1], [0.45, 0.9, 14]); mur([BORD_G, 0.45, 1], [0.45, 0.9, 14]);
  // la cabane de l'escalier, sa porte et sa lampe
  bx(L, [-11.2, 1.75, -4.2], [3.6, 3.5, 3.2], "#33479C", "brique", undefined, null, undefined, "cabane"); bx(L, [-11.2, 3.6, -4.1], [4.1, 0.24, 3.7], "#5A70C4", "tole", undefined, null, undefined, false); bx(L, [-10.9, 1.3, -2.57], [1.45, 2.5, 0.1], "#C8463C", "tole", undefined, null, undefined, false); bx(L, [-10.9, 1.3, -2.54], [1.66, 2.72, 0.06], "#22306E", "sans", undefined, null, undefined, false); bx(L, [-10.38, 1.25, -2.48], [0.09, 0.24, 0.06], "#FFD27A", "metal", undefined, null, undefined, false); bx(L, [-10.9, 2.95, -2.45], [0.6, 0.16, 0.24], "#FFE3A8", "lum", undefined, null, 1.8, false);
  // le coin cuisine : le réchaud, la marmite, le tabouret
  bx(L, [-7.0, 0.42, -4.6], [2.3, 0.84, 1.0], "#8A5A3C", "bois", undefined, null, undefined, "etabli"); bx(L, [-7.0, 0.87, -4.6], [2.5, 0.08, 1.16], "#B87A4E", "bois", undefined, null, undefined, false); cy(L, [-7.4, 1.2, -4.6], [0.78, 0.6, 0.78], "#A9B5D2", "metal", undefined, null, undefined, false); cy(L, [-7.4, 1.52, -4.6], [0.84, 0.06, 0.84], "#7888B4", "metal", undefined, null, undefined, false); for (let i = 0; i < 4; i++) cy(L, [-6.45, 0.97 + 0.11 * i, -4.5], [0.42 - 0.01 * i, 0.12, 0.42 - 0.01 * i], i % 2 ? "#F4F1EA" : "#2E6FD0", "lisse", undefined, null, undefined, false);
  for (const s of [-1, 1]) cy(L, [-7.0 + s * 1.5, 1.6, -5.3], [0.09, 3.2, 0.09], "#5A70C4", "tole", undefined, null, undefined, false); for (let i = 0; i < 9; i++) bx(L, [-8.36 + 0.34 * i, 3.16 - 0.02, -4.75], [0.34, 0.08, 1.5], i % 2 ? "#FFFFFF" : "#E2573F", "tissu", [0.24, 0, 0], null, undefined, false); // un auvent rayé
  // l'antenne et les fils à linge
  cy(L, [12.3, 2.9, -5.2], [0.12, 5.8, 0.12], "#7E93DC", "metal", undefined, null, undefined, "antenne"); for (let i = 0; i < 5; i++) bx(L, [12.3, 3.7 + 0.42 * i, -5.2], [1.9 - 0.26 * i, 0.06, 0.06], "#9DB0EE", "metal", undefined, null, undefined, false); sp(L, [12.3, 5.86, -5.2], [0.14, 0.14, 0.14], "#FF4A4A", "lum", undefined, null, 2);
  for (const x of [-4.6, 1.9]) { cy(L, [x, 1.7, -4.9], [0.11, 3.4, 0.11], "#7E93DC", "metal", undefined, null, undefined, "poteau"); bx(L, [x, 3.3, -4.9], [0.09, 0.09, 0.9], "#7E93DC", "metal", undefined, null, undefined, false); }
  // des boîtes d'aération, des tuyaux
  for (const [x, z, w, h] of [[-12.6, 3.6, 1.6, 0.9], [12.2, -4.6, 1.8, 1.2]] as const) { bx(L, [x, h / 2, z], [w, h, 1.2], "#5A6DB8", "tole", undefined, null, undefined, "aeration"); for (let i = 0; i < 5; i++) bx(L, [x, 0.2 + (i * h) / 6, z + 0.61], [w * 0.8, 0.05, 0.03], "#22306E", "sans", undefined, null, undefined, false); }
  // l'enseigne : elle éclaire le toit de derrière
  for (const x of [5.4, 8.4, 11.4]) { tube(L, [x, 0.4, -6.9], [x, 7.2, -7.3], 0.12, "#33479C", "tole"); tube(L, [x, 0.6, -8.6], [x, 5.4, -7.4], 0.1, "#2A3A86", "tole"); } enseigne(L, tr(null, [8.4, 5.3, -7.2], [0, -0.16, 0], 1.12), "NOUILLES", JAUNE, { lum: 1.9, halo: 0.9 });
  // la ville : des tours proches, des tours loin
  const V = ["#FFD9A0", "#8FD0FF", "#FFB0D8", "#FFE7B8", "#6FB0FF"], T = ["#1E2C78", "#262F86", "#192563", "#2B2A78"], tour = (x: number, z: number, w: number, h: number, g: number, e: number): void => { const y = -14, t = T[Math.floor(alea(g) * 4)]; bx(L, [x, y + h / 2, z], [w, h, w * 0.8], t, "sans", undefined, null, undefined, false); bx(L, [x, y + h + 0.2, z], [w * 1.04, 0.4, w * 0.84], nuance(t, 1.3), "sans", undefined, null, undefined, false); const n = Math.floor(w / (1.7 * e)), m = Math.floor((h - 12) / (2.4 * e)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = g + i * 13 + j * 7; if (alea(q) < 0.52) continue; bx(L, [x + (i - (n - 1) / 2) * (w / n) * 0.92, y + h - 1.6 * e - j * 2.4 * e, z + w * 0.4 + 0.04], [0.9 * e, 1.3 * e, 0.08], V[Math.floor(alea(q + 2) * 5)], "lum", undefined, null, 0.5 + 0.35 * alea(q + 3), false); } };
  [[-25, -20, 9, 21], [-15.5, -23, 7, 27], [-7.5, -26, 8, 20.5], [13.5, -22, 8, 24], [22.5, -19, 8, 19.5], [31, -24, 9, 29], [-35, -16, 9, 26], [40, -14, 9, 22]].forEach(([x, z, w, h], i) => tour(x, z, w, h, 40 + i * 97, 1)); for (let i = 0; i < 22; i++) tour(-88 + 8.2 * i + 3 * alea(i * 3), -58 - 16 * alea(i * 5), 7.5 + 4 * alea(i * 7), 24 + 22 * alea(i * 11), 900 + i * 61, 1.5);
  enseigne(L, tr(null, [-15.5, 6.6, -19.9], undefined, 1.1), "JEUX", CYAN, { lum: 1.5 }); enseigne(L, tr(null, [13.6, 4.4, -18.5], undefined, 1.25), "PHOTO", ROSE, { lum: 1.5 }); enseigne(L, tr(null, [-25, 1.2, -16.2], undefined, 1.1), "RADIO", VERT, { lum: 1.3 }); enseigne(L, tr(null, [-7.5, 3.6, -22.6], undefined, 1.0), "LIVRES", VIOLET, { lum: 1.5 });
  // la tour de l'horloge : le compte à rebours y est écrit
  bx(L, [-3.2, 0, -44], [9, 48, 7], "#22317E", "sans", undefined, null, undefined, false); bx(L, [-3.2, 22, -44], [12, 11, 9], "#2B3C94", "sans", undefined, null, undefined, false); bx(L, [-3.2, 28.4, -44], [8, 2, 7], "#1E2C70", "sans", undefined, null, undefined, false); bx(L, [-3.2, 22, -39.4], [10.6, 8.6, 0.2], "#0B1140", "sans", undefined, null, undefined, false);
  return (memo = L);
}
/** Le compte à rebours, sur la tour. */
export function compte(L: ListeO, n: number): void { mot(L, tr(null, [-3.2, 22, -39.1], undefined, 6.2), String(n), { c: "#FFB84A", lum: 1.7, ep: 0.16, halo: 0.8 }); }
const TOLES = ["#5E7AD0", "#7690E0", "#4C66B8"];
/** `u` = secondes depuis qu'elle a crevé (< 0 : entière) ; `f` 0..1 = secouée ; `bosse` 0..1 = la tôle creusée par les poings, côté −x. */
export function citerne(L: ListeO, u: number, T: number, f = 0, bosse = 0): void {
  const [x, , z] = CITERNE, e = f * 0.05 * Math.sin(T * 70); for (const a of [-1, 1]) for (const b of [-1, 1]) { tube(L, [x + a * 1.15, 0, z + b * 1.15], [x + a * 1.0 + (u > 0 ? 0.35 : 0), YC, z + b * 1.0], 0.17, "#3A4C9C", "tole"); } for (const b of [-1, 1]) tube(L, [x - 1.1, 0.15, z + b * 1.1], [x + 1.05, YC - 0.1, z + b * 1.03], 0.08, "#3A4C9C", "tole"); cy(L, [x + e, YC + 0.06, z], [2 * RC + 0.2, 0.16, 2 * RC + 0.2], "#33459A", "tole", undefined, null, undefined, "citerne");
  if (u < 0) {
    cy(L, [x + e, YC + 0.1 + HC / 2, z], [2 * RC, HC, 2 * RC], TOLES[0], "tole", undefined, null, undefined, "citerne"); for (let i = 0; i < 4; i++) cy(L, [x + e, YC + 0.3 + (i * (HC - 0.4)) / 3, z], [2 * RC + 0.1, 0.13, 2 * RC + 0.1], "#8EA6F0", "tole", undefined, null, undefined, false); for (let i = 0; i < 4; i++) cy(L, [x + e, YC + HC + 0.18 + 0.17 * i, z], [2 * RC + 0.16 - 0.92 * i, 0.18, 2 * RC + 0.16 - 0.92 * i], i % 2 ? "#4C66B8" : "#7690E0", "tole", undefined, null, undefined, false);
    if (bosse > 0.02) { const m = tr(null, [x - RC - 0.01, 1.95, z], [0, -PI / 2, 0]); for (let i = 0; i < 3; i++) cy(L, [0, 0, 0.012 * i], [(1.0 - 0.27 * i) * bosse, 0.03, (1.0 - 0.27 * i) * bosse], ["#4157A8", "#30438E", "#1E2C6C"][i], "sans", [PI / 2, 0, 0], m, undefined, false); }
    return;
  }
  for (let i = 0; i < 22; i++) { const a = (i / 22) * 2 * PI, y = YC + 0.7 + 1.55 * (i % 2), q = 40 + i * 7, m = lance([x + RC * Math.cos(a), y, z + RC * Math.sin(a)], [4.5 * Math.cos(a) + 5.5 * alea(q) + 1, 2.2 + 3.8 * alea(q + 1), 4.6 * Math.sin(a) + 1.4 * alea(q + 3)], u, 0.06, 14), v = m.p[1] > 0.09, X = Math.min(m.p[0], BORD_D - 0.6); if (m.p[2] < PARAPET + 0.4) m.p[2] = PARAPET + 0.6; bx(L, [X, m.p[1], m.p[2]], [0.62, 0.05, 1.35], TOLES[i % 3], "tole", v ? [m.r * 6 * alea(q + 4), a, 1.5 - m.r * 5 * alea(q + 5)] : [0, a * 2, 0], null, undefined, false); }
}
/** Le linge qui sèche : il claque, et il se gonfle quand un coup passe (`k` 0..1). `ton` < 1 : draps dans l'ombre, les personnages ressortent. */
export function linge(L: ListeO, T: number, k = 0, ton = 1): void {
  tube(L, [-4.6, 3.3, -4.9], [1.9, 3.3, -4.9], 0.035, "#C9D6FF", "tissu"); const C = ["#FF6FA8", "#FFFFFF", "#35C6E8", "#FFD36A", "#F4F1EA", "#8E7BFF"], l = [0.9, 1.15, 0.8, 1.0, 1.2, 0.7]; let x = -4.25;
  for (let i = 0; i < 6; i++) { const w = l[i], n = 6; for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, a = (0.16 + 0.75 * k) * u * u * 1.5 * (0.7 + 0.3 * Math.sin(T * 5 + i * 1.7)) + 0.06 * Math.sin(T * 6 - u * 4 + i); bx(L, [x + w / 2, 3.28 - 1.45 * u * Math.cos(a * 0.9), -4.9 + 1.45 * u * Math.sin(a) * (k > 0.05 ? 1 : 0.6)], [w, 0.262, 0.035], j % 5 === 4 ? nuance(C[i], 0.86 * ton) : ton === 1 ? C[i] : nuance(C[i], ton), "tissu", [-a, 0, 0], null, undefined, false); } for (const s of [0.08, 0.92]) bx(L, [x + w * s, 3.33, -4.9], [0.05, 0.14, 0.07], "#E2A35E", "bois", undefined, null, undefined, false); x += w + 0.09; }
}
/** Un trait de craie en travers du bout de l'ombre d'un corps placé en `p`, avec sa mesure. `k` 0..1 : le trait se dessine. */
export function trait(L: ListeO, p: V3, m: number, k: number, txt?: string, o: { c?: string; e?: number; t?: number } = {}): void {
  const d = LUMIERE, n: V3 = [-d[2], 0, d[0]], q: V3 = [p[0] + d[0] * m, 0.03, p[2] + d[2] * m], w = 1.5 * k; if (k < 0.02) return; bx(L, [q[0] + n[0] * (w - 1.5) * 0.5, q[1], q[2] + n[2] * (w - 1.5) * 0.5], [w, 0.01, 0.1], o.c ?? "#FFFFFF", "lum", [0, Math.atan2(-n[2], n[0]), 0], null, 1.0 * (o.e ?? 1), false);
  if (txt && k > 0.9) mot(L, tr(null, [q[0] + d[0] * 0.95, q[1] + 0.01, q[2] + d[2] * 0.95], [-PI / 2, 0, 0], o.t ?? 0.5), txt, { c: o.c ?? "#FFFFFF", lum: 1.1 * (o.e ?? 1), ep: 0.14, halo: 0 });
}
/** La lumière du toit : nuit bleue, l'enseigne derrière, une douce de face. `ecl` = l'éclair d'un choc. */
export function lumiereToit(x: number, l: Lampe[] = []): Eclairage {
  return { ...NUIT, soleil: { ...NUIT.soleil, dir: [0.3, 0.75, 0.8], c: "#E4E8FF", i: 2.6, ombre: 0 }, hemi: ["#B4C2FF", "#4A50A8", 1.2], lampes: ([{ p: [7, 5.4, -5.4], c: "#FFC94A", i: 260, dd: 26 }, { p: [x - 5.5, 4.6, -4.6], c: ROSE, i: 90, dd: 18 }, { p: [Math.min(5.4, x + 5.5), 4.4, -3.8], c: CYAN, i: 90, dd: 18 }, { p: [x, 3.8, 5.4], c: "#F4F0FF", i: 70, dd: 18 }, ...l] as Lampe[]).slice(0, 6) };
}
export type { Cam3 }; void mel;
