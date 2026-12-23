/**
 * « Règle n°23 » (pull) — LES LIEUX : la rue enneigée et la maison de Lou (soir, jour, nuit de fête), son entrée, sa chambre (et la chambre du miroir),
 * la cabine de papa, le pays en relief. Murs bleus : la laine moutarde, verte et rose est toujours ce qu'on voit d'abord. PUR.
 */
import { commode, etagere, fenetre, lampadaire, lit, mur, nuance, pancarte, pileLivres, plante as plantePot, porte, radiateur, repere, sol, table, tapis, tasse } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { memoLieu } from "../atelier/Scene";
import { LIT, LIT_H, LIT_L, LIT_P, PORTE_X, SEUIL } from "./histoire";
import { texDessinLou, texPhoto } from "./toile";

const F = false as const;
export const NEIGE = "#F1F6FF", NEIGE2 = "#D6E2F3";
export type Amb = "jour" | "soir" | "nuit";
const nuitee = (a: Amb) => a !== "jour";

// ------------------------------------------------------------------ Maisons sous la neige
type SpecM = { l: number; h: number; p: number; c: string; toit: string; volets: string; porte: string; k?: Fam; pignon?: boolean; g: number; ouverte?: boolean };
function maison(L: ListeO, M: M4, s: SpecM, amb: Amb): void {
  const B = (p: V3, t: V3, c: string, k: Fam, nom: string | false = F, r?: V3, lum?: number) => bx(L, p, t, c, k, r, M, lum, nom);
  const { l, h, p, g } = s, k = s.k ?? "platre", nuit = nuitee(amb), DL = 1.6, DH = 3.2, dx = s.ouverte ? -l / 2 + 1.2 : 0;
  if (s.ouverte) { // vraie embrasure, vestibule éclairé
    const x0 = -l / 2, x1 = dx - DL / 2, x2 = dx + DL / 2, x3 = l / 2;
    B([(x0 + x1) / 2, h / 2, -p / 2], [x1 - x0, h, p], s.c, k, "maison"); B([(x2 + x3) / 2, h / 2, -p / 2], [x3 - x2, h, p], s.c, k, "maison"); B([dx, (h + DH + SEUIL) / 2, -p / 2], [DL, h - DH - SEUIL, p], s.c, k, "maison");
    B([dx, SEUIL - 0.1, -1.6], [DL, 0.2, 3.2], "#A9743F", "parquet", "sol"); B([dx, 1.8, -3.1], [DL, 3.6, 0.2], "#F2C98A", "platre", "mur");
    for (const q of [-1, 1]) B([dx + q * (DL / 2 - 0.02), 1.7, -1.7], [0.05, 3.3, 3], "#EDBE80", "platre");
    B([dx, 2.2, -2.97], [0.9, 1.1, 0.05], "#FFE6B4", "lum", F, undefined, 1.15); B([dx, 2.2, -2.93], [0.06, 1.1, 0.05], "#8A5E36", "bois"); sp(L, [dx, 3.0, -1.5], [0.36, 0.3, 0.36], "#FFE2A0", "lum", undefined, M, 1.8);
  } else B([0, h / 2, -p / 2], [l, h, p], s.c, k, "maison");
  if (!s.ouverte) B([0, 0.2, -p / 2], [l + 0.12, 0.7, p + 0.12], nuance(s.c, 0.62), "pierre", "socle");
  else for (const [a, b] of [[-l / 2, dx - DL / 2], [dx + DL / 2, l / 2]]) B([(a + b) / 2, 0.25, 0.02], [b - a, 0.6, 0.1], nuance(s.c, 0.62), "pierre");
  for (const x of [-l / 2 + 0.12, l / 2 - 0.12]) B([x, h / 2, 0.03], [0.2, h, 0.1], nuance(s.c, 0.6), "bois");
  B([0, h * 0.68, 0.03], [l, 0.16, 0.12], nuance(s.c, 0.6), "bois");
  const pe = s.pignon ? 0.82 : 0.7;
  if (s.pignon) {
    const lp = (l / 2 + 0.45) / Math.cos(pe);
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, y = (l / 2) * Math.tan(pe) * u; B([0, h + y, -p / 2], [l * (1 - u), ((l / 2) * Math.tan(pe)) / 9 + 0.02, p - 0.1], s.c, k); }
    for (const q of [-1, 1]) {
      const cx = (q * (l / 2 + 0.45)) / 2, y0 = h + (l / 4) * Math.tan(pe) - 0.16;
      B([cx, y0 + 0.1, -p / 2], [lp, 0.16, p + 0.9], s.toit, "bois", F, [0, 0, -q * pe]); B([cx * 0.97, y0 + 0.36, -p / 2], [lp - 0.05, 0.36, p + 1.0], NEIGE, "neige", F, [0, 0, -q * pe]);
      for (let i = 0; i < 4; i++) sp(L, [q * (l / 2 + 0.36 - i * 0.62), h - 0.08 + i * 0.62 * Math.tan(pe) + 0.18, 0.42], [0.6, 0.42, 0.34], NEIGE, "neige", undefined, M);
    }
    B([0, h + 0.62, 0.05], [0.9, 0.9, 0.08], nuit ? "#FFCF80" : "#3E4E62", nuit ? "lum" : "lisse", F, undefined, 1.25); for (const [a, b] of [[0.98, 0.08], [0.08, 0.98]]) B([0, h + 0.62, 0.1], [a, b, 0.08], "#F2EBDB", "bois");
  } else {
    const lp = (p / 2 + 0.55) / Math.cos(pe), y0 = h + (p / 4) * Math.tan(pe) - 0.1;
    for (const q of [-1, 1]) { B([0, y0 + 0.1, -p / 2 + (q * (p / 2 + 0.55)) / 2], [l + 0.3, 0.16, lp], s.toit, "bois", F, [q * pe, 0, 0]); B([0, y0 + 0.36, -p / 2 + (q * (p / 2 + 0.6)) / 2], [l + 0.34, 0.4, lp], NEIGE, "neige", F, [q * pe, 0, 0]); }
    for (let i = 0; i < 6; i++) sp(L, [-l / 2 + 0.3 + (i * (l - 0.6)) / 5, h - 0.12, 0.62], [l / 4.4, 0.42 + 0.14 * alea(g + i), 0.4], NEIGE, "neige", undefined, M);
    for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, y = (p / 2) * Math.tan(pe) * u; for (const x of [-1, 1]) B([x * (l / 2 - 0.1), h + y, -p / 2], [0.2, ((p / 2) * Math.tan(pe)) / 5 + 0.02, p * (1 - u)], s.c, k); }
  }
  const hc = h + (s.pignon ? l * 0.42 : p * 0.36);
  B([l * 0.27, hc, -p * 0.55], [0.62, 2.0, 0.62], "#8A7468", "brique"); B([l * 0.27, hc + 1.08, -p * 0.55], [0.78, 0.22, 0.78], NEIGE, "neige");
  for (let i = 0; i < 9; i++) { const e = 0.16 + 0.42 * alea(g * 3 + i); cy(L, [-l / 2 + 0.25 + (i * (l - 0.5)) / 8, h - 0.22 - e / 2, s.pignon ? 0.1 : 0.6], [0.05, e, 0.05], "#DDF0FF", "lisse", undefined, M, undefined, F); }
  // porte
  const y1 = s.ouverte ? SEUIL : 0;
  if (!s.ouverte) { B([dx, DH / 2, 0.02], [DL - 0.1, DH, 0.12], s.porte, "bois"); for (const [y, q] of [[0.92, 1.2], [2.3, 1.2]]) B([dx, y, 0.09], [1.0, q, 0.05], nuance(s.porte, 1.16), "bois"); sp(L, [dx + 0.56, 1.5, 0.14], [0.14, 0.14, 0.14], "#D8B44A", "metal", undefined, M); couronne(L, tr(M, [dx, 2.35, 0.16]), 0.34); }
  for (const x of [-DL / 2 - 0.04, DL / 2 + 0.04]) B([dx + x, y1 + DH / 2, 0.06], [0.16, DH + 0.1, 0.24], "#F2EBDB", "bois");
  B([dx, y1 + DH + 0.06, 0.08], [DL + 0.36, 0.18, 0.34], "#F2EBDB", "bois"); B([dx, y1 + DH + 0.24, 0.12], [DL + 0.44, 0.2, 0.42], NEIGE, "neige");
  B([dx + DL / 2 + 0.44, 2.55, 0.2], [0.24, 0.36, 0.24], nuit ? "#FFC468" : "#D8C8A0", "lum", F, undefined, nuit ? 2.0 : 0.8); for (const y of [2.79, 2.33]) B([dx + DL / 2 + 0.44, y, 0.2], [0.32, 0.08, 0.32], "#2A2E36", "metal");
  // fenêtres
  const n = Math.max(2, Math.round(l / 2.1)), et = h > 5.2 ? 2 : 1;
  for (let e = 0; e < et; e++) for (let i = 0; i < n; i++) {
    const x = s.ouverte && !e ? 1.2 + i * 2.2 - 0.4 : -l / 2 + (l * (i + 0.5)) / n, y = e ? h * 0.82 : 1.95;
    if ((!e && Math.abs(x - dx) < 1.5) || x > l / 2 - 0.6) continue;
    const on = nuit && alea(g * 5 + e * 7 + i * 3) > 0.16;
    B([x, y, 0.02], [0.95, 1.1, 0.08], on ? ["#FFC868", "#FFD890", "#FFB858"][Math.floor(alea(g + i + e * 5) * 3)] : nuit ? "#22304E" : "#4A5E78", on ? "lum" : "lisse", F, undefined, 1.3);
    for (const [ax, ay, a, b] of [[0, 0, 0.06, 1.1], [0, 0.1, 0.95, 0.06], [-0.5, 0, 0.09, 1.2], [0.5, 0, 0.09, 1.2], [0, 0.6, 1.1, 0.09]]) B([x + ax, y + ay, 0.08], [a, b, 0.08], "#F2EBDB", "bois");
    B([x, y - 0.63, 0.16], [1.24, 0.1, 0.3], "#D8CDB8", "bois"); B([x, y - 0.53, 0.18], [1.16, 0.12, 0.26], NEIGE, "neige");
    for (const q of [-1, 1]) { B([x + q * 0.8, y, 0.09], [0.46, 1.16, 0.07], s.volets, "bois"); for (let j = 0; j < 4; j++) B([x + q * 0.8, y - 0.4 + j * 0.27, 0.14], [0.36, 0.05, 0.03], nuance(s.volets, 0.8), "bois"); }
  }
}
export function couronne(L: ListeO, M: M4, r: number): void {
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; sp(L, [Math.cos(a) * r, Math.sin(a) * r, 0], [0.22, 0.22, 0.17], i % 3 ? "#2E6A44" : "#3E8456", "herbe", undefined, M); if (i % 4 === 1) sp(L, [Math.cos(a) * r, Math.sin(a) * r, 0.09], [0.08, 0.08, 0.08], "#F2C850", "metal", undefined, M); }
}
export function sapin(L: ListeO, p: V3, h: number, g = 0, c = "#2F6B4A"): void {
  bx(L, [p[0], p[1] + h * 0.09, p[2]], [h * 0.09, h * 0.2, h * 0.09], "#5E4230", "bois", undefined, null, undefined, "tronc");
  for (let i = 0; i < 5; i++) { const u = i / 5, w = h * 0.5 * (1 - u * 0.86), y = p[1] + h * (0.2 + 0.76 * u); bx(L, [p[0], y, p[2]], [w, h * 0.13, w], nuance(c, 0.85 + 0.3 * alea(g + i)), "herbe", [0, g + i * 0.75, 0], null, undefined, i ? F : "~sapin"); bx(L, [p[0], y + h * 0.07, p[2]], [w * 0.86, h * 0.045, w * 0.86], NEIGE, "neige", [0, g + i * 0.75, 0], null, undefined, F); }
}
const C_M = ["#D98A6A", "#E6C98E", "#B9CBB8", "#D8A0A8", "#C6D3E2", "#EADFC6", "#A9B7C6", "#D9B27A"], C_V = ["#3A6A78", "#6A5A86", "#3E7A5E", "#4A5E8A", "#8A4A3E"], C_P = ["#C8402E", "#2E6A72", "#E0A83A", "#4A4A8A", "#3E7E4A", "#D8608A"], C_T = ["#5A4A46", "#4E5666", "#5E5048"];
export const X_G = -4.7, LAMPES: Array<[number, number, number]> = [[-3.75, 1.0, PI / 2], [-3.75, -9.5, PI / 2], [0.15, -13.5, -PI / 2], [-3.75, -21, PI / 2], [0.15, -28, -PI / 2]];
/** Guirlandes au-dessus de la rue : [z, hauteur]. */
export const GUIRL: Array<[number, number]> = [[-6.5, 4.6], [-12.5, 4.7], [-19, 4.8], [-27, 4.9]];
export const pointG = (g: [number, number], u: number): V3 => [mel(X_G, 0.45, u), g[1] - 0.9 * 4 * u * (1 - u), g[0]];
function rue(amb: Amb): ListeO {
  const L = liste();
  bx(L, [0, -0.3, -20], [150, 0.6, 130], NEIGE, "neige", undefined, null, undefined, "sol");
  for (let i = 0; i < 13; i++) { const zt = 7 - (i + 0.5) * (62 / 13); bx(L, [-2.0, -0.018, zt], [3.0, 0.06, 62 / 13 + 0.01], NEIGE2, "neige", undefined, null, undefined, F); for (const x of [-3.0, -1.35]) bx(L, [x, -0.01, zt], [0.22, 0.06, 62 / 13 + 0.01], "#BCCEE8", "neige", undefined, null, undefined, F); } // tronçons courts : une bande de 62 u trop fine noircit des pixels
  // bourrelets de neige le long des murs
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, z = 6 - i * 1.05; if (s > 0 && z > -8.5) continue; bx(L, [s < 0 ? X_G + 0.55 + 0.3 * alea(i) : -0.1 + 0.3 * alea(i), 0.12, z], [0.9 + 0.6 * alea(i * 3), 0.4 + 0.3 * alea(i * 7), 1.7], NEIGE, "neige", [0.05, i, 0.06], null, undefined, F); }
  for (const [x, z, a, b, c] of [[2.9, 0.75, 1.6, 0.42, 0.8], [4.6, 0.9, 2.2, 0.55, 0.9], [0.0, 0.35, 0.5, 0.26, 0.5], [6.4, 1.4, 1.8, 0.5, 1.4]]) bx(L, [x, b / 2 - 0.05, z], [a, b, c], NEIGE, "neige", [0.04, x, 0.03], null, undefined, F);
  // la maison de Lou, façade vers nous ; sa rue part derrière, à gauche
  maison(L, tr(null, [3.35, 0, 0]), { l: 6.4, h: 5.5, p: 6, c: "#4E8A9A", toit: C_T[1], volets: "#F2EBDB", porte: "#C8402E", g: 11, ouverte: true }, amb);
  bx(L, [PORTE_X, SEUIL / 2 - 0.02, 0.42], [1.9, SEUIL, 0.84], "#B8B2A8", "pierre", undefined, null, undefined, "marche"); for (const q of [-1, 1]) bx(L, [PORTE_X + q * 0.88, SEUIL + 0.04, 0.5], [0.3, 0.14, 0.7], NEIGE, "neige", undefined, null, undefined, F);
  // boîte aux lettres, luge, tas de bois
  const Mb = tr(null, [0.32, 1.35, 0.14]); bx(L, [0, 0, 0], [0.24, 0.42, 0.2], "#E0A83A", "tole", undefined, Mb, undefined, F); bx(L, [0, 0.24, 0], [0.3, 0.07, 0.26], NEIGE, "neige", undefined, Mb, undefined, F);
  for (let i = 0; i < 12; i++) cy(L, [5.4 + (i % 4) * 0.26 + (Math.floor(i / 4) % 2) * 0.13, 0.16 + Math.floor(i / 4) * 0.22, 0.42], [0.24, 0.7, 0.24], i % 2 ? "#9A6A42" : "#7E5434", "bois", [PI / 2, 0, 0], null, undefined, F);
  // les voisines de gauche, puis celles qui suivent la maison de Lou
  let z = 9.2;
  for (let i = 0; i < 9; i++) { const g = i * 2 + 3, l = 5.4 + 1.2 * alea(g * 3), zc = z - l / 2; maison(L, tr(null, [X_G - 0.25 * alea(g), 0, zc], [0, PI / 2, 0]), { l: l - 0.12, h: 4.6 + 1.7 * alea(g * 7), p: 5.6, c: C_M[(i * 3 + 1) % 8], toit: C_T[i % 3], volets: C_V[i % 5], porte: C_P[(i * 2 + 1) % 6], pignon: i % 2 === 0, k: i % 4 === 3 ? "brique" : i % 4 === 1 ? "bois" : "platre", g }, amb); z -= l; }
  z = -9.2;
  for (let i = 0; i < 6; i++) { const g = i * 2 + 24, l = 5.2 + 1.2 * alea(g * 3), zc = z - l / 2; maison(L, tr(null, [0.55 + 0.2 * alea(g), 0, zc], [0, -PI / 2, 0]), { l: l - 0.12, h: 4.8 + 1.5 * alea(g * 7), p: 5.6, c: C_M[(i * 3 + 4) % 8], toit: C_T[(i + 1) % 3], volets: C_V[(i + 2) % 5], porte: C_P[(i * 2 + 2) % 6], pignon: i % 2 === 1, k: i % 3 === 2 ? "brique" : "platre", g }, amb); z -= l; }
  sapin(L, [2.2, 0, -7.6], 4.4, 3); sapin(L, [5.0, 0, -8.2], 5.2, 5);
  // l'église au bout, collines, forêt
  const Me = tr(null, [-2.6, 0, -50]);
  bx(L, [0, 3.6, -4], [6, 7.2, 8], "#D8CDBA", "pierre", undefined, Me, undefined, "eglise"); bx(L, [0, 5.5, 0.6], [3, 11, 3], "#E4DAC6", "pierre", undefined, Me, undefined, "clocher");
  for (let i = 0; i < 7; i++) { const w = 3.5 * (1 - i / 7.4); bx(L, [0, 11.3 + i * 0.95, 0.6], [w, 1.0, w], i % 2 ? "#4E5666" : NEIGE, i % 2 ? "tole" : "neige", undefined, Me, undefined, F); }
  cy(L, [0, 8.6, 2.16], [1.7, 0.12, 1.7], nuitee(amb) ? "#FFE9B0" : "#FFFDF0", nuitee(amb) ? "lum" : "mat", [PI / 2, 0, 0], Me, 1.2, F); bx(L, [0, 8.9, 2.26], [0.12, 0.7, 0.05], "#23303E", "mat", undefined, Me, undefined, F); bx(L, [0.25, 8.6, 2.26], [0.55, 0.12, 0.05], "#23303E", "mat", undefined, Me, undefined, F);
  const col = amb === "jour" ? "#E6EFFB" : amb === "soir" ? "#A9A6D6" : "#6E86C2";
  for (let i = 0; i < 9; i++) sp(L, [-70 + i * 17 + 8 * alea(i), -2, -84 - 16 * alea(i * 3)], [44, 20 + 14 * alea(i * 5), 32], col, "neige");
  for (let i = 0; i < 30; i++) { const x = -40 + 80 * alea(i * 3), zz = -60 - 14 * alea(i * 7); if (Math.abs(x + 2.6) < 5) continue; sapin(L, [x, 1.2 + 2 * alea(i), zz], 5 + 3.5 * alea(i * 11), i, nuitee(amb) ? "#22424E" : "#3A6A58"); }
  for (const [x, zz, r] of LAMPES) { lampadaire(L, [x, 0, zz], r, nuitee(amb) ? 1 : 0, 4.6); sp(L, [x, 4.7, zz], [0.4, 0.24, 0.4], NEIGE, "neige"); }
  for (const g of GUIRL) for (let i = 0; i < 12; i++) tube(L, pointG(g, i / 12), pointG(g, (i + 1) / 12), 0.035, "#2A3A34", "mat");
  bonhomme(L, [-3.35, 0, -4.4], 0.9);
  return L;
}
function bonhomme(L: ListeO, p: V3, ry: number): void {
  const M = repere(p, ry);
  sp(L, [0, 0.55, 0], [1.3, 1.2, 1.3], NEIGE, "neige", undefined, M); sp(L, [0, 1.4, 0], [0.95, 0.9, 0.95], NEIGE, "neige", undefined, M); sp(L, [0, 2.05, 0], [0.7, 0.66, 0.7], NEIGE, "neige", undefined, M);
  for (const x of [-0.12, 0.12]) sp(L, [x, 2.14, 0.32], [0.08, 0.08, 0.06], "#1E1A1E", "lisse", undefined, M);
  bx(L, [0, 2.02, 0.48], [0.08, 0.08, 0.34], "#F08A2E", "mat", undefined, M, undefined, F); for (let i = 0; i < 3; i++) sp(L, [0, 1.62 - i * 0.24, 0.47], [0.09, 0.09, 0.06], "#1E1A1E", "lisse", undefined, M);
  cy(L, [0, 2.42, 0], [0.66, 0.05, 0.66], "#2E3A5A", "tissu", undefined, M, undefined, F); cy(L, [0, 2.6, 0], [0.42, 0.36, 0.42], "#2E3A5A", "tissu", undefined, M, undefined, F);
  for (const s of [-1, 1]) tube(L, pt(M, [s * 0.4, 1.5, 0]), pt(M, [s * 0.95, 1.95, 0.1]), 0.05, "#5E4230", "bois");
}
export function grandPanneau(L: ListeO, p: V3, ry: number, tex: Parameters<typeof pancarte>[4], s: [number, number], h: number): void {
  pancarte(L, p, ry, s, tex, h);
  const M = repere(p, ry);
  bx(L, [0, h + s[1] / 2 + 0.12, -0.02], [s[0] + 0.3, 0.24, 0.4], NEIGE, "neige", undefined, M, undefined, F); for (let i = 0; i < 5; i++) sp(L, [-s[0] * 0.44 + i * s[0] * 0.22, h + s[1] / 2 + 0.04, 0.1], [0.5, 0.24, 0.3], NEIGE, "neige", undefined, M);
}
/** Porte d'entrée vue de la rue : charnière à gauche, s'ouvre vers l'intérieur. `a` 0..1. */
export function porteRue(L: ListeO, a: number, tremble = 0): M4 {
  const M = porte(L, [PORTE_X - 0.78, SEUIL, -0.08 + tremble], 0, a * 1.9, { l: 1.56, h: 3.16, c: "#C8402E" });
  couronne(L, tr(M, [0.78, 2.42, 0.14]), 0.33);
  return M;
}

