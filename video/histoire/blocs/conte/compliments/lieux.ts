/** « Compliments » — les lieux : la boulangerie de Dédé (normale, vidée de son comptoir pendant la vague, puis pleine de pains), la rue du quartier, le palier ; lumières. */
import { PI, alea, k01, mel, tr, type M4, type V3 } from "../fleurs/poses";
import { affiche, cadre, fenetre, lampadaire, maison, mur, nuance, plante, porte, repere, sol, suspension } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../atelier/Scene";
import { texPanneau } from "../atelier/toile";
import { parcouru } from "../physique/mouvement";
import { PIGEONS, oiseau, vie } from "../atelier/oiseaux";
import { CARTON5, COMPTOIR, D9, E, FOUR0, H, H_C, LINA1, PLAFOND, PORTE, POTELET, XFOUR, XMUR, Y_TR, jFour, ZMUR, ZVITRE, type Donnees, type Lieu } from "./histoire";
import { baguette, boiteLettres, brioche, cartonKevin, chouquette, croissant, etiquettePrix, four, note, pain, peigne, so } from "./objets";
import { texArdoise, texEnseigne, texPalier, texPlaque, texRayures, texRue } from "./toile";

const MENTHE = "#5FBFAE", CREME = "#F6E2BE", CORAIL = "#E8786A";

