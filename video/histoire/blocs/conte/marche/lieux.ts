/** « Marché » — les lieux (marché couvert, classe, rue de Yanis, grande place, salon) et leurs lumières. Rien n'est écrit au hasard : enseignes courtes, prix lisibles. */
import { PI, alea, fen, k01, mel, tr, type M4, type V3 } from "../fleurs/poses";
import { affiche, arbre, banc, cadre, canape, chaise, fenetre, lampadaire, lampadaireSalon, maison, mur, nuance, plante, repere, sol, table } from "../atelier/decors";
import { bx, liste, pq, tube, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../atelier/Scene";
import { texDamier, texPapier } from "../soustitres/toile";
import { E, H, GUER, H_CAISSE, PYR, S_CANAPE, Z_BEB, scene, type Donnees, type Lieu } from "./histoire";
import { bn, caisse, cageot, cn, enseigne, etal, so, type Fruit } from "./objets";
import { texAffiche, texEnseigne } from "./toile";

// ------------------------------------------------------------------ Le marché couvert (l'allée file vers −z)
const ST_C: Array<[string, string]> = [["#2EA85A", "#FFF6E6"], ["#E0304A", "#FFF6E6"], ["#FF9A1E", "#FFF6E6"], ["#2E7AE8", "#FFF6E6"]];
const ST_F: Fruit[][] = [["orange", "citron", "poire"], ["tomate", "aubergine", "chou"], ["pasteque", "orange", "citron"], ["poire", "tomate", "aubergine"], ["chou", "citron", "orange"], ["aubergine", "pasteque", "poire"]];
const ST_P = [["2 €", "3 €", "1 €"], ["4 €", "2 €", "3 €"], ["5 €", "2 €", "2 €"], ["1 €", "3 €", "4 €"]];
export const NB_ET = 8, zEtal = (i: number): number => -1.9 - i * 4;
function marche(): ListeO {
  const L = liste(); sol(L, 0, -12, 13, 44, "#E6CFA6", "carrelage"); pq(L, [0, 0.006, -12], [5.7, 43.6], texDamier("#F4E2C2", "#E0AE78", 6, 46), { r: [-PI / 2, 0, 0], rug: 0.6 });
  for (let i = 0; i < NB_ET; i++) for (const s of [-1, 1]) { const k = i * 2 + (s > 0 ? 1 : 0); etal(L, repere([s * 3.55, 0, zEtal(i)], -s * PI / 2), 3.6, s < 0 && i === 0 ? ST_C[0] : ST_C[(k + 1 + (i >> 1)) % 4], s < 0 && i === 0 ? ["pomme", "poire", "pomme"] : ST_F[k % 6], s < 0 && i === 0 ? ["", "", ""] : i < 5 ? ST_P[k % 4] : ["", "", ""], { g: k }); }
  for (const s of [-1, 1]) { mur(L, s < 0 ? [-5.2, 6] : [5.2, -34], s < 0 ? [-5.2, -34] : [5.2, 6], 7.0, { c: s < 0 ? "#FFC05A" : "#FF9A72", soubassement: { h: 1.0, c: s < 0 ? "#C8683A" : "#A84A4A", k: "brique" } }); for (let i = 0; i < 9; i++) { bn(L, [s * 5.02, 5.3, 2 - i * 4], [0.08, 1.9, 2.2], "#CFEFFF", "lum", undefined, null, 0.98); for (const q of [-1, 0, 1]) bn(L, [s * 4.98, 5.3, 2 - i * 4 + q * 1.1], [0.1, 2.0, 0.09], "#2E8A6A", "metal"); bn(L, [s * 4.98, 5.3, 2 - i * 4], [0.1, 0.09, 2.3], "#2E8A6A", "metal"); } }
  // charpente verte, verrière, guirlandes de lampes
  for (let i = 0; i < 6; i++) { const z = 1.5 - i * 7; for (const s of [-1, 1]) { cn(L, [s * 4.75, 3.6, z], [0.24, 7.2, 0.24], "#1E7A5A", "metal"); for (let k = 0; k < 5; k++) { const a = (k * PI) / 10, b = ((k + 1) * PI) / 10; tube(L, [s * 4.75 * Math.cos(a), 7.0 + 2.6 * Math.sin(a), z], [s * 4.75 * Math.cos(b), 7.0 + 2.6 * Math.sin(b), z], 0.22, "#1E7A5A", "metal"); } } tube(L, [-4.75, 7.0, z], [4.75, 7.0, z], 0.12, "#2E9A72", "metal"); }
  for (let k = 0; k <= 8; k++) { const a = (k * PI) / 8; tube(L, [4.75 * Math.cos(a), 7.05 + 2.6 * Math.sin(a), 5], [4.75 * Math.cos(a), 7.05 + 2.6 * Math.sin(a), -34], 0.1, "#2E9A72", "metal"); }
  for (let i = 0; i < 9; i++) { const z = 0.4 - i * 4, x = i % 2 ? 1.5 : -1.5; tube(L, [x, 7.0, z], [x, 5.75, z], 0.03, "#2A3A36", "metal"); cn(L, [x, 5.68, z], [0.7, 0.18, 0.7], "#E0304A", "metal"); cn(L, [x, 5.8, z], [0.34, 0.16, 0.34], "#E0304A", "metal"); so(L, [x, 5.55, z], [0.34, 0.3, 0.34], "#FFF2C8", "lum", undefined, null, 1.15); }
  for (const z of [-6.2, -17]) for (let i = 0; i < 15; i++) bn(L, [-4.4 + i * 0.63, 6.45 - 0.35 * Math.sin((PI * i) / 14), z], [0.34, 0.34, 0.02], ["#FFD42A", "#E0304A", "#2E7AE8", "#FFFFFF"][i % 4], "tissu", [0, 0, PI / 4]);
  enseigne(L, tr(null, [0, 5.35, -8.3]), "MARCHÉ COUVERT", [4.6, 0.95], "#1E7A5A"); for (const x of [-1.9, 1.9]) tube(L, [x, 5.8, -8.35], [x, 7.0, -8.35], 0.05, "#2A3A36", "metal");
  enseigne(L, tr(null, [0, 4.75, -14.2]), "TOUT SE NÉGOCIE", [4.3, 0.9], "#C8283A"); for (const x of [-1.8, 1.8]) tube(L, [x, 5.2, -14.25], [x, 7.0, -14.25], 0.05, "#2A3A36", "metal");
  enseigne(L, tr(null, [-3.45, 4.35, 0.12]), "CHEZ BRUNO", [2.0, 0.56], "#2EA85A");
  // la caisse de la pyramide (les pommes sont ailleurs : elles bougent)
  bx(L, [PYR[0], H_CAISSE / 2, PYR[2]], [1.62, H_CAISSE, 1.42], "#B87236", "bois", undefined, null, undefined, "~caisse"); for (let i = 0; i < 4; i++) bn(L, [PYR[0] - 0.6 + i * 0.4, H_CAISSE / 2, PYR[2] + 0.73], [0.36, H_CAISSE - 0.06, 0.05], i % 2 ? "#E0B070" : "#D8A05A", "bois"); bn(L, [PYR[0], H_CAISSE, PYR[2]], [1.72, 0.06, 1.52], "#E8C080", "bois");
  // l'entrée au fond : une arche pleine de lumière
  for (const s of [-1, 1]) bn(L, [s * 4.0, 3.6, -33.6], [2.6, 7.2, 0.5], "#FFC05A", "pierre"); bn(L, [0, 6.6, -33.6], [5.6, 1.3, 0.5], "#FFC05A", "pierre"); for (let i = 0; i < 5; i++) { cageot(L, repere([(i % 2 ? 2.35 : -2.35), 0, -4.0 - i * 4], 0.2 * (i % 3)), [0.8, 0.46, 0.6]); for (let k = 0; k < 6; k++) so(L, [(i % 2 ? 2.35 : -2.35) - 0.22 + 0.22 * (k % 3), 0.36 + 0.03 * (k % 2), -4.1 - i * 4 + 0.22 * (k > 2 ? 1 : 0)], [0.24, 0.23, 0.24], ["#FF8A1E", "#7AC84A", "#FFE21E"][i % 3], "peau"); }
  return L;
}

/** Pièce : sol, trois murs, plafond ; ouverte vers la caméra (+z). */
function piece(L: ListeO, x: number, z0: number, z1: number, h: number, c: string, solC: string, solK: Parameters<typeof sol>[6], soub?: { h: number; c: string; k: "bois" }): void {
  sol(L, 0, (z0 + z1) / 2, 2 * x + 0.4, z1 - z0 + 0.4, solC, solK); mur(L, [-x, z0], [x, z0], h, { c, soubassement: soub }); mur(L, [x, z0], [x, z1], h, { c, soubassement: soub }); mur(L, [-x, z1], [-x, z0], h, { c, soubassement: soub }); bx(L, [0, h + 0.07, (z0 + z1) / 2], [2 * x + 0.4, 0.14, z1 - z0 + 0.4], "#FBF4E6", "sans", undefined, null, undefined, false);
}
// ------------------------------------------------------------------ La classe : le tableau derrière la prof et l'élève
export const TAB: { p: V3; s: [number, number] } = { p: [0, 3.55, -2.62], s: [4.0, 2.19] }, S_CL = 0.6;
export const PUPITRES: Array<[number, number, number]> = [[-2.75, -0.75, 0.75], [2.75, -0.75, -0.75]];
function classe(): ListeO {
  const L = liste(); bx(L, [0, 0.2, -1.95], [4.6, 0.4, 1.5], "#C8854A", "bois", undefined, null, undefined, "estrade"); bn(L, [0, 0.41, -1.19], [4.6, 0.05, 0.06], "#FFD84A", "bois"); piece(L, 4.1, -2.9, 7.6, 5.6, "#8AD6EA", "#D89A5A", "parquet", { h: 1.2, c: "#2E7AB8", k: "bois" });
  const [w, h] = TAB.s, q = TAB.p; bn(L, [q[0], q[1], q[2] - 0.05], [w + 0.28, h + 0.28, 0.1], "#C8803E", "bois"); bn(L, [q[0], q[1] - h / 2 - 0.16, q[2] + 0.1], [w + 0.2, 0.08, 0.26], "#C8803E", "bois"); for (let i = 0; i < 5; i++) bn(L, [-1.2 + i * 0.5, q[1] - h / 2 - 0.1, q[2] + 0.12], [0.2, 0.05, 0.05], ["#FFFFFF", "#FFE07A", "#FF9AB0"][i % 3], "mat"); bn(L, [1.5, q[1] - h / 2 - 0.06, q[2] + 0.12], [0.34, 0.12, 0.16], "#6A7AC8", "tissu");
  enseigne(L, tr(null, [0, 5.12, -2.66]), "SILENCE, ON NÉGOCIE", [3.4, 0.5], "#C8283A");
  PUPITRES.forEach(([x, z, r], i) => { const M = repere([x, 0, z], r); table(L, M, [1.4, 1.1, 0.7], i ? "#FFC86A" : "#FFB04A"); chaise(L, tr(M, [0, 0, -0.9]), S_CL, "#E8485A", "lisse"); bn(L, [-0.3, 1.13, 0.02], [0.46, 0.05, 0.34], ["#12908A", "#7A3ABE"][i], "papier", [0, 0.1, 0], M); bn(L, [0.28, 1.12, 0.05], [0.32, 0.03, 0.26], "#FFFFFF", "papier", [0, -0.1, 0], M); });
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { bn(L, [s * 3.92, 3.2, -0.6 + i * 3.4], [0.04, 2.1, 2.2], "#CFEFFF", "lum", undefined, null, 1.0); for (const k of [-1, 0, 1]) bn(L, [s * 3.88, 3.2, -0.6 + i * 3.4 + k * 1.1], [0.1, 2.2, 0.1], "#FFFFFF", "bois"); for (const k of [-1, 1]) bn(L, [s * 3.88, 3.2 + k * 1.08, -0.6 + i * 3.4], [0.1, 0.1, 2.3], "#FFFFFF", "bois"); }
  affiche(L, [-3.0, 3.6, -2.72], 0, [1.05, 1.32], texAffiche(0)); affiche(L, [3.0, 3.6, -2.72], 0, [1.05, 1.32], texAffiche(1)); for (const s of [-1, 1]) { bn(L, [s * 3.1, 1.95, -2.55], [1.3, 0.07, 0.36], "#C8803E", "bois"); for (let i = 0; i < 5; i++) bn(L, [s * 3.1 - 0.44 + i * 0.2, 2.24, -2.55], [0.13, 0.5 - 0.06 * (i % 3), 0.28], ["#E0304A", "#FFC81E", "#2E7AE8", "#12B098", "#FF7A2E"][i], "papier"); }
  for (const x of [-1.9, 1.9]) { bn(L, [x, 5.45, -0.6], [1.9, 0.12, 0.4], "#FFFFFF", "tole"); bn(L, [x, 5.37, -0.6], [1.7, 0.04, 0.26], "#FFFBEA", "lum", undefined, null, 1.15); } return L;
}
// ------------------------------------------------------------------ La rue de Yanis (elle file vers −z)
const MC = ["#FF9A6A", "#FFD27A", "#7AC8C0", "#F28A7A", "#C8A8E8", "#F6B8A0"], VO = ["#12908A", "#C8485A", "#3E7AB8"];
function trottoir(): ListeO {
  const L = liste(); sol(L, 0, -14, 60, 70, "#E8D4B2", "pave"); for (let k = 0; k < 8; k++) { bn(L, [0.5, -0.018, -8.5 - 5 * k], [4.6, 0.06, 5], "#8A92A0", "beton"); for (const s of [-1, 1]) bn(L, [0.5 + s * 2.4, 0.03, -8.5 - 5 * k], [0.2, 0.06, 5], "#C8BCA6", "beton"); } for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) bn(L, [-6.4 + i * 1.6, -0.02, -4.2 + j * 1.6], [1.56, 0.052, 1.56], "#F2C08E", "pave");
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const k = i * 2 + (s > 0 ? 1 : 0); maison(L, repere([s * 6.2, 0, -5.4 - i * 6.8], -s * PI / 2), { l: 6.4, h: 5.2 + 1.6 * alea(k * 3 + 1), p: 6, c: MC[(k + 2) % 6], toit: k % 2 ? "#B8583E" : "#8A4A5A", volets: VO[k % 3], porte: ["#C8283A", "#2E6A8A", "#8A5A2A"][k % 3], k: k % 3 === 1 ? "brique" : "platre" }); }
  bn(L, [0.5, 3.4, -48], [16, 6.8, 5], "#FFE2A8", "platre"); bn(L, [0.5, 9.5, -47], [3.4, 9, 3.4], "#FFD27A", "platre"); for (let k = 0; k < 5; k++) bn(L, [0.5, 14.3 + k * 0.7, -47], [3.8 - k * 0.76, 0.72, 3.8 - k * 0.76], "#C8583A", "beton"); so(L, [0.5, 11.6, -45.2], [2.0, 2.0, 0.2], "#FFF8E6", "lisse"); bn(L, [0.5, 11.95, -45.05], [0.14, 0.8, 0.1], "#3A2A1E", "metal"); bn(L, [0.8, 11.6, -45.05], [0.6, 0.14, 0.1], "#3A2A1E", "metal");
  for (const [x, z, r] of [[-3.6, -6.4, PI / 2], [3.9, -12.5, -PI / 2], [-3.6, -20, PI / 2]]) lampadaire(L, [x, 0, z], r, 0, 5.2); for (const [x, z, g] of [[3.75, -4.4, 2], [-3.8, -13.2, 5], [4.0, -19, 7]]) { arbre(L, [x, 0, z], 4.8, 0, { nu: true, g }); cn(L, [x, 0.12, z], [1.1, 0.24, 1.1], "#C8583A", "beton"); }
  // la niche du basset : une vraie banque
  { const M = repere([-2.35, 0, -1.75], 0.42); bx(L, [0, 0.72, 0], [1.7, 1.44, 1.5], "#2E7AE8", "bois", undefined, M, undefined, "niche"); for (let i = 0; i < 6; i++) bn(L, [-0.7 + i * 0.28, 0.72, 0.76], [0.25, 1.4, 0.04], i % 2 ? "#3E8AF4" : "#2A70DA", "bois", undefined, M); bn(L, [0, 0.52, 0.79], [0.8, 1.0, 0.03], "#1A1E3A", "mat", undefined, M); cn(L, [0, 1.0, 0.785], [0.8, 0.04, 0.8], "#1A1E3A", "mat", [PI / 2, 0, 0], M); for (const s of [-1, 1]) bn(L, [s * 0.5, 1.72, 0.02], [1.3, 0.12, 1.8], "#E0304A", "beton", [0, 0, -s * 0.62], M); enseigne(L, tr(M, [0, 2.32, 0.82]), "BANQUE DU CHIEN", [1.7, 0.4], "#C8901E"); }
  banc(L, repere([3.55, 0, -1.9], -0.9), 2.0, "#C8854A"); plante(L, [-4.1, 0, -4.0], 1.7, 0, "#12908A", 4); enseigne(L, tr(null, [3.0, 3.55, -2.6], [0, -0.35, 0]), "CHEZ MOI", [1.7, 0.6], "#E0304A"); for (const s of [-1, 1]) tube(L, [3.0 + s * 0.62, 0, -2.68 + s * 0.22], [3.0 + s * 0.62, 3.5, -2.68 + s * 0.22], 0.09, "#6A3420", "bois");
  for (const z of [-8, -15.5]) { tube(L, [-5.6, 5.7, z], [5.8, 5.7, z], 0.03, "#FFF4E0", "mat"); for (let i = 0; i < 16; i++) bn(L, [-5.2 + i * 0.7, 5.5, z], [0.3, 0.3, 0.02], ["#FFC81E", "#E8283A", "#12908A", "#FFFFFF"][i % 4], "tissu", [0, 0, PI / 4]); } return L;
}
// ------------------------------------------------------------------ La grande place, où Mamie revient
function place(): ListeO {
  const L = liste(); sol(L, 0, -22, 90, 90, "#EBD6B4", "pave"); for (let i = 0; i < 11; i++) for (let j = 0; j < 14; j++) if ((i + j) % 2 === 0) bn(L, [-11 + i * 2.2, -0.02, 4 - j * 2.6], [2.14, 0.052, 2.54], "#F4C896", "pave");
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const k = i * 2 + (s > 0 ? 1 : 0); maison(L, repere([s * (8.6 + 0.5 * i), 0, -6.5 - i * 7.2], -s * PI / 2), { l: 6.8, h: 6.0 + 2.0 * alea(k * 5 + 2), p: 6, c: MC[k % 6], toit: k % 2 ? "#8A4A5A" : "#B8583E", volets: VO[(k + 1) % 3], porte: "#8A5A2A", k: k % 3 === 0 ? "brique" : "platre" }); }
  // la halle, vide : il ne reste que l'arche
  const z = -46; for (const s of [-1, 1]) { bn(L, [s * 7.6, 4.6, z], [3.4, 9.2, 3], "#FFC05A", "pierre"); for (let i = 0; i < 6; i++) bn(L, [s * (5.6 - i * 0.85), 8.0 + i * 0.36, z], [1.1, 1.5, 3], "#FFB03A", "pierre", [0, 0, -s * 0.5 + s * i * 0.08]); } bn(L, [0, 11.2, z], [19, 1.5, 3.4], "#E08A2A", "pierre"); enseigne(L, tr(null, [0, 11.3, z + 1.9]), "MARCHÉ COUVERT", [12, 1.7], "#1E7A5A");
  for (const [x, zz, g] of [[-6.4, -4.2, 3], [6.5, -9.5, 6], [-6.8, -18, 9]]) { arbre(L, [x, 0, zz], 5.4, 0, { nu: true, g }); cn(L, [x, 0.16, zz], [1.5, 0.32, 1.5], "#C8583A", "beton"); } for (const [x, zz, r] of [[5.4, -3.6, -PI / 2], [-5.6, -11.5, PI / 2], [5.6, -19.5, -PI / 2]]) lampadaire(L, [x, 0, zz], r, 0, 5.4); return L;
}
// ------------------------------------------------------------------ Le salon
export const X_CANAPE = -1.62, Z_CANAPE = -1.05;
function salon(): ListeO {
  const L = liste(); piece(L, 4.3, -2.9, 7.6, 5.4, "#FFB84A", "#B8703E", "parquet", { h: 1.1, c: "#12908A", k: "bois" }); pq(L, [0, 3.25, -2.735], [8.5, 4.2], texPapier("#FFCB6E", "#FFB843", 24, "#E8604A"), { rug: 0.9 });
  canape(L, repere([X_CANAPE, 0, Z_CANAPE]), 3.7, "#2E7AB8", S_CANAPE, ["#FFD42A", "#FF7A2E"]); bn(L, [0, 0, 1.2], [5.0, 0.06, 3.0], "#E0304A", "laine"); bn(L, [0, 0.012, 1.2], [4.6, 0.06, 2.6], "#FFF0D8", "laine"); bn(L, [0, 0.024, 1.2], [4.2, 0.06, 2.2], "#E0304A", "laine"); for (const x of [-1, 1]) for (let i = 0; i < 16; i++) bn(L, [x * 2.58, 0.02, -0.2 + i * 0.187], [0.18, 0.02, 0.04], "#FFF0D8", "laine");
  cadre(L, [-1.62, 4.2, -2.72], 0, [2.5, 0.8], texEnseigne("ON NE NÉGOCIE PAS", "#FFF6DE", "#C8283A", 0.32), "#C8901E"); cadre(L, [-3.55, 3.4, -2.72], 0, [0.9, 1.12], texAffiche(1), "#7A3ABE"); lampadaireSalon(L, [3.75, 0, -1.7], 1, "#FFE2A0"); plante(L, [-3.85, 0, -1.4], 2.2, 0, "#12908A", 3);
  { cn(L, [GUER[0], GUER[1] - 0.04, GUER[2]], [0.62, 0.08, 0.62], "#F2C84A", "bois"); cn(L, [GUER[0], 0.48, GUER[2]], [0.1, 0.9, 0.1], "#C8901E", "bois"); cn(L, [GUER[0], 0.05, GUER[2]], [0.46, 0.06, 0.46], "#C8901E", "bois"); const M = repere([2.9, 0, -2.45]); bx(L, [0, 0.62, 0], [1.5, 1.24, 0.5], "#C8803E", "bois", undefined, M, undefined, "buffet"); for (const s of [-1, 1]) { bn(L, [s * 0.36, 0.64, 0.26], [0.66, 0.96, 0.04], "#D8944E", "bois", undefined, M); so(L, [s * 0.09, 0.66, 0.3], [0.08, 0.08, 0.06], "#FFD84A", "metal", undefined, M); } } fenetre(L, [3.62, 3.55, -2.7], 0, 1.1, 1.7, { c: "#FFFFFF", dehors: "#CFEFFF", lum: 1.0, rideau: "#FF7A2E" }); return L;
}

