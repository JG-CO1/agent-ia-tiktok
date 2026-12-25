/**
 * « Règle n°32 » (regle-vu) — les décors fixes : la cuisine du matin, la rue des règles (jour), la chambre et le fil, la salle de bains, le bus du matin,
 * l'abribus le soir, le chantier du père, le calendrier des midis. Un décor par nom, gardé en mémoire.
 */
import { memoLieu, type ListeO } from "../atelier/Scene";
import { alea, PI, tr, type V3 } from "../fleurs/poses";
import { ASSISE, banc, bx, cable, cadre, chaise, commode, cy, etagere, fenetre, lampadaire, liste, lit, maison, mur, nuance, pancarte, plante, porte, pq, repere, sol, sp, suspension, table, tapis, touffes, tube, arbre, tasse, pileLivres } from "./outils";
import { BANC, ES, H_BANC } from "./histoire";
import { S } from "./objets";
import { texAffiche, texHorloge, texPanneau, texRegle } from "./toile";
import { CART, COLS, FIL1, FIL2, FILS, H_SIEGE, PAS_C, RANGS, MARCHE, SIEGES, TOIT, X_BARRE, TRINGLE, X_SIEGE } from "./vus";

const N = undefined;
// ------------------------------------------------------------------ La cuisine (petit déjeuner)
export const TABLE = { p: [0, 0, 1.03] as V3, s: [2.3, 1.02, 1.12] as V3 }, H_CH = 0.4;
function cuisine(): ListeO {
  const L = liste();
  sol(L, 0, 2, 9.4, 9, "#E8D3A8", "carrelage"); mur(L, [-4.5, -2.1], [4.5, -2.1], 4.4, { c: "#FFE9B0", soubassement: { h: 1.5, c: "#58B7A8", k: "carrelage" }, ouv: [{ d: 1.5, l: 2.0, h: 1.75, y: 1.85 }], cadre: "#FFFFFF" });
  mur(L, [-4.5, 6.5], [-4.5, -2.1], 4.4, { c: "#FFDF9A" }); mur(L, [4.5, -2.1], [4.5, 6.5], 4.4, { c: "#FFDF9A" });
  fenetre(L, [-2.0, 2.72, -2.1], 0, 1.9, 1.65, { c: "#FFFFFF", rideau: "#F0705A" });
  // plan de travail, évier, plaques, placards, frigo
  for (const [x, l] of [[-2.0, 3.6]]) { bx(L, [x, 0.62, -1.6], [l, 1.24, 0.8], "#F6F1E4", "bois", N, null, N, "meuble"); bx(L, [x, 1.28, -1.58], [l + 0.08, 0.1, 0.9], "#9A6A3E", "bois", N, null, N, "plan"); for (let i = 0; i < 4; i++) { bx(L, [x - 1.35 + i * 0.9, 0.6, -1.185], [0.82, 1.05, 0.04], "#FFFFFF", "bois", N, null, N, false); sp(L, [x - 1.05 + i * 0.9, 0.95, -1.14], [0.08, 0.08, 0.08], "#D8B44A", "metal"); } }
  bx(L, [-2.0, 1.34, -1.55], [0.9, 0.04, 0.5], "#C9CFD6", "metal", N, null, N, false); tube(L, [-2, 1.33, -1.85], [-2, 1.72, -1.85], 0.06, "#C9CFD6", "metal"); tube(L, [-2, 1.72, -1.85], [-2, 1.7, -1.6], 0.06, "#C9CFD6", "metal");
  bx(L, [0.55, 1.75, -1.62], [1.3, 3.5, 0.92], "#E8503A", "tole", N, null, N, "frigo"); bx(L, [0.55, 2.35, -1.14], [1.22, 0.04, 0.03], "#A83424", "tole", N, null, N, false); for (const [y, h] of [[2.75, 0.5], [1.7, 0.8]]) bx(L, [1.05, y, -1.1], [0.07, h, 0.08], "#F2F2EE", "metal", N, null, N, false);
  pq(L, [0.35, 2.9, -1.145], [0.44, 0.56], texAffiche(["LAIT", "PAIN", "PILES"], "#FFF6C8", "#B0402E"), {}); pq(L, [0.42, 1.5, -1.145], [0.5, 0.36], texAffiche(["7 H 45"], "#CFE8FF", "#22305F", 0.7), {});
  // banquette de l'entrée : portemanteau, cartable posé par le plan
  bx(L, [2.8, 0.25, -1.3], [1.9, 0.5, 0.9], "#A8743E", "bois", N, null, N, "banquette"); bx(L, [2.8, 2.7, -1.93], [1.9, 0.16, 0.06], "#8A5A34", "bois", N, null, N, false);
  for (let i = 0; i < 4; i++) { cy(L, [2.1 + i * 0.47, 2.62, -1.86], [0.05, 0.14, 0.05], "#D8B44A", "metal", [1.2, 0, 0], null, N, false); } bx(L, [2.12, 2.12, -1.86], [0.42, 0.95, 0.16], "#F7C531", "tissu", [0, 0, 0.05], null, N, false); bx(L, [3.5, 2.05, -1.86], [0.4, 1.1, 0.16], "#4F8AD8", "tissu", [0, 0, -0.04], null, N, false); sp(L, [2.6, 2.45, -1.82], [0.4, 0.26, 0.3], "#E0506A", "laine");
  cadre(L, [2.8, 3.45, -1.93], 0, [0.9, 0.62], texAffiche(["ICI", "ON RÉPOND"], "#FFF6E2", "#C8452F", 0.68));
  table(L, tr(null, TABLE.p), TABLE.s, "#C98A4C"); for (let i = 0; i < 5; i++) bx(L, [-0.92 + i * 0.46, 1.026, 1.03], [0.2, 0.012, 1.1], i % 2 ? "#FFFFFF" : "#F0705A", "tissu", N, null, N, false);
  chaise(L, tr(null, [0, 0, -0.05]), H_CH, "#E8A23A"); chaise(L, repere([-1.78, 0, 1.15], 1.4), H_CH, "#58B7A8"); bx(L, [CART[0], CART[1] - 0.05, CART[2]], [1.15, 0.1, 0.72], "#A8743E", "bois", N, null, N, "tabouret"); for (const x of [-1, 1]) for (const z of [-1, 1]) bx(L, [CART[0] + x * 0.47, 0.21, CART[2] + z * 0.26], [0.1, 0.42, 0.1], "#8A5A34", "bois", N, null, N, false);
  // le bol, le lait, la boîte de céréales sans marque
  cy(L, [-0.05, 1.09, 0.72], [0.34, 0.12, 0.34], "#4F8AD8", "lisse", N, null, N, false); cy(L, [-0.05, 1.18, 0.72], [0.5, 0.12, 0.5], "#4F8AD8", "lisse", N, null, N, false); cy(L, [-0.05, 1.236, 0.72], [0.44, 0.02, 0.44], "#FFFDF6", "lisse", N, null, N, false);
  for (let i = 0; i < 9; i++) cy(L, [-0.05 + 0.15 * Math.sin(i * 2.4) * Math.sqrt((i + 1) / 9), 1.25, 0.72 + 0.15 * Math.cos(i * 2.4) * Math.sqrt((i + 1) / 9)], [0.075, 0.03, 0.075], ["#F0B040", "#E0673A", "#F2D060"][i % 3], "mat", [0.2 * (i % 3), 0, 0.2], null, N, false);
  { const M = tr(repere([-0.98, 1.03, 0.68], 0.3), [0, 0, 0], N, [0.86, 0.86, 0.86]); bx(L, [0, 0.36, 0], [0.5, 0.72, 0.2], "#F7C531", "papier", N, M, N, "boite"); pq(L, [0, 0.36, 0.103], [0.46, 0.66], texAffiche(["CROQUI", "CROQUO"], "#F7C531", "#C8452F", 1.42), { M }); }
  { cy(L, [0.96, 1.3, 0.66], [0.24, 0.54, 0.24], "#F6F8FA", "lisse", N, null, N, false); cy(L, [0.96, 1.62, 0.66], [0.14, 0.12, 0.14], "#4F8AD8", "lisse", N, null, N, false); } tasse(L, [0.94, 1.03, 1.2], "#F0705A");
  suspension(L, [0.1, 3.55, 1.2], 4.4, "#58B7A8", 0.7); plante(L, [-3.7, 0, -0.9], 1.3, 0, "#F0705A", 2); for (let i = 0; i < 9; i++) for (let k = 0; k < 8; k++) if ((i + k) % 2) bx(L, [-4 + i, 0.004, -0.7 + k], [0.98, 0.012, 0.98], "#F2B48A", "carrelage", N, null, N, false); pq(L, [-3.35, 3.3, -1.93], [0.62, 0.62], texHorloge("7:45"), { alpha: true });
  etagere(L, repere([4.15, 0, 1.2], -PI / 2), [1.8, 2.6, 0.5], 4, "#A8743E", 4, 0.8); etagere(L, repere([-4.15, 0, 1.6], PI / 2), [1.9, 2.4, 0.5], 9, "#A8743E", 4, 0.8);
  return L;
}

