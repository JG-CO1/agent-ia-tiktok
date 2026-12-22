/**
 * « Règle n°20 » (cava) — les cinq lieux : la rue (maisons colorées, guirlandes, lampadaires), la boulangerie, la classe (vue des deux côtés), la
 * cuisine familiale (table, trois chaises dont celle du père, frigo, évier, fenêtre sur la nuit) et le parc d'été. Un décor fixe par lieu. PUR.
 */
import { ASSISE, affiche, arbre, banc, cadre, carton, chaise, fenetre, lampadaire, maison, mur, nuance, pancarte, plante, prise, radiateur, repere, sol, table, tapis, touffes, etagere, pileLivres } from "../atelier/decors";
import { bx, cable, cy, liste, sp, tube, type ListeO } from "../atelier/dessin";
import { memoLieu } from "../atelier/Scene";
import { texPanneau } from "../atelier/toile";
import { alea, PI, tr, type V3 } from "../fleurs/poses";
import { vesteDuPere } from "./objets";
import { RATIO_REGLE, texAffiche, texArdoise, texDessin, texPhoto, texRegle20, texRegle21, texTableau } from "./toile";

export type Lieu = "rue" | "boulangerie" | "classe" | "cuisine-jour" | "cuisine" | "parc";
// ------------------------------------------------------------------ Repères partagés avec la mise en scène
export const TABLE: V3 = [0, 0, -1.6];
export const TABLE_S: V3 = [1.9, 1.18, 1.25];
export const CH_SAMI: V3 = [-1.45, 0, -1.6];
export const CH_NOE: V3 = [1.45, 0, -1.6];
export const CH_PERE: V3 = [0, 0, -2.74];
export const LAMPE: V3 = [0, 3.75, -1.3];
export const PLAFOND = 6.2;
export const PANNEAU: V3 = [-1.45, 0, -2.4];
export const PANNEAU2: V3 = [0.24, 0, -1.55];
const F = false as const;