const cache = new Map<string, ListeO>();
export function decor(ou: string): ListeO { let L = cache.get(ou); if (!L) { const F: Record<Lieu, () => ListeO> = { marche, classe, trottoir, place, salon }; cache.set(ou, (L = F[ou as Lieu]())); } return L; }
export function nuages(L: ListeO, T: number): void { for (let i = 0; i < 7; i++) { const x = -34 + i * 11 + 1.8 * Math.sin(T * 0.25 + i), y = 21 + 9 * alea(i * 3), g = 1.1 + 0.7 * alea(i * 5); for (let k = 0; k < 6; k++) so(L, [x + (k - 2.5) * 1.9 * g, y + 0.9 * g * Math.sin((PI * (k + 0.5)) / 6) + 0.5 * alea(i + k * 3), -74 + 2 * alea(k)], [3.4 * g, (1.7 + 1.1 * Math.sin((PI * (k + 0.5)) / 6)) * g, 2.4], "#FFFFFF", "sans"); } }
export function mobile(d: Donnees, T: number, ou: string): ListeO { const L = liste(); if (ou === "marche" && H.seg(d, T) === "s2p1") for (const x of [-0.68, 0.68]) caisse(L, tr(null, [x, 0, Z_BEB - 0.05]), [0.86, 0.5, 0.78], "caisse"); if (ou === "trottoir" || ou === "place" || ou === "marche") nuages(L, T); void d; return L; }