// ------------------------------------------------------------------ La rue des règles, le jour
const COUL = [["#F6A57A", "#A8452F", "#3F8F86"], ["#8FD0C4", "#5A5F78", "#F6F0E0"], ["#FFD67A", "#B0523A", "#4F74B8"], ["#F2A0B4", "#6A5A7A", "#FFF6E0"], ["#9CC4F2", "#8A4A3A", "#F6D060"], ["#F6E3B4", "#7A6A5A", "#C8553A"], ["#C4B2EC", "#5A4A6A", "#F6F0E0"], ["#F8B878", "#7A4A3A", "#2F8F8A"]];
function rangee(L: ListeO, xs: number[], z: number, ry: number, soir: number, g = 0): void {
  xs.forEach((x, i) => { const c = COUL[(i + g) % 8], l = 4.4; maison(L, repere([x, 0, z], ry), { l, h: 6.4 + 1.3 * alea(i + g * 3), p: 5, c: c[0], toit: c[1], volets: c[2], porte: ["#2F6F8A", "#B0402E", "#3E7A4A", "#6A3A6A"][i % 4], etages: 2, lum: (k) => (soir ? (alea(i * 9 + k * 5 + g) > 0.42 ? 0.55 + 0.3 * alea(k) : 0) : 0) }); });
}
function pot(L: ListeO, p: V3, c: string, g: number): void { cy(L, [p[0], p[1] + 0.2, p[2]], [0.44, 0.4, 0.44], "#C86A3E", "beton", N, null, N, "pot"); for (let i = 0; i < 9; i++) S(L, [p[0] + 0.2 * Math.sin(i * 2.4), p[1] + 0.5 + 0.12 * alea(g + i), p[2] + 0.2 * Math.cos(i * 2.4)], [0.17, 0.15, 0.17], i % 3 ? c : "#4E9A46", "mat"); }
function ville(): ListeO {
  const L = liste();
  for (let i = 0; i < 6; i++) { sol(L, -15 + i * 6.6, -0.35, 6.6, 4.7, "#D8CDB8", "pave"); sol(L, -15 + i * 6.6, 5.4, 6.6, 6.7, "#6E7480", "beton", -0.12); bx(L, [-15 + i * 6.6, -0.05, 2.06], [6.58, 0.18, 0.18], "#EDE6D8", "pierre", N, null, N, false); sol(L, -15 + i * 6.6, 9.9, 6.6, 2.4, "#D8CDB8", "pave"); for (let k = 0; k < 3; k++) bx(L, [-17 + i * 6.6 + k * 2.2, -0.113, 5.3], [1.2, 0.02, 0.16], "#F4F0E4", "sans", N, null, N, false); }
  rangee(L, [-15.4, -10.9, -6.4, 7.2, 11.7, 16.2], -2.75, 0, 0); rangee(L, [-13, -8.5, -4, 0.5, 5, 9.5, 14], 11.2, PI, 0, 3);
  // l'épicerie : étal, store, enseigne
  maison(L, repere([0.4, 0, -2.75], 0), { l: 8.8, h: 6.6, p: 5, c: "#F6E3B4", toit: "#A8452F", volets: "#2F8F8A", porte: "#2F6F8A", etages: 2 });
  bx(L, [0.3, 1.45, -2.7], [7.6, 2.9, 0.16], "#2F6F5A", "bois", N, null, N, "boutique"); for (const x of [-2.2, 2.7]) bx(L, [x, 1.75, -2.6], [2.1, 1.9, 0.05], "#FFE9B8", "lisse", N, null, N, false);
  for (let i = 0; i < 12; i++) bx(L, [-3.3 + i * 0.66, 2.52, -2.14], [0.66, 0.06, 1.1], i % 2 ? "#FFFDF4" : "#E8503A", "tissu", [0.22, 0, 0], null, N, false);
  for (let i = 0; i < 12; i++) bx(L, [-3.3 + i * 0.66, 2.3, -1.6], [0.62, 0.26, 0.04], i % 2 ? "#FFFDF4" : "#E8503A", "tissu", N, null, N, false);
  pq(L, [0.3, 3.32, -2.6], [4.4, 0.74], texAffiche(["ÉPICERIE"], "#2F6F5A", "#FFF6D8", 0.17), {});
  for (let i = 0; i < 5; i++) { const x = -2.0 + i * 0.98, c = ["#E0382E", "#F2A22E", "#7FB83E", "#F2D040", "#A84A8A"][i]; bx(L, [x, 0.6, -2.1], [0.94, 1.2, 0.8], "#B07A46", "bois", N, null, N, "etal"); for (let k = 0; k < 8; k++) S(L, [x - 0.32 + 0.21 * (k % 4), 1.24, -2.27 + 0.24 * Math.floor(k / 4)], [0.21, 0.2, 0.21], c, "lisse"); }
  // le panneau de la règle, et deux autres règles de la ville au loin
  pancarte(L, [-6.35, 0, -0.25], 0.1, [1.62, 2.1], texRegle(), 2.35); pancarte(L, [10.8, 0, -1.6], -0.1, [1.0, 0.7], texPanneau({ lignes: ["RÉPONDS", "MERCI"], fond: "#CFE8FF", encre: "#22305F", bord: "#22305F" }), 2.5);
  for (const [x, c, g] of [[-8.3, "#F0506A", 1], [-4.0, "#F7C531", 4], [4.95, "#F0506A", 7], [8.6, "#F7C531", 9], [12.4, "#C86AE0", 3], [-12.2, "#F7C531", 5]] as Array<[number, string, number]>) pot(L, [x, 0, -2.2], c, g);
  for (const x of [-9.4, 5.7, 15.4]) lampadaire(L, [x, 0, -1.75], 0, 0); arbre(L, [-13.4, 0, 0.6], 5.2, 0, { g: 3 }); arbre(L, [16.8, 0, 1.0], 4.8, 0, { g: 8, c: "#5EA64A" }); arbre(L, [3.0, 0, 9.4], 5.4, 0, { g: 1 }); arbre(L, [-6.0, 0, 9.4], 5.0, 0, { g: 6, c: "#6AB04E" });
  banc(L, repere([-10.6, 0, -1.9], 0), 2.2); { const M = repere([13.2, 0, -1.9], 0); bx(L, [0, 0.62, 0], [0.8, 1.24, 0.6], "#F2C040", "tole", N, M, N, "boite aux lettres"); bx(L, [0, 0.95, 0.31], [0.5, 0.07, 0.02], "#2A2A30", "mat", N, M, N, false); }
  for (let i = 0; i < 2; i++) { cable(L, [-16, 6.4 - i * 0.5, 1.9], [0, 6.2 - i * 0.5, 1.9], 0.5, 0.035, "#2A2E38", 8); cable(L, [0, 6.2 - i * 0.5, 1.9], [16, 6.4 - i * 0.5, 1.9], 0.5, 0.035, "#2A2E38", 8); }
  // linge et fanions : la vie
  for (let i = 0; i < 9; i++) bx(L, [-9.8 + i * 0.42, 4.75 - 0.2 * Math.sin((i / 8) * PI), 1.0], [0.26, 0.3, 0.02], ["#F0506A", "#F7C531", "#4FB8C8"][i % 3], "tissu", [0, 0, 0.785], null, N, false);
  return L;
}