// ------------------------------------------------------------------ La rue
function rue(): ListeO {
  const L = liste();
  sol(L, 0, -10, 6.4, 60, "#A89C94", "pave", 0);
  for (const s of [-1, 1]) {
    sol(L, s * 5.2, -10, 4.0, 60, "#D8CDBC", "carrelage", 0.14);
    bx(L, [s * 3.22, 0.05, -10], [0.18, 0.2, 60], "#BDB4A6", "pierre", undefined, null, undefined, "bordure");
  }
  const C: Array<[string, string, string]> = [["#E8A86A", "#A84A36", "#3A6A7A"], ["#D88A7A", "#6A4A4A", "#F0E4D0"], ["#8FB8B0", "#7A4438", "#F2D8A0"], ["#EED49A", "#4A5A6A", "#A84A3A"], ["#C8A0B8", "#5A4458", "#F0E8DC"], ["#F0C8A0", "#8A4034", "#4A7A6A"], ["#A8B8D0", "#4A4A5E", "#F0D8B0"], ["#E8B8A0", "#6A3A34", "#5A7A9A"]];
  for (let i = 0; i < 4; i++) {
    const z = -3.2 - i * 7.4;
    const [a, b] = [C[i * 2], C[i * 2 + 1]];
    maison(L, repere([-6.1, 0.14, z + 1.2], PI / 2), { l: 7, h: 6.6 + (i % 2) * 1.4, p: 5, c: a[0], toit: a[1], volets: a[2], k: i % 2 ? "brique" : "platre", lum: (k) => (k % 3 === 1 ? 0.9 : 0), porte: "#5A3A2A" });
    maison(L, repere([6.1, 0.14, z], -PI / 2), { l: 7, h: 7.4 - (i % 2) * 1.2, p: 5, c: b[0], toit: b[1], volets: b[2], lum: (k) => (k % 4 === 2 ? 0.9 : 0), porte: "#3A5A4A" });
  }
  // au bout de la rue : la mairie et son horloge, puis des collines
  maison(L, repere([0, 0, -33], 0), { l: 9, h: 9, p: 6, c: "#E8DCC0", toit: "#4A5A6A", volets: "#7A5A4A", lum: (k) => (k % 2 ? 0.8 : 0) });
  bx(L, [0, 12.5, -35], [2.6, 7, 2.6], "#E0D2B4", "pierre", undefined, null, undefined, F);
  cy(L, [0, 14, -33.65], [1.7, 0.1, 1.7], "#FFF4D8", "lum", [PI / 2, 0, 0], null, 0.9, F);
  bx(L, [0, 14.3, -33.55], [0.12, 0.7, 0.05], "#2A2622", "mat", undefined, null, undefined, F);
  bx(L, [0.22, 14, -33.55], [0.5, 0.1, 0.05], "#2A2622", "mat", undefined, null, undefined, F);
  for (const [x, z, h] of [[-16, -52, 15], [6, -60, 19], [24, -50, 13]]) sp(L, [x, -2, z], [34, h * 1.4, 22], "#7A8A9A", "sans");
  // lampadaires, bancs, plantes, guirlandes de fanions
  for (const [x, z, r] of [[-3.75, -1.2, PI / 2], [3.75, -7.5, -PI / 2], [-3.75, -14, PI / 2]]) lampadaire(L, [x, 0.14, z], r, 1, 5.2);
  banc(L, repere([4.35, 0.14, -2.9], -PI / 2), 2.4);
  plante(L, [-4.6, 0.14, 0.6], 1.5, 0, "#B8623E", 2); plante(L, [4.5, 0.14, -5.1], 1.7, 0, "#4A7A8A", 5); plante(L, [-5.5, 0.14, -7.6], 1.6, 0, "#C8743E", 3);
  const K = ["#E8553A", "#F2C23C", "#3A8AB8", "#F4EEDF", "#5AA85A"];
  for (const [z, h, q] of [[-4.6, 6.0, 0.7], [-10.5, 6.8, 0.9], [-17, 7.0, 1.0]]) {
    const P = cable(L, [-6.1, h, z], [6.1, h + 0.3, z + 0.4], q, 0.035, "#3A3430", 14);
    P.forEach((p, i) => { if (i && i < 14) bx(L, [p[0], p[1] - 0.24, p[2]], [0.36, 0.4, 0.02], K[i % 5], "tissu", [0.12 * (alea(i) - 0.5), 0, 0.1 * (alea(i * 3) - 0.5)], null, undefined, F); });
  }
  // linge à une fenêtre, affiches scotchées, cartons, flaque
  affiche(L, [-6.05, 2.5, -0.4], PI / 2, [1.0, 1.35], texAffiche(["DIS", "VRAI"], "#2E6A7A"), 0.04);
  affiche(L, [6.05, 2.4, -1.0], -PI / 2, [1.0, 1.35], texAffiche(["FÊTE", "DE LA", "RUE"], "#C8503A"), -0.05);
  carton(L, [5.3, 0.14, 0.5], [0.8, 0.6, 0.6], 0.3, true);
  bx(L, [1.9, 0.004, -5.2], [1.6, 0.012, 1.1], "#8AA4B8", "lisse", [0, 0.4, 0], null, undefined, F);
  // rouleau de scotch géant du quincaillier (enseigne)
  cy(L, [-5.7, 4.6, -4.6], [1.0, 0.34, 1.0], "#E8D08A", "lisse", [PI / 2, 0, 0], null, undefined, F);
  cy(L, [-5.7, 4.6, -4.6], [0.55, 0.38, 0.55], "#8A6A3A", "papier", [PI / 2, 0, 0], null, undefined, F);
  tube(L, [-6.1, 5.2, -4.6], [-5.7, 5.12, -4.6], 0.05, "#2E3440", "metal");
  return L;
}
/** Panneau de la règle (mobile : il change le lendemain). */
export function panneau(L: ListeO, n: 20 | 21): void {
  if (n === 20) pancarte(L, PANNEAU, 0.12, [2.1, 2.1 * RATIO_REGLE], texRegle20(), 2.75);
  else pancarte(L, PANNEAU2, 0, [1.9, 1.9 * RATIO_REGLE], texRegle21(), 3.78);
}

