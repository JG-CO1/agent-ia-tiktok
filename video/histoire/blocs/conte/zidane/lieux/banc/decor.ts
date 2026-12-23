/** Lieu « banc » — les décors fixes : deux stades, couloir du vestiaire, salon, salle de classe, terrain d'entraînement, tunnel de Madrid, salle de presse, trottoir du kiosque, stade vide à l'aube. PUR. */
import { affiche, arbre, banc, cadre, canape, carton, chaise, etagere, fenetre, lampadaire, mur, nuance, pileLivres, plante, radiateur, repere, sol, suspension, table, tapis, touffes } from "../../../atelier/decors";
import { but, pelouse } from "../../commun";
import { cuvette, tronconne } from "../stade98/stade";
import type { Ou } from "./coupe";
import { BANC, HB, PI, RB, alea, bx, cy, liste, pq, sp, tr, tube, type ListeO, type M4, type V3 } from "./outils";
import { texDate, texPhoto, texTableau } from "./toile";

const N = false as const;
// ------------------------------------------------------------------ Le banc de touche (le vrai fil rouge du chapitre)
/** Sept sièges coques, abri de verre bombé, montants clairs. Assise à `HB`. */
export function bancTouche(L: ListeO, c: string, clair = "#E8ECF2", fond = true): void {
  const M = repere(BANC, RB);
  bx(L, [0, HB - 0.07, 0.0], [6.5, 0.14, 0.74], nuance(c, 0.8), "lisse", undefined, M, undefined, "banc");
  for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.92; bx(L, [x, HB - 0.005, 0.02], [0.84, 0.03, 0.66], c, "cuir", undefined, M, undefined, N); bx(L, [x, HB + 0.56, -0.46], [0.82, 1.06, 0.12], c, "cuir", [-0.1, 0, 0], M, undefined, "dossier"); bx(L, [x, HB + 0.56, -0.53], [0.86, 1.1, 0.06], nuance(c, 0.6), "lisse", [-0.1, 0, 0], M, undefined, N); }
  for (const x of [-2.7, 0, 2.7]) bx(L, [x, (HB - 0.12) / 2, -0.05], [0.14, HB - 0.12, 0.6], "#8A92A2", "metal", undefined, M, undefined, "pied de banc");
  if (fond) for (const x of [-3.62, 3.62]) { // joues et montants de l'abri (à l'aube : un simple banc, rien entre eux et le ciel)
    bx(L, [x, 1.75, -0.35], [0.05, 3.4, 1.4], "#CFE4F2", "verre", undefined, M, undefined, "joue de l'abri");
    for (const [z, h] of [[-1.05, 3.4], [0.36, 3.42]] as const) bx(L, [x, h / 2, z], [0.12, h, 0.12], clair, "metal", undefined, M, undefined, "montant");
  }
  if (fond) bx(L, [0, 1.75, -1.06], [7.2, 3.4, 0.05], "#CFE4F2", "verre", undefined, M, undefined, "fond de l'abri");
  if (fond) for (const [y, z, r] of [[3.52, -0.72, -0.34], [3.72, 0.02, 0.02], [3.6, 0.72, 0.36]] as const) bx(L, [0, y, z], [7.36, 0.05, 0.78], "#CFE4F2", "verre", [r, 0, 0], M, undefined, N);
  if (fond) for (const [y, z] of [[3.42, -1.06], [3.64, 0.36], [3.46, 1.06]] as const) bx(L, [0, y, z], [7.4, 0.09, 0.09], clair, "metal", undefined, M, undefined, N);
  bx(L, [0, 0.02, -0.1], [7.4, 0.06, 2.0], "#B8C0CC", "beton", undefined, M, undefined, N);
}
function stade(L: ListeO, q: "madrid" | "berlin" | "aube"): void {
  if (q === "madrid") cuvette(L, { beton: "#9AA2B6", bandes: ["#F2F0EA", "#C9CFDC", "#E8D9A8"], lumBande: 0.5, toit: "#E4E8EF" });
  else if (q === "berlin") cuvette(L, { beton: "#5E6784", bandes: ["#2448B0", "#F2F0EA", "#D8323A"], lumBande: 0.7, toit: "#8A94AC" });
  else cuvette(L, { beton: "#8E96AA", bandes: ["#2448B0", "#2E54C0"], lumBande: 0.22, toit: "#D4DAE6", sieges: "#2E50A0" });
  const P = liste(); pelouse(P, q === "berlin" ? { c: "#3E8A4A", c2: "#357C42" } : q === "aube" ? { c: "#5E9E56", c2: "#548F4E" } : {}); but(P, 0, -40, -1); if (q === "aube") but(P, 0, 40, 1); tronconne(P, 6, 0.05);
  for (const k of ["b", "c", "s"] as const) for (const x of P[k]) L[k].push(x); for (const x of P.p) L.p.push(x);
  bancTouche(L, q === "aube" ? "#2448B0" : q === "berlin" ? "#3A4666" : "#F2F3F6", q === "madrid" ? "#C8A860" : "#E8ECF2", q !== "aube");
}
// ------------------------------------------------------------------ Le couloir du vestiaire
export const COULOIR = { l: 2.3, h: 4.2, zP: -13, porte: 1.7, hP: 3.3 };
export const SOULIERS: V3 = [0.92, 0, -11.85];
function couloir(L: ListeO): void {
  const { l, h, zP, porte, hP } = COULOIR;
  sol(L, 0, -4, l * 2 + 0.4, 22, "#5E6674", "carrelage"); bx(L, [0, h + 0.15, -3], [l * 2 + 0.6, 0.3, 20.6], "#4A505E", "beton", undefined, null, undefined, "plafond");
  for (const s of [-1, 1] as const) { mur(L, [s * l, 7], [s * l, zP], h, { c: "#8A93A4", k: "platre", soubassement: { h: 1.5, c: "#3E5684", k: "lisse" }, corniche: null, plinthe: "#2E3A54" }); for (let i = 0; i < 5; i++) bx(L, [s * (l - 0.17), 2.6, 4 - i * 4], [0.12, 5.2, 0.34], "#6E7688", "beton", undefined, null, undefined, N); tube(L, [s * (l - 0.3), h - 0.35, 7], [s * (l - 0.3), h - 0.35, zP + 0.2], 0.17, s > 0 ? "#B0483A" : "#A8B0BE", "metal"); }
  mur(L, [-l, zP], [l, zP], h, { c: "#8A93A4", soubassement: { h: 1.5, c: "#3E5684", k: "lisse" }, corniche: null, ouv: [{ d: l - porte / 2, l: porte, h: hP }], cadre: "#D8DCE4" });
  sol(L, 0, -16.6, 8, 7, "#C8B08A", "parquet"); bx(L, [0, 2.4, -19.6], [9, 5.4, 0.3], "#FFE2B0", "lum", undefined, null, 1.5, "mur du fond"); for (const s of [-1, 1]) bx(L, [s * 3.8, 2.4, -16.6], [0.2, 5.4, 6.8], "#E8C898", "platre", undefined, null, undefined, "mur"); bx(L, [0, 5.0, -16.6], [8, 0.2, 7], "#E8D2A8", "platre", undefined, null, undefined, "plafond");
  for (let i = 0; i < 4; i++) { bx(L, [0, h - 0.04, 5 - i * 4.6], [0.34, 0.1, 1.9], "#E4ECF8", "lum", undefined, null, i === 3 ? 0.25 : 0.9, N); bx(L, [0, h - 0.02, 5 - i * 4.6], [0.5, 0.06, 2.1], "#3A4050", "metal", undefined, null, undefined, N); }
  // extincteur, chariot de serviettes, bouteilles, pancarte sans texte
  cy(L, [-1.98, 1.25, -6.4], [0.3, 0.86, 0.3], "#C8262E", "lisse", undefined, null, undefined, "extincteur"); cy(L, [-1.98, 1.74, -6.4], [0.12, 0.14, 0.12], "#22242C", "metal", undefined, null, undefined, N);
  bx(L, [-1.72, 0.62, -9.2], [0.8, 1.1, 1.3], "#A8B2C2", "tole", undefined, null, undefined, "chariot"); for (let i = 0; i < 5; i++) bx(L, [-1.72, 1.22 + i * 0.13, -9.2], [0.66, 0.12, 1.08 - 0.06 * i], i % 2 ? "#F4F2EA" : "#DCE4F0", "tissu", [0, 0.05 * (i % 3), 0], null, undefined, N);
  for (let i = 0; i < 4; i++) cy(L, [1.9, 0.27, -5.2 + i * 0.34], [0.2, 0.54, 0.2], "#A8D0E4", "verre", undefined, null, undefined, N);
}
// ------------------------------------------------------------------ Le salon
export const CANAPE: V3 = [0, 0, -1.75], PORTE_S: V3 = [3.1, 0, -3.6];
function salon(L: ListeO): void {
  sol(L, 0, 1.2, 13.4, 10.4, "#B88A5A", "parquet");
  mur(L, [-6.4, -3.6], [6.4, -3.6], 5.0, { c: "#D9C7A6", ouv: [{ d: 5.0, l: 2.8, h: 1.7, y: 2.35 }, { d: 9.5, l: 1.5, h: 3.3 }] });
  mur(L, [-6.4, 6], [-6.4, -3.6], 5.0, { c: "#CDBB98" }); mur(L, [6.4, -3.6], [6.4, 6], 5.0, { c: "#CDBB98" });
  fenetre(L, [0, 3.2, -3.62], 0, 2.8, 1.7, { dehors: "#BFE0F4", lum: 1.0, rideau: "#E8DCC0" });
  bx(L, [4.0, 1.7, -6.4], [6, 5, 0.2], "#CFE6F4", "lum", undefined, null, 1.0, N); sol(L, 3.8, -5.2, 5, 3, "#A8B89A", "herbe"); for (let i = 0; i < 4; i++) sp(L, [2.6 + i * 0.9, 0.7, -5.9], [1.3, 1.5, 0.9], i % 2 ? "#4E8A4A" : "#5E9A50", "sans");
  canape(L, repere(CANAPE), 3.7, "#5E7E9A", HB, ["#E8B04A", "#C86A4A"]); tapis(L, [0, 0, 0.7], [5.4, 3.8], "#A8503E", "#E8D2A8");
  etagere(L, repere([-4.6, 0, -3.1]), [2.3, 3.6, 0.7], 4); lampadaire1(L, [-2.7, 0, -2.5]); plante(L, [2.45, 0, -3.0], 2.3, 0, "#C86A3E", 3); plante(L, [-5.7, 0, 1.4], 2.0, 0, "#5E7E6A", 8);
  cadre(L, [-2.4, 3.3, -3.4], 0, [1.1, 0.82], texPhoto(0), "#6A3E22"); cadre(L, [2.05, 3.5, -3.4], 0, [0.9, 0.68], texPhoto(1), "#3A2A20");
  bx(L, [5.7, 1.9, -1.4], [0.5, 0.12, 2.2], "#7A5232", "bois", undefined, null, undefined, N); for (let i = 0; i < 4; i++) bx(L, [5.75, 2.14, -2.2 + i * 0.52], [0.26, 0.36, 0.3], ["#E8B83A", "#D8DEE8", "#C8323A", "#3E8A5A"][i], "lisse", undefined, null, undefined, N);
  pileLivres(L, [-3.3, 0, -1.5], 5, 3); radiateur(L, repere([-6.1, 0, -1.6], PI / 2), 1.8);
}
function lampadaire1(L: ListeO, p: V3): void { cy(L, [p[0], 0.06, p[2]], [0.6, 0.12, 0.6], "#3A3230", "metal", undefined, null, undefined, "lampadaire"); cy(L, [p[0], 1.5, p[2]], [0.08, 3, 0.08], "#8A6A3A", "metal", undefined, null, undefined, "lampadaire"); cy(L, [p[0], 3.1, p[2]], [0.9, 0.7, 0.9], "#F6DDA8", "lum", undefined, null, 0.9, N); }
// ------------------------------------------------------------------ La salle de classe
export const PUPITRE: V3 = [0, 0, 1.12], BUREAU: V3 = [0.75, 0, 4.0], HBUR = 1.18, PORTE_C: V3 = [2.5, 0, -5.2];
/** Table d'écolier. `h` = dessus du plateau. */
export function tableEcole(L: ListeO, M: M4, l: number, h: number, p: number, c = "#D8A868", nom: string | false = "pupitre"): void {
  bx(L, [0, h - 0.04, 0], [l, 0.08, p], c, "bois", undefined, M, undefined, nom); bx(L, [0, h - 0.045, 0], [l + 0.05, 0.05, p + 0.05], "#3E7A5A", "lisse", undefined, M, undefined, N); bx(L, [0, h - 0.15, -p * 0.05], [l - 0.24, 0.1, p - 0.26], "#8A9098", "metal", undefined, M, undefined, N);
  for (const x of [-1, 1]) for (const z of [-1, 1]) bx(L, [x * (l / 2 - 0.1), (h - 0.1) / 2, z * (p / 2 - 0.1)], [0.07, h - 0.1, 0.07], "#3E7A5A", "metal", undefined, M, undefined, N);
}
function classe(L: ListeO): void {
  sol(L, 0, 0.4, 13, 11.6, "#C89A62", "parquet");
  mur(L, [-6.2, -5.2], [6.2, -5.2], 4.7, { c: "#EFE4C6", soubassement: { h: 1.5, c: "#7FA68C", k: "platre" }, ouv: [{ d: 8.7, l: 1.6, h: 3.4 }] });
  mur(L, [-6.2, 6.1], [-6.2, -5.2], 4.7, { c: "#EFE4C6", soubassement: { h: 1.5, c: "#7FA68C", k: "platre" }, ouv: [{ d: 1.2, l: 2.6, h: 2.1, y: 1.8 }, { d: 4.6, l: 2.6, h: 2.1, y: 1.8 }, { d: 8.0, l: 2.6, h: 2.1, y: 1.8 }] });
  mur(L, [6.2, -5.2], [6.2, 6.1], 4.7, { c: "#EADDBC", soubassement: { h: 1.5, c: "#7FA68C", k: "platre" } }); mur(L, [-6.2, 6.1], [6.2, 6.1], 4.7, { c: "#EFE4C6", soubassement: { h: 1.5, c: "#7FA68C", k: "platre" } });
  for (const z of [3.6, 0.2, -3.2]) fenetre(L, [-6.22, 2.85, z], PI / 2, 2.6, 2.1, { dehors: "#D8ECF8", lum: 1.15 });
  bx(L, [0, 4.8, 0.4], [12.8, 0.2, 11.8], "#F2EADA", "platre", undefined, null, undefined, "plafond"); for (const x of [-3, 3]) for (const z of [-2.4, 2.4]) { bx(L, [x, 4.66, z], [0.5, 0.1, 2.4], "#FFF8E6", "lum", undefined, null, 0.7, N); }
  // tableau noir au mur avant, estrade fine, bureau du formateur
  bx(L, [0, 2.85, 5.9], [5.7, 2.5, 0.12], "#8A5A34", "bois", undefined, null, undefined, N); pq(L, [0, 2.85, 5.83], [5.44, 2.27], texTableau(), { r: [0, PI, 0], rug: 0.95 }); bx(L, [0, 1.56, 5.76], [5.4, 0.08, 0.26], "#A8743E", "bois", undefined, null, undefined, N); for (let i = 0; i < 4; i++) cy(L, [-1.4 + i * 0.4, 1.64, 5.74], [0.07, 0.26, 0.07], ["#F4F2E6", "#FFE27A", "#F4F2E6", "#FFB8A8"][i], "mat", [0, 0, PI / 2], null, undefined, N);
  table(L, repere(BUREAU), [3.0, HBUR, 1.05], "#A8743E", "bois", "bureau"); bx(L, [BUREAU[0], 0.62, BUREAU[2] - 0.46], [2.7, 0.9, 0.06], "#8E5E34", "bois", undefined, null, undefined, N); pileLivres(L, [1.9, HBUR, 4.15], 4, 6); cy(L, [-0.44, HBUR + 0.14, 4.26], [0.22, 0.28, 0.22], "#3A6A9A", "lisse", undefined, null, undefined, N); for (let i = 0; i < 3; i++) cy(L, [-0.44 + 0.05 * (i - 1), HBUR + 0.36, 4.26], [0.035, 0.3, 0.035], ["#E8B83A", "#C8323A", "#2A2E38"][i], "bois", [0.1 * i, 0, 0.14 * (i - 1)], null, undefined, N);
  // la petite chaise du grand élève, et quatre places normales
  chaise(L, repere([PUPITRE[0], 0, 0.2]), 0.3, "#C8824A"); for (const [x, z] of PLACES) { chaise(L, repere([x, 0, z]), HB, "#8A5E3A"); tableEcole(L, repere([x, 0, z + 1.02]), 1.7, 1.12, 0.8, "#CFA468"); bx(L, [x - 0.3, 1.135, z + 1.0], [0.44, 0.03, 0.56], "#F6F2E6", "papier", [0, 0.1, 0], null, undefined, N); cy(L, [x + 0.5, 1.22, z + 1.05], [0.17, 0.2, 0.17], ["#E8E4DA", "#7AA0B8", "#C86A4A", "#E8E4DA"][Math.abs(Math.round(x)) % 4], "lisse", undefined, null, undefined, N); }
  // vie : portemanteaux, cartable, globe, affiches dessinées, plante
  bx(L, [-1.6, 2.5, -4.98], [5.6, 0.14, 0.1], "#8A5E36", "bois", undefined, null, undefined, N); for (let i = 0; i < 6; i++) { sp(L, [-4.0 + i * 0.95, 2.44, -4.86], [0.12, 0.12, 0.2], "#D8B44A", "metal"); if (i !== 2) bx(L, [-4.0 + i * 0.95, 1.86, -4.84], [0.6, 1.15, 0.2], ["#3A5A8A", "#A84A3A", "#000000", "#5E7A4E", "#C89A4A", "#4A4E5A"][i], "tissu", [0, 0, 0.04 * (i % 3 - 1)], null, undefined, N); }
  sp(L, [4.9, 1.9, -4.4], [0.9, 0.9, 0.9], "#5E9AC8", "lisse"); bx(L, [4.9, 0.7, -4.4], [1.2, 1.4, 0.8], "#A8743E", "bois", undefined, null, undefined, "meuble"); cadre(L, [6.0, 2.9, 1.4], -PI / 2, [1.5, 1.1], texPhoto(1), "#E8E0D0"); cadre(L, [6.0, 3.0, -1.6], -PI / 2, [1.2, 0.9], texPhoto(0), "#E8E0D0");
  plante(L, [-5.5, 0, 5.3], 2.2, 0, "#C86A3E", 5); radiateur(L, repere([-5.9, 0, 0.2], PI / 2), 2.0);
  bx(L, [2.5, 1.7, -8.0], [6, 5, 0.2], "#FFE6B8", "lum", undefined, null, 1.35, N); sol(L, 2.6, -6.8, 5, 3, "#B8A488", "carrelage"); // couloir clair derrière la porte
}
export const PLACES: Array<[number, number]> = [[-3.1, -0.3], [-3.3, -3.0], [4.5, -0.6], [-0.35, -3.1]];
// ------------------------------------------------------------------ Le petit terrain d'entraînement
export const GRADIN: V3 = [0, 0, -7.4];
function herbe(L: ListeO): void {
  const P = liste(); bx(P, [0, -0.15, 0], [90, 0.3, 90], "#559A44", "herbe", undefined, null, undefined, "sol"); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) bx(P, [-24 + j * 6, -0.02, -14 + i * 6], [6.01, 0.06, 3], "#60A64E", "herbe", undefined, null, undefined, N);
  for (let i = 0; i < 9; i++) bx(P, [-24 + i * 6, 0.0, -3.4], [6.01, 0.06, 0.15], "#F4F6F0", "mat", undefined, null, undefined, N); for (const k of [L]) for (const x of P.b) k.b.push(x);
  // petite tribune : trois marches, douze places
  for (let k = 0; k < 3; k++) bx(L, [GRADIN[0], 0.3 + 0.27 * k, GRADIN[2] - k * 1.0], [7.6, 0.6 + 0.54 * k, 1.0], k % 2 ? "#A8AEB8" : "#B8BEC8", "beton", undefined, null, undefined, "gradin"); for (const s of [-1, 1]) for (const z of [0.4, -2.5]) tube(L, [s * 3.9, 0, GRADIN[2] + z], [s * 3.9, z > 0 ? 1.4 : 2.9, GRADIN[2] + z], 0.09, "#6E7688", "metal"); for (const s of [-1, 1]) tube(L, [s * 3.9, 1.4, GRADIN[2] + 0.4], [s * 3.9, 2.9, GRADIN[2] - 2.5], 0.08, "#6E7688", "metal");
  for (let i = 0; i < 9; i++) { const x = -22 + i * 5.6; for (const y of [0.4, 1.3, 2.2]) if (Math.abs(x + 2.8) > 5) tube(L, [x, y, -12.5], [x + 5.6, y, -12.5], 0.05, "#D8DCE4", "metal"); cy(L, [x, 1.2, -12.5], [0.12, 2.4, 0.12], "#D8DCE4", "metal", undefined, null, undefined, N); }
  for (let i = 0; i < 16; i++) arbre(L, [-34 + i * 4.6, 0, -18 - 5 * alea(i)], 8 + 4 * alea(i * 3), 0, { g: i, c: i % 3 ? "#4E8A4A" : "#6A9A48" });
  bx(L, [15, 2.4, -16], [15, 4.8, 5], "#E4DCC8", "platre", undefined, null, undefined, "bâtiment"); bx(L, [15, 5.0, -15.8], [15.8, 0.5, 6], "#B0563E", "sans", undefined, null, undefined, N); for (let i = 0; i < 5; i++) { bx(L, [9.6 + i * 2.7, 2.6, -13.45], [1.5, 1.7, 0.1], "#8AB0C8", "lisse", undefined, null, undefined, N); bx(L, [9.6 + i * 2.7, 1.66, -13.35], [1.8, 0.14, 0.3], "#F4EEE0", "bois", undefined, null, undefined, N); }
  for (const x of [-12, 12]) { for (const k of [-1, 1]) cy(L, [x + k * 2.4, 1.2, -6], [0.13, 2.4, 0.13], "#FBFBF8", "lisse", undefined, null, undefined, "poteau"); tube(L, [x - 2.4, 2.4, -6], [x + 2.4, 2.4, -6], 0.13, "#FBFBF8", "lisse"); for (let i = 0; i <= 9; i++) tube(L, [x - 2.4 + i * 0.533, 2.4, -6], [x - 2.4 + i * 0.533, 0, -7.1], 0.03, "#E8ECF0"); for (let i = 1; i < 5; i++) tube(L, [x - 2.4, 2.4 - i * 0.5, -6 - i * 0.22], [x + 2.4, 2.4 - i * 0.5, -6 - i * 0.22], 0.03, "#E8ECF0"); }
  banc(L, repere([-7.2, 0, -4.8]), 3, "#A8703E"); touffes(L, 0, -10.4, 44, 3, 120, 0, "#6AA84E", 0, 4);
  for (const [x, z] of [[-18, -9], [20, -9]] as const) lampadaire(L, [x, 0, z], x > 0 ? -0.6 : 0.6, 0, 7);
  // affaires : filet à ballons posé, gourdes, sac
  for (let i = 0; i < 6; i++) sp(L, [-9.6 + (i % 3) * 0.5, 0.27 + Math.floor(i / 3) * 0.42, -4.6 + 0.2 * (i % 2)], [0.52, 0.52, 0.52], i % 2 ? "#F4F2EC" : "#F0C83A", "lisse");
}
// ------------------------------------------------------------------ Le tunnel de Madrid
export const TUNNEL = { l: 3.7, h: 6.4, z1: -44 };
function tunnel(L: ListeO): void {
  const { l, h, z1 } = TUNNEL;
  sol(L, 0, -18, l * 2 + 1, 56, "#3A4258", "lisse");
  for (let i = 0; i < 14; i++) { const z = 8 - i * 4; bx(L, [0, 0.01, z - 2], [2.6, 0.06, 4.01], "#E8E4D8", "tissu", undefined, null, undefined, N); for (const s of [-1, 1]) { bx(L, [s * 1.36, 0.015, z - 2], [0.1, 0.07, 4.01], "#C8A24A", "metal", undefined, null, undefined, N); bx(L, [s * (l + 0.1), h / 2, z - 2], [0.3, h, 4.02], i % 2 ? "#5E6A8A" : "#6A7698", "beton", undefined, null, undefined, "mur"); bx(L, [s * (l - 0.2), h / 2, z], [0.5, h, 0.62], "#DCE0EA", "lisse", undefined, null, undefined, "pilier"); bx(L, [s * (l - 0.47), h / 2, z], [0.05, h - 0.5, 0.12], "#FFF2D0", "lum", undefined, null, 1.7, N); bx(L, [s * (l - 0.12), 1.0, z - 2], [0.08, 0.1, 3.4], "#C8A24A", "metal", undefined, null, undefined, N); } bx(L, [0, h - 0.1, z], [l * 2, 0.5, 0.62], "#DCE0EA", "lisse", undefined, null, undefined, N); bx(L, [0, h - 0.38, z], [l * 2 - 1.4, 0.05, 0.12], "#FFF2D0", "lum", undefined, null, 1.7, N); }
  bx(L, [0, h + 0.2, -18], [l * 2 + 0.6, 0.3, 56], "#4A5472", "beton", undefined, null, undefined, "plafond");
  // la sortie : lumière, pelouse et tribune blanche
  bx(L, [0, -0.1, z1 - 14], [60, 0.2, 24], "#5EA64E", "herbe", undefined, null, undefined, N); bx(L, [0, 11, z1 - 26], [80, 26, 0.4], "#FFFDF2", "lum", undefined, null, 1.5, N); for (let i = 0; i < 90; i++) { const x = (alea(i * 3) - 0.5) * 34, y = 1.5 + 9 * alea(i * 5); sp(L, [x, y, z1 - 24], [0.9, 1.2, 0.4], alea(i) > 0.5 ? "#D8DEEA" : "#EDEFF4", "sans"); }
}
// ------------------------------------------------------------------ La salle de presse, et le trottoir du kiosque
export const PULTE: V3 = [0, 0, -1.2];
function presse(L: ListeO): void {
  sol(L, 0, 1.5, 16, 14, "#4A5672", "tissu"); mur(L, [-8, -5], [8, -5], 6, { c: "#24386E", k: "tissu", corniche: null, plinthe: "#16224A" }); mur(L, [-8, 8], [-8, -5], 6, { c: "#30406C", k: "tissu", corniche: null }); mur(L, [8, -5], [8, 8], 6, { c: "#30406C", k: "tissu", corniche: null });
  bx(L, [0, 0.12, -2.6], [9.4, 0.24, 4.4], "#1E2E5E", "tissu", undefined, null, undefined, "estrade"); bx(L, [0, 0.2, -0.38], [9.4, 0.1, 0.06], "#FFD84A", "lum", undefined, null, 0.7, N);
  bx(L, [0, 3.7, -4.76], [8.2, 3.5, 0.14], "#10183A", "lisse", undefined, null, undefined, N); pq(L, [0, 3.7, -4.67], [7.9, 3.29], texDate(), { brut: 0.85 });
  for (const s of [-1, 1]) { bx(L, [s * 5.6, 2.9, -4.7], [1.5, 5.0, 0.1], "#2448B0", "tissu", undefined, null, undefined, N); bx(L, [s * 6.5, 2.9, -4.7], [0.3, 5.0, 0.1], "#F2F0EA", "tissu", undefined, null, undefined, N); bx(L, [s * 6.85, 2.9, -4.7], [0.3, 5.0, 0.1], "#D8323A", "tissu", undefined, null, undefined, N); plante(L, [s * 4.2, 0.24, -4.0], 2.0, 0, "#E8E4DA", s + 4); }
  // le pupitre bleu
  const M = repere([PULTE[0], 0.24, PULTE[2]]); bx(L, [0, 0.72, 0], [1.5, 1.44, 0.6], "#2448B0", "lisse", undefined, M, undefined, "pupitre"); bx(L, [0, 1.48, 0.02], [1.76, 0.1, 0.8], "#F2F0EA", "lisse", [0.1, 0, 0], M, undefined, N); bx(L, [0, 0.72, 0.31], [1.2, 0.1, 0.03], "#F2F0EA", "lisse", undefined, M, undefined, N); bx(L, [0, 0.54, 0.31], [1.2, 0.06, 0.03], "#D8323A", "lisse", undefined, M, undefined, N);
  for (const [x, r] of [[-0.42, 0.25], [-0.2, 0.08], [0.24, -0.1], [0.46, -0.28]] as const) { const a: V3 = [PULTE[0] + x, 1.76, PULTE[2] + 0.2], b: V3 = [PULTE[0] + x * 0.62, 2.14, PULTE[2] + 0.02]; tube(L, a, b, 0.035, "#1E2028", "metal"); sp(L, b, [0.13, 0.13, 0.13], ["#22242C", "#3A6AA8", "#22242C", "#C8323A"][Math.round((x + 0.42) * 3.4) % 4], "laine"); void r; }
  for (const x of [-6, -2, 2, 6]) { bx(L, [x, 5.7, 2.4], [0.5, 0.5, 0.7], "#1A1E2A", "metal", [0.5, 0, 0], null, undefined, N); bx(L, [x, 5.5, 2.1], [0.4, 0.4, 0.06], "#FFF4D8", "lum", [0.5, 0, 0], null, 2.2, N); } tube(L, [-7.8, 5.95, 2.4], [0, 5.95, 2.4], 0.1, "#8A92A2", "metal"); tube(L, [0, 5.95, 2.4], [7.8, 5.95, 2.4], 0.1, "#8A92A2", "metal");
}
function rue(L: ListeO): void {
  sol(L, 0, 0, 22, 18, "#A89C8A", "pave"); bx(L, [0, 0.05, -3.4], [22, 0.3, 0.4], "#C8C0B0", "pierre", undefined, null, undefined, N); mur(L, [-11, -6], [11, -6], 7, { c: "#D8C4A0", soubassement: { h: 1.6, c: "#B8A488", k: "pierre" } });
  bx(L, [-2.6, 1.3, -4.4], [3.8, 2.6, 1.9], "#2E7A5A", "tole", undefined, null, undefined, "kiosque"); bx(L, [-2.6, 2.9, -3.9], [4.4, 0.16, 3.0], "#D8323A", "tissu", [0.12, 0, 0], null, undefined, N); for (let i = 0; i < 4; i++) bx(L, [-3.95 + i * 0.9, 1.5, -3.4], [0.7, 0.95, 0.05], ["#F4EEDC", "#E8D8B0", "#CFE0EE", "#F4EEDC"][i], "papier", [-0.2, 0, 0], null, undefined, N);
  carton(L, [2.7, 0, -3.0], [0.9, 0.7, 0.7], 0.3); lampadaire(L, [3.9, 0, -4.4], 0, 0); banc(L, repere([6.6, 0, -4.4]), 2.6);
}
export const construit = (ou: Ou): ListeO => { const L = liste(); if (ou === "madrid" || ou === "berlin" || ou === "aube") stade(L, ou); else if (ou === "couloir") couloir(L); else if (ou === "salon") salon(L); else if (ou === "classe") classe(L); else if (ou === "herbe") herbe(L); else if (ou === "tunnel") tunnel(L); else if (ou === "presse") presse(L); else rue(L); return L; };
void affiche; void suspension; void tr;
