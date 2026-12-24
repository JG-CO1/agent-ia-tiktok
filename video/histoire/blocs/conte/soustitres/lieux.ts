/** « Sous-titres » — les lieux (salle de bains, seuil, place du collège, salon de tata, classe, boutique, arrêt de bus, chambre) et leurs lumières. */
import { PI, alea, fen, k01, mel, tr, type V3 } from "../fleurs/poses";
import { affiche, arbre, banc, cadre, canape, chaise, etagere, fenetre, lampadaire, lampadaireSalon, lit, maison, mur, nuance, plante, porte, repere, sol, suspension, table } from "../atelier/decors";
import { bx, cy, liste, pq, tube, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../atelier/Scene";
import { texPanneau } from "../atelier/toile";
import { E, H, H_TRONE, PORTE, TRONE, scene, type Donnees, type Lieu } from "./histoire";
import { abribus, bn, enseigne, portant, so, trone } from "./objets";
import { texAffiche, texDamier, texPapier, texPull, texTableau } from "./toile";

const cn = (L: ListeO, p: V3, s: V3, c: string, k: Parameters<typeof cy>[4] = "mat", r?: V3): void => cy(L, p, s, c, k, r, null, undefined, false);
/** Pièce : sol, trois murs, plafond ; ouverte vers la caméra (+z). */
function piece(L: ListeO, x: number, z0: number, z1: number, h: number, c: string, solC: string, solK: Parameters<typeof sol>[6], o: { soub?: Parameters<typeof mur>[4]["soubassement"]; ouv?: Parameters<typeof mur>[4]["ouv"]; plafond?: string } = {}): void {
  sol(L, 0, (z0 + z1) / 2, 2 * x + 0.4, z1 - z0 + 0.4, solC, solK); mur(L, [-x, z0], [x, z0], h, { c, soubassement: o.soub, ouv: o.ouv, cadre: "#FFF4E0" }); mur(L, [x, z0], [x, z1], h, { c, soubassement: o.soub }); mur(L, [-x, z1], [-x, z0], h, { c, soubassement: o.soub });
  bx(L, [0, h + 0.07, (z0 + z1) / 2], [2 * x + 0.4, 0.14, z1 - z0 + 0.4], o.plafond ?? "#FBF4E6", "sans", undefined, null, undefined, false);
}

// ------------------------------------------------------------------ La salle de bains de Sacha
function sdb(): ListeO {
  const L = liste(); piece(L, 2.7, -2.0, 7.4, 4.7, "#FFC23A", "#F4F0E6", "carrelage");
  pq(L, [0, 1.62, -1.86], [5.36, 3.2], texDamier("#17A6A0", "#F7FBF4", 10, 6), { rug: 0.35 }); for (const s of [-1, 1]) pq(L, [s * 2.56, 1.62, 2.7], [9.1, 3.2], texDamier("#17A6A0", "#F7FBF4", 16, 6), { r: [0, -s * PI / 2, 0], rug: 0.35 }); bn(L, [0, 3.26, -1.85], [5.4, 0.12, 0.08], "#FF6A4A", "lisse");
  pq(L, [0, 0.006, 2.7], [5.36, 9.2], texDamier("#FF7A5A", "#FFF4E0", 8, 13), { r: [-PI / 2, 0, 0], rug: 0.4 });
  // carreaux en relief, un sur deux : murs turquoise, sol corail
  for (let j = 0; j < 6; j++) { for (let i = 0; i < 10; i++) if ((i + j) % 2 === 0) bn(L, [-2.412 + i * 0.536, 0.287 + j * 0.533, -1.85], [0.51, 0.505, 0.05], "#0E8F8A", "lisse"); for (const s of [-1, 1]) for (let i = 0; i < 16; i++) if ((i + j) % 2 === 0) bn(L, [s * 2.55, 0.287 + j * 0.533, -1.565 + i * 0.569], [0.05, 0.505, 0.54], "#0E8F8A", "lisse"); }
  for (let j = 0; j < 13; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2 === 0) bn(L, [-2.345 + i * 0.67, -0.018, -1.546 + j * 0.708], [0.645, 0.054, 0.68], "#F0603E", "lisse");
  // baignoire, rideau à rayures, mousse
  bx(L, [-1.72, 0.42, -1.18], [1.8, 0.72, 1.3], "#FFFFFF", "lisse", undefined, null, undefined, "baignoire"); bn(L, [-1.72, 0.8, -1.18], [1.9, 0.09, 1.4], "#F4F8FA", "lisse"); for (let i = 0; i < 22; i++) so(L, [-2.4 + 1.4 * alea(i), 0.88 + 0.12 * alea(i * 3), -1.6 + 0.85 * alea(i * 5)], [0.3, 0.26, 0.3], "#FFFFFF", "lisse"); so(L, [-1.35, 1.03, -0.86], [0.26, 0.2, 0.3], "#FFD42A", "lisse"); so(L, [-1.35, 1.17, -0.78], [0.17, 0.17, 0.17], "#FFD42A", "lisse"); bn(L, [-1.35, 1.16, -0.68], [0.08, 0.04, 0.07], "#FF7A1E", "lisse");
  tube(L, [-2.6, 3.55, -0.52], [-0.72, 3.55, -0.52], 0.06, "#D8DEE8", "metal"); for (let i = 0; i < 6; i++) bn(L, [-2.5 + i * 0.13, 2.05, -0.52 + 0.05 * (i % 2)], [0.15, 2.9, 0.06], i % 2 ? "#FF6A8A" : "#FFF4E0", "tissu");
  // fenêtre, radiateur à serviettes, tabouret, étagère à flacons
  fenetre(L, [1.55, 2.95, -1.82], 0, 1.1, 1.2, { c: "#FFF4E0", dehors: "#BFE6FF", lum: 1.05 });
  for (let i = 0; i < 6; i++) bn(L, [1.62, 0.55 + i * 0.24, -1.72], [1.0, 0.07, 0.07], "#FFFFFF", "metal"); bn(L, [1.5, 1.2, -1.62], [0.62, 0.95, 0.09], "#7A3ABE", "tissu"); bn(L, [1.5, 0.95, -1.56], [0.64, 0.09, 0.03], "#FFD42A", "tissu");
  cn(L, [2.0, 0.6, 0.1], [0.62, 0.1, 0.62], "#C8854A", "bois"); for (let i = 0; i < 3; i++) cn(L, [2.0 + 0.2 * Math.sin(i * 2.1), 0.28, 0.1 + 0.2 * Math.cos(i * 2.1)], [0.07, 0.56, 0.07], "#A8663A", "bois"); for (let i = 0; i < 3; i++) bn(L, [2.0, 0.71 + i * 0.13, 0.1], [0.46, 0.12, 0.4], ["#FF6A4A", "#FFFFFF", "#FFC23A"][i], "tissu");
  affiche(L, [-1.22, 3.12, -1.82], 0, [1.15, 0.55], texPanneau({ lignes: ["SOURIS !"], fond: "#FFF27A", encre: "#C8283A", bord: "#C8283A", ratio: 0.48, neuf: true }), -0.04);
  for (let i = 0; i < 5; i++) cn(L, [-2.2 + i * 0.24, 2.42 - 0.02 * (i % 2), -1.7], [0.14, 0.4 - 0.05 * (i % 3), 0.14], ["#FF6A8A", "#2E7AE8", "#FFC81E", "#12B098", "#FFFFFF"][i], "lisse"); bn(L, [-1.72, 2.18, -1.72], [1.3, 0.06, 0.28], "#FFF4E0", "bois");
  suspensionPlafond(L, [0, 4.55, 1.2]); return L;
}
const suspensionPlafond = (L: ListeO, p: V3): void => { cn(L, p, [1.0, 0.14, 1.0], "#FFFFFF", "lisse"); so(L, [p[0], p[1] - 0.1, p[2]], [0.86, 0.3, 0.86], "#FFF4D0", "lum", undefined, null, 1.15); };

// ------------------------------------------------------------------ Le seuil : la façade de Sacha
function seuil(): ListeO {
  const L = liste(); sol(L, 0, 2.5, 22, 7, "#E0CDB0", "carrelage"); for (let i = 0; i < 14; i++) bn(L, [-7 + i, 0.004, 1.4], [0.03, 0.006, 4.8], "#C8B290", "sans");
  mur(L, [-6, -1.0], [6, -1.0], 6.2, { c: "#FF8A5A", ouv: [{ d: 5.2, l: 1.6, h: 3.3 }], cadre: "#FFF4E0", soubassement: { h: 0.8, c: "#C8583A", k: "pierre" } });
  for (const x of [-2.7, 2.7]) { bn(L, [x, 2.3, -0.82], [1.3, 1.6, 0.08], "#BFE6FF", "lisse"); for (const [dx, dy, a, b] of [[0, 0, 0.07, 1.6], [0, 0.1, 1.3, 0.07], [-0.66, 0, 0.1, 1.7], [0.66, 0, 0.1, 1.7], [0, 0.82, 1.42, 0.1], [0, -0.82, 1.5, 0.12]]) bn(L, [x + dx, 2.3 + dy, -0.76], [a, b, 0.1], "#FFF4E0", "bois"); for (const q of [-1, 1]) { bn(L, [x + q * 1.06, 2.3, -0.78], [0.66, 1.66, 0.08], "#12908A", "bois"); for (let k = 0; k < 6; k++) bn(L, [x + q * 1.06, 1.7 + k * 0.24, -0.73], [0.52, 0.05, 0.03], "#0C6A66", "bois"); } bn(L, [x, 1.28, -0.6], [1.5, 0.3, 0.36], "#8A4A2A", "bois"); for (let i = 0; i < 9; i++) so(L, [x - 0.62 + i * 0.155, 1.52 + 0.05 * (i % 2), -0.56], [0.2, 0.2, 0.2], ["#E8283A", "#FFD42A", "#FF7AA8"][i % 3], "laine"); }
  sol(L, 0, -3.2, 3.2, 4.2, "#C8854A", "parquet"); mur(L, [-1.5, -5.2], [1.5, -5.2], 4.2, { c: "#FFD98A" }); mur(L, [1.5, -5.2], [1.5, -1.2], 4.2, { c: "#FFD98A" }); mur(L, [-1.5, -1.2], [-1.5, -5.2], 4.2, { c: "#FFD98A" }); bx(L, [0, 4.25, -3.2], [3.2, 0.12, 4.2], "#FFF4E0", "sans", undefined, null, undefined, false); cadre(L, [0.1, 2.6, -5.04], 0, [1.0, 1.0], texAffiche(1), "#7A3ABE"); so(L, [0, 3.9, -3.4], [0.5, 0.5, 0.5], "#FFF0C0", "lum", undefined, null, 1.2);
  plante(L, [-1.45, 0, -0.45], 1.6, 0, "#12908A", 2); plante(L, [1.45, 0, -0.45], 1.5, 0, "#FFC81E", 5); bn(L, [0, 0.03, -0.35], [1.5, 0.06, 0.8], "#7A3ABE", "laine"); bn(L, [0, 0.062, -0.35], [1.3, 0.01, 0.6], "#FFC81E", "laine");
  enseigne(L, tr(null, [0, 4.2, -0.72]), "BIENVENUE", [2.3, 0.56], "#12908A", "#FFF4E0", ["ESSUYEZ VOS PIEDS"], 0.165); return L;
}

// ------------------------------------------------------------------ La place du collège, la rue qui file vers −z
const C = ["#FF9A6A", "#FFD27A", "#7AC8C0", "#F28A7A", "#C8A8E8", "#F6B8A0"], VO = ["#12908A", "#C8485A", "#3E7AB8"];
function rue(bus: boolean): ListeO {
  const L = liste(); sol(L, 0, -12, 60, 64, "#E6D3B4", "pave"); bn(L, [0, 0.004, -20], [6.2, 0.008, 32], "#8A8E9A", "beton"); for (let i = 0; i < 8; i++) bn(L, [0, 0.012, -6 - i * 3.4], [0.16, 0.012, 1.6], "#FFF8E8", "sans"); for (const s of [-1, 1]) bn(L, [s * 3.2, 0.03, -20], [0.2, 0.06, 32], "#C8BCA6", "beton");
  if (!bus) { for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2 === 0) bn(L, [-6.4 + i * 1.6, -0.02, -3.4 + j * 1.6], [1.56, 0.052, 1.56], "#F0B890", "pave"); }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const k = i * 2 + (s > 0 ? 1 : 0); if (s < 0 && i === 0 && !bus) continue; maison(L, repere([s * 6.4, 0, -8.2 - i * 6.8], -s * PI / 2), { l: 6.6, h: 5.0 + 1.6 * alea(k * 3 + 1), p: 6, c: C[k % 6], toit: k % 2 ? "#B8583E" : "#8A4A5A", volets: VO[k % 3], porte: ["#C8283A", "#2E6A8A", "#8A5A2A"][k % 3], k: k % 3 === 1 ? "brique" : "platre" }); }
  // le collège au bout
  { const M = repere([0, 0, -35.5]); bx(L, [0, 3.6, -3], [13, 7.2, 6], "#FFE2A8", "platre", undefined, M, undefined, "maison"); bn(L, [0, 7.4, -3], [13.6, 0.4, 6.6], "#C8583A", "pierre", undefined, M); for (let e = 0; e < 2; e++) for (let i = 0; i < 6; i++) bn(L, [-5.2 + i * 2.08, 2.2 + e * 2.7, 0.03], [1.3, 1.5, 0.08], "#6AB4D8", "lisse", undefined, M); bn(L, [0, 1.6, 0.08], [2.4, 3.2, 0.12], "#C8283A", "bois", undefined, M); enseigne(L, tr(M, [0, 6.35, 0.3]), "COLLÈGE", [6.4, 1.3], "#2E5AA8", "#FFFFFF", null, 0.2); }
  if (!bus) { // boulangerie, à gauche
    const M = repere([-6.4, 0, -8.2], PI / 2); bx(L, [0, 3.0, -3], [6.6, 6.0, 6], "#FF6A9A", "platre", undefined, M, undefined, "maison"); bn(L, [0, 0.4, 0.04], [6.62, 0.8, 0.12], "#8A1E4A", "carrelage", undefined, M); bn(L, [-0.8, 1.95, 0.05], [4.4, 2.2, 0.08], "#FFE0A0", "lum", undefined, M, 0.95); for (let k = 0; k < 9; k++) bn(L, [-2.7 + k * 0.46, 1.4 + 0.08 * (k % 2), 0.2], [0.17, 1.1, 0.16], "#D8924A", "papier", [0, 0, 0.12 * (k % 3) - 0.1], M); bn(L, [2.3, 1.65, 0.06], [1.4, 3.2, 0.1], "#8A1E4A", "bois", undefined, M);
    for (let i = 0; i < 12; i++) bn(L, [-3.0 + i * 0.545, 3.42, 0.7], [0.545, 0.06, 1.3], i % 2 ? "#FFF4E0" : "#E8283A", "tissu", [0.42, 0, 0], M); }
  for (const [x, z, r] of [[-3.7, -7.6, PI / 2], [3.7, -11.5, -PI / 2], [-3.7, -17, PI / 2], [3.7, -23, -PI / 2]]) lampadaire(L, [x, 0, z], r, 0, 5.2);
  for (const [x, z, g] of bus ? [[-4.4, -5.0, 2], [4.6, -7.0, 5]] : [[4.6, -5.4, 2], [-4.7, -12.8, 5], [4.7, -15.4, 7]]) { arbre(L, [x, 0, z], 5.0, 0, { nu: true, g }); cn(L, [x, 0.12, z], [1.1, 0.24, 1.1], "#C8583A", "beton"); }
  if (!bus) { banc(L, repere([4.3, 0, -2.6], -0.9), 2.2, "#C8854A"); plante(L, [-4.4, 0, -4.1], 1.7, 0, "#12908A", 4); plante(L, [-4.6, 0, -1.6], 1.5, 0, "#FFC81E", 1); enseigne(L, tr(null, [-4.05, 3.95, -5.6], [0, 0.62, 0]), "PAIN FRAIS", [2.7, 0.66], "#8A1E4A", "#FFE9C0", ["D'HIER"], 0.3); for (const s of [-1, 1]) tube(L, [-4.05 + s * 0.98, 0, -5.68 - s * 0.7], [-4.05 + s * 0.98, 4.2, -5.68 - s * 0.7], 0.09, "#8A1E4A", "metal"); }
  if (bus) { abribus(L, repere([1.35, 0, -2.3])); for (let i = 0; i < 4; i++) bn(L, [-4.0 + i * 0.02, 0.45, -0.6 - i * 0.7], [0.12, 0.9, 0.12], "#2E5A78", "metal"); }
  for (const z of [-6.8, -14]) { tube(L, [-6.2, 5.5, z], [6.2, 5.5, z], 0.03, "#FFF4E0", "mat"); for (let i = 0; i < 17; i++) bn(L, [-5.8 + i * 0.72, 5.3, z], [0.3, 0.3, 0.02], ["#FFC81E", "#E8283A", "#12908A", "#FFFFFF"][i % 4], "tissu", [0, 0, PI / 4]); }
  return L;
}
/** place du panneau de bus */
export const PANNEAU_BUS: V3 = [-0.26, 0, -1.25];

