/** « Dans cet ascenseur, les boutons, c'est des âges » (ascenseur-ages) — les lieux : la cabine de cuivre et de bois, le couloir aux portes colorées, le hall, le château de cartons, la cabane, la tour. */
import { bx, carton, cy, fondre, liste, mur, nuance, plante, pq, repere, sol, sp, tube, type ListeO } from "./outils";
import { PI, alea, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { CAB, COUL, MIR, PLANTE, PORTE, PORTES_Z, TAB, soirLieu, type Lieu } from "./histoire";
import { CUIVRE, LAITON, N, TABM } from "./objets";
import { texDessin, texHublot, texPanneau, texPancarte, texPorte } from "./toile";

const BOIS = "#A85E30", BOIS2 = "#8A4722", TAPIS = "#C8283C";
export const COULP = ["#2E9A8A", "#F2A02E", "#D8486A", "#3A78C8", "#7A9A3A", "#8A5AB8", "#E8683A", "#2E86A8", "#D8A828", "#C04A7A", "#4A9A5A", "#5A6AC8"];

/** Coque de la cabine. `s` = −1 : la cabine retournée, derrière le miroir. */
function coque(L: ListeO, s: 1 | -1, fond: boolean, nom?: false): void {
  const zc = (z: number) => (s > 0 ? z : 2 * CAB.z - z), Z = (z: number, p: V3, t: V3, c: string, k: Parameters<typeof bx>[4], n: string | false = nom ?? "mur", lum?: number) => bx(L, [p[0], p[1], zc(z)], t, c, k, undefined, null, lum, n);
  Z(-2.4, [0, -0.15, 0], [5.0, 0.3, 4.8], "#6A3A22", "parquet", nom ?? "sol"); Z(-2.4, [0, 0.012, 0], [3.7, 0.03, 3.5], "#9A2A3A", "laine", N); Z(-2.4, [0, 0.018, 0], [3.1, 0.035, 2.9], "#B8344A", "laine", N);
  Z(-2.5, [0, CAB.h + 0.1, 0], [5.4, 0.2, 4.7], "#E8C890", "sans", nom ?? "plafond"); Z(-2.3, [0, CAB.h - 0.03, 0], [2.5, 0.08, 2.1], "#FFF0C0", "lum", N, 1.25);
  for (const q of [-1, 1]) {
    Z(-2.45, [q * (CAB.x + 0.15), CAB.h / 2, 0], [0.3, CAB.h, 4.6], BOIS, "bois");
    for (let i = 0; i < 3; i++) { Z(-0.95 - i * 1.45, [q * (CAB.x - 0.03), 2.62, 0], [0.08, 2.5, 1.12], "#C27A42", "bois", N); Z(-0.95 - i * 1.45, [q * (CAB.x - 0.03), 0.66, 0], [0.08, 0.8, 1.12], BOIS2, "bois", N); }
    Z(-2.3, [q * (CAB.x - 0.14), 1.24, 0], [0.1, 0.1, 4.4], LAITON, "metal", N); Z(-2.3, [q * (CAB.x - 0.04), 4.12, 0], [0.1, 0.13, 4.5], CUIVRE, "metal", N); Z(-2.3, [q * (CAB.x - 0.04), 0.1, 0], [0.1, 0.2, 4.5], CUIVRE, "metal", N);
  }
  if (!fond) return;
  const z = CAB.z - 0.15, h = CAB.h, B = (x0: number, x1: number, y0: number, y1: number, c = BOIS) => bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, z], [x1 - x0, y1 - y0, 0.3], c, "bois", undefined, null, undefined, nom ?? "mur");
  B(-2.7, MIR.x0, 0, h); B(MIR.x1, 2.7, 0, h); B(MIR.x0, MIR.x1, 0, MIR.y0, BOIS2); B(MIR.x0, MIR.x1, MIR.y1, h);
  const zf = CAB.z + 0.05, xm = (MIR.x0 + MIR.x1) / 2, ym = (MIR.y0 + MIR.y1) / 2, l = MIR.x1 - MIR.x0, H = MIR.y1 - MIR.y0;
  for (const q of [-1, 1]) { bx(L, [xm + q * l / 2, ym, zf], [0.14, H + 0.14, 0.16], LAITON, "metal", undefined, null, undefined, N); bx(L, [xm, ym + q * H / 2, zf], [l + 0.14, 0.14, 0.16], LAITON, "metal", undefined, null, undefined, N); for (const r of [-1, 1]) sp(L, [xm + q * l / 2, ym + r * H / 2, zf + 0.05], [0.26, 0.26, 0.2], LAITON, "metal"); }
}
/** Le grand tableau, au fond à droite : plaque de laiton, cadre, petit fronton. */
function pan(L: ListeO): void {
  const M = TABM(), y = TAB.y0 - 4.5 * TAB.py;
  bx(L, [0, y, 0.0], [2.44, 2.72, 0.12], CUIVRE, "metal", undefined, M, undefined, N); bx(L, [0, y, 0.04], [2.28, 2.52, 0.12], "#A8703A", "tole", undefined, M, undefined, N);
  for (const q of [-1, 1]) for (const r of [-1, 1]) sp(L, [q * 1.16, y + r * 1.28, 0.08], [0.1, 0.1, 0.06], LAITON, "metal", undefined, M);
}
export const LETTRES = "ÉTAGES";
export const lettreP = (i: number): V3 => [(i - 2.5) * 0.45, 3.99, 0.09];
/** Façade de l'ascenseur côté palier : arche de cuivre, vis, pierre claire. `l` = demi-largeur. */
function facade(L: ListeO, l: number, h: number, c: string): void {
  const z = -0.15, B = (x0: number, x1: number, y0: number, y1: number, n: string | false = "mur") => bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, z], [x1 - x0, y1 - y0, 0.3], c, "platre", undefined, null, undefined, n);
  B(-l - 0.4, -PORTE.x, 0, h); B(PORTE.x, l + 0.4, 0, h); B(-PORTE.x, PORTE.x, PORTE.h, h);
  for (const q of [-1, 1]) { bx(L, [q * (PORTE.x + 0.06), PORTE.h / 2, -0.12], [0.22, PORTE.h, 0.4], CUIVRE, "metal", undefined, null, undefined, "cadre"); bx(L, [q * (PORTE.x + 0.06), 0.16, -0.1], [0.32, 0.32, 0.46], LAITON, "metal", undefined, null, undefined, N); }
  bx(L, [0, PORTE.h + 0.06, -0.12], [3.62, 0.2, 0.42], CUIVRE, "metal", undefined, null, undefined, "cadre"); bx(L, [0, 3.99, 0.02], [2.98, 0.6, 0.08], CUIVRE, "metal", undefined, null, undefined, N); bx(L, [0, 0.012, -0.2], [3.2, 0.03, 0.42], LAITON, "metal", undefined, null, undefined, N);
  for (const q of [-1, 1]) bx(L, [q * (l + PORTE.x + 0.5) / 2 , 0.11, 0.02], [l - PORTE.x - 0.12, 0.22, 0.08], nuance(c, 0.62), "bois", undefined, null, undefined, N);
}
/** Couloir de la tour : portes colorées, tapis rouge, appliques, plantes, fenêtre ronde au bout. */
function couloir(L: ListeO, z0: number, z1: number, nuit: boolean): void {
  const c = "#F2D9A8", X = COUL.x, n = Math.ceil((z1 - z0) / 5);
  for (let i = 0; i < n; i++) { const a = z0 + i * 5, b = Math.min(z1, a + 5), m = (a + b) / 2; sol(L, 0, m, 2 * X + 0.4, b - a, "#B07A48", "parquet"); bx(L, [0, 0.001, m], [2.7, 0.06, b - a], TAPIS, "laine", undefined, null, undefined, N); for (const q of [-1, 1]) bx(L, [q * 1.22, 0.009, m], [0.13, 0.06, b - a], "#F2C050", "laine", undefined, null, undefined, N);
    bx(L, [0, COUL.h + 0.1, m], [2 * X + 0.6, 0.2, b - a], "#F6E6C8", "sans", undefined, null, undefined, "plafond"); bx(L, [0, COUL.h - 0.02, m], [0.9, 0.06, 1.9], "#FFF0CC", "lum", undefined, null, 0.95, N); }
  for (const s of [-1, 1] as const) {
    for (let i = 0; i < n; i++) { const a = z0 + i * 5, b = Math.min(z1, a + 5), m = (a + b) / 2, X1 = s * (X + 0.15); bx(L, [X1, COUL.h / 2, m], [0.3, COUL.h, b - a], c, "platre", undefined, null, undefined, "mur"); bx(L, [s * (X - 0.02), 0.62, m], [0.08, 1.24, b - a], "#D8745A", "bois", undefined, null, undefined, N); bx(L, [s * (X - 0.05), 1.27, m], [0.1, 0.1, b - a], "#FFF4DC", "bois", undefined, null, undefined, N); bx(L, [s * (X - 0.04), COUL.h - 0.14, m], [0.1, 0.22, b - a], "#FFF4DC", "platre", undefined, null, undefined, N); }
    PORTES_Z.forEach((z, i) => { if (z > z1 - 1) return; const M = tr(null, [s * X, 0, z], [0, -s * PI / 2, 0]), k = COULP[(i * 2 + (s > 0 ? 1 : 0)) % 12];
      bx(L, [0, 1.62, 0.02], [1.72, 3.24, 0.12], "#FFF4DC", "bois", undefined, M, undefined, N); bx(L, [0, 1.55, 0.06], [1.46, 3.08, 0.12], k, "bois", undefined, M, undefined, N); for (const y of [0.85, 2.2]) bx(L, [0, y, 0.12], [0.98, y > 1 ? 1.15 : 0.85, 0.05], nuance(k, 1.18), "bois", undefined, M, undefined, N);
      sp(L, [0.56, 1.42, 0.17], [0.15, 0.15, 0.13], LAITON, "metal", undefined, M); pq(L, [0, 2.95, 0.14], [0.3, 0.3], texPorte(11 + i * 2 + (s > 0 ? 1 : 0)), { M, alpha: true }); bx(L, [0, 0.03, 0.5], [1.3, 0.05, 0.62], "#8A6A3A", "laine", undefined, M, undefined, N);
      const A = tr(null, [s * X, 2.75, z + 1.5], [0, -s * PI / 2, 0]); bx(L, [0, -0.12, 0.06], [0.16, 0.4, 0.1], LAITON, "metal", undefined, A, undefined, N); });
  }
  bx(L, [0, COUL.h / 2, z1 + 0.15], [2 * X + 0.6, COUL.h, 0.3], c, "platre", undefined, null, undefined, "mur");
  cy(L, [0, 2.7, z1 - 0.02], [3.5, 0.12, 3.5], "#FFF4DC", "bois", [PI / 2, 0, 0], null, undefined, N); L.p.push({ m: tr(null, [0, 2.7, z1 - 0.1], [0, PI, 0], [3.0, 3.0, 1]), tex: texHublotRond(nuit), alpha: true, brut: 1.05 }); for (const r of [0, PI / 2]) bx(L, [0, 2.7, z1 - 0.13], [0.1, 3.0, 0.08], "#FFF4DC", "bois", [0, 0, r], null, undefined, N);
}
const texHublotRond = texHublot;
export const APPLIQUES: Array<{ p: V3; s: number; i: number }> = PORTES_Z.flatMap((z, i) => [-1, 1].map((s) => ({ p: [s * (COUL.x - 0.16), 2.9, z + 1.5] as V3, s, i })));

