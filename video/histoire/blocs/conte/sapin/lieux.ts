/** « Sapin » — les lieux : le salon de famille (jour du tirage, soir du 24, après l'explosion) et le trottoir gris du 6 janvier ; objets mobiles, feux, lumières. */
import { PI, alea, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { ASSISE, affiche, canape, commode, etagere, fenetre, lampadaire, lampadaireSalon, maison, mur, nuance, pileLivres, porte, repere, sol, suspension, table, tapis, tasse, vapeur } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../atelier/Scene";
import { texPanneau } from "../atelier/toile";
import { E, FAUTEUIL, GUERIDON, H, H_GUERIDON, H_TAB, K11, MAMIE1, POT, SAPINS, V11, YANIS1, YANIS5, Y_TROTTOIR, type Donnees, type Lieu } from "./histoire";
import { ARGENT, BLEU, COUL_LUM, OR, ROSE, ROUGE, VIOLET, ampoule, boule, etoile, pot } from "./objets";
import { photo } from "./styles";
import { texAffiche, texAnnee, texCadran, texJour, texPapierPeint } from "./toile";

const MUR = "#D9486E", CREME = "#F6E6C8";
export const HORLOGE: V3 = [-4.2, 3.72, -3.98];
export const PHOTOS: V3[] = [[-5.8, 3.0, 3.5], [-5.8, 3.0, 2.25], [-5.8, 3.0, 1.0]];
export const CAL: V3 = [1.35, 2.75, -4.3];
export const FOYER: V3 = [-4.2, 0.42, -3.86];
export const BUCHE: V3 = [4.1, 1.2, 1.35];
export const LUSTRE: V3 = [3.0, 3.45, 2.4];
export const PLAFOND = 5.1;
const tapisse = (L: ListeO, c: V3, ry: number, l: number, h: number) => pq(L, c, [l, h], texPapierPeint(MUR, nuance(MUR, 0.84), "#FFE2B0", [Math.round((l / 0.78) * 100) / 100, Math.round((h / 0.78) * 100) / 100]), { r: [0, ry, 0], rug: 0.92 });
/** Bougie ; la flamme est animée ailleurs. */
export const BOUGIES: V3[] = [[-5.0, 2.55, -3.7], [-3.4, 2.62, -3.7], [4.55, 1.56, 2.0], [4.1, 1.62, 3.0], [4.6, 1.5, 0.85]];
function sapinette(L: ListeO, a: V3, b: V3, n: number, creux: number, g = 0): V3[] { // guirlande de branches, boules et nœuds
  const P: V3[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, p: V3 = [mel(a[0], b[0], u), mel(a[1], b[1], u) - creux * 4 * u * (1 - u), mel(a[2], b[2], u)]; P.push(p); for (let k = 0; k < 3; k++) bx(L, [p[0], p[1], p[2]], [0.3, 0.075, 0.1], k ? "#2E8A4A" : "#4CB868", "herbe", [0, 0.3, k * 1.05 + alea(g + i)], null, undefined, false); if (i % 3 === 1) boule(L, [p[0], p[1] - 0.1, p[2] + 0.1], 0.085, [ROUGE, OR, BLEU][(i + g) % 3]); }
  return P;
}
function cheminee(L: ListeO): void {
  const M = repere([FOYER[0], 0, -4.0]), b = "#B9543E";
  for (const s of [-1, 1]) bx(L, [s * 0.95, 0.95, 0], [0.55, 1.9, 0.8], b, "brique", undefined, M, undefined, "cheminee");
  bx(L, [0, 1.6, 0], [1.36, 0.6, 0.8], b, "brique", undefined, M, undefined, "cheminee"); bx(L, [0, 0.65, -0.3], [1.36, 1.3, 0.2], "#2A1C18", "beton", undefined, M, undefined, "cheminee"); bx(L, [0, 0.05, 0.12], [2.7, 0.12, 1.15], "#8A7A72", "pierre", undefined, M, undefined, "atre");
  bx(L, [0, 3.6, -0.18], [2.0, 3.1, 0.44], "#E8D4B0", "platre", undefined, M, undefined, "cheminee"); bx(L, [0, 2.0, 0.04], [2.85, 0.18, 1.0], "#7A4A2A", "bois", undefined, M, undefined, "manteau");
  for (let i = 0; i < 3; i++) cy(L, [-0.28 + 0.28 * i, 0.24 + 0.1 * (i % 2), 0.02], [0.18, 0.95, 0.18], "#6A4228", "bois", [0, 0.5 * i, PI / 2], M, undefined, false);
  // chaussettes suspendues
  ["#E8202E", "#2E9A5A", "#F2B632", "#2E8AC8"].forEach((c, i) => { const N = tr(M, [-0.98 + i * 0.65, 1.66, 0.47], [0, 0, 0.06 * (i % 2 ? 1 : -1)]); bx(L, [0, 0, 0], [0.24, 0.42, 0.1], c, "laine", undefined, N, undefined, false); bx(L, [0.09, -0.24, 0], [0.4, 0.17, 0.1], c, "laine", undefined, N, undefined, false); bx(L, [0, 0.2, 0], [0.28, 0.12, 0.13], "#FFFFFF", "laine", undefined, N, undefined, false); });
  sapinette(L, [FOYER[0] - 1.4, 2.14, -3.5], [FOYER[0] + 1.4, 2.14, -3.5], 11, 0.0, 2);
}
export function horloge(L: ListeO): void {
  const [x, y, z] = HORLOGE; cy(L, [x, y, z], [1.36, 0.14, 1.36], "#8A4A22", "bois", [PI / 2, 0, 0], null, undefined, false); cy(L, [x, y, z + 0.03], [1.2, 0.14, 1.2], "#F2B632", "metal", [PI / 2, 0, 0], null, undefined, false); pq(L, [x, y, z + 0.105], [1.14, 1.14], texCadran(), { alpha: true, rug: 0.5 });
}
function dresse(L: ListeO, apres: boolean): void { // table de réveillon
  const M = repere([4.3, 0, 2.2]); table(L, M, [1.75, 1.18, 3.5], "#8A5230"); bx(L, [0, 1.19, 0], [1.95, 0.03, 3.7], "#FFFFFF", "tissu", undefined, M, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.97, 0.98, 0], [0.03, 0.42, 3.7], "#FFFFFF", "tissu", undefined, M, undefined, false); bx(L, [0, 1.21, 0], [0.62, 0.02, 3.72], "#D8283C", "tissu", undefined, M, undefined, false);
  for (const z of [-1.15, 0, 1.15]) for (const s of [-1, 1]) { const x = s * 0.62; cy(L, [x, 1.23, z], [0.56, 0.03, 0.56], "#F2C84A", "metal", undefined, M, undefined, false); cy(L, [x, 1.25, z], [0.46, 0.03, 0.46], "#FFFFFF", "lisse", undefined, M, undefined, false); bx(L, [x, 1.3, z], [0.18, 0.1, 0.2], s > 0 ? "#2E9A5A" : "#D8283C", "tissu", [0, 0.6, 0], M, undefined, false); cy(L, [x * 0.55, 1.38, z + 0.32], [0.15, 0.24, 0.15], "#FFE8B0", "verre", undefined, M, undefined, false); cy(L, [x * 0.55, 1.23, z + 0.32], [0.13, 0.02, 0.13], "#E8ECF4", "lisse", undefined, M, undefined, false); }
  // bûche au chocolat (une boule y finira)
  const B = tr(null, BUCHE, [0, PI / 2 + 0.25, 0]); bx(L, [0, 0.02, 0], [1.05, 0.04, 0.5], "#F2C84A", "metal", undefined, B, undefined, false); cy(L, [0, 0.2, 0], [0.34, 0.86, 0.34], "#6A3A20", "bois", [0, 0, PI / 2], B, undefined, false); for (const s of [-1, 1]) cy(L, [s * 0.435, 0.2, 0], [0.32, 0.02, 0.32], "#F2D8A0", "mat", [0, 0, PI / 2], B, undefined, false); cy(L, [0.12, 0.42, 0.02], [0.2, 0.22, 0.2], "#6A3A20", "bois", [0.1, 0, -0.3], B, undefined, false);
  for (let i = 0; i < 5; i++) sp(L, [-0.36 + i * 0.17, 0.37, 0.05 * (i % 2 ? 1 : -1)], [0.18, 0.06, 0.14], "#FFFFFF", "neige", undefined, B); for (const x of [-0.22, 0.3]) { cy(L, [x, 0.42, 0], [0.05, 0.12, 0.05], "#F4E8D0", "mat", undefined, B, undefined, false); sp(L, [x, 0.5, 0], [0.14, 0.09, 0.14], "#E8202E", "lisse", undefined, B); }
  if (apres) { boule(L, pt(B, [-0.06, 0.44, 0.03]), 0.17, ROUGE); for (let i = 0; i < 12; i++) { const a = i * 2.4; sp(L, pt(B, [0.24 * Math.sin(a) * (1 + alea(i)), 0.05 + 0.12 * alea(i * 3), 0.32 * Math.cos(a)]), [0.1, 0.07, 0.09], i % 2 ? "#6A3A20" : "#FFFFFF", "mat"); } }
  // dinde, corbeille de fruits
  sp(L, [0.1, 1.42, 0.3], [0.66, 0.4, 0.5], "#C8782E", "lisse", undefined, M); for (const s of [-1, 1]) { sp(L, [0.1 + s * 0.26, 1.36, 0.46], [0.22, 0.2, 0.34], "#B8682A", "lisse", undefined, M); bx(L, [0.1 + s * 0.28, 1.44, 0.68], [0.06, 0.06, 0.16], "#FFF6E4", "mat", undefined, M, undefined, false); } bx(L, [0.1, 1.24, 0.34], [0.95, 0.05, 0.75], "#F2C84A", "metal", undefined, M, undefined, false);
  for (let i = 0; i < 7; i++) sp(L, [-0.1 + 0.19 * Math.sin(i * 2.4), 1.33 + 0.1 * (i > 4 ? 1 : 0), 1.5 + 0.17 * Math.cos(i * 2.4)], [0.2, 0.19, 0.2], i % 3 ? "#F28A1E" : "#E8303A", "mat", undefined, M);
  for (const [x, y, z] of BOUGIES) { const h = y > 2.2 ? y - 2.09 : y - 1.24; cy(L, [x, y - h / 2 - 0.04, z], [0.12, h, 0.12], x > 0 ? "#E8202E" : "#FFF6E4", "lisse", undefined, null, undefined, false); cy(L, [x, y - h - 0.02, z], [0.26, 0.05, 0.26], "#F2C84A", "metal", undefined, null, undefined, false); }
}
function salon(mode: "jour" | "nuit" | "apres"): ListeO {
  const L = liste(), nuit = mode !== "jour", apres = mode === "apres";
  sol(L, 0, 1.75, 12.3, 12.8, "#B8763E"); tapis(L, [0, 0, 0.7], [6.2, 4.6], "#1F8A92", "#F6E6C8");
  const S = { h: 1.2, c: CREME, k: "bois" as const };
  mur(L, [-6, -4.5], [6, -4.5], PLAFOND, { c: MUR, soubassement: S, corniche: CREME, plinthe: "#E0CCA4", ouv: [{ d: 8.1, l: 2.3, h: 2.2, y: 1.75 }] });
  mur(L, [-6, 8], [-6, -4.5], PLAFOND, { c: MUR, soubassement: S, corniche: CREME, plinthe: "#E0CCA4" }); mur(L, [6, -4.5], [6, 8], PLAFOND, { c: MUR, soubassement: S, corniche: CREME, plinthe: "#E0CCA4" }); mur(L, [6, 8], [-6, 8], PLAFOND, { c: MUR, soubassement: S, corniche: CREME, plinthe: "#E0CCA4" });
  tapisse(L, [-1.95, 3.08, -4.343], 0, 8.0, 3.66); tapisse(L, [5.2, 3.08, -4.343], 0, 1.5, 3.66); tapisse(L, [3.25, 4.46, -4.343], 0, 2.3, 0.9); tapisse(L, [-5.843, 3.08, 1.75], PI / 2, 12.4, 3.66); tapisse(L, [5.843, 3.08, 1.75], -PI / 2, 12.4, 3.66); tapisse(L, [0, 3.08, 7.843], PI, 11.8, 3.66);
  bx(L, [0, PLAFOND + 0.07, 1.75], [12.3, 0.14, 12.8], "#F8ECD8", "sans", undefined, null, undefined, "plafond"); for (const z of [-2.7, 1.2, 5.1]) bx(L, [0, PLAFOND - 0.1, z], [11.7, 0.24, 0.3], "#A8703E", "sans", undefined, null, undefined, false);
  // fenêtre et neige sur l'appui
  fenetre(L, [3.25, 2.85, -4.42], 0, 2.2, 2.2, { c: "#FFFFFF", dehors: nuit ? "#1C2C66" : "#CFE6FF", lum: nuit ? 0.8 : 1.5, rideau: "#1F8A92" }); bx(L, [3.25, 1.86, -4.4], [2.2, 0.16, 0.12], "#FFFFFF", "neige", undefined, null, undefined, false); for (const s of [-1, 1]) sp(L, [3.25 + s * 0.8, 1.94, -4.42], [0.7, 0.3, 0.12], "#FFFFFF", "neige");
  cheminee(L); horloge(L);
  if (!apres) lampadaireSalon(L, [-5.25, 0, -1.4], nuit ? 1 : 0, "#FFD9A0"); else { cy(L, [-5.25, 0.04, -1.4], [0.6, 0.08, 0.6], "#3A3230", "metal"); cy(L, [-5.25, 1.5, -1.4], [0.07, 2.9, 0.07], "#3A3230", "metal"); cy(L, [-5.2, 3.0, -1.36], [0.86, 0.66, 0.86], "#FFD9A0", "lum", [0.2, 0, 0.42], null, 0.9, false); }
  canape(L, repere([-4.75, 0, 2.3], PI / 2), 3.6, "#F0AE2C", ASSISE(), ["#1F8A92", "#E8306A"]);
  // photos : trois ans de suite
  PHOTOS.forEach((p, i) => { const M = tr(null, p, [0, PI / 2, [0.03, -0.02, 0.025][i]]); bx(L, [0, 0, -0.03], [0.98, 1.36, 0.04], ["#BFE4F4", "#FFD9B0", "#D8C8F0"][i], "papier", undefined, M, undefined, false); for (const s of [-1, 1]) { bx(L, [s * 0.5, 0, 0.1], [0.1, 1.5, 0.3], "#C8902E", "bois", undefined, M, undefined, false); bx(L, [0, s * 0.7, 0.1], [1.1, 0.1, 0.3], "#C8902E", "bois", undefined, M, undefined, false); } pq(L, [0, -0.72, 0.262], [0.5, 0.165], texAnnee(String(2023 + i)), { M }); photo(L, M, i); });
  dresse(L, apres); for (const z of [1.1, 2.2, 3.3]) { const M = repere([5.4, 0, z], -PI / 2); bx(L, [0, 0.42, 0], [0.8, 0.1, 0.74], "#A8703E", "bois", undefined, M, undefined, "chaise"); bx(L, [0, 1.0, -0.36], [0.76, 0.9, 0.09], "#A8703E", "bois", [-0.08, 0, 0], M, undefined, "dossier"); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [a * 0.33, 0.2, b * 0.3], [0.08, 0.4, 0.08], "#8A5630", "bois", undefined, M, undefined, false); }
  etagere(L, repere([5.45, 0, -2.6], -PI / 2), [2.4, 3.3, 0.6], 5, "#8A5230");
  affiche(L, [-0.15, 3.1, -4.32], 0, [1.05, 1.3], texPanneau({ titre: "SAPIN", lignes: ["45 €", "NON MERCI"], fond: "#FFF6DC", bord: "#1F8A46", encre: "#C81E3A", ratio: 1.24 }), -0.04);
  // éphéméride accrochée
  if (!apres) { bx(L, [CAL[0], CAL[1], CAL[2] - 0.02], [0.72, 0.94, 0.06], "#8A4A22", "bois", undefined, null, undefined, false); pq(L, [CAL[0], CAL[1] - 0.02, CAL[2] + 0.015], [0.64, 0.8], texJour(nuit ? "24" : "20", "DÉC"), {}); }
  // mur du fond (côté caméra) : porte et sa couronne, commode, portemanteau
  porte(L, [0.75, 0, 7.8], PI, 0, { c: "#2E9A6A", l: 1.5 }); { const M = tr(null, [0, 2.35, 7.66]); for (let i = 0; i < 16; i++) { const a = (i * PI) / 8; bx(L, [Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0], [0.3, 0.14, 0.12], i % 2 ? "#2E8A4A" : "#4CB868", "herbe", [0, 0, -a], M, undefined, false); if (i % 4 === 0) sp(L, [Math.sin(a) * 0.36, Math.cos(a) * 0.36, -0.1], [0.13, 0.13, 0.13], "#E8202E", "lisse", undefined, M); } }
  commode(L, repere([3.4, 0, 7.4], PI), [2.0, 1.4, 0.7], "#1F8A92"); pileLivres(L, [2.9, 1.42, 7.4], 4, 3); tasse(L, [3.7, 1.42, 7.35], "#F2B632");
  bx(L, [-2.6, 3.0, 7.74], [1.7, 0.14, 0.08], "#8A5230", "bois", undefined, null, undefined, false); ["#2E5A9A", "#E8A02E", "#B83A5A"].forEach((c, i) => { bx(L, [-3.15 + i * 0.55, 2.2, 7.64], [0.46, 1.4, 0.2], c, "tissu", [0, 0, 0.03 * (i - 1)], null, undefined, false); }); affiche(L, [-4.6, 2.9, 7.83], PI, [1.1, 1.4], texPanneau({ titre: "MENU", lignes: ["DINDE", "BÛCHE", "CHAT (NON)"], ratio: 1.27 }), 0.03);
  // guirlandes en papier au plafond, sapinettes au mur
  const COUL = [ROUGE, OR, BLEU, ROSE, "#2E9A5A"];
  for (const [a, b, g] of [[[-5.8, 4.75, -3.9], [5.8, 4.75, -3.9], 0], [[-5.8, 4.72, -0.6], [0, 4.6, -3.5], 2], [[5.8, 4.72, -0.6], [0, 4.6, -3.5], 4], [[-5.8, 4.7, 6.8], [5.8, 4.7, 6.8], 1]] as Array<[V3, V3, number]>) { const P = cable(L, a, b, 0.42, 0.02, "#FFFFFF", 26); P.forEach((p, i) => { if (i % 1 === 0) bx(L, [p[0], p[1] - 0.12, p[2]], [0.2, 0.2, 0.02], COUL[(i + g) % 5], "papier", [0, 0, PI / 4], null, undefined, false); }); }
  if (nuit) for (let i = 0; i < 30; i++) ampoule(L, [-5.6 + i * 0.386, 4.36 + 0.09 * Math.sin(i * 1.05), -4.24], 0.05, COUL_LUM[i % 4], 0.6);
  // le pot
  if (!nuit) { pot(L, [2.5, 0, -3.3], { ruban: null }); const M = repere([3.75, 0, -3.35], -0.25); bx(L, [0, 0.5, 0], [0.85, 1.0, 0.42], "#6A4A2A", "tissu", [0.05, 0, 0], M, undefined, "sac"); pq(L, [0, 0.52, 0.235], [0.76, 0.6], texPanneau({ lignes: ["TERREAU", "40 KG"], fond: "#F2E2B0", encre: "#3E2818", bord: "#2E8A4A", ratio: 0.8, neuf: true }), { M, r: [0.05, 0, 0] }); }
  else pot(L, POT, { mousse: !apres });
  if (apres) debris(L);
  return L;
}
/** Après l'éternuement : l'étoile plantée au plafond, des boules partout, aiguilles, guirlande sur le lustre. */
function debris(L: ListeO): void {
  etoile(L, tr(null, [0.5, PLAFOND - 0.3, 0.75], [0.5, 0.35, 2.75]), 0.5, { lum: 0.9 }); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4; bx(L, [0.5 + Math.sin(a) * 0.42, PLAFOND - 0.008, 0.75 + Math.cos(a) * 0.42], [0.03, 0.02, 0.5], "#6A5A4A", "sans", [0, a, 0], null, undefined, false); }
  const C = [ROUGE, OR, BLEU, ROSE, ARGENT, VIOLET];
  for (let i = 0; i < 46; i++) { const g = 300 + i * 3, a = alea(g) * 2 * PI, r = 1.35 + 4.2 * Math.sqrt(alea(g * 3)), x = Math.sin(a) * r, z = 0.8 + Math.cos(a) * r; if (Math.abs(x) > 5.6 || z < -4 || z > 7.4 || (x > 3.2 && z > 0.3 && z < 4.2) || (x < -3.7 && z > 0.3)) continue; const e = 0.1 + 0.05 * alea(g * 5); if (i % 4 === 3) { for (let k = 0; k < 5; k++) bx(L, [x + 0.16 * (alea(g + k) - 0.5), 0.05, z + 0.16 * (alea(g + k * 3) - 0.5)], [0.11, 0.02, 0.08], C[i % 6], "lisse", [0.5 * alea(k), k * 1.3, 0.3], null, undefined, false); continue; } boule(L, [x, 0.04 + e, z], e, C[i % 6]); }
  for (let i = 0; i < 210; i++) { const g = 900 + i, a = alea(g) * 2 * PI, r = 0.9 + 3.4 * alea(g * 3) ** 1.3; bx(L, [Math.sin(a) * r, 0.055, 0.1 + Math.cos(a) * r], [0.035, 0.018, 0.22], i % 3 ? "#1F8A46" : "#4CC46A", "herbe", [0, alea(g * 7) * 6, 0], null, undefined, false); }
  for (const [x, y, z, c] of [[-1.6, 3.4, -4.24, ROSE], [2.0, 2.2, -4.24, OR], [-5.75, 2.3, -0.4, BLEU]] as Array<[number, number, number, string]>) { sp(L, [x, y, z], [0.3, 0.3, 0.3], c, "lisse"); for (let k = 0; k < 6; k++) bx(L, [x + 0.24 * Math.sin(k * 1.05), y + 0.24 * Math.cos(k * 1.05), z + (x < -5 ? 0 : -0.07)], [0.02, 0.24, 0.02], "#5A2030", "sans", [0, 0, -k * 1.05], null, undefined, false); }
  { const [x, y, z] = LUSTRE; for (let i = 0; i < 22; i++) bx(L, [x + 0.42 * Math.sin(i * 0.9), y + 0.06 - 0.028 * i, z + 0.42 * Math.cos(i * 0.9)], [0.15, 0.12, 0.15], i % 3 ? "#F2C84A" : "#FFE9A0", "lisse", [i, i, 0], null, undefined, false); }
}

