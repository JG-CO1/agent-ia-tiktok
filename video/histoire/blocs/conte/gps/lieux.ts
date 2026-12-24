/** Humour-gps — les lieux fixes : la rue commerçante, la place et sa fontaine, le studio des vignettes, la salle à manger de Mamie, la ruelle du concert, la rue du soir avec la fenêtre de Mamie. PUR. */
import { memoLieu } from "../atelier/Scene";
import { tr, type M4 } from "../fleurs/poses";
import { ASSISE, affiche, arbre, banc, bx, cable, cadre, chaise, commode, cy, etagere, lampadaire, lampadaireSalon, liste, maison, mur, pancarte, pileLivres, plante, pq, radiateur, repere, sol, sp, suspension, table, tapis, touffes, type ListeO } from "./outils";
import { BASSIN, BUREAU, CHAISE, FENETRE, HB, H_TABLE, LB, MAMIE10, PI, RB, TABLE, Y_EAU, ZM, alea, type Lieu, type V3 } from "./histoire";
import { texBilan, texEnseigne, texNappe, texPlan, texRayons, texSigne } from "./toile";

const N = false as const;
type Boutique = { t: string; c: string; a: string; m: string };
const BOUT: Boutique[] = [{ t: "BOULANGERIE", c: "#F2C27A", a: "#D8453A", m: "#7A3A2E" }, { t: "FLEURS", c: "#A8D8C0", a: "#E85A8A", m: "#2E6A5E" }, { t: "LIVRES", c: "#F0A890", a: "#3E7AB8", m: "#5A2350" }, { t: "BONBONS", c: "#C8B8F0", a: "#FFB02E", m: "#8A3A6A" }, { t: "CHAPEAUX", c: "#F6E0A0", a: "#3AA898", m: "#3E4A7A" }, { t: "VÉLOS", c: "#B0D4F0", a: "#F2703A", m: "#7A4438" }];
/** Boutique à deux étages : vitrine éclairée, auvent rayé, enseigne, fenêtres fleuries. Origine : milieu de la façade ; +z = vers la rue. */
function boutique(L: ListeO, M: M4, b: Boutique, h = 6.2, l = 5.4, nuit = 0): void {
  bx(L, [0, h / 2, -1.6], [l, h, 3.2], b.c, "platre", undefined, M, undefined, "maison"); bx(L, [0, h + 0.12, -1.6], [l + 0.4, 0.26, 3.6], b.m, "bois", undefined, M, undefined, N); for (let i = 0; i < 3; i++) bx(L, [0, h + 0.5 + i * 0.42, -1.6], [l + 0.1 - i * 1.2, 0.44, 3.1 - i * 0.7], i % 2 ? "#8A4438" : "#9A5040", "beton", undefined, M, undefined, N);
  bx(L, [0, 0.4, 0.02], [l + 0.04, 0.8, 0.1], b.m, "bois", undefined, M, undefined, N); bx(L, [-0.75, 1.72, 0.03], [l - 2.3, 1.8, 0.08], nuit ? "#FFD486" : "#BFE4F2", nuit ? "lum" : "lisse", undefined, M, 0.75, N); for (const x of [-l / 2 + 0.36, -0.75, l / 2 - 1.94]) bx(L, [x, 1.72, 0.09], [0.13, 1.9, 0.12], b.m, "bois", undefined, M, undefined, N); bx(L, [-0.75, 2.7, 0.09], [l - 2.2, 0.16, 0.14], b.m, "bois", undefined, M, undefined, N);
  for (let i = 0; i < 6; i++) { const x = -l / 2 + 0.75 + i * 0.44; bx(L, [x, 1.02 + 0.08 * (i % 3), 0.11], [0.32, 0.3 + 0.2 * alea(i + l), 0.1], ["#E8584A", "#FFC23A", "#4AA88A", "#F2F0E8", "#8A6AD0"][(i + b.t.length) % 5], "lisse", undefined, M, undefined, N); }
  bx(L, [l / 2 - 0.95, 1.4, 0.04], [1.25, 2.8, 0.12], b.m, "bois", undefined, M, undefined, N); bx(L, [l / 2 - 0.95, 1.75, 0.11], [0.86, 1.4, 0.04], nuit ? "#FFDDA0" : "#CFEAF4", nuit ? "lum" : "lisse", undefined, M, 0.65, N); sp(L, [l / 2 - 1.42, 1.3, 0.16], [0.13, 0.13, 0.13], "#E8C050", "metal", undefined, M);
  const n = Math.round(l / 0.6); for (let i = 0; i < n; i++) { const x = -l / 2 + (i + 0.5) * (l / n), c = i % 2 ? "#FFF6E4" : b.a; bx(L, [x, 3.16, 0.62], [l / n, 0.08, 1.35], c, "tissu", [0.4, 0, 0], M, undefined, N); bx(L, [x, 2.78, 1.25], [l / n, 0.26, 0.05], c, "tissu", undefined, M, undefined, N); }
  bx(L, [0, 3.78, 0.09], [l * 0.82, 0.74, 0.12], b.m, "bois", undefined, M, undefined, N); pq(L, [0, 3.78, 0.16], [l * 0.79, 0.66], texEnseigne(b.t, b.m, "#FFF4DC", 0.158), { M });
  for (const x of [-l / 4, l / 4]) { bx(L, [x, 5.05, 0.02], [1.05, 1.3, 0.08], nuit ? "#FFD080" : "#4A6078", nuit ? "lum" : "lisse", undefined, M, 0.6, N); bx(L, [x, 5.05, 0.08], [0.07, 1.3, 0.06], "#FFF6E8", "bois", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [x + s * 0.8, 5.05, 0.07], [0.42, 1.36, 0.08], b.a, "bois", undefined, M, undefined, N); bx(L, [x, 4.34, 0.2], [1.2, 0.2, 0.32], "#A85A3A", "bois", undefined, M, undefined, N); for (let i = 0; i < 5; i++) sp(L, [x - 0.46 + i * 0.23, 4.52, 0.24], [0.26, 0.24, 0.26], ["#E8486A", "#FFC23A", "#6AA850"][i % 3], "laine", undefined, M); }
}
const fanions = (L: ListeO, a: V3, b: V3, n = 9): void => cable(L, a, b, 0.7, 0.04, "#5A5A6A", n).forEach((q, i) => bx(L, [q[0], q[1] - 0.2, q[2]], [0.36, 0.36, 0.03], ["#E8453A", "#FFC32E", "#35A898", "#7A5AC8"][i % 4], "tissu", [0, 0, PI / 4], null, undefined, N));
const pot = (L: ListeO, x: number, z: number, g = 0): void => { cy(L, [x, 0.34, z], [0.84, 0.68, 0.84], "#C8683E", "mat", undefined, null, undefined, "pot"); for (let i = 0; i < 10; i++) sp(L, [x + 0.3 * Math.sin(i * 2.4 + g), 0.86 + 0.24 * alea(i + g), z + 0.3 * Math.cos(i * 2.4 + g)], [0.42, 0.38, 0.42], ["#4E9E5A", "#E8486A", "#5EAE62", "#FFC23A"][(i + g) % 4], "laine"); };

