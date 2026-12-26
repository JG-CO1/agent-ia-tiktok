/**
 * Lieu « maison » : les décors fixes. Une maison de poupée ouverte vers la caméra (+z), en enfilade : la bibliothèque (seulement pour les fouilles), le salon, la cuisine jaune citron ;
 * derrière les vitres, le jardin, la pente, le mur du cimetière, l'arche et les cloches. À part : la chambre, et dehors le cimetière du socle. PUR.
 */
import { cadre, canape, chaise, etagere, fenetre, lampadaireSalon, lit, mur, nuance, pileLivres, plante, porte, repere, sol, tapis, type Ouverture } from "../../../atelier/decors";
import { bx, cy, fondre, liste, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { PI, alea, mel, tr, type V3 } from "../../../fleurs/poses";
import { BOIS, FER, PIERRE, PIERRE2, cimetiere, clocheBronze, photo } from "../../commun";
import { RATIO_ARCHE, texArche } from "../../toile";
import type { Ou } from "./coupe";
import { B, C, marmite, pelote, pot, tasse2, texFraises, vase } from "./objets";
import { texEnseigne, texJour } from "./toile";

// ------------------------------------------------------------------ Plan de la maison
/** Mur du fond (axe) ; plafond ; cloisons. */
export const ZM = -5.2, ZF = ZM + 0.15, HAUT = 11, X_BIB = -23.6, X_SAL = -14, X_CUI = -5, X_FIN = 6.4;
/** La table ronde de la cuisine : centre, rayon, hauteur ; les trois chaises (la troisième, au fond, toujours un peu tirée). */
export const TAB: V3 = [1.2, 0, 0.4], R_TAB = 1.5, H_TAB = 1.18, CH_MAMAN: V3 = [-0.9, 0, 0.4], CH_ENF: V3 = [3.08, 0, 0.4], CH_TROIS: V3 = [1.34, 0, -1.98], RY_TROIS = 0.16;
/** Sur la table : l'assiette de maman, celle de l'enfant, la troisième ; le gâteau. */
export const A_MAMAN: V3 = [0.2, H_TAB, -0.1], A_ENF: V3 = [2.2, H_TAB, 0.5], A_TROIS: V3 = [1.24, H_TAB, -0.5], A_GAT: V3 = [0.64, H_TAB, 1.0], E_GAT = 0.6, E_ASS = 0.8;
export const FEN_CUI: V3 = [1.5, 2.78, ZM], FEN_SAL: V3 = [-6.9, 2.78, ZM], FEN_BIB: V3 = [-15.6, 2.78, ZM], L_FEN = 2.8, H_FEN = 2.45;
export const BUFFET: V3 = [-3.1, 0, ZF + 0.42], CONFITURES: V3 = [-0.98, 0, ZF + 0.22], FOURNEAU: V3 = [4.05, 0, ZF + 0.46], APPUI = 1.6;
export const PORTE_X = -13.3, L_PORTE = 1.7, MANTEAU_X = -9.6, H_MANTEAU = 2.02, VASE: V3 = [-8.72, H_MANTEAU, ZF + 0.66], CHAT_F: V3 = [-10.15, H_MANTEAU, ZF + 0.5];
export const FAUTEUIL: V3 = [-7.7, 0, -1.1], RY_FAUT = -0.62;
export const COMPTOIR: V3 = [-19.2, 0, -1.5], H_COMPT = 1.3;
/** La chambre : le lit (tête au mur), la table de chevet, le fauteuil de maman, le mobile. */
export const LIT: V3 = [-0.5, 0, -1.95], H_LIT = 0.62, CHEVET: V3 = [1.34, 0, -3.55], H_CHEV = 1.0, CH_BER: V3 = [2.3, 0, -2.3], RY_BER = -1.2, MOBILE: V3 = [-0.35, 3.1, -1.6];

// ------------------------------------------------------------------ Derrière les vitres
/** Hauteur du terrain derrière la maison : jardin plat, pente, plateau du cimetière. */
export const Y_HAUT = 2.6, Z0_PENTE = -9, Z1_PENTE = -17;
export const yDehors = (z: number): number => (z >= ZM - 0.1 ? 0 : z >= Z0_PENTE ? 0 : z <= Z1_PENTE ? Y_HAUT : (Y_HAUT * (Z0_PENTE - z)) / (Z0_PENTE - Z1_PENTE));
/** Où est l'arche, vue de la maison, selon la pièce. */
export const archeDe = (ou: string): number => (ou.startsWith("salon") ? -12.2 : ou === "chambre" ? 5.6 : ou === "fouilles" ? -1.2 : 3.2);
/** Les cloches de la crête : [x, z, taille]. */
export const CRETE: V3[] = Array.from({ length: 34 }, (_, i) => [-34 + 1.75 * i + 0.7 * (alea(i * 3) - 0.5), -19.4 - 3.4 * alea(i * 7), 0.95 + 0.2 * alea(i * 5)] as V3);
export const H_CRETE = 2.35;
type Hors = "vert" | "gris" | "neige";
export const horsDe = (ou: string): Hors => (ou === "salon-hiver" || ou === "cuisine-neige" || ou === "dos" ? "neige" : ou === "fouilles" ? "gris" : "vert");
function jardin(L: ListeO, xa: number, h: Hors): void {
  const n = h === "neige", v = n ? "#EAF0F6" : h === "gris" ? "#7E8E58" : "#86AE58", k: Fam = n ? "neige" : "herbe", D = (p: V3, s: V3, c: string, f: Fam, r?: V3, nom: string | false = false) => bx(L, p, s, c, f, r, null, undefined, nom);
  D([-9, -0.17, -7.2], [62, 0.3, 3.7], v, k, undefined, "sol"); const a = Math.atan(Y_HAUT / (Z0_PENTE - Z1_PENTE)), l = Math.hypot(Y_HAUT, Z0_PENTE - Z1_PENTE);
  D([-9, Y_HAUT / 2 - 0.15 * Math.cos(a), (Z0_PENTE + Z1_PENTE) / 2 - 0.15 * Math.sin(a)], [62, 0.3, l + 0.1], nuance(v, 0.95), k, [a, 0, 0], "sol"); D([-9, Y_HAUT - 0.15, -37], [90, 0.3, 40], nuance(v, 0.9), k, undefined, "sol");
  // le chemin, le mur du cimetière, l'arche
  const g = n ? "#D8DEE4" : "#CBBE9E", M = tr(null, [xa, Y_HAUT, Z1_PENTE - 0.5]);
  for (let i = 0; i < 9; i++) { const u = i / 8, z = mel(-6.2, -17.6, u), x = xa + 0.55 * Math.sin(u * 5.2) * (1 - u); D([x, yDehors(z) + 0.012, z], [1.7, 0.03, 1.75], g, n ? "neige" : "platre", z < Z0_PENTE && z > Z1_PENTE ? [a, 0.2 * Math.cos(u * 5), 0] : [0, 0.2 * Math.cos(u * 5), 0]); }
  for (const [x0, x1] of [[-40, xa - 1.7], [xa + 1.7, 24]]) { D([(x0 + x1) / 2, Y_HAUT + 0.62, Z1_PENTE - 0.5], [x1 - x0, 1.3, 0.5], PIERRE2, "pierre"); D([(x0 + x1) / 2, Y_HAUT + 1.31, Z1_PENTE - 0.5], [x1 - x0, 0.14, 0.66], n ? "#F4F8FC" : PIERRE, n ? "neige" : "beton"); }
  for (const s of [-1, 1]) { B(L, [s * 1.6, 1.65, 0], [0.5, 3.3, 0.5], PIERRE2, M, "pierre"); B(L, [s * 1.6, 3.36, 0], [0.64, 0.16, 0.64], n ? "#F4F8FC" : PIERRE, M, n ? "neige" : "beton"); }
  B(L, [0, 3.2, 0], [2.9, 0.62, 0.1], "#1F1C1A", M, "tole"); pq(L, [0, 3.2, 0.06], [2.8, 2.8 / RATIO_ARCHE], texArche(), { M, rug: 0.5 }); for (const y of [2.84, 3.56]) B(L, [0, y, 0], [3.1, 0.08, 0.12], FER, M, "metal");
  // les tombes et leurs arceaux, au bord de la crête (les cloches bougent : `effets`)
  CRETE.forEach(([x, z, e], i) => { if (Math.abs(x - xa) < 1.9 && z > -20.5) return; D([x - 0.8 * e, Y_HAUT + 0.75 * e, z], [0.85 * e, 1.5 * e, 0.3], [PIERRE, "#8E867A", "#B4AC9C"][i % 3], "pierre"); if (n) D([x - 0.8 * e, Y_HAUT + 1.54 * e, z], [0.95 * e, 0.12, 0.4], "#F4F8FC", "neige"); D([x + 0.34 * e, Y_HAUT + 1.2 * e, z], [0.07, 2.4 * e, 0.07], FER, "metal"); D([x + 0.17 * e, Y_HAUT + 2.42 * e, z], [0.42 * e, 0.07, 0.07], FER, "metal"); });
  // cyprès, collines au loin
  for (const [x, z, t] of [[-31, -23, 7], [-22.4, -25, 8], [-14.8, -24, 6.6], [-6.4, -26, 8], [0.6, -25, 6.8], [7.4, -24, 8], [15, -25, 7]] as V3[]) for (let i = 0; i < 6; i++) { const u = i / 6; cy(L, [x, Y_HAUT + t * (u + 0.1), z], [mel(1.7, 0.4, u), t / 6 + 0.3, mel(1.7, 0.4, u)], n && i % 2 ? "#E4ECF2" : i % 2 ? "#33502C" : "#3E5E36", n && i % 2 ? "neige" : "herbe", undefined, null, undefined, false); }
  for (let i = 0; i < 7; i++) sp(L, [-62 + 20 * i, -2, -86 - 12 * alea(i)], [44, 19 + 9 * alea(i * 3), 24], n ? "#D2DEEA" : h === "gris" ? "#7C8878" : ["#8EAE72", "#7EA068"][i % 2], "sans");
  // les fleurs jaunes du jardin, la barrière, l'herbe
  if (!n) { for (let i = 0; i < 110; i++) { const x = -20 + 32 * alea(i * 3 + 5), z = -6 - 8.4 * alea(i * 7 + 1); if (Math.abs(x - xa) < 1.5) continue; const y = yDehors(z), t = 0.3 + 0.25 * alea(i); D([x, y + t / 2, z], [0.04, t, 0.04], "#5E8E3E", "herbe"); sp(L, [x, y + t, z], [0.2, 0.14, 0.2], h === "gris" ? ["#D8BC5A", "#C8C2B0"][i % 2] : ["#F7DC4A", "#F4A83A", "#FFFFFF", "#F7DC4A"][i % 4], "tissu"); } }
  for (let i = 0; i < 24; i++) { const x = -22 + 1.35 * i; if (Math.abs(x - xa) < 1.4) continue; D([x, 0.42, -8.9], [0.24, 0.85, 0.07], n ? "#DCE4EC" : "#F4EEDC", "bois"); if (n) D([x, 0.88, -8.9], [0.28, 0.08, 0.12], "#FFFFFF", "neige"); if (Math.abs(x + 0.67 - xa) > 1.9) D([x + 0.67, 0.55, -8.9], [1.35, 0.09, 0.05], n ? "#DCE4EC" : "#F4EEDC", "bois"); }
}
/** Les cloches de la crête : muettes, un frisson de vent ; `sauf` = celles qui sonnent (dessinées à part). */
export function clochesCrete(L: ListeO, T: number, xa: number, sauf = -1, vent = 0.5): void { CRETE.forEach(([x, z, e], i) => { if (i === sauf || (Math.abs(x - xa) < 1.9 && z > -20.5)) return; clocheBronze(L, [x, Y_HAUT + 2.38 * e, z], 0, 0.05 * vent * Math.sin(T * 1.3 + i * 1.9), 0.9 * e); }); }
export const pivotCrete = (i: number): V3 => [CRETE[i][0], Y_HAUT + 2.38 * CRETE[i][2], CRETE[i][1]];

// ------------------------------------------------------------------ Les murs
const dansBaie = (x: number, y: number, m = 0.12): boolean => ([[FEN_CUI[0], L_FEN], [FEN_SAL[0], 2.2], [FEN_BIB[0], 2.0]] as Array<[number, number]>).some(([c, l]) => Math.abs(x - c) < l / 2 + m && y > 1.55 - m && y < 4.0 + m) || (x > PORTE_X - m && x < PORTE_X + L_PORTE + m && y < 3.45);
/** Papier peint aux citrons : des disques et leurs feuilles, sur deux étages. */
function citrons(L: ListeO, x0: number, x1: number): void { for (let j = 0; j < 10; j++) for (let i = 0; i < Math.round((x1 - x0) / 0.95); i++) { const x = x0 + 0.5 + i * 0.95 + (j % 2 ? 0.47 : 0), y = 1.72 + j * 0.92; if (x > x1 - 0.25 || dansBaie(x, y) || Math.abs(y - 5.45) < 0.28) continue; C(L, [x, y, ZF + 0.008], [0.24, 0.016, 0.19], "#F0B92A", null, "papier", [PI / 2, 0.5, 0]); B(L, [x + 0.13, y + 0.12, ZF + 0.008], [0.15, 0.07, 0.014], "#8AA850", null, "papier", [0, 0, 0.7]); } }
function murFond(L: ListeO, x0: number, x1: number, c: string, ouv: Array<[number, number, number, number]>, bas: { h: number; c: string }): void {
  const o: Ouverture[] = ouv.map(([x, l, h, y]) => ({ d: x - l / 2 - x0, l, h, y: y || undefined })); mur(L, [x0, ZM], [x1, ZM], HAUT, { c, k: "platre", ouv: o, soubassement: { h: bas.h, c: bas.c, k: "bois" }, cadre: "#FBF6E8", plinthe: nuance(bas.c, 0.9) }); B(L, [(x0 + x1) / 2, 5.45, ZF + 0.02], [x1 - x0, 0.2, 0.1], "#FBF6E8", null, "bois");
  for (let i = 0; i < Math.round((x1 - x0) / 0.62); i++) { const x = x0 + 0.3 + i * 0.62; if (x > PORTE_X - 0.1 && x < PORTE_X + L_PORTE + 0.1) continue; B(L, [x, bas.h / 2 + 0.06, ZF + 0.045], [0.44, bas.h - 0.4, 0.03], nuance(bas.c, 0.94), null, "bois"); }
}
/** Cloison percée d'un passage, dans l'axe où l'on court. `z1` : jusqu'où elle vient vers nous. */
function cloison(L: ListeO, x: number, c: string, passage: boolean, z1 = 2.6): void {
  mur(L, [x, z1], [x, ZM + 0.15], HAUT, { c, k: "platre", ouv: passage ? [{ d: z1 + 2.3, l: 2.05, h: 3.6 }] : [], soubassement: { h: 1.25, c: "#F6F0E0", k: "bois" }, cadre: "#FBF6E8" }); B(L, [x, 5.5, z1], [0.34, HAUT, 0.06], "#FBF6E8", null, "bois");
}

// ------------------------------------------------------------------ La cuisine jaune citron
function cuisine(L: ListeO, o: { adulte: boolean }): void {
  sol(L, (X_CUI + X_FIN) / 2, 1.2, X_FIN - X_CUI, 13, "#F7EBC8", "carrelage"); for (let i = 0; i < 12; i++) for (let j = 0; j < 13; j++) if ((i + j) % 2) B(L, [X_CUI + 0.475 + i * 0.95, 0.004, -4.6 + j * 0.95], [0.92, 0.012, 0.92], "#EBC668", null, "carrelage");
  murFond(L, X_CUI, X_FIN, "#F9E48E", [[FEN_CUI[0], L_FEN, H_FEN, 1.55]], { h: 1.3, c: "#FCF6E4" }); citrons(L, X_CUI + 0.1, X_FIN);
  mur(L, [X_FIN, ZM], [X_FIN, 6.2], HAUT, { c: "#F9E48E", k: "platre", soubassement: { h: 1.3, c: "#FCF6E4", k: "bois" } });
  // la fenêtre : rideaux à carreaux, l'appui profond et ses pots de fleurs
  fenetre(L, FEN_CUI, 0, L_FEN, H_FEN, { rideau: "#FFFFFF" }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B(L, [FEN_CUI[0] + s * (1.62 - 0.14 * i), 1.45, ZF + 0.29], [0.16, 0.16, 0.1], "#F2C22E", null, "tissu"); B(L, [FEN_CUI[0], APPUI - 0.05, ZF + 0.2], [3.2, 0.1, 0.62], "#FBF6E8", null, "bois");
  for (const [x, c] of [[0.36, "#C86A3E"], [2.78, "#D88A4A"]] as Array<[number, string]>) { C(L, [x, APPUI + 0.14, ZF + 0.26], [0.32, 0.28, 0.32], c, null, "beton"); for (let i = 0; i < 6; i++) { const a = i * 1.05; B(L, [x + 0.08 * Math.cos(a), APPUI + 0.38, ZF + 0.26 + 0.08 * Math.sin(a)], [0.03, 0.26, 0.03], "#5E8E3E", null, "herbe"); sp(L, [x + 0.13 * Math.cos(a), APPUI + 0.52 + 0.05 * (i % 2), ZF + 0.26 + 0.12 * Math.sin(a)], [0.15, 0.12, 0.15], i % 2 ? "#F7DC4A" : "#F4A83A", "tissu"); } }
  // le buffet et ses tiroirs ; la vaisselle, tout par deux
  const M = repere(BUFFET), H = "#5E9A8A"; bx(L, [0, 0.76, 0], [2.5, 1.52, 0.8], H, "bois", undefined, M, undefined, "buffet"); bx(L, [0, 1.54, 0.02], [2.64, 0.09, 0.9], nuance(H, 1.2), "bois", undefined, M, undefined, "buffet"); bx(L, [0, 2.95, -0.34], [2.4, 2.7, 0.08], nuance(H, 0.8), "bois", undefined, M, undefined, "buffet");
  for (const s of [-1, 1]) B(L, [s * 1.18, 2.95, -0.16], [0.08, 2.7, 0.44], H, M, "bois"); for (const y of [2.42, 3.26, 4.28]) B(L, [0, y, -0.16], [2.4, 0.07, 0.44], nuance(H, 1.12), M, "bois");
  for (let i = 0; i < 6; i++) { const x = -1.0 + 0.4 * i; C(L, [x, 2.86, -0.2], [0.62, 0.04, 0.62], i % 2 ? "#F7DC4A" : "#FFFFFF", M, "lisse", [1.36, 0, 0]); C(L, [x, 2.87, -0.175], [0.4, 0.02, 0.4], i % 2 ? "#FFF6D0" : "#E8F0F4", M, "lisse", [1.36, 0, 0]); } for (let i = 0; i < 6; i++) tasse2(L, tr(M, [-0.95 + 0.38 * i, 3.3, -0.12], [0, 0.4, 0]), i < 2 ? "#F7DC4A" : i < 4 ? "#D8504A" : "#6A9AC8"); for (const [x, c] of [[-0.8, "#E8504A"], [-0.5, "#E8504A"], [0.5, "#F7DC4A"], [0.82, "#F7DC4A"]] as Array<[number, string]>) C(L, [x, 1.78, -0.1], [0.24, 0.4, 0.24], c, M, "lisse");
  // les confitures
  for (const [j, y] of [[0, 1.62], [1, 2.42], [2, 3.22]]) { B(L, [CONFITURES[0], y - 0.04, CONFITURES[2]], [1.36, 0.08, 0.46], BOIS, null, "bois"); for (const s of [-1, 1]) B(L, [CONFITURES[0] + s * 0.56, y - 0.18, CONFITURES[2] - 0.06], [0.07, 0.22, 0.3], BOIS, null, "bois"); for (let i = 0; i < 3; i++) pot(L, tr(null, [CONFITURES[0] - 0.42 + 0.42 * i, y, CONFITURES[2] + 0.02]), i + j, j === 1 && i === 1 ? texFraises() : undefined); }
  cy(L, [-0.95, 0.24, ZF + 0.42], [0.8, 0.48, 0.7], "#C8A050", "bois", undefined, null, undefined, "panier"); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.26 * Math.sqrt(i / 11); sp(L, [-0.95 + r * Math.cos(a), 0.52 + 0.08 * (i < 4 ? 1 : 0), ZF + 0.42 + r * Math.sin(a) * 0.85], [0.24, 0.2, 0.19], "#F7DC4A", "lisse", [0, a, 0]); }
  // le fourneau, l'évier, les casseroles pendues
  const F = repere(FOURNEAU); bx(L, [0, 0.64, 0], [1.5, 1.28, 0.9], "#F2EEE4", "lisse", undefined, F, undefined, "fourneau"); B(L, [0, 1.3, 0], [1.56, 0.06, 0.94], "#3A3634", F, "metal"); B(L, [0, 0.6, 0.46], [1.1, 0.66, 0.04], "#2E2A2A", F, "lisse"); B(L, [0, 0.6, 0.485], [0.86, 0.42, 0.02], "#F0A04A", F, "lum", undefined, 0.5); C(L, [0, 1.02, 0.52], [0.05, 1.1, 0.05], "#C8A050", F, "metal", [0, 0, PI / 2]); for (let i = 0; i < 4; i++) sp(L, [-0.48 + 0.32 * i, 1.17, 0.47], [0.12, 0.12, 0.08], "#D8504A", "lisse", undefined, F);
  marmite(L, tr(F, [-0.36, 1.33, -0.04]), "#D8504A", 0.86); marmite(L, tr(F, [0.4, 1.33, -0.1]), "#5E9A8A", 0.62); bx(L, [1.62, 0.64, 0], [1.66, 1.28, 0.9], H, "bois", undefined, F, undefined, "evier"); B(L, [1.62, 1.31, 0], [1.72, 0.07, 0.96], "#E8D4A8", F, "bois"); B(L, [1.72, 1.345, 0.02], [0.8, 0.02, 0.56], "#C8D0D4", F, "metal"); tube(L, [5.77, 1.35, ZF + 0.18], [5.77, 1.95, ZF + 0.18], 0.07, "#C8D0D4", "metal"); tube(L, [5.77, 1.93, ZF + 0.18], [5.77, 1.93, ZF + 0.5], 0.07, "#C8D0D4", "metal");
  B(L, [5.2, 3.05, ZF + 0.08], [2.0, 0.09, 0.1], BOIS, null, "bois"); for (let i = 0; i < 5; i++) { const x = 4.4 + 0.4 * i, d = 0.3 + 0.06 * (i % 3); B(L, [x, 2.86, ZF + 0.1], [0.05, 0.34, 0.03], "#8A5A34", null, "bois"); C(L, [x, 2.6 - d / 4, ZF + 0.12], [d, 0.1, d], i % 2 ? "#C8783A" : "#D8904A", null, "metal", [PI / 2, 0, 0]); }
  // le calendrier au 12 mars, entouré ; l'horloge
  B(L, [3.72, 3.15, ZF + 0.02], [0.96, 1.12, 0.04], "#FFFFFF", null, "papier"); pq(L, [3.72, 3.15, ZF + 0.045], [0.92, 1.07], texJour("MARS", "12", true), { rug: 0.8 }); C(L, [3.72, 3.74, ZF + 0.05], [0.09, 0.06, 0.09], "#C2452F", null, "lisse", [PI / 2, 0, 0]);
  // la table ronde, la nappe, les trois chaises : la troisième est toujours un peu tirée
  cy(L, [TAB[0], H_TAB - 0.07, TAB[2]], [R_TAB * 2, 0.12, R_TAB * 2], "#B07A44", "bois", undefined, null, undefined, "table"); C(L, [TAB[0], H_TAB - 0.005, TAB[2]], [R_TAB * 2 - 0.02, 0.012, R_TAB * 2 - 0.02], "#FFFDF4", null, "tissu"); for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI; B(L, [TAB[0] + (R_TAB - 0.03) * Math.sin(a), H_TAB - 0.12, TAB[2] + (R_TAB - 0.03) * Math.cos(a)], [0.36, 0.24, 0.05], i % 2 ? "#F7DC4A" : "#FFFDF4", null, "tissu", [0, a, 0]); }
  cy(L, [TAB[0], 0.52, TAB[2]], [0.34, 1.04, 0.34], "#9A6636", "bois", undefined, null, undefined, "pied de table"); C(L, [TAB[0], 0.06, TAB[2]], [1.3, 0.12, 1.3], "#9A6636", null, "bois");
  chaise(L, repere(CH_MAMAN, PI / 2), 0.46, "#D8904A", "bois", "#D8504A"); chaise(L, repere(CH_ENF, -PI / 2), 0.46, "#D8904A", "bois", "#5E9A8A"); chaise(L, repere(CH_TROIS, RY_TROIS), 0.46, "#D8904A", "bois", "#F7DC4A");
  tapis(L, [TAB[0], 0.012, TAB[2]], [5.6, 4.3], "#F4F0E2", "#E88A5A");
  if (o.adulte) { photo(L, tr(null, [-3.95, 1.98, ZF + 0.5], [-0.12, 0.35, 0]), 0.62); }
  // patères du mur de droite : deux torchons, deux maniques
  for (let i = 0; i < 4; i++) { sp(L, [X_FIN - 0.2, 2.5, -3.4 + 0.5 * i], [0.1, 0.1, 0.1], "#8A5A34", "bois"); B(L, [X_FIN - 0.19, 2.08, -3.4 + 0.5 * i], [0.05, 0.8, 0.38], i < 2 ? "#D8504A" : "#6A9AC8", null, "tissu"); }
}