// ------------------------------------------------------------------ L'entrée de Lou
export const E_X = 2.6, E_MUR = -2.4, E_H = 4.6, E_LARG = 1.7, E_HAUT = 3.6;
export const CHARN: V3 = [-E_LARG / 2, 0.02, E_MUR + 0.08];
const BLEU = "#6FA0AC", BLEU2 = "#F1EADB";
/** `large` : le mur de droite recule (hors champ) pour filmer l'étreinte de côté. */
function entree(matin: boolean, large = matin): ListeO {
  const L = liste(), XD = large ? 5.2 : E_X, c = matin ? "#7DB0BA" : BLEU, sb = { h: 1.2, c: BLEU2, k: "bois" as Fam };
  sol(L, (XD - E_X) / 2, 2.2, E_X + XD, 9.2, "#A8703C", "parquet");
  mur(L, [-E_X, E_MUR], [XD, E_MUR], E_H, { c, soubassement: sb, ouv: [{ d: E_X - E_LARG / 2, l: E_LARG, h: E_HAUT }], cadre: "#F6F0E2" });
  mur(L, [-E_X, 6.6], [-E_X, E_MUR], E_H, { c, soubassement: sb }); mur(L, [XD, E_MUR], [XD, 6.6], E_H, { c, soubassement: sb }); mur(L, [XD, 6.6], [-E_X, 6.6], E_H, { c, soubassement: sb });
  bx(L, [(XD - E_X) / 2, E_H + 0.1, 2.2], [E_X + XD, 0.2, 9.2], "#F2EBDB", "platre", undefined, null, undefined, "plafond");
  tapis(L, [0.1, 0, -1.35], [1.8, 1.05], "#7A5636", "#A87E4E");
  // patères : le ciré jaune et la casquette de papa, l'écharpe et le manteau de Lou, bottes
  bx(L, [XD - 0.24, 2.85, -0.6], [0.1, 0.22, 2.4], "#7A5232", "bois", undefined, null, undefined, F); for (let i = 0; i < 4; i++) sp(L, [XD - 0.34, 2.83, -1.5 + i * 0.6], [0.12, 0.12, 0.12], "#D8B44A", "metal");
  bx(L, [XD - 0.4, 2.02, -1.45], [0.32, 1.5, 0.74], "#F2C22E", "cuir", undefined, null, undefined, "~cire"); for (const z of [-1.94, -0.96]) bx(L, [XD - 0.4, 2.1, z], [0.28, 1.0, 0.26], "#E4B424", "cuir", [0.05, 0, 0], null, undefined, F); sp(L, [XD - 0.44, 3.0, -1.45], [0.56, 0.3, 0.6], "#F2C22E", "cuir");
  bx(L, [XD - 0.4, 2.2, 0.25], [0.26, 1.15, 0.6], "#D8573A", "tissu", undefined, null, undefined, "~manteau"); bx(L, [XD - 0.36, 2.25, -0.3], [0.13, 1.3, 0.24], "#F4EBD6", "laine", undefined, null, undefined, F);
  for (const z of [-1.7, -1.32]) { bx(L, [XD - 0.6, 0.08, z], [0.66, 0.14, 0.28], "#E4B424", "cuir", undefined, null, undefined, F); bx(L, [XD - 0.45, 0.42, z], [0.32, 0.62, 0.28], "#F2C22E", "cuir", undefined, null, undefined, F); }
  for (const z of [0.1, 0.42]) { bx(L, [XD - 0.6, 0.07, z], [0.46, 0.12, 0.2], "#C8402E", "cuir", undefined, null, undefined, F); bx(L, [XD - 0.48, 0.28, z], [0.22, 0.36, 0.2], "#D8573A", "cuir", undefined, null, undefined, F); }
  // console, lampe allumée, photo, bol à clés, radiateur
  commode(L, repere([-E_X + 0.46, 0, 0.2], PI / 2), [1.7, 1.12, 0.62], "#8A5E36", 2);
  cy(L, [-E_X + 0.5, 1.32, 0.72], [0.18, 0.36, 0.18], "#E8DCC4", "lisse", undefined, null, undefined, F); cy(L, [-E_X + 0.5, 1.72, 0.72], [0.56, 0.46, 0.56], "#FFD9A0", "lum", undefined, null, matin ? 0.8 : 1.35, F);
  bx(L, [-E_X + 0.44, 1.47, -0.2], [0.08, 0.72, 0.62], "#C89A4A", "bois", [0, 0, -0.14], null, undefined, F); pq(L, [-E_X + 0.492, 1.47, -0.2], [0.5, 0.6], texPhoto(), { r: [0, PI / 2, 0], rug: 0.4 });
  radiateur(L, repere([-E_X + 0.36, 0, -1.4], PI / 2), 1.2, 0.95);
  bx(L, [-E_X + 0.18, 2.95, 0.3], [0.06, 1.1, 0.9], "#F6F0E2", "bois", undefined, null, undefined, F); bx(L, [-E_X + 0.21, 2.95, 0.3], [0.04, 0.96, 0.76], "#BFDCE4", "metal", undefined, null, undefined, F);
  plantePot(L, [-1.95, 0, 2.3], 1.9, 0, "#C86A3E", 4);
  tube(L, [0, E_H, 0.8], [0, 4.0, 0.8], 0.04, "#2A2A2A"); sp(L, [0, 3.86, 0.8], [0.6, 0.42, 0.6], "#FFE8BE", "lum", undefined, null, matin ? 0.9 : 1.1);
  // l'escalier, derrière nous
  for (let i = 0; i < 7; i++) bx(L, [XD - 0.7, 0.17 + i * 0.34, 2.6 + i * 0.46], [1.35, 0.34, 0.48], "#9A6A3A", "bois", undefined, null, undefined, "marche");
  fenetre(L, [-0.9, 2.7, 6.42], PI, 1.7, 1.9, { dehors: matin ? "#FFE2B0" : "#33457E", lum: matin ? 1.3 : 0.9, rideau: "#D8573A" });
  // dehors
  const amb: Amb = matin ? "jour" : "nuit";
  bx(L, [0, -0.3, E_MUR - 10], [46, 0.6, 19.7], NEIGE, "neige", undefined, null, undefined, "sol"); bx(L, [0, -0.02, E_MUR - 0.5], [2.4, 0.06, 0.8], "#B8B2A8", "pierre", undefined, null, undefined, F);
  for (let i = 0; i < 5; i++) maison(L, tr(null, [-13 + i * 6.2, 0, E_MUR - 11 - (i % 2)]), { l: 5.7, h: 4.8 + (i % 3) * 0.6, p: 5, c: C_M[(i * 3 + 1) % 8], toit: C_T[i % 3], volets: C_V[(i + 1) % 5], porte: C_P[i], pignon: i % 2 === 0, g: 40 + i }, amb);
  lampadaire(L, [2.3, 0, E_MUR - 4.4], PI, matin ? 0 : 1, 4.7); sapin(L, [-2.7, 0, E_MUR - 5.4], 3.6, 3);
  for (const s of [-1, 1]) bx(L, [s * 1.9, 0.12, E_MUR - 1.6], [1.5, 0.55, 1.6], NEIGE, "neige", [0, 0.3 * s, 0], null, undefined, F);
  return L;
}
export function porteEntree(L: ListeO, a: number, tremble = 0): M4 {
  const M = porte(L, [CHARN[0], CHARN[1], CHARN[2] + tremble], 0, -a * 1.8, { l: E_LARG, h: E_HAUT - 0.1, c: "#C8402E" });
  return M;
}

