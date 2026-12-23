/** Décors intérieurs et gare : chambre du berceau, hall de l'immeuble, chambre du départ, quai et train. PUR. */
import { affiche, cadre, commode, etagere, fenetre, lit, mur, plante, repere, sol, tapis } from "../../../atelier/decors";
import { PI, bx, cy, nuance, pq, sp, tr, tube, type ListeO, type M4, type V3 } from "./outils";
import { texFootballeur, texFrise, texMontagne, texPanne } from "./toile";

// ------------------------------------------------------------------ Chambre du berceau : le bébé est en (0, matelas, 0), tête vers −z
export const LIT_B = { mat: 1.0, haut: 1.62, l: 1.7, p: 2.5 };
export const LAINE: V3 = [0.0, 1.68, 0.24];
export function chambre(L: ListeO): void {
  sol(L, 0, 0, 13, 11, "#B8824E", "parquet"); tapis(L, [0, 0, 0.9], [5.4, 4.2], "#9A3A2E", "#E8C88A");
  mur(L, [-5.2, -3.4], [5.2, -3.4], 4.8, { c: "#F0D8AC", soubassement: { h: 1.3, c: "#C88A5A", k: "platre" } });
  mur(L, [5.2, -3.4], [5.2, 5.6], 4.8, { c: "#EED4A4", soubassement: { h: 1.3, c: "#C88A5A", k: "platre" }, ouv: [{ d: 1.6, l: 2.4, h: 2.4, y: 1.5 }] });
  mur(L, [5.2, 5.6], [-5.2, 5.6], 4.8, { c: "#EED4A4", soubassement: { h: 1.3, c: "#C88A5A", k: "platre" }, ouv: [{ d: 6.6, l: 1.7, h: 3.4 }] }); bx(L, [-2.2, 1.7, 5.75], [1.8, 3.4, 0.1], "#7A4A2A", "bois", undefined, null, undefined, false);
  mur(L, [-5.2, 5.6], [-5.2, -3.4], 4.8, { c: "#EED4A4", soubassement: { h: 1.3, c: "#C88A5A", k: "platre" } });
  bx(L, [0, 4.95, 0], [13, 0.3, 11], "#F6E8CC", "platre", undefined, null, undefined, false);
  fenetre(L, [5.2, 2.7, -0.6], -PI / 2, 2.3, 2.3, { dehors: "#CFE8FA", lum: 1.5, rideau: "#F4E8D0" });
  // tenture aux motifs berbères, photo des montagnes, poteries
  pq(L, [-2.6, 3.0, -3.22], [2.6, 1.7], texFrise("#EAD2A2", "#A8382A", "#2A2622"), { rug: 0.95 }); for (const s of [-1, 1]) cy(L, [-2.6 + s * 1.36, 3.9, -3.18], [0.1, 0.1, 0.1], "#8A5E36", "bois", undefined, null, undefined, false); tube(L, [-4.02, 3.9, -3.18], [-1.18, 3.9, -3.18], 0.08, "#8A5E36", "bois");
  cadre(L, [2.7, 3.1, -3.22], 0, [1.7, 1.15], texMontagne(), "#7A4A2A");
  commode(L, repere([-3.6, 0, -2.6], 0), [2.2, 1.5, 0.9], "#8A5E3A"); for (const [x, k, h] of [[-4.2, "#C86A3E", 0.5], [-3.6, "#A8482E", 0.68], [-3.0, "#D89A5A", 0.42]] as const) { cy(L, [x, 1.5 + h / 2, -2.6], [0.42, h, 0.42], k, "beton", undefined, null, undefined, false); cy(L, [x, 1.5 + h * 0.6, -2.6], [0.44, 0.06, 0.44], "#2A2622", "beton", undefined, null, undefined, false); cy(L, [x, 1.54 + h, -2.6], [0.3, 0.1, 0.3], nuance(k, 0.8), "beton", undefined, null, undefined, false); }
  // guéridon et petit cadre au premier plan
  cy(L, [-2.0, 1.36, 2.5], [1.0, 0.1, 1.0], "#9A6236", "bois", undefined, null, undefined, "gueridon"); cy(L, [-2.0, 0.68, 2.5], [0.16, 1.3, 0.16], "#7A4A2A", "bois", undefined, null, undefined, "gueridon"); cy(L, [-2.0, 0.05, 2.5], [0.6, 0.1, 0.6], "#7A4A2A", "bois", undefined, null, undefined, "gueridon");
  // berceau : cadre, montants, barreaux
  const { mat, haut, l, p } = LIT_B, C = "#C89A62", B = (q: V3, s: V3, nom: string | false = false, c = C) => bx(L, q, s, c, "bois", undefined, null, undefined, nom);
  B([0, mat - 0.3, 0], [l, 0.2, p], "berceau"); for (const x of [-1, 1]) for (const z of [-1, 1]) { B([x * l / 2, haut / 2 + 0.04, z * p / 2], [0.13, haut + 0.08, 0.13], "montant", nuance(C, 0.86)); sp(L, [x * l / 2, haut + 0.14, z * p / 2], [0.18, 0.18, 0.18], nuance(C, 0.9), "bois"); }
  for (const x of [-1, 1]) { B([x * l / 2, haut, 0], [0.09, 0.1, p], "~barre"); for (let i = 1; i < 10; i++) B([x * l / 2, mat + 0.2, -p / 2 + (i * p) / 10], [0.05, haut - mat + 0.35, 0.05]); }
  B([0, haut - 0.27, -p / 2], [l, 0.66, 0.1], "berceau"); for (const z of [1]) { B([0, haut, z * p / 2], [l, 0.1, 0.09], "~barre"); for (let i = 1; i < 8; i++) B([-l / 2 + (i * l) / 8, mat + 0.2, z * p / 2], [0.05, haut - mat + 0.35, 0.05]); }
  bx(L, [0, mat - 0.11, 0], [l - 0.12, 0.2, p - 0.12], "#FBF6EA", "tissu", undefined, null, undefined, false); bx(L, [0, mat + 0.03, -0.72], [0.9, 0.12, 0.5], "#FFFFFF", "tissu", [0.1, 0, 0], null, undefined, false);
  plante(L, [4.2, 0, -2.6], 1.8, 0, "#A8482E", 3);
}