// ------------------------------------------------------------------ Lumières
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = H.seg(d, T), e = E(d), s = scene(p), I = ECLAIRAGES.interieur, J = ECLAIRAGES.jour;
  /** western : le soleil tombe, tout devient doré */ const w = s === "s8" ? k01(T, e.duel - 0.1, e.duel + 0.2) * (1 - k01(T, e.cadeau - 0.1, e.cadeau + 0.1)) : s === "s10" ? k01(T, e.baisse10, e.baisse10 + 0.4) : p === "s7p2" || p === "s7p3" ? 0.55 : p === "s12p2" ? 0.6 * k01(T, e.baisse12, e.baisse12 + 0.4) : 0;
  if (ou === "marche") return { ...J, ciel: { ...J.ciel, nuages: 0.6 }, envI: 0.46, hemi: [w > 0.5 ? "#FFE2B0" : "#FFF6E8", "#E0B080", mel(1.02, 0.8, w)], soleil: { dir: w > 0.5 ? [0.85, 0.5, 0.6] : [0.45, 0.95, 0.72], c: w > 0.5 ? "#FFC46A" : "#FFEFD0", i: mel(1.75, 2.0, w), ombre: 0.55 }, appoint: ["#FFF4E6", 0.2], lampes: [{ p: [-1.5, 5.2, 0.4], c: "#FFE2AE", i: 9 * (1 - 0.6 * w), dd: 9 }, { p: [1.5, 5.2, -3.6], c: "#FFE2AE", i: 9 * (1 - 0.6 * w), dd: 9 }, { p: [-1.5, 5.2, -7.6], c: "#FFE2AE", i: 9, dd: 9 }] };
  if (ou === "trottoir") return { ...J, ciel: { ...J.ciel, nuages: 0.6 }, hemi: ["#DCEBFF", "#E8C49A", 1.0], soleil: { dir: [0.55, 0.72, 0.7], c: "#FFEBC2", i: 2.1, ombre: 0.55 }, appoint: ["#FFF4E6", 0.18] };
  if (ou === "place") return { ...J, ciel: { ...J.ciel, zen: "#3E86D8", mil: "#9CCAEE", hor: "#FFE9C8", nuages: 0.55 }, hemi: ["#FFF2DE", "#E8BC8E", mel(1.0, 0.88, w)], soleil: { dir: [0.5, 0.62, 0.75], c: w > 0.3 ? "#FFD690" : "#FFE6B8", i: 2.1, ombre: 0.55 }, appoint: ["#FFF0D8", 0.2] };
  const B: Eclairage = { ...I, envI: 0.42, hemi: [w > 0.4 ? "#FFE6BE" : "#FFF4E2", "#E0A884", mel(0.96, 0.8, w)], soleil: { dir: w > 0.4 ? [0.75, 0.6, 0.72] : [0.4, 0.92, 0.72], c: w > 0.4 ? "#FFCB7A" : "#FFEFD2", i: 1.5, ombre: 0.5 }, appoint: ["#FFF4E8", 0.22] };
  if (ou === "classe") return { ...B, hemi: ["#F0F8FF", "#E0B080", 1.0], lampes: [{ p: [-1.9, 4.9, -0.2], c: "#FFFBEA", i: 9, dd: 9 }, { p: [1.9, 4.9, -0.2], c: "#FFFBEA", i: 9, dd: 9 }] };
  return { ...B, lampes: [{ p: [3.1, 2.7, -1.3], c: "#FFC870", i: 7, dd: 8 }, { p: [-1.2, 4.6, 1.4], c: "#FFE2B0", i: 9, dd: 10 }] };
}
export { caisse, fen, nuance }; export type { M4 };