/** Les six tiroirs du buffet, tirés de `k[i]` (0 fermé → 1). Colonne de gauche : 0, 2, 4. */
export function tiroirs(L: ListeO, k: number[]): void { const M = repere(BUFFET), H = "#5E9A8A"; for (let i = 0; i < 6; i++) { const x = i % 2 ? 0.6 : -0.6, y = 1.24 - 0.46 * Math.floor(i / 2), z = 0.42 + 0.42 * (k[i] ?? 0); B(L, [x, y, z], [1.1, 0.4, 0.05], nuance(H, 1.16), M, "bois"); for (const s of [-1, 1]) sp(L, [x + s * 0.26, y, z + 0.05], [0.09, 0.09, 0.08], "#E8C46A", "metal", undefined, M); if ((k[i] ?? 0) > 0.05) { for (const s of [-1, 1]) B(L, [x + s * 0.51, y - 0.02, z - 0.22], [0.04, 0.3, 0.44], nuance(H, 0.8), M, "bois"); B(L, [x, y - 0.16, z - 0.22], [1.02, 0.03, 0.44], "#D8C49A", M, "bois"); B(L, [x, y + 0.02, z - 0.24], [0.9, 0.24, 0.34], ["#F6F0E2", "#F7DC4A", "#FBF6E6"][i % 3], M, "tissu"); } } }