// ------------------------------------------------------------------ Hall de l'immeuble : ascenseur en z = −2,6, escalier à droite
export function hall(L: ListeO): void {
  sol(L, 0, 1, 13, 10, "#C8B490", "carrelage"); mur(L, [-5.6, -2.8], [6.4, -2.8], 4.4, { c: "#E8DCC0", soubassement: { h: 1.5, c: "#4E8A8A", k: "carrelage" } }); mur(L, [6.4, -2.8], [6.4, 6], 4.4, { c: "#E4D6B6", soubassement: { h: 1.5, c: "#4E8A8A", k: "carrelage" } }); mur(L, [-5.6, 6], [-5.6, -2.8], 4.4, { c: "#E4D6B6", soubassement: { h: 1.5, c: "#4E8A8A", k: "carrelage" } });
  bx(L, [0, 4.5, 1], [13, 0.3, 10], "#EFE4CC", "platre", undefined, null, undefined, false);
  // ascenseur : cadre, deux battants, hublot, bouton éteint, écriteau
  bx(L, [-1.4, 1.75, -2.6], [2.5, 3.5, 0.2], "#5A626E", "metal", undefined, null, undefined, "ascenseur"); for (const s of [-1, 1]) bx(L, [-1.4 + s * 0.53, 1.62, -2.47], [1.02, 3.1, 0.08], "#B85A44", "tole", undefined, null, undefined, false);
  pq(L, [-1.4, 2.15, -2.38], [1.75, 1.17], texPanne(), { r: [0, 0, -0.05], rug: 0.95 }); for (const s of [-1, 1]) bx(L, [-1.4 + s * 0.78, 2.72 - s * 0.04, -2.36], [0.34, 0.12, 0.02], "#E8DDB0", "papier", [0, 0, s * 0.6], null, undefined, false);
  bx(L, [0.2, 1.7, -2.6], [0.26, 0.5, 0.1], "#C8CCD4", "metal", undefined, null, undefined, false); cy(L, [0.2, 1.75, -2.53], [0.12, 0.05, 0.12], "#5A2A2A", "lisse", [PI / 2, 0, 0], null, undefined, false);
  // boîtes aux lettres
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { bx(L, [-5.36, 1.9 + j * 0.5, -1.9 + i * 0.62], [0.24, 0.46, 0.58], "#8A9AA6", "tole", undefined, null, undefined, false); bx(L, [-5.23, 2.02 + j * 0.5, -1.9 + i * 0.62], [0.02, 0.05, 0.36], "#2A2E36", "mat", undefined, null, undefined, false); }
  // escalier qui monte vers la droite, le long du mur du fond
  for (let i = 0; i < 9; i++) { bx(L, [1.9 + i * 0.56, 0.17 + i * 0.17, -1.75], [0.58, 0.34 + i * 0.34, 1.7], i % 2 ? "#D8C6A2" : "#CDBA94", "pierre", undefined, null, undefined, "marche"); }
  for (let i = 0; i < 4; i++) tube(L, [1.9 + i * 1.3, 0.34 + i * 0.79, -0.86], [1.9 + i * 1.3, 1.7 + i * 0.79, -0.86], 0.07, "#3A4250", "metal"); tube(L, [1.75, 1.62, -0.86], [6.2, 4.32, -0.86], 0.12, "#8A4A2A", "bois");
}