// ------------------------------------------------------------------ Le comptoir (origine : milieu du dessous) — aussi planche de surf
const LC = COMPTOIR.x1 - COMPTOIR.x0;
export const COMPTOIR_C: V3 = [(COMPTOIR.x0 + COMPTOIR.x1) / 2, 0, 0];
export function comptoir(L: ListeO, M: M4): void {
  bx(L, [0, 0.16, 0], [LC, 0.32, 0.86], "#C8485A", "bois", undefined, M, undefined, "comptoir"); bx(L, [0, 0.62, -0.1], [LC, 0.64, 0.62], "#FFF0D0", "lisse", undefined, M, undefined, "comptoir");
  bx(L, [0, H_C - 0.06, 0], [LC + 0.12, 0.12, 0.98], "#FFF6E4", "pierre", undefined, M, undefined, "comptoir"); bx(L, [0, H_C - 0.13, 0.46], [LC + 0.1, 0.03, 0.06], "#F2C84A", "metal", undefined, M, undefined, false);
  for (let i = 0; i <= 4; i++) bx(L, [-LC / 2 + 0.03 + (i * (LC - 0.06)) / 4, 0.66, 0.4], [0.06, 0.7, 0.08], "#F2C84A", "metal", undefined, M, undefined, false);
  bx(L, [0, 0.66, 0.43], [LC - 0.05, 0.66, 0.02], "#DDF2FA", "verre", undefined, M, undefined, false); bx(L, [0, 0.62, 0.3], [LC - 0.1, 0.03, 0.26], "#F2C84A", "metal", undefined, M, undefined, false);
  // les gâteaux en vitrine
  const G = ["#FF8AB0", "#8A4A2A", "#FFD24A", "#FFF4E4", "#9AD86A", "#E6404A"];
  for (let i = 0; i < 13; i++) {
    const x = -LC / 2 + 0.28 + i * ((LC - 0.56) / 12);
    { const c = G[i % 6]; cy(L, [x, 0.41, 0.29], [0.26, 0.14, 0.26], "#D8964A", "papier", undefined, M, undefined, false); so(L, [x, 0.5, 0.29], [0.27, 0.17, 0.27], c, "lisse", undefined, M); so(L, [x, 0.6, 0.29], [0.08, 0.08, 0.08], "#E6202E", "lisse", undefined, M); }
    if (i % 3 === 0) { cy(L, [x, 0.72, 0.29], [0.3, 0.16, 0.3], "#FFF4E4", "lisse", undefined, M, undefined, false); cy(L, [x, 0.81, 0.29], [0.32, 0.05, 0.32], G[(i + 1) % 6], "lisse", undefined, M, undefined, false); for (let k = 0; k < 5; k++) so(L, [x + 0.1 * Math.cos(k * 1.26), 0.86, 0.29 + 0.1 * Math.sin(k * 1.26)], [0.06, 0.07, 0.06], "#E6202E", "lisse", undefined, M); }
    else { so(L, [x, 0.69, 0.29], [0.2, 0.12, 0.3], "#D8964A", "papier", undefined, M); so(L, [x, 0.73, 0.29], [0.17, 0.08, 0.27], G[(i * 5) % 6], "lisse", undefined, M); }
  }
}
const suspend: V3[] = [[-1.3, 3.75, 0.7], [0.6, 3.75, 0.7], [2.5, 3.75, 0.7]];
function boutique(o: "jour" | "vague" | "pleine"): ListeO {
  const L = liste();
  sol(L, 0, (ZMUR + ZVITRE) / 2, 2 * XMUR + 0.4, ZVITRE - ZMUR + 0.4, "#F4E2C0", "carrelage");
  for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) bx(L, [-XMUR + 0.52 + i * 1.045, 0.004, ZMUR + 0.52 + j * 1.02], [1.03, 0.012, 1.0], "#E89078", "carrelage", undefined, null, undefined, false);
  const S = { h: 1.35, c: "#F8E8C8", k: "carrelage" as const };
  mur(L, [-XMUR, ZMUR], [XMUR, ZMUR], PLAFOND, { c: MENTHE, soubassement: S }); mur(L, [XMUR, ZMUR], [XMUR, ZVITRE], PLAFOND, { c: MENTHE, soubassement: S }); mur(L, [-XMUR, ZVITRE], [-XMUR, ZMUR], PLAFOND, { c: MENTHE, soubassement: S });
  bx(L, [0, PLAFOND + 0.07, (ZMUR + ZVITRE) / 2], [2 * XMUR + 0.4, 0.14, ZVITRE - ZMUR + 0.4], "#FBF0DA", "sans", undefined, null, undefined, false); for (let i = 0; i < 4; i++) bx(L, [0, PLAFOND - 0.09, -2.6 + i * 2.9], [2 * XMUR, 0.2, 0.26], "#C8854A", "sans", undefined, null, undefined, false);
  // façade vue de l'intérieur : grande vitrine et porte
  mur(L, [-XMUR, ZVITRE], [XMUR, ZVITRE], PLAFOND, { c: "#F0D8B0", cadre: "#C8485A", ouv: [{ d: 0.55, l: 6.3, h: 2.95, y: 0.85 }, { d: XMUR + PORTE[0] - 0.8, l: 1.6, h: 3.3 }] });
  for (const x of [-2.05, 0.05]) bx(L, [x, 2.32, ZVITRE], [0.1, 2.95, 0.16], "#C8485A", "bois", undefined, null, undefined, false);
  bx(L, [-0.98, 2.3, ZVITRE - 0.02], [6.2, 2.9, 0.02], "#E8F6FC", "verre", undefined, null, undefined, false);
  pq(L, [0, 3.1, 14.5], [26, 16.2], texRue(), { r: [0, PI, 0], brut: 0.98 });
  for (const [x, l] of [[-1.0, 6.5], [PORTE[0], 1.9]] as Array<[number, number]>) { pq(L, [x, 4.02, ZVITRE - 0.32], [l, 0.62], texRayures("#E8485A", "#FFF4DC", Math.round(l * 2.2)), { r: [0, PI, 0], rug: 0.9 }); }
  // corbeilles de pains sous la vitrine, banc, plante, porte-journaux
  for (let i = 0; i < 4; i++) { const x = -3.6 + i * 1.45; cy(L, [x, 0.42, 7.35], [0.96, 0.84, 0.8], "#B87A3E", "laine", undefined, null, undefined, "corbeille"); cy(L, [x, 0.86, 7.35], [1.02, 0.09, 0.86], "#D09A58", "laine", undefined, null, undefined, false); for (let k = 0; k < 7; k++) baguette(L, tr(null, [x + 0.34 * (alea(i * 9 + k) - 0.5) * 2, 1.12 + 0.1 * alea(k), 7.35 + 0.24 * (alea(k * 3 + i) - 0.5) * 2], [PI / 2 + 0.3 * (alea(k + i) - 0.5), 0, 0.5 * (alea(k * 5 + i) - 0.5)]), i * 9 + k); }
  plante(L, [-4.05, 0, 5.2], 1.8, 0, "#E8786A", 2); plante(L, [4.1, 0, 5.6], 1.6, 0, "#F2C84A", 5);
  affiche(L, [-XMUR + 0.17, 2.75, 3.1], PI / 2, [1.5, 1.0], texPanneau({ lignes: ["LES GROS MOTS", "NE SONT PAS", "ACCEPTÉS"], fond: "#FFF6DE", encre: "#C8283A", bord: "#C8283A", ratio: 0.66, neuf: true }), 0.02);
  affiche(L, [XMUR - 0.17, 2.7, 2.6], -PI / 2, [1.2, 1.5], texArdoise(), 0);
  // mur du fond : enseigne, étagères, pains
  for (let r = 0; r < 3; r++) {
    const y = 1.5 + r * 0.8; bx(L, [1.0, y, ZMUR + 0.42], [5.9, 0.09, 0.58], "#B8743C", "bois", undefined, null, undefined, false); bx(L, [1.0, y - 0.02, ZMUR + 0.73], [5.9, 0.13, 0.04], "#D89A58", "bois", undefined, null, undefined, false);
    if (o === "vague" || o === "pleine") { for (let k = 0; k < 6; k++) pain(L, tr(null, [-1.6 + k * 1.0 + 0.4 * alea(k + r), y + 0.13, ZMUR + 0.42], [0, alea(k * 3 + r) * 3, 0]), k + r * 7); continue; }
    for (let i = 0; i < 6; i++) {
      const x = -1.5 + i * 1.0, z = ZMUR + 0.42, w = (i + r) % 3;
      if (w === 0) { bx(L, [x, y + 0.16, z], [0.74, 0.24, 0.42], "#B87A3E", "laine", undefined, null, undefined, false); for (let k = 0; k < 5; k++) baguette(L, tr(null, [x - 0.28 + k * 0.14, y + 0.5, z - 0.02], [PI / 2 - 0.16, 0, 0.12 * (alea(k + i * 3) - 0.5)], 0.72), i * 5 + k + r); }
      else if (w === 1) for (let k = 0; k < 5; k++) croissant(L, tr(null, [x - 0.24 + 0.24 * (k % 3), y + 0.13 + (k > 2 ? 0.16 : 0), z + 0.08], [0, 0.4 * (alea(k + i) - 0.5), 0]), i + k);
      else { for (let k = 0; k < 2; k++) brioche(L, tr(null, [x - 0.2 + k * 0.42, y + 0.2, z], [0, 0, 0], 0.9)); chouquette(L, tr(null, [x + 0.02, y + 0.12, z + 0.18]), i); }
      if (r < 2) etiquettePrix(L, tr(null, [x, y - 0.03, ZMUR + 0.76]), String(1 + ((i * 2 + r) % 5)), 0.62);
    }
  }
  bx(L, [FOUR0[0], 3.5, ZMUR + 0.6], [0.5, 2.9, 0.5], "#8A96A0", "metal", undefined, null, undefined, false); bx(L, [FOUR0[0], 2.45, ZMUR + 0.75], [1.5, 0.4, 1.1], "#A8B4BE", "metal", undefined, null, undefined, false);
  if (o === "jour") comptoir(L, tr(null, COMPTOIR_C));
  if (o === "pleine") { comptoir(L, tr(null, COMPTOIR_C)); tas(L); }
  return L;
}
/** Hauteur du tas de pains après l'avalanche : un creux devant le comptoir, une bosse autour de Dédé. */
export const hautTas = (x: number, z: number): number => 1.16 + 0.12 * Math.sin(x * 2.1 + 1) * Math.cos(z * 1.7) + 0.66 * Math.exp(-(((x - D9[0]) / 1.5) ** 2 + ((z - D9[2] - 0.05) / 0.8) ** 2)) + 0.55 * k01(Math.abs(x), 2.0, 4.2) + 0.35 * k01(z, 3.2, 6.5) + 0.5 * k01(-z, 2.2, 3.6);
function tas(L: ListeO): void {
  for (let i = 0; i < 12; i++) for (let j = 0; j < 15; j++) { const x = -4.4 + i * 0.8, z = -3.9 + j * 0.8, h = hautTas(x, z) - 0.2; bx(L, [x, h / 2, z], [0.84, h, 0.84], "#B8742E", "papier", undefined, null, undefined, false); }
  let n = 0;
  for (let i = 0; i < 26; i++) for (let j = 0; j < 34; j++) { const g = i * 41 + j * 7, x = -4.5 + i * 0.36 + 0.24 * (alea(g) - 0.5), z = -3.95 + j * 0.355 + 0.24 * (alea(g * 3) - 0.5); if (z > 7.4) continue; pain(L, tr(null, [x, hautTas(x, z) - 0.13 + 0.16 * alea(g * 5), z], [0.8 * (alea(g * 7) - 0.5), alea(g * 11) * 6.3, 0.7 * (alea(g * 13) - 0.5)]), n++, z < 3.4); }
}