// ------------------------------------------------------------------ Le salon de tata
function salon(): ListeO {
  const L = liste(); piece(L, 3.5, -2.9, 7.4, 4.8, "#FFB84A", "#B8703E", "parquet", { soub: { h: 1.1, c: "#7A3ABE", k: "bois" } }); pq(L, [0, 2.95, -2.735], [6.9, 3.6], texPapier("#FFC86A", "#FFB03A", 20, "#E8508A"), { rug: 0.9 });
  canape(L, repere([0, 0, -1.95]), 3.6, "#E8508A", undefined, ["#FFD42A", "#12908A"]);
  // LE tapis : même motif que le pull
  bn(L, [0, 0.015, 1.25], [4.1, 0.03, 2.9], "#F6EAD0", "laine"); pq(L, [0, 0.034, 1.25], [4.0, 2.8], texPull(true), { r: [-PI / 2, 0, 0], rug: 0.95 }); for (const x of [-1, 1]) for (let i = 0; i < 18; i++) bn(L, [x * 2.13, 0.02, -0.08 + i * 0.156], [0.18, 0.02, 0.035], "#F6EAD0", "laine");
  lampadaireSalon(L, [-2.85, 0, -2.0], 1, "#FFE2A0"); plante(L, [2.85, 0, -2.0], 2.3, 0, "#12908A", 3); for (let i = 0; i < 5; i++) { bn(L, [2.95, 2.05 + 0.02 * i, 0.2 + i * 0.52], [0.5, 0.05, 0.5], "#8A4A2A", "bois"); cn(L, [2.95, 2.3, 0.2 + i * 0.52], [0.26, 0.4, 0.26], ["#E8283A", "#2EC8A0", "#F2C84A", "#2E7AE8", "#E8508A"][i], "lisse"); so(L, [2.95, 2.6, 0.2 + i * 0.52], [0.24, 0.24, 0.24], "#FFF4E0", "lisse"); }
  cadre(L, [0, 3.35, -2.72], 0, [2.5, 1.12], texPanneau({ lignes: ["LA FRANCHISE", "AVANT TOUT"], fond: "#FFF6DE", encre: "#7A1E5A", bord: "#E8508A", ratio: 0.448, neuf: true }), "#C8963A"); cadre(L, [-2.35, 3.1, -2.72], 0, [0.8, 1.0], texAffiche(2), "#7A3ABE"); cadre(L, [2.3, 3.2, -2.72], 0, [0.8, 1.0], texAffiche(1), "#12908A"); return L;
}
// ------------------------------------------------------------------ La classe (on est à la place du tableau : les élèves nous font face)
export const TABLES: Array<[number, number]> = [[-2.5, -2.4], [2.5, -2.4], [0.0, -3.1], [1.9, -4.9]];
export const S_CL = 0.62, ELEVES: V3[] = TABLES.map(([x, z]) => [x, 0, z - 0.86]);
function classe(): ListeO {
  const L = liste(); piece(L, 4.2, -6.2, 7.4, 4.8, "#8AD0E8", "#D89A5A", "parquet", { soub: { h: 1.2, c: "#2E7AB8", k: "bois" } });
  bn(L, [0, 3.2, -6.0], [4.3, 2.8, 0.1], "#C8854A", "bois"); pq(L, [0, 3.2, -5.94], [4.05, 2.53], texTableau(), { rug: 0.9 }); bn(L, [0, 1.76, -5.86], [4.3, 0.08, 0.24], "#C8854A", "bois"); for (let i = 0; i < 4; i++) bn(L, [-0.8 + i * 0.5, 1.83, -5.84], [0.2, 0.05, 0.05], ["#FFFFFF", "#FFE07A", "#FF9AB0", "#FFFFFF"][i], "mat");
  TABLES.forEach(([x, z], i) => { table(L, repere([x, 0, z]), [1.5, 1.12, 0.72], i % 2 ? "#FFC86A" : "#FFB04A"); chaise(L, repere([x, 0, z - 0.92]), S_CL, "#E8485A", "lisse"); bn(L, [x - 0.3, 1.15, z + 0.02], [0.5, 0.05, 0.36], ["#12908A", "#E8283A", "#7A3ABE", "#FF7A2E"][i], "papier", [0, 0.1, 0]); bn(L, [x + 0.3, 1.14, z + 0.08], [0.34, 0.03, 0.26], "#FFFFFF", "papier", [0, -0.1, 0]); });
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { bn(L, [s * 4.02, 2.8, -3.4 + i * 3.2], [0.04, 1.9, 2.1], "#CFEFFF", "lum", undefined, null, 1.05); for (const q of [-1, 0, 1]) bn(L, [s * 3.98, 2.8, -3.4 + i * 3.2 + q * 1.05], [0.1, 2.0, 0.1], "#FFFFFF", "bois"); for (const q of [-1, 1]) bn(L, [s * 3.98, 2.8 + q * 0.98, -3.4 + i * 3.2], [0.1, 0.1, 2.2], "#FFFFFF", "bois"); }
  affiche(L, [-3.2, 3.2, -6.0], 0, [1.1, 1.45], texAffiche(0)); affiche(L, [3.2, 3.2, -6.0], 0, [1.1, 1.45], texAffiche(2)); for (let i = 0; i < 6; i++) { bn(L, [-3.7 + (i > 2 ? 4.6 : 0) + (i % 3) * 0.55, 1.9, -5.95], [0.08, 0.08, 0.2], "#F2C84A", "metal"); if (i % 2 === 0) bn(L, [-3.7 + (i > 2 ? 4.6 : 0) + (i % 3) * 0.55, 1.45, -5.86], [0.4, 0.8, 0.16], ["#E8283A", "#12908A", "#FFC81E"][(i / 2) % 3], "tissu"); }
  for (const x of [-1.9, 1.9]) { bn(L, [x, 4.62, -1.4], [1.9, 0.12, 0.4], "#FFFFFF", "tole"); bn(L, [x, 4.54, -1.4], [1.7, 0.04, 0.26], "#FFFBEA", "lum", undefined, null, 1.2); } return L;
}
// ------------------------------------------------------------------ La boutique
function boutique(): ListeO {
  const L = liste(); piece(L, 3.5, -2.9, 7.4, 4.8, "#5ECDC2", "#FFF0E0", "carrelage"); pq(L, [0, 0.006, 2.25], [6.9, 10.2], texDamier("#FF9AB8", "#FFF6EC", 9, 13), { r: [-PI / 2, 0, 0], rug: 0.4 });
  // cabine d'essayage au fond, rideau tiré ; deux portants
  bn(L, [0, 1.75, -2.62], [2.0, 3.4, 0.2], "#2A2440", "platre"); tube(L, [-1.05, 3.4, -2.3], [1.05, 3.4, -2.3], 0.07, "#F2C84A", "metal"); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) bn(L, [s * (0.98 - i * 0.12), 1.8, -2.3 + 0.05 * (i % 2)], [0.14, 3.2, 0.07], i % 2 ? "#E8283A" : "#FF5E72", "tissu"); so(L, [0, 2.9, -2.45], [0.24, 0.24, 0.24], "#FFF0C0", "lum", undefined, null, 1.2);
  portant(L, repere([-2.35, 0, -1.85], 0.25), 1.6, 3); portant(L, repere([2.35, 0, -1.85], -0.25), 1.6, 8); for (const s of [-1, 1]) for (let r = 0; r < 3; r++) { bn(L, [s * 3.2, 0.9 + r * 0.95, 1.2], [0.5, 0.07, 3.4], "#FFF4E0", "bois"); for (let i = 0; i < 6; i++) for (let k = 0; k < 2 + (i + r) % 2; k++) bn(L, [s * 3.18, 1.0 + r * 0.95 + k * 0.12, -0.2 + i * 0.56], [0.42, 0.11, 0.46], ["#FF5E92", "#FFC81E", "#2E7AE8", "#FFFFFF", "#7A3ABE", "#F07A2E"][(i * 2 + r + k) % 6], "tissu"); }
  enseigne(L, tr(null, [0, 4.22, -2.2]), "SOLDES !", [3.0, 0.74], "#E8283A", "#FFFFFF", ["PAS VRAIMENT"], 0.2, 0, 1); for (const x of [-2.2, 2.2]) suspension(L, [x, 3.95, -0.4], 4.8, "#FF5E92"); return L;
}
// ------------------------------------------------------------------ La chambre
function chambre(): ListeO {
  const L = liste(); piece(L, 3.3, -2.8, 7.4, 4.7, "#3E6AD0", "#D89A5A", "parquet"); pq(L, [0, 2.4, -2.635], [6.5, 4.5], texPapier("#4A7AE0", "#3E6AD0", 16, "#FFD42A"), { rug: 0.9 });
  lit(L, repere([1.35, 0, -1.55], PI / 2), [1.7, 3.2], "#FFB04A", "#FFF4E0", "#E8485A", 0.72); etagere(L, repere([-2.6, 0, -2.35]), [1.1, 3.2, 0.5], 4, "#FFC86A", 4, 0.9);
  affiche(L, [-0.55, 3.1, -2.62], 0, [1.1, 1.45], texAffiche(0), -0.03); affiche(L, [2.35, 3.2, -2.62], 0, [1.0, 1.3], texAffiche(1), 0.05); fenetre(L, [0.95, 3.15, -2.6], 0, 1.3, 1.5, { c: "#FFFFFF", dehors: "#CFEFFF", lum: 1.05, rideau: "#FFC81E" });
  bn(L, [0, 0.02, 0.6], [4.3, 0.04, 2.6], "#FFC81E", "laine"); bn(L, [0, 0.026, 0.6], [3.9, 0.04, 2.2], "#FF7A2E", "laine"); bn(L, [0, 0.032, 0.6], [3.5, 0.04, 1.8], "#FFC81E", "laine"); trone(L, TRONE, H_TRONE);
  for (const [x, z, c] of [[-2.6, 1.6, "#E8283A"], [2.6, 1.9, "#FFFFFF"], [2.35, 0.9, "#12908A"]] as Array<[number, number, string]>) so(L, [x, 0.2, z], [0.4, 0.4, 0.4], c, "lisse"); return L;
}
const cache = new Map<string, ListeO>();
export function decor(ou: string): ListeO { let L = cache.get(ou); if (!L) { const F: Record<Lieu, () => ListeO> = { sdb, seuil, rue: () => rue(false), arret: () => rue(true), salon, classe, boutique, chambre }; cache.set(ou, (L = F[ou as Lieu]())); } return L; }

