/** Lieu « maison » : le décor qui ne bouge pas (salon-cuisine, chambre, rue derrière la porte). PUR. Ni rouge, ni or. */
import { affiche, cadre, lit, mur, nuance, poussiere, repere, tapis } from "../../../atelier/decors";
import { bx, cy, fondre, liste, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type M4, type V3 } from "../../../fleurs/poses";
import { bille, lueur, type Cam3 } from "../../commun";
import { BRECHE, CHAMBRE, COFFRE, FEN, FENC, HAUT, LIT, PASSAGE, PENTE, PORTE, REVERBERES, SALON, TABLE, U, X_FAC, yRue } from "./geo";
import { texArdoise, texAvis, texBrode, texDessin, texToise } from "./toile";

const MUR = "#A7C3C6", BAS = "#E3EAE8", MURC = "#A9B8DA", BASC = "#DEE4F0", BOIS = "#A97C55", BOIS2 = "#8A6446", BLANC = "#F2EFE6", BLEU = "#5F86AE", VERT = "#6FA58E", LIN = "#EDE9DC";
type B = (p: V3, s: V3, c: string, k?: Fam, r?: V3, nom?: string | false) => void;
const dans = (L: ListeO, M: M4 | null): B => (p, s, c, k = "bois", r, nom = false) => bx(L, p, s, c, k, r, M, undefined, nom);
const livres = (L: ListeO, M: M4, x: number, y: number, z: number, n: number, g: number): void => { const C = ["#4E7FA6", "#6FA58E", "#E4DCC8", "#8C7FB6", "#3F5F86", "#B9C7D6", "#7A6A58"]; let u = x; for (let i = 0; i < n; i++) { const e = 0.07 + 0.06 * alea(g + i), h = 0.42 + 0.2 * alea(g + i * 3); bx(L, [u + e / 2, y + h / 2, z], [e, h, 0.34], C[(i * 3 + g) % 7], "papier", [0, 0, i === n - 1 ? 0.16 : 0], M, undefined, false); u += e + 0.008; } };
const pot = (L: ListeO, p: V3, h: number, c: string, g = 0): void => { cy(L, [p[0], p[1] + 0.2, p[2]], [0.46, 0.4, 0.46], c, "beton", undefined, null, undefined, false); for (let i = 0; i < 9; i++) { const M = tr(null, [p[0], p[1] + 0.38, p[2]], [0, i * 2.4 + g, 0]), q = 0.45 + 0.55 * alea(g + i * 3); bx(L, [0, h * q * 0.32, 0.1], [0.035, h * q * 0.66, 0.035], "#4C8A5C", "mat", [0.25, 0, 0], M, undefined, false); bx(L, [0, h * q * 0.66, 0.3], [0.2, 0.03, 0.5], i % 3 ? "#5FA66C" : "#86C28C", "mat", [0.5, 0, 0.1], M, undefined, false); } };
/** Une chaise (mobile : elle peut voler). Assise à `h`. */
export function chaise(L: ListeO, M: M4, h: number, c: string, nom: string | false = "chaise"): void {
  const q = dans(L, M); q([0, h - 0.05, 0], [0.88, 0.1, 0.82], c, "bois", undefined, nom); q([0, h + 0.015, 0], [0.76, 0.05, 0.7], VERT, "tissu", undefined, nom && "~coussin");
  for (const x of [-1, 1]) { q([x * 0.38, h + 0.52, -0.42], [0.09, 1.16, 0.09], c, "bois", [-0.06, 0, 0]); for (const z of [-1, 1]) q([x * 0.37, (h - 0.1) / 2, z * 0.34], [0.09, h - 0.1, 0.09], nuance(c, 0.88)); }
  for (const y of [0.45, 0.78, 1.04]) q([0, h + y, -0.44 - y * 0.03], [0.74, 0.15, 0.06], nuance(c, 1.08), "bois", [-0.06, 0, 0], nom && "dossier"); q([0, h * 0.4, 0.34], [0.7, 0.07, 0.07], nuance(c, 0.88));
}
/** Hauteur du bord de la nappe à l'angle `a` (rad, 0 = +z) : une nappe carrée sur une table ronde, quatre coins qui tombent, quatre ouvertures. */
export const bordNappe = (a: number): number => { const b = a - Math.atan2(U[0], U[2]), q = b - (Math.round(b / (PI / 2)) * PI) / 2; return TABLE.h - (1.9 / Math.cos(q) - TABLE.r); };
export function table(L: ListeO, o: V3 = [0, 0, 0]): void {
  const { r, h } = TABLE, c: V3 = [TABLE.c[0] + o[0], 0, TABLE.c[2] + o[2]]; cy(L, [c[0], h - 0.05, c[2]], [2 * r, 0.1, 2 * r], BOIS2, "bois", undefined, null, undefined, "table"); cy(L, [c[0], h + 0.012, c[2]], [2 * r + 0.04, 0.03, 2 * r + 0.04], LIN, "tissu", undefined, null, undefined, false);
  cy(L, [c[0], (h - 0.1) / 2, c[2]], [0.2, h - 0.1, 0.2], BOIS2, "bois", undefined, null, undefined, "pied de table"); for (let i = 0; i < 3; i++) bx(L, [0, 0.06, 0.24], [0.13, 0.12, 0.56], BOIS2, "bois", undefined, tr(null, c, [0, (i * 2 * PI) / 3 + Math.atan2(U[0], U[2]) + PI, 0]), undefined, false);
  const n = 44; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, y0 = bordNappe(a), l = h - y0, k = i % 2, R = r + 0.02 + 0.05 * k, M = tr(null, [c[0], 0, c[2]], [0, a, 0]);
    bx(L, [0, y0 + l / 2, R + 0.03 * l], [0.245, l + 0.02, 0.035], k ? LIN : nuance(LIN, 0.94), "tissu", [-0.05, 0, 0], M, undefined, false); bx(L, [0, y0 + 0.05, R + 0.055 * l + 0.004], [0.247, 0.06, 0.036], "#8FB4CC", "tissu", [-0.05, 0, 0], M, undefined, false); }
}
function salon(L: ListeO, sans = ""): void {
  const { x0, x1, z0, z1 } = SALON, p = (nom: string) => nom, w = (o: object) => ({ c: MUR, k: "platre" as Fam, soubassement: { h: 1.15, c: BAS, k: "bois" as Fam }, cadre: BLANC, corniche: BLANC, plinthe: "#C9D3D2", ...o }); void p;
  bx(L, [0, -0.15, 1.5], [16, 0.3, 15.3], "#B99270", "parquet", undefined, null, undefined, "sol"); bx(L, [5.6, 0.006, 5.3], [4.8, 0.02, 7.2], "#C7D6DC", "carrelage", undefined, null, undefined, false);
  const q = sans.includes("q"), fen = { d: FEN.x0 - x0, l: FEN.x1 - FEN.x0, h: FEN.y1 - FEN.y0, y: FEN.y0 };
  mur(L, [x0, z0], [x1, z0], HAUT, w(q ? { ouv: [{ d: BRECHE.x0 - x0, l: BRECHE.x1 - BRECHE.x0, h: BRECHE.h }, fen], cadre: undefined, plinthe: null } : { ouv: [{ d: PORTE.x0 - x0, l: PORTE.x1 - PORTE.x0, h: PORTE.h }, fen] }));
  if (!sans.includes("E")) mur(L, [x1, z0], [x1, z1], HAUT, w({})); mur(L, [x1, z1], [x0, z1], HAUT, w({}));
  for (const z of [-2.5, 1.5, 5.5]) bx(L, [0, HAUT - 0.12, z], [16, 0.34, 0.34], BOIS2, "bois", undefined, null, undefined, false); bx(L, [0, HAUT + 0.08, 1.5], [16, 0.1, 15.3], "#D7DEDC", "platre", undefined, null, undefined, false);
  tapis(L, [-3.1, 0, 2.7], [4.4, 3.2], "#8FA9C6", "#E1E7EA", 0); bx(L, [0, 0.02, -4.85], [2.3, 0.04, 1.1], "#7C8A78", "laine", undefined, null, undefined, false);
  // au mur du fond : les deux toises, l'avis, le tableau brodé, les patères
  for (const [x, n, k, T, q] of [[-3.3, "NINO", "0", [0.3, 0.38, 0.47], "#4F9A86"], [-4.1, "ELIO", "61", [0.42, 0.55, 0.68, 0.8, 0.9], "#3F6C9A"]] as Array<[number, string, string, number[], string]>) { bx(L, [x, 2.4, z0 + 0.19], [0.62, 3.6, 0.05], BOIS2, "bois", undefined, null, undefined, false); pq(L, [x, 2.4, z0 + 0.222], [0.56, 3.5], texToise(n, k, T, q), { rug: 0.8 }); }
  cadre(L, [5.0, 5.45, z0 + 0.16], 0, [3.0, 1.23], texBrode(), "#8A6A4C"); if (!q) affiche(L, [2.22, 2.6, z0 + 0.16], 0, [0.66, 0.88], texAvis(), 0.03);
  bx(L, [-5.9, 2.9, z0 + 0.2], [1.9, 0.16, 0.08], BOIS2, "bois", undefined, null, undefined, false); for (let i = 0; i < 4; i++) cy(L, [-6.6 + i * 0.48, 2.86, z0 + 0.32], [0.06, 0.24, 0.06], "#5A6470", "metal", [PI / 2, 0, 0], null, undefined, false);
  bx(L, [-6.6, 2.2, z0 + 0.42], [0.62, 1.3, 0.22], "#5D7F9E", "tissu", undefined, null, undefined, false); bx(L, [-5.64, 2.42, z0 + 0.4], [0.46, 0.86, 0.2], "#8FBFA8", "tissu", undefined, null, undefined, false); // deux manteaux
  for (const [x, c] of [[-6.45, "#3F4A5C"], [-6.1, "#3F4A5C"], [-5.5, "#F2F2EE"], [-5.24, "#F2F2EE"]] as Array<[number, string]>) bx(L, [x, 0.13, z0 + 0.55], [0.24, 0.24, 0.56], c, "lisse", undefined, null, undefined, false);
  // le canapé et la lampe, au bout du salon (on les voit quand on regarde depuis la porte)
  const C = repere([-3.6, 0, 7.6], PI), s = dans(L, C); s([0, 0.34, 0], [4.0, 0.5, 1.4], BLEU, "tissu", undefined, "canape"); s([0, 1.05, -0.6], [4.0, 1.3, 0.34], nuance(BLEU, 0.92), "tissu", [-0.1, 0, 0], "canape"); for (const x of [-1, 1]) s([x * 1.95, 0.62, 0], [0.36, 1.1, 1.46], nuance(BLEU, 0.86), "tissu", undefined, "accoudoir"); for (const x of [-0.92, 0.92]) s([x, 0.66, 0.06], [1.78, 0.2, 1.24], nuance(BLEU, 1.08), "tissu"); s([-1.35, 1.0, -0.2], [0.62, 0.6, 0.2], "#E4DCC8", "laine", [-0.3, 0.3, 0.1]); s([1.35, 1.0, -0.2], [0.62, 0.6, 0.2], VERT, "laine", [-0.3, -0.3, -0.1]);
  cadre(L, [-5.4, 4.3, z1 - 0.17], PI, [1.5, 1.24], texDessin(), "#8A6A4C"); cadre(L, [-2.6, 4.5, z1 - 0.17], PI, [1.1, 0.9], texDessin(), "#5F86AE");
  const E = repere([1.6, 0, 8.45], PI), e = dans(L, E); for (const y of [0.06, 1.0, 1.95, 2.9, 3.8]) e([0, y, 0], [2.6, 0.1, 0.7], BOIS, "bois", undefined, y < 0.1 ? "bibliothèque" : false); for (const x of [-1.28, 1.28]) e([x, 1.95, 0], [0.1, 3.8, 0.7], BOIS, "bois", undefined, "bibliothèque"); e([0, 1.95, -0.32], [2.5, 3.7, 0.06], BOIS2); for (let i = 0; i < 4; i++) { livres(L, E, -1.15, 0.12 + i * 0.95, 0.02, 8 + (i % 2) * 3, i * 11); if (i !== 2) livres(L, E, 0.55, 0.12 + i * 0.95, 0.02, 5, i * 17 + 4); } pot(L, [1.0, 2.0, 8.4], 0.8, "#C9D3D2", 3);
  // bahut et plante, côté chambre
  const F = repere([-7.4, 0, 4.4], PI / 2), f = dans(L, F); f([0, 0.62, 0], [2.6, 1.24, 0.82], BOIS, "bois", undefined, "bahut"); for (const x of [-0.65, 0.65]) { f([x, 0.62, 0.42], [1.18, 0.98, 0.05], nuance(BOIS, 1.1)); f([x * 0.3, 0.66, 0.46], [0.06, 0.22, 0.05], "#8894A0", "metal"); } livres(L, F, -1.1, 1.24, 0, 6, 40); pot(L, [-7.4, 1.24, 3.6], 0.9, "#7FA0B8", 1); 
  if (sans.includes("E")) return q ? undefined : table(L); // la caméra regarde depuis la cuisine : son mur et ses meubles s'effacent derrière elle
  // cuisine, le long du mur de droite
  const K = repere([7.42, 0, 5.0], -PI / 2), k = dans(L, K); k([0, 0.66, 0], [6.4, 1.32, 1.02], BLEU, "bois", undefined, "meuble de cuisine"); k([0, 1.36, 0.03], [6.5, 0.1, 1.1], "#E9E4D6", "pierre", undefined, "plan de travail"); for (let i = 0; i < 6; i++) { k([-2.67 + i * 1.07, 0.7, 0.53], [0.98, 1.06, 0.05], nuance(BLEU, 1.12)); k([-2.67 + i * 1.07, 1.1, 0.58], [0.34, 0.05, 0.06], "#C8D0D6", "metal"); }
  k([0, 2.05, -0.44], [6.4, 1.3, 0.05], "#DCE9EC", "carrelage"); for (let i = 0; i < 4; i++) { if (i === 2) continue; k([-2.4 + i * 1.6, 3.65, -0.12], [1.5, 1.5, 0.7], nuance(BLEU, 0.95), "bois", undefined, "placard"); k([-2.4 + i * 1.6, 3.65, 0.25], [1.36, 1.34, 0.04], nuance(BLEU, 1.14)); }
  k([0.8, 1.42, 0.05], [1.3, 0.05, 0.86], "#2E3844", "verre"); k([0.8, 3.5, -0.05], [1.4, 0.36, 0.86], "#C8D0D6", "tole", undefined, "hotte"); k([0.8, 4.4, -0.2], [0.6, 1.6, 0.5], "#C8D0D6", "tole");
  cy(L, [0.55, 1.68, 0.05], [0.72, 0.46, 0.72], "#8FA3B4", "metal", undefined, K, undefined, false); cy(L, [0.55, 1.93, 0.05], [0.66, 0.02, 0.66], "#DCE6E2", "lisse", undefined, K, undefined, false); for (const x of [-1, 1]) k([0.55 + x * 0.43, 1.78, 0.05], [0.16, 0.06, 0.12], "#5A6470", "metal"); // la casserole
  k([-1.6, 1.42, 0.05], [1.1, 0.06, 0.7], "#C8D0D6", "metal"); tube(L, [7.75, 1.4, 3.4], [7.75, 2.0, 3.4], 0.07, "#B4BEC6", "metal"); tube(L, [7.75, 2.0, 3.4], [7.35, 1.95, 3.4], 0.07, "#B4BEC6", "metal"); for (let i = 0; i < 4; i++) cy(L, [-2.75 + i * 0.22, 1.58, -0.2], [0.17, 0.34, 0.17], ["#EDE9DC", "#8FBFA8", "#C9D8E6", "#EDE9DC"][i], "lisse", undefined, K, undefined, false);
  for (let i = 0; i < 4; i++) { tube(L, [6.96, 4.2, 5.4 + 0.3 * i], [6.96, 3.9, 5.4 + 0.3 * i], 0.03, "#8894A0", "metal"); }
  const R = dans(L, repere([7.3, 0, -0.1], -PI / 2)); R([0, 2.0, 0], [1.7, 4.0, 1.3], "#DCE6EA", "lisse", undefined, "réfrigérateur"); R([0, 2.55, 0.67], [1.62, 2.7, 0.05], "#EAF1F3", "lisse"); R([0, 0.6, 0.67], [1.62, 1.0, 0.05], "#EAF1F3", "lisse"); R([-0.62, 2.4, 0.73], [0.07, 1.0, 0.07], "#A4B0BA", "metal"); affiche(L, [6.61, 2.7, -0.3], -PI / 2, [0.72, 0.6], texDessin(), 0.05); affiche(L, [6.61, 1.72, 0.28], -PI / 2, [0.46, 0.38], texDessin(), -0.08);
  affiche(L, [7.83, 2.9, -2.4], -PI / 2, [1.0, 1.25], texArdoise(), 0); bx(L, [7.6, 1.3, -3.9], [0.7, 0.1, 1.5], BOIS, "bois", undefined, null, undefined, "tablette"); bx(L, [7.6, 0.65, -4.5], [0.6, 1.3, 0.1], BOIS2, "bois", undefined, null, undefined, "tablette"); pot(L, [7.55, 1.35, -4.0], 1.0, "#9DB6D2", 5);
  if (!q) table(L);
}
function chambre(L: ListeO): void {
  const { x0, x1, z0, z1 } = CHAMBRE, w = (o: object) => ({ c: MURC, k: "platre" as Fam, soubassement: { h: 1.05, c: BASC, k: "bois" as Fam }, cadre: BLANC, corniche: BLANC, plinthe: "#C4CCDE", ...o });
  bx(L, [(x0 + x1) / 2 - 0.02, -0.15, -0.5], [x1 - x0, 0.3, 11.3], "#B2906F", "parquet", undefined, null, undefined, "sol");
  mur(L, [x0, z0], [x1, z0], HAUT, w({ ouv: [{ d: FENC.x0 - x0, l: FENC.x1 - FENC.x0, h: FENC.y1 - FENC.y0, y: FENC.y0 }] }));
  mur(L, [x1, z0], [x1, SALON.z1], HAUT, { c: MURC, k: "platre", cadre: BLANC, corniche: BLANC, plinthe: "#C4CCDE", ouv: [{ d: PASSAGE.z0 - z0, l: PASSAGE.z1 - PASSAGE.z0, h: PASSAGE.h }] });
  bx(L, [x1 + 0.17, HAUT / 2, (PASSAGE.z1 + SALON.z1) / 2], [0.05, HAUT, SALON.z1 - PASSAGE.z1], MUR, "platre", undefined, null, undefined, false); bx(L, [x1 + 0.17, HAUT / 2, (z0 + PASSAGE.z0) / 2], [0.05, HAUT, PASSAGE.z0 - z0], MUR, "platre", undefined, null, undefined, false); bx(L, [x1 + 0.17, (HAUT + PASSAGE.h) / 2, (PASSAGE.z0 + PASSAGE.z1) / 2], [0.05, HAUT - PASSAGE.h, PASSAGE.z1 - PASSAGE.z0 + 0.1], MUR, "platre", undefined, null, undefined, false); // l'autre face, couleur du salon
  mur(L, [x1, z1], [x0, z1], HAUT, w({})); mur(L, [x0, z1], [x0, z0], HAUT, w({})); bx(L, [(x0 + x1) / 2, HAUT + 0.08, -0.5], [x1 - x0, 0.1, 11.3], "#DCE2EE", "platre", undefined, null, undefined, false);
  lit(L, repere([LIT.x, 0, LIT.z]), [LIT.l, LIT.p], "#7E93B4", "#F2F4F6", "#4F74A8", LIT.h); for (let i = 0; i < 5; i++) bx(L, [LIT.x - 1.0 + i * 0.5, LIT.h + 0.15, LIT.z + 0.55], [0.16, 0.012, 2.3], "#8FB0D8", "tissu", undefined, null, undefined, false);
  tapis(L, [-12.2, 0, 0.1], [5.4, 2.7], "#9DB3D0", "#E6EAF2", 0);
  // le coffre à jouets, sous la photo
  const [cx, , cz] = COFFRE.p, [cl, ch, cp] = COFFRE.s; bx(L, [cx, ch / 2 - 0.04, cz], [cl, ch - 0.08, cp], VERT, "bois", undefined, null, undefined, "coffre"); bx(L, [cx, ch - 0.04, cz], [cl + 0.08, 0.08, cp + 0.08], nuance(VERT, 1.16), "bois", undefined, null, undefined, "coffre"); for (const z of [-0.4, 0.4]) sp(L, [cx - cl / 2 - 0.02, ch * 0.55, cz + z], [0.12, 0.12, 0.12], BLANC, "lisse");
  // chevet, lampe, bureau, le petit lit de Nino, étagère, ballon
  const c = dans(L, null); c([-13.05, 0.45, -5.2], [0.95, 0.9, 0.85], BOIS, "bois", undefined, "chevet"); c([-13.05, 0.6, -4.76], [0.8, 0.36, 0.04], nuance(BOIS, 1.12)); cy(L, [-13.05, 1.08, -5.2], [0.14, 0.36, 0.14], "#5F86AE", "lisse", undefined, null, undefined, false); cy(L, [-13.05, 1.46, -5.2], [0.62, 0.48, 0.62], "#FBEFE0", "lum", undefined, null, 0.95, false);
  const N = repere([-19.6, 0, 1.9], PI / 2); lit(L, N, [2.0, 3.3], "#8FB4A4", "#F4F6F2", "#A9CDBE", 0.56); const b = dans(L, repere([-20.6, 0, -3.6], PI / 2)); b([0, 1.34, 0], [2.8, 0.1, 1.2], BOIS, "bois", undefined, "bureau"); for (const x of [-1.3, 1.3]) b([x, 0.65, 0], [0.1, 1.3, 1.1], BOIS2, "bois", undefined, "bureau"); b([0.3, 1.41, 0.1], [0.7, 0.03, 0.5], "#F6F6F2", "papier", [0, 0.2, 0]); livres(L, repere([-20.6, 0, -3.6], PI / 2), -1.2, 1.39, -0.3, 6, 71);
  affiche(L, [-21.42, 3.6, -3.6], PI / 2, [1.3, 1.06], texDessin(), 0.04); affiche(L, [-9.1, 4.2, z0 + 0.16], 0, [1.2, 0.98], texDessin(), -0.05); sp(L, [-16.4, 0.3, 3.6], [0.6, 0.6, 0.6], "#E9EEF2", "cuir"); for (let i = 0; i < 5; i++) sp(L, [-16.4 + 0.27 * Math.cos(i * 1.3), 0.3 + 0.2 * Math.sin(i * 2.1), 3.6 + 0.2 * Math.sin(i * 1.3) - 0.06], [0.2, 0.2, 0.2], "#4F74A8", "cuir");
  const S = repere([-15.2, 0, 4.7], PI), t = dans(L, S); for (const y of [2.6, 3.5]) { t([0, y, 0], [3.0, 0.09, 0.5], BOIS, "bois"); livres(L, S, -1.3, y + 0.05, 0, 9, Math.round(y * 9)); }
  bx(L, [(FENC.x0 + FENC.x1) / 2, FENC.y0 + 0.02, z0 + 0.34], [FENC.x1 - FENC.x0 + 0.2, 0.1, 0.6], BLANC, "bois", undefined, null, undefined, "rebord"); pot(L, [FENC.x1 - 0.3, FENC.y0 + 0.06, z0 + 0.4], 0.55, "#7FA0B8", 6);
}
/** Montants d'une fenêtre ouverte sur la nuit : cadre, croisillon léger, rideaux de lin tirés sur les côtés. */
function croisee(L: ListeO, f: { x0: number; x1: number; y0: number; y1: number }, z: number, c: string, croix: boolean): void {
  const x = (f.x0 + f.x1) / 2, l = f.x1 - f.x0, h = f.y1 - f.y0, y = (f.y0 + f.y1) / 2;
  if (croix) { bx(L, [x, y, z], [0.09, h, 0.1], BLANC, "bois", undefined, null, undefined, false); bx(L, [x, f.y0 + 0.62 * h, z], [l, 0.08, 0.1], BLANC, "bois", undefined, null, undefined, false); }
  tube(L, [f.x0 - 0.5, f.y1 + 0.3, z + 0.3], [f.x1 + 0.5, f.y1 + 0.3, z + 0.3], 0.07, "#7A8490", "metal"); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [x + s * (l / 2 + 0.38 - i * 0.15), y - 0.15, z + 0.27 + 0.05 * (i % 2)], [0.18, h + 0.9, 0.08], i % 2 ? nuance(c, 0.9) : c, "tissu", undefined, null, undefined, false);
}
// ------------------------------------------------------------------ La rue, derrière la porte
type Mais = { x: number; z: number; ry: number; l: number; h: number; c: string; t: string; g: number };
const MAISONS: Mais[] = [[-1, -14.6, 7.2, 5.6, "#A9BBD6", "#5E7192"], [-1, -22.6, 7.6, 7.4, "#D9CDB4", "#6E7E92"], [-1, -30.8, 7.4, 6.2, "#B7C8BC", "#4F6A80"], [-1, -39.0, 7.8, 8.0, "#C3B6D6", "#66749A"], [-1, -47.4, 7.6, 6.4, "#C9D3DE", "#5E7192"], [1, -13.8, 7.0, 6.6, "#C9BFA6", "#5E7192"], [1, -21.6, 7.4, 5.4, "#B9B2D8", "#6E7E92"], [1, -29.6, 7.4, 7.6, "#A8C2CE", "#4F6A80"], [1, -37.8, 7.8, 6.0, "#D6CCBC", "#66749A"], [1, -46.2, 7.6, 7.8, "#AFC4B8", "#5E7192"]].map(([s, z, l, h, c, t], i) => ({ x: (s as number) * X_FAC, z: z as number, ry: (-(s as number) * PI) / 2, l: l as number, h: h as number, c: c as string, t: t as string, g: i }));
/** Fenêtres allumées de la rue (repère de chaque maison) : `loin` = rang, pour les éteindre de la tour vers la maison. */
export const VITRES: Array<{ M: M4; p: V3; z: number }> = [];
for (const m of MAISONS) { const M = tr(null, [m.x, yRue(m.z), m.z], [0, m.ry, 0]), n = Math.round(m.l / 2.4), et = Math.floor(m.h / 2.9); for (let e = 0; e < et; e++) for (let i = 0; i < n; i++) if (!(e === 0 && i === 1) && alea(m.g * 13 + e * 5 + i * 3) > 0.34) VITRES.push({ M, p: [-m.l / 2 + (m.l * (i + 0.5)) / n, 1.95 + e * 2.8, 0.06], z: m.z }); }
function rue(L: ListeO, lampes = true): void {
  const a = Math.atan(PENTE); bx(L, [0, -0.3, -7.2], [44, 0.3, 2.2], "#8F9CB4", "pave", undefined, null, undefined, "sol"); // le sol de la maison dépasse : seuil
  bx(L, [0, yRue(-34) - 0.2, -34], [9.4, 0.3, 52.6], "#7F8DA8", "pave", [a, 0, 0], null, undefined, "sol"); for (const s of [-1, 1]) bx(L, [s * 5.6, yRue(-34) - 0.08, -34], [2.3, 0.34, 52.6], "#A3AFC4", "pierre", [a, 0, 0], null, undefined, false);
  bx(L, [0, 1.6, -100], [220, 0.4, 82], "#6C7FA0", "herbe", undefined, null, undefined, false); bx(L, [-17, -0.32, -30], [18, 0.3, 46], "#6E8E86", "herbe", undefined, null, undefined, false); bx(L, [17, -0.32, -30], [18, 0.3, 46], "#6E8E86", "herbe", undefined, null, undefined, false);
  bx(L, [0, 0.03, -6.75], [3.2, 0.1, 1.2], "#B9C2D0", "pierre", undefined, null, undefined, false);
  for (const m of MAISONS) {
    const M = tr(null, [m.x, yRue(m.z), m.z], [0, m.ry, 0]), q = dans(L, M), P = 5; q([0, m.h / 2 - 0.5, -P / 2], [m.l, m.h + 1, P], m.c, "platre"); q([0, 0.35, -P / 2 + 0.03], [m.l + 0.06, 0.8, P], nuance(m.c, 0.76), "pierre");
    for (const s of [-1, 1]) q([0, m.h + 0.98, -P / 2 + (s * (P / 2 + 0.3)) / 2], [m.l + 0.5, 0.2, 3.7], m.t, "beton", [s * 0.7, 0, 0]); for (let i = 0; i < 4; i++) q([0, m.h + 0.28 + i * 0.5, -P / 2], [m.l - 0.2, 0.52, P * (1 - (i + 0.6) / 4.6)], m.c, "platre");
    const n = Math.round(m.l / 2.4), et = Math.floor(m.h / 2.9); for (let e = 0; e < et; e++) for (let i = 0; i < n; i++) { const x = -m.l / 2 + (m.l * (i + 0.5)) / n; if (e === 0 && i === 1) { q([x, 1.45, 0.04], [1.3, 2.9, 0.1], ["#4F6E8E", "#6A8A78", "#7A6EA0"][m.g % 3]); q([x, 3.0, 0.08], [1.6, 0.14, 0.24], BLANC, "pierre"); continue; } const y = 1.95 + e * 2.8; q([x, y, 0.02], [1.1, 1.36, 0.07], "#43557A", "lisse"); q([x, y, 0.09], [0.07, 1.36, 0.06], BLANC); q([x, y + 0.72, 0.09], [1.3, 0.1, 0.12], BLANC); q([x, y - 0.74, 0.14], [1.36, 0.1, 0.3], "#D6DCE4", "pierre"); }
  }
  if (lampes) for (const [x, y, z] of REVERBERES) { const s = Math.sign(x); cy(L, [x, y + 0.2, z], [0.34, 0.4, 0.34], "#3C4A66", "metal", undefined, null, undefined, false); cy(L, [x, y + 2.3, z], [0.13, 4.6, 0.13], "#3C4A66", "metal", undefined, null, undefined, false); bx(L, [x - s * 0.34, y + 4.62, z], [0.8, 0.09, 0.09], "#3C4A66", "metal", undefined, null, undefined, false); cy(L, [x - s * 0.7, y + 4.55, z], [0.56, 0.12, 0.56], "#3C4A66", "metal", undefined, null, undefined, false); }
}
/** La maison vue de la rue (version 2) : une façade, sa brèche, un toit. Dedans, les vraies pièces ; quand toute la maison saute (« leve »), une lumière chaude à leur place. */
let FACADE: ListeO | null = null;
export const pignon = (L: ListeO, M: M4 | null = null): void => bx(L, [8.36, 3.87, 1.4], [0.14, 7.75, 15.4], nuance("#D8D2C6", 0.9), "platre", undefined, M, undefined, false);
export function facade(): ListeO {
  if (FACADE) return FACADE; const L = liste(), z = -6.3, x0 = -21.9, c = "#D8D2C6", t = "#566B90";
  mur(L, [x0, z], [8.3, z], 7.75, { c, k: "platre", ep: 0.14, plinthe: null, soubassement: { h: 0.9, c: "#9AA3B4", k: "pierre" }, ouv: [{ d: BRECHE.x0 - x0, l: BRECHE.x1 - BRECHE.x0, h: BRECHE.h }, { d: FEN.x0 - x0, l: FEN.x1 - FEN.x0, h: FEN.y1 - FEN.y0, y: FEN.y0 }, { d: FENC.x0 - x0, l: FENC.x1 - FENC.x0, h: FENC.y1 - FENC.y0, y: FENC.y0 }] });
  bx(L, [x0 - 0.06, 3.87, -0.5], [0.14, 7.75, 11.6], nuance(c, 0.9), "platre", undefined, null, undefined, false);
  for (const f of [FEN, FENC]) { bx(L, [(f.x0 + f.x1) / 2, f.y0 - 0.1, z - 0.14], [f.x1 - f.x0 + 0.5, 0.16, 0.36], BLANC, "pierre", undefined, null, undefined, false); bx(L, [(f.x0 + f.x1) / 2, f.y1 + 0.12, z - 0.1], [f.x1 - f.x0 + 0.5, 0.2, 0.24], BLANC, "pierre", undefined, null, undefined, false); for (const s of [-1, 1]) bx(L, [s < 0 ? f.x0 - 0.5 : f.x1 + 0.5, (f.y0 + f.y1) / 2, z - 0.12], [0.86, f.y1 - f.y0 + 0.1, 0.09], "#4F6E8E", "bois", undefined, null, undefined, false); }
  // le toit : deux pans, le faîte, la rive, une cheminée
  const cx = (x0 + 8.3) / 2, l = 31.4, h = 5.2, p = 8.0, a = Math.atan2(h, p), w = Math.hypot(h, p) + 0.5; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7; bx(L, [cx, 7.72 + h * u, 1.5 + s * p * (1 - u) + s * 0.2], [l - 0.02 * i, 0.22, w / 7 + 0.16], nuance(t, i % 2 ? 1.04 : 0.94), "beton", [s * a, 0, 0], null, undefined, false); }
  bx(L, [cx, 7.72 + h, 1.5], [l + 0.1, 0.26, 0.5], nuance(t, 0.8), "beton", undefined, null, undefined, false); for (const x of [x0 - 0.2, 8.5]) for (let i = 0; i < 6; i++) bx(L, [x < 0 ? x0 + 0.1 : 8.25, 7.75 + (h * (i + 0.5)) / 6, 1.5], [0.16, h / 6 + 0.02, 2 * p * (1 - (i + 0.5) / 6)], c, "platre", undefined, null, undefined, false);
  bx(L, [-5.2, 12.0, 3.0], [1.5, 3.4, 1.3], "#A79C92", "pierre", undefined, null, undefined, false); bx(L, [-5.2, 13.75, 3.0], [1.8, 0.26, 1.6], "#7F8DA8", "pierre", undefined, null, undefined, false); return (FACADE = L);
}
const fixes = new Map<string, ListeO>();
/** `sans` = « E » : sans le mur de la cuisine (quand la caméra est derrière lui). */
export function decor(sans = ""): ListeO {
  const deja = fixes.get(sans); if (deja) return deja; const L = liste(), q = sans.includes("q"); if (sans !== "leve") { salon(L, sans); chambre(L); croisee(L, FEN, -6, "#DCE4EC", true); croisee(L, FENC, -6, "#D6DEEC", false); if (q) { fondre(L, facade()); if (!sans.includes("E")) pignon(L); } } rue(L, !q && sans !== "leve"); fixes.set(sans, L); return L;
}
/** Position de l'ampoule du réverbère `i`. */
export const ampoule = (i: number): V3 => { const [x, y, z] = REVERBERES[i]; return [x - Math.sign(x) * 0.7, y + 4.36, z]; };
export { BLANC, BAS, BOIS, BOIS2, MUR, bille, bx, cy, fondre, lueur, poussiere, pq, sp, tr, type Cam3 };