// ------------------------------------------------------------------ La boulangerie
function pains(L: ListeO, x: number, y: number, z: number, l: number, g: number, genre: number): void {
  for (let i = 0; i * 0.34 < l; i++) {
    const X = x - l / 2 + 0.17 + i * 0.34, c = ["#D8943E", "#C87A2E", "#E0A850"][Math.floor(alea(g + i) * 3)];
    if (genre === 0) { sp(L, [X, y + 0.13, z], [0.34, 0.26, 0.5], c, "papier"); for (const q of [-0.1, 0.05]) bx(L, [X, y + 0.25, z + q], [0.2, 0.02, 0.03], "#F6E0B0", "papier", [0, 0.6, 0], null, undefined, F); }
    else if (genre === 1) { cy(L, [X, y + 0.45, z], [0.13, 1.0, 0.13], c, "papier", [0.12 * (alea(g + i * 3) - 0.5), 0, 0.14 * (alea(g + i * 5) - 0.5)], null, undefined, F); }
    else for (let k = 0; k < 3; k++) sp(L, [X + 0.07 * (k - 1), y + 0.09, z + 0.1 * Math.abs(k - 1)], [0.17, 0.16, 0.17], c, "papier");
  }
}
function boulangerie(): ListeO {
  const L = liste();
  sol(L, 0, 0, 11, 11, "#E4D6C0", "carrelage");
  mur(L, [-5, -3.6], [5, -3.6], 6, { c: "#F0D8B0", soubassement: { h: 1.5, c: "#A85A42", k: "carrelage" } });
  mur(L, [-4.2, 5.4], [-4.2, -3.6], 6, { c: "#E8CCA0", soubassement: { h: 1.5, c: "#A85A42", k: "carrelage" } });
  mur(L, [4.2, -3.6], [4.2, 5.4], 6, { c: "#E8CCA0", soubassement: { h: 1.5, c: "#A85A42", k: "carrelage" }, ouv: [{ d: 2.2, l: 2.2, h: 2.2, y: 1.5 }] });
  fenetre(L, [4.2, 2.6, -0.3], -PI / 2, 2.2, 2.2, { dehors: "#FFE2B0", lum: 1.7 });
  // étagères à pain au fond
  for (const y of [1.55, 2.55, 3.55]) { bx(L, [0, y, -3.2], [6.6, 0.08, 0.62], "#8A5630", "bois", undefined, null, undefined, "etagere"); }
  for (const x of [-3.25, -1.1, 1.1, 3.25]) bx(L, [x, 2.4, -3.2], [0.09, 2.6, 0.6], "#7A4A28", "bois", undefined, null, undefined, "etagere");
  pains(L, -2.2, 1.59, -3.15, 1.9, 1, 0); pains(L, 0, 1.59, -3.15, 1.9, 9, 2); pains(L, 2.2, 1.59, -3.15, 1.9, 17, 0);
  pains(L, -2.2, 2.59, -3.15, 1.9, 25, 1); pains(L, 0, 2.59, -3.15, 1.9, 33, 0); pains(L, 2.2, 2.59, -3.15, 1.9, 41, 1);
  pains(L, 0, 3.59, -3.15, 1.9, 49, 2);
  affiche(L, [-3.0, 4.6, -3.43], 0, [1.2, 1.45], texArdoise(), 0.02);
  // comptoir vitré
  bx(L, [0, 0.55, -1.0], [4.6, 1.1, 0.9], "#8A5630", "bois", undefined, null, undefined, "comptoir");
  for (let i = 0; i < 5; i++) bx(L, [-1.84 + i * 0.92, 0.55, -0.54], [0.8, 0.86, 0.04], "#A06A3E", "bois", undefined, null, undefined, F);
  bx(L, [0, 1.13, -1.0], [4.8, 0.08, 1.0], "#EADCC4", "pierre", undefined, null, undefined, "comptoir");
  bx(L, [-1.35, 1.42, -0.95], [1.5, 0.5, 0.7], "#DDF0F4", "verre", undefined, null, undefined, "vitrine");
  for (const x of [-2.1, -0.6]) bx(L, [x, 1.42, -0.95], [0.04, 0.52, 0.72], "#C8B07A", "metal", undefined, null, undefined, F);
  pains(L, -1.35, 1.18, -0.95, 1.4, 60, 2);
  // caisse, bocal, panier, sac de farine
  bx(L, [1.85, 1.36, -1.0], [0.62, 0.36, 0.5], "#3A5A6A", "metal", undefined, null, undefined, F); bx(L, [1.85, 1.62, -1.12], [0.5, 0.26, 0.08], "#BFE0C8", "lum", [-0.4, 0, 0], null, 0.8, F);
  cy(L, [0.95, 1.36, -0.85], [0.3, 0.38, 0.3], "#E8F4F6", "verre", undefined, null, undefined, F);
  for (let i = 0; i < 6; i++) sp(L, [0.95 + 0.07 * Math.sin(i * 2), 1.24 + 0.05 * i, -0.85 + 0.07 * Math.cos(i * 2)], [0.09, 0.09, 0.09], ["#E8405A", "#F2C23C", "#5AA8D8"][i % 3], "lisse");
  bx(L, [2.9, 0.5, 0.2], [0.8, 1.0, 0.6], "#EDE4D0", "tissu", [0, 0.3, 0.04], null, undefined, "farine");
  cy(L, [-3.2, 0.5, 0.6], [0.8, 1.0, 0.8], "#B8864A", "bois", undefined, null, undefined, "panier");
  for (let i = 0; i < 7; i++) cy(L, [-3.2 + 0.2 * Math.sin(i * 2.2), 1.2, 0.6 + 0.2 * Math.cos(i * 2.2)], [0.13, 1.3, 0.13], i % 2 ? "#D8943E" : "#C87A2E", "papier", [0.16 * Math.cos(i * 2.2), 0, -0.16 * Math.sin(i * 2.2)], null, undefined, F);
  return L;
}

