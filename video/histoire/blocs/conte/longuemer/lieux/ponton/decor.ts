/**
 * Lieu « ponton » : décors FIXES, un par variante. PUR. Le ponton part de la plage (z = 8,4) et s'avance au large (z = −24), à x = −26 ; six places de bateau, trois de chaque côté.
 * La maison du petit prend la place d'UNE façade de la ville (x de −30,8 à −23,9) : sa chambre est à l'étage, sa fenêtre est un vrai trou dans le mur ; on voit le même
 * port du dedans et du dehors.
 */
import { cadre, commode, etagere, lit, mur, repere, tapis } from "../../../atelier/decors";
import { bx, cable, cy, fondre, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type V3 } from "../../../fleurs/poses";
import { Y_PROM, plage, ville } from "../../commun";
import type { Ou } from "./coupe";
import { barque, placer } from "./barque";
import { RATIO_PAPA, texDessin, texPapa } from "./toile";

export const PX = -26, XO = PX - 1.7, XE = PX + 1.7, YD = 1.3, Z0 = 8.4, ZB = -24;
/** Les six places : la jaune est la dernière, au bout, à l'est. */
export const PLACES: Array<[number, number]> = [[XO - 1.55, -3.2], [XO - 1.55, -11.4], [XO - 1.55, -19.6], [XE + 1.55, -3.2], [XE + 1.55, -11.4]];
export const PLACE_J: [number, number] = [XE + 1.32, -19.6];
/** Les cinq autres bateaux du port, plus grands que le jaune, avec un mât. */
export const COQUES = [{ c: "#2E6AA8", bas: "#1E2A4C", liston: "#F4F0E4" }, { c: "#F4F0E4", bas: "#2E5A8A", liston: "#2E5A8A" }, { c: "#3E8A6A", bas: "#22403A", liston: "#F4F0E4" }, { c: "#C2452F", bas: "#3A2430", liston: "#F4E8C8" }, { c: "#6A7AA8", bas: "#2A3048", liston: "#F4E8C8" }] as const;
export const E_GROS = 1.24;

// ------------------------------------------------------------------ La chambre (à l'étage de la maison)
export const XM = -27.34, LM = 6.94, YC = 5.75, HC = 3.25, ZM = 30, FEN = { x: XM, l: 2.3, y0: YC + 0.92, h: 1.98 }, ZV = 30.16;
const FOND_CH = 35.2;
/** Le marchepied sous la fenêtre et le coffre où il s'assoit : [x, 0, z, hauteur]. */
export const MARCHE = [XM - 0.3, 0, 30.86, 0.3] as const, COFFRE = [XM - 0.35, 0, 32.3, 0.27] as const;

const memo = new Map<string, ListeO>();
const garder = (cle: string, f: (L: ListeO) => void): ListeO => { let L = memo.get(cle); if (!L) { L = liste(); f(L); memo.set(cle, L); } return L; };