// ------------------------------------------------------------------ Le salon : la porte, la cheminée, le fauteuil
function salon(L: ListeO, o: { biblio: boolean; feu: boolean }): void {
  sol(L, (X_SAL + X_CUI) / 2, 1.2, X_CUI - X_SAL, 13, "#B98450", "parquet"); murFond(L, X_SAL, X_CUI, "#F2CFA2", [[PORTE_X + L_PORTE / 2, L_PORTE, 3.4, 0], [FEN_SAL[0], 2.2, H_FEN, 1.55]], { h: 1.25, c: "#F6F0E0" });
  for (let i = 0; i < 10; i++) { const x = X_SAL + 0.55 + i * 0.9; for (const [y0, y1] of [[1.3, 5.35], [5.55, 10.8]]) if (y0 > 5 || !(dansBaie(x, 2.6, 0.3) || (x > PORTE_X - 0.4 && x < PORTE_X + L_PORTE + 0.4))) B(L, [x, (y0 + y1) / 2, ZF + 0.006], [0.34, y1 - y0, 0.012], "#EBBE8A", null, "papier"); }
  fenetre(L, FEN_SAL, 0, 2.2, H_FEN, { rideau: "#D88A5A" }); B(L, [FEN_SAL[0], APPUI - 0.05, ZF + 0.16], [2.5, 0.1, 0.5], "#FBF6E8", null, "bois"); 
  // la cheminée, son manteau, le vase bleu recollé, les deux bougeoirs, le chat (il bouge : `effets`)
  const M = tr(null, [MANTEAU_X, 0, ZF]); for (const s of [-1, 1]) bx(L, [s * 0.98, 0.95, 0.36], [0.5, 1.9, 0.72], "#A8604A", "brique", undefined, M, undefined, "cheminee"); bx(L, [0, 1.62, 0.36], [1.5, 0.56, 0.72], "#A8604A", "brique", undefined, M, undefined, "cheminee"); B(L, [0, 0.7, 0.06], [1.5, 1.4, 0.1], "#2A2220", M, "brique"); B(L, [0, 0.06, 0.62], [2.7, 0.12, 1.2], "#8A8478", M, "pierre"); bx(L, [0, 1.96, 0.42], [2.8, 0.12, 0.92], "#8A5A34", "bois", undefined, M, undefined, "manteau"); B(L, [0, 7.0, 0.2], [2.0, 9.9, 0.4], "#F2CFA2", M, "platre"); for (const [x, r] of [[-0.3, 0.3], [0.25, -0.25], [0, 0.1]]) C(L, [x, 0.24 + 0.1 * (r > 0.2 ? 1 : 0), 0.34], [0.2, 0.9, 0.2], "#5A3E28", M, "bois", [PI / 2, 0.4, PI / 2 + r]);
  if (!o.feu) for (let i = 0; i < 5; i++) sp(L, [-0.3 + 0.15 * i, 0.16, 0.4], [0.2, 0.1, 0.2], "#8A8480", "platre", undefined, M);
  for (const x of [-10.72, -8.44]) { C(L, [x, H_MANTEAU + 0.05, ZF + 0.42], [0.26, 0.1, 0.26], "#C09A48", null, "metal"); C(L, [x, H_MANTEAU + 0.32, ZF + 0.42], [0.11, 0.46, 0.11], "#FBF6E6", null, "lisse"); } if (!o.biblio) vase(L, tr(null, VASE));
  B(L, [0, 3.5, 0.43], [1.66, 1.36, 0.05], "#8A5A34", M, "bois"); B(L, [0, 3.5, 0.46], [1.44, 1.14, 0.03], "#CFE4EE", M, "papier"); sp(L, [0.0, 3.24, 0.48], [1.2, 0.5, 0.03], "#86AE58", "papier", undefined, M); B(L, [0.2, 3.42, 0.5], [0.42, 0.34, 0.02], "#F6ECD4", M, "papier"); B(L, [0.2, 3.62, 0.5], [0.36, 0.36, 0.02], "#B4583A", M, "papier", [0, 0, 0.785]); B(L, [-0.36, 3.6, 0.5], [0.07, 0.3, 0.02], "#6A6660", M, "papier"); B(L, [-0.1, 3.6, 0.5], [0.07, 0.3, 0.02], "#6A6660", M, "papier"); B(L, [-0.23, 3.76, 0.5], [0.4, 0.09, 0.02], "#6A6660", M, "papier");
  // le fauteuil, la lampe, le tapis, la corbeille de laine, la tablette et ses deux tasses
  canape(L, o.biblio ? repere([-12.5, 0, 1.4], 0.9) : repere(FAUTEUIL, RY_FAUT), 1.8, "#5E8E86", 0.5, []); tapis(L, [-9.5, 0.01, -0.5], [5.0, 3.4], "#C8604A", "#F2DDB4"); lampadaireSalon(L, [-5.95, 0, -0.5], o.feu ? 1 : 0.3); cy(L, [-6.1, 0.24, -1.9], [0.7, 0.48, 0.7], "#C8A050", "bois", undefined, null, undefined, "corbeille"); for (const [x, y, z, c] of [[-6.24, 0.56, -1.9, "#C8302E"], [-5.96, 0.55, -1.76, "#C9CACE"], [-6.06, 0.58, -2.06, "#C8302E"]] as Array<[number, number, number, string]>) pelote(L, [x, y, z], 0.17, 0.3 + x, c);
  // patères près de la porte : deux manteaux d'enfant, deux écharpes ; le calendrier du dimanche ; le paillasson
  B(L, [-11.12, 2.62, ZF + 0.05], [0.8, 0.12, 0.08], BOIS, null, "bois"); for (const [x, c, h] of [[-11.34, "#4E7FA8", 1.1], [-10.98, "#C9CACE", 0.9]] as Array<[number, string, number]>) { sp(L, [x, 2.62, ZF + 0.14], [0.09, 0.09, 0.12], "#C8A050", "metal"); B(L, [x, 2.56 - h / 2, ZF + 0.17], [0.32, h, 0.16], c, null, "laine"); }
  B(L, [-13.68, 2.9, ZF + 0.02], [0.52, 0.62, 0.03], "#FFFFFF", null, "papier"); pq(L, [-13.68, 2.9, ZF + 0.04], [0.5, 0.58], texJour("DIMANCHE", "18"), { rug: 0.8 }); B(L, [PORTE_X + L_PORTE / 2, 0.02, ZF + 0.75], [1.5, 0.04, 0.9], "#8A6A3E", null, "laine"); for (const s of [-1, 1]) B(L, [PORTE_X + L_PORTE / 2 + s * 0.5, 0.044, ZF + 0.75], [0.06, 0.01, 0.8], "#D8504A", null, "laine");
  if (!o.biblio) { etagere(L, repere([-13.62, 0, -0.2], PI / 2), [2.2, 3.2, 0.5], 11, "#8A5E36", 4); plante(L, [-13.4, 0, 1.8], 1.8, 0, "#C86A3E", 4); }
}
/** La porte d'entrée (elle s'ouvre : `mobile`). `k` 0 fermée → 1. */
export const porteEntree = (L: ListeO, k: number): void => { porte(L, [PORTE_X, 0, ZM + 0.05], 0, -1.62 * k, { l: L_PORTE, h: 3.36, c: "#5A8A6A", vitre: false }); };