// ------------------------------------------------------------------ La classe
export const ELEVES: V3[] = [[0, 0, 1.25], [-1.44, 0, 1.25], [1.44, 0, 1.25], [-0.81, 0, 3.3], [0.81, 0, 3.3], [2.45, 0, 3.3], [-2.45, 0, 3.3]];
function classe(): ListeO {
  const L = liste();
  sol(L, 0, 1, 11, 13, "#B8844E");
  mur(L, [-4.6, -4.2], [4.6, -4.2], 6, { c: "#E8DCC0", soubassement: { h: 1.35, c: "#5A8A86", k: "bois" } });
  mur(L, [-4.6, 6.2], [-4.6, -4.2], 6, { c: "#DCE4D8", soubassement: { h: 1.35, c: "#5A8A86", k: "bois" }, ouv: [{ d: 1.6, l: 2.4, h: 2.3, y: 1.6 }, { d: 6.2, l: 2.4, h: 2.3, y: 1.6 }] });
  for (const z of [3.4, -1.2]) fenetre(L, [-4.6, 2.75, z], PI / 2, 2.4, 2.3, { dehors: "#CFE8FF", lum: 1.5, rideau: "#E8A040" });
  mur(L, [4.6, -4.2], [4.6, 6.2], 6, { c: "#E8DCC0", soubassement: { h: 1.35, c: "#5A8A86", k: "bois" } });
  mur(L, [4.6, 6.2], [-4.6, 6.2], 6, { c: "#E4D4B8", k: "sans", soubassement: { h: 1.35, c: "#5A8A86", k: "sans" } });
  // tableau, cadre, craies, éponge
  bx(L, [-0.2, 2.75, -4.02], [4.7, 2.45, 0.08], "#8A5A34", "bois", undefined, null, undefined, "tableau");
  affichePlate(L, [-0.2, 2.75, -3.97], [4.5, 2.25], texTableau());
  bx(L, [-0.2, 1.5, -3.92], [4.5, 0.06, 0.2], "#A87444", "bois", undefined, null, undefined, F);
  for (let i = 0; i < 5; i++) cy(L, [-1.6 + i * 0.3, 1.55, -3.9], [0.04, 0.18, 0.04], ["#FFFFFF", "#FFE08A", "#FFB0A0", "#FFFFFF", "#A0D0FF"][i], "mat", [0, 0, PI / 2], null, undefined, F);
  // horloge, affiches, mappemonde, bureau du prof
  cy(L, [3.2, 4.3, -4.0], [0.95, 0.1, 0.95], "#F6F2E8", "lisse", [PI / 2, 0, 0], null, undefined, F); bx(L, [3.2, 4.44, -3.94], [0.05, 0.3, 0.02], "#22201E", "mat", undefined, null, undefined, F); bx(L, [3.31, 4.3, -3.94], [0.24, 0.05, 0.02], "#22201E", "mat", undefined, null, undefined, F);
  affiche(L, [3.3, 2.7, -4.02], 0, [1.1, 1.5], texPanneau({ lignes: ["A E I", "O U Y"], titre: "LETTRES", ratio: 1.36, bord: "#C8503A" }));
  table(L, repere([2.5, 0, -2.3]), [1.9, 1.25, 1.0], "#9A6236");
  pileLivres(L, [3.0, 1.25, -2.4], 4, 2);
  cy(L, [2.1, 1.3, -2.4], [0.3, 0.08, 0.3], "#6A4A2A", "bois", undefined, null, undefined, F); sp(L, [2.1, 1.62, -2.4], [0.5, 0.5, 0.5], "#4A9AC8", "lisse"); for (const [a, b] of [[0.3, 0.1], [2.1, -0.2], [4.0, 0.15]]) sp(L, [2.1 + 0.2 * Math.sin(a), 1.62 + b, -2.4 + 0.2 * Math.cos(a)], [0.2, 0.18, 0.16], "#6AB058", "lisse");
  // fond de la classe : patères, manteaux, dessins, étagère, guirlande
  bx(L, [0, 2.5, 6.0], [6.4, 0.14, 0.12], "#8A5A34", "bois", undefined, null, undefined, F);
  ["#C84A3A", "#3A6A9A", "#F2C23C", "#5AA85A", "#8A4A8A", "#E88A5A"].forEach((c, i) => { const x = -2.75 + i * 1.1; bx(L, [x, 1.95, 5.85], [0.62, 0.95, 0.24], c, "tissu", [0.05, 0, 0.03 * (i % 2 ? 1 : -1)], null, undefined, F); bx(L, [x, 2.42, 5.88], [0.4, 0.14, 0.22], nuance(c, 0.8), "tissu", undefined, null, undefined, F); });
  for (let i = 0; i < 5; i++) affiche(L, [-2.6 + i * 1.3, 3.55 + 0.08 * (i % 2), 6.02], PI, [0.82, 1.0], texDessin(i % 3), 0.05 * (i % 2 ? 1 : -1));
  const P = cable(L, [-4.4, 5.1, 5.7], [4.4, 5.1, 5.7], 0.5, 0.03, "#5A4A3A", 12);
  P.forEach((p, i) => { if (i && i < 12) bx(L, [p[0], p[1] - 0.18, p[2]], [0.3, 0.32, 0.02], ["#E8553A", "#F2C23C", "#3A8AB8", "#5AA85A"][i % 4], "papier", undefined, null, undefined, F); });
  etagere(L, repere([4.2, 0, 3.6], -PI / 2), [2.2, 2.6, 0.6], 4);
  plante(L, [-3.9, 0, 5.3], 1.7, 0, "#C8743E");
  // pupitres et chaises
  ELEVES.forEach(([x, , z], i) => {
    table(L, repere([x, 0, z - 0.78]), [1.12, 0.98, 0.72], "#C89456", "bois", "pupitre");
    bx(L, [x - 0.25, 1.0, z - 0.74], [0.46, 0.03, 0.34], i % 2 ? "#F4F0E4" : "#E8EEF6", "papier", [0, 0.1 * (i % 3 - 1), 0], null, undefined, F);
    cy(L, [x + 0.42, 1.08, z - 0.92], [0.15, 0.2, 0.15], ["#D85A4A", "#4A8AB8", "#F2C23C"][i % 3], "lisse", undefined, null, undefined, F);
    for (let k = 0; k < 3; k++) cy(L, [x + 0.4 + 0.03 * k, 1.24, z - 0.92], [0.03, 0.26, 0.03], ["#E8B04A", "#3A3A44", "#5AA85A"][k], "mat", [0.1 * (k - 1), 0, 0.12 * (k - 1)], null, undefined, F);
    chaise(L, repere([x, 0, z + 0.02], PI), ASSISE(0.84), "#B87A44");
  });
  return L;
}
function affichePlate(L: ListeO, p: V3, s: [number, number], tex: Parameters<typeof affiche>[4]): void { L.p.push({ m: tr(null, p, [0, 0, 0], [s[0], s[1], 1]), tex, rug: 0.85 }); }