// ------------------------------------------------------------------ La chambre (vue de dehors), et le fil en face
export const FEN = { l: 2.3, h: 3.05, zr: 0.75 };
function chambre(): ListeO {
  const L = liste();
  sol(L, 0, -2.35, 7, 4.5, "#C98A4C", "parquet"); mur(L, [-3.5, -4.5], [3.5, -4.5], 4.2, { c: "#7FB2EE" }); mur(L, [-3.5, -0.15], [-3.5, -4.5], 4.2, { c: "#8FC0F4" }); mur(L, [3.5, -4.5], [3.5, -0.15], 4.2, { c: "#8FC0F4" }); bx(L, [0, 4.28, -2.35], [7.1, 0.16, 4.5], "#F4F0E6", "platre", N, null, N, false);
  mur(L, [-6, 0], [6, 0], 5.6, { c: "#FFCF7A", ouv: [{ d: 6 - FEN.l / 2, l: FEN.l, h: FEN.h }], cadre: "#FFFDF4", plinthe: null }); bx(L, [0, -2.6, 0], [12, 5.2, 0.3], "#F6BE68", "platre", N, null, N, false);
  bx(L, [0, -0.1, 0.5], [3.7, 0.2, 0.95], "#E8E0D0", "pierre", N, null, N, "balcon"); for (let i = 0; i < 17; i++) cy(L, [-1.76 + i * 0.22, 0.56, FEN.zr], [0.04, 1.1, 0.04], "#2E3440", "metal", N, null, N, false); for (const y of [0.1, 1.14]) bx(L, [0, y, FEN.zr], [3.66, 0.08, 0.1], "#2E3440", "metal", N, null, N, y > 1 ? "garde-corps" : false);
  for (const x of [-1.6, 1.6]) { bx(L, [x, 0.92, FEN.zr + 0.16], [0.6, 0.26, 0.26], "#C86A3E", "beton", N, null, N, false); for (let i = 0; i < 6; i++) S(L, [x - 0.22 + 0.09 * i, 1.1 + 0.03 * (i % 2), FEN.zr + 0.18], [0.15, 0.14, 0.15], i % 3 ? "#F0506A" : "#4E9A46", "mat"); }
  lit(L, repere([-2.15, 0, -2.7], 0), [1.7, 3.0], "#5A7ABA", "#FFFFFF", "#F7C531", 0.62); etagere(L, repere([2.6, 0, -4.05], 0), [1.4, 2.6, 0.5], 12, "#F4F0E6", 4, 0.75); commode(L, repere([1.0, 0, -4.0], 0), [1.4, 1.2, 0.6], "#F0705A", 3);
  cadre(L, [-1.9, 2.75, -4.33], 0, [1.2, 0.86], texAffiche(["ESPACE", "LIBRE"], "#22305F", "#FFE03A", 0.72)); cadre(L, [0.95, 2.55, -4.33], 0, [0.8, 1.05], texAffiche(["TOURNOI", "DU", "QUARTIER"], "#FFF6E2", "#2F8F8A", 1.3)); suspension(L, [0.4, 3.3, -2.4], 4.2, "#F7C531", 0.8); tapis(L, [0.5, 0, -2.4], [2.4, 1.6], "#F0705A", "#FFE9B0");
  bx(L, [1.0, 1.38, -3.95], [0.5, 0.3, 0.3], "#2A2C36", "lisse", N, null, N, false); pileLivres(L, [1.45, 1.2, -3.95], 4, 3);
  // en face : le fil électrique (cinq fils) et les toits
  for (const x of [-4.5, 4.5]) { cy(L, [x, 1.4, FILS.z], [0.3, 15.4, 0.3], "#7A5A3E", "bois", N, null, N, false); FILS.y.forEach((y) => { bx(L, [x, y - 0.06, FILS.z], [0.9, 0.12, 0.14], "#6A4A32", "bois", N, null, N, false); cy(L, [x - Math.sign(x) * 0.3, y + 0.02, FILS.z], [0.12, 0.2, 0.12], "#F2F2EE", "lisse", N, null, N, false); }); }
  FILS.y.forEach((y) => { const P = (x: number): V3 => { const u = x / 5.6 + 0.5; return [x, y - FILS.creux * 4 * u * (1 - u), FILS.z]; }; for (let i = 0; i < 12; i++) tube(L, P(-4.2 + i * 0.7), P(-3.5 + i * 0.7), 0.055, "#23262F"); });
  for (let i = 0; i < 7; i++) { const c = COUL[(i * 3) % 8], x = -13 + i * 4.4, h = 5.4 + 1.2 * alea(i * 7); maison(L, repere([x, -5.2, 21 + 2 * alea(i)], PI), { l: 4.2, h, p: 5, c: c[0], toit: c[1], volets: c[2], etages: 2 }); }
  sol(L, 0, 13, 34, 25, "#8FA08A", "herbe", -5.2);
  return L;
}