// ------------------------------------------------------------------ La rue (elle file vers −z) : tout le monde y est noté par Kévin
function rue(): ListeO {
  const L = liste(), y = Y_TR;
  sol(L, 0, -16, 60, 60, "#7A7E88", "beton"); for (const s of [-1, 1]) { sol(L, s * 4.35, -16, 3.9, 60, "#D8C4A4", "carrelage", y); bx(L, [s * 2.35, y / 2, -16], [0.2, y + 0.02, 60], "#B8AC9A", "beton", undefined, null, undefined, "sol"); }
  for (let i = 0; i < 11; i++) bx(L, [0, 0.006, 6 - i * 3.6], [0.16, 0.012, 1.7], "#F4F0E4", "sans", undefined, null, undefined, false);
  const C = ["#F0A878", "#F2D08A", "#8CC8C0", "#E88A7A", "#C8B0E0", "#F4C0A0"], VO = ["#3E8A9A", "#C8485A", "#5A9A6A"];
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const k = i * 2 + (s > 0 ? 1 : 0); if (s > 0 && i === 1) continue; maison(L, repere([s * 6.35, y, 3.4 - i * 6.7], -s * PI / 2), { l: 6.6, h: 5.4 + 1.8 * alea(k * 3), p: 6, c: C[k % 6], toit: k % 2 ? "#B8583E" : "#8A4A44", volets: VO[k % 3], porte: ["#C8283A", "#2E6A8A", "#8A5A2A"][k % 3], k: k % 3 === 1 ? "brique" : "platre" }); }
  maison(L, repere([0, 0, -44], 0), { l: 12, h: 8, p: 6, c: "#F0D0A0", toit: "#B8583E", volets: "#3E8A9A" });
  // la boulangerie, côté droit
  { const M = repere([6.35, y, -3.3], -PI / 2); bx(L, [0, 3.1, -3], [6.6, 6.2, 6], "#F0708A", "platre", undefined, M, undefined, "maison"); bx(L, [0, 0.4, 0.03], [6.62, 0.8, 0.14], "#8A1E30", "carrelage", undefined, M, undefined, false); bx(L, [-0.9, 2.0, 0.04], [4.2, 2.2, 0.08], "#FFE6B0", "lum", undefined, M, 0.95, false); for (let k = 0; k < 9; k++) baguette(L, tr(M, [-2.7 + k * 0.45, 1.7 + 0.1 * (k % 2), 0.16], [PI / 2, 0, 0.1 * (k % 3) - 0.1]), k); for (const x of [-3.05, -0.9, 1.25]) bx(L, [x, 2.0, 0.1], [0.12, 2.3, 0.12], "#8A1E30", "bois", undefined, M, undefined, false); bx(L, [2.25, 1.65, 0.05], [1.4, 3.2, 0.1], "#8A1E30", "bois", undefined, M, undefined, false); bx(L, [2.25, 2.0, 0.11], [1.0, 1.9, 0.02], "#BFE4F0", "lisse", undefined, M, undefined, false);
    pq(L, [0, 3.45, 0.75], [6.3, 1.0], texRayures("#E8283A", "#FFF4DC", 14), { M, r: [-0.75, 0, 0], rug: 0.9 }); bx(L, [0, 4.55, 0.1], [5.4, 0.98, 0.12], "#8A1E30", "bois", undefined, M, undefined, false); pq(L, [0, 4.55, 0.17], [5.2, 0.88], texEnseigne("CHEZ DÉDÉ", "#C8283A", "#FFF4DC", 0.17), { M }); }
  for (const [x, z, r] of [[-2.75, -2.6, PI / 2], [2.75, -7.4, -PI / 2], [-2.75, -12, PI / 2], [2.75, -20, -PI / 2]]) lampadaire(L, [x, y, z], r, 0, 5.2);
  plante(L, [-5.35, y, -1.9], 1.9, 0, "#E8786A", 1); plante(L, [-5.4, y, 2.5], 1.7, 0, "#3E8A9A", 4); plante(L, [4.0, y, -7.2], 1.8, 0, "#F2C84A", 6); plante(L, [5.0, y, 1.0], 1.8, 0, "#F2C84A", 3);
  // une poubelle : la meilleure note de la rue
  { const M = repere([-5.35, y, -3.4], PI / 2); bx(L, [0, 0.62, 0], [0.72, 1.14, 0.72], "#3E9A66", "mat", undefined, M, undefined, "poubelle"); bx(L, [0, 1.24, 0.03], [0.8, 0.12, 0.84], "#2E7A4E", "mat", [-0.05, 0, 0], M, undefined, false); note(L, tr(M, [0, 0.8, 0.375], [0, 0, 0.06]), "6/10", 1.05); }
  note(L, tr(null, [-5.35, y + 0.34, -1.58], [0, 0.5, -0.06]), "3/10", 0.95); note(L, tr(null, [-2.62, y + 2.1, -2.46], [0, 0.4, 0.05]), "4/10", 1.0);
  // guirlande de fanions
  for (const z of [-5.5, -13]) { tube(L, [-6.2, 5.6, z], [6.2, 5.6, z], 0.03, "#F4F0E4", "mat"); for (let i = 0; i < 17; i++) bx(L, [-5.8 + i * 0.72, 5.42, z], [0.3, 0.3, 0.02], ["#FFC81E", "#E8283A", "#3E8A9A", "#FFFFFF"][i % 4], "tissu", [0, 0, PI / 4], null, undefined, false); }
  return L;
}