// ------------------------------------------------------------------ La cuisine
function cuisine(nuit: boolean): ListeO {
  const L = liste();
  sol(L, 0, 1, 12, 12.6, "#A8743E");
  mur(L, [-4.8, -4.3], [4.8, -4.3], PLAFOND, { c: "#EBCB9A", ouv: [{ d: 1.6, l: 2.3, h: 1.9, y: 1.95 }] });
  mur(L, [-4.8, 6.9], [-4.8, -4.3], PLAFOND, { c: "#DDB483", soubassement: { h: 1.4, c: "#5E8078", k: "bois" } });
  mur(L, [4.8, -4.3], [4.8, 6.9], PLAFOND, { c: "#DDB483", soubassement: { h: 1.4, c: "#5E8078", k: "bois" }, ouv: [{ d: 4.4, l: 1.7, h: 3.5 }] });
  mur(L, [4.8, 6.9], [-4.8, 6.9], PLAFOND, { c: "#E0BC8C", k: "sans", soubassement: { h: 1.4, c: "#5E8078", k: "sans" } });
  // fenêtre au-dessus de l'évier : la nuit (étoiles, fenêtres d'en face) ou le matin
  fenetre(L, [-2.05, 2.9, -4.3], 0, 2.3, 1.9, { dehors: nuit ? "#16244E" : "#9CC4E4", lum: nuit ? 0.9 : 0.62, rideau: "#C8503A" });
  if (nuit) {
    for (let i = 0; i < 12; i++) bx(L, [-3.05 + alea(i * 3) * 2.0, 2.75 + alea(i * 5) * 1.0, -4.37], [0.025, 0.025, 0.01], "#FFFFFF", "lum", undefined, null, 1.4, F);
    cy(L, [-1.35, 3.5, -4.37], [0.3, 0.012, 0.3], "#FFF4D0", "lum", [PI / 2, 0, 0], null, 1.5, F);
    for (const [x, h] of [[-2.9, 0.42], [-2.4, 0.62], [-1.85, 0.34], [-1.3, 0.5]]) { bx(L, [x, 1.95 + h / 2, -4.375], [0.48, h, 0.01], "#0C1430", "lum", undefined, null, 0.6, F); bx(L, [x + 0.05, 1.98 + h * 0.5, -4.365], [0.08, 0.1, 0.01], "#FFC860", "lum", undefined, null, 1.5, F); }
  } else bx(L, [-2.05, 2.12, -4.38], [2.2, 0.36, 0.01], "#8AC070", "lum", undefined, null, 0.9, F);
  // plan de travail, crédence, évier, égouttoir, plaque
  bx(L, [-1.75, 0.7, -3.78], [5.0, 1.36, 0.84], "#4E7A72", "bois", undefined, null, undefined, "meuble");
  for (let i = 0; i < 5; i++) { const x = -3.75 + i * 1.0; bx(L, [x, 0.74, -3.34], [0.9, 1.1, 0.05], "#5E9086", "bois", undefined, null, undefined, F); bx(L, [x + 0.3, 1.05, -3.29], [0.05, 0.24, 0.04], "#D8B44A", "metal", undefined, null, undefined, F); }
  bx(L, [-1.75, 1.43, -3.76], [5.1, 0.1, 0.94], "#C89A5E", "bois", undefined, null, undefined, "plan de travail");
  bx(L, [-1.75, 1.75, -4.13], [5.0, 0.52, 0.04], "#E8EEE8", "carrelage", undefined, null, undefined, F);
  bx(L, [-2.05, 1.49, -3.76], [1.25, 0.03, 0.66], "#C8CED6", "metal", undefined, null, undefined, F); bx(L, [-2.05, 1.507, -3.76], [1.05, 0.012, 0.5], "#4A525C", "metal", undefined, null, undefined, F);
  cy(L, [-2.05, 1.72, -4.02], [0.07, 0.5, 0.07], "#D8DEE6", "metal", undefined, null, undefined, F); tube(L, [-2.05, 1.96, -4.02], [-2.05, 1.9, -3.72], 0.065, "#D8DEE6", "metal"); 
  for (let i = 0; i < 6; i++) cy(L, [-1.18 + i * 0.12, 1.74, -3.78], [0.5, 0.035, 0.5], i % 2 ? "#F4F0E6" : "#BFD8E0", "lisse", [0, 0, PI / 2 - 0.12], null, undefined, F); // assiettes
  bx(L, [-0.86, 1.52, -3.78], [0.86, 0.06, 0.6], "#A8B0BA", "metal", undefined, null, undefined, F);
  bx(L, [-2.95, 1.53, -3.6], [0.26, 0.1, 0.16], "#F2D23C", "mat", [0, 0.3, 0], null, undefined, F);
  cy(L, [-3.3, 1.66, -3.9], [0.16, 0.36, 0.16], "#6AC08A", "lisse", undefined, null, undefined, F);
  bx(L, [0.12, 1.5, -3.78], [0.95, 0.05, 0.74], "#22242A", "lisse", undefined, null, undefined, F);
  cy(L, [0.0, 1.73, -3.85], [0.52, 0.4, 0.52], "#B8442E", "lisse", undefined, null, undefined, F); cy(L, [0.0, 1.95, -3.85], [0.56, 0.05, 0.56], "#D8583E", "lisse", undefined, null, undefined, F); sp(L, [0, 2.01, -3.85], [0.1, 0.09, 0.1], "#2A2A30", "lisse");
  // étagère à bocaux et ustensiles pendus
  bx(L, [0.15, 2.95, -4.0], [1.7, 0.07, 0.42], "#8A5630", "bois", undefined, null, undefined, F);
  ["#D8A03A", "#B84A3A", "#6A8A4A", "#E8DCC4", "#8A5A34"].forEach((c, i) => { cy(L, [-0.5 + i * 0.32, 3.13, -4.0], [0.2, 0.28, 0.2], c, "lisse", undefined, null, undefined, F); cy(L, [-0.5 + i * 0.32, 3.29, -4.0], [0.21, 0.05, 0.21], "#6A6E76", "metal", undefined, null, undefined, F); });
  for (let i = 0; i < 4; i++) { const x = -0.45 + i * 0.36; bx(L, [x, 2.62, -4.08], [0.04, 0.44, 0.03], "#C8CED6", "metal", undefined, null, undefined, F); sp(L, [x, 2.36, -4.06], [0.16, 0.2, 0.05], ["#C8CED6", "#8A5630"][i % 2], i % 2 ? "bois" : "metal"); }
  // frigo : photo de papa, dessins, liste
  bx(L, [1.95, 1.72, -3.62], [1.45, 3.4, 1.1], "#E9E2D0", "tole", undefined, null, undefined, "frigo");
  bx(L, [1.95, 2.32, -3.055], [1.46, 0.035, 0.02], "#8A8474", "mat", undefined, null, undefined, F);
  for (const [y, h] of [[2.75, 0.6], [1.75, 0.8]]) bx(L, [1.38, y, -3.0], [0.07, h, 0.09], "#B8BEC8", "metal", undefined, null, undefined, F);
  const FR = (x: number, y: number, s: [number, number], tex: Parameters<typeof affiche>[4], pen: number, c: string) => { L.p.push({ m: tr(null, [x, y, -3.058], [0, 0, pen], [s[0], s[1], 1]), tex, rug: 0.8 }); cy(L, [x, y + s[1] / 2 - 0.05, -3.04], [0.1, 0.05, 0.1], c, "lisse", [PI / 2, 0, 0], null, undefined, F); };
  FR(2.12, 2.86, [0.86, 0.7], texPhoto(), 0.03, "#E8405A"); FR(1.72, 1.82, [0.46, 0.57], texDessin(0), -0.06, "#3A8AB8"); FR(2.28, 1.86, [0.46, 0.57], texDessin(2), 0.07, "#F2C23C"); FR(2.0, 1.2, [0.42, 0.52], texDessin(1), -0.03, "#5AA85A");
  bx(L, [1.95, 3.55, -3.62], [0.9, 0.3, 0.6], "#B8864A", "papier", [0, 0.2, 0], null, undefined, F);
  plante(L, [4.0, 0, -3.6], 2.1, 0, "#C8623E", 4);
  // table, chaises, tapis
  tapis(L, [0, 0, -1.4], [4.7, 3.6], "#9A3A34", "#E8D0A0");
  table(L, repere(TABLE), TABLE_S, "#B07A44");
  chaise(L, repere(CH_SAMI, PI / 2), ASSISE(1.02), "#8A5630", "bois", "#3A6A7A");
  chaise(L, repere(CH_NOE, -PI / 2), ASSISE(1.02), "#8A5630", "bois", "#3A6A7A");
  chaise(L, repere(CH_PERE, 0, 1.08), ASSISE(), "#8A5630", "bois", "#3A6A7A");
  vesteDuPere(L, repere(CH_PERE, 0, 1.08));
  // murs de côté : horloge, calendrier, cadres, patère ; radiateur, prise et câble
  cadre(L, [-4.62, 3.1, -1.6], PI / 2, [1.1, 0.9], texPhoto());
  affiche(L, [-4.62, 2.9, 0.6], PI / 2, [0.95, 1.2], texPanneau({ lignes: ["MARDI"], titre: "AUJOURD'HUI", ratio: 1.26, bord: "#B02A3A" }));
  cadre(L, [4.62, 3.2, -2.0], -PI / 2, [0.8, 1.0], texDessin(1));
  radiateur(L, repere([-4.5, 0, 1.2], PI / 2), 1.8, 1.1);
  cadre(L, [-1.6, 3.2, 6.72], PI, [1.4, 1.1], texPhoto()); cadre(L, [1.2, 3.1, 6.72], PI, [0.9, 1.1], texDessin(0));
  bx(L, [2.9, 2.6, 6.7], [1.6, 0.12, 0.1], "#8A5630", "bois", undefined, null, undefined, F);
  for (const [x, c] of [[2.5, "#3A6A9A"], [3.2, "#8A4A3A"]] as Array<[number, string]>) bx(L, [x, 1.95, 6.6], [0.7, 1.2, 0.26], c, "tissu", undefined, null, undefined, F);
  prise(L, [0.95, 1.75, -4.12], 0, [0.4, 1.5, -3.6]);
  // couloir derrière la porte
  bx(L, [6.4, 2, 1.0], [0.1, 6, 5], "#C89A6A", "platre", undefined, null, undefined, F);
  return L;
}