// ------------------------------------------------------------------ La rue
function poubelle(L: ListeO, p: V3, c: string, ry = 0): void { const M = repere(p, ry); bx(L, [0, 0.62, 0], [0.72, 1.14, 0.72], c, "mat", undefined, M, undefined, "poubelle"); bx(L, [0, 1.24, 0.03], [0.8, 0.12, 0.84], nuance(c, 0.8), "mat", [-0.05, 0, 0], M, undefined, false); for (const s of [-1, 1]) cy(L, [s * 0.3, 0.12, -0.3], [0.22, 0.1, 0.22], "#22242A", "mat", [0, 0, PI / 2], M, undefined, false); }
function sacPoubelle(L: ListeO, p: V3, e: number, g: number): void { sp(L, [p[0], p[1] + 0.32 * e, p[2]], [0.86 * e, 0.68 * e, 0.8 * e], "#2A2E3A", "lisse", [0, g, 0]); sp(L, [p[0] + 0.03, p[1] + 0.68 * e, p[2]], [0.22 * e, 0.24 * e, 0.22 * e], "#343A48", "lisse"); }
function rue(): ListeO {
  const L = liste(), y = Y_TROTTOIR;
  sol(L, 0, -16, 60, 60, "#5C6068", "beton"); for (const s of [-1, 1]) { sol(L, s * 4.35, -16, 3.9, 60, "#A6A8AC", "carrelage", y); bx(L, [s * 2.35, y / 2, -16], [0.2, y + 0.02, 60], "#8E9096", "beton", undefined, null, undefined, "sol"); }
  for (let i = 0; i < 11; i++) bx(L, [0, 0.006, 6 - i * 3.6], [0.16, 0.012, 1.7], "#D8DADC", "sans", undefined, null, undefined, false);
  // neige sale poussée au bord, flaques
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, g = i * 3.1; sp(L, [s * (2.05 + 0.3 * alea(g)), 0.05, 9 - i * 0.95], [0.7 + 0.5 * alea(g * 3), 0.26 + 0.2 * alea(g * 5), 0.9], i % 5 ? "#D4DAE0" : "#AEB4BA", "neige"); }
  for (const [x, z, a] of [[-0.9, 1.6, 1.8], [0.9, -3.4, 2.2], [-0.6, -8.5, 2.0]]) cy(L, [x, 0.008, z], [a, 0.012, a * 0.6], "#7E8894", "lisse", undefined, null, undefined, false);
  const C = ["#A8A29A", "#8E979E", "#B4A698", "#9AA09A", "#A89A9E", "#8A929C"];
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const k = i * 2 + (s > 0 ? 1 : 0); maison(L, repere([s * 6.35, y, 3.4 - i * 6.7], -s * PI / 2), { l: 6.6, h: 5.6 + 1.6 * alea(k * 3), p: 6, c: C[k % 6], toit: k % 2 ? "#5A606A" : "#6A5A58", volets: ["#5A7080", "#7A6A5A", "#5A6A60"][k % 3], porte: ["#7A3A3A", "#3A5A6A", "#5A5A3A"][k % 3], k: k % 3 === 1 ? "brique" : "platre", lum: (j) => ((j + k) % 5 === 0 ? 0.7 : 0) }); }
  maison(L, repere([0, 0, -44], 0), { l: 12, h: 8, p: 6, c: "#9AA0A6", toit: "#5A606A", volets: "#5A6A72" });
  // pots, un par sapin
  const POTS = ["#C8643A", "#5A7A9A", "#D8A83A", "#7A5A8A", "#5A8A6A", "#C8C4BC"];
  pot(L, [K11[0], y, K11[2]]); pot(L, [V11[0], y, V11[2]], { c: "#4A6A8A", ruban: "#D8D0C0" }); SAPINS.forEach((q) => pot(L, [q.p[0], y, q.p[2]], { c: POTS[q.i % 6], ruban: q.i % 3 ? ["#E8202E", "#F2B632", "#1F8A92"][q.i % 3] : null }));
  poubelle(L, [-4.95, y, 1.7], "#3E7A56", PI / 2); poubelle(L, [-5.0, y, -1.35], "#D8A83A", PI / 2); poubelle(L, [4.95, y, 1.4], "#3E7A56", -PI / 2); poubelle(L, [5.0, y, -5.0], "#D8A83A", -PI / 2);
  for (const [x, z, e, g] of [[-4.75, 2.65, 1, 0], [-5.2, 3.3, 0.8, 1], [-4.7, -4.2, 0.95, 2], [4.75, 0.3, 1, 3], [4.8, -2.3, 0.9, 4]]) sacPoubelle(L, [x, y, z], e, g);
  // cartons de cadeaux écrasés
  for (const [x, z, c, r] of [[-5.3, 0.75, "#D8485A", 0.4], [-4.75, 0.95, "#3A7AB8", 1.0], [4.9, 2.6, "#D8A83A", 0.7]] as Array<[number, number, string, number]>) { bx(L, [x, y + 0.2, z], [0.7, 0.4, 0.5], c, "papier", [0.05, r, 0.12], null, undefined, "carton"); bx(L, [x, y + 0.43, z], [0.12, 0.05, 0.54], "#F2E8D0", "lisse", [0.05, r, 0.12], null, undefined, false); }
  for (const [x, z, r] of [[-2.75, 5.0, PI / 2], [2.75, -4.4, -PI / 2], [-2.75, -12, PI / 2], [2.75, -20, -PI / 2]]) lampadaire(L, [x, y, z], r, 0, 5.4);
  const Q = cable(L, [-5.9, 5.2, -7.5], [5.9, 5.3, -7.8], 0.7, 0.03, "#3A4048", 16); Q.forEach((p, i) => { if (i % 4 !== 1) ampoule(L, [p[0], p[1] - 0.08, p[2]], 0.08, COUL_LUM[i % 4], 0); });
  affiche(L, [-6.3, 2.7, 1.35], PI / 2, [1.0, 1.3], texAffiche("BENNES", ["6 JANVIER", "SAPINS"], "#F4EEDC", "#2A4A3A"), 0.04);
  // camion-benne orange, tout au bout
  { const M = repere([0.3, 0, -31], 0); bx(L, [0, 1.7, -0.5], [2.6, 2.6, 4.4], "#E88A2E", "tole", undefined, M, undefined, "camion"); bx(L, [0, 1.35, 2.4], [2.5, 2.2, 1.5], "#F2F2EE", "tole", undefined, M, undefined, "camion"); bx(L, [0, 1.75, 3.17], [2.1, 0.9, 0.06], "#3A4A5A", "lisse", undefined, M, undefined, false); for (const s of [-1, 1]) { sp(L, [s * 0.85, 0.75, 3.18], [0.34, 0.34, 0.1], "#FFF2C0", "lum", undefined, M, 1.6); cy(L, [s * 1.1, 0.45, 1.9], [0.9, 0.4, 0.9], "#22242A", "mat", [0, 0, PI / 2], M, undefined, false); } }
  return L;
}
const cache = new Map<string, ListeO>();
export function decor(ou: string): ListeO {
  let L = cache.get(ou);
  if (!L) { const f: Record<Lieu, () => ListeO> = { salonJour: () => salon("jour"), salonNuit: () => salon("nuit"), apres: () => salon("apres"), rue }; cache.set(ou, (L = f[ou as Lieu]())); }
  return L;
}