// ------------------------------------------------------------------ La bibliothèque
function bibliotheque(L: ListeO): void {
  sol(L, (X_BIB + X_SAL) / 2, 1.2, X_SAL - X_BIB, 13, "#7A5232", "parquet"); murFond(L, X_BIB, X_SAL, "#4E7A66", [[FEN_BIB[0], 2.0, H_FEN, 1.55]], { h: 1.25, c: "#6A4A30" }); mur(L, [X_BIB, 6.2], [X_BIB, ZM], HAUT, { c: "#4E7A66", k: "platre", soubassement: { h: 1.25, c: "#6A4A30", k: "bois" } });
  fenetre(L, FEN_BIB, 0, 2.0, H_FEN, { rideau: "#8A3A3A" }); for (let i = 0; i < 3; i++) etagere(L, repere([-22.45 + 2.04 * i, 0, ZF + 0.32]), [2.0, 4.1, 0.6], 30 + i * 13, "#6E4A2C", 6, 0.93); for (let i = 0; i < 2; i++) etagere(L, repere([X_BIB + 0.5, 0, -2.6 + 2.3 * i], PI / 2), [2.2, 4.1, 0.6], 80 + i * 9, "#6E4A2C", 6, 0.93);
  B(L, [-20.4, 4.82, ZF + 0.12], [4.3, 0.92, 0.12], "#D8B45A", null, "bois"); pq(L, [-20.4, 4.82, ZF + 0.19], [4.16, 0.8], texEnseigne("BIBLIOTHÈQUE"), { rug: 0.6 });
  bx(L, [COMPTOIR[0], H_COMPT / 2, COMPTOIR[2]], [0.86, H_COMPT, 2.3], "#7A4A2A", "bois", undefined, null, undefined, "comptoir"); bx(L, [COMPTOIR[0], H_COMPT - 0.03, COMPTOIR[2]], [1.04, 0.1, 2.5], "#9A6236", "bois", undefined, null, undefined, "comptoir"); for (let i = 0; i < 3; i++) B(L, [COMPTOIR[0], 0.66, COMPTOIR[2] - 0.72 + 0.72 * i], [0.9, 0.8, 0.52], "#8A5632", null, "bois");
  // lampe verte, tampon, piles de livres, échelle
  const Q = tr(null, [COMPTOIR[0] - 0.08, H_COMPT + 0.02, COMPTOIR[2] - 0.92]); C(L, [0, 0.03, 0], [0.3, 0.06, 0.3], "#C8A050", Q, "metal"); C(L, [0, 0.3, 0], [0.05, 0.54, 0.05], "#C8A050", Q, "metal"); C(L, [0, 0.6, 0], [0.24, 0.56, 0.24], "#3E9A6A", Q, "lum", [PI / 2, 0, 0], 0.7); pileLivres(L, [COMPTOIR[0] + 0.1, H_COMPT + 0.02, COMPTOIR[2] + 0.95], 5, 7);
  for (const s of [-1, 1]) B(L, [-17.95 + s * 0.3, 2.0, -4.15], [0.09, 4.2, 0.1], "#A87844", null, "bois", [-0.16, 0, 0]); for (let i = 0; i < 8; i++) B(L, [-17.95, 0.4 + 0.48 * i, -3.9 - 0.077 * i], [0.6, 0.08, 0.1], "#A87844", null, "bois"); pileLivres(L, [-22.6, 0, 2.6], 9, 3); pileLivres(L, [-21.9, 0, 3.0], 6, 5); tapis(L, [-17.2, 0.01, 0.4], [4.4, 2.6], "#8A3A3A", "#D8B45A");
}