// ------------------------------------------------------------------ Le ponton
const BOIS = ["#A8825A", "#9A744C", "#B08C64", "#A07A54", "#8E6A46"];
/** Pieux : [x, z] ; ceux de l'est servent d'amarres. */
export const PIEUX: Array<[number, number]> = Array.from({ length: 9 }, (_, i) => 7.4 - i * 3.9).flatMap((z) => [[XO - 0.12, z], [XE + 0.12, z]] as Array<[number, number]>);
function ponton(L: ListeO): void {
  const n = Math.round((Z0 - ZB) / 0.54);
  for (let i = 0; i < n; i++) { const z = Z0 - (i + 0.5) * ((Z0 - ZB) / n), l = 3.4 + 0.1 * (alea(i * 7) - 0.5); bx(L, [PX + 0.05 * (alea(i * 3) - 0.5), YD - 0.055, z], [l, 0.11, 0.5], BOIS[Math.floor(alea(i * 5) * 5)], "bois", [0, 0.012 * (alea(i) - 0.5), 0], null, undefined, "ponton"); }
  bx(L, [PX, YD - 0.1, (Z0 + ZB) / 2], [3.2, 0.06, Z0 - ZB - 0.1], "#4E3824", "bois", undefined, null, undefined, "ponton"); // l'ombre entre les planches, et un sol sans trou
  for (const s of [-1, 1]) bx(L, [PX + s * 1.25, YD - 0.24, (Z0 + ZB) / 2], [0.22, 0.26, Z0 - ZB - 0.2], "#6A4A30", "bois", undefined, null, undefined, false);
  for (let i = 0; i < 9; i++) bx(L, [PX, YD - 0.42, 7.4 - i * 3.9], [3.7, 0.16, 0.2], "#5E4028", "bois", undefined, null, undefined, false);
  bx(L, [PX, YD - 0.16, ZB + 0.02], [3.5, 0.3, 0.12], "#6A4A30", "bois", undefined, null, undefined, false);
  PIEUX.forEach(([x, z], i) => { const h = YD + 0.5 + 0.18 * alea(i * 3); cy(L, [x, (h - 3) / 2, z], [0.34, h + 3, 0.34], "#6E5036", "bois", undefined, null, undefined, "pieu"); cy(L, [x, h + 0.02, z], [0.37, 0.07, 0.37], "#F0E8D4", "bois", undefined, null, undefined, false); cy(L, [x, 0.25, z], [0.36, 0.5, 0.36], "#3A4436", "bois", undefined, null, undefined, false); if (i % 2 === 0 && i < 16) cable(L, [x, YD + 0.42, z], [x, YD + 0.42, z - 3.9], 0.16, 0.05, "#D8C49A"); });
  for (let i = 0; i < 3; i++) bx(L, [PX, (YD * (3 - i)) / 4 + 0.16 - 0.2, Z0 + 0.24 + i * 0.46], [2.6, (YD * (3 - i)) / 4 + 0.36, 0.48], "#9A744C", "bois", undefined, null, undefined, "marche");
}
/** Ce que les pêcheurs laissent traîner. Le bout du ponton (z < −15) reste libre : c'est là qu'on joue. */
function vie(L: ListeO): void {
  for (const [x, z, y, r] of [[XO + 0.45, 3.0, 0, 0.1], [XO + 0.45, 1.9, 0, -0.06], [XO + 0.5, 2.5, 0.52, 0.2], [XE - 0.42, -6.9, 0, 0.12]]) { // casiers
    const M = repere([x, YD + y, z], r); for (const a of [-0.38, 0, 0.38]) for (const [p, s] of [[[0, 0.03, a], [0.76, 0.06, 0.05]], [[0, 0.49, a], [0.6, 0.05, 0.05]], [[-0.36, 0.26, a], [0.05, 0.46, 0.05]], [[0.36, 0.26, a], [0.05, 0.46, 0.05]]] as Array<[V3, V3]>) bx(L, p, s, "#8E6A46", "bois", undefined, M, undefined, false);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) tube(L, [x + s * 0.36, YD + y + 0.1 + i * 0.09, z - 0.4], [x + s * 0.36, YD + y + 0.1 + i * 0.09, z + 0.4], 0.018, "#4E7A6A"); bx(L, [0, 0.26, 0], [0.68, 0.46, 0.76], "#4E6A5A", "verre", undefined, M, undefined, "casier");
  }
  const col = ["#D8343A", "#F4F0E4", "#E8703A"]; for (let i = 0; i < 6; i++) sp(L, [XO - 0.12 + 0.12 * (i % 2), YD + 0.12 - 0.2 * Math.floor(i / 2), -0.4 + 0.28 * (i % 3) - 0.3], [0.28, 0.36, 0.28], col[i % 3], "lisse"); // flotteurs pendus au pieu
  for (const [x, z] of [[XE - 0.45, 5.2], [XO + 0.55, -9.4]]) for (let i = 0; i < 4; i++) cy(L, [x, YD + 0.04 + i * 0.07, z], [0.62 - 0.06 * i, 0.075, 0.62 - 0.06 * i], i % 2 ? "#D8C49A" : "#C8B084", "laine", undefined, null, undefined, false); // cordages lovés
  const [bx0, bz] = [XE + 0.12, -4.3]; for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; bx(L, [bx0 - 0.2, YD + 0.22 + 0.27 * Math.cos(a), bz + 0.27 * Math.sin(a)], [0.12, 0.13, 0.16], i % 3 === 0 ? "#F4F0E4" : "#D8343A", "lisse", [a, 0, 0], null, undefined, false); } // bouée
  cy(L, [XE - 0.5, YD + 0.16, 1.0], [0.36, 0.32, 0.36], "#8A9098", "metal", undefined, null, undefined, "seau");
  for (const [x, z, c] of [[XO - 0.12, -23.8, COQUES[2].c], [XO - 0.12, -16, COQUES[1].c], [XO - 0.12, -8.2, COQUES[0].c], [XE + 0.12, -8.2, COQUES[3].c], [XE + 0.12, -16, COQUES[4].c]] as Array<[number, number, string]>) cy(L, [x, YD + 0.36, z], [0.4, 0.2, 0.4], c, "lisse", undefined, null, undefined, false); // chaque place a sa couleur
  cy(L, [XE + 0.12, YD + 0.36, -23.8], [0.4, 0.24, 0.4], "#F2C21E", "lisse", undefined, null, undefined, false);
  // la place du jaune : la planche peinte par le petit, clouée au pieu
  const M = repere([XE - 0.02, YD + 0.98, -19.9], -0.52); cy(L, [XE + 0.12, YD + 0.5, -19.9], [0.3, 1.6, 0.3], "#6E5036", "bois", undefined, null, undefined, "pieu"); bx(L, [0, 0, 0.06], [1.02, 0.66, 0.06], "#8E6A46", "bois", [0, 0, 0.04], M, undefined, false); pq(L, [0, 0, 0.095], [0.98, 0.98 * RATIO_PAPA], texPapa(), { r: [0, 0, 0.04], M, rug: 0.8 });
}
/** La grève autour du ponton : barques tirées au sec, algues, galets, filets qui sèchent. */
function greve(L: ListeO): void {
  for (const [x, z, r, i] of [[-34.5, 9.2, 0.18, 1], [-38.6, 10.4, -0.1, 3], [-13.2, 11.4, 0.25, 0]]) placer(L, (() => { const B = liste(); barque(B, tr(null, [0, 0, 0]), { ...COQUES[i] }); return B; })(), tr(null, [x, 0.05 * z + 0.42, z], [-0.05, r, 0.07], 1.05, "YXZ"));
  for (let i = 0; i < 46; i++) { const x = -40 + 30 * alea(i * 3), z = 2.6 + 8 * alea(i * 7); if (Math.abs(x + 20.4) < 3.6 && z > 2) continue; sp(L, [x, 0.05 * z + 0.02, z], [0.16 + 0.24 * alea(i), 0.1 + 0.1 * alea(i * 5), 0.14 + 0.2 * alea(i * 9)], ["#8E8A84", "#A8A29A", "#6E6A66"][i % 3], "pierre"); }
  for (let i = 0; i < 26; i++) { const x = -40 + 28 * alea(i * 11); bx(L, [x, 0.17, 2.7 + 0.8 * Math.sin(x * 0.7)], [0.5, 0.05, 0.14], ["#3E5A3A", "#5A4A2A"][i % 2], "herbe", [0, alea(i) * 3, 0], null, undefined, false); }
  for (const x of [-32.6, -30.0]) cy(L, [x, 1.35, 13.6], [0.12, 1.9, 0.12], "#8E6A46", "bois", undefined, null, undefined, "piquet"); for (let j = 0; j < 5; j++) cable(L, [-32.6, 2.2 - 0.3 * j, 13.6], [-30.0, 2.2 - 0.3 * j, 13.6], 0.16 + 0.03 * j, 0.025, "#4E7A8A"); for (let i = 1; i < 11; i++) tube(L, [-32.6 + i * 0.236, 2.05 - 0.05 * Math.sin((i / 11) * PI) * 6 * 0.4, 13.6], [-32.6 + i * 0.236, 0.85, 13.6], 0.02, "#4E7A8A");
}