// ------------------------------------------------------------------ Le palier de la propriétaire (sa porte est percée dans le mur z = −1)
function palier(): ListeO {
  const L = liste(), P = "#F0BE62";
  sol(L, 0, 0.8, 8, 9.6, "#C8705A", "carrelage"); for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) bx(L, [-3.5 + i, 0.004, -0.4 + j], [0.98, 0.012, 0.98], "#F0DCB4", "carrelage", undefined, null, undefined, false);
  const S = { h: 1.3, c: "#8A3A4A", k: "bois" as const };
  mur(L, [-3.6, -1], [3.6, -1], 4.6, { c: P, soubassement: S, cadre: "#F8ECD0", ouv: [{ d: 2.8, l: 1.6, h: 3.3 }] });
  pq(L, [-2.25, 2.9, -0.845], [2.6, 3.1], texPalier(P, "#E8A840", [3.4, 4]), { rug: 0.9 }); pq(L, [2.25, 2.9, -0.845], [2.6, 3.1], texPalier(P, "#E8A840", [3.4, 4]), { rug: 0.9 });
  mur(L, [3.6, -1], [3.6, 5.4], 4.6, { c: P, soubassement: S }); mur(L, [-3.6, 5.4], [-3.6, -1], 4.6, { c: P, soubassement: S });
  mur(L, [-3.6, 5.4], [3.6, 5.4], 4.6, { c: P, soubassement: S, cadre: "#F8ECD0", ouv: [{ d: 2.3, l: 2.2, h: 2.1, y: 1.6 }] });
  pq(L, [0, 3.0, 9.5], [17, 10.6], texRue(), { r: [0, PI, 0], brut: 0.98 }); bx(L, [0, 2.65, 5.4], [0.08, 2.1, 0.12], "#F8ECD0", "bois", undefined, null, undefined, false);
  bx(L, [0, 4.67, 2.2], [7.4, 0.14, 6.6], "#FBF0DA", "sans", undefined, null, undefined, false); bx(L, [0, 4.67, -3.4], [5.4, 0.14, 4.6], "#FBE0E4", "sans", undefined, null, undefined, false);
  // rampe d'escalier, vélo suspendu… et courrier en retard
  for (let i = 0; i < 9; i++) cy(L, [-2.9 + i * 0.34, 0.62, 4.1], [0.07, 1.2, 0.07], "#4A2A34", "metal", undefined, null, undefined, i % 4 ? false : "rampe"); bx(L, [-1.55, 1.24, 4.1], [3.0, 0.1, 0.16], "#8A4A2A", "bois", undefined, null, undefined, "rampe");
  plante(L, [2.75, 0, 0.05], 1.9, 0, "#3E8A9A", 3); plante(L, [2.7, 0, 4.4], 1.6, 0, "#E8786A", 1);
  bx(L, [0, 0.03, -0.35], [1.4, 0.06, 0.7], "#0E8A78", "laine", undefined, null, undefined, false); bx(L, [0, 0.062, -0.35], [1.2, 0.01, 0.5], "#F2C84A", "laine", undefined, null, undefined, false);
  cadre(L, [-1.8, 2.98, -0.83], 0, [0.94, 0.68], texPanneau({ lignes: ["LA FLATTERIE", "EST ACCEPTÉE"], fond: "#FFF6DE", encre: "#0E6A5C", bord: "#0E8A78", ratio: 0.72, neuf: true }), "#C8963A");
  // l'appartement derrière la porte : rose, chargé, un grand miroir doré
  sol(L, 0, -3.4, 5.2, 4.8, "#A8603A", "parquet"); mur(L, [-2.6, -5.6], [2.6, -5.6], 4.6, { c: "#E87A9A" }); mur(L, [2.6, -5.6], [2.6, -1.2], 4.6, { c: "#E87A9A" }); mur(L, [-2.6, -1.2], [-2.6, -5.6], 4.6, { c: "#E87A9A" });
  cy(L, [0.35, 2.5, -5.38], [1.7, 0.08, 2.1], "#E8B83A", "metal", [PI / 2, 0, 0], null, undefined, false); cy(L, [0.35, 2.5, -5.33], [1.45, 0.08, 1.85], "#D8ECF4", "lisse", [PI / 2, 0, 0], null, undefined, false); for (let i = 0; i < 12; i++) sp(L, [0.35 + 0.86 * Math.cos(i * 0.5236), 2.5 + 1.06 * Math.sin(i * 0.5236), -5.33], [0.18, 0.18, 0.1], "#F2CC5A", "metal");
  bx(L, [0.35, 0.95, -5.1], [1.8, 0.1, 0.6], "#F8ECD0", "bois", undefined, null, undefined, "console"); for (const s of [-1, 1]) bx(L, [0.35 + s * 0.8, 0.45, -5.1], [0.1, 0.9, 0.5], "#F8ECD0", "bois", undefined, null, undefined, false); plante(L, [-1.75, 0, -4.7], 2.0, 0, "#F2C84A", 7);
  for (const [x, e] of [[-0.2, 0.3], [0.3, 0.42], [0.85, 0.26]]) cy(L, [x, 1.0 + e / 2, -5.1], [0.14, e, 0.14], x > 0.5 ? "#9A5AC8" : "#4AC0D8", "verre", undefined, null, undefined, false);
  return L;
}
const cache = new Map<string, ListeO>();
export function decor(ou: string): ListeO {
  let L = cache.get(ou);
  if (!L) { const f: Record<Lieu, () => ListeO> = { boutique: () => boutique("jour"), vague: () => boutique("vague"), pleine: () => boutique("pleine"), rue, palier }; cache.set(ou, (L = f[ou as Lieu]())); }
  return L;
}