// ------------------------------------------------------------------ Objets mobiles SOLIDES (présents dans certains plans seulement)
const pouf = (L: ListeO, p: V3, c: string) => { cy(L, [p[0], p[1] / 2, p[2]], [1.02, p[1], 1.02], c, "tissu", undefined, null, undefined, "pouf"); cy(L, [p[0], p[1] - 0.05, p[2]], [1.06, 0.07, 1.06], nuance(c, 1.2), "tissu", undefined, null, undefined, false); };
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), p = H.seg(d, T);
  if (ou === "rue") return L;
  suspension(L, LUSTRE, PLAFOND, "#E8306A", 1, (ou === "apres" ? 0.16 * Math.exp(-(T - E(d).finBoum) / 1.6) : 0.02) * Math.sin(T * 3.1));
  if (p === "s1p1" || p === "s1p2") { pouf(L, MAMIE1, "#8A3AB0"); pouf(L, YANIS1, "#F0AE2C"); }
  if (ou === "salonJour") { const [x, , z] = GUERIDON; cy(L, [x, H_GUERIDON - 0.05, z], [1.16, 0.1, 1.16], "#8A5230", "bois", undefined, null, undefined, "gueridon"); cy(L, [x, H_GUERIDON - 0.11, z], [1.3, 0.05, 1.3], "#F2C84A", "tissu", undefined, null, undefined, false); cy(L, [x, 0.42, z], [0.2, 0.84, 0.2], "#8A5230", "bois", undefined, null, undefined, "gueridon"); cy(L, [x, 0.05, z], [0.7, 0.1, 0.7], "#7A4626", "bois", undefined, null, undefined, "gueridon"); }
  if (p === "s4p1") canape(L, repere([FAUTEUIL[0], 0, FAUTEUIL[2]], 0.4), 1.75, "#7A3AA8", ASSISE(1.03), []);
  if (p === "s5p1" || p === "s5p2") { const [x, y, z] = YANIS5; cy(L, [x, y - 0.06, z], [0.95, 0.12, 0.95], "#E8306A", "bois", undefined, null, undefined, "tabouret"); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.4; tube(L, [x + 0.2 * Math.sin(a), y - 0.1, z + 0.2 * Math.cos(a)], [x + 0.42 * Math.sin(a), 0, z + 0.42 * Math.cos(a)], 0.09, "#A8703E", "bois"); } }
  return L;
}

