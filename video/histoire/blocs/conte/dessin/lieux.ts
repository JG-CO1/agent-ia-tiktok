/** « Règle n°30 » (dessin) — décors : le couloir (papier peint, pilier, cadre, prise, tapis, portes), la chambre de Noah au mur vide, la chambre de Zoé, la rue aux réfrigérateurs couverts de dessins. PUR. */
import { ASSISE, cadre, chaise, commode, etagere, lampadaire, lit, mur, nuance, pancarte, pileLivres, plante, porte, prise, sol, table, tapis, tasse, touffes } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { memoLieu } from "../atelier/Scene";
import { tr } from "../fleurs/poses";
import { CADRE, EN, EZ, HC, HLN, HLZ, HN, HTZ, LITN, LITZ, PAN, PI, POUB, PRISE, TABZ, XFR, XM, XP, XPR, ZD, ZF, ZMUR, ZP0, ZP1, ZPZ, ZR, alea, type V3 } from "./histoire";
import { N, champignon, crayonsAuSol, frigo, pot, rep } from "./objets";
import { texEnseigne, texPapierPeint, texPhoto, texPlaque, texTapis } from "./toile";

const S = (L: ListeO, p: V3, s: V3, c: string): void => sp(L, p, s, c, "mat");
const BL = "#FFF4E2", BO = "#E9D3B0";
// ------------------------------------------------------------------ Le couloir
const HS = 0.78; // soubassement
function panneauMur(L: ListeO, s: 1 | -1, z0: number, z1: number, x = XM): void { // papier peint au-dessus, boiserie en dessous
  const l = z1 - z0, zc = (z0 + z1) / 2, n = Math.max(1, Math.ceil(l / 3)); for (let i = 0; i < n; i++) bx(L, [s * (x + 0.15), HC / 2, z0 + (l * (i + 0.5)) / n], [0.3, HC, l / n], "#5E8FB4", "platre", undefined, null, undefined, "mur");
  pq(L, [s * (x - 0.004), (HC + HS) / 2, zc], [l, HC - HS], texPapierPeint(Math.max(1, Math.round(l * 0.8)), 3), { r: [0, -s * (PI / 2), 0], rug: 0.92 });
  bx(L, [s * (x - 0.035), HS / 2, zc], [0.07, HS, l], BL, "bois", undefined, null, undefined, N); bx(L, [s * (x - 0.05), HS, zc], [0.13, 0.08, l], BO, "bois", undefined, null, undefined, N); bx(L, [s * (x - 0.05), 0.1, zc], [0.1, 0.2, l], BO, "bois", undefined, null, undefined, N);
  const m = Math.max(1, Math.round(l / 0.9)); for (let i = 0; i < m; i++) bx(L, [s * (x - 0.075), 0.46, z0 + (l * (i + 0.5)) / m], [0.02, 0.38, l / m - 0.2], nuance(BL, 0.95), "bois", undefined, null, undefined, N); bx(L, [s * (x - 0.05), HC - 0.09, zc], [0.12, 0.18, l], BL, "platre", undefined, null, undefined, N);
}
function couloir(L: ListeO): void {
  sol(L, 0, (ZD + ZF) / 2, 4.9, ZD - ZF + 0.6, "#C08A54", "parquet"); bx(L, [0, HC + 0.1, (ZD + ZF) / 2], [4.9, 0.2, ZD - ZF + 0.6], "#F2E8D8", "platre", undefined, null, undefined, "plafond");
  for (let i = 0; i < 3; i++) bx(L, [0, 0.018, -5.3 + i * 4.62], [2.0, 0.036, 4.6], "#A8493E", "laine", undefined, null, undefined, N); pq(L, [0, 0.05, -0.68], [2.0, 13.8], texTapis(), { r: [-PI / 2, 0, 0], rug: 0.95 });
  // mur gauche, avec son pilier ; mur droit, avec la porte de Zoé
  panneauMur(L, -1, ZP0, ZD); panneauMur(L, -1, ZF, ZP1); bx(L, [-XM + XP / 2 - 0.15, HC / 2, (ZP0 + ZP1) / 2], [XP + 0.3 - 0.01, HC, ZP0 - ZP1 - 0.01], "#5E8FB4", "platre", undefined, null, undefined, "pilier");
  const zp = (ZP0 + ZP1) / 2, lp = ZP0 - ZP1; pq(L, [-XM + XP + 0.004, (HC + HS) / 2, zp], [lp, HC - HS], texPapierPeint(1, 3), { r: [0, PI / 2, 0], rug: 0.92 }); for (const [z, r] of [[ZP0 + 0.004, 0], [ZP1 - 0.004, PI]] as const) pq(L, [-XM + XP / 2, (HC + HS) / 2, z], [XP, HC - HS], texPapierPeint(0.5, 3), { r: [0, r, 0], rug: 0.92 });
  bx(L, [-XM + XP / 2 + 0.02, HS / 2, zp], [XP + 0.1, HS, lp + 0.1], BL, "bois", undefined, null, undefined, N); bx(L, [-XM + XP / 2 + 0.03, HS, zp], [XP + 0.16, 0.08, lp + 0.16], BO, "bois", undefined, null, undefined, N); bx(L, [-XM + XP / 2 + 0.03, 0.1, zp], [XP + 0.14, 0.2, lp + 0.14], BO, "bois", undefined, null, undefined, N);
  panneauMur(L, 1, ZPZ + 0.85, ZD); panneauMur(L, 1, ZF, ZPZ - 0.85); bx(L, [XM + 0.15, (HC + 3.0) / 2, ZPZ], [0.3, HC - 3.0, 1.7], "#5E8FB4", "platre", undefined, null, undefined, "mur"); pq(L, [XM - 0.004, (HC + 3.0) / 2, ZPZ], [1.7, HC - 3.0], texPapierPeint(1, 1), { r: [0, -PI / 2, 0], rug: 0.92 });
  // porte de Zoé, entrouverte : un rai de lumière ; sa plaque
  for (const s of [-1, 1]) bx(L, [XM - 0.02, 1.52, ZPZ + s * 0.84], [0.42, 3.04, 0.15], BL, "bois", undefined, null, undefined, "cadre"); bx(L, [XM - 0.02, 3.08, ZPZ], [0.42, 0.16, 1.86], BL, "bois", undefined, null, undefined, "cadre");
  const M = porte(L, [XM + 0.12, 0, ZPZ - 0.76], -PI / 2, -0.2, { l: 1.5, h: 2.98, c: "#B684D8" }); pq(L, [0.75, 2.12, 0.105], [0.9, 0.44], texPlaque("ZOÉ", "#FFF4D8", "#8748C6"), { M: tr(M, [1.5, 0, 0], [0, PI, 0]) }); pq(L, [0.75, 2.12, 0.105], [0.9, 0.44], texPlaque("ZOÉ", "#FFF4D8", "#8748C6"), { M });
  bx(L, [XM + 1.0, 1.5, ZPZ], [0.05, 3.0, 2.2], "#FFD48A", "lum", undefined, null, 1.1, N);
  // au fond : la fenêtre et la lune, un petit guéridon
  bx(L, [0, HC / 2, ZF - 0.15], [4.9, HC, 0.3], "#5E8FB4", "platre", undefined, null, undefined, "mur"); pq(L, [0, (HC + HS) / 2, ZF + 0.006], [4.3, HC - HS], texPapierPeint(4, 3), { rug: 0.92 }); bx(L, [0, HS / 2, ZF + 0.035], [4.3, HS, 0.07], BL, "bois", undefined, null, undefined, N); bx(L, [0, HS, ZF + 0.05], [4.3, 0.08, 0.13], BO, "bois", undefined, null, undefined, N);
  cy(L, [0, 3.0, ZF + 0.05], [1.62, 0.12, 1.62], BL, "bois", [PI / 2, 0, 0], null, undefined, N); cy(L, [0, 3.0, ZF + 0.09], [1.38, 0.08, 1.38], "#3A58B0", "lum", [PI / 2, 0, 0], null, 0.9, N); cy(L, [0.24, 3.16, ZF + 0.12], [0.5, 0.06, 0.5], "#FFF4D0", "lum", [PI / 2, 0, 0], null, 1.35, N); for (const r of [0, PI / 2]) bx(L, [0, 3.0, ZF + 0.16], [1.42, 0.07, 0.06], BL, "bois", [0, 0, r], null, undefined, N);
  // derrière nous : la porte de la chambre de Noah, ouverte
  for (const s of [-1, 1]) bx(L, [s * 1.62, HC / 2, ZD + 0.15], [1.4, HC, 0.3], "#5E8FB4", "platre", undefined, null, undefined, "mur"); bx(L, [0, (HC + 3.1) / 2, ZD + 0.15], [1.9, HC - 3.1, 0.3], "#5E8FB4", "platre", undefined, null, undefined, "mur"); for (const s of [-1, 1]) bx(L, [s * 0.94, 1.55, ZD + 0.1], [0.16, 3.1, 0.44], BL, "bois", undefined, null, undefined, "cadre"); bx(L, [0, 3.16, ZD + 0.1], [2.04, 0.16, 0.44], BL, "bois", undefined, null, undefined, N); bx(L, [0, 1.55, ZD + 1.2], [2.6, 3.4, 0.1], "#2E4A8A", "lum", undefined, null, 0.55, N); pq(L, [0, 3.62, ZD - 0.02], [1.2, 0.5], texPlaque("NOAH", "#FFF4D8", "#2F74DA"), { r: [0, PI, 0] });
  // le cadre et la prise sur le chemin du trait ; d'autres cadres ; appliques
  cadre(L, CADRE, PI / 2, [0.98, 0.78], texPhoto(0), "#8A5A34"); cadre(L, [-XM, 2.1, -3.7], PI / 2, [0.8, 0.95], texPhoto(2), "#C8963E"); cadre(L, [XM, 1.95, 3.1], -PI / 2, [0.95, 0.78], texPhoto(1), "#6A4A34"); cadre(L, [XM, 2.0, -5.0], -PI / 2, [0.8, 0.95], texPhoto(2), "#8A5A34"); bx(L, [-XM + 0.09, PRISE[1], PRISE[2]], [0.05, 0.3, 0.3], "#F4F2EA", "mat", undefined, null, undefined, N); prise(L, [-XM + 0.12, PRISE[1], PRISE[2]], PI / 2);
  for (const [s, z] of [[1, 1.05], [-1, -5.6], [1, 5.4]] as const) { bx(L, [s * (XM - 0.05), 2.72, z], [0.1, 0.34, 0.2], "#C8963E", "metal", undefined, null, undefined, N); cy(L, [s * (XM - 0.24), 2.86, z], [0.34, 0.36, 0.34], "#FFDCA0", "lum", undefined, null, 1.05, N); }
  commode(L, tr(null, [XM - 0.36, 0, 4.2], [0, -PI / 2, 0]), [1.2, 0.95, 0.56], "#A87444", 2); plante(L, [XM - 0.36, 0.95, 4.2], 0.8, 0, "#E8B04A", 3);
}
// ------------------------------------------------------------------ La chambre de Noah
export const PNX = -2.42; // milieu de sa porte
function chambreNoah(L: ListeO, nuit: boolean): void {
  const c = nuit ? "#7FA6C8" : "#9CC4DE"; sol(L, 0, 1.6, 7.4, 9.0, "#C98F56", "parquet"); bx(L, [0, HN + 0.1, 1.0], [7.4, 0.2, 7.8], "#F6EEE0", "platre", undefined, null, undefined, "plafond");
  mur(L, [-3.6, ZMUR], [3.6, ZMUR], HN, { c, ouv: [{ d: 3.6 + PNX - 0.8, l: 1.6, h: 3.15 }], cadre: BL, plinthe: BL, corniche: BL }); bx(L, [-3.6, HN / 2, 0.9], [0.3, HN, 7.2], nuance(c, 0.93), "platre", undefined, null, undefined, "mur"); bx(L, [3.6, HN / 2, 0.9], [0.3, HN, 7.2], nuance(c, 0.93), "platre", undefined, null, undefined, "mur");
  // derrière la porte : le couloir
  bx(L, [PNX, 1.6, ZMUR - 1.9], [3.4, 4.2, 0.1], nuit ? "#33507A" : "#7FAACA", "platre", undefined, null, undefined, N); sol(L, PNX, ZMUR - 1.1, 3.4, 1.8, "#C08A54", "parquet"); bx(L, [PNX, 0.4, ZMUR - 1.8], [3.4, 0.8, 0.1], BL, "bois", undefined, null, undefined, N);
  lit(L, tr(null, LITN), [1.6, 3.3], "#A8703E", "#FFF6E8", "#3F7FC8", HLN); bx(L, [LITN[0], HLN + 0.16, LITN[2] + 0.5], [1.5, 0.05, 0.3], "#FFD25A", "tissu", undefined, null, undefined, N);
  // bureau à gauche, chaise, étagère, tapis
  const B = tr(null, [-2.95, 0, 1.0], [0, PI / 2, 0]); table(L, B, [2.2, 1.12, 0.95], "#D89A58", "bois", "bureau"); pot(L, [-3.12, 1.12, 0.3], 1); pileLivres(L, [-3.05, 1.12, 1.65], 4, 2); chaise(L, tr(null, [-2.8, 0, 2.75], [0, -PI / 2 + 0.7, 0]), ASSISE(EN) + 0.1, "#E8604A", "tole");
  for (const [y, g] of [[2.5, 0], [3.4, 5]] as const) { bx(L, [-3.27, y, 1.0], [0.4, 0.08, 1.9], "#D89A58", "bois", undefined, null, undefined, N); for (let i = 0; i < 9; i++) bx(L, [-3.3, y + 0.24 + 0.05 * alea(i + g), 0.2 + i * 0.12], [0.26, 0.4 + 0.1 * alea(i + g), 0.1], ["#E8604A", "#FFC848", "#58B6A8", "#5A7AD8", "#F2E6D0"][(i + g) % 5], "papier", undefined, null, undefined, N); S(L, [-3.28, y + 0.22, 1.6], [0.32, 0.32, 0.32], g ? "#F5832A" : "#58B6A8"); }
  tapis(L, [0.1, 0, 0.9], [3.1, 2.7], "#F0C060", "#E8896A"); for (const [x, z, a] of [[1.18, 2.2, 0.42], [1.62, 2.06, 0.56]] as const) { bx(L, [x, 0.04, z], [0.27, 0.07, 0.52], "#FFF6E8", "cuir", [0, a, 0], null, undefined, N); bx(L, [x - 0.04 * Math.sin(a), 0.14, z - 0.04 * Math.cos(a)], [0.24, 0.16, 0.38], "#E8604A", "tissu", [0, a, 0], null, undefined, N); }
}
/** Un bout de ruban adhésif de couleur sur chaque feuille du mur. */
// ------------------------------------------------------------------ La chambre de Zoé
function chambreZoe(L: ListeO, nuit: boolean): void {
  const c = nuit ? "#C89AC8" : "#F6BFC8"; sol(L, 0, 1.4, 6.6, 8.4, "#E0AE78", "parquet"); mur(L, [-3.2, -2.8], [3.2, -2.8], 4.6, { c, plinthe: BL, corniche: BL, soubassement: { h: 0.9, c: nuit ? "#D8C0D8" : "#FFF0E4", k: "bois" } }); for (const s of [-1, 1]) bx(L, [s * 3.2, 2.3, 0.6], [0.3, 4.6, 6.8], nuance(c, 0.95), "platre", undefined, null, undefined, "mur"); bx(L, [0, 4.7, 0.6], [6.6, 0.2, 7.0], "#FFF6EC", "platre", undefined, null, undefined, "plafond");
  // fenêtre au milieu du mur
  bx(L, [-1.05, 2.5, -2.63], [1.9, 1.7, 0.06], nuit ? "#24408A" : "#BFE6FF", "lum", undefined, null, nuit ? 0.75 : 1.05, N); for (const x of [-0.95, 0, 0.95]) bx(L, [-1.05 + x, 2.5, -2.58], [0.1, 1.8, 0.12], "#FFFFFF", "bois", undefined, null, undefined, N); for (const y of [-0.87, 0.87]) bx(L, [-1.05, 2.5 + y, -2.58], [2.1, 0.11, 0.14], "#FFFFFF", "bois", undefined, null, undefined, N); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [-1.05 + s * (1.28 - i * 0.12), 2.42, -2.48 + 0.04 * (i % 2)], [0.15, 2.2, 0.08], i % 2 ? "#F58A5A" : "#FFA070", "tissu", undefined, null, undefined, N); tube(L, [-2.5, 3.55, -2.48], [0.4, 3.55, -2.48], 0.07, "#C8963E", "metal"); if (nuit) for (let i = 0; i < 9; i++) S(L, [-1.75 + 1.4 * alea(i), 2.0 + 1.1 * alea(i * 3), -2.59], [0.045, 0.045, 0.02], "#FFF6D0");
  lit(L, tr(null, LITZ), [1.35, 2.5], "#FFF4E8", "#FFFFFF", "#8E6AD8", HLZ); bx(L, [LITZ[0], HLZ + 0.17, LITZ[2] + 0.55], [1.41, 0.03, 0.22], "#FFD25A", "tissu", undefined, null, undefined, N);
  etagere(L, tr(null, [-2.72, 0, 0.1], [0, PI / 2, 0]), [1.5, 1.7, 0.42], 4, "#FFFFFF", 3); tapis(L, [-0.3, 0, 0.7], [3.2, 2.6], "#8ED0C4", "#FFF0D0");
  bx(L, [TABZ[0], HTZ - 0.05, TABZ[2]], [2.0, 0.1, 1.12], "#FFD9A0", "bois", undefined, null, undefined, "table"); for (const x of [-1, 1]) for (const z of [-1, 1]) cy(L, [TABZ[0] + x * 0.86, (HTZ - 0.1) / 2, TABZ[2] + z * 0.44], [0.12, HTZ - 0.1, 0.12], "#58B6A8", "bois", undefined, null, undefined, N);
  crayonsAuSol(L, -2.3, 2.5, 1.05, 3.0, 0.045, 26, 2, [-0.35, 1.2, 0.55]); crayonsAuSol(L, -1.25, -0.85, -0.15, 0.6, HTZ, 5, 7); pot(L, [TABZ[0] + 0.82, HTZ, TABZ[2] - 0.34], 2); champignon(L, [LITZ[0] - 1.05, 0, -2.2], nuit ? 1 : 0.4);
  // deux doudous
  for (const [x, z, k] of [[2.7, 0.75, "#F5B45A"], [-2.55, 1.6, "#8AB4E8"]] as const) { S(L, [x, 0.27, z], [0.5, 0.52, 0.46], k); S(L, [x, 0.66, z + 0.02], [0.42, 0.38, 0.38], k); for (const s of [-1, 1]) { S(L, [x + s * 0.17, 0.84, z], [0.17, 0.17, 0.1], nuance(k, 0.85)); S(L, [x + s * 0.09, 0.7, z + 0.2], [0.05, 0.06, 0.04], "#2A2230"); } }
  pq(L, [2.15, 2.75, -2.63], [1.4, 0.62], texPlaque("ZOÉ", "#FFF4D8", "#8748C6"));
}
// ------------------------------------------------------------------ La rue des dessins
export const FENR = { x: XFR, y: 1.98, l: 2.7, h: 2.5 };
function rue(L: ListeO): void {
  sol(L, 0, -1.3, 22, 4.2, "#D8C6A8", "pave"); sol(L, 0, 6.6, 22, 11.6, "#8C8A92", "beton", -0.09); bx(L, [0, -0.04, 0.84], [22, 0.16, 0.24], "#EADFCB", "pierre", undefined, null, undefined, N);
  // deux maisons : à gauche la grande vitre d'une cuisine, à droite la porte du chien
  const m = (x0: number, x1: number, c: string, ouv: Parameters<typeof mur>[4]["ouv"]) => mur(L, [x0, ZR], [x1, ZR], 6.4, { c, k: "platre", ouv, cadre: "#FFF6E6", plinthe: nuance(c, 0.75), corniche: "#FFF6E6" });
  m(-5.4, -0.55, "#F2B45E", [{ d: XFR - FENR.l / 2 + 5.4, l: FENR.l, h: FENR.h, y: FENR.y - FENR.h / 2 }]); m(-0.55, 5.6, "#7FB8A4", [{ d: XPR - 0.8 + 0.55, l: 1.6, h: 3.1 }, { d: 1.35, l: 1.5, h: 1.6, y: 1.25 }]); m(5.6, 10.5, "#E88A78", [{ d: 1.2, l: 1.7, h: 1.6, y: 1.3 }]); m(-10.5, -5.4, "#8AA6DC", [{ d: 1.8, l: 1.7, h: 1.6, y: 1.3 }]);
  for (const [x0, x1, c] of [[-5.5, -0.5, "#B4553E"], [-0.6, 5.7, "#8A4A6A"], [5.6, 10.6, "#4E6A9A"], [-10.6, -5.4, "#A8603E"]] as const) { bx(L, [(x0 + x1) / 2, 6.7, ZR + 0.1], [x1 - x0, 0.6, 1.0], c, "brique", [0.35, 0, 0], null, undefined, N); bx(L, [(x0 + x1) / 2, 7.4, ZR - 0.6], [x1 - x0, 0.5, 1.9], nuance(c, 0.9), "brique", [0.6, 0, 0], null, undefined, N); }
  // la cuisine derrière la vitre
  bx(L, [XFR, 2.4, ZR - 2.3], [5, 5, 0.2], "#FFE6B8", "platre", undefined, null, undefined, N); sol(L, XFR, ZR - 1.2, 5, 2.2, "#E8C898", "carrelage", 0.1); for (const s of [-1, 1]) bx(L, [XFR + s * 2.4, 2.4, ZR - 1.2], [0.2, 5, 2.2], "#FFDCA4", "platre", undefined, null, undefined, N); frigo(L, tr(null, [XFR + 0.42, 0.1, ZR - 1.55])); bx(L, [XFR - 1.35, 0.72, ZR - 1.7], [1.7, 1.24, 0.9], "#E8896A", "bois", undefined, null, undefined, N); bx(L, [XFR - 1.35, 1.37, ZR - 1.7], [1.8, 0.08, 1.0], "#FFF6E6", "pierre", undefined, null, undefined, N); tasse(L, [XFR - 1.0, 1.41, ZR - 1.45], "#58B6A8"); for (let i = 0; i < 3; i++) { bx(L, [XFR - 1.75 + 0.42 * i, 2.75, ZR - 2.1], [0.36, 0.5, 0.2], ["#58B6A8", "#FFC848", "#E8604A"][i], "lisse", undefined, null, undefined, N); }
  // l'autre fenêtre : volets, jardinière ; marche et porte du chien
  bx(L, [1.55, 2.05, ZR - 0.25], [1.6, 1.7, 0.05], "#FFE0A8", "lum", undefined, null, 0.95, N); for (const s of [-1, 1]) bx(L, [1.55 + s * 1.02, 2.05, ZR + 0.2], [0.5, 1.7, 0.08], "#FFF0D8", "bois", undefined, null, undefined, N); bx(L, [1.55, 1.12, ZR + 0.36], [1.6, 0.26, 0.34], "#B4553E", "bois", undefined, null, undefined, N); for (let i = 0; i < 9; i++) S(L, [0.88 + i * 0.17, 1.36, ZR + 0.36], [0.2, 0.24, 0.2], i % 3 ? "#4E9A46" : ["#F0709F", "#FFF6E0", "#8748C6"][(i / 3) | 0]);
  for (const x of [-7.8, 7.65]) { bx(L, [x, 2.1, ZR - 0.25], [1.8, 1.7, 0.05], "#FFE0A8", "lum", undefined, null, 0.95, N); }
  bx(L, [XPR, 0.09, ZR + 0.42], [2.0, 0.18, 0.7], "#EADFCB", "pierre", undefined, null, undefined, "marche"); pq(L, [XPR - 1.05, 3.72, ZR + 0.17], [2.3, 0.52], texEnseigne("RUE DES DESSINS", "#1E4B7A", "#FFF3DA"));
  lampadaire(L, [5.1, 0, 0.35], PI, 0, 5.4); touffes(L, -5.0, ZR + 0.5, 1.2, 0.5, 14, 0, "#6AAE52"); touffes(L, 5.0, ZR + 0.5, 1.2, 0.5, 14, 0, "#6AAE52", 0, 4);
}
export const fixe = memoLieu((ou: string): ListeO => {
  const L = liste();
  switch (ou) {
    case "couloir": couloir(L); break;
    case "noah": case "noahMur": chambreNoah(L, false); break;
    case "noahNuit": chambreNoah(L, true); break;
    case "zoe": chambreZoe(L, false); break;
    case "zoeNuit": chambreZoe(L, true); break;
    default: rue(L);
  }
  return L;
});
export { EZ, PAN, POUB, pancarte };