// ------------------------------------------------------------------ La rue commerçante
export const PANNEAU_RUE: V3 = [-3.15, 0, -5.4];
function rue(soir = false): ListeO {
  const L = liste(), n = soir ? 1 : 0;
  for (let i = 0; i < 6; i++) { const z = 7 - i * 6; sol(L, 0, z, 5.4, 6, i % 2 ? "#C9B79E" : "#D0BFA6", "pave"); for (const s of [-1, 1]) { sol(L, s * 4.6, z, 3.8, 6, i % 2 ? "#E6DAC4" : "#EBE0CC", "beton", 0.005); bx(L, [s * 2.72, 0.02, z], [0.16, 0.07, 5.98], "#F6F0E2", "pierre", undefined, null, undefined, N); } }
  [0, 1, 2, 3].forEach((i) => { boutique(L, tr(null, [-5.0, 0, 1.6 - i * 5.8], [0, PI / 2, 0]), BOUT[(i + 1) % 6], 6.0 + 0.5 * (i % 2), 5.5, n); boutique(L, tr(null, [5.0, 0, 1.4 - i * 5.8], [0, -PI / 2, 0]), BOUT[(i + 4) % 6], 6.4 - 0.4 * (i % 2), 5.5, n); });
  // au fond : une boutique de face, et l'horloge de la ville qui dépasse
  boutique(L, tr(null, [-1.2, 0, -23]), BOUT[0], 6.4, 7.4, n); bx(L, [3.6, 5.2, -25], [3.0, 10.4, 2.6], "#F2DCA8", "pierre", undefined, null, undefined, "tour"); bx(L, [3.6, 10.6, -25], [3.5, 0.4, 3.1], "#B8604A", "beton", undefined, null, undefined, N); for (let i = 0; i < 4; i++) bx(L, [3.6, 11.1 + i * 0.6, -25], [2.8 - i * 0.7, 0.62, 2.5 - i * 0.6], "#C86A50", "beton", undefined, null, undefined, N); cy(L, [3.6, 8.7, -23.66], [1.9, 0.12, 1.9], "#FFF9EA", "lisse", [PI / 2, 0, 0], null, undefined, N); bx(L, [3.6, 9.0, -23.56], [0.12, 0.72, 0.05], "#2A2430", "mat", undefined, null, undefined, N); bx(L, [3.84, 8.7, -23.56], [0.52, 0.12, 0.05], "#2A2430", "mat", undefined, null, undefined, N);
  lampadaire(L, [-3.05, 0, -2.3], 1.4, n, 5.2); lampadaire(L, [3.05, 0, -8.4], -1.4, n, 5.2); arbre(L, [3.35, 0, -4.4], 4.4, 0, { c: "#6AB05A", g: 3 }); arbre(L, [-3.4, 0, -10.6], 4.6, 0, { c: "#7ABE62", g: 5 }); pot(L, 3.2, -1.1, 1); pot(L, -3.3, -7.6, 2); banc(L, repere([-3.6, 0, -4.0], PI / 2), 2.0, "#C87A3E", ASSISE(0.95));
  pancarte(L, PANNEAU_RUE, 0.42, [1.5, 0.96], texSigne(["ICI, ON", "SUIT SON GPS"], "#2E7A6A", "#FFF4DC", 0.64), 2.7);
  fanions(L, [-5, 5.0, -7.4], [5, 5.2, -7.4], 11); fanions(L, [-5, 5.4, -14], [5, 5.2, -14], 11);
  return L;
}
// ------------------------------------------------------------------ La place et sa fontaine
export const C_POISSON: V3 = [BASSIN[0], 1.75, BASSIN[2]];
function place(): ListeO {
  const L = liste();
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) sol(L, -15 + i * 6, 9 - j * 6, 6, 6, (i + j) % 2 ? "#E2D2B4" : "#EADCC2", "pave");
  // le bassin : rebord en seize pierres, fond bleu, eau, colonne et coquille
  const n = 20; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 2 * PI, r = RB - LB / 2; bx(L, [BASSIN[0] + r * Math.sin(a), HB / 2, BASSIN[2] + r * Math.cos(a)], [(2 * PI * RB) / n + 0.02, HB, LB], i % 2 ? "#F0E4CC" : "#E4D4B6", "pierre", [0, a, 0], null, undefined, "rebord"); }
  cy(L, [BASSIN[0], 0.02, BASSIN[2]], [2 * (RB - LB), 0.04, 2 * (RB - LB)], "#3E9AC8", "carrelage", undefined, null, undefined, N);
  cy(L, [BASSIN[0], 0.6, BASSIN[2] - 0.55], [0.62, 1.2, 0.62], "#F0E4CC", "pierre", undefined, null, undefined, "colonne"); cy(L, [BASSIN[0], 1.24, BASSIN[2] - 0.55], [1.5, 0.16, 1.5], "#E4D4B6", "pierre", undefined, null, undefined, N); cy(L, [BASSIN[0], 1.6, BASSIN[2] - 0.55], [0.3, 0.6, 0.3], "#F0E4CC", "pierre", undefined, null, undefined, N); sp(L, [BASSIN[0], 2.05, BASSIN[2] - 0.55], [0.5, 0.5, 0.5], "#F2B93A", "metal");
  // les maisons tout autour, loin : la place est grande
  const C = BOUT; for (let i = 0; i < 5; i++) boutique(L, tr(null, [-13 + i * 6.4, 0, -14.5]), C[i], 6.2 + 0.6 * (i % 2), 5.9); for (let i = 0; i < 4; i++) { boutique(L, tr(null, [-13.5, 0, -10 + i * 6.2], [0, PI / 2, 0]), C[(i + 2) % 6], 6.4, 5.8); boutique(L, tr(null, [13.5, 0, -10 + i * 6.2], [0, -PI / 2, 0]), C[(i + 4) % 6], 6.0, 5.8); }
  maison(L, tr(null, [-3.6, 0, -20]), { l: 5, h: 10, p: 4, c: "#F0C8A8", toit: "#A85040", volets: "#3E8A8E", porte: "#5A2350" }); maison(L, tr(null, [5, 0, -21]), { l: 5, h: 11.5, p: 4, c: "#D8C8F0", toit: "#5E6A9A", volets: "#F2E6D0", porte: "#7A3A2E" });
  for (const [x, z, g] of [[-6.4, -7.6, 1], [6.8, -7.8, 2], [-7.6, 1.5, 3], [8.0, 1.0, 4]] as const) arbre(L, [x, 0, z], 4.6, 0, { c: g % 2 ? "#6AB05A" : "#82C268", g }); lampadaire(L, [-4.2, 0, -5.6], 0.6, 0, 5.2); lampadaire(L, [4.9, 0, -5.6], -0.6, 0, 5.2); banc(L, repere([-4.6, 0, -9.6], 0.2), 2.6, "#C87A3E", ASSISE(0.95)); banc(L, repere([4.2, 0, -9.8], -0.2), 2.6, "#C87A3E", ASSISE(0.95)); pot(L, -3.4, -3.9, 1); pot(L, 4.3, -3.7, 3);
  return L;
}
// ------------------------------------------------------------------ Le studio des vignettes trop belles
function studio(k: number): ListeO {
  const L = liste(), q = [["#7AD8E8", "#A8ECF4"], ["#FFC85A", "#FFE09A"], ["#FF9AB8", "#FFC4D4"]][k];
  pq(L, [0, 3.2, -4.6], [13, 13], texRayons(q[0], q[1]), { brut: 0.8 }); sol(L, 0, 0, 13, 12, q[0], "lisse"); cy(L, [0, 0.07, 0], [5.4, 0.14, 5.4], "#FFF6E4", "lisse", undefined, null, undefined, "estrade"); cy(L, [0, 0.03, 0], [6.0, 0.06, 6.0], "#F2C24A", "metal", undefined, null, undefined, N);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; sp(L, [2.85 * Math.sin(a), 0.1, 2.85 * Math.cos(a)], [0.16, 0.16, 0.16], "#FFF0B0", "lum", undefined, null, 1.1); }
  if (k === 0) { touffes(L, 0, -2.6, 7, 1.6, 26, 0, "#5EC07A", 0.05); banc(L, repere([1.55, 0.1, -1.5], -0.3), 1.6, "#F08A3A", ASSISE(0.95)); } if (k === 1) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) sp(L, [s * (1.9 + 0.35 * i), 0.3 + 0.1 * i, -1.9 - 0.3 * i], [0.5, 0.5, 0.5], ["#FF6A5A", "#4AB8D8", "#8AD05A"][i], "lisse"); if (k === 2) for (const s of [-1, 1]) { pot(L, s * 2.2, -1.7, s + 2); }
  return L;
}
// ------------------------------------------------------------------ La salle à manger de Mamie
export const SOUPIERE: V3 = [TABLE[0] + 0.28, H_TABLE, TABLE[2] - 0.02], ASSIETTE: V3 = [TABLE[0] - 0.46, H_TABLE + 0.02, TABLE[2] - 0.1];
function salle(): ListeO {
  const L = liste(); sol(L, 0, 0.6, 7.6, 8, "#C98F56", "parquet"); mur(L, [-3.5, -3.6], [3.5, -3.6], 5.0, { c: "#F6D9A0", soubassement: { h: 1.3, c: "#8AB89A", k: "bois" }, ouv: [{ d: 4.75, l: 1.5, h: 2.0, y: 1.55 }] }); mur(L, [-3.5, 4.4], [-3.5, -3.6], 5.0, { c: "#F6D9A0", soubassement: { h: 1.3, c: "#8AB89A", k: "bois" } }); mur(L, [3.5, -3.6], [3.5, 4.4], 5.0, { c: "#F6D9A0", soubassement: { h: 1.3, c: "#8AB89A", k: "bois" } }); bx(L, [0, 5.1, 0.4], [7.2, 0.2, 8.2], "#FFF6E6", "sans", undefined, null, undefined, "plafond"); bx(L, [2.0, 2.6, -4.2], [1.9, 2.4, 0.1], "#BFE2F6", "lum", undefined, null, 0.95, N);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [2.0 + s * (0.72 + 0.1 * i), 2.6, -3.34 + 0.03 * (i % 2)], [0.12, 2.5, 0.08], i % 2 ? "#F29AA8" : "#FFC4C8", "tissu", undefined, null, undefined, N);
  tapis(L, [0.1, 0, 0.5], [4.4, 3.2], "#B84A5A", "#FFE0A8"); chaise(L, repere(CHAISE, 0.75), ASSISE(0.95), "#9A5A32", "bois", "#E8486A");
  // table à nappe fleurie, soupière, assiette, pain
  cy(L, [TABLE[0], H_TABLE / 2, TABLE[2]], [0.34, H_TABLE - 0.05, 0.34], "#8A5232", "bois", undefined, null, undefined, "pied"); cy(L, [TABLE[0], 0.05, TABLE[2]], [0.9, 0.1, 0.9], "#8A5232", "bois", undefined, null, undefined, N); cy(L, [TABLE[0], H_TABLE - 0.04, TABLE[2]], [1.72, 0.08, 1.72], "#FFF6EC", "tissu", undefined, null, undefined, "table"); pq(L, [TABLE[0], H_TABLE + 0.004, TABLE[2]], [1.2, 1.2], texNappe(), { r: [-PI / 2, 0, 0], rug: 0.9 });
  const n = 18; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; pq(L, [TABLE[0] + 0.87 * Math.sin(a), H_TABLE - 0.21, TABLE[2] + 0.87 * Math.cos(a)], [0.31, 0.38], texNappe(), { r: [0, a, 0], rug: 0.9 }); bx(L, [TABLE[0] + 0.85 * Math.sin(a), H_TABLE - 0.21, TABLE[2] + 0.85 * Math.cos(a)], [0.31, 0.38, 0.025], "#FFE4DC", "tissu", [0, a, 0], null, undefined, N); }
  { const M = repere(SOUPIERE); sp(L, [0, 0.18, 0], [0.66, 0.42, 0.66], "#F6F2EA", "lisse", undefined, M); cy(L, [0, 0.03, 0], [0.34, 0.07, 0.34], "#F6F2EA", "lisse", undefined, M, undefined, N); cy(L, [0, 0.31, 0], [0.62, 0.07, 0.62], "#3E7AC8", "lisse", undefined, M, undefined, N); cy(L, [0, 0.345, 0], [0.53, 0.02, 0.53], "#F08A2E", "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.36, 0.2, 0], [0.12, 0.08, 0.2], "#3E7AC8", "lisse", undefined, M, undefined, N); }
  cy(L, [ASSIETTE[0], ASSIETTE[1] + 0.02, ASSIETTE[2]], [0.52, 0.06, 0.52], "#FFFFFF", "lisse", undefined, null, undefined, N); cy(L, [ASSIETTE[0], ASSIETTE[1] + 0.055, ASSIETTE[2]], [0.4, 0.01, 0.4], "#F08A2E", "lisse", undefined, null, undefined, N); sp(L, [TABLE[0] - 0.02, H_TABLE + 0.1, TABLE[2] + 0.5], [0.42, 0.2, 0.24], "#D8954A", "mat");
  commode(L, repere([-2.4, 0, -3.1]), [1.7, 1.25, 0.7], "#A8683C"); cadre(L, [-2.4, 3.3, -3.42], 0, [1.2, 0.9], texPlan(), "#8A5232"); plante(L, [3.0, 0, -2.9], 1.9, 0, "#E8703A", 2); etagere(L, repere([-3.2, 0, -0.6], PI / 2), [1.4, 2.9, 0.44], 4); radiateur(L, repere([2.0, 0, -3.4]), 1.3, 1.0); suspension(L, [-2.3, 3.9, -1.7], 5.0, "#E8703A", 1); for (let i = 0; i < 3; i++) sp(L, [-2.9 + i * 0.42, 1.42, -3.0], [0.3, 0.34, 0.3], ["#E8486A", "#FFC23A", "#7A5AC8"][i], "laine");
  return L;
}
// ------------------------------------------------------------------ La ruelle du petit concert
export const SCENE: V3 = [0.15, 0.34, -4.6], CREPES: V3 = [1.95, 0, -0.55];
function ruelle(): ListeO {
  const L = liste(); for (let i = 0; i < 4; i++) sol(L, 0, 6 - i * 6, 11, 6, i % 2 ? "#D8A878" : "#DEB082", "pave");
  [0, 1, 2].forEach((i) => { boutique(L, tr(null, [-3.7, 0, 1.2 - i * 5.4], [0, PI / 2, 0]), { ...BOUT[(i + 2) % 6], t: ["CHAUSSETTES", "PIANOS", "THÉS"][i] }, 6.4, 5.2, 1); boutique(L, tr(null, [3.9, 0, -4.4 - i * 5.4], [0, -PI / 2, 0]), { ...BOUT[(i + 5) % 6], t: ["CADEAUX", "JOUETS", "SAVONS"][i] }, 6.0, 5.2, 1); }); boutique(L, tr(null, [0, 0, -14]), { t: "PETIT THÉÂTRE", c: "#F0A07A", a: "#C8344A", m: "#6A2A4A" }, 7.2, 7.8, 1);
  // l'estrade du trio
  bx(L, [SCENE[0], 0.17, SCENE[2]], [3.9, 0.34, 1.9], "#B8703E", "bois", undefined, null, undefined, "estrade"); for (let i = 0; i < 8; i++) bx(L, [SCENE[0] - 1.7 + i * 0.486, 0.17, SCENE[2] + 0.97], [0.46, 0.3, 0.05], i % 2 ? "#E8453A" : "#FFE0A0", "tissu", undefined, null, undefined, N); for (const s of [-1, 1]) cy(L, [SCENE[0] + s * 2.0, 1.9, SCENE[2] - 0.9], [0.12, 3.8, 0.12], "#8A5232", "bois", undefined, null, undefined, N); for (let i = 0; i < 9; i++) bx(L, [SCENE[0] - 1.8 + i * 0.45, 2.1, SCENE[2] - 0.98], [0.46, 3.4, 0.07], i % 2 ? "#C8344A" : "#D84A5A", "tissu", undefined, null, undefined, N);
  // la crêperie : comptoir rayé, plaque chaude, pile de crêpes
  { const M = tr(null, CREPES, [0, -0.62, 0]); bx(L, [0, 0.58, 0], [1.9, 1.16, 0.8], "#FFF0D8", "bois", undefined, M, undefined, "comptoir"); for (let i = 0; i < 6; i++) bx(L, [-0.79 + i * 0.316, 0.6, 0.42], [0.3, 1.0, 0.04], i % 2 ? "#E8703A" : "#FFF6E4", "bois", undefined, M, undefined, N); bx(L, [0, 1.19, 0], [2.0, 0.08, 0.94], "#A8683C", "bois", undefined, M, undefined, N); cy(L, [0.3, 1.27, 0], [0.76, 0.09, 0.76], "#33343E", "metal", undefined, M, undefined, N); for (let i = 0; i < 5; i++) cy(L, [-0.5, 1.26 + i * 0.04, 0], [0.62, 0.036, 0.62], i % 2 ? "#F2C070" : "#E8AC58", "mat", undefined, M, undefined, N); for (const s of [-1, 1]) cy(L, [s * 0.92, 1.9, -0.34], [0.08, 1.6, 0.08], "#8A5232", "bois", undefined, M, undefined, N); for (let i = 0; i < 6; i++) bx(L, [-0.83 + i * 0.333, 2.86, 0.0], [0.335, 0.07, 1.3], i % 2 ? "#FFF6E4" : "#E8703A", "tissu", [0.24, 0, 0], M, undefined, N); pq(L, [0, 3.2, 0.1], [1.7, 0.44], texEnseigne("CRÊPES", "#C8344A", "#FFF4DC", 0.26), { M }); bx(L, [0, 3.2, 0.06], [1.78, 0.52, 0.06], "#8A5232", "bois", undefined, M, undefined, N); }
  pot(L, -2.6, -2.6, 2); for (const [a, b] of [[[-3.6, 4.6, 1.0], [3.7, 4.9, -0.6]], [[-3.6, 4.9, -2.4], [3.7, 4.6, -3.2]], [[-3.6, 4.6, -6.4], [3.7, 4.9, -5.8]]] as Array<[V3, V3]>) cable(L, a, b, 0.75, 0.035, "#4A3A3A", 11).forEach((q, i) => sp(L, [q[0], q[1] - 0.13, q[2]], [0.21, 0.25, 0.21], ["#FFE6A0", "#FFB86A", "#FF9A8A", "#BFE8C0"][i % 4], "lum", undefined, null, 1.05));
  return L;
}
// ------------------------------------------------------------------ Le soir : la rue, et la fenêtre OUVERTE de Mamie en face
export const CHAISE_M: V3 = [MAMIE10[0], 0, MAMIE10[2]];
function fenetre(): ListeO {
  const L = rue(true), l = FENETRE.l, y = FENETRE.y, h = FENETRE.h, C = "#F2B08A", z = ZM;
  // la façade de Mamie, percée : quatre morceaux de mur, aucun carreau
  bx(L, [-(l / 2 + 2.2), 3, z], [4.4, 6, 0.4], C, "platre", undefined, null, undefined, "facade"); bx(L, [l / 2 + 2.2, 3, z], [4.4, 6, 0.4], C, "platre", undefined, null, undefined, "facade"); bx(L, [0, y / 2, z], [l, y, 0.4], C, "platre", undefined, null, undefined, "allege"); bx(L, [0, (y + h + 6) / 2, z], [l, 6 - y - h, 0.4], C, "platre", undefined, null, undefined, "linteau");
  for (const s of [-1, 1]) { bx(L, [s * (l / 2 + 0.06), y + h / 2, z], [0.16, h + 0.2, 0.5], "#FFF6E8", "bois", undefined, null, undefined, "cadre"); for (let i = 0; i < 4; i++) bx(L, [s * (l / 2 + 0.24 + 0.13 * i), y + h / 2 - 0.1, z + 0.34 + 0.04 * (i % 2)], [0.15, h + 0.5, 0.1], i % 2 ? "#E8486A" : "#F27A92", "tissu", undefined, null, undefined, N); bx(L, [s * (l / 2 + 0.72), y + h / 2, z - 0.24], [1.1, h + 0.1, 0.08], "#3E8A8E", "bois", undefined, null, undefined, N); }
  bx(L, [0, y + h + 0.06, z], [l + 0.3, 0.16, 0.5], "#FFF6E8", "bois", undefined, null, undefined, "cadre"); bx(L, [0, y - 0.03, z], [l + 0.4, 0.12, 0.66], "#FFF6E8", "bois", undefined, null, undefined, "appui"); bx(L, [0, y + h + 0.34, z + 0.36], [l + 1.6, 0.08, 0.08], "#C8963A", "metal", undefined, null, undefined, N);
  for (let i = 0; i < 3; i++) { const x = [-1.18, 1.0, 1.26][i]; cy(L, [x, y + 0.13, z - 0.12], [0.24, 0.22, 0.24], "#C8683E", "mat", undefined, null, undefined, N); sp(L, [x, y + 0.36, z - 0.12], [0.36, 0.32, 0.36], ["#E8486A", "#FFC23A", "#8A6AD0"][i], "laine"); }
  // son salon, derrière
  sol(L, 0, z + 5, 7.2, 9.6, "#B87A48", "parquet"); mur(L, [3.5, z + 0.2], [3.5, z + 9.6], 5.2, { c: "#E8C8E0", soubassement: { h: 1.2, c: "#8A5A9A", k: "bois" } }); mur(L, [-3.5, z + 9.6], [-3.5, z + 0.2], 5.2, { c: "#E8C8E0", soubassement: { h: 1.2, c: "#8A5A9A", k: "bois" } }); bx(L, [0, 5.3, z + 5], [7.2, 0.2, 9.6], "#FFF2E6", "sans", undefined, null, undefined, "plafond");
  tapis(L, [0.4, 0, z + 3.4], [4.4, 3.4], "#7A3A8A", "#FFD890");
  // le bureau de guidage : nappe à fleurs, plan de la ville au mur, le bilan de la journée
  table(L, repere(BUREAU), [2.0, H_TABLE, 0.8], "#A8683C", "bois", "bureau"); for (let i = 0; i < 5; i++) { pq(L, [BUREAU[0] - 0.84 + i * 0.42, H_TABLE - 0.27, BUREAU[2] + 0.44], [0.42, 0.56], texNappe(), { rug: 0.9 }); bx(L, [BUREAU[0] - 0.84 + i * 0.42, H_TABLE - 0.27, BUREAU[2] + 0.42], [0.42, 0.56, 0.02], "#FFE4DC", "tissu", undefined, null, undefined, N); } for (let i = 0; i < 5; i++) pq(L, [BUREAU[0] - 0.84 + i * 0.42, H_TABLE + 0.012, BUREAU[2]], [0.42, 0.84], texNappe(), { r: [-PI / 2, 0, 0], rug: 0.9 });
  { const M = tr(null, [-3.36, 2.75, z + 2.6], [0, PI / 2, 0]); bx(L, [0, 0, 0], [3.0, 2.1, 0.08], "#8A5232", "bois", undefined, M, undefined, N); pq(L, [0, 0, 0.05], [2.86, 1.98], texPlan(), { M, rug: 0.9 }); for (let i = 0; i < 26; i++) { const x = -1.25 + 2.5 * alea(i * 3), q = -0.82 + 1.64 * alea(i * 5); cy(L, [x, q, 0.13], [0.02, 0.16, 0.02], "#C8CCD4", "metal", [PI / 2, 0, 0], M, undefined, N); sp(L, [x, q, 0.22], [0.12, 0.12, 0.12], ["#E8242E", "#FFC23A", "#3448E8", "#3AA868"][i % 4], "lisse", undefined, M); } }
  affiche(L, [2.55, 2.95, z + 0.26], 0, [0.8, 0.98], texBilan(), 0.04); lampadaireSalon(L, [-2.7, 0, z + 1.1], 1); pileLivres(L, [-2.6, 0, z + 5.6], 5, 2); plante(L, [3.0, 0, z + 1.0], 1.7, 0, "#E8703A", 4);
  return L;
}
export const fixe = memoLieu((ou) => { const q = ou as Lieu | "carte0" | "carte1" | "carte2"; return q === "place" ? place() : q === "carte0" ? studio(0) : q === "carte1" ? studio(1) : q === "carte2" ? studio(2) : q === "salle" ? salle() : q === "ruelle" ? ruelle() : q === "fenetre" ? fenetre() : rue(q === "soir"); });
void Y_EAU;