// ------------------------------------------------------------------ La salle de bains
function bain(): ListeO {
  const L = liste();
  sol(L, 0, 1.6, 7, 7.6, "#F4F6F4", "carrelage"); for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) bx(L, [-2 + i, 0.004, -0.4 + k], [0.98, 0.012, 0.98], "#6FC4D0", "carrelage", N, null, N, false);
  mur(L, [-3.4, -2.3], [3.4, -2.3], 11, { c: "#FFE3D0", soubassement: { h: 3.4, c: "#A8E0E4", k: "carrelage" } }); mur(L, [-3.4, 5], [-3.4, -2.3], 5, { c: "#FFD9C2", soubassement: { h: 2.2, c: "#A8E0E4", k: "carrelage" } }); mur(L, [3.4, -2.3], [3.4, 5], 5, { c: "#FFD9C2", soubassement: { h: 2.2, c: "#A8E0E4", k: "carrelage" } });
  bx(L, [0, 0.42, -1.55], [3.5, 0.84, 1.4], "#FFFFFF", "lisse", N, null, N, "baignoire"); bx(L, [0, 0.86, -0.86], [3.6, 0.1, 0.14], "#FFFFFF", "lisse", N, null, N, false);
  tube(L, [-1.9, TRINGLE + 0.02, -0.92], [1.9, TRINGLE + 0.02, -0.92], 0.07, "#C9CFD6", "metal"); for (const x of [-1.86, 1.86]) tube(L, [x, TRINGLE + 0.02, -0.92], [x, 11, -0.92], 0.05, "#C9CFD6", "metal");
  for (let i = 0; i < 18; i++) { const x = -1.72 + i * 0.2; bx(L, [x, 1.68, -0.92 + 0.045 * (i % 2 ? 1 : -1)], [0.23, 2.66, 0.07], i % 2 ? "#FFC83E" : "#FFB52A", "tissu", [0, (i % 2 ? 1 : -1) * 0.25, 0], null, N, i % 4 === 1 ? "~rideau" : false); if (i % 2) cy(L, [x, TRINGLE, -0.92], [0.13, 0.03, 0.13], "#C9CFD6", "metal", [0, 0, PI / 2], null, N, false); if (i % 2) for (let k = 0; k < 6; k++) S(L, [x, 0.7 + k * 0.42 + 0.2 * (Math.floor(i / 2) % 2), -0.838], [0.11, 0.11, 0.02], "#FFFFFF", "mat"); }
  bx(L, [2.45, 0.9, -0.3], [1.0, 0.24, 0.8], "#FFFFFF", "lisse", N, null, N, "lavabo"); cy(L, [2.45, 0.4, -0.35], [0.34, 0.8, 0.34], "#FFFFFF", "lisse", N, null, N, "lavabo"); tube(L, [2.45, 1.0, -0.6], [2.45, 1.32, -0.6], 0.06, "#C9CFD6", "metal"); tube(L, [2.45, 1.32, -0.6], [2.45, 1.3, -0.35], 0.06, "#C9CFD6", "metal");
  bx(L, [3.2, 2.2, -0.4], [0.05, 1.2, 1.0], "#DCEFF6", "lisse", N, null, N, false); tasse(L, [2.75, 1.02, -0.15], "#F0506A", "#FFFFFF"); bx(L, [2.8, 1.36, -0.15], [0.03, 0.36, 0.03], "#4F8AD8", "mat", [0, 0, -0.2], null, N, false);
  bx(L, [-2.6, 0.55, -0.4], [0.9, 1.1, 0.7], "#F0E3C8", "bois", N, null, N, "panier"); for (let i = 0; i < 3; i++) bx(L, [-2.6, 1.17 + i * 0.13, -0.4], [0.78 - 0.05 * i, 0.12, 0.56], ["#F0506A", "#FFFFFF", "#4FB8C8"][i], "laine", N, null, N, false); S(L, [-1.35, 1.03, -0.78], [0.24, 0.2, 0.2], "#FFD23A", "lisse"); S(L, [-1.27, 1.17, -0.78], [0.15, 0.15, 0.15], "#FFD23A", "lisse"); bx(L, [-1.18, 1.16, -0.78], [0.08, 0.04, 0.08], "#F0803A", "lisse", N, null, N, false);
  tapis(L, [0, 0, 0.55], [2.3, 1.5], "#F0506A", "#FFFFFF"); cadre(L, [-1.7, 4.25, -2.12], 0, [1.1, 0.5], texAffiche(["2 MINUTES"], "#FFFFFF", "#2F8F8A", 0.45)); plante(L, [2.75, 0, 1.0], 1.2, 0, "#FFFFFF", 5);
  suspension(L, [0.9, 4.35, 0.8], 11, "#FFFFFF", 0.9);
  return L;
}