// ------------------------------------------------------------------ La chambre, la nuit
function chambre(L: ListeO): void {
  const Z = -4.35, X = 5.7; sol(L, 0, 1.4, 2 * X, 12, "#9A6E46", "parquet"); mur(L, [-X, Z], [X, Z], HAUT, { c: "#7E96C8", k: "platre", ouv: [{ d: X + 2.65, l: 2.2, h: 2.3, y: 1.6 }], soubassement: { h: 1.2, c: "#E8E4DC", k: "bois" }, cadre: "#F2EEE4" }); for (const s of [-1, 1]) mur(L, s < 0 ? [-X, 6] : [X, Z], s < 0 ? [-X, Z] : [X, 6], HAUT, { c: "#7E96C8", k: "platre", soubassement: { h: 1.2, c: "#E8E4DC", k: "bois" } }); B(L, [0, 5.4, Z + 0.18], [2 * X, 0.18, 0.1], "#F2EEE4", null, "bois");
  for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) { const x = -5.3 + i * 0.96 + (j % 2 ? 0.48 : 0), y = 1.65 + j * 0.95; if (x > 5.4 || (x > 2.4 && x < 5.1 && y > 1.4 && y < 4.1) || Math.abs(y - 5.4) < 0.24) continue; B(L, [x, y, Z + 0.158], [0.13, 0.13, 0.014], "#F2E2A8", null, "papier", [0, 0, 0.785]); }
  fenetre(L, [3.75, 2.75, Z], 0, 2.2, 2.3, { rideau: "#F2E2A8" });
  // le lit de l'enfant, son oreiller calé ; l'ours et son jumeau
  lit(L, repere(LIT), [2.2, 4.4], "#B07A44", "#FFFFFF", "#5E86C0", H_LIT); for (let i = 0; i < 6; i++) sp(L, [LIT[0] - 0.8 + 0.32 * i, H_LIT + 0.13, LIT[2] + 0.9 + 0.5 * (i % 2)], [0.2, 0.05, 0.2], "#F2E2A8", "tissu");
  for (const [z, c] of [[-0.35, "#B8804A"], [0.45, "#B8804A"]] as Array<[number, string]>) { const p: V3 = [LIT[0] - 0.82, H_LIT + 0.12, LIT[2] + z]; sp(L, [p[0], p[1] + 0.2, p[2]], [0.34, 0.4, 0.3], c, "laine"); sp(L, [p[0], p[1] + 0.5, p[2]], [0.32, 0.3, 0.3], c, "laine"); for (const s of [-1, 1]) { sp(L, [p[0] + s * 0.13, p[1] + 0.64, p[2]], [0.13, 0.13, 0.08], c, "laine"); sp(L, [p[0] + s * 0.2, p[1] + 0.22, p[2] + 0.1], [0.12, 0.26, 0.12], c, "laine"); sp(L, [p[0] + s * 0.06, p[1] + 0.53, p[2] + 0.145], [0.035, 0.04, 0.03], "#1E1A1C", "lisse"); } }
  // chevet, chaise, commode, tapis, étagère
  bx(L, [CHEVET[0], H_CHEV / 2, CHEVET[2]], [0.95, H_CHEV, 0.86], "#B07A44", "bois", undefined, null, undefined, "chevet"); B(L, [CHEVET[0], 0.68, CHEVET[2] + 0.44], [0.76, 0.3, 0.03], "#C89054", null, "bois"); sp(L, [CHEVET[0], 0.68, CHEVET[2] + 0.48], [0.09, 0.09, 0.07], "#C8A050", "metal"); chaise(L, repere(CH_BER, RY_BER), 0.46, "#D8904A", "bois", "#D8504A"); tapis(L, [0.9, 0.01, 1.4], [5.4, 3.0], "#E8C46A", "#FBF2D8");
  etagere(L, repere([-4.55, 0, Z + 0.45]), [1.9, 2.6, 0.56], 21, "#B07A44", 3, 0.8); cy(L, [-4.9, 2.86, Z + 0.45], [0.5, 0.5, 0.5], "#D8504A", "lisse", undefined, null, undefined, false); sp(L, [-4.2, 2.86, Z + 0.45], [0.46, 0.46, 0.46], "#5E9A8A", "lisse"); for (const [x, z, c] of [[-2.9, 1.7, "#D8504A"], [-2.55, 1.9, "#D8504A"], [-3.3, 1.1, "#F7DC4A"]] as Array<[number, number, string]>) B(L, [x, 0.17, z], [0.3, 0.3, 0.3], c, null, "bois", [0, x, 0]);
}