// ------------------------------------------------------------------ Le feu, les bougies, la fumée
export function feux(L: ListeO, T: number, cam: V3): void {
  const [x, y, z] = FOYER;
  for (let i = 0; i < 15; i++) { const u = (T * 1.7 + alea(i * 3)) % 1, h = 0.62 * (1 - 0.5 * Math.abs(i - 7) / 7), e = 0.2 * (1 - u) + 0.03; bx(L, [x - 0.4 + 0.057 * i + 0.05 * Math.sin(T * 6 + i), y + u * h, z + 0.05 * Math.sin(i * 2)], [e, e * 1.5, e], u < 0.35 ? "#FFD85A" : u < 0.7 ? "#FF8A1E" : "#E8401E", "lum", [0, 0, PI / 4], null, 1.9 - 0.9 * u, false); }
  for (const [i, b] of BOUGIES.entries()) { const v = 0.8 + 0.2 * Math.sin(T * 13 + i * 2) * Math.sin(T * 7.1 + i); sp(L, [b[0] + 0.008 * Math.sin(T * 9 + i), b[1] + 0.07, b[2]], [0.07, 0.17 * v, 0.07], "#FFC84A", "lum", undefined, null, 2.4); }
  vapeur(L, [4.4, 1.7, 2.5], T, cam, { n: 4, h: 0.9, r: 0.4, force: 0.22 });
}
/** Grande et petite aiguilles, balancier. */
export function aiguilles(L: ListeO, T: number, h: number, m: number, s: number): void {
  const [x, y, z] = HORLOGE, A = (a: number, l: number, e: number, c: string, dz: number) => { const M = tr(null, [x, y, z + dz], [0, 0, -a]); bx(L, [0, l * 0.42, 0], [e, l, 0.02], c, "lisse", undefined, M, undefined, false); };
  A((h / 6) * PI, 0.3, 0.055, "#2A1E22", 0.125); A((m / 30) * PI, 0.44, 0.04, "#2A1E22", 0.145); A((s / 30) * PI, 0.48, 0.016, "#E8202E", 0.16); cy(L, [x, y, z + 0.17], [0.07, 0.04, 0.07], "#F2B632", "metal", [PI / 2, 0, 0], null, undefined, false);
  const B = tr(null, [x, y - 0.6, z + 0.0], [0, 0, 0.32 * Math.sin(T * PI)]); bx(L, [0, -0.36, 0.02], [0.03, 0.72, 0.03], "#F2B632", "metal", undefined, B, undefined, false); cy(L, [0, -0.74, 0.02], [0.24, 0.05, 0.24], "#F2B632", "metal", [PI / 2, 0, 0], B, undefined, false);
}