// ------------------------------------------------------------------ Le bus du matin : plein jour, turquoise et corail
function bus(): ListeO {
  const L = liste(), T0 = "#2FB3B8", C0 = "#FF7F62";
  for (let i = -1; i < 3; i++) { sol(L, 0, 2.6 - i * 4.4, 4.5, 4.4, "#AEB8C4", "beton"); for (let k = 0; k < 4; k++) bx(L, [0, -0.012, 4.26 - k * 1.1 - i * 4.4], [0.9, 0.06, 1.1], "#5E6C80", "mat", N, null, N, false); bx(L, [0, 3.72, 2.6 - i * 4.4], [4.5, 0.12, 4.4], "#F6F4EC", "tole", N, null, N, false); }
  for (const s of [-1, 1]) {
    for (let i = -1; i < 3; i++) { bx(L, [s * 2.2, 0.72, 2.6 - i * 4.4], [0.14, 1.44, 4.4], T0, "tole", N, null, N, "paroi"); bx(L, [s * 2.2, 3.34, 2.6 - i * 4.4], [0.14, 0.72, 4.4], "#F6F4EC", "tole", N, null, N, "paroi"); bx(L, [s * 1.92, 3.1, 2.6 - i * 4.4], [0.06, 0.06, 4.38], "#FFD23A", "metal", N, null, N, false); bx(L, [s * 1.2, 3.63, 2.6 - i * 4.4], [0.34, 0.05, 3.6], "#FFFFFF", "lum", N, null, 1.2, false); }
    for (let i = 0; i < 8; i++) bx(L, [s * 2.2, 2.2, 4.0 - i * 1.75], [0.18, 1.6, 0.16], "#F6F4EC", "tole", N, null, N, false);
    // affiches de la ville au-dessus des vitres
    pq(L, [s * 2.12, 3.36, -1.1], [1.5, 0.5], texAffiche(["RÉPONDEZ !"], "#FFF6E2", "#C8452F", 0.33), { r: [0, -s * PI / 2, 0] }); pq(L, [s * 2.12, 3.36, -3.6], [1.5, 0.5], texAffiche(["ARRÊT 32"], "#CFE8FF", "#22305F", 0.33), { r: [0, -s * PI / 2, 0] });
    SIEGES.forEach((z, k) => { const x = s * X_SIEGE, M = tr(null, [x, MARCHE * k, z]); bx(L, [0, H_SIEGE - 0.09, 0], [0.98, 0.18, 0.86], C0, "tissu", N, M, N, "siege"); bx(L, [0, H_SIEGE * 0.42, 0], [0.5, H_SIEGE * 0.8, 0.5], "#4A5468", "tole", N, M, N, false); bx(L, [0, H_SIEGE + 0.2, -0.42], [0.98, 0.56, 0.16], C0, "tissu", [-0.06, 0, 0], M, N, "siege"); bx(L, [0, H_SIEGE + 0.5, -0.44], [0.86, 0.07, 0.07], "#FFD23A", "metal", N, M, N, false); });
  }
  // l'arrière du bus monte par gradins : on voit chaque siège
  SIEGES.forEach((z, k) => { if (k) { bx(L, [0, (MARCHE * k) / 2, z - 0.02], [4.3, MARCHE * k, 1.1], "#9AA6B4", "beton", N, null, N, "gradin"); bx(L, [0, MARCHE * k + 0.004, z + 0.5], [4.3, 0.012, 0.07], "#FFD23A", "mat", N, null, N, false); } });
  for (const [x, z] of [[-0.7, -6.7], [0.7, -6.7]]) cy(L, [x, 1.85, z], [0.07, 3.66, 0.07], "#FFD23A", "metal", N, null, N, false);
  // la barre et ses poignées, au milieu
  for (const z of [1.6, 0.6, -0.4]) { tube(L, [X_BARRE, 3.26, z], [X_BARRE, 2.52, z], 0.045, "#F2B51E"); bx(L, [X_BARRE, 2.38, z], [0.05, 0.05, 0.3], "#FFFFFF", "lisse", N, null, N, false); for (const s of [-1, 1]) bx(L, [X_BARRE, 2.46, z + s * 0.09], [0.045, 0.2, 0.045], "#FFFFFF", "lisse", [s * 0.5, 0, 0], null, N, false); }
  for (let i = 0; i < 3; i++) bx(L, [X_BARRE, 3.28, 2.6 - i * 4.4], [0.06, 0.06, 4.38], "#FFD23A", "metal", N, null, N, false);
  bx(L, [0, 1.85, -7.4], [4.5, 3.8, 0.16], T0, "tole", N, null, N, "fond"); bx(L, [0, 2.75, -7.3], [3.4, 1.1, 0.03], "#DDF2FF", "lum", N, null, 1.05, false); pq(L, [0, 3.48, -7.28], [1.5, 0.44], texAffiche(["LIGNE 32"], "#FFD23A", "#22305F", 0.29), {});
  return L;
}