// ------------------------------------------------------------------ La chambre
export const C_X = 3.0, C_FOND = -3.2, C_AV = 5.2, C_HT = 4.7, CH_MUR = "#7C92C4";
/** Miroir dans le mur de gauche : centre, largeur, hauteur. */
export const MIROIR: V3 = [-C_X, 0.3, 0.95], MIR_L = 2.7, MIR_H = 3.1;
export const REVEIL: V3 = [-0.95, 0.98, -2.72];
/** Ampoules de la guirlande de la chambre. */
export const GUIRL_CH: V3[] = Array.from({ length: 22 }, (_, i) => [-2.75 + (i * 5.5) / 21, 4.02 - 0.3 * Math.abs(Math.sin((i / 21) * PI * 3)), C_FOND + 0.24]);
function chambre(miroir: boolean, nuit: boolean): ListeO {
  const L = liste(), c = nuit ? "#6A80B8" : CH_MUR;
  sol(L, 0, 1, 2 * C_X, 8.4, "#B07A45", "parquet");
  mur(L, [-C_X, C_FOND], [C_X, C_FOND], C_HT, { c, plinthe: "#F1EADB", corniche: "#F1EADB" }); mur(L, [C_X, C_FOND], [C_X, C_AV], C_HT, { c, plinthe: "#F1EADB", corniche: "#F1EADB" });
  mur(L, [-C_X, C_AV], [-C_X, C_FOND], C_HT, { c, plinthe: "#F1EADB", corniche: "#F1EADB", ouv: miroir ? [{ d: C_AV - MIROIR[2] - MIR_L / 2, l: MIR_L, h: MIR_H, y: MIROIR[1] }] : [], cadre: "#D8A84A" });
  bx(L, [0, C_HT + 0.1, 1], [2 * C_X, 0.2, 8.4], "#F2EEE2", "platre", undefined, null, undefined, "plafond");
  if (miroir) { // la chambre de l'autre côté de la glace
    bx(L, [-C_X - 2.7, -0.15, 0.7], [5.1, 0.3, 7.6], "#A06C3C", "parquet", undefined, null, undefined, "sol"); bx(L, [-C_X - 5.2, 2.3, 0.7], [0.2, 4.8, 8], "#6F84B4", "platre", undefined, null, undefined, "mur"); for (const z of [-3.1, 4.5]) bx(L, [-C_X - 2.7, 2.3, z], [5.1, 4.8, 0.2], "#6F84B4", "platre", undefined, null, undefined, "mur"); bx(L, [-C_X - 2.7, 4.7, 0.7], [5.1, 0.2, 7.6], "#D8D4C8", "platre", undefined, null, undefined, "plafond");
    for (let i = 0; i < 2; i++) { bx(L, [-C_X - 5.06, 2.9, 0.75 + i * 1.5], [0.06, 1.1, 0.85], ["#EE5E9C", "#E3A51E"][i], "papier", undefined, null, undefined, F); }
  } else { bx(L, [-C_X + 0.17, MIROIR[1] + MIR_H / 2, MIROIR[2]], [0.08, MIR_H + 0.2, MIR_L + 0.2], "#D8A84A", "bois", undefined, null, undefined, F); bx(L, [-C_X + 0.21, MIROIR[1] + MIR_H / 2, MIROIR[2]], [0.05, MIR_H, MIR_L], "#B8CEDA", "metal", undefined, null, undefined, F); }
  // lit le long du mur du fond, oreiller à droite ; couette à pois
  lit(L, repere(LIT, -PI / 2), [LIT_P, LIT_L], "#8A5E36", "#F6F0E2", "#E9EEF6", LIT_H);
  const Mc = repere(LIT, -PI / 2); for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) cy(L, [-0.72 + i * 0.36, LIT_H + 0.15, -0.5 + k * 0.38 + (i % 2) * 0.16], [0.13, 0.012, 0.13], ["#D8573A", "#4E8A9A", "#E3A51E"][(i + k) % 3], "tissu", undefined, Mc, undefined, F);
  // fenêtre : la neige, la nuit
  fenetre(L, [1.35, 2.95, C_FOND + 0.17], 0, 1.9, 1.7, { dehors: nuit ? "#2A3E7E" : "#CFE4F8", lum: nuit ? 0.95 : 1.25, rideau: "#D8573A" });
  // chevet : réveil, lampe ; photo de papa au-dessus
  commode(L, repere([-0.95, 0, -2.72], 0), [1.5, 0.98, 0.66], "#9A6A3A", 2);
  cy(L, [-1.52, 1.16, -2.78], [0.14, 0.34, 0.14], "#F1EADB", "lisse", undefined, null, undefined, F); cy(L, [-1.52, 1.52, -2.78], [0.48, 0.42, 0.48], "#FFD79A", "lum", undefined, null, nuit ? 1.4 : 0.85, F);
  bx(L, [-0.95, 2.62, C_FOND + 0.18], [0.98, 1.12, 0.07], "#D8A84A", "bois", undefined, null, undefined, F); pq(L, [-0.95, 2.62, C_FOND + 0.225], [0.82, 0.96], texPhoto(), { rug: 0.4 });
  // étagère, tapis rond, jouets, bureau, cartons, lettres
  etagere(L, repere([C_X - 0.45, 0, 1.6], -PI / 2), [2.2, 2.9, 0.5], 7, "#9A6A3A", 4, 0.85);
  cy(L, [-0.3, 0.015, 0.7], [3.1, 0.03, 3.1], "#F1EADB", "laine", undefined, null, undefined, F); cy(L, [-0.3, 0.022, 0.7], [2.6, 0.03, 2.6], "#4E8A9A", "laine", undefined, null, undefined, F); cy(L, [-0.3, 0.029, 0.7], [1.9, 0.03, 1.9], "#F1EADB", "laine", undefined, null, undefined, F);
  pq(L, [C_X - 0.17, 3.6, 3.6], [1.0, 0.9], texDessinLou(), { r: [0, -PI / 2, 0], rug: 0.9 });
  for (let i = 0; i < 5; i++) pq(L, [-2.35 + 0.17 * i * (i % 2 ? 1.6 : 1), 1.7 + 0.62 * (i % 3), C_FOND + 0.166], [0.42, 0.5], texDessinLou(), { r: [0, 0, 0.12 * (alea(i) - 0.5)], rug: 0.9 });
  table(L, repere([-2.3, 0, 3.6], PI / 2), [2.0, 1.2, 1.0], "#A8743E"); pileLivres(L, [-2.35, 1.2, 4.0], 4, 3); tasse(L, [-2.2, 1.2, 3.1], "#EE5E9C");
  for (const [x, z, k] of [[2.1, 3.2, "#D8573A"], [1.8, 3.6, "#4E8A9A"], [2.3, 3.9, "#E3A51E"]] as Array<[number, number, string]>) bx(L, [x, 0.18, z], [0.36, 0.36, 0.36], k, "bois", [0, x * 3, 0], null, undefined, F);
  for (let i = 0; i < GUIRL_CH.length - 1; i++) tube(L, GUIRL_CH[i], GUIRL_CH[i + 1], 0.022, "#2A3A34");
  return L;
}
// ------------------------------------------------------------------ La cabine
export const B_X = 2.7, B_FOND = -2.4, B_H = 4.5, HUBLOT: V3 = [-1.15, 3.05, B_FOND];
function cabine(): ListeO {
  const L = liste(), c = "#DCE6DC", bas = { h: 1.7, c: "#A8683A", k: "bois" as Fam };
  sol(L, 0, 1.6, 2 * B_X, 8.2, "#8E5C34", "parquet");
  mur(L, [-B_X, B_FOND], [B_X, B_FOND], B_H, { c, k: "tole", soubassement: bas, ouv: [{ d: B_X + HUBLOT[0] - 0.85, l: 1.7, h: 1.7, y: HUBLOT[1] - 0.85 }], cadre: "#DCE6DC" });
  mur(L, [-B_X, 5.6], [-B_X, B_FOND], B_H, { c, k: "tole", soubassement: bas }); mur(L, [B_X, B_FOND], [B_X, 5.6], B_H, { c, k: "tole", soubassement: bas });
  bx(L, [0, B_H + 0.1, 1.6], [2 * B_X, 0.2, 8.2], "#C8D4CC", "tole", undefined, null, undefined, "plafond");
  for (let i = 0; i < 4; i++) bx(L, [0, B_H - 0.1, -1.8 + i * 1.7], [2 * B_X, 0.24, 0.24], "#8E5C34", "bois", undefined, null, undefined, F);
  // hublot : large bague de laiton, boulons
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 2 * PI; bx(L, [HUBLOT[0] + Math.cos(a) * 1.0, HUBLOT[1] + Math.sin(a) * 1.0, B_FOND + 0.2], [0.52, 0.26, 0.2], "#D8A840", "metal", [0, 0, a], null, undefined, F); if (i % 4 === 0) sp(L, [HUBLOT[0] + Math.cos(a) * 1.02, HUBLOT[1] + Math.sin(a) * 1.02, B_FOND + 0.32], [0.13, 0.13, 0.08], "#F0CC70", "metal"); }
  cy(L, [HUBLOT[0], HUBLOT[1], B_FOND - 0.02], [1.8, 0.04, 1.8], "#BFE0EA", "verre", [PI / 2, 0, 0], null, undefined, F);
  // coffre où il est assis, banquette, couverture
  bx(L, [PAPA_X, 0.31, -0.85], [1.9, 0.62, 1.0], "#7A4A2A", "bois", undefined, null, undefined, "coffre"); bx(L, [PAPA_X, 0.62, -0.85], [1.8, 0.06, 0.95], "#C8402E", "laine", undefined, null, undefined, "~coussin"); for (const x of [-0.7, 0.7]) bx(L, [PAPA_X + x, 0.31, -0.34], [0.14, 0.64, 0.05], "#D8A840", "metal", undefined, null, undefined, F);
  // étagère à cordage, lampe-tempête accrochée (mobile), carte, dessin de Lou, bouée, conserves
  bx(L, [1.55, 3.1, B_FOND + 0.4], [1.9, 0.1, 0.5], "#8E5C34", "bois", undefined, null, undefined, F); bx(L, [1.55, 3.28, B_FOND + 0.62], [1.9, 0.06, 0.05], "#D8A840", "metal", undefined, null, undefined, F);
  for (let i = 0; i < 6; i++) cy(L, [0.8 + i * 0.3, 3.34, B_FOND + 0.38], [0.24, 0.36 + 0.08 * (i % 3), 0.24], ["#C8402E", "#4E8A9A", "#E3A51E", "#F1EADB", "#3E7E5E", "#D8608A"][i], "tole", undefined, null, undefined, F);
  pq(L, [1.35, 2.35, B_FOND + 0.165], [0.86, 0.78], texDessinLou(), { r: [0, 0, 0.05], rug: 0.9 }); pq(L, [2.15, 2.3, B_FOND + 0.166], [0.5, 0.6], texPhoto(), { r: [0, 0, -0.08], rug: 0.6 });
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; bx(L, [-B_X + 0.24, 2.7 + Math.sin(a) * 0.55, 1.2 + Math.cos(a) * 0.55], [0.2, 0.2, 0.22], Math.floor(i / 2.5) % 2 ? "#F4F0E6" : "#E03C30", "lisse", [-a, 0, 0], null, undefined, F); }
  bx(L, [B_X - 0.5, 0.5, 1.4], [0.8, 1.0, 1.8], "#7A4A2A", "bois", undefined, null, undefined, "caisse"); for (let i = 0; i < 7; i++) cy(L, [B_X - 0.55, 1.04 + i * 0.05, 1.3], [0.72 - 0.02 * i, 0.07, 0.72 - 0.02 * i], "#D8C49A", "tissu", undefined, null, undefined, F);
  // le panier de pelotes
  const P = [1.45, 0, -0.25] as V3; cy(L, [P[0], 0.27, P[2]], [0.95, 0.54, 0.95], "#B8854A", "bois", undefined, null, undefined, "panier"); for (let i = 0; i < 5; i++) cy(L, [P[0], 0.08 + i * 0.1, P[2]], [0.99, 0.045, 0.99], "#D8A868", "bois", undefined, null, undefined, F);
  pelote(L, [P[0] - 0.22, 0.62, P[2] + 0.1], 0.25, "#E3A51E"); pelote(L, [P[0] + 0.2, 0.64, P[2] + 0.16], 0.26, "#EE5E9C"); pelote(L, [P[0], 0.7, P[2] - 0.2], 0.24, "#2C8A55");
  return L;
}
const PAPA_X = 0.25;
/** Pelote de laine : sphère et brins enroulés. */
export function pelote(L: ListeO, p: V3, r: number, c: string, tour = 0): void {
  sp(L, p, [2 * r * 0.95, 2 * r * 0.95, 2 * r * 0.95], nuance(c, 0.75), "laine");
  for (let i = 0; i < 9; i++) { const A = tr(null, p, [alea(i * 3) * 6.3 + tour, alea(i * 5) * 6.3, alea(i * 7) * 6.3 + tour * 0.7]), h = (alea(i * 11) - 0.5) * 0.7 * r, q = Math.sqrt(r * r - h * h); let a0: V3 | null = null; for (let j = 0; j <= 14; j++) { const a = (j / 14) * 2 * PI, b = pt(A, [Math.cos(a) * q, h, Math.sin(a) * q]); if (a0) tube(L, a0, b, r * 0.17, i % 2 ? c : nuance(c, 1.1), "laine"); a0 = b; } }
}