// ------------------------------------------------------------------ Le parc
function parc(): ListeO {
  const L = liste();
  sol(L, 0, -14, 70, 70, "#7CB84E", "herbe", 0);
  bx(L, [0.2, 0.006, -9], [2.8, 0.02, 40], "#E4D0A4", "beton", undefined, null, undefined, F);
  for (const [x, z, h, g] of [[-5.2, -5.5, 6.4, 0], [5.4, -7.5, 7.2, 2], [-7.5, -12, 7.6, 4], [6.8, -15, 6.8, 6], [-4.6, -20, 7.4, 8], [4.8, -23, 7.8, 9]]) arbre(L, [x, 0, z], h, 0, { g, c: g % 4 ? "#5AA048" : "#6AB04E" });
  touffes(L, -4.4, -2, 5, 14, 60, 0, "#5E9A46"); touffes(L, 4.8, -3, 5, 14, 60, 0, "#6AA84E", 0, 90);
  for (let i = 0; i < 26; i++) { const x = (alea(i * 3) - 0.5) * 12, z = -1 - alea(i * 5) * 12; if (Math.abs(x) < 1.8) continue; bx(L, [x, 0.13, z], [0.03, 0.26, 0.03], "#4E8A3E", "mat", undefined, null, undefined, F); sp(L, [x, 0.29, z], [0.14, 0.1, 0.14], ["#F2C23C", "#FFFFFF", "#E86A8A"][i % 3], "mat"); }
  for (let i = 0; i < 15; i++) { bx(L, [-14 + i * 2, 0.7, -26], [0.2, 1.4, 0.12], "#F4EEDF", "bois", undefined, null, undefined, F); if (i < 14) for (const y of [0.45, 1.05]) bx(L, [-13 + i * 2, y, -26], [2, 0.14, 0.06], "#F4EEDF", "bois", undefined, null, undefined, F); }
  banc(L, repere([-3.0, 0, -6.4], 0.5));
  for (const [x, z, h] of [[-20, -60, 14], [10, -70, 20], [30, -58, 13]]) sp(L, [x, -2, z], [44, h * 1.4, 26], "#8ABAA0", "sans");
  maison(L, repere([-9, 0, -34], 0.3), { l: 7, h: 6, p: 5, c: "#E8B06A", toit: "#A84A36", volets: "#3A6A7A" });
  maison(L, repere([9, 0, -36], -0.2), { l: 8, h: 6.6, p: 5, c: "#D88A7A", toit: "#5A4A5A", volets: "#F0E4D0" });
  return L;
}
export const fixe = memoLieu((ou) => (ou === "rue" ? rue() : ou === "boulangerie" ? boulangerie() : ou === "classe" ? classe() : ou === "cuisine" ? cuisine(true) : ou === "cuisine-jour" ? cuisine(false) : parc()));
/** Chaise et pataugeoire du plan d'été (mobiles : elles n'existent que là). */
export const TRANSAT: V3 = [-0.75, 0, -0.6];
export function plageDuParc(L: ListeO, T: number): void {
  chaise(L, repere(TRANSAT, 0.25), ASSISE(1.05), "#F2C23C", "bois", "#E8553A");
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; sp(L, [-0.45 + Math.sin(a) * 1.02, 0.17, 0.62 + Math.cos(a) * 0.74], [0.42, 0.32, 0.42], i % 2 ? "#3AA0D8" : "#F4F6FA", "lisse"); }
  cy(L, [-0.45, 0.2 + 0.006 * Math.sin(T * 5), 0.62], [1.9, 0.02, 1.36], "#7ED0F0", "verre", undefined, null, undefined, F);
  // parasol
  cy(L, [-2.0, 2.1, -1.2], [0.08, 4.2, 0.08], "#F4EEDF", "metal", undefined, null, undefined, "parasol");
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI, M = tr(null, [-2.0, 4.15, -1.2], [0, a, 0]); bx(L, [0, -0.16, 0.72], [1.1, 0.05, 1.45], i % 2 ? "#E8553A" : "#F8F2E4", "tissu", [0.24, 0, 0], M, undefined, F); }
}
