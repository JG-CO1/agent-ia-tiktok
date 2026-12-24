/** « La radio » (radio) — les décors fixes : cuisine de nuit, chambre d'Ilyes, perron (nuit, rue, aube), ville et colline vues d'en haut, route en lacets, salle des boîtes, boule du souvenir, trois petites scènes de lumière, vallée. PUR. */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { memoLieu } from "../atelier/Scene";
import { ASSISE, arbre, chaise, commode, etagere, fenetre, lampadaire, lit, mur, nuance, pancarte, pileLivres, plante, radiateur, repere, sol, table, tapis, tasse, touffes } from "../atelier/decors";
import { tr, type M4 } from "../fleurs/poses";
import { BUFFET, BUREAU, CAISSE, COL, COLV, ECH_Z, EK, HCOL, H_BUF, H_CAISSE, H_LIT, H_MARCHE, H_PER, LIT_I, MARCHE, PI, P_PER, RCOL, SH, SX, SZ, alea, type V3 } from "./histoire";
import { N, boite } from "./objets";
import { texEnseigne, texReveil } from "./toile";

// ------------------------------------------------------------------ La cuisine de nuit
function cuisine(): ListeO {
  const L = liste(), W = "#7A8CC0", mi: V3 = [0, 0, 0];
  sol(L, 0, 1.2, 7.2, 8.2, "#C9B8A0", "carrelage"); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) bx(L, [-3.2 + i * 0.8, 0.004, -2.1 + j * 0.8], [0.79, 0.012, 0.79], "#8A6A5A", "carrelage", undefined, null, undefined, N);
  mur(L, [-3.5, -2.65], [3.5, -2.65], 4.8, { c: W, soubassement: { h: 1.0, c: "#E8DCC4", k: "bois" }, cadre: "#F2E8D4", ouv: [{ d: 1.65, l: 1.8, h: 1.3, y: 2.3 }, { d: 4.48, l: 1.74, h: 3.2 }] });
  mur(L, [-3.5, 5.0], [-3.5, -2.65], 4.8, { c: nuance(W, 0.92), soubassement: { h: 1.0, c: "#E8DCC4", k: "bois" } }); mur(L, [3.5, -2.65], [3.5, 5.0], 4.8, { c: nuance(W, 0.92), soubassement: { h: 1.0, c: "#E8DCC4", k: "bois" } });
  fenetre(L, [-0.95, 2.95, -2.6], 0, 1.7, 1.2, { c: "#F2E8D4", rideau: "#D86A4A" });
  // le couloir derrière la porte
  sol(L, 1.8, -4.4, 2.2, 3.4, "#9A6A42"); mur(L, [0.7, -5.9], [2.9, -5.9], 4.4, { c: "#A88A78" }); mur(L, [0.75, -2.9], [0.75, -5.9], 4.4, { c: "#A88A78" }); mur(L, [2.85, -5.9], [2.85, -2.9], 4.4, { c: "#A88A78" });
  // le buffet, la vaisselle
  const B = repere(BUFFET); commode(L, B, [2.1, H_BUF, 0.84], "#C07A48", 2); for (const x of [-0.5, 0.5]) bx(L, [x, 0.5, 0.45], [0.05, 0.86, 0.02], "#8A5230", "bois", undefined, B, undefined, N);
  tasse(L, [BUFFET[0] + 0.78, H_BUF, BUFFET[2] + 0.12], "#F2C048"); for (let i = 0; i < 3; i++) sp(L, [BUFFET[0] - 0.8 + 0.12 * i, H_BUF + 0.1, BUFFET[2] + 0.12 + 0.1 * (i % 2)], [0.19, 0.19, 0.19], ["#E05A3A", "#F2B03A", "#B8D04A"][i], "lisse");
  bx(L, [BUFFET[0], H_BUF + 0.012, -1.86], [1.36, 0.02, 0.64], "#F6EEDC", "tissu", undefined, null, undefined, N);
  // le frigo, ses aimants et ses dessins
  const F = repere([-2.86, 0, -2.0]); bx(L, [0, 1.32, 0], [1.06, 2.6, 0.92], "#EAF0EE", "lisse", undefined, F, undefined, "frigo"); bx(L, [0, 1.86, 0.468], [1.02, 0.03, 0.01], "#8A9698", "mat", undefined, F, undefined, N); for (const y of [1.55, 2.2]) bx(L, [0.4, y, 0.5], [0.06, 0.42, 0.06], "#B8C0C4", "metal", undefined, F, undefined, N);
  for (const [x, y, c] of [[-0.2, 2.25, "#FFF6DC"], [0.02, 1.3, "#F8D0C0"], [-0.28, 1.1, "#CDE8F4"]] as Array<[number, number, string]>) { bx(L, [x, y, 0.47], [0.3, 0.36, 0.014], c, "papier", [0, 0, 0.08 - x * 0.3], F, undefined, N); sp(L, [x, y + 0.15, 0.485], [0.06, 0.06, 0.04], "#E0384A", "lisse", undefined, F); }
  // étagère à droite, petite table à gauche, tapis, casseroles
  bx(L, [3.22, 2.7, 0.4], [0.4, 0.08, 2.4], "#A86A3E", "bois", undefined, null, undefined, "etagere"); for (let i = 0; i < 6; i++) cy(L, [3.2, 2.92, -0.55 + i * 0.38], [0.26, 0.36 - 0.05 * (i % 2), 0.26], ["#E8C04A", "#D8603A", "#5AA88A", "#F2E8D4"][i % 4], "lisse", undefined, null, undefined, N);
  table(L, repere([-2.55, 0, 1.5]), [1.5, 1.14, 1.5], "#B87A48"); plante(L, [-2.55, 1.14, 1.4], 0.8, 0.4, "#D8603A", 3); tapis(L, [0.2, 0.008, 0.1], [3.2, 2.0], "#B8483A", "#F0D8A8");
  cadreMur(L, [2.05 + 1.0, 2.6, -2.48], "#F2B04A"); radiateur(L, repere([3.3, 0, 2.6], -PI / 2), 1.6);
  // au-dehors, au loin : la colline et son pylône (dessiné par effets)
  colline(L, [-6, -6, -62], 15, 17); for (let i = 0; i < 9; i++) maisonnette(L, repere([-16 + i * 3.2, -5, -34 - 5 * alea(i)], 0.3 * alea(i * 3) - 0.1, 0.9), i);
  void mi; return L;
}
const cadreMur = (L: ListeO, p: V3, c: string) => { bx(L, p, [0.5, 0.62, 0.05], "#6A4028", "bois", undefined, null, undefined, N); bx(L, [p[0], p[1], p[2] + 0.03], [0.4, 0.52, 0.02], c, "papier", undefined, null, undefined, N); };
// ------------------------------------------------------------------ Les petites maisons lointaines, la colline, les sapins
export const TOITS = ["#A8483A", "#8A3E4A", "#5A4A7A", "#B8603A"], MURS = ["#E8D4B4", "#D8B8A0", "#C8CCE0", "#E8C49A", "#D0C0D8"];
/** Maison simple (façade vers +z, base au sol), fenêtres allumées, cheminée ; `i` = graine. Cheminée en [0.9, 3.7, −1.4]. */
export function maisonnette(L: ListeO, M: M4, i: number): void {
  const c = MURS[i % 5], t = TOITS[i % 4], B = (p: V3, s: V3, k: string, f: "platre" | "beton" | "brique" | "bois" | "lum" = "platre", r?: V3, lum?: number) => bx(L, p, s, k, f, r, M, lum, N);
  B([0, 1.2, -1.4], [3.2, 2.4, 2.8], c); for (const s of [-1, 1]) B([0, 3.0, -1.4 + s * 0.82], [3.6, 0.16, 2.1], t, "beton", [s * 0.72, 0, 0]); for (const x of [-1.5, 1.5]) { B([x, 2.75, -1.4], [0.16, 0.8, 1.7], c); B([x, 3.25, -1.4], [0.16, 0.5, 0.7], c); }
  B([0.9, 3.5, -1.4], [0.46, 1.3, 0.46], "#A85A42", "brique"); B([0.9, 4.16, -1.4], [0.56, 0.1, 0.56], "#6A3A2E", "brique"); B([0, 0.75, 0.02], [0.72, 1.5, 0.08], "#6A3A2A", "bois");
  for (const x of [-1.0, 1.0]) { const on = alea(i * 7 + x * 3) > 0.35; B([x, 1.35, 0.02], [0.72, 0.8, 0.08], on ? "#FFC870" : "#38466E", on ? "lum" : "platre", undefined, 1.5); B([x, 1.35, 0.07], [0.06, 0.8, 0.04], "#F2E8D4", "bois"); B([x, 0.9, 0.08], [0.9, 0.08, 0.16], "#F2E8D4", "bois"); }
}
export const sapin = (L: ListeO, p: V3, h: number, c = "#2E5A50"): void => { cy(L, [p[0], p[1] + h * 0.12, p[2]], [h * 0.07, h * 0.26, h * 0.07], "#5A3A2A", "bois", undefined, null, undefined, h > 3 && p[1] > -1 ? "tronc" : N); for (let i = 0; i < 4; i++) { const k = 1 - i * 0.24; cy(L, [p[0], p[1] + h * (0.3 + i * 0.19), p[2]], [h * 0.46 * k, h * 0.13, h * 0.46 * k], i % 2 ? nuance(c, 1.18) : c, "herbe", undefined, null, undefined, N); cy(L, [p[0], p[1] + h * (0.37 + i * 0.19), p[2]], [h * 0.3 * k, h * 0.1, h * 0.3 * k], nuance(c, 1.3), "herbe", undefined, null, undefined, N); } };
export const rayonCol = (R: number, u: number): number => R * (1 - 0.84 * u ** 0.86);
/** Colline ronde en terrasses, route en lacets sur la face avant, station au sommet. */
export function colline(L: ListeO, c: V3, R: number, h: number, lum = true): void {
  const n = 13;
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; cy(L, [c[0], c[1] + h * (i + 0.5) / n, c[2]], [2 * rayonCol(R, i / n), h / n + 0.04, 2 * rayonCol(R, i / n)], ["#3E6A5E", "#37605A", "#456F5E"][i % 3], "herbe", undefined, null, undefined, N); void u; }
  const P = lacets(c, R, h); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), e = R * 0.05; L.b.push({ m: tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.05, (a[2] + b[2]) / 2], [0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0], [e, 0.14, l + 0.3]), c: "#D8C8A8", k: "beton", nom: N }); if (lum && i % 3 === 0) sp(L, [a[0], a[1] + 0.55, a[2]], [0.26, 0.26, 0.26], "#FFD488", "lum", undefined, null, 1.9); }
  for (let i = 0; i < 34; i++) { const u = 0.04 + 0.8 * alea(i * 5), a = -1.5 + 3.0 * alea(i * 7), r = rayonCol(R, u) * 1.0; if (Math.abs(a - Math.sin(u * 14) * 0.62) < 0.16) continue; sapin(L, [c[0] + Math.sin(a) * r, c[1] + h * u - 0.3, c[2] + Math.cos(a) * r], R * (0.1 + 0.07 * alea(i)), i % 2 ? "#2A5650" : "#2E604E"); }
  station0(L, repere([c[0] - R * 0.02, c[1] + h, c[2] + R * 0.02], 0, R / 15));
}
/** Points de la route en lacets, du bas vers le sommet. */
export function lacets(c: V3, R: number, h: number): V3[] { const P: V3[] = []; for (let i = 0; i <= 54; i++) { const u = (i / 54) * 0.97, a = Math.sin(u * 14) * 0.62, r = rayonCol(R, u) + 0.25; P.push([c[0] + Math.sin(a) * r, c[1] + h * u, c[2] + Math.cos(a) * r]); } return P; }
/** La station : petite maison de bois ronde, grandes vitres chaudes, enseigne. */
function station0(L: ListeO, M: M4): void {
  bx(L, [0, 1.1, 0], [4.2, 2.2, 3.0], "#8A5A3A", "bois", undefined, M, undefined, N); bx(L, [0, 2.35, 0], [4.8, 0.3, 3.6], "#5A3A4A", "bois", undefined, M, undefined, N); bx(L, [-1.0, 1.25, 1.52], [1.7, 1.1, 0.06], "#FFC468", "lum", undefined, M, 1.7, N); bx(L, [1.3, 0.95, 1.52], [0.9, 1.8, 0.08], "#D8603A", "bois", undefined, M, undefined, N);
  for (const x of [-1.6, -0.4]) bx(L, [x, 1.25, 1.56], [0.08, 1.1, 0.04], "#F2E8D4", "bois", undefined, M, undefined, N); bx(L, [0, 3.0, 1.2], [4.4, 1.06, 0.12], "#2A2440", "bois", undefined, M, undefined, N); pq(L, [0, 3.0, 1.27], [4.2, 0.95], texEnseigne("RADIO LÀ-HAUT", "#2A2440", "#FFD27A", 0.226), { M, brut: 1.25 });
}
// ------------------------------------------------------------------ La chambre d'Ilyes
function chambre(): ListeO {
  const L = liste(), W = "#5A6AA8";
  sol(L, 0, 0.6, 6.6, 7, "#A8754A"); mur(L, [-3.2, -2.9], [3.2, -2.9], 4.6, { c: W, ouv: [{ d: 0.55, l: 1.5, h: 1.5, y: 2.0 }] }); mur(L, [-3.2, 4], [-3.2, -2.9], 4.6, { c: nuance(W, 0.93) }); mur(L, [3.2, -2.9], [3.2, 4], 4.6, { c: nuance(W, 0.93) });
  fenetre(L, [-1.9, 2.75, -2.86], 0, 1.4, 1.4, { rideau: "#E8A04A" });
  lit(L, repere(LIT_I), [1.95, 3.4], "#A8683E", "#F2ECE0", "#E8A03A", H_LIT); tapis(L, [0.3, 0, 1.6], [3.4, 1.9], "#D86A4A", "#F2D8A8");
  // table de nuit, réveil
  commode(L, repere([1.62, 0, -2.2]), [0.9, 0.92, 0.72], "#A8683E", 2); bx(L, [1.62, 1.13, -2.12], [0.62, 0.36, 0.26], "#26262E", "lisse", [0, -0.12, 0], null, undefined, N); pq(L, [1.605, 1.13, -1.985], [0.54, 0.24], texReveil(), { r: [0, -0.12, 0], brut: 1.3 });
  etagere(L, repere([2.88, 0, 0.6], -PI / 2), [1.9, 2.4, 0.5], 7); pileLivres(L, [-1.5, 0, -0.6], 4, 5); sp(L, [-2.2, 0.27, 0.6], [0.54, 0.54, 0.54], "#F26A3A", "lisse");
  // guirlande, affiches sans texte
  for (let i = 0; i < 12; i++) sp(L, [-0.5 + i * 0.3, 3.7 - 0.22 * Math.sin((i / 11) * PI) * (i % 2 ? 1 : 0.8), -2.7], [0.1, 0.13, 0.1], ["#FFD27A", "#FF9A6A", "#9AC8FF"][i % 3], "lum", undefined, null, 1.7); cadreMur(L, [0.3, 2.7, -2.72], "#F2B04A"); cadreMur(L, [1.3, 2.9, -2.72], "#7AC0B0"); cadreMur(L, [2.35, 2.6, -2.72], "#E87A6A");
  // les pantoufles d'une journée : une paire de baskets au pied du lit
  for (const x of [1.25, 1.55]) bx(L, [x, 0.09, 0.3], [0.24, 0.16, 0.56], "#E8E4DA", "cuir", [0, 0.3 * (x - 1), 0], null, undefined, N);
  return L;
}
/** Fond flou derrière le téléphone en gros plan : la couette orange, la fenêtre de lune. */
function tel(): ListeO {
  const L = liste(); bx(L, [0, -2.4, -5], [16, 3, 7], "#D88A34", "tissu", [0.12, 0, 0], null, undefined, N); for (let i = 0; i < 7; i++) sp(L, [-6 + i * 2, -0.95 + 0.2 * alea(i), -4.6 + alea(i * 3)], [2.4, 0.9, 3.2], i % 2 ? "#E8A03A" : "#D88A34", "tissu");
  bx(L, [0, 4, -9.2], [22, 16, 0.3], "#4A5A9A", "platre", undefined, null, undefined, N); bx(L, [-3.0, 4.6, -9.0], [3.0, 3.4, 0.1], "#A8C0FF", "lum", undefined, null, 0.9, N); for (const x of [-4.5, -3, -1.5]) bx(L, [x, 4.6, -8.9], [0.2, 3.6, 0.2], "#F2E8D4", "bois", undefined, null, undefined, N); for (let i = 0; i < 10; i++) sp(L, [0.4 + i * 0.75, 6.6 - 0.8 * Math.sin((i / 9) * PI), -8.6], [0.32, 0.4, 0.32], ["#FFD27A", "#FF9A6A", "#9AC8FF"][i % 3], "lum", undefined, null, 1.8);
  return L;
}
// ------------------------------------------------------------------ Le perron de la maison
function perron(rue: boolean): ListeO {
  const L = liste(), W = "#E8CFA8", H = 5.4;
  sol(L, 0, 6, 44, 20, "#5E8A58", "herbe", 0); bx(L, [0, 0.01, 3.3], [2.2, 0.03, 3.4], "#C8B8A0", "pave", undefined, null, undefined, N); bx(L, [0, 0.02, 7.4], [44, 0.06, 4.6], "#5A5A6E", "beton", undefined, null, undefined, N); for (const z of [4.95, 9.85]) for (let i = 0; i < 8; i++) bx(L, [-19.25 + i * 5.5, 0.06, z], [5.45, 0.16, 0.3], "#B8B0A8", "pierre", undefined, null, undefined, N); for (let i = 0; i < 9; i++) bx(L, [-18 + i * 4.4, 0.031, 7.4], [1.8, 0.06, 0.16], "#E8E0D0", "beton", undefined, null, undefined, N);
  mur(L, [-4.4, 0], [4.4, 0], H, { c: W, soubassement: { h: 0.7, c: "#A89A8A", k: "pierre" }, cadre: "#F8F0E0", corniche: "#F8F0E0", ouv: [{ d: 1.25, l: 1.6, h: 1.5, y: 1.8 }, { d: 3.65, l: 1.5, h: 3.3, y: H_PER }, { d: 5.95, l: 1.6, h: 1.5, y: 1.8 }] });
  for (const x of [-4.4, 4.4]) mur(L, [x, x < 0 ? -5 : 0], [x, x < 0 ? 0 : -5], H, { c: nuance(W, 0.9) }); bx(L, [0, H + 0.75, -1.0], [9.8, 0.2, 3.4], "#A8483A", "beton", [0.62, 0, 0], null, undefined, N); for (let i = 0; i < 6; i++) bx(L, [0, H - 0.08 + i * 0.36, 0.42 - i * 0.5], [9.84, 0.07, 0.12], "#8A3A30", "beton", [0.62, 0, 0], null, undefined, N); tube(L, [-4.9, H - 0.15, 0.5], [4.9, H - 0.15, 0.5], 0.13, "#8A92A0", "metal");
  // le couloir derrière la porte
  bx(L, [0, H_PER - 0.1, -2.1], [2.6, 0.2, 4.0], "#A8754A", "parquet", undefined, null, undefined, "sol"); for (const x of [-1.35, 1.35]) bx(L, [x, 2.4, -2.1], [0.1, 4, 4], "#E8A868", "platre", undefined, null, undefined, "mur"); bx(L, [0, 2.4, -4.1], [2.8, 4, 0.1], "#E8A868", "platre", undefined, null, undefined, "mur"); cadreMur(L, [0.5, 2.4, -4.02], "#7AC0B0"); cadreMur(L, [-0.3, 2.7, -4.02], "#E87A6A");
  for (const x of [-2.35, 2.35]) fenetre(L, [x, 2.55, 0.02], 0, 1.5, 1.4, { c: "#F8F0E0", dehors: x > 0 ? "#FFB45A" : "#4A5A90", lum: x > 0 ? 1.25 : 0.35, rideau: x > 0 ? "#D86A4A" : undefined });
  for (const x of [-2.35, 2.35]) for (const s of [-1, 1]) { bx(L, [x + s * 1.12, 2.55, 0.2], [0.56, 1.56, 0.08], "#3E8A8A", "bois", undefined, null, undefined, N); for (let k = 0; k < 6; k++) bx(L, [x + s * 1.12, 1.98 + k * 0.23, 0.25], [0.44, 0.05, 0.03], "#2E6A6E", "bois", undefined, null, undefined, N); }
  // perron, marche, lanternes, pots
  bx(L, [0, H_PER / 2, P_PER / 2 + 0.08], [4.0, H_PER, P_PER - 0.14], "#B8AC9C", "pierre", undefined, null, undefined, "perron"); bx(L, [0, H_PER - 0.03, P_PER / 2 + 0.1], [4.12, 0.08, P_PER - 0.04], "#D0C6B6", "pierre", undefined, null, undefined, "perron"); bx(L, [0, H_PER / 4, P_PER + 0.26], [1.3, H_PER / 2, 0.46], "#C4B8A8", "pierre", undefined, null, undefined, "marche");
  for (const x of [-1.15, 1.15]) { bx(L, [x, 3.35, 0.24], [0.08, 0.08, 0.3], "#2E2E3A", "metal", undefined, null, undefined, N); bx(L, [x, 3.1, 0.38], [0.26, 0.36, 0.26], "#FFD48A", "lum", undefined, null, 1.7, N); for (const y of [2.9, 3.3]) bx(L, [x, y, 0.38], [0.32, 0.06, 0.32], "#2E2E3A", "metal", undefined, null, undefined, N); }
  plante(L, [-1.72, H_PER, 0.5], 0.95, 0.3, "#D8603A", 2); plante(L, [1.72, H_PER, 0.5], 0.8, 0.5, "#4A8AA0", 6);
  // jardin : haies, arbre, boîte aux lettres, voisins
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { sp(L, [s * (2.0 + i * 0.95), 0.42, 4.2], [1.15, 0.95, 0.8], i % 2 ? "#3E7A54" : "#4A8A5A", "herbe"); } for (let i = 0; i < 7; i++) sp(L, [s * (2.3 + 0.32 * i), 0.28 + 0.1 * (i % 2), 0.72], [0.24, 0.24, 0.24], ["#FF7A8A", "#FFD04A", "#FFFFFF"][i % 3], "laine"); touffes(L, s * 3.4, 2.5, 3.2, 2.2, 16, 0, "#6A9A5A", 0, s * 3); }
  arbre(L, [-5.6, 0, 2.2], 5.2, 0.4, { c: "#4A8A5E", g: 3 }); arbre(L, [6.3, 0, 1.6], 6, 0.9, { c: "#3E7E5A", g: 5 });
  cy(L, [3.12, 0.6, 3.9], [0.1, 1.2, 0.1], "#7A4A2E", "bois", undefined, null, undefined, "boite aux lettres"); bx(L, [3.12, 1.32, 3.9], [0.44, 0.38, 0.62], "#E0483A", "tole", undefined, null, undefined, "boite aux lettres"); bx(L, [3.12, 1.36, 4.22], [0.3, 0.05, 0.02], "#5A1A16", "mat", undefined, null, undefined, N);
  for (const [x, i] of [[-10.5, 1], [10.8, 2], [-15.5, 4], [16, 3]] as Array<[number, number]>) maisonnette(L, repere([x, 0, -1.4], 0, 1.65), i); lampadaire(L, [-4.6, 0, 5.3], 0, 1, 5.6);
  if (rue) for (let i = 0; i < 12; i++) { const x = -22 + i * 4; sapin(L, [x, 0, -9 - 3 * alea(i)], 6 + 2 * alea(i * 3)); }
  return L;
}
// ------------------------------------------------------------------ La ville vue du ciel
export type Mson = { p: V3; ry: number; e: number; i: number };
export const MAISONS: Mson[] = (() => { const R: Mson[] = []; for (let i = 0; i < 40; i++) { const c = i % 8, r = Math.floor(i / 8), x = -19 + c * 4.6 + 1.6 * (alea(i) - 0.5) + (r % 2) * 2.2, z = 9 - r * 5.0 + 1.4 * (alea(i * 3) - 0.5); if (Math.hypot(x - COL[0], z - COL[2]) < RCOL + 1.5 || x > 17) continue; R.push({ p: [x, 0, z], ry: 0.5 * (alea(i * 7) - 0.5), e: 0.82 + 0.25 * alea(i * 11), i }); } return R; })();
export const cheminee = (m: Mson): V3 => { const c = Math.cos(m.ry), s = Math.sin(m.ry), e = m.e; return [m.p[0] + (0.9 * c - 1.4 * s) * e, 4.2 * e, m.p[2] + (-0.9 * s - 1.4 * c) * e]; };
function ville(): ListeO {
  const L = liste(); bx(L, [0, -0.3, -20], [170, 0.6, 130], "#35564E", "herbe", undefined, null, undefined, N);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 8; i++) bx(L, [-24 + i * 5.9, 0.03, 11.4 - r * 5.0], [5.95, 0.08, 1.1], "#6A6A80", "beton", undefined, null, undefined, N); for (const m of MAISONS) maisonnette(L, repere(m.p, m.ry, m.e), m.i);
  for (let i = 0; i < 34; i++) { const x = -23 + 39 * alea(i * 3), z = 10 - 24 * alea(i * 5); if (Math.hypot(x - COL[0], z - COL[2]) < RCOL + 1 || MAISONS.some((m) => Math.hypot(m.p[0] - x, m.p[2] - z) < 2.3)) continue; sapin(L, [x, 0, z], 2.2 + 1.6 * alea(i)); }
  for (let i = 0; i < 16; i++) { const x = -22 + i * 2.6, z = 11.9 - 5 * (i % 5); if (Math.hypot(x - COL[0], z - COL[2]) < RCOL + 1) continue; cy(L, [x, 0.9, z], [0.07, 1.8, 0.07], "#3A3A4A", "metal", undefined, null, undefined, N); sp(L, [x, 1.9, z], [0.3, 0.3, 0.3], "#FFE0A0", "lum", undefined, null, 2); }
  colline(L, COL, RCOL, HCOL); for (const [x, z, R, h] of [[-24, -52, 20, 12], [38, -46, 18, 10], [-2, -64, 26, 13]] as V4[]) for (let i = 0; i < 6; i++) cy(L, [x, (h * (i + 0.5)) / 6, z], [2 * R * (1 - i / 6.5), h / 6 + 0.05, 2 * R * (1 - i / 6.5)], i % 2 ? "#2A4A58" : "#2E5060", "herbe", undefined, null, undefined, N);
  return L;
}
type V4 = [number, number, number, number];
// ------------------------------------------------------------------ La route en lacets, face au vide
export const PENTE = 0.17, solRoute = (z: number): number => Math.tan(PENTE) * z;
function route(): ListeO {
  const L = liste(), M = tr(null, [0, 0, 0], [-PENTE, 0, 0]);
  for (let i = 0; i < 9; i++) { const z = -26 + i * 6; bx(L, [0, -0.15, z], [3.6, 0.3, 6.02], "#6E6A80", "beton", undefined, M, undefined, "sol"); bx(L, [0, -0.014, z], [0.12, 0.06, 2.6], "#E8DCC0", "beton", undefined, M, undefined, N); bx(L, [6.2, 0.35, z], [8.8, 1.3, 6.02], "#4A7A5E", "herbe", [0, 0, 0.22], M, undefined, "talus"); bx(L, [-2.9, -0.35, z], [2.2, 0.5, 6.02], "#4A7A5E", "herbe", [0, 0, 0.1], M, undefined, N); }
  for (let i = 0; i < 18; i++) { const z = -26 + i * 2.8; cy(L, [-2.25, 0.35, z], [0.16, 0.95, 0.16], "#8A5A3A", "bois", undefined, M, undefined, N); bx(L, [-2.25, 0.62, z + 1.4], [0.09, 0.16, 2.82], "#F2E8D4", "bois", undefined, M, undefined, N); }
  for (let i = 0; i < 13; i++) { const z = -25 + i * 3.4 + alea(i), x = 4.0 + 2.6 * alea(i * 3); sapin(L, [x, solRoute(z) + 0.6 + (x - 3) * 0.2, z], 3.6 + 2.4 * alea(i * 5)); } for (let i = 0; i < 26; i++) { const z = -14 + 24 * alea(i * 3); sp(L, [2.1 + 1.2 * alea(i), solRoute(z) + 0.14, z], [0.2, 0.2, 0.2], ["#FFD04A", "#FFFFFF", "#C8A0FF"][i % 3], "laine"); }
  pancarte(L, [2.55, solRoute(0.6), 0.6], -0.3, [1.9, 0.62], texEnseigne("LA RADIO ↑", "#2A4A8A", "#FFFFFF", 0.33), 2.5);
  // la ville, loin en bas
  bx(L, [0, -19, -74], [190, 0.6, 96], "#2E4E50", "herbe", undefined, null, undefined, N); for (let i = 0; i < 46; i++) maisonnette(L, repere([-34 + 9.2 * (i % 8) + 3 * alea(i), -18.7, -38 - 7.5 * Math.floor(i / 8) - 3 * alea(i * 3)], 0.6 * alea(i * 5) - 0.3, 1.25), i); for (let i = 0; i < 30; i++) sp(L, [-36 + 72 * alea(i * 3), -16.4, -36 - 44 * alea(i * 7)], [0.5, 0.5, 0.5], "#FFE0A0", "lum", undefined, null, 2);
  return L;
}
// ------------------------------------------------------------------ La salle des boîtes
export const CW = 0.92, CH = 0.68;
const TE = ["#C68F54", "#B87E46", "#D09C62", "#AE7440", "#C08850", "#D6A66C", "#BC8450"];
/** Un mur de boîtes : `M` = repère au sol, au milieu, face vers +z ; `trou` = passage de porte (x centre, largeur, hauteur). */
function murBoites(L: ListeO, M: M4, l: number, g: number, trou?: [number, number, number]): void {
  const n = Math.round(l / CW), w = l / n, m = Math.floor(SH / CH);
  bx(L, trou ? [(-l / 2 + trou[0] - trou[1] / 2) / 2, SH / 2, -0.36] : [0, SH / 2, -0.36], trou ? [l / 2 + trou[0] - trou[1] / 2, SH, 0.12] : [l, SH, 0.12], "#5A3A2A", "bois", undefined, M, undefined, "mur");
  if (trou) { const a = trou[0] + trou[1] / 2, b = l / 2; bx(L, [(a + b) / 2, SH / 2, -0.36], [b - a, SH, 0.12], "#5A3A2A", "bois", undefined, M, undefined, "mur"); bx(L, [trou[0], (trou[2] + SH) / 2, -0.36], [trou[1], SH - trou[2], 0.12], "#5A3A2A", "bois", undefined, M, undefined, "mur"); }
  for (let j = 0; j <= m; j++) for (let k = 0; k < 2; k++) { const y = 0.05 + j * CH; if (trou && y < trou[2]) { const a = k ? trou[0] + trou[1] / 2 : -l / 2, b = k ? l / 2 : trou[0] - trou[1] / 2; bx(L, [(a + b) / 2, y, 0], [b - a, 0.07, 0.62], "#8A5A38", "bois", undefined, M, undefined, "rayonnage"); } else bx(L, [(k ? 1 : -1) * (l / 4), y, 0], [l / 2 + 0.01, 0.07, 0.62], "#8A5A38", "bois", undefined, M, undefined, "rayonnage"); }
  for (let i = 0; i <= n; i += 2) { const x = -l / 2 + i * w; if (trou && Math.abs(x - trou[0]) < trou[1] / 2 - 0.02) { bx(L, [x, (trou[2] + SH) / 2, 0], [0.07, SH - trou[2], 0.62], "#7A4E30", "bois", undefined, M, undefined, N); continue; } for (let k = 0; k < 3; k++) bx(L, [x, SH * (k + 0.5) / 3, 0], [0.07, SH / 3, 0.62], "#7A4E30", "bois", undefined, M, undefined, "rayonnage"); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const x = -l / 2 + (i + 0.5) * w, y = 0.09 + j * CH, a = alea(g + i * 7 + j * 31), q = alea(g + i * 13 + j * 5); if (trou && y < trou[2] && Math.abs(x - trou[0]) < trou[1] / 2 + w * 0.4) continue; if (a > 0.965) continue;
    const s: V3 = [w * (0.78 + 0.08 * q), CH * (0.7 + 0.1 * a), 0.5], z = 0.05 + 0.05 * q; bx(L, [x, y + s[1] / 2, z], s, TE[Math.floor(q * 7)], "papier", [0, 0.05 * (a - 0.5), 0], M, undefined, N); bx(L, [x, y + s[1] + 0.012, z], [s[0] + 0.03, 0.05, 0.53], TE[Math.floor(a * 7)], "papier", [0, 0.05 * (a - 0.5), 0], M, undefined, N);
    if (y < 10.5) bx(L, [x, y + s[1] * 0.46, z + 0.262], [s[0] * 0.46, s[1] * 0.34, 0.016], "#FFF6DC", "papier", undefined, M, undefined, N); if (q > 0.72) bx(L, [x + (a - 0.5) * 0.3, y + s[1] + 0.0, z + 0.27], [0.1, 0.24, 0.02], "#FFD890", "lum", [0.1, 0, 0.3 * (a - 0.5)], M, 1.5, N);
  }
}
function station(porte: boolean): ListeO {
  const L = liste(); sol(L, 0, 0, SX * 2 + 0.6, SZ * 2 + 0.6, "#A8683E"); for (let i = 0; i < 3; i++) cy(L, [0, 0.012 + i * 0.006, -0.1], [6.2 - i * 0.8, 0.02, 6.2 - i * 0.8], ["#8A3A3A", "#F0D0A0", "#A8483E"][i], "laine", undefined, null, undefined, N);
  murBoites(L, tr(null, [0, 0, -SZ]), SX * 2, 3); murBoites(L, tr(null, [-SX, 0, 0], [0, PI / 2, 0]), SZ * 2, 41); murBoites(L, tr(null, [SX, 0, 0], [0, -PI / 2, 0]), SZ * 2, 77);
  if (porte) { murBoites(L, tr(null, [0, 0, SZ], [0, PI, 0]), SX * 2, 111, [0, 1.84, 3.4]); sol(L, 0, 8.2, 6, 4.8, "#4A6A5A", "herbe"); }
  // la verrière : c'est par là que les messages arrivent
  for (const [x, z, a, b] of [[0, -4.2, 9.2, 2.6], [0, 3.6, 9.2, 3.8], [-3.5, -0.6, 2.2, 4.6], [3.5, -0.6, 2.2, 4.6]] as V4[]) bx(L, [x, SH + 0.1, z], [a, 0.2, b], "#6A4430", "bois", undefined, null, undefined, N); for (let i = 0; i < 4; i++) bx(L, [-2.4 + i * 1.6, SH + 0.05, -0.6], [0.12, 0.16, 4.6], "#D8B04A", "metal", undefined, null, undefined, N); for (const z of [-2.0, -0.6, 0.8]) bx(L, [0, SH + 0.05, z], [4.9, 0.16, 0.12], "#D8B04A", "metal", undefined, null, undefined, N);
  // rail de l'échelle, guirlandes d'ampoules suspendues
  tube(L, [-SX + 0.4, 6.3, -SZ + 0.42], [SX - 0.4, 6.3, -SZ + 0.42], 0.09, "#D8B04A", "metal"); for (const y of [5.2, 8.2, 11.2]) for (let i = 0; i < 9; i++) { const x = -4 + i, c = 0.7 * Math.sin((i / 8) * PI); sp(L, [x, y - c, -3.6 + 0.3 * (i % 2)], [0.17, 0.2, 0.17], "#FFD890", "lum", undefined, null, 2); if (i < 8) tube(L, [x, y - c + 0.1, -3.6 + 0.3 * (i % 2)], [x + 1, y + 0.1 - 0.7 * Math.sin(((i + 1) / 8) * PI), -3.6 + 0.3 * ((i + 1) % 2)], 0.025, "#2A2420"); }
  // le studio : bureau, console, platine, disques, lampe
  const B = repere(BUREAU, 0.42); table(L, B, [2.3, 1.1, 1.0], "#8A4E2E", "bois", "bureau"); bx(L, [0.42, 1.18, 0.05], [1.1, 0.16, 0.7], "#2E3038", "lisse", [0.12, 0, 0], B, undefined, N); for (let i = 0; i < 6; i++) { bx(L, [0.02 + i * 0.16, 1.27, 0.08], [0.03, 0.03, 0.42], "#14151A", "mat", [0.12, 0, 0], B, undefined, N); bx(L, [0.02 + i * 0.16, 1.3, -0.05 + 0.22 * alea(i)], [0.09, 0.05, 0.06], "#F2E8D4", "lisse", undefined, B, undefined, N); sp(L, [0.02 + i * 0.16, 1.29, 0.33], [0.05, 0.05, 0.05], ["#FF5A3A", "#FFC84A", "#6AE08A"][i % 3], "lum", undefined, B, 1.8); }
  bx(L, [-0.66, 1.17, 0], [0.8, 0.14, 0.76], "#C08850", "bois", undefined, B, undefined, N); cy(L, [-0.68, 1.27, 0], [0.62, 0.03, 0.62], "#16161C", "lisse", undefined, B, undefined, N); cy(L, [-0.68, 1.29, 0], [0.2, 0.012, 0.2], "#E0603A", "papier", undefined, B, undefined, N); tube(L, ...([[-0.32, 1.32, -0.28], [-0.5, 1.3, 0.12]].map((v) => { const e = B.elements; return [e[0] * v[0] + e[8] * v[2] + e[12], v[1], e[2] * v[0] + e[10] * v[2] + e[14]] as V3; }) as [V3, V3]), 0.03, "#D8DCE2", "metal");
  for (let i = 0; i < 16; i++) bx(L, [-0.9 + i * 0.075, 0.34, 0.3], [0.05, 0.6, 0.62], ["#E0603A", "#2E6A9A", "#F2C048", "#5AA88A", "#8A4A8A", "#F2E8D4"][i % 6], "papier", [0, 0, 0.05 * (alea(i) - 0.5)], B, undefined, N);
  cy(L, [0.98, 1.16, -0.32], [0.3, 0.06, 0.3], "#D8B04A", "metal", undefined, B, undefined, N); cy(L, [0.98, 1.4, -0.32], [0.05, 0.5, 0.05], "#D8B04A", "metal", undefined, B, undefined, N); cy(L, [0.98, 1.72, -0.32], [0.44, 0.24, 0.44], "#3E9A6A", "lum", undefined, B, 1.1, N);
  // caisses en bois : le siège d'Ilyes, la marche du micro
  for (const [p, h, w] of [[CAISSE, H_CAISSE, 1.15], [MARCHE, H_MARCHE, 1.3]] as Array<[V3, number, number]>) { bx(L, [p[0], h / 2, p[2]], [w, h, 0.9], "#C89458", "bois", undefined, null, undefined, "caisse"); for (const y of [0.12, h - 0.1]) bx(L, [p[0], y, p[2] + 0.455], [w + 0.03, 0.1, 0.03], "#8A5A34", "bois", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [p[0] + s * (w / 2 - 0.06), h / 2, p[2] + 0.46], [0.1, h, 0.03], "#8A5A34", "bois", undefined, null, undefined, N); }
  boite(L, repere([3.35, 0, 0.9], -0.6), [0.9, 0.6, 0.8]); boite(L, repere([3.3, 0.66, 0.95], -0.35), [0.8, 0.5, 0.7], { c: "#D09C62" }); boite(L, repere([3.5, 0, -0.35], -0.9), [0.86, 0.56, 0.74], { c: "#B87E46" }); boite(L, repere([-3.6, 0, 1.5], 0.7), [0.9, 0.6, 0.8], { c: "#BC8450" }); plante(L, [3.55, 0, -2.3], 1.5, 0.6, "#D8603A", 4);
  return L;
}
// ------------------------------------------------------------------ Le souvenir dans sa boule de verre
function globe(): ListeO {
  const L = liste(); cy(L, [0, -0.12, 0], [6.4, 0.24, 6.4], "#B8855A", "parquet", undefined, null, undefined, "sol"); cy(L, [0, -0.55, 0], [6.9, 0.7, 6.9], "#7A4430", "bois", undefined, null, undefined, N); cy(L, [0, -0.98, 0], [7.4, 0.24, 7.4], "#5E3226", "bois", undefined, null, undefined, N); cy(L, [0, -0.25, 0], [7.0, 0.07, 7.0], "#D8B04A", "metal", undefined, null, undefined, N);
  // la porte seule, avec son cadre : fermée depuis un an
  for (const z of [-0.88, 0.88]) bx(L, [0, 1.66, z], [0.34, 3.32, 0.2], "#F2E8D4", "bois", undefined, null, undefined, "cadre"); bx(L, [0, 3.4, 0], [0.38, 0.22, 2.1], "#F2E8D4", "bois", undefined, null, undefined, "cadre"); bx(L, [0, 1.62, 0], [0.14, 3.24, 1.58], "#8A5A7A", "bois", undefined, null, undefined, "porte");
  for (const s of [-1, 1]) { for (const [y, h] of [[0.85, 1.15], [2.35, 1.3]]) bx(L, [s * 0.085, y, 0], [0.04, h, 1.12], "#A8749A", "bois", undefined, null, undefined, N); sp(L, [s * 0.16, 1.5, -0.58], [0.15, 0.15, 0.15], "#E8C050", "metal"); }
  // un côté chacun : la guirlande bleue du petit, la lampe orange du grand
  tapis(L, [-1.55, 0.0, 0.25], [1.9, 1.6], "#3E5AA0", "#A8C0F0"); tapis(L, [1.55, 0.0, 0.25], [1.9, 1.6], "#B8603A", "#F2D0A0"); sp(L, [-2.35, 0.22, -0.75], [0.44, 0.44, 0.44], "#F26A3A", "lisse"); pileLivres(L, [-1.75, 0, -1.25], 4, 9); boite(L, repere([1.75, 0, -1.25], 0.3), [0.8, 0.5, 0.7]); cy(L, [2.35, 0.45, -0.6], [0.44, 0.9, 0.44], "#7A4A2E", "bois", undefined, null, undefined, "tabouret"); cy(L, [2.35, 1.2, -0.6], [0.5, 0.36, 0.5], "#FFB85A", "lum", undefined, null, 1.5, N); cy(L, [2.35, 0.97, -0.6], [0.1, 0.16, 0.1], "#D8B04A", "metal", undefined, null, undefined, N);
  for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 2.4 + 0.65 * alea(i * 3); sp(L, [Math.sin(a) * r, 0.03, Math.cos(a) * r], [0.5, 0.16, 0.5], "#F2F6FF", "neige"); }
  return L;
}
// ------------------------------------------------------------------ Les petites scènes de lumière : un bout de pièce posé dans le noir
function ilot(L: ListeO, c: string): void { cy(L, [0, -0.14, 0], [6.6, 0.28, 6.6], c, "parquet", undefined, null, undefined, "sol"); cy(L, [0, -0.22, 0], [6.8, 0.2, 6.8], "#D8B04A", "metal", undefined, null, undefined, N); }
function gateauK(): ListeO {
  const L = liste(); ilot(L, "#9A6A48"); mur(L, [-2.5, -1.9], [2.5, -1.9], 4.0, { c: "#5E7A9A", ouv: [{ d: 0.5, l: 1.3, h: 1.4, y: 1.9 }] }); fenetre(L, [-1.35, 2.6, -1.85], 0, 1.2, 1.3, { dehors: "#3A4A90", lum: 0.7 });
  table(L, repere([0, 0, 0.35]), [2.3, 1.1, 1.05], "#C08850"); bx(L, [0, 1.115, 0.35], [1.7, 0.02, 1.0], "#F6EEDC", "tissu", undefined, null, undefined, N); commode(L, repere([1.75, 0, -1.4]), [1.2, 1.15, 0.7], "#E8E0D0", 2);
  // sa chaise ; une assiette de trop, une chaise vide
  chaise(L, repere([0, 0, -0.84]), ASSISE(EK) + 0.04, "#8A5A34"); chaise(L, repere([-1.62, 0, 0.42], PI / 2), 0.5, "#C08850");
  for (const x of [-0.8, 0.8]) { cy(L, [x, 1.14, 0.45], [0.42, 0.03, 0.42], "#F6F2EA", "lisse", undefined, null, undefined, N); } for (let i = 0; i < 9; i++) { const c = [ "#FF7A5A", "#FFD04A", "#6AC0E0"][i % 3]; bx(L, [-2.0 + i * 0.5, 3.45 - 0.3 * Math.sin((i / 8) * PI), -1.72], [0.3, 0.3, 0.03], c, "papier", [0, 0, PI / 4], null, undefined, N); }
  bx(L, [1.75, 1.42, -1.4], [0.6, 0.5, 0.4], "#D8DCE2", "metal", undefined, null, undefined, N); return L;
}
function chambreK(): ListeO {
  const L = liste(); ilot(L, "#8A5A40"); mur(L, [-2.5, -1.9], [2.5, -1.9], 4.0, { c: "#6A5A8A" }); cadreMur(L, [-0.9, 2.7, -1.72], "#F2B04A"); cadreMur(L, [0.1, 2.9, -1.72], "#7AC0B0"); cadreMur(L, [0.75, 2.5, -1.72], "#E87A6A");
  const M = tr(null, [0, 0, -0.6], [0, PI / 2, 0]); lit(L, M, [1.7, 3.6], "#7A4A2E", "#E8E0D0", "#4A6AA0", 0.62); commode(L, repere([2.35, 0, -1.2], -0.3), [0.7, 0.9, 0.6], "#A8683E", 2); cy(L, [2.35, 1.0, -1.2], [0.1, 0.24, 0.1], "#D8B04A", "metal", undefined, null, undefined, N); cy(L, [2.35, 1.3, -1.2], [0.56, 0.42, 0.56], "#FFC070", "lum", undefined, null, 1.5, N); for (const x of [-1.3, -1.0]) bx(L, [x, 0.09, 0.9], [0.24, 0.17, 0.6], "#E8E4DA", "cuir", [0, 0.2, 0], null, undefined, N); return L;
}
// ------------------------------------------------------------------ La route de la vallée
function vallee(): ListeO {
  const L = liste(); bx(L, [0, -0.3, -30], [220, 0.6, 130], "#3E6A54", "herbe", undefined, null, undefined, N); for (let i = 0; i < 16; i++) { bx(L, [-45 + i * 6, -0.15, 0], [6.02, 0.36, 5.0], "#5E5E74", "beton", undefined, null, undefined, "sol"); bx(L, [-45 + i * 6, 0.012, 0], [2.4, 0.06, 0.14], "#F0E4C8", "beton", undefined, null, undefined, N); for (const z of [-2.35, 2.35]) bx(L, [-45 + i * 6, 0.012, z], [6.02, 0.06, 0.1], "#F0E4C8", "beton", undefined, null, undefined, N); }
  for (let i = 0; i < 5; i++) lampadaire(L, [-22 + i * 11, 0, -3.4], 0, 1, 5.6); for (let i = 0; i < 24; i++) { const x = -40 + i * 3.5, z = -8 - 12 * alea(i * 3); sapin(L, [x, 0, z], 4.4 + 2.6 * alea(i)); } for (let i = 0; i < 30; i++) bx(L, [-40 + i * 2.8, 0.45, -5.2], [0.14, 0.9, 0.14], "#8A5A3A", "bois", undefined, null, undefined, N); for (let i = 0; i < 14; i++) for (const y of [0.4, 0.72]) bx(L, [-38 + i * 5.6, y, -5.2], [5.62, 0.1, 0.06], "#A87A50", "bois", undefined, null, undefined, N);
  for (const s of [-1, 1]) touffes(L, 0, s > 0 ? 4.6 : -4.4, 40, 2, 40, 0, "#5A8A60", 0, s * 5); pancarte(L, [-4.4, 0, -3.6], 0.35, [2.5, 0.82], texEnseigne("← LA COLLINE", "#2A4A8A", "#FFFFFF", 0.33), 2.7);
  colline(L, COLV, 30, 30); for (let i = 0; i < 22; i++) maisonnette(L, repere([12 + 5.2 * (i % 8) + 2 * alea(i), 0, -30 - 6 * Math.floor(i / 8)], 0.4 * alea(i) - 0.2, 1.1), i); for (const [x, z, R, h] of [[-62, -80, 34, 20], [44, -92, 40, 22]] as V4[]) for (let i = 0; i < 6; i++) cy(L, [x, (h * (i + 0.5)) / 6, z], [2 * R * (1 - i / 6.5), h / 6 + 0.05, 2 * R * (1 - i / 6.5)], i % 2 ? "#2A4A58" : "#2E5060", "herbe", undefined, null, undefined, N);
  return L;
}
void ECH_Z;
export const fixe = memoLieu((ou) => {
  switch (ou) {
    case "cuisine": case "mini1": return cuisine();
    case "chambre": return chambre();
    case "tel": return tel();
    case "perron": case "aube": return perron(false);
    case "rueK": return perron(true);
    case "ville": return ville();
    case "route": return route();
    case "station": case "mini2": return station(false);
    case "stationP": return station(true);
    case "globe": return globe();
    case "gateau": return gateauK();
    case "chambreK": return chambreK();
    default: return vallee();
  }
});