// ------------------------------------------------------------------ L'abribus, le soir ; le coin de la rue
export const PAN33: V3 = [-6.7, 0, -0.55];
function soir(): ListeO {
  const L = liste();
  for (let i = 0; i < 5; i++) { sol(L, -13 + i * 6.6, -1.1, 6.6, 7.2, "#B8AFA6", "pave"); sol(L, -13 + i * 6.6, 6.0, 6.6, 7.0, "#565C6C", "beton", -0.12); bx(L, [-13 + i * 6.6, -0.05, 2.56], [6.58, 0.18, 0.18], "#CFC8BE", "pierre", N, null, N, false); }
  for (let i = 0; i < 3; i++) sol(L, 5.0, -8 - i * 6.2, 4.4, 6.2, "#A8A098", "pave");
  rangee(L, [-13.4, -8.9, -4.4, 0.4], -4.75, 0, 1, 2); rangee(L, [9.6, 14.1], -4.75, 0, 1, 5);
  // la petite rue : ses façades, ses fenêtres allumées, tout au bout une maison
  for (let i = 0; i < 2; i++) { maison(L, repere([7.35, 0, -12.2 - i * 4.8], -PI / 2), { l: 4.6, h: 6.6 + i, p: 4, c: COUL[(i * 2 + 3) % 8][0], toit: COUL[i][1], volets: COUL[i + 2][2], etages: 2, lum: (k) => (k % 2 ? 0.7 : 0) }); maison(L, repere([2.65, 0, -12.2 - i * 4.8], PI / 2), { l: 4.6, h: 6.8 - i, p: 4, c: COUL[(i * 2 + 5) % 8][0], toit: COUL[i + 3][1], volets: COUL[i][2], etages: 2, lum: (k) => (k % 3 ? 0.7 : 0) }); }
  maison(L, repere([5, 0, -21], 0), { l: 6, h: 7, p: 4, c: "#F2C08A", toit: "#7A4A3A", volets: "#3F8F86", etages: 2, lum: () => 0.7 });
  // l'abri
  for (const x of [-1.98, 1.98]) for (const z of [-1.02, 0.72]) cy(L, [x, TOIT / 2, z], [0.12, TOIT, 0.12], "#33405A", "metal", N, null, N, "poteau");
  bx(L, [0, TOIT - 0.1, -0.12], [4.5, 0.2, 2.1], "#3E6FB0", "tole", N, null, N, "toit"); bx(L, [0, TOIT - 0.1, 0.95], [4.54, 0.26, 0.08], "#FFD23A", "tole", N, null, N, false); bx(L, [0, 1.95, -1.05], [3.86, 2.7, 0.05], "#BFE0F2", "verre", N, null, N, "vitre"); for (const y of [0.58, 3.3]) bx(L, [0, y, -1.05], [3.9, 0.09, 0.1], "#33405A", "metal", N, null, N, false);
  bx(L, [0, TOIT + 0.36, 0.1], [2.0, 0.66, 0.3], "#33405A", "tole", N, null, N, false); pq(L, [0, TOIT + 0.36, 0.256], [1.86, 0.54], texAffiche(["ARRÊT 32"], "#FFF6E2", "#22305F", 0.29), {}); bx(L, [0, TOIT - 0.225, 0.05], [2.6, 0.05, 0.2], "#FFE6B0", "lum", N, null, 1.25, false);
  pq(L, [-1.3, 2.35, -1.01], [0.78, 1.0], texAffiche(["RÈGLE", "N°32", "RÉPONDS"], "#FFF6E2", "#C8452F", 1.28), {});
  banc(L, tr(null, [BANC[0], 0, BANC[2]]), 3.3, "#C98A4C", H_BANC);
  // poubelle et boîte à lettres (deux perchoirs), lampadaires, pots, fils
  cy(L, [-2.3, 0.56, -0.55], [0.62, 1.12, 0.62], "#3E7A5A", "tole", N, null, N, "poubelle"); cy(L, [-2.3, 1.13, -0.55], [0.7, 0.07, 0.7], "#2E5A44", "tole", N, null, N, false); bx(L, [2.95, 0.66, -0.55], [0.72, 1.32, 0.56], "#F2C040", "tole", N, null, N, "boite aux lettres"); bx(L, [2.95, 1.02, -0.26], [0.46, 0.06, 0.02], "#2A2A30", "mat", N, null, N, false);
  lampadaire(L, [-3.7, 0, 1.9], PI, 0.75, 5.9); lampadaire(L, [3.35, 0, -3.6], PI / 2, 0.9, 5.4); lampadaire(L, [7.4, 0, 1.9], PI, 0.75, 5.9); lampadaire(L, [-9.6, 0, 1.9], PI, 0.75, 5.9);
  for (const y of [FIL1, FIL2]) { const P = (x: number): V3 => [x, y - 0.05 * (1 - (x / 2.8) ** 2) - 0.02, -1.5]; for (let i = 0; i < 14; i++) tube(L, P(-5.6 + i * 0.8), P(-4.8 + i * 0.8), 0.045, "#1E222C"); } for (const x of [-5.6, 5.6]) cy(L, [x, 3.3, -1.5], [0.2, 6.6, 0.2], "#5A4636", "bois", N, null, N, "poteau");
  pot(L, [-5.0, 0, -3.9], "#F0506A", 3); pot(L, [2.7, 0, -4.1], "#F7C531", 6); pot(L, [7.4, 0, -4.1], "#F0506A", 8); arbre(L, [-10.6, 0, 0.4], 5.0, 0, { g: 2, c: "#3E7A4A" }); arbre(L, [11, 0, 1.0], 5.2, 0, { g: 5, c: "#3E7A4A" });
  touffes(L, -5.0, -3.6, 1.6, 0.6, 6, 0, "#4E8A46", 0, 2);
  return L;
}