/** Le hall : carrelage, boîtes aux lettres, lustre, l'écriteau « BIEN CHOISIR SON ÂGE ». */
function hall(L: ListeO): void {
  const l = 3.7, h = 6.2; for (const x of [-1, 1]) for (let i = 0; i < 2; i++) sol(L, x * 2.05, 2.45 + i * 4.9, 4.1, 4.9, "#E8D8B8", "carrelage"); bx(L, [0, 0.001, 5], [2.5, 0.06, 5.8], "#2E6A8A", "laine", undefined, null, undefined, N); bx(L, [0, 0.007, 5], [2.1, 0.06, 5.4], "#3A86A8", "laine", undefined, null, undefined, N);
  facade(L, l, h, "#E8A070"); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { bx(L, [s * (l + 0.15), h / 2, 2.45 + i * 4.9], [0.3, h, 4.9], "#F2D2A0", "platre", undefined, null, undefined, "mur"); bx(L, [s * (l - 0.02), 0.6, 2.45 + i * 4.9], [0.08, 1.2, 4.9], "#7A4A7A", "bois", undefined, null, undefined, N); }
  for (let i = 0; i < 2; i++) bx(L, [0, h + 0.1, 2.45 + i * 4.9], [8, 0.2, 4.9], "#FFF0D8", "sans", undefined, null, undefined, "plafond");
  // boîtes aux lettres, à gauche de la porte
  for (let i = 0; i < 12; i++) { const x = -3.32 + (i % 3) * 0.5, y = 1.5 + Math.floor(i / 3) * 0.46; bx(L, [x, y, 0.1], [0.46, 0.42, 0.2], COULP[(i * 5) % 12], "tole", undefined, null, undefined, N); bx(L, [x, y + 0.07, 0.205], [0.3, 0.05, 0.02], "#2A2018", "mat", undefined, null, undefined, N); }
  bx(L, [-2.62, 1.02, 0.14], [1.6, 0.08, 0.32], LAITON, "metal", undefined, null, undefined, N);
  // écriteau de l'immeuble
  bx(L, [2.32, 4.06, 0.05], [1.12, 1.22, 0.1], CUIVRE, "metal", undefined, null, undefined, N); pq(L, [2.32, 4.06, 0.11], [1.02, 1.11], texPanneau({ lignes: ["BIEN", "CHOISIR", "SON ÂGE"], fond: "#1E3A5E", encre: "#FFE9B0", bord: "#F2C860", ratio: 0.92, neuf: true }), { brut: 0.95 });
  plante(L, [3.05, 0, 0.75], 1.7, 0, "#2E8A8A", 2); plante(L, [-3.05, 0, 0.8], 1.3, 0, "#D8683A", 5);
  // lustre
  tube(L, [0, h, 2.6], [0, 5.5, 2.6], 0.05, LAITON, "metal"); for (let i = 0; i < 6; i++) { const a = (i * PI) / 3; sp(L, [0.6 * Math.cos(a), 5.35, 2.6 + 0.6 * Math.sin(a)], [0.24, 0.3, 0.24], "#FFF0C0", "lum", undefined, null, 1.2); tube(L, [0, 5.5, 2.6], [0.6 * Math.cos(a), 5.26, 2.6 + 0.6 * Math.sin(a)], 0.05, LAITON, "metal"); }
}
/** Le château de cartons, trois étages, une chaussette pour drapeau (le drapeau est dans `effets`). */
export const CHAT: V3 = [0, 0, 7.4];
function chateau(L: ListeO): void {
  const [x, , z] = CHAT, B = (p: V3, s: V3, r = 0, o = false) => carton(L, [x + p[0], p[1], z + p[2]], s, r, o);
  for (const s of [-1, 1]) { B([s * 1.42, 0, 0], [0.95, 1.05, 1.0], 0.04 * s); B([s * 1.36, 1.06, -0.05], [0.85, 0.95, 0.9], -0.05 * s); }
  B([0, 0, -0.75], [2.0, 1.5, 0.7]); B([0, 1.52, -0.45], [1.9, 0.62, 1.0], 0.03); B([-0.5, 2.15, -0.4], [0.95, 0.85, 0.85], 0.08); B([0.52, 2.15, -0.42], [0.95, 0.85, 0.85], -0.06); B([0, 3.01, -0.4], [0.95, 0.8, 0.8], 0.05);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [x + s * 1.36 + (i - 1) * 0.3, 2.11, z + 0.28], [0.2, 0.22, 0.2], "#C89A62", "papier", undefined, null, undefined, N);
  for (let i = 0; i < 3; i++) bx(L, [x + (i - 1) * 0.32, 3.92, z - 0.1], [0.2, 0.22, 0.2], "#C89A62", "papier", undefined, null, undefined, N);
  bx(L, [x, 2.6, z + 0.1], [1.72, 0.76, 0.05], "#D8A868", "papier", undefined, null, undefined, N); pq(L, [x, 2.6, z + 0.135], [1.62, 0.7], texPancarte(), { rug: 0.9 }); pq(L, [x - 1.42, 0.55, z + 0.53], [0.7, 0.7], texDessin(1), { r: [0, 0, 0.05], alpha: true }); pq(L, [x + 1.42, 0.55, z + 0.53], [0.72, 0.72], texDessin(2), { r: [0, 0, -0.04], alpha: true });
  bx(L, [x, 3.42, z + 0.02], [0.36, 0.36, 0.03], "#3A2A1C", "papier", [0, 0.05, 0], null, undefined, N); for (const s of [-1, 1]) bx(L, [x + s * 0.5, 1.84, z + 0.06], [0.42, 0.34, 0.03], "#3A2A1C", "papier", undefined, null, undefined, N);
}
/** L'intérieur de la cabane : carton de tous côtés, dessins au feutre, trous de lumière, coussins. */
function cabane(L: ListeO): void {
  const c = "#C08A52", P = "papier" as const; sol(L, 0, 0.4, 7, 4.4, "#8A5A34", "parquet"); bx(L, [0, 0.03, 0.2], [4.4, 0.05, 2.7], "#3A6AA8", "laine", undefined, null, undefined, N); bx(L, [0, 0.04, 0.2], [3.9, 0.05, 2.2], "#E8A83A", "laine", undefined, null, undefined, N);
  for (let i = 0; i < 3; i++) bx(L, [-1.95 + i * 1.95, 1.75, -1.5 - 0.03 * (i % 2)], [1.98, 3.5, 0.12], nuance(c, 1 - 0.05 * (i % 2)), P, [0, 0, 0.012 * (i - 1)], null, undefined, "carton");
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) bx(L, [s * (2.55 + 0.06 * i), 1.75, -0.6 + i * 1.7], [0.12, 3.5, 1.75], nuance(c, 0.92 + 0.06 * i), P, [0, 0, s * 0.03], null, undefined, "carton");
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) bx(L, [s * 1.32, 3.55, -0.6 + i * 1.7], [2.8, 0.12, 1.72], nuance(c, 0.88 + 0.05 * i), "sans", [0, 0, -s * 0.2], null, undefined, "carton");
  for (const x of [-0.98, 0.98]) bx(L, [x, 1.75, -1.42], [0.2, 3.4, 0.02], "#D8B47E", P, undefined, null, undefined, N); bx(L, [0, 1.1, -1.42], [5.6, 0.16, 0.02], "#D8B47E", P, undefined, null, undefined, N);
  pq(L, [0, 2.35, -1.40], [1.35, 1.35], texDessin(0), { alpha: true, r: [0, 0, 0.03] }); pq(L, [-1.72, 2.3, -1.40], [1.0, 1.0], texDessin(1), { alpha: true, r: [0, 0, -0.06] }); pq(L, [1.72, 2.25, -1.40], [1.05, 1.05], texDessin(2), { alpha: true, r: [0, 0, 0.05] });
  sp(L, [-2.0, 0.24, -0.75], [0.95, 0.5, 0.8], "#D8486A", "tissu"); sp(L, [2.0, 0.22, -0.8], [0.9, 0.46, 0.8], "#2E9A8A", "tissu"); sp(L, [1.95, 0.52, -0.95], [0.75, 0.42, 0.62], "#F2C040", "tissu", [0, 0, 0.2]);
}
/** La tour : façade, colonne vitrée de l'ascenseur au milieu, fenêtres, quartier autour. */
export const TOUR = { l: 9, h: 33, x: 0.4 };
function tour(L: ListeO, nuit: boolean): void {
  const c = nuit ? "#6A5AA0" : "#F0A878", g = nuit ? "#2A2A56" : "#C8B890"; for (let i = -2; i <= 2; i++) for (let j = 0; j < 4; j++) sol(L, i * 10, 26 - j * 9, 10, 9, g, "beton");
  for (let j = 0; j < 6; j++) for (const s of [-1, 1]) bx(L, [s * (TOUR.l / 4 + 0.45), 2.75 + j * 5.5, -2.5], [TOUR.l / 2 - 0.9, 5.5, 5], c, "platre", undefined, null, undefined, "tour");
  bx(L, [0, 16.5, -4], [1.9, 33, 2], nuance(c, 0.7), "platre", undefined, null, undefined, "tour"); for (const s of [-1, 1]) for (let j = 0; j < 6; j++) bx(L, [s * 0.92, 2.75 + j * 5.5, -0.02], [0.16, 5.5, 0.3], CUIVRE, "metal", undefined, null, undefined, N);
  for (let j = 0; j < 11; j++) { bx(L, [0, 1.6 + j * 3, 0.06], [1.8, 0.12, 0.2], CUIVRE, "metal", undefined, null, undefined, N); for (const x of [-3.4, -1.95, 1.95, 3.4]) { const on = nuit ? alea(j * 7 + x * 3) > 0.35 : alea(j * 5 + x) > 0.86; bx(L, [x, 2.6 + j * 2.85, 0.0], [1.02, 1.62, 0.12], "#FFF4DC", "platre", undefined, null, undefined, N); bx(L, [x, 2.6 + j * 2.85, 0.05], [0.8, 1.4, 0.08], on ? "#FFD070" : nuit ? "#3A3A78" : "#8AC8F0", on ? "lum" : "lisse", undefined, null, on ? 1.05 : undefined, N); if ((j * 3 + x * 2) % 5 > 2.4) { bx(L, [x, 1.74 + j * 2.85, 0.2], [1.1, 0.2, 0.34], "#B8562E", "bois", undefined, null, undefined, N); for (let q = 0; q < 3; q++) sp(L, [x - 0.3 + q * 0.3, 1.92 + j * 2.85, 0.24], [0.28, 0.24, 0.26], ["#E8486A", "#F2C040", "#6AB858"][(q + j) % 3], "mat"); } } }
  bx(L, [0, 33.3, -2.5], [TOUR.l + 0.6, 0.6, 5.6], nuance(c, 1.15), "platre", undefined, null, undefined, "tour"); bx(L, [0, 34.5, -3], [2.6, 2, 2.6], nuance(c, 0.85), "platre", undefined, null, undefined, "tour"); tube(L, [0, 35.4, -3], [0, 38, -3], 0.12, "#D84A3A");
  bx(L, [0, 1.35, 0.35], [2.2, 2.7, 0.5], BOIS2, "bois", undefined, null, undefined, "porte"); bx(L, [0, 2.9, 0.75], [3.4, 0.24, 1.6], CUIVRE, "metal", undefined, null, undefined, "auvent");
  const V = nuit ? ["#4A4A8A", "#54407A", "#3A4A86"] : ["#E8C878", "#D88A6A", "#A8C0A0"]; for (let i = 0; i < 8; i++) { const x = (i < 4 ? -1 : 1) * (8.4 + (i % 4) * 5.4), h = 8 + 9 * alea(i * 3); bx(L, [x, h / 2, -7 - 5 * alea(i)], [5, h, 5], V[i % 3], "platre", undefined, null, undefined, "maison"); for (let k = 0; k < 6; k++) { const on = nuit && alea(i * 5 + k) > 0.4; bx(L, [x - 1.2 + (k % 3) * 1.2, 2.5 + Math.floor(k / 3) * 3, -4.44 - 5 * alea(i)], [0.7, 1.1, 0.1], on ? "#FFD070" : nuit ? "#3A3A70" : "#9AD0F0", on ? "lum" : "lisse", undefined, null, on ? 0.95 : undefined, N); } }
  for (const [x, z] of [[-5.6, 3], [5.8, 2.4], [-7.4, 7], [7.6, 6.6]]) { bx(L, [x, 1.2, z], [0.4, 2.4, 0.4], "#6A4A32", "bois", undefined, null, undefined, "tronc"); for (let q = 0; q < 4; q++) sp(L, [x + 0.7 * Math.cos(q * 1.6), 3.1 + 0.4 * (q % 2), z + 0.7 * Math.sin(q * 1.6)], [1.9, 1.7, 1.9], nuit ? "#3A6A6A" : "#5AA048", "mat"); }
}
// ------------------------------------------------------------------ Assemblage
const memo = new Map<string, ListeO>();
const cab = (L: ListeO): void => { coque(L, 1, true); pan(L); };
export function fixe(ou: string): ListeO {
  const v = memo.get(ou); if (v) return v; const L = liste(), nuit = ou.endsWith("!"), o = (nuit ? ou.slice(0, -1) : ou) as Lieu;
  if (o === "devant") { cab(L); bx(L, [0, -0.15, 1.15], [5.0, 0.3, 2.3], "#6A3A22", "parquet", undefined, null, undefined, "sol"); }
  else if (o === "cab" || o === "chateau" || o === "lasso") { cab(L); facade(L, COUL.x, COUL.h, "#E8C48A"); couloir(L, 0, COUL.l, nuit); if (o === "lasso") plante(L, PLANTE, 1.9, 0, "#D8683A", 1); plante(L, [-2.3, 0, 1.2], 1.6, 0, "#2E8A8A", 3); plante(L, [-2.2, 0, 13.4], 1.7, 0, "#D8A828", 4); plante(L, [2.2, 0, 17.6], 1.6, 0, "#8A5AB8", 6); if (o === "chateau") chateau(L); }
  else if (o === "fond") { coque(L, 1, false); facade(L, COUL.x, COUL.h, "#E8C48A"); couloir(L, 0, COUL.l, nuit); }
  else if (o === "hall") { cab(L); hall(L); }
  else if (o === "cabane") cabane(L);
  else tour(L, o === "tourN");
  memo.set(ou, L); return L;
}
/** La cabine retournée, vue dans le miroir (sans ombre utile, traversable) : murs, plafond, et la baie dorée du palier. */
let R: ListeO | undefined;
export function reflet(): ListeO {
  if (R) return R; R = liste(); coque(R, -1, false, N); const z = 2 * CAB.z;
  for (const s of [-1, 1]) bx(R, [s * 2.1, CAB.h / 2, z + 0.15], [1.1, CAB.h, 0.3], BOIS, "bois", undefined, null, undefined, N); bx(R, [0, 4.15, z + 0.15], [3.2, 1.1, 0.3], BOIS, "bois", undefined, null, undefined, N);
  for (const s of [-1, 1]) bx(R, [s * 0.8, 1.8, z + 0.3], [1.58, 3.6, 0.1], "#F2B868", "lum", undefined, null, 0.8, N); for (const s of [-1, 0, 1]) bx(R, [s * 1.5, 1.8, z + 0.2], [0.13, 3.6, 0.12], CUIVRE, "metal", undefined, null, undefined, N);
  return R;
}
void soirLieu; void fondre; void repere; void pt; void ({} as M4);