// ------------------------------------------------------------------ La chambre du départ : le lit en (0, 0, 0), le sac posé dessus
export const LIT_S = 0.78;
export function piece(L: ListeO): void {
  sol(L, 0, 0.6, 13, 11, "#B07A48", "parquet"); tapis(L, [0.6, 0, 2.4], [4.4, 2.4], "#2E5AA8", "#E8D8B0");
  mur(L, [-5.2, -3], [5.2, -3], 4.6, { c: "#BFD4DC", soubassement: { h: 1.2, c: "#7E9CA8", k: "platre" }, ouv: [{ d: 7.6, l: 1.7, h: 3.4 }] });
  mur(L, [5.2, -3], [5.2, 5.4], 4.6, { c: "#B8CED8", soubassement: { h: 1.2, c: "#7E9CA8", k: "platre" } }); mur(L, [-5.2, 5.4], [-5.2, -3], 4.6, { c: "#B8CED8", soubassement: { h: 1.2, c: "#7E9CA8", k: "platre" }, ouv: [{ d: 4.4, l: 2.4, h: 2.4, y: 1.5 }] });
  fenetre(L, [-5.2, 2.7, -0.2], PI / 2, 2.3, 2.3, { dehors: "#FFE6B8", lum: 1.6, rideau: "#E8B04A" });
  bx(L, [3.25, 1.8, -4.7], [4, 4.4, 0.2], "#E8CFA0", "platre", undefined, null, undefined, "mur"); bx(L, [3.2, -0.15, -4], [4, 0.3, 2.6], "#B07A48", "parquet", undefined, null, undefined, "sol");
  lit(L, repere([0, 0, 0], PI / 2), [2.4, 5.0], "#8A5A34", "#F6F0E2", "#C8504A", LIT_S);
  affiche(L, [-1.9, 3.0, -2.83], 0, [1.35, 1.9], texFootballeur(), 0.03); affiche(L, [0.0, 3.25, -2.83], 0, [1.1, 0.75], texMontagne(), -0.05);
  etagere(L, repere([-4.0, 0, -2.5], 0), [1.6, 2.9, 0.7], 4, "#A8743E", 4, 0.75); sp(L, [-4.0, 3.2, -2.5], [0.6, 0.6, 0.6], "#E8DCC0", "cuir");
}

