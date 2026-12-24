/** « Règle n°27 » (carton) — décors fixes : la rue des règles, le jardin du voisin et sa montagne, la maison (des trappes au plafond, pour les cartons), la chambre de Mia. PUR. */
import { ASSISE, affiche, arbre, banc, cadre, canape, chaise, commode, etagere, lampadaire, lampadaireSalon, maison, mur, nuance, pancarte, pileLivres, plante, porte, radiateur, sol, suspension, table, tapis, tasse, touffes } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { memoLieu } from "../atelier/Scene";
import { tr, type M4 } from "../fleurs/poses";
import { ARDOISE, BANC, CAFE, H_MARCHE, HM, PANNEAU, PI, RY_ARD, RY_BANC, SOMMET, TOUR, TROU_C, TROU_K, TROU_S, ZC, ZP, alea, mel, type V3 } from "./histoire";
import { N, TEINTES, carton, rep } from "./objets";
import { texArdoise, texChute, texDessin, texEnseigne, texHoraires, texHorloge, texMia, texNuit, texRegle, texRue, type Txt } from "./toile";

const S = (L: ListeO, p: V3, s: V3, c: string, M: M4 | null = null): void => sp(L, p, s, c, "mat", undefined, M);
// ------------------------------------------------------------------ La rue
/** Tente et comptoir du café, chaises, table de deux. */
function cafe(L: ListeO): void {
  const x = 5.35, z = -8.4, M = rep([x, 0, z], -PI / 2);
  bx(L, [0, 3.2, -2.0], [7.4, 6.4, 4.0], "#D98A5C", "platre", undefined, M, undefined, "maison"); bx(L, [0, 0.42, -1.96], [7.46, 0.84, 4.0], "#8A4A34", "carrelage", undefined, M, undefined, N);
  bx(L, [-1.2, 1.85, 0.04], [3.6, 2.2, 0.1], "#FFD79A", "lum", undefined, M, 0.75, N); for (const q of [-3.0, -1.2, 0.6]) bx(L, [q, 1.85, 0.12], [0.14, 2.4, 0.14], "#2E6A5E", "bois", undefined, M, undefined, N); bx(L, [-1.2, 0.72, 0.14], [3.9, 0.16, 0.3], "#2E6A5E", "bois", undefined, M, undefined, N); bx(L, [-1.2, 3.02, 0.12], [3.9, 0.18, 0.2], "#2E6A5E", "bois", undefined, M, undefined, N);
  bx(L, [2.1, 1.6, 0.06], [1.5, 3.2, 0.14], "#2E6A5E", "bois", undefined, M, undefined, N); bx(L, [2.1, 2.0, 0.14], [1.1, 1.7, 0.04], "#FFE3B4", "lum", undefined, M, 0.6, N);
  for (let i = 0; i < 9; i++) bx(L, [-3.2 + i * 0.8, 3.42, 0.72], [0.8, 0.09, 1.6], i % 2 ? "#FFF6E4" : "#D8453A", "tissu", [0.36, 0, 0], M, undefined, N); for (let i = 0; i < 9; i++) bx(L, [-3.2 + i * 0.8, 3.0, 1.46], [0.78, 0.3, 0.05], i % 2 ? "#FFF6E4" : "#D8453A", "tissu", undefined, M, undefined, N);
  bx(L, [0, 4.3, 0.12], [5.2, 1.06, 0.16], "#5A2350", "bois", undefined, M, undefined, N); pq(L, [0, 4.3, 0.21], [5.0, 0.98], texEnseigne("CAFÉ « ON SE PARLE »", "#FFF3DA", "#5A2350", 1280, 250), { M });
  for (const q of [-2.4, 0, 2.4]) { bx(L, [q, 5.6, 0.03], [1.1, 1.2, 0.08], "#3A4656", "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [q + s * 0.86, 5.6, 0.08], [0.5, 1.3, 0.07], "#2E6A5E", "bois", undefined, M, undefined, N); }
}
export function rue(L: ListeO, fin = false): void {
  // sol : pavés au milieu, trottoirs clairs, un passage de peinture
  for (let i = 0; i < 6; i++) { const z = 5 - i * 7; sol(L, 0, z - 0.5, 4.8, 7, i % 2 ? "#9AA0AA" : "#A2A8B0", "pave", 0, 0.3); for (const s of [-1, 1]) { sol(L, s * 4.4, z - 0.5, 4.0, 7, i % 2 ? "#D8D2C4" : "#DDD6C8", "beton", 0.005, 0.3); bx(L, [s * 2.42, 0.02, z - 0.5], [0.14, 0.07, 6.98], "#EFEAE0", "pierre", undefined, null, undefined, N); } }
  // maisons des deux côtés
  const G: Array<[number, number, number, number, string, string, string]> = [[-6.4, 1.6, 6.4, 5.8, "#F0C27A", "#8A4438", "#3E7A8E"], [-6.4, -5.6, 7.2, 6.8, "#E8907A", "#5E4A66", "#F2E6D0"], [-6.4, -13.2, 7.0, 6.0, "#A8C8B4", "#8A4438", "#D8703A"], [-6.4, -20.6, 7.0, 7.4, "#F2DCA8", "#4E5E7A", "#B8504A"], [6.4, 1.4, 7.0, 6.4, "#9CC0D8", "#7A4438", "#F2E6D0"], [6.4, -16.2, 7.0, 6.6, "#F0B8A0", "#4E5E7A", "#3E7A6A"], [6.4, -23.4, 6.6, 5.8, "#DCCBE8", "#8A4438", "#5A4A86"]];
  G.forEach(([x, z, l, h, c, t, v], i) => maison(L, rep([x < 0 ? -5.15 : 5.2, 0, z], x < 0 ? PI / 2 : -PI / 2), { l, h, p: 4.4, c, toit: t, volets: v, porte: ["#7A3A2E", "#2E6A5E", "#5A2350"][i % 3], lum: (k) => ((k + i) % 3 === 0 ? 0.35 : 0), etages: 2 }));
  cafe(L);
  // la mairie, au fond : l'horloge n'a qu'une seule heure
  { const M = rep([0, 0, -31]); bx(L, [0, 4.2, -2], [11, 8.4, 4], "#F2E2C4", "pierre", undefined, M, undefined, "maison"); bx(L, [0, 8.6, -2], [11.6, 0.5, 4.6], "#C8A87E", "pierre", undefined, M, undefined, N); bx(L, [0, 10.9, -1.6], [4.2, 5.2, 3.4], "#F2E2C4", "pierre", undefined, M, undefined, N); bx(L, [0, 13.7, -1.6], [4.8, 0.5, 4.0], "#C8A87E", "pierre", undefined, M, undefined, N); for (let i = 0; i < 4; i++) bx(L, [0, 14.4 + i * 0.75, -1.6], [3.8 - i * 0.95, 0.8, 3.0 - i * 0.75], "#5E4A66", "beton", undefined, M, undefined, N); pq(L, [0, 11.3, 0.16], [3.5, 3.5], texHorloge(), { M, alpha: true }); for (const x of [-3.9, -1.9, 1.9, 3.9]) for (const y of [2.6, 6]) bx(L, [x, y, 0.03], [1.0, 1.9, 0.1], "#4A5A70", "lisse", undefined, M, undefined, N); bx(L, [0, 1.8, 0.05], [2.0, 3.6, 0.16], "#5A2350", "bois", undefined, M, undefined, N); }
  // le panneau de la règle (à la fin il tourne : voir effets)
  if (!fin) pancarte(L, PANNEAU, 0.16, [1.92, 2.25], texRegle("27"), 2.62);
  pancarte(L, [2.85, 0, 0.1], -0.42, [1.02, 1.2], texChute(), 2.5);
  { const M = rep([-4.98, 3.55, -9.35], PI / 2); bx(L, [0, 0, 0], [2.1, 0.66, 0.08], "#1F4E8C", "tole", undefined, M, undefined, N); pq(L, [0, 0, 0.05], [2.04, 0.59], texRue("TOUT DE SUITE"), { M }); }
  banc(L, rep(BANC, RY_BANC), 2.5, "#B0703E", ASSISE(0.93)); lampadaire(L, [-2.75, 0, -5.4], 1.2, 0, 5.4); lampadaire(L, [2.75, 0, -12.6], -1.2, 0, 5.4); lampadaire(L, [2.75, 0, -21], -1.2, 0, 5.4);
  // terrasse
  table(L, rep(CAFE), [1.05, 1.12, 0.92], "#E8E2D4", "pierre", "table"); chaise(L, rep([CAFE[0] - 1.02, 0, CAFE[2] - 0.12], PI / 2 - 0.55), 0.46, "#2E6A5E", "bois", "#D8453A"); chaise(L, rep([CAFE[0] + 1.02, 0, CAFE[2] - 0.12], -PI / 2 + 0.55), 0.46, "#2E6A5E", "bois", "#D8453A");
  for (const [x, z] of [[-3.0, -11.8], [4.55, -4.3]] as const) { cy(L, [x, 0.34, z], [0.86, 0.68, 0.86], "#B4603E", "mat", undefined, null, undefined, "pot"); for (let i = 0; i < 9; i++) S(L, [x + 0.3 * Math.sin(i * 2.4), 0.86 + 0.22 * alea(i), z + 0.3 * Math.cos(i * 2.4)], [0.46, 0.42, 0.46], ["#4E8E5A", "#5E9E62", "#3E7A4E"][i % 3]); }
  for (const [x, z, g] of [[-3.45, -15.5, 1], [3.4, -19.2, 2], [-3.6, -1.2, 3]] as const) arbre(L, [x, 0, z], 4.6, 0, { nu: true, g, tronc: "#7A5A42" });
  // cartons des autres rues : des petits tas devant les portes, chacun sa promesse
  const T: Array<[V3, V3, number, Txt | null]> = [[[-4.15, 0, -5.0], [1.0, 0.72, 0.8], 1.2, "GÂTEAU"], [[-4.2, 0.72, -5.05], [0.82, 0.6, 0.7], 1.45, null], [[-4.1, 0, -6.15], [0.8, 0.6, 0.7], 1.35, null], [[4.1, 0, -12.3], [1.0, 0.76, 0.8], -1.1, "BALANÇOIRE"], [[4.2, 0.76, -12.3], [0.8, 0.6, 0.7], -1.3, null], [[-4.1, 0, 3.3], [0.95, 0.7, 0.8], 0.9, null], [[4.1, 0, 2.3], [0.95, 0.72, 0.8], -0.8, "HISTOIRE DU SOIR"], [[-4.2, 0, -13.4], [1, 0.8, 0.8], 1.3, null]];
  T.forEach(([p, s, r, t], i) => carton(L, rep(p, r), s, { txt: t ?? undefined, muet: !t, c: TEINTES[i % 6] }));
  // guirlande de fanions en travers de la rue
  const P = cable(L, [-5.0, 5.2, -11], [5.1, 5.4, -11], 0.75, 0.04, "#4A4A5A", 8); P.forEach((q, i) => bx(L, [q[0], q[1] - 0.22, q[2]], [0.42, 0.4, 0.03], ["#D8453A", "#FFC32E", "#35A898", "#5A2350"][i % 4], "tissu", [0, 0, PI / 4], null, undefined, N));
}
// ------------------------------------------------------------------ Le jardin du voisin
/** Montagne : 7 étages ; [étage, x, z, largeur, profondeur]. Rangée de devant étiquetée. */
export const MONTAGNE: Array<{ p: V3; s: V3; ry: number; av: boolean }> = (() => {
  const R: Array<{ p: V3; s: V3; ry: number; av: boolean }> = [], n = [7, 6, 5, 4, 4, 3, 1];
  n.forEach((k, e) => { const dep = Math.max(1, 3 - Math.floor(e / 2)), w = e === 6 ? 1.56 : 1.12; for (let j = 0; j < dep; j++) for (let i = 0; i < k; i++) R.push({ p: [(i - (k - 1) / 2) * w + (alea(e * 9 + i) - 0.5) * 0.05, e * HM, SOMMET[2] + (dep - 1) * 0.5 - j * 1.0 + (e === 6 ? 0 : 0.04 * alea(i + e))], s: [w - 0.05, HM - 0.004, e === 6 ? 1.72 : 0.95], ry: e === 6 ? 0 : (alea(e * 5 + i * 3 + j) - 0.5) * 0.05, av: j === 0 }); });
  return R;
})();
function jardin(L: ListeO): void {
  for (let i = 0; i < 3; i++) sol(L, (i - 1) * 6, 1.5, 6, 14, "#8CB870", "herbe"); bx(L, [0.2, 0.012, 3.0], [9, 0.05, 1.5], "#DDD2BE", "pierre", undefined, null, undefined, N);
  maison(L, rep([0.6, 0, -3.9]), { l: 9.2, h: 7.6, p: 5, c: "#F2D29A", toit: "#8A4438", volets: "#3E8A8E", porte: "#5A2350", lum: (k) => (k === 4 ? 0.5 : 0), etages: 2 });
  MONTAGNE.forEach((q, i) => carton(L, rep(q.p, q.ry), q.s, { txt: q.av && (i * 7) % 3 !== 1 ? "PROMENADE" : undefined, muet: q.av && (i * 7) % 3 === 1, c: TEINTES[(i * 5) % 6] }));
  // clôture, niche, gamelle, horaires tous barrés
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) bx(L, [s * (4.7 + (i % 2) * 0.02), 0.62, -2.6 + i * 0.95], [0.1, 1.24, 0.62], "#FFF9EE", "bois", undefined, null, undefined, "cloture");
  pancarte(L, [-1.95, 0, 2.05], 0.24, [0.98, 1.24], texHoraires(), 1.5);
  { const M = rep([3.6, 0, 1.1], -0.5); bx(L, [0, 0.6, 0], [1.4, 1.2, 1.4], "#D8703A", "bois", undefined, M, undefined, "niche"); bx(L, [0, 0.52, 0.71], [0.76, 0.96, 0.03], "#3A2A26", "mat", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.42, 1.42, 0], [1.1, 0.12, 1.7], "#8A4438", "bois", [0, 0, -s * 0.62], M, undefined, N); }
  cy(L, [2.0, 0.1, 1.45], [0.6, 0.2, 0.6], "#3E7AB8", "lisse", undefined, null, undefined, "gamelle"); cy(L, [2.0, 0.205, 1.45], [0.48, 0.02, 0.48], "#8A5A34", "mat", undefined, null, undefined, N);
  for (const [x, z, g] of [[-5.4, -1.2, 1], [5.6, -2.0, 4]] as const) arbre(L, [x, 0, z], 5, 0, { nu: true, g, tronc: "#7A5A42" }); touffes(L, 0, 3.6, 8.5, 5, 46, 0, "#7AAE5E");
}
// ------------------------------------------------------------------ La maison
/** Plafond percé d'une trappe carrée (1,7 u) au-dessus de `t` : chez eux, on laisse passer les cartons. */
function plafond(L: ListeO, t: V3, x0: number, x1: number, z0: number, z1: number, c = "#F6EFE2"): void {
  const q = 0.92, y = t[1] + 0.12, b = (a: number, e: number, f: number, g: number) => { if (e - a > 0.05 && g - f > 0.05) bx(L, [(a + e) / 2, y, (f + g) / 2], [e - a, 0.24, g - f], c, "sans", undefined, null, undefined, "plafond"); };
  b(x0, t[0] - q, z0, z1); b(t[0] + q, x1, z0, z1); b(t[0] - q, t[0] + q, z0, t[2] - q); b(t[0] - q, t[0] + q, t[2] + q, z1);
  for (const s of [-1, 1]) { bx(L, [t[0] + s * q, y - 0.05, t[2]], [0.16, 0.42, 2 * q + 0.16], "#C8453A", "bois", undefined, null, undefined, N); bx(L, [t[0], y - 0.05, t[2] + s * q], [2 * q, 0.42, 0.16], "#C8453A", "bois", undefined, null, undefined, N); bx(L, [t[0] + s * (q + 0.62), y - 0.42, t[2]], [1.4, 0.07, 1.8], "#E8D8BC", "bois", [0, 0, s * 0.42], null, undefined, N); }
}
function salon(L: ListeO): void {
  sol(L, 0, 0.6, 7.4, 7.4, "#C8935C", "parquet"); mur(L, [-3.4, -2.8], [3.4, -2.8], 4.6, { c: "#F2D9A8", soubassement: { h: 1.25, c: "#3E8A86", k: "bois" }, ouv: [{ d: 4.75, l: 1.5, h: 1.9, y: 1.45 }] }); mur(L, [-3.4, 4.2], [-3.4, -2.8], 4.6, { c: "#F2D9A8", soubassement: { h: 1.25, c: "#3E8A86", k: "bois" } }); mur(L, [3.4, -2.8], [3.4, 4.2], 4.6, { c: "#F2D9A8", soubassement: { h: 1.25, c: "#3E8A86", k: "bois" } });
  plafond(L, TROU_S, -3.4, 3.4, -2.8, 3.4); bx(L, [2.1, 2.4, -3.3], [1.7, 2.2, 0.1], "#BFE2F6", "lum", undefined, null, 0.95, N);
  canape(L, rep([-1.35, 0, -1.55]), 2.7, "#D8604A", ASSISE(0.86), ["#FFC32E", "#35A898"]); tapis(L, [0, 0.0, 0.5], [4.2, 2.6], "#5A2350", "#F2C84A");
  cadre(L, [-1.35, 3.0, -2.62], 0, [1.15, 0.86], texDessin(), "#5A2350"); affiche(L, [0.35, 2.85, -2.62], 0, [0.7, 0.52], texDessin(), 0.08); etagere(L, rep([-3.0, 0, -0.1], PI / 2), [1.5, 3.0, 0.5], 3); lampadaireSalon(L, [1.35, 0, -2.25], 1); plante(L, [2.75, 0, -2.1], 1.7, 0, "#3E8A86", 2); commode(L, rep([2.9, 0, 0.6], -PI / 2), [1.4, 1.1, 0.7], "#8A5232"); pileLivres(L, [2.85, 1.1, 0.35], 4, 1); tasse(L, [2.75, 1.1, 0.95], "#FFC32E");
  carton(L, rep([2.35, 0, -0.95], -0.4), [0.95, 0.7, 0.8], { txt: "GÂTEAU", c: TEINTES[2] }); carton(L, rep([2.42, 0.7, -0.98], -0.15), [0.78, 0.55, 0.7], { muet: true, c: TEINTES[3] });
}
function cuisine(L: ListeO): void {
  sol(L, 0, 0.6, 7.4, 7.4, "#E8E2D2", "carrelage"); mur(L, [-3.2, -2.8], [3.2, -2.8], 4.6, { c: "#CDE6D8", soubassement: { h: 2.2, c: "#F4F0E4", k: "carrelage" }, ouv: [{ d: 3.6, l: 1.5, h: 1.5, y: 2.3 }] }); mur(L, [-3.2, 4.2], [-3.2, -2.8], 4.6, { c: "#CDE6D8", soubassement: { h: 2.2, c: "#F4F0E4", k: "carrelage" } }); mur(L, [3.2, -2.8], [3.2, 4.2], 4.6, { c: "#CDE6D8", soubassement: { h: 2.2, c: "#F4F0E4", k: "carrelage" } });
  plafond(L, TROU_C, -3.2, 3.2, -2.8, 3.4); bx(L, [1.15, 3.05, -3.3], [1.8, 1.9, 0.1], "#BFE2F6", "lum", undefined, null, 0.95, N);
  // plan de travail, évier, four, frigo couvert de magnets
  bx(L, [0.9, 0.62, -2.15], [4.2, 1.24, 1.0], "#E8703A", "lisse", undefined, null, undefined, "meuble"); bx(L, [0.9, 1.3, -2.12], [4.3, 0.13, 1.12], "#FFF6E4", "pierre", undefined, null, undefined, "plan"); for (let i = 0; i < 4; i++) { bx(L, [-0.68 + i * 1.05, 0.64, -1.63], [0.96, 1.06, 0.05], "#F08A50", "lisse", undefined, null, undefined, N); bx(L, [-0.68 + i * 1.05, 1.04, -1.58], [0.4, 0.06, 0.06], "#FFF6E4", "metal", undefined, null, undefined, N); }
  bx(L, [-2.25, 1.75, -2.05], [1.5, 3.5, 1.2], "#F6F4EC", "tole", undefined, null, undefined, "frigo"); bx(L, [-2.25, 2.2, -1.435], [1.4, 0.05, 0.03], "#A8A8A0", "mat", undefined, null, undefined, N); bx(L, [-1.68, 1.5, -1.38], [0.09, 0.9, 0.09], "#B8B8B0", "metal", undefined, null, undefined, N); bx(L, [-1.68, 2.7, -1.38], [0.09, 0.6, 0.09], "#B8B8B0", "metal", undefined, null, undefined, N); affiche(L, [-2.42, 2.78, -1.41], 0, [0.72, 0.54], texDessin(), 0.05); affiche(L, [-2.5, 1.4, -1.41], 0, [0.62, 0.42], texMia(), -0.05);
  for (let i = 0; i < 3; i++) { bx(L, [2.55, 3.35 - i * 0.0, -2.35], [1.1, 0.09, 0.6], "#A8743E", "bois", undefined, null, undefined, N); cy(L, [2.25 + i * 0.3, 3.55, -2.35], [0.22, 0.3, 0.22], ["#D8453A", "#FFC32E", "#35A898"][i], "lisse", undefined, null, undefined, N); }
  cy(L, [2.3, 1.55, -2.2], [0.5, 0.36, 0.5], "#D8453A", "lisse", undefined, null, undefined, N); cy(L, [2.3, 1.76, -2.2], [0.54, 0.05, 0.54], "#B83A30", "lisse", undefined, null, undefined, N); for (let i = 0; i < 4; i++) S(L, [-0.5 + 0.17 * (i % 3), 1.5 + (i > 2 ? 0.14 : 0), -2.0 + 0.1 * (i % 2)], [0.22, 0.2, 0.22], i % 2 ? "#E8A02A" : "#D83A2E"); cy(L, [-0.33, 1.4, -1.96], [0.72, 0.1, 0.5], "#3E8A86", "lisse", undefined, null, undefined, N);
  suspension(L, [-1.35, 3.6, 0.2], 4.6, "#FFC32E", 1); radiateur(L, rep([2.95, 0, 1.4], -PI / 2), 1.5); carton(L, rep([-2.4, 0, 0.1], 0.6), [0.95, 0.72, 0.8], { txt: "BALANÇOIRE", c: TEINTES[1] }); carton(L, rep([-2.42, 0.72, 0.08], 0.85), [0.72, 0.52, 0.66], { muet: true, c: TEINTES[2] });
}
/** Le couloir : la porte de Mia tout au bout. */
function couloir(L: ListeO, nuit = false): void {
  const c = nuit ? "#8E88B4" : "#F0D8B0", q = nuit ? "#5A5488" : "#B8604A", sb = { h: 1.35, c: q, k: "bois" as const };
  for (let i = 0; i < 2; i++) sol(L, 0, 1.0 - i * 6, 3.7, 6, nuit ? "#7A5A62" : "#C08A56", "parquet"); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const z = 4 - i * 6; mur(L, s < 0 ? [-1.8, z] : [1.8, z - 6], s < 0 ? [-1.8, z - 6] : [1.8, z], 4.6, { c, soubassement: sb }); }
  mur(L, [-1.8, ZP], [1.8, ZP], 4.6, { c, soubassement: sb, cadre: "#FFF6E4", ouv: [{ d: 1.05, l: 1.5, h: 3.3 }] }); plafond(L, TROU_K, -1.8, 1.8, ZP, 4, nuit ? "#6A6494" : "#F6EFE2");
  for (let i = 0; i < 3; i++) bx(L, [0, 0.016, 0.2 - i * 2.9], [1.25, 0.032, 2.7], ["#35A898", "#FFC32E", "#D8604A"][i], "laine", undefined, null, undefined, N);
  cadre(L, [-1.62, 2.7, -4.6], PI / 2, [0.95, 0.72], texDessin(), "#5A2350"); cadre(L, [1.62, 2.8, -4.3], -PI / 2, [0.8, 0.6], texDessin(), "#FFC32E"); cadre(L, [-1.62, 2.8, -0.2], PI / 2, [0.8, 0.6], texDessin(), "#35A898");
  // toise de Mia, patères, sacs, chaussures
  for (let i = 0; i < 6; i++) bx(L, [1.62, 0.9 + i * 0.3, -5.6], [0.03, 0.035, i % 2 ? 0.2 : 0.36], "#FFFFFF", "mat", undefined, null, undefined, N); for (let i = 0; i < 3; i++) { sp(L, [1.58, 2.35, -0.9 - i * 0.55], [0.14, 0.14, 0.14], "#FFC32E", "lisse"); if (i < 2) bx(L, [1.5, 1.75, -0.9 - i * 0.55], [0.26, 1.1, 0.46], ["#35A898", "#D8604A"][i], "laine", undefined, null, undefined, N); }
  suspension(L, [0, 3.75, -5.9], 4.6, "#FFF0D0", nuit ? 0 : 1); if (nuit) carton(L, rep([-1.2, 0, -5.3], 0.4), [0.8, 0.6, 0.7], { muet: true, c: TEINTES[3] });
}
// ------------------------------------------------------------------ La chambre : 212 cartons rangés comme une ville
export type Boite = { p: V3; s: V3; ry: number; txt: Txt | null; c: string; i: number; tour?: boolean; /** dernier de sa colonne */ haut?: boolean };
const MOTS: Txt[] = ["JOUER", "REGARDER", "HISTOIRE DU SOIR", "GÂTEAU", "BALANÇOIRE", "LACETS", "CABANE"];
export const NB_CARTONS = 212;
export const VILLE: Boite[] = (() => {
  const R: Boite[] = [], col: Array<{ x: number; z: number; ry: number; n: number }> = [];
  for (let i = 0; i < 6; i++) col.push({ x: -3.5, z: -3.9 + i * 1.12, ry: PI / 2, n: [15, 13, 11, 9, 8, 7][i] }); for (let i = 0; i < 6; i++) col.push({ x: 3.5, z: -3.9 + i * 1.12, ry: -PI / 2, n: [15, 14, 11, 10, 8, 7][i] });
  for (let i = 0; i < 6; i++) col.push({ x: -2.8 + i * 1.12, z: -4.9, ry: 0, n: [13, 11, 14, 12, 15, 13][i] });
  let i = 0, tour = 0.72; for (let k = 1; k < 16; k++) { const s: V3 = [mel(1.0, 0.8, alea(k)), 0.58 + 0.2 * alea(k * 3), mel(0.95, 0.8, alea(k * 5))]; R.push({ p: [TOUR[0] + 0.05 * Math.sin(k * 2.1), tour, TOUR[2] + 0.04 * Math.cos(k * 1.7)], s, ry: -0.35 + 0.28 * (alea(k * 7) - 0.5), txt: k < 8 ? MOTS[(k * 3) % 7] : null, c: TEINTES[k % 6], i: i++, tour: true }); tour += s[1]; }
  const reste = NB_CARTONS - 1 - R.length; let pose = 0;
  for (let e = 0; pose < reste; e++) for (let j = 0; j < col.length && pose < reste; j++) { const q = col[j]; if (e >= q.n + 2 || (e >= q.n && pose < reste - 24)) continue; const h = 0.74, w = 1.02 - 0.1 * alea(j * 7 + e); R.push({ p: [q.x + 0.05 * (alea(j + e * 3) - 0.5), e * h, q.z + 0.05 * (alea(j * 3 + e) - 0.5)], s: [w, h - 0.005, 0.96], ry: q.ry + 0.06 * (alea(j * 5 + e) - 0.5), txt: e > 0 && e < 5 && (j * 2 + e * 3) % 5 < (j > 11 ? 3 : 2) ? MOTS[(j * 5 + e * 2) % 7] : null, c: TEINTES[(j * 2 + e * 5) % 6], i: i++ }); pose++; }
  for (const b of R) b.haut = !R.some((o) => o !== b && o.p[1] > b.p[1] + 0.1 && Math.hypot(o.p[0] - b.p[0], o.p[2] - b.p[2]) < 0.45);
  return R;
})();
export function boite(L: ListeO, b: Boite, M?: M4, ouvert = 0, lum = 0): void { carton(L, M ?? rep(b.p, b.ry), b.s, { txt: b.txt ?? undefined, muet: !b.txt, c: b.c, ouvert, lum }); }
/** Mois peints sur de petites ardoises, au pied des rangées. */
const MOIS = ["SEPT.", "OCT.", "NOV.", "DÉC."];
function cabane(L: ListeO): void {
  const z = -2.75, c1 = "#D0A068", c2 = "#B98450";
  for (const s of [-1, 1]) { bx(L, [s * 1.42, 0.9, z], [0.1, 1.8, 2.3], c1, "papier", undefined, null, undefined, "cabane"); bx(L, [s * 0.78, 2.42, z + 0.05], [1.86, 0.09, 2.6], c2, "papier", [0, 0, -s * 0.72], null, undefined, "~toit"); bx(L, [s * 1.18, 0.95, z + 1.14], [0.56, 1.9, 0.09], c1, "papier", undefined, null, undefined, "cabane"); bx(L, [s * 0.78, 2.47, z + 1.28], [1.86, 0.1, 0.08], "#D13A30", "lisse", [0, 0, -s * 0.72], null, undefined, N); }
  bx(L, [0, 1.6, z - 1.15], [2.9, 3.1, 0.08], c2, "papier", undefined, null, undefined, "cabane"); bx(L, [0, 2.42, z + 1.13], [1.5, 0.8, 0.08], c1, "papier", undefined, null, undefined, N); bx(L, [0, 0.06, z], [2.74, 0.12, 2.2], "#7A5AA8", "laine", undefined, null, undefined, "tapis");
  bx(L, [0, 2.42, z + 1.19], [1.36, 0.66, 0.05], "#FBF6E8", "papier", [0, 0, 0.03], null, undefined, N); pq(L, [0, 2.42, z + 1.225], [1.3, 0.62], texEnseigne("CABANE", "#FBF6E8", "#1E2A5A", 640, 305), { r: [0, 0, 0.03] });
  // coussins, plaid, petite étagère, guirlande
  for (const [x, zz, q, c, r] of [[-0.95, z - 0.55, 0.8, "#E8508A", 0.4], [0.95, z - 0.6, 0.8, "#FFC32E", -0.4], [0, z - 0.78, 0.9, "#35A898", 0], [-1.02, z + 0.3, 0.6, "#F08A50", 0.9]] as Array<[number, number, number, string, number]>) bx(L, [x, 0.12 + q * 0.32, zz], [q, q * 0.72, 0.3], c, "laine", [-0.32, r, 0.08], null, undefined, "~coussin");
  bx(L, [-0.45, 0.24, z + 0.15], [1.7, 0.26, 1.5], "#F2A0B8", "laine", undefined, null, undefined, "~coussin"); bx(L, [0.95, 0.25, z + 0.5], [0.6, 0.26, 0.6], "#5A7ABA", "laine", [0, 0.3, 0], null, undefined, "~coussin"); pileLivres(L, [1.05, 0.38, z + 0.5], 3, 2);
  affiche(L, [-0.75, 1.55, z - 1.09], 0, [0.62, 0.46], texDessin(), 0.06); affiche(L, [0.8, 1.6, z - 1.09], 0, [0.62, 0.4], texMia(), -0.05);
  // la marche : deux cartons couchés
  for (const s of [-1, 1]) carton(L, rep([s * 0.66, 0, -1.3], 0), [1.3, H_MARCHE, 0.78], { c: TEINTES[s < 0 ? 2 : 4], nom: "marche" });
}
/** Ampoules de la guirlande de la cabane (allumées dans effets). */
export const AMPOULES: V3[] = Array.from({ length: 13 }, (_, i) => { const u = i / 12, x = (u - 0.5) * 3.3; return [x, 3.12 - Math.abs(x) * 0.88 - 0.1 + 0.06 * Math.sin(i * 2), -1.38] as V3; });
function chambre(L: ListeO, cartons = true, mp = false): void {
  sol(L, 0, -0.8, 9, 9.6, "#A8745A", "parquet"); bx(L, [0, 0.014, 0.75], [3.4, 0.028, 2.5], "#5A3A86", "laine", undefined, null, undefined, N); bx(L, [0, 0.02, 0.75], [2.9, 0.03, 2.0], "#7A5AB0", "laine", undefined, null, undefined, N); for (let i = 0; i < 9; i++) sp(L, [-1.2 + (i * 0.83) % 2.5, 0.035, 0.05 + (i * 0.61) % 1.5], [0.22, 0.012, 0.22], "#FFE08A", "laine");
  // le mur de la porte n'existe que dans le contrechamp : ailleurs, la caméra est à sa place
  if (mp) mur(L, [-4.1, ZC], [4.1, ZC], 4.6, { c: "#6A5A9A", soubassement: { h: 1.3, c: "#4A3E78", k: "bois" }, cadre: "#FFF6E4", ouv: [{ d: 3.35, l: 1.5, h: 3.3 }] }); mur(L, [-4.1, ZC], [-4.1, -5.5], 4.6, { c: "#6A5A9A" }); mur(L, [4.1, -5.5], [4.1, ZC], 4.6, { c: "#6A5A9A" });
  if (mp) { bx(L, [0, 1.7, ZC + 1.6], [2.4, 3.6, 0.2], "#2A2848", "platre", undefined, null, undefined, N); sol(L, 0, ZC + 0.9, 2.4, 1.5, "#5A4660", "parquet"); } else sol(L, 0, 6.5, 9, 5, "#A8745A", "parquet");
  if (cartons) for (const b of VILLE) if (!b.tour) boite(L, b);
  cabane(L);
  // affiches de part et d'autre de la porte, petit lit de poupée, crayons
  if (mp) { affiche(L, [-1.75, 2.4, ZC - 0.18], PI, [0.9, 0.68], texDessin(), 0.05); affiche(L, [1.8, 2.45, ZC - 0.18], PI, [0.9, 0.6], texMia(), -0.06); } for (let i = 0; i < 6; i++) bx(L, [-1.75 + 0.2 * i, 0.055, 1.5 + 0.12 * (i % 3)], [0.05, 0.05, 0.36], ["#D8453A", "#FFC32E", "#35A898", "#3E7AB8", "#E8508A", "#F08A50"][i], "bois", [0, i * 0.8, 0], null, undefined, N);
  // chevalet de l'ardoise
  { const M = rep(ARDOISE, RY_ARD); for (const s of [-1, 1]) bx(L, [s * 0.52, 0.95, -0.12], [0.09, 1.95, 0.09], "#C89A62", "bois", [-0.07, 0, s * -0.05], M, undefined, "chevalet"); bx(L, [0, 0.82, 0.02], [1.35, 0.08, 0.16], "#C89A62", "bois", undefined, M, undefined, N); bx(L, [0, 1.42, -0.05], [1.44, 1.16, 0.07], "#8A5E36", "bois", undefined, M, undefined, "ardoise"); }
  MOIS.forEach((m, i) => { const p: V3 = [[-1.68, 0, 0.92], [-2.78, 1.95, -4.36], [-0.56, 3.45, -4.36], [2.8, 1.95, -4.36]][i] as V3; if (!i) return; bx(L, [p[0], p[1] + 0.2, p[2]], [0.86, 0.34, 0.05], "#26323E", "bois", [0, 0, 0.04 * (i - 1.5)], null, undefined, N); pq(L, [p[0], p[1] + 0.2, p[2] + 0.03], [0.82, 0.3], texEnseigne(m, "#26323E", "#FFD86A", 512, 188), { r: [0, 0, 0.04 * (i - 1.5)] }); });
}
/** L'ardoise (sa texture change quand Mia efface) : dessinée dans effets. */
export const plaqueArdoise = (L: ListeO, n: string): void => pq(L, [0, 1.42, 0.0], [1.36, 1.08], texArdoise(n), { M: rep(ARDOISE, RY_ARD), rug: 0.95 });
export const fixe = memoLieu((ou) => {
  const L = liste();
  if (ou === "rue") rue(L); else if (ou === "rueFin") rue(L, true); else if (ou === "jardin") jardin(L); else if (ou === "salon") salon(L); else if (ou === "cuisine") cuisine(L); else if (ou === "couloir") couloir(L); else if (ou === "couloirNuit") couloir(L, true); else chambre(L, ou !== "chambreV", ou === "chambreP");
  return L;
});
export { porte, tube, tr, texNuit };