// ------------------------------------------------------------------ Lumières
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = H.seg(d, T), e = E(d), feu = 1 + 0.12 * Math.sin(T * 11) * Math.sin(T * 6.3);
  if (ou === "rue") return { ...ECLAIRAGES.gris, ciel: { ...ECLAIRAGES.gris.ciel, zen: "#7C8894", mil: "#A6B0BA", hor: "#CDD3D8" }, hemi: ["#CCD6E2", "#8A8C90", 1.15], soleil: { dir: [0.45, 0.9, 0.55], c: "#EAF0F6", i: 1.35, ombre: 0.42 }, appoint: ["#FFF6EE", 0.22] };
  if (ou === "salonJour") return { ...ECLAIRAGES.interieur, hemi: ["#FFF2DE", "#D88A78", 0.95], soleil: { dir: [0.4, 0.95, 0.6], c: "#FFF0D0", i: 1.7, ombre: 0.5 }, appoint: ["#FFF4E6", 0.24], lampes: [{ p: [0, 4.4, 1.0], c: "#FFE6B0", i: 13, dd: 9 }, { p: [3.2, 3.0, -3.6], c: "#CFE6FF", i: 7, dd: 8 }] };
  const N = ECLAIRAGES.interieurNuit, minuit = p === "s8p1" || p === "s8p2" || p === "s8p3" || p === "s8p4" || p === "s8p5", tard = p === "s10p1" || p === "s10p2";
  const chaud = { p: [FOYER[0], 1.0, FOYER[2] + 1.0] as V3, c: "#FF8A3A", i: 15 * feu, dd: 9 }, table1 = { p: [LUSTRE[0], LUSTRE[1] - 0.45, LUSTRE[2]] as V3, c: "#FFCB80", i: tard ? 4 : 13, dd: 9 }, coin = { p: [-5.0, 2.6, -1.3] as V3, c: "#FFC880", i: tard ? 3 : 9, dd: 8 };
  if (tard) return { ...N, hemi: ["#B8BCE4", "#8A6474", 0.78], soleil: { dir: [0.5, 0.85, 0.35], c: "#A8B8F0", i: 0.95, ombre: 0.55 }, appoint: ["#FFDDBE", 0.36], lampes: [chaud, table1, coin, p === "s10p2" ? { p: [CAL[0] - 0.3, 3.3, -2.3] as V3, c: "#FFE8CC", i: 8, dd: 6 } : { p: [-0.5, 3.0, 2.4] as V3, c: "#FFDDBE", i: 9, dd: 7 }] };
  if (minuit) return { ...N, hemi: ["#C8A8D0", "#8A4A5A", 0.66], soleil: { dir: [0.35, 0.9, 0.55], c: "#FFC890", i: 0.95, ombre: 0.6 }, appoint: ["#FFE0BC", 0.24], lampes: [chaud, table1, coin, ...(p === "s8p2" ? [{ p: [0.3, 3.1, 0.7] as V3, c: "#FFE0B0", i: 24, dd: 9 }] : []), ...(p === "s8p3" || p === "s8p4" || (p === "s8p5" && T < e.boum) ? [{ p: [0.3, 3.0, 2.7] as V3, c: "#FFE2BC", i: 9, dd: 7 }] : []), ...(p === "s8p5" && T >= e.finBoum ? [{ p: [0, 3.6, 1.2] as V3, c: "#FFE2BC", i: 14, dd: 9 }] : []), ...(p === "s8p5" && T > e.boum ? [{ p: [0, 2.4, 1.4] as V3, c: "#FFF2C8", i: 26 * Math.exp(-(T - e.boum) / 0.5), dd: 14 }] : [])] };
  return { ...N, envI: 0.3, hemi: ["#FFE2CC", "#C06A62", 0.86], soleil: { dir: [0.4, 0.92, 0.6], c: "#FFDDB0", i: 1.45, ombre: 0.55 }, appoint: ["#FFECD6", 0.24], lampes: [chaud, table1, coin, ...(p === "s7p1" ? [{ p: [-0.3, 3.2, 0.3] as V3, c: "#FFE0B8", i: 8, dd: 7 }] : [])] };
}
export type { M4 };