// ------------------------------------------------------------------ La maison du petit
const MUR = "#F6EBD2", VOLET = "#3E6E9A", TUILE = "#B4583A";
function fleurs(L: ListeO, x: number, y: number, z: number, l: number, g: number): void { bx(L, [x, y, z], [l, 0.22, 0.28], "#8A5A36", "bois", undefined, null, undefined, false); const n = Math.round(l / 0.15); for (let i = 0; i < n; i++) { const u = x - l / 2 + 0.08 + (i * (l - 0.16)) / (n - 1), h = 0.1 + 0.12 * alea(i * 9 + g); bx(L, [u, y + 0.13 + h / 2, z], [0.05, h, 0.05], "#4E8E3E", "herbe", undefined, null, undefined, false); sp(L, [u, y + 0.16 + h, z - 0.04 * (i % 2)], [0.16, 0.15, 0.16], ["#E0506A", "#F2C21E", "#F4F2EC"][(i + g) % 3], "tissu"); } }
function maisonPetit(L: ListeO): void {
  const x0 = XM - LM / 2, x1 = XM + LM / 2, y1 = YC + HC, zf = 37.8, f0 = FEN.x - FEN.l / 2, f1 = FEN.x + FEN.l / 2, B = (p: V3, s: V3, c: string, k: "platre" | "bois" | "pierre" | "lisse" | "brique" = "platre", nom: string | false = false, r?: V3) => bx(L, p, s, c, k, r, null, undefined, nom);
  B([XM, (Y_PROM + YC) / 2 - 0.05, (ZM + zf) / 2], [LM, YC - Y_PROM - 0.1, zf - ZM], MUR, "platre", "maison"); B([XM, Y_PROM + 0.35, (ZM + zf) / 2], [LM + 0.06, 0.7, zf - ZM + 0.06], "#C8B898", "pierre");
  // la façade de l'étage, percée
  const zm = ZM + 0.16, ep = 0.32; B([(x0 + f0) / 2, YC + HC / 2, zm], [f0 - x0, HC, ep], MUR, "platre", "maison"); B([(f1 + x1) / 2, YC + HC / 2, zm], [x1 - f1, HC, ep], MUR, "platre", "maison"); B([FEN.x, (YC + FEN.y0) / 2, zm], [FEN.l, FEN.y0 - YC, ep], MUR, "platre", "appui"); B([FEN.x, (FEN.y0 + FEN.h + y1) / 2, zm], [FEN.l, y1 - FEN.y0 - FEN.h, ep], MUR, "platre", "maison");
  for (const x of [x0 + 0.14, x1 - 0.14]) B([x, YC + HC / 2, (ZM + zf) / 2 + 0.16], [0.28, HC, zf - ZM - 0.32], MUR, "platre", "maison"); B([XM, YC + HC / 2, FOND_CH + 0.15], [LM - 0.5, HC, 0.3], "#E8D8B8", "platre", "maison"); B([XM, YC + HC / 2, zf - 0.1], [LM, HC, 0.2], MUR, "platre", "maison");
  B([XM, YC - 0.05, (ZM + FOND_CH) / 2 + 0.1], [LM - 0.5, 0.1, FOND_CH - ZM], "#B98B58", "bois", "plancher"); B([XM, y1 + 0.05, (ZM + zf) / 2], [LM, 0.12, zf - ZM], "#F2ECDC", "platre", "plafond");
  const pr = (zf - ZM) / 2 + 0.45, pente = 0.62; for (const s of [-1, 1]) { B([XM, y1 + 0.1 + (pr / 2) * Math.tan(pente), (ZM + zf) / 2 + (s * pr) / 2], [LM + 0.5, 0.2, pr / Math.cos(pente)], TUILE, "brique", false, [s * pente, 0, 0]); for (let i = 0; i < 7; i++) B([XM, y1 + 0.24 + pr * Math.tan(pente) * (1 - (i + 0.5) / 7), (ZM + zf) / 2 + s * pr * ((i + 0.5) / 7)], [LM + 0.52, 0.06, 0.12], "#8E4A36", "brique", false, [s * pente, 0, 0]); }
  for (let i = 0; i < 6; i++) for (const x of [x0 + 0.15, x1 - 0.15]) B([x, y1 + 0.2 + i * 0.42, (ZM + zf) / 2], [0.26, 0.46, (zf - ZM) * (1 - i / 6.2)], MUR);
  B([XM + 2.1, y1 + 2.3, 35.4], [0.7, 2.4, 0.7], "#A85A42", "brique"); tube(L, [x0, y1 - 0.02, ZM - 0.2], [x1, y1 - 0.02, ZM - 0.2], 0.14, "#6A6E76", "metal");
  // l'encadrement, l'appui de pierre, les volets ouverts, la jardinière
  B([FEN.x, FEN.y0 - 0.05, ZM - 0.02], [FEN.l + 0.36, 0.12, 0.42], "#D8CCB4", "pierre", "rebord"); for (const s of [-1, 1]) { B([FEN.x + s * (FEN.l / 2 + 0.06), FEN.y0 + FEN.h / 2, ZM - 0.02], [0.14, FEN.h + 0.1, 0.12], "#F0EADC", "bois"); const xv = FEN.x + s * (FEN.l / 2 + 0.72); B([xv, FEN.y0 + FEN.h / 2, ZM - 0.06], [1.08, FEN.h, 0.08], VOLET, "bois"); for (let i = 0; i < 9; i++) B([xv, FEN.y0 + 0.16 + i * 0.21, ZM - 0.11], [0.86, 0.06, 0.04], "#335C82", "bois"); }
  B([FEN.x, FEN.y0 + FEN.h + 0.06, ZM - 0.02], [FEN.l + 0.3, 0.14, 0.16], "#F0EADC", "bois"); fleurs(L, FEN.x, FEN.y0 - 0.34, ZM - 0.2, 2.2, 3);
  // le rez-de-chaussée : porte jaune, fenêtre, lanterne, bottes et rames contre le mur
  B([XM + 1.7, Y_PROM + 1.35, ZM - 0.02], [1.3, 2.7, 0.12], "#D8A42E", "bois"); B([XM + 1.7, Y_PROM + 2.76, ZM - 0.05], [1.6, 0.14, 0.22], "#E8E0D0", "pierre"); B([XM + 1.7, Y_PROM + 0.07, ZM - 0.35], [1.7, 0.14, 0.6], "#A8A49A", "pierre", "marche"); sp(L, [XM + 1.25, Y_PROM + 1.3, ZM - 0.12], [0.12, 0.12, 0.12], "#D8B44A", "metal");
  B([XM - 1.5, Y_PROM + 1.65, ZM - 0.01], [1.5, 1.3, 0.1], "#3A4656", "lisse"); for (const [dx, dy, a, b] of [[0, 0, 0.07, 1.3], [0, 0, 1.5, 0.07], [-0.78, 0, 0.1, 1.42], [0.78, 0, 0.1, 1.42], [0, 0.7, 1.66, 0.1]]) B([XM - 1.5 + dx, Y_PROM + 1.65 + dy, ZM - 0.07], [a, b, 0.08], "#F0EADC", "bois"); fleurs(L, XM - 1.5, Y_PROM + 0.86, ZM - 0.2, 1.6, 7);
  for (const s of [-1, 1]) B([XM - 1.5 + s * 1.14, Y_PROM + 1.65, ZM - 0.06], [0.6, 1.34, 0.08], VOLET, "bois"); for (const s of [0, 1]) { tube(L, [XM + 2.75 + 0.2 * s, Y_PROM, ZM - 0.55], [XM + 2.95 + 0.14 * s, Y_PROM + 2.7, ZM - 0.08], 0.08, "#C8925A", "bois"); B([XM + 2.94 + 0.14 * s, Y_PROM + 2.55, ZM - 0.12], [0.2, 0.7, 0.05], "#F2C21E", "bois", false, [0.2, 0, -0.06]); }
  // ---- la chambre
  B([XM, YC + HC / 2, FOND_CH - 0.02], [LM - 0.56, HC, 0.05], "#9CBCCB", "platre"); for (const s of [-1, 1]) B([XM + s * (LM / 2 - 0.3), YC + HC / 2, (ZM + FOND_CH) / 2 + 0.16], [0.05, HC, FOND_CH - ZM - 0.34], "#8FB2C4", "platre"); B([(x0 + f0) / 2 + 0.14, YC + HC / 2, ZM + 0.34], [f0 - x0 - 0.3, HC, 0.04], "#9CBCCB", "platre"); B([(x1 + f1) / 2 - 0.14, YC + HC / 2, ZM + 0.34], [x1 - f1 - 0.3, HC, 0.04], "#9CBCCB", "platre"); B([FEN.x, (YC + FEN.y0) / 2 - 0.02, ZM + 0.34], [FEN.l, FEN.y0 - YC - 0.04, 0.04], "#9CBCCB", "platre"); B([FEN.x, (FEN.y0 + FEN.h + y1) / 2, ZM + 0.34], [FEN.l, y1 - FEN.y0 - FEN.h, 0.04], "#9CBCCB", "platre");
  for (let i = 0; i < 18; i++) for (const s of [-1, 1]) sp(L, [XM + s * (LM / 2 - 0.34), YC + 0.6 + 2.4 * alea(i * 3 + s), 30.8 + 4.2 * alea(i * 5 + s)], [0.03, 0.1, 0.1], "#F4F0E4", "mat"); // papier peint à pois
  B([FEN.x, FEN.y0 + 0.02, ZM + 0.42], [FEN.l + 0.2, 0.07, 0.26], "#FFFDF4", "bois", "appui"); // la tablette où attend la lampe
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B([FEN.x + s * (FEN.l / 2 + 0.2 + 0.13 * i), YC + 1.75, ZM + 0.42 + 0.03 * (i % 2)], [0.14, 2.7, 0.05], i % 2 ? "#F2DDA4" : "#F6E8C0", "platre"); tube(L, [FEN.x - 1.95, YC + 3.1, ZM + 0.44], [FEN.x + 1.95, YC + 3.1, ZM + 0.44], 0.05, "#8A5A36", "bois");
  lit(L, repere([XM + 2.2, YC, 33.6], PI), [1.5, 2.9], "#8A5A36", "#F2ECE0", "#C2452F", 0.62); tapis(L, [XM - 0.4, YC + 0.02, 32.4], [2.6, 1.9], "#2E5A8A", "#F2DDA4", 0.08);
  commode(L, repere([XM - 2.75, YC, 32.6], PI / 2), [1.3, 1.05, 0.62], "#7A5232", 3); etagere(L, repere([XM - 1.4, YC, FOND_CH - 0.24], PI), [1.5, 2.1, 0.36], 4, "#8A5E36", 3, 0.7);
  cadre(L, [XM + 0.55, YC + 1.95, FOND_CH - 0.06], PI, [1.1, 0.82], texDessin(), "#F2C21E", 0.03);
  const J = liste(); barque(J, tr(null, [0, 0, 0]), { oeil: 2 }); placer(L, J, tr(null, [XM - 2.72, YC + 1.2, 32.6], [0, 0.25, 0], 0.17)); // le même bateau, en petit, sur la commode
  B([MARCHE[0], YC + MARCHE[3] / 2, MARCHE[2]], [1.15, MARCHE[3], 0.56], "#C89A5E", "bois", "marchepied"); B([COFFRE[0], YC + COFFRE[3] / 2, COFFRE[2]], [1.0, COFFRE[3], 0.62], "#8A5A36", "bois", "coffre"); for (const s of [-1, 1]) B([COFFRE[0] + s * 0.34, YC + COFFRE[3] / 2, COFFRE[2]], [0.08, COFFRE[3] + 0.02, 0.64], "#D8B44A", "lisse");
  for (let i = 0; i < 4; i++) { const a = i * 1.57, x = XM - 0.5 + 0.42 * Math.cos(a), z = 33.0 + 0.42 * Math.sin(a); tube(L, [XM - 0.5, YC + HC, 33.0], [x, YC + 2.6 - 0.12 * (i % 2), z], 0.012, "#F4F0E4"); sp(L, [x, YC + 2.5 - 0.12 * (i % 2), z], [0.12, 0.16, 0.34], ["#2E8AA8", "#F0903A", "#8AC86A", "#E0506A"][i], "lisse", [0, a, 0]); } // mobile de poissons
}
/** Façade voisine ôtée, panneau et détails gênants compris. */
const sansMaison = (p: V3): boolean => !(p[0] > XM - LM / 2 - 0.05 && p[0] < XM + LM / 2 + 0.05 && p[2] > 29.3 && p[2] < 38.4 && p[1] > Y_PROM + 0.06);
export function fixe(ou: string): ListeO {
  const v = ou as Ou;
  return garder(v, (L) => {
    plage(L);
    if (v === "terre") fondre(L, ville("ponton-terre", sansMaison)); else { fondre(L, ville("ponton-mer", (p) => p[2] < 29.3)); if (v === "mer") bx(L, [0, Y_PROM - 0.05, 37], [160, 0.1, 15.2], "#CDBFA6", "pave", undefined, null, undefined, "sol"); }
    ponton(L); vie(L); greve(L); if (v !== "mer") maisonPetit(L);
  });
}
/** Les deux battants de la fenêtre : `ouv` 0 (fermés) à 1 (ouverts vers la chambre). */
export function battants(L: ListeO, ouv: number): void {
  const l = FEN.l / 2 - 0.02; for (const s of [-1, 1]) { const M = tr(null, [FEN.x + s * (FEN.l / 2), FEN.y0 + FEN.h / 2, ZV], [0, s * 1.75 * ouv + (s > 0 ? PI : 0), 0]); // charnière au bord, vantail vers le milieu
    for (const [x, y, a, b] of [[0.05, 0, 0.1, FEN.h - 0.04], [l - 0.04, 0, 0.09, FEN.h - 0.04], [l / 2, FEN.h / 2 - 0.07, l, 0.1], [l / 2, -FEN.h / 2 + 0.09, l, 0.13]]) bx(L, [x, y, 0], [a, b, 0.09], "#FFFDF4", "bois", undefined, M, undefined, false);
    if (ouv > 0.02) bx(L, [l / 2, 0, 0], [l - 0.12, FEN.h - 0.2, 0.02], "#CFE0EC", "verre", undefined, M, undefined, false); }
}
void mur;