// ------------------------------------------------------------------ Objets mobiles SOLIDES : portes, four, carton
/** Four poussé devant le comptoir : [position, orientation, avancement]. */
export function fourA(d: Donnees, T: number): { p: V3; ry: number } {
  if (H.seg(d, T) !== "s4p3") return { p: FOUR0, ry: 0 };
  const j = jFour(d); return { p: [XFOUR, 0, j.pts[0][1] + parcouru(j, T) + 1.25], ry: 0 };
}
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), p = H.seg(d, T), e = E(d);
  if (ou === "boutique" || ou === "vague" || ou === "pleine") {
    const tr0 = p === "s8p1" ? k01(T, e.tremble, e.boum) : p === "s9p1" ? 1 : p === "s9p2" ? 0.5 : 0;
    suspend.forEach((q, i) => !(p.startsWith("s1p") && i === 0) && !((p === "s2p1" || p === "s7p2" || p === "s8p1") && i === 1) && !(ou !== "boutique" && i === 1) && suspension(L, q, PLAFOND, ["#E8283A", "#FFC81E", "#E8283A"][i], 1, (0.02 + 0.16 * tr0) * Math.sin(T * (2.2 + 4 * tr0) + i)));
    // enseigne : absente de l'accroche (le titre jaune se lit sur un mur uni)
    if (!p.startsWith("s1p")) { bx(L, [0.55, 4.3, ZMUR + 0.2], [3.3, 0.7, 0.1], "#8A1E30", "bois", undefined, null, undefined, false); pq(L, [0.55, 4.3, ZMUR + 0.26], [3.14, 0.6], texEnseigne("CHEZ DÉDÉ", "#C8283A", "#FFF4DC", 0.19), {}); }
    if (ou === "boutique") { const f = fourA(d, T); four(L, tr(null, f.p, [0, f.ry, 0]), T); }
    // la porte : dégondée depuis « t'as une belle porte »
    const u = Math.max(0, T - e.degonde), a = 0.17 * (1 - Math.exp(-u / 0.1) * Math.cos(u * 17)), entre = p === "s4p1" ? 1 - k01(T, e.c("s4p1") + 0.35, e.c("s4p1") + 0.9) : p === "s7p1" ? 1 - k01(T, e.entre + 0.5, e.entre + 1.1) : 0;
    const M = tr(null, [PORTE[0] - 0.8, 0.02 + (u > 0 ? 0.0 : 0), PORTE[2]], [0, (p === "s7p1" ? -1.35 : 1.25) * entre, u > 0 ? -a : 0], 1, "YXZ");
    bx(L, [0.8, 1.62, 0], [1.54, 3.2, 0.12], "#C8485A", "bois", undefined, M, undefined, "porte"); bx(L, [0.8, 2.2, -0.07], [1.05, 1.6, 0.03], "#CFEBFA", "lisse", undefined, M, undefined, false); for (const y of [2.2]) bx(L, [0.8, y, -0.09], [0.06, 1.6, 0.03], "#C8485A", "bois", undefined, M, undefined, false); bx(L, [0.8, 0.72, -0.075], [1.05, 0.86, 0.04], "#D86A76", "bois", undefined, M, undefined, false); sp(L, [1.38, 1.5, -0.14], [0.15, 0.15, 0.15], "#F2C84A", "metal", undefined, M);
    for (let i = 0; i < 5; i++) bx(L, [0.35 + i * 0.22, 0.4 + 0.5 * alea(i), -0.1], [0.03, 0.34, 0.01], "#A83A4A", "bois", [0, 0, 0.5 * (alea(i * 3) - 0.5)], M, undefined, false); // vieille peinture rayée
  }
  // le gag du mur : un peigne tout neuf, à vendre, chez un chauve
  if (p === "s1p1") { bx(L, [-2.14, 3.68, ZMUR + 0.16], [1.3, 0.5, 0.07], "#8A1E30", "bois", undefined, null, undefined, false); pq(L, [-2.14, 3.68, ZMUR + 0.2], [1.24, 0.419], texPlaque("PEIGNE À VENDRE", "#FFF4DC", "#8A1E30", 0.338)); peigne(L, tr(null, [-2.14, 3.2, ZMUR + 0.2], [0, 0, 0.1 + 0.03 * Math.sin(T * 2.4)])); }
  if (p.startsWith("s1p")) { for (const y of [0.08, 0.24, 0.4]) bx(L, [LINA1[0], y, LINA1[2]], [0.92, 0.12, 0.82], y > 0.3 ? "#D8A060" : "#C08A4A", "bois", [0, 0.3, 0], null, undefined, "cageot"); }
  if (ou === "palier") { // applique allumée, à gauche de la porte
    cy(L, [-1.1, 2.82, -0.78], [0.2, 0.34, 0.12], "#C8963A", "metal", undefined, null, undefined, false); cy(L, [-1.1, 2.92, -0.62], [0.12, 0.2, 0.12], "#C8963A", "metal", undefined, null, undefined, false); sp(L, [-1.1, 3.14, -0.62], [0.26, 0.3, 0.26], "#FFE2A8", "lum", undefined, null, 1.25); }
  if (ou === "palier") { const o = p === "s6p1" ? k01(T, e.ouvre, e.ouvre + 0.42) : 1; porte(L, [-0.78, 0, -1.0], 0, 1.95 * o, { l: 1.56, h: 3.24, c: "#0E7A6A", numero: undefined }); }
  if (ou === "rue") {
    for (let i = 0; i < 7; i++) { const x = -30 + i * 10.5 + 1.6 * Math.sin(T * 0.22 + i), yy = 20 + 7 * alea(i * 3), g = 1 + 0.6 * alea(i * 5); for (let k = 0; k < 6; k++) so(L, [x + (k - 2.5) * 1.9 * g, yy + 0.9 * g * Math.sin((PI * (k + 0.5)) / 6) + 0.5 * alea(i + k * 3), -66 + 2 * alea(k)], [3.4 * g, (1.7 + 1.1 * Math.sin((PI * (k + 0.5)) / 6)) * g, 2.4], "#FFFFFF", "sans"); }
    if (p === "s4p4") { const b = 0.05 * Math.sin(T * 1.8); for (const s of [-1, 1]) tube(L, [s * 6.2, 7.3, -7.5], [1.2 + s * 2.75, 6.75 + b, -7.5], 0.03, "#F4F0E4", "mat"); bx(L, [1.2, 6.6 + b, -7.55], [5.6, 1.06, 0.04], "#D8283A", "tissu", [0.06 * Math.sin(T * 1.8 + 0.6), 0, 0], null, undefined, false); pq(L, [1.2, 6.6 + b, -7.51], [5.5, 0.98], texPlaque("FLATTEZ-VOUS BIEN", "#D8283A", "#FFF4DC", 0.178), { r: [0.06 * Math.sin(T * 1.8 + 0.6), 0, 0] }); }
    if (p === "s5p1") { const M = tr(null, [-4.0, Y_TR, -4.6], [0, 0.32, 0]); cy(L, [0, 2.0, -0.06], [0.09, 4.0, 0.09], "#8A96A0", "metal", undefined, M, undefined, false); bx(L, [0, 3.95, 0], [1.56, 0.54, 0.06], "#F4F0E4", "metal", undefined, M, undefined, false); pq(L, [0, 3.95, 0.035], [1.5, 0.446], texPlaque("RUE DU BOF", "#1E4E9A", "#FFFFFF", 0.297), { M }); }
    if (p === "s5p1") { cy(L, [POTELET[0], Y_TR + 0.6, POTELET[2]], [0.3, 1.2, 0.3], "#C8283A", "metal", undefined, null, undefined, "potelet"); cy(L, [POTELET[0], Y_TR + 1.0, POTELET[2]], [0.32, 0.16, 0.32], "#FFF4DC", "lisse", undefined, null, undefined, false); cy(L, [POTELET[0], Y_TR + 1.22, POTELET[2]], [0.36, 0.06, 0.36], "#C8283A", "metal", undefined, null, undefined, false); }
    if (p === "s5p2" || p === "s5p3") { cartonKevin(L, tr(null, CARTON5, [0, 0.62, 0])); boiteLettres(L, tr(null, [CARTON5[0] - 1.35, Y_TR, CARTON5[2] + 1.35], [0, 0.75, 0])); }
  }
  return L;
}
/** Le pigeon noté 1/10. */
export function pigeonNote(L: ListeO, T: number, p: V3, ry: number, colle: number): void {
  oiseau(L, tr(null, p, [0, ry, 0], 0.62), PIGEONS[0], vie(T, 2, { colere: 0.2 + 0.7 * colle, paupiere: 0.3 }, 0.6));
  if (colle > 0) note(L, tr(null, [p[0] + 0.1, p[1] + 0.34, p[2] + 0.36], [0, ry * 0.4, 0.1]), "1/10", 0.62);
}