/** Objets mobiles solides : la porte de Sacha. Nuages. */
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), p = H.seg(d, T), e = E(d);
  if (ou === "seuil") porte(L, [PORTE[0] - 0.78, 0, PORTE[2] - 0.08], 0, 1.85 * k01(T, e.ouvre - 0.12, e.ouvre + 0.34), { l: 1.56, h: 3.24, c: "#7A3ABE" });
  if (ou === "rue" || ou === "arret") for (let i = 0; i < 6; i++) { const x = -28 + i * 11 + 1.8 * Math.sin(T * 0.25 + i), y = 21 + 7 * alea(i * 3), g = 1 + 0.6 * alea(i * 5); for (let k = 0; k < 6; k++) so(L, [x + (k - 2.5) * 1.9 * g, y + 0.9 * g * Math.sin((PI * (k + 0.5)) / 6) + 0.5 * alea(i + k * 3), -62 + 2 * alea(k)], [3.4 * g, (1.7 + 1.1 * Math.sin((PI * (k + 0.5)) / 6)) * g, 2.4], "#FFFFFF", "sans"); }
  void p; return L;
}

// ------------------------------------------------------------------ Lumières
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = H.seg(d, T), e = E(d), s = scene(p), I = ECLAIRAGES.interieur, J = ECLAIRAGES.jour;
  if (ou === "seuil" || ou === "arret" || (ou === "rue" && (s === "s2" || s === "s8"))) return { ...J, ciel: { ...J.ciel, nuages: 0.6 }, hemi: ["#DCEBFF", "#E8C49A", 1.0], soleil: { dir: [0.62, 0.72, 0.68], c: "#FFEFCB", i: 2.05, ombre: 0.55 }, appoint: ["#FFF4E6", 0.18] };
  if (ou === "rue") {
    // Lise : soleil d'hiver doré ; la barre géante éclaire toute la place
    const g = s === "s10" || s === "s11" ? k01(T, e.eff + 0.05, e.eff + 0.25) * (1 - k01(T, e.degonfle + 0.2, e.degonfle + 0.7)) : 0;
    return { ...J, ciel: { ...J.ciel, zen: "#4A8ADA", mil: "#A8CDEE", hor: "#FFE6C0", nuages: 0.5 }, hemi: ["#FFF0DA", "#E8B88A", mel(0.98, 0.86, g)], soleil: { dir: [0.55, 0.58, 0.7], c: "#FFDFA6", i: 2.15, ombre: 0.55 }, appoint: ["#FFEBCF", 0.2], lampes: [{ p: [0, 4.0, 1.2], c: "#FFD84A", i: 15 * g, dd: 16 }, { p: [-3.6, 4.4, -0.8], c: "#FFB83A", i: 10 * g, dd: 12 }, { p: [3.6, 4.4, -0.8], c: "#FFB83A", i: 10 * g, dd: 12 }] };
  }
  const B: Eclairage = { ...I, envI: 0.42, hemi: ["#FFF4E2", "#E0A884", 0.95], soleil: { dir: [0.4, 0.92, 0.72], c: "#FFEFD2", i: 1.5, ombre: 0.5 }, appoint: ["#FFF4E8", 0.22] };
  if (ou === "sdb") { const r = p === "s1p1" ? 0.5 + 0.5 * Math.sin(T * 12) : 0; return { ...B, hemi: ["#FFFBF0", "#D8C0A0", 0.98], lampes: [{ p: [0, 4.0, 1.4], c: "#FFF2D0", i: 9, dd: 9 }, { p: [0, 1.6, 1.3], c: "#FFD21E", i: 0.7 + 1.3 * r, dd: 4 }] }; }
  if (ou === "salon") return { ...B, lampes: [{ p: [-2.6, 2.6, -1.2], c: "#FFC870", i: 7, dd: 8 }, { p: [1.2, 4.0, 1.4], c: "#FFE2B0", i: 8, dd: 9 }] };
  if (ou === "classe") return { ...B, hemi: ["#EEF8FF", "#E0B080", 1.0], lampes: [{ p: [-1.9, 4.1, -1.2], c: "#FFFBEA", i: 8, dd: 9 }, { p: [1.9, 4.1, -1.2], c: "#FFFBEA", i: 8, dd: 9 }] };
  if (ou === "boutique") return { ...B, lampes: [{ p: [-2.2, 3.3, -0.1], c: "#FFE6C8", i: 7, dd: 8 }, { p: [2.2, 3.3, -0.1], c: "#FFE6C8", i: 7, dd: 8 }] };
  const roi = p === "s7p2" ? k01(T, e.chef - 0.2, e.chef + 0.3) : 0; // la lumière tombe sur le roi
  return { ...B, hemi: ["#FFF0E0", "#C88A6A", mel(0.95, 0.72, roi)], lampes: [{ p: [0.4, 4.0, 1.5], c: "#FFE6B8", i: 8, dd: 9 }, { p: [TRONE[0], 3.9, 1.0], c: "#FFD87A", i: 14 * roi, dd: 7 }] };
}
export { fen, nuance };