// ------------------------------------------------------------------ Le pays en relief (posé sur la table de la cuisine de personne)
export const CASE = 0.5, CN = 13, CM = 29;
const lac = (i: number, k: number) => { const x = i - 6, y = k; return Math.hypot(x * 1.15 - 4.6, (y - 17) * 0.8) < 1.9; };
/** Terre ou mer ; hauteur du relief en (i, k), k = 0 au loin. */
export function relief(i: number, k: number): number {
  const x = (i - 6) / 6.6, y = (k - 14) / 14.6, bord = x * x * 0.92 + y * y * 0.94 + 0.13 * Math.sin(k * 1.1) * x + 0.05 * Math.sin(i * 2.1);
  if (bord > 0.97 || lac(i, k)) return 0;
  const m = Math.exp(-((i - 3) ** 2) / 6 - ((k - 12.5) ** 2) / 9) * 1.75 + Math.exp(-((i - 10) ** 2) / 5 - ((k - 9) ** 2) / 8) * 0.95 + Math.exp(-((i - 2) ** 2) / 3 - ((k - 20) ** 2) / 6) * 0.6;
  return 0.2 + 0.1 * alea(i * 7 + k * 13) + m;
}
export const caseP = (i: number, k: number): V3 => [(i - 6) * CASE, 0, (k - 24) * CASE];
/** Route du colis : de la ville sous la neige (près de nous) au bord de mer, tout au fond. */
export const ROUTE: Array<[number, number]> = [[5.6, 23.6], [7.2, 21], [6.2, 18.6], [7, 15.6], [6.4, 12.4], [7.4, 9.4], [6.6, 6.4], [6.4, 3.4]];
export function surRoute(u: number): { p: V3; ry: number } {
  const n = ROUTE.length - 1, a = (q: number): V3 => { const f = Math.max(0, Math.min(n - 1e-4, q * n)), i = Math.floor(f), t = f - i, g = (j: number) => ROUTE[Math.max(0, Math.min(n, j))], c = (m: 0 | 1) => 0.5 * (2 * g(i)[m] + (g(i + 1)[m] - g(i - 1)[m]) * t + (2 * g(i - 1)[m] - 5 * g(i)[m] + 4 * g(i + 1)[m] - g(i + 2)[m]) * t * t + (3 * g(i)[m] - g(i - 1)[m] - 3 * g(i + 1)[m] + g(i + 2)[m]) * t * t * t); const x = c(0), z = c(1), P = caseP(x, z); let h = 0; for (const [dx, dz] of [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]]) h = Math.max(h, relief(Math.round(x + dx), Math.round(z + dz))); return [P[0], h, P[2]]; };
  const p = a(u), q = a(Math.min(1, u + 0.02)), r = a(Math.max(0, u - 0.02));
  return { p, ry: Math.atan2(q[0] - r[0], q[2] - r[2]) };
}
export const DAME_P: V3 = [caseP(4.7, 3.3)[0], relief(5, 3) - 0.05, caseP(4.7, 3.3)[2]];
function carte(): ListeO {
  const L = liste();
  bx(L, [0, -0.12, -5], [60, 0.2, 60], "#2F86B8", "lisse", undefined, null, undefined, "mer");
  for (let i = 0; i < 90; i++) { const x = (alea(i * 3) - 0.5) * 16, z = 3 - alea(i * 7) * 22; bx(L, [x, 0.0, z], [0.5 + 0.5 * alea(i), 0.03, 0.05], "#8CCBE8", "lisse", undefined, null, undefined, F); }
  for (let i = 0; i < CN; i++) for (let k = 0; k < CM; k++) {
    const h = relief(i, k); if (h <= 0) continue;
    const P = caseP(i, k), froid = k > 17 ? 1 : 0, haut = h > 1.0;
    bx(L, [P[0], h / 2 - 0.05, P[2]], [CASE, h, CASE], haut ? (h > 1.35 ? NEIGE : "#8A8E9E") : froid ? NEIGE : k < 6 ? ((i + k) % 3 ? "#D8C878" : "#C8BE68") : (i + k) % 3 ? "#7DB65A" : "#6CA850", haut && h <= 1.35 ? "pierre" : froid || haut ? "neige" : "herbe", undefined, null, undefined, k % 6 && k > 5 ? F : "terre");
    if (!haut && alea(i * 31 + k * 17) > 0.68 && Math.abs(i - 6.5) > 1.6) { const y = h - 0.05, q = 0.3 + 0.25 * alea(i + k); cy(L, [P[0], y + q * 0.4, P[2]], [0.1, q * 0.7, 0.1], "#6A4A32", "bois", undefined, null, undefined, F); if (k > 5) for (let j = 0; j < 3; j++) cy(L, [P[0], y + q * (0.5 + 0.35 * j), P[2]], [0.34 - 0.1 * j, q * 0.36, 0.34 - 0.1 * j], froid ? "#3E7A5E" : "#3E8A4A", "herbe", undefined, null, undefined, F); else sp(L, [P[0], y + q * 1.0, P[2]], [0.42, 0.34, 0.42], "#8AA84A", "herbe"); }
  }
  for (let i = 0; i < 46; i++) { const q = surRoute(i / 45.5); bx(L, [q.p[0], q.p[1] - 0.02, q.p[2]], [0.09, 0.05, 0.19], "#C8302E", "mat", [0, q.ry, 0], null, undefined, F); }
  const mini = (x: number, y: number, z: number, c: string, t: string, e = 0.5, ry = 0) => { const M = tr(null, [x, y, z], [0, ry, 0], e); bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], c, "platre", undefined, M, undefined, F); for (const s of [-1, 1]) bx(L, [s * 0.24, 1.0, 0], [0.72, 0.1, 0.95], t, "bois", [0, 0, -s * 0.75], M, undefined, F); bx(L, [0, 0.28, 0.41], [0.2, 0.46, 0.03], "#8A4A2E", "bois", undefined, M, undefined, F); for (const s of [-1, 1]) bx(L, [s * 0.26, 0.52, 0.41], [0.17, 0.2, 0.03], "#FFD98A", "lum", undefined, M, 1.2, F); };
  // sa ville, près de nous ; la maison de la dame, au bout du bout
  for (const [i, k, c] of [[4.2, 24, "#4E8A9A"], [3.6, 22.4, "#D98A6A"], [7.0, 24.2, "#E6C98E"], [4.6, 25.4, "#D8A0A8"], [8.0, 22.8, "#B9CBB8"], [6.0, 25.6, "#C6D3E2"]] as Array<[number, number, string]>) { const P = caseP(i, k), h = relief(Math.round(i), Math.round(k)) - 0.05; mini(P[0], h, P[2], c, NEIGE, 0.56, 0.3 * (i - 5)); }
  { const P = caseP(8.3, 2.6); mini(P[0], 0.2, P[2], "#FFF3DC", "#D8703A", 0.95, -0.3); }
  for (const [i, k] of [[9.3, 13], [2.2, 8], [9.0, 6.4]]) { const P = caseP(i, k); mini(P[0], relief(Math.round(i), Math.round(k)) - 0.05, P[2], "#E6C98E", "#8A4A3E", 0.42, i); }
  return L;
}
export const fixe = memoLieu((ou) => (ou === "rue-jour" ? rue("jour") : ou === "rue-soir" ? rue("soir") : ou === "rue-nuit" ? rue("nuit") : ou === "entree" ? entree(false) : ou === "entree-large" ? entree(false, true) : ou === "entree-matin" ? entree(true) : ou === "chambre-jour" ? chambre(false, false) : ou === "chambre-miroir" ? chambre(true, false) : ou === "chambre-soir" ? chambre(false, true) : ou === "cabine" ? cabine() : ou === "carte" ? carte() : liste()));
void cable;