// ------------------------------------------------------------------ Assemblage
const memo = new Map<string, ListeO>();
export function fixe(ou: string): ListeO { let L = memo.get(ou); if (!L) memo.set(ou, (L = construire(ou as Ou))); return L; }
function construire(o: Ou): ListeO {
  if (o === "dehors") return cimetiere({ saison: "printemps", maman: false }); if (o === "dehors-hiver") return cimetiere({ saison: "hiver" });
  const L = liste(), xa = archeDe(o), h = horsDe(o); if (o === "chambre") { const Q = liste(); jardin(Q, xa, "vert"); fondre(L, Q); chambre(L); return L; }
  const bib = o === "fouilles"; jardin(L, xa, h); if (!bib) tiroirs(L, []); cuisine(L, { adulte: o === "cuisine-moi" || h === "neige" || bib }); salon(L, { biblio: bib, feu: o === "salon-hiver" }); cloison(L, X_CUI, "#F9E48E", true); if (bib) { bibliotheque(L); cloison(L, X_SAL, "#4E7A66", true); } else cloison(L, X_SAL, "#F2CFA2", false, 6.2);
  if (o === "dos") { // la maison vue du jardin : crépi, volets jaunes, neige sur l'appui ; au fond de la cuisine, le quatrième mur
    B(L, [(X_CUI + X_FIN) / 2, 0.5, ZM - 0.2], [X_FIN - X_CUI + 8, 1.0, 0.12], "#B4A890", null, "pierre"); for (const [x0, x1, y0, y1] of [[-13, 0.02, 0.95, HAUT], [2.98, 10.5, 0.95, HAUT], [0.02, 2.98, 0.95, 1.5], [0.02, 2.98, 4.05, HAUT]]) B(L, [(x0 + x1) / 2, (y0 + y1) / 2, ZM - 0.2], [x1 - x0, y1 - y0, 0.1], "#F6ECD4", null, "platre");
    for (const s of [-1, 1]) { B(L, [FEN_CUI[0] + s * 2.2, FEN_CUI[1], ZM - 0.3], [1.3, 2.6, 0.1], "#E8C13A", null, "bois"); for (let i = 0; i < 8; i++) B(L, [FEN_CUI[0] + s * 2.2, FEN_CUI[1] - 1.05 + 0.3 * i, ZM - 0.37], [1.08, 0.08, 0.04], "#CBA428", null, "bois"); } B(L, [FEN_CUI[0], 1.46, ZM - 0.42], [3.3, 0.14, 0.5], "#D8D0C0", null, "pierre"); B(L, [FEN_CUI[0], 1.58, ZM - 0.44], [3.3, 0.13, 0.46], "#F8FBFE", null, "neige"); B(L, [FEN_CUI[0], 4.2, ZM - 0.4], [3.4, 0.16, 0.4], "#F8FBFE", null, "neige");
    mur(L, [X_FIN, 6.0], [X_CUI, 6.0], HAUT, { c: "#F9E48E", k: "platre", soubassement: { h: 1.3, c: "#FCF6E4", k: "bois" } }); etagere(L, repere([-2.6, 0, 5.6], PI), [2.4, 3.4, 0.5], 5, "#8A5E36", 4); cadre(L, [3.2, 2.9, 5.83], PI, [1.2, 1.4], texJour("MARS", "12", true), "#8A5A34");
  }
  return L;
}