// ------------------------------------------------------------------ Le chantier du père, à midi
export const H_PAPA = 0.5;
function chantier(rond = false): ListeO {
  const L = liste();
  // vu à travers la pupille, le sol s'arrête dans l'œil : rien ne dépasse devant le globe
  if (rond) { sol(L, 0, -5.45, 22, 11, "#D8B888", "beton"); sol(L, 0, 0.5, 2.6, 0.9, "#D8B888", "beton", 0, 0.08); } else sol(L, 0, -3, 22, 16, "#D8B888", "beton"); if (!rond) for (let i = 0; i < 16; i++) bx(L, [-7 + 14 * alea(i * 3), 0.04, -6 + 8 * alea(i * 7)], [0.2 + 0.2 * alea(i), 0.1, 0.24], "#B89868", "pierre", [0, i, 0], null, N, false);
  // assise : parpaings et planche ; à côté, la bouteille d'eau et le pain
  for (const x of [-0.42, 0.42]) bx(L, [x, 0.2, -0.05], [0.42, 0.4, 0.82], "#A8ACB0", "beton", N, null, N, "parpaing"); bx(L, [0, H_PAPA - 0.05, -0.02], [1.9, 0.1, 0.86], "#C98A4C", "bois", N, null, N, "planche");
  cy(L, [0.82, H_PAPA + 0.24, 0.1], [0.17, 0.46, 0.17], "#8FD0F0", "lisse", N, null, N, false); cy(L, [0.82, H_PAPA + 0.5, 0.1], [0.08, 0.08, 0.08], "#F0506A", "lisse", N, null, N, false);
  // le bâtiment qui monte : poteaux, dalles, échafaudage
  for (const x of [-4.4, -1.6, 1.6, 4.4]) for (const z of [-3.4, -6]) bx(L, [x, 1.9, z], [0.42, 3.8, 0.42], "#B4B8BC", "beton", N, null, N, "poteau"); for (const y of [3.9, 7.4]) for (const x of [-3, 3]) bx(L, [x, y, -4.7], [5.98, 0.3, 3.6], "#C4C8CC", "beton", N, null, N, false); for (const x of [-4.4, -1.6, 1.6, 4.4]) bx(L, [x, 5.7, -3.6], [0.36, 3.2, 0.36], "#B4B8BC", "beton", N, null, N, false);
  for (let i = 0; i < 5; i++) cy(L, [-3.6 + i * 1.8, 3.6, -2.7], [0.08, 7.2, 0.08], "#E8A23A", "metal", N, null, N, false); for (const y of [1.9, 3.9, 5.9]) { bx(L, [0, y, -2.6], [5.8, 0.07, 0.7], "#C98A4C", "bois", N, null, N, false); tube(L, [-3.8, y + 0.7, -2.7], [3.8, y + 0.7, -2.7], 0.06, "#E8A23A", "metal"); } tube(L, [-1.8, 0.1, -2.7], [0, 1.9, -2.7], 0.06, "#E8A23A", "metal"); tube(L, [1.8, 0.1, -2.7], [0, 1.9, -2.7], 0.06, "#E8A23A", "metal");
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) bx(L, [-2.6 + i * 0.36 + r * 0.18, 0.13 + r * 0.25, -1.3], [0.34, 0.23, 0.5], i % 2 ? "#C8603E" : "#B8523A", "brique", N, null, N, r === 0 ? "briques" : false);
  for (let i = 0; i < 3; i++) { const M = tr(null, [2.25 + i * 0.1, 0.18 + i * 0.3, -1.4]); bx(L, [0, 0, 0], [1.0, 0.28, 0.62], ["#D8CDB8", "#C8BCA4", "#E0D6C2"][i], "tissu", [0, 0.1 * (i - 1), 0], M, N, i ? false : "sacs"); }
  for (const x of [-1.9, 2.1]) { cy(L, [x * 1.9, 0.42, -0.4], [0.34, 0.84, 0.34], "#FF7A1A", "lisse", N, null, N, false); cy(L, [x * 1.9, 0.5, -0.4], [0.36, 0.14, 0.36], "#FFFFFF", "lisse", N, null, N, false); }
  // la grue, loin
  bx(L, [5.6, 8, -16], [0.6, 16, 0.6], "#FFD23A", "tole", N, null, N, false); for (let i = 0; i < 3; i++) bx(L, [-1.2 + i * 4.8, 15.4, -16], [4.8, 0.5, 0.5], "#FFD23A", "tole", N, null, N, false); tube(L, [-2, 15.2, -16], [-2, 10.6, -16], 0.07, "#2A2E38"); bx(L, [-2, 10.4, -16], [1.6, 0.3, 0.8], "#B8523A", "brique", N, null, N, false);
  pq(L, [-1.3, 2.62, -2.5], [1.1, 0.66], texAffiche(["PAUSE", "MIDI"], "#FFF6E2", "#C8452F", 0.42), {}); for (let i = 0; i < 6; i++) { const c = COUL[i % 8]; maison(L, repere([-15 + i * 6, 0, -22 - 2 * alea(i)], 0), { l: 5, h: 6 + alea(i), p: 4, c: c[0], toit: c[1], etages: 2 }); }
  return L;
}