// ------------------------------------------------------------------ Lumières
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = H.seg(d, T), e = E(d);
  if (ou === "rue") {
    if (p === "s5p2" || p === "s5p3") return { ...ECLAIRAGES.soir, hemi: ["#FFF0E4", "#C09A8C", 1.0], soleil: { dir: [0.75, 0.55, 0.6], c: "#FFE2BC", i: 1.85, ombre: 0.5 }, appoint: ["#FFE4CC", 0.26] };
    return { ...ECLAIRAGES.jour, ciel: { ...ECLAIRAGES.jour.ciel, nuages: 0.75 }, hemi: ["#DCEBFF", "#D8B48E", 1.0], soleil: { dir: p === "s4p4" ? [0.35, 0.85, 0.65] : [0.6, 0.85, 0.6], c: "#FFF0D0", i: 2.0, ombre: 0.55 }, appoint: ["#FFF4E6", 0.18] };
  }
  if (ou === "palier") {
    const chaud = p === "s6p4" ? k01(T, e.oreille1, e.oreille2 + 0.6) : p === "s6p5" ? 1 : 0;
    return { ...ECLAIRAGES.interieur, envI: 0.35, hemi: ["#FFE8CC", "#B0705A", 0.9], soleil: { dir: p === "s6p3" ? [-0.35, 0.8, -0.6] : [0.35, 0.8, 0.75], c: "#FFEBC8", i: 1.35, ombre: 0.5 }, appoint: ["#FFF0E0", 0.24], lampes: [{ p: [0.2, 4.1, 2.6], c: "#FFE2AE", i: 11, dd: 9 }, { p: [0.2, 3.6, -3.8], c: "#FFB0C8", i: 8 + 5 * chaud, dd: 8 }, { p: [1.4, 3.3, -0.2], c: "#FFD8A0", i: 4 + 5 * chaud, dd: 7 }] };
  }
  const base: Eclairage = { ...ECLAIRAGES.interieur, envI: 0.42, hemi: ["#FFF2DC", "#D8987A", 0.92], soleil: { dir: [0.35, 0.95, 0.65], c: "#FFEFD0", i: 1.55, ombre: 0.5 }, appoint: ["#FFF4E6", 0.22], lampes: suspend.map((q) => ({ p: [q[0], q[1] - 0.45, q[2] + 0.3] as V3, c: "#FFE4B0", i: 6.5, dd: 8 })) };
  // plans tournés depuis derrière le comptoir : le jour vient de l'autre côté
  if (["s2p2", "s2p3", "s2p4", "s3p2", "s4p1", "s7p1", "s10p1"].includes(p)) base.soleil = { ...base.soleil, dir: [-0.35, 0.9, -0.6], i: 1.3 };
  if (p === "s2p1" || p === "s2p2") { const g = Math.max(0, Math.sin(T * 9)) ** 2, k = p === "s2p1" ? k01(T, e.faux, e.faux + 0.06) : 1 - k01(T, e.c("s2p2") + 0.9, e.c("s2p2") + 1.5); return { ...base, hemi: ["#FFE0CC", "#C87A6A", mel(0.92, 0.72, k)], lampes: [...base.lampes!.slice(0, 2), { p: p === "s2p1" ? [0.9, 3.0, 1.2] : [0.9, 2.7, 1.9], c: "#FF2A20", i: (3 + 15 * g) * k, dd: 9 }, { p: [-1.9, 3.2, p === "s2p1" ? -2.0 : 3.0], c: "#FF2A20", i: (2 + 11 * (1 - g)) * k, dd: 8 }] }; }
  if (p.startsWith("s7")) { const k = p === "s7p1" ? k01(T, e.c("s7p1") + 1.0, e.fc("s7p1")) : 1; return { ...base, envI: 0.3, hemi: ["#FFDCB4", "#B0705A", mel(0.92, 0.74, k)], soleil: { ...base.soleil, dir: p === "s7p2" || p === "s7p5" ? [0.55, 0.62, 0.7] : [0.6, 0.6, -0.55], c: "#FFC888", i: mel(1.4, 1.55, k), ombre: 0.55 }, appoint: ["#FFE6CC", 0.24], lampes: base.lampes!.map((l) => ({ ...l, i: 6.5 - 3.4 * k, c: "#FFCE90" })) }; }
  if (p === "s8p1") { const b = T > e.boum ? Math.exp(-(T - e.boum) / 0.2) : 0, a = k01(T, e.tremble, e.boum) * (T < e.boum ? 1 : 0); return { ...base, lampes: [...base.lampes!, { p: [1.0, 3.2, 1.4], c: "#4AFF7A", i: 12 * b + 5 * a * (0.5 + 0.5 * Math.sin(T * 40)), dd: 13 }] }; }
  if (p === "s10p1") return { ...base, hemi: ["#FFE4C0", "#C88A5A", 0.84], lampes: [...base.lampes!, { p: [0.0, 1.55, 0.7], c: "#FF8A8A", i: 0.55 * k01(T, e.serre, e.serre + 0.5), dd: 5 }] };
  if (p === "s11p1" || p === "s9p3") return { ...base, hemi: ["#FFE8C8", "#D8986A", 0.95], soleil: { ...base.soleil, c: "#FFE4B4", i: 1.6 } };
  return base;
}
export { fenetre, nuance, CREME, CORAIL };