// ------------------------------------------------------------------ Le quai : flanc du train en z = 0, vitre du héros centrée en x = 0
export const VITRE = { y: 3.05, l: 2.3, h: 1.7 };
export function quai(L: ListeO): void {
  bx(L, [0, -0.15, 6.2], [60, 0.3, 11.6], "#B8AE9C", "beton", undefined, null, undefined, "sol"); bx(L, [0, 0.01, 0.95], [60, 0.03, 0.4], "#F2D24A", "mat", undefined, null, undefined, false);
  const V = "#3E6A8A", C = "#E8DCC0", y0 = VITRE.y - VITRE.h / 2, y1 = VITRE.y + VITRE.h / 2, pas = 3.3;
  for (let i = -4; i <= 4; i++) {
    const x = i * pas; bx(L, [x, y0 / 2 + 0.2, 0], [pas, y0 - 0.4, 0.24], V, "tole", undefined, null, undefined, "train"); bx(L, [x, y1 + 0.55, 0], [pas, 1.1, 0.24], C, "tole", undefined, null, undefined, "train");
    bx(L, [x + pas / 2, VITRE.y, 0], [pas - VITRE.l, VITRE.h, 0.24], C, "tole", undefined, null, undefined, "train"); bx(L, [x, y0 - 0.16, 0.14], [pas, 0.12, 0.04], "#E8B83A", "lisse", undefined, null, undefined, false);
    for (const s of [-1, 1]) { bx(L, [x + s * (VITRE.l / 2 - 0.03), VITRE.y, 0.03], [0.1, VITRE.h, 0.3], "#8E98A6", "metal", undefined, null, undefined, false); bx(L, [x, VITRE.y + s * (VITRE.h / 2 - 0.03), 0.03], [VITRE.l, 0.1, 0.3], "#8E98A6", "metal", undefined, null, undefined, false); }
    if (i) bx(L, [x, VITRE.y, -0.02], [VITRE.l - 0.1, VITRE.h - 0.1, 0.04], "#6E8E9E", "lisse", undefined, null, undefined, false);
  }
  bx(L, [0, y1 + 1.35, -1.5], [30, 0.5, 3.4], nuance(V, 0.8), "tole", undefined, null, undefined, false);
  // le compartiment : cloison du fond, banquette, filet à bagages, plafond
  bx(L, [0, 3.0, -2.7], [3.4, 3.8, 0.2], "#C89A62", "bois", undefined, null, undefined, "cloison"); for (const s of [-1, 1]) bx(L, [s * 1.62, 3.0, -1.5], [0.12, 3.8, 2.4], "#B8864E", "bois", undefined, null, undefined, "cloison"); bx(L, [0, 1.0, -1.4], [3.2, 0.2, 2.6], "#5A4A3E", "bois", undefined, null, undefined, "plancher");
  bx(L, [0, 1.75, -2.2], [3.0, 0.34, 0.8], "#7A2E34", "cuir", undefined, null, undefined, "~banquette"); bx(L, [0, 2.7, -2.5], [3.0, 1.5, 0.24], "#8A363C", "cuir", undefined, null, undefined, "~banquette"); tube(L, [-1.5, 3.95, -2.2], [1.5, 3.95, -2.2], 0.07, "#C8A24A", "metal");
}
/** Ce qui défile quand le train part : poteaux, bancs, horloge, marquise (`x` = décalage). */
export function defile(L: ListeO, x: number): void {
  for (let i = -3; i <= 3; i++) { const X = i * 7 + x; bx(L, [X, 2.9, 3.9], [0.3, 5.8, 0.3], "#3E5A4E", "metal", undefined, null, undefined, false); bx(L, [X, 0.3, 3.9], [0.54, 0.6, 0.54], "#2E463C", "metal", undefined, null, undefined, false); for (const s of [-1, 1]) tube(L, [X, 4.9, 3.9], [X + s * 1.1, 5.9, 3.9], 0.12, "#3E5A4E", "metal"); }
}
/** Sac de sport posé en `M` : toile, deux anses, fermeture ouverte de `o` (0 fermé, 1 béant). */
export function sac(L: ListeO, M: M4, o = 1): void {
  const c = "#2E5A8A", B = (p: V3, s: V3, k = c, f: Parameters<typeof bx>[4] = "tissu", r?: V3) => bx(L, p, s, k, f, r, M, undefined, false);
  B([0, 0.05, 0], [2.1, 0.1, 0.96], nuance(c, 0.8)); for (const s of [-1, 1]) { B([0, 0.4, s * (0.44 + 0.04 * o)], [2.1, 0.74, 0.08], c, "tissu", [s * 0.12 * o, 0, 0]); B([s * 1.04, 0.38, 0], [0.09, 0.7, 0.94], nuance(c, 1.15)); B([s * 0.5, 0.42, 0.5], [0.12, 0.78, 0.03], "#F2EEE4", "cuir"); B([s * 0.5, 0.42, -0.5], [0.12, 0.78, 0.03], "#F2EEE4", "cuir"); }
  const e = 0.42 * (1 - o); for (const s of [-1, 1]) B([0, 0.78, s * (0.48 - e / 2)], [2.0, 0.06, 0.06 + e], nuance(c, 1.1), "tissu", [s * 0.1 * o, 0, 0]);
  if (o < 0.9) B([0, 0.82, 0], [1.9 * (1 - o), 0.03, 0.05], "#C8CCD4", "metal");
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = (i / 4) * PI, x = 0.5 * Math.cos(a), y = 0.8 + 0.22 * Math.sin(a) * (o > 0.5 ? -1 : 1); if (i < 4) { const b = ((i + 1) / 4) * PI; tube(L, ptM(M, [x, y, s * 0.54]), ptM(M, [0.5 * Math.cos(b), 0.8 + 0.22 * Math.sin(b) * (o > 0.5 ? -1 : 1), s * 0.54]), 0.07, "#F2EEE4", "cuir"); } }
  if (o > 0.3) { B([-0.5, 0.42, 0], [0.8, 0.4, 0.7], "#B8323A"); B([0.55, 0.36, 0], [0.8, 0.34, 0.7], "#F2F0E6"); }
}
const ptM = (M: M4, p: V3): V3 => { const e = M.elements; return [e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]]; };
export { tr };