// ------------------------------------------------------------------ Le calendrier des midis
function calendrier(): ListeO {
  const L = liste(), w = COLS * PAS_C + 0.5, h = RANGS * PAS_C + 0.36, yc = 7.05 - ((RANGS - 1) * PAS_C) / 2;
  sol(L, 0, 3, 14, 9, "#B8743E", "parquet"); mur(L, [-6, -0.4], [6, -0.4], 11, { c: "#3E5FA8" }); for (let i = 0; i < 13; i++) bx(L, [-5.6 + i * 0.94, 5.4, -0.236], [0.1, 10.6, 0.02], "#4A6CB8", "papier", N, null, N, false);
  bx(L, [0, yc, -0.14], [w, h, 0.2], "#F6E3B4", "bois", N, null, N, "calendrier"); for (const s of [-1, 1]) { bx(L, [s * (w / 2 + 0.06), yc, -0.08], [0.16, h + 0.28, 0.34], "#8A5A34", "bois", N, null, N, false); bx(L, [0, yc + s * (h / 2 + 0.06), -0.08], [w + 0.28, 0.16, 0.34], "#8A5A34", "bois", N, null, N, false); }
  for (let i = 0; i < COLS * RANGS; i++) { const x = ((i % COLS) - (COLS - 1) / 2) * PAS_C, y = 7.05 - Math.floor(i / COLS) * PAS_C; cy(L, [x, y, -0.03], [0.8, 0.04, 0.8], i < 46 ? "#D8B878" : "#C8A468", "bois", [PI / 2, 0, 0], null, N, false); }
  pq(L, [0, yc + h / 2 + 0.78, -0.2], [1.15, 1.15], texHorloge("12:00"), { alpha: true });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) S(L, [s * (w / 2 + 0.5), yc + 2.4 - i * 1.6, 0.0], [0.2, 0.2, 0.2], "#FFD890", "lum", null, 1.5);
  bx(L, [0, 0.26, 0.1], [w + 0.6, 0.52, 0.8], "#8A5A34", "bois", N, null, N, "buffet"); etagere(L, repere([-4.6, 0, 0.1], 0), [1.3, 5, 0.5], 6, "#8A5A34", 7, 0.8); etagere(L, repere([4.6, 0, 0.1], 0), [1.3, 5, 0.5], 16, "#8A5A34", 7, 0.8);
  return L;
}
const VIDE = liste();
export const fixe = memoLieu((ou) => (({ cuisine, ville, fenetre: chambre, bain, bus, soir, chantier, pupille: () => chantier(true), calendrier }) as Record<string, () => ListeO>)[ou]?.() ?? VIDE);
export { ASSISE, CART, ES, porte };
