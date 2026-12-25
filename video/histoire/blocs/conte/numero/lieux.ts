/**
 * « Règle n°33 » (regle-numero) — les décors fixes : la cour du collège (ouverture, grille, préau), la rue du panneau, la ville vue du ciel et sa place,
 * la cantine (grandes baies, damier, menu à la craie), la chambre la nuit. Un décor par nom, gardé en mémoire.
 */
import { memoLieu, type ListeO } from "../atelier/Scene";
import { alea, PI, tr, type M4, type V3 } from "../fleurs/poses";
import { arbre, banc, bx, cadre, chaise, commode, cy, etagere, lampadaire, liste, lit, maison, mur, nuance, pancarte, pileLivres, plante, pq, repere, sol, suspension, table, tapis, touffes, tube } from "./outils";
import { AGES, BANC, TB, XB, XC, place } from "./histoire";
import { S, assiette, verre } from "./objets";
import { NB_IMAGES, texAffiche, texHorloge, texMenu, texSouvenir } from "./toile";

const N = undefined;
export type Table4 = { p: V3; ry: number };
/** Les tables des autres élèves (cantine). */
export const TABLES: Table4[] = [{ p: [-3.35, 0, -4.9], ry: 0.08 }, { p: [0.55, 0, -5.1], ry: -0.05 }, { p: [4.1, 0, -4.6], ry: 0.1 }, { p: [-4.35, 0, 0.7], ry: 0.12 }, { p: [4.35, 0, 0.5], ry: -0.1 }];
export const H_TAB = 0.42, HT = 0.96;
/** Place d'un élève : table, côté, rang. */
export const siege = (k: number, s: 1 | -1, r: 0 | 1): { p: V3; ry: number } => { const q = TABLES[k], z = r ? 0.42 : -0.42, x = s * 1.08; return { p: [q.p[0] + x * Math.cos(q.ry) + z * Math.sin(q.ry), 0, q.p[2] - x * Math.sin(q.ry) + z * Math.cos(q.ry)], ry: q.ry - s * (PI / 2) }; };

// ------------------------------------------------------------------ La cour
export const MURET: V3 = [0, 0, 0.1], H_MUR = 0.92;
/** Peint au sol de la cour : une marelle, des ronds, des lignes de jeu (le bas du cadre n'est jamais vide). */
function peinture(L: ListeO, x0: number, g: number): void {
  const P = ["#F0705A", "#F7C531", "#4FB8C8", "#8EC86A", "#A98BFF"], q = (x: number, z: number, l: number, p: number, c: string, h = 0.012) => bx(L, [x0 + x, h / 2, z], [l, h, p], c, "beton", N, null, N, false), carre = (x: number, z: number, c: string) => { q(x, z, 1.0, 1.0, "#FFFDF4", 0.01); q(x, z, 0.86, 0.86, c, 0.018); };
  [[0], [0], [-0.52, 0.52], [0], [-0.52, 0.52], [0]].forEach((r, i) => r.forEach((x, k) => carre(x - 0.9 + 0.3 * g, 6.35 - 1.03 * i, P[(i + k + g) % 5])));
  for (const [x, z, r, c] of [[2.0, 3.1, 1.5, 2], [2.35, 5.2, 1.0, 0], [-3.0, 4.6, 1.3, 1], [-2.7, 2.6, 0.8, 3]] as Array<[number, number, number, number]>) { cy(L, [x0 + x, 0.006, z], [r, 0.012, r], "#FFFDF4", "beton", N, null, N, false); cy(L, [x0 + x, 0.01, z], [r * 0.86, 0.02, r * 0.86], P[(c + g) % 5], "beton", N, null, N, false); cy(L, [x0 + x, 0.013, z], [r * 0.42, 0.026, r * 0.42], "#FFFDF4", "beton", N, null, N, false); }
  for (let i = 0; i < 6; i++) for (const z of [-1.55, 7.2]) q(-3.7 + 1.48 * i, z, 1.3, 0.09, "#FFFDF4");
}
function cour(): ListeO {
  const L = liste();
  peinture(L, 0, 0); peinture(L, XB, 1); peinture(L, XC, 2);
  for (let i = 0; i < 7; i++) sol(L, -19.8 + i * 6.6, 1.5, 6.6, 17, i % 2 ? "#D9C6A6" : "#DDCBAD", "beton");
  // la façade du collège : bandeau de briques, grandes fenêtres, porte double
  bx(L, [0, 3.6, -6.6], [44, 7.2, 0.6], "#F4D9A4", "platre", N, null, N, "facade"); bx(L, [0, 0.6, -6.24], [44, 1.2, 0.14], "#C8694A", "brique", N, null, N, false); bx(L, [0, 7.3, -6.5], [44, 0.3, 1.0], "#B8573C", "tole", N, null, N, false); bx(L, [0, 3.72, -6.24], [44, 0.16, 0.12], "#FFFDF4", "platre", N, null, N, false);
  for (let i = 0; i < 14; i++) for (const y of [2.45, 5.35]) { const x = -19.5 + i * 3; if (Math.abs(x) < 1.4 && y < 3) continue; bx(L, [x, y, -6.27], [1.9, 1.75, 0.06], "#FFFFFF", "bois", N, null, N, false); for (const w of [-1, 1]) for (const h of [-1, 1]) bx(L, [x + w * 0.44, y + h * 0.4, -6.23], [0.78, 0.7, 0.04], i % 3 ? "#7DB6DA" : "#93C6E4", "lisse", N, null, N, false); bx(L, [x, y - 0.95, -6.18], [2.05, 0.1, 0.24], "#FFFDF4", "pierre", N, null, N, false); if (i % 4 === 1) bx(L, [x - 0.4, y - 0.3, -6.2], [0.5, 0.5, 0.02], ["#F0705A", "#F7C531", "#54B8A4"][i % 3], "papier", [0, 0, 0.1], null, N, false); }
  for (const s of [-1, 1]) { bx(L, [s * 0.68, 1.5, -6.24], [1.28, 3.0, 0.12], "#2F6F8A", "bois", N, null, N, false); bx(L, [s * 0.68, 2.05, -6.16], [0.8, 1.2, 0.04], "#A8D4EA", "lisse", N, null, N, false); bx(L, [s * 0.16, 1.35, -6.12], [0.07, 0.4, 0.08], "#D8B44A", "metal", N, null, N, false); }
  pq(L, [0, 3.36, -6.15], [2.9, 0.55], texAffiche(["COLLÈGE"], "#2F6F8A", "#FFF6E2", 0.19), {});
  // marelle, terrain, bancs, arbres, panier de basket
  ["#F0705A", "#F7C531", "#54B8A4", "#F0705A", "#F7C531", "#54B8A4"].forEach((c, i) => { const w = i === 2 || i === 4 ? 2 : 1; for (let k = 0; k < w; k++) bx(L, [3.7 + (w === 2 ? (k - 0.5) * 0.74 : 0), 0.006, 1.5 - i * 0.74], [0.68, 0.012, 0.68], c, "sans", N, null, N, false); });
  for (const x of [-6.2, 6.4]) for (let i = 0; i < 5; i++) bx(L, [x, 0.006, 4 - i * 2.2], [0.1, 0.012, 1.4], "#FFFDF4", "sans", N, null, N, false);
  arbre(L, [-5.6, 0, -3.9], 5.0, 0, { g: 2 }); arbre(L, [5.9, 0, -4.1], 5.3, 0, { g: 7, c: "#6AB04E" }); arbre(L, [14.6, 0, -4.2], 5.6, 0, { g: 4 }); arbre(L, [-16, 0, -3.6], 5.2, 0, { g: 9, c: "#5EA64A" });
  for (const x of [-5.6, 5.9, 14.6, -16]) { const z = x === 5.9 ? -4.1 : x === 14.6 ? -4.2 : x === -16 ? -3.6 : -3.9; bx(L, [x, 0.12, z], [1.6, 0.24, 1.6], "#C8694A", "brique", N, null, N, "bac"); bx(L, [x, 0.245, z], [1.3, 0.02, 1.3], "#6A4A32", "mat", N, null, N, false); touffes(L, x, z, 1.1, 1.1, 5, 0, "#5E9A46", 0.25, x); }
  banc(L, repere(BANC, 0), 2.3); banc(L, repere([2.4, 0, -4.7], 0), 2.4);
  { const x = 3.6, z = -5.4; cy(L, [x, 2.0, z], [0.16, 4.0, 0.16], "#6A6E76", "metal", N, null, N, "poteau"); bx(L, [x, 3.9, z + 0.3], [1.5, 1.0, 0.08], "#FFFFFF", "tole", N, null, N, false); bx(L, [x, 3.75, z + 0.35], [0.6, 0.45, 0.02], "#F0705A", "tole", N, null, N, false); for (let i = 0; i < 10; i++) { const a = i * 0.63; bx(L, [x + Math.cos(a) * 0.27, 3.5, z + 0.64 + Math.sin(a) * 0.27], [0.18, 0.05, 0.05], "#F0503A", "metal", [0, -a - PI / 2, 0], null, N, false); } }
  // la grille (le lendemain) : barreaux, portail ouvert, écriteau
  for (let i = 0; i < 16; i++) { const x = XB - 3.6 + i * 0.5; if (x > XB + 1.6 && x < XB + 3.6) continue; cy(L, [x, 1.25, -3.0], [0.07, 2.5, 0.07], "#2F6F5A", "metal", N, null, N, i % 4 ? false : "grille"); S(L, [x, 2.54, -3.0], [0.13, 0.15, 0.13], "#D8B44A", "metal"); } for (const y of [0.35, 2.2]) bx(L, [XB - 1.05, y, -3.0], [5.2, 0.09, 0.09], "#2F6F5A", "metal", N, null, N, false);
  pancarte(L, [XB - 0.1, 0, -2.6], 0.0, [1.5, 0.72], texAffiche(["ATTENTION", "AUX FILS"], "#FFD23A", "#1B2755", 0.48), 2.6);
  // le préau (tout essayé) : poteaux, toit, fresque
  for (const x of [XC - 3.4, XC + 3.4]) for (const z of [-3.6, -1.9]) cy(L, [x, 2.1, z], [0.2, 4.2, 0.2], "#F0705A", "metal", N, null, N, "poteau du préau"); bx(L, [XC, 4.3, -3.1], [7.6, 0.2, 3.6], "#B8573C", "tole", [0.1, 0, 0], null, N, false);
  bx(L, [XC, 1.75, -4.6], [6.6, 3.5, 0.2], "#7FC4D8", "platre", N, null, N, "fresque"); for (let i = 0; i < 3; i++) { bx(L, [XC - 2.1 + 2.1 * i, 1.25, -4.48], [0.9, 1.3, 0.03], ["#F0705A", "#F7C531", "#8EE06A"][i], "platre", N, null, N, false); bx(L, [XC - 2.1 + 2.1 * i, 2.35, -4.47], [0.7, 0.7, 0.03], ["#F6CDA8", "#8A5A3C", "#D39A70"][i], "platre", N, null, N, false); } for (let i = 0; i < 2; i++) for (let k = 0; k < 6; k++) bx(L, [XC - 1.6 + 2.1 * i + 0.2 * k, 1.5 - 0.1 * Math.sin((k / 5) * PI), -4.45], [0.19, 0.06, 0.03], "#FFF6E2", "platre", N, null, N, false);
  bx(L, [XC + 2.7, 0.35, -2.9], [1.0, 0.7, 0.7], "#54B8A4", "bois", N, null, N, "coffre"); S(L, [XC + 2.55, 0.88, -2.85], [0.36, 0.36, 0.36], "#F0705A", "lisse"); S(L, [XC + 2.95, 0.84, -2.9], [0.28, 0.28, 0.28], "#F7C531", "lisse");
  // fanions du haut
  for (let i = 0; i < 26; i++) bx(L, [-11.5 + i * 0.9, 4.65 - 0.3 * Math.sin(((i % 13) / 12) * PI), -3.4], [0.34, 0.36, 0.02], ["#F0506A", "#F7C531", "#4FB8C8", "#FFFDF4"][i % 4], "tissu", [0, 0, 0.785], null, N, false);
  return L;
}

// ------------------------------------------------------------------ La rue des règles : panneau, bouton
export const PAN: V3 = [0.95, 0, -0.35];
const COUL = [["#F6A57A", "#A8452F", "#3F8F86"], ["#8FD0C4", "#5A5F78", "#F6F0E0"], ["#FFD67A", "#B0523A", "#4F74B8"], ["#F2A0B4", "#6A5A7A", "#FFF6E0"], ["#9CC4F2", "#8A4A3A", "#F6D060"], ["#F6E3B4", "#7A6A5A", "#C8553A"], ["#C4B2EC", "#5A4A6A", "#F6F0E0"], ["#F8B878", "#7A4A3A", "#2F8F8A"]];
function rue(): ListeO {
  const L = liste();
  for (let i = 0; i < 5; i++) { sol(L, -13.2 + i * 6.6, -0.6, 6.6, 5.0, "#DCCFB6", "pave"); sol(L, -13.2 + i * 6.6, 5.6, 6.6, 7.2, "#747A88", "beton", -0.12); bx(L, [-13.2 + i * 6.6, -0.05, 2.0], [6.58, 0.18, 0.18], "#EDE6D8", "pierre", N, null, N, false); for (let k = 0; k < 3; k++) bx(L, [-15.2 + i * 6.6 + k * 2.2, -0.113, 5.3], [1.2, 0.02, 0.16], "#F4F0E4", "sans", N, null, N, false); }
  for (let i = 0; i < 9; i++) bx(L, [-3.2 + i * 0.82, -0.112, 4.6], [0.44, 0.022, 3.4], i % 2 ? "#FFD25E" : "#FFFDF4", "beton", N, null, N, false); // le passage piéton
  for (let i = 0; i < 7; i++) { const c = COUL[(i * 3 + 2) % 8]; maison(L, repere([-13.2 + i * 4.45, 0, -3.1], 0), { l: 4.4, h: 6.2 + 1.4 * alea(i * 3), p: 5, c: c[0], toit: c[1], volets: c[2], porte: ["#2F6F8A", "#B0402E", "#3E7A4A"][i % 3], etages: 2 }); }
  arbre(L, [-4.6, 0, -1.9], 4.6, 0, { g: 3 }); arbre(L, [5.4, 0, -1.9], 4.9, 0, { g: 8, c: "#6AB04E" }); lampadaire(L, [3.1, 0, -2.2], 0, 0); lampadaire(L, [-7.6, 0, -2.2], 0, 0);
  for (const [x, c] of [[-2.7, "#F0506A"], [2.35, "#F7C531"], [-6.1, "#C86AE0"]] as Array<[number, string]>) { cy(L, [x, 0.22, -2.3], [0.56, 0.44, 0.56], "#C86A3E", "beton", N, null, N, "pot"); for (let i = 0; i < 11; i++) S(L, [x + 0.24 * Math.sin(i * 2.4), 0.56 + 0.12 * alea(i), -2.3 + 0.24 * Math.cos(i * 2.4)], [0.2, 0.18, 0.2], i % 3 ? c : "#4E9A46", "mat"); }
  pancarte(L, [-3.7, 0, -2.4], 0.12, [1.15, 0.62], texAffiche(["FILS", "FRAGILES"], "#CFE8FF", "#22305F", 0.54), 2.4);
  return L;
}

// ------------------------------------------------------------------ La ville vue du ciel : une place, des toits, des gens minuscules
export const GENS: Array<{ p: V3; c: string; g: number }> = Array.from({ length: 70 }, (_, i) => { const a = i * 2.399, r = 4.4 + 25 * Math.sqrt((i + 0.5) / 70), x = Math.cos(a) * r, z = Math.sin(a) * r - 3; return { p: [Math.round(x / 7.6) * 7.6 + 3.8 * (i % 2 ? 1 : 0) + (alea(i) - 0.5) * 1.2, 0, z] as V3, c: ["#F0506A", "#F7C531", "#4F8AD8", "#54B8A4", "#A84A8A", "#FF9A4A"][i % 6], g: i }; }).filter((q) => !(Math.abs(q.p[0]) < 7 && q.p[2] > -7 && q.p[2] < 10)).concat(([[-4.6, 2.2], [-3.4, 3.4], [3.8, 2.6], [4.9, 1.2], [-4.9, -1.6], [4.6, -1.9], [-1.0, 5.2], [1.4, 5.6], [2.6, -5.6], [-5.6, 5.6], [5.8, 5.0], [0.4, 9.0], [-2.6, 8.4], [3.4, 8.2]] as Array<[number, number]>).map(([x, z], i) => ({ p: [x, 0, z] as V3, c: ["#4F8AD8", "#F7C531", "#54B8A4", "#F0506A"][i % 4], g: 100 + i })));
export const MAISONS: Array<{ p: V3; l: number; h: number; c: number; ry: number }> = (() => { const R: Array<{ p: V3; l: number; h: number; c: number; ry: number }> = []; let k = 0; for (let j = -6; j <= 3; j++) for (let i = -4; i <= 4; i++) { const x = i * 7.6, z = j * 6.4 + 1; if (Math.abs(x) < 7.7 && z > -9 && z < 15) continue; k++; R.push({ p: [x + (alea(k) - 0.5) * 0.8, 0, z + (alea(k + 60) - 0.5) * 0.6], l: 4.6 + 0.7 * alea(k + 9), h: 3.0 + 2.0 * alea(k + 31), c: k * 3, ry: 0 }); } return R; })();
function toits(): ListeO {
  const L = liste();
  for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) sol(L, -30 + i * 7.5, -36 + j * 8.4, 7.5, 8.4, (i + j) % 2 ? "#D6C6A8" : "#DACBAF", "pave");
  for (const m of MAISONS) { const c = COUL[m.c % 8], M = repere(m.p, m.ry), p = 4.4; bx(L, [0, m.h / 2, 0], [m.l, m.h, p], c[0], "platre", N, M, N, "maison"); for (const s of [-1, 1]) bx(L, [0, m.h + 0.72, s * 1.2], [m.l + 0.5, 0.18, 2.85], s > 0 ? c[1] : nuance(c[1], 0.86), "brique", [s * 0.62, 0, 0], M, N, false); for (const s of [-1, 1]) bx(L, [s * (m.l / 2 - 0.05), m.h + 0.6, 0], [0.1, 1.2, 2.2], c[0], "platre", N, M, N, false); bx(L, [m.l * 0.28, m.h + 1.55, -0.7], [0.5, 1.1, 0.5], "#C8694A", "brique", N, M, N, false); bx(L, [0.3, 0.95, p / 2 + 0.03], [0.95, 1.9, 0.08], c[2], "bois", N, M, N, false); for (const x of [-1.45, 1.6]) { bx(L, [x, 1.75, p / 2 + 0.03], [0.95, 1.05, 0.06], "#FFF6D8", "lisse", N, M, N, false); bx(L, [x, 1.75, p / 2 + 0.07], [0.07, 1.05, 0.04], "#FFFFFF", "bois", N, M, N, false); for (const s of [-1, 1]) bx(L, [x + s * 0.68, 1.75, p / 2 + 0.05], [0.36, 1.1, 0.06], c[2], "bois", N, M, N, false); } if (m.h > 4) for (const x of [-1.1, 1.1]) bx(L, [x, 3.35, p / 2 + 0.03], [0.85, 0.8, 0.06], "#FFF6D8", "lisse", N, M, N, false); }
  for (let i = 0; i < 9; i++) arbre(L, [[-6.4, 0, -6.6], [6.3, 0, -6.8], [-11.4, 0, -14], [11.6, 0, -9.4], [-11.8, 0, 3], [12, 0, 5], [3.9, 0, -21], [-4, 0, -27], [19, 0, -20]][i] as V3, 3.6 + 0.8 * alea(i), 0, { g: i + 2, c: i % 2 ? "#6AB04E" : "#5EA64A" });
  // la place : fontaine ronde, bancs, dalles en étoile
  cy(L, [0, 0.012, -0.6], [11.6, 0.02, 11.6], "#EADBBE", "pave", N, null, N, false); cy(L, [0, 0.02, -0.6], [9.6, 0.02, 9.6], "#D8B98C", "pave", N, null, N, false); cy(L, [0, 0.028, -0.6], [8.8, 0.02, 8.8], "#EADBBE", "pave", N, null, N, false);
  cy(L, [-2.3, 0.35, -5.2], [3.0, 0.7, 3.0], "#C9BFA8", "pierre", N, null, N, "fontaine"); cy(L, [-2.3, 0.705, -5.2], [2.6, 0.03, 2.6], "#6FC4E0", "lisse", N, null, N, false); cy(L, [-2.3, 1.0, -5.2], [0.4, 1.3, 0.4], "#C9BFA8", "pierre", N, null, N, false); cy(L, [-2.3, 1.65, -5.2], [1.1, 0.16, 1.1], "#C9BFA8", "pierre", N, null, N, false);
  banc(L, repere([-5.3, 0, -3.0], 0.7), 2.0); banc(L, repere([3.9, 0, -3.6], -0.5), 2.0);
  return L;
}

// ------------------------------------------------------------------ La cantine
export const DAME: V3 = [-5.05, 0, -6.35];
export function pieds(L: ListeO, q: Table4, coul: string): void { const M = repere(q.p, q.ry); table(L, M, [1.3, HT, 1.9], "#F4E2BE", "bois", "table des élèves"); for (const s of [-1, 1]) for (const r of [-1, 1]) chaise(L, tr(M, [s * 1.12, 0, r * 0.42], [0, -s * (PI / 2), 0], [0.86, 1, 0.92]), H_TAB, coul); }
/** Hauteur des murs d'intérieur : jamais de ciel au-dessus d'un mur, jamais un fil de lampe dans le vide. */
const HS = 11.6;
/** Le deuxième étage de panneaux de la cantine : frise de bois, pilastres, grands ronds de couleur. */
function etageHaut(L: ListeO): void {
  for (const y of [5.45, 8.6]) bx(L, [0, y, -7.4], [14, 0.24, 0.14], "#F0A860", "bois", N, null, N, false);
  for (let i = 0; i < 6; i++) bx(L, [-6.6 + 2.64 * i, 8.45, -7.41], [0.2, 5.8, 0.1], "#F0A860", "bois", N, null, N, false);
  for (let i = 0; i < 5; i++) for (const y of [7.02, 10.1]) { const c = ["#58B7A8", "#F0705A", "#F7C531", "#4F8AD8"][(i + (y > 9 ? 2 : 0)) % 4]; bx(L, [-5.28 + 2.64 * i, y, -7.42], [1.9, 2.2, 0.06], "#FFF3D2", "platre", N, null, N, false); cy(L, [-5.28 + 2.64 * i, y, -7.37], [1.15, 0.05, 1.15], c, "platre", [PI / 2, 0, 0], null, N, false); cy(L, [-5.28 + 2.64 * i, y, -7.34], [0.6, 0.05, 0.6], "#FFF3D2", "platre", [PI / 2, 0, 0], null, N, false); }
}
function cantine(): ListeO {
  const L = liste();
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) sol(L, -5.4 + i * 3.6, -5.8 + j * 4.2, 3.6, 4.2, "#F6EBD2", "carrelage");
  for (let i = -7; i < 7; i++) for (let j = -8; j < 13; j++) if ((i + j) % 2 === 0) bx(L, [i + 0.5, 0.005, j + 0.5], [0.985, 0.012, 0.985], "#E8956A", "carrelage", N, null, N, false);
  // mur du fond : trois grandes baies ; soubassement de carreaux
  mur(L, [-7, -7.6], [7, -7.6], HS, { c: "#FFE6AE", soubassement: { h: 1.15, c: "#58B7A8", k: "carrelage" }, ouv: [{ d: 4.1, l: 2.9, h: 2.7, y: 1.35 }, { d: 7.5, l: 2.9, h: 2.7, y: 1.35 }, { d: 10.9, l: 2.6, h: 2.7, y: 1.35 }], cadre: "#FFFFFF" });
  for (const x of [-1.45, 1.95, 5.2]) { for (const w of [-0.7, 0, 0.7]) bx(L, [x + w, 2.7, -7.58], [0.07, 2.7, 0.07], "#FFFFFF", "bois", N, null, N, false); bx(L, [x, 3.3, -7.58], [2.8, 0.07, 0.07], "#FFFFFF", "bois", N, null, N, false); }
  mur(L, [-7, 17], [-7, -7.6], HS, { c: "#FFDF9C", soubassement: { h: 1.15, c: "#58B7A8", k: "carrelage" } }); mur(L, [7, -7.6], [7, 17], HS, { c: "#FFDF9C", soubassement: { h: 1.15, c: "#58B7A8", k: "carrelage" } });
  etageHaut(L);
  sol(L, 0, -13, 26, 10.4, "#9CC27A", "herbe", -0.1); bx(L, [0, 1.2, -16.4], [26, 2.6, 0.9], "#7DB860", "herbe", N, null, N, false); [["#F2B8A0", -7.6, 3.4], ["#FFF0D8", 0.4, 4.0], ["#C4DCE8", 8.4, 3.2]].forEach(([c, x, y]) => { bx(L, [x as number, (y as number) / 2, -19], [6.6, y as number, 2], c as string, "platre", N, null, N, false); bx(L, [x as number, (y as number) + 0.2, -18.9], [7.0, 0.5, 2.4], "#B8674A", "tole", N, null, N, false); }); arbre(L, [-2.6, 0, -11.4], 5.0, 0, { g: 5 }); arbre(L, [3.4, 0, -12], 5.6, 0, { g: 2, c: "#6AB04E" }); arbre(L, [7.6, 0, -11], 4.6, 0, { g: 8 });
  // la file : comptoir, vitre, bacs, menu à la craie
  bx(L, [-5.35, 0.62, -5.35], [2.9, 1.24, 0.75], "#4FA898", "tole", N, null, N, "comptoir"); bx(L, [-5.35, 1.27, -5.32], [3.0, 0.08, 0.95], "#E4E8EC", "metal", N, null, N, "comptoir"); for (let i = 0; i < 3; i++) { bx(L, [-6.3 + i * 0.95, 1.33, -5.4], [0.8, 0.06, 0.5], "#C9CFD6", "metal", N, null, N, false); S(L, [-6.3 + i * 0.95, 1.37, -5.4], [0.66, 0.2, 0.42], ["#FFE08A", "#5EB04E", "#F0803A"][i], "mat"); } for (let i = 0; i < 6; i++) bx(L, [-3.55, 0.96 + 0.05 * i, -5.35], [0.6, 0.035, 0.7], "#FF8A1E", "lisse", N, null, N, i ? false : "pile de plateaux"); bx(L, [-3.55, 0.46, -5.35], [0.7, 0.92, 0.75], "#C9CFD6", "tole", N, null, N, "pile de plateaux");
  pq(L, [-4.95, 3.35, -7.34], [2.7, 1.56], texMenu(), { rug: 0.85 }); pq(L, [3.55, 4.72, -7.4], [0.95, 0.95], texHorloge("12:10"), { alpha: true });
  for (let i = 0; i < 5; i++) { const M = tr(repere([6.8, 3.0 + 0.2 * (i % 2), -4.4 + i * 1.25], -PI / 2), [0, 0, 0], [0, 0, 0.06 * ((i % 3) - 1)]); bx(L, [0, 0, 0], [0.8, 0.94, 0.03], "#FFFDF6", "papier", N, M, N, false); pq(L, [0, 0, 0.018], [0.72, 0.84], texSouvenir((i * 3 + 1) % NB_IMAGES), { M }); }
  { const M = repere([-6.8, 2.9, -1.8], PI / 2); pq(L, [0, 0, 0.02], [2.0, 1.2], texAffiche(["À DEUX", "C'EST MIEUX"], "#F0705A", "#FFF6E2", 0.6), { M }); }
  // LA table : la même à six, neuf et treize ans
  table(L, tr(null, [0, 0, (TB.z0 + TB.z1) / 2]), [TB.hx * 2, TB.h, TB.z1 - TB.z0], "#F0C27A"); bx(L, [0, TB.h + 0.002, (TB.z0 + TB.z1) / 2], [0.05, 0.004, TB.z1 - TB.z0 - 0.02], "#D8A45A", "bois", N, null, N, false);
  for (const q of TABLES) pieds(L, q, "#4F8AD8");
  TABLES.forEach((q, k) => { const M = repere(q.p, q.ry); for (const s of [-1, 1]) for (const r of [-1, 1]) { const o = tr(M, [s * 0.32, HT, r * 0.44]); const e = o.elements; assiette(L, [e[12], e[13], e[14]], (k + r) % 2); if ((k + s) % 2) verre(L, [e[12] + 0.05, e[13], e[14] + 0.32], ["#7CC4FF", "#FF9A9A", "#B4E08A"][(k + r + 3) % 3]); } });
  for (const [x, z] of [[-3.3, -4.6], [0.4, -4.8], [4.0, -4.4], [0, -1.6], [-4.2, 0.6], [4.2, 0.4]]) { const nb = L.b.length, nc = L.c.length; suspension(L, [x, 4.1, z], HS + 0.1, "#F0705A", 0.55); for (const w of [...L.b.slice(nb), ...L.c.slice(nc)]) if (w.c === "#22201E") w.k = "sans"; } // le fil ne projette pas de barre noire sur les bras
  plante(L, [6.2, 0, -6.6], 1.7, 0, "#C86A3E", 3); plante(L, [-6.3, 0, 3.6], 1.5, 0, "#C86A3E", 6); for (let i = 0; i < 4; i++) bx(L, [0, HS + 0.1, -4.6 + 6.2 * i], [14.2, 0.16, 6.2], "#FFF6E2", "platre", N, null, N, false);
  return L;
}
/** Les deux chaises de LA table, à la hauteur de l'âge : deux gros livres à six ans, un coussin à neuf ans. */
/** `tire` : la chaise de Zoé est tirée, le temps de poser le plateau. */
export function chaises(L: ListeO, age: 6 | 9 | 13, tire = false): void {
  for (const s of [-1, 1] as const) { const q = s > 0 && tire ? { p: [1.95, 0, -1.75] as V3, ry: -0.9 } : place(s, 13), M: M4 = repere([q.p[0], 0, q.p[2]], q.ry), h = AGES[13].h; chaise(L, tr(M, [0, 0, 0.02], N, [0.92, 1, 0.92]), h, "#FF9A4A"); if (age !== 13) { const o = place(s, age), K = repere(o.p, o.ry), dh = AGES[age].h - h; for (let i = 0; i < (age === 6 ? 2 : 1); i++) { const e = dh / (age === 6 ? 2 : 1); bx(L, [0.02 * i, h + e * (i + 0.5), -0.02], [0.58 - 0.05 * i, e - 0.008, 0.46], age === 6 ? ["#4F8AD8", "#F0506A"][i] : "#8EE06A", age === 6 ? "papier" : "tissu", [0, 0.1 * i, 0], K, N, false); } } }
}

// ------------------------------------------------------------------ La chambre, la nuit
export const LIT = { p: [0, 0, -0.9] as V3, h: 0.5 };
function chambre(): ListeO {
  const L = liste();
  sol(L, 0, 0, 9, 9, "#A8764A", "parquet"); mur(L, [-4, -3.1], [4, -3.1], HS, { c: "#6A84C8", ouv: [{ d: 4.75, l: 1.7, h: 2.0, y: 1.5 }], cadre: "#F4F0E6" }); mur(L, [-4, 4.5], [-4, -3.1], HS, { c: "#5F78BC" }); mur(L, [4, -3.1], [4, 4.5], HS, { c: "#5F78BC" }); bx(L, [1.6, 2.5, -3.08], [0.07, 2.0, 0.07], "#F4F0E6", "bois", N, null, N, false); bx(L, [1.6, 2.6, -3.08], [1.7, 0.07, 0.07], "#F4F0E6", "bois", N, null, N, false);
  // le lit, en travers (elle est assise au bord, face à nous)
  bx(L, [0, 0.2, -1.55], [3.7, 0.4, 1.7], "#8A5A34", "bois", N, null, N, "lit"); bx(L, [0, 0.42, -1.55], [3.6, 0.16, 1.62], "#F2ECE0", "tissu", N, null, N, "matelas"); bx(L, [0.35, 0.47, -1.55], [2.7, 0.07, 1.7], "#F0803A", "laine", N, null, N, "~couette"); for (let i = 0; i < 6; i++) bx(L, [-0.75 + 0.44 * i, 0.507, -1.55], [0.2, 0.012, 1.68], "#FFC46A", "laine", N, null, N, false); bx(L, [-1.4, 0.62, -1.6], [0.66, 0.24, 1.05], "#FFFDF6", "tissu", [0, 0, 0.16], null, N, false); bx(L, [-1.92, 0.75, -1.55], [0.12, 1.5, 1.8], "#7A4C2A", "bois", N, null, N, "tete de lit"); bx(L, [1.92, 0.5, -1.55], [0.12, 1.0, 1.8], "#7A4C2A", "bois", N, null, N, "pied de lit");
  { const M = tr(null, [-1.32, 0.86, -1.9], [0, 0.5, 0.1]); S(L, [0, 0, 0], [0.4, 0.44, 0.34], "#C98A4C", "laine", M); S(L, [0, 0.32, 0.02], [0.34, 0.32, 0.3], "#C98A4C", "laine", M); for (const s of [-1, 1]) S(L, [s * 0.14, 0.46, 0], [0.13, 0.13, 0.08], "#A86A34", "laine", M); }
  commode(L, repere([-3.05, 0, -2.6], 0), [1.3, 1.1, 0.7], "#C8A06A", 3); pileLivres(L, [-3.3, 1.1, -2.6], 4, 2); etagere(L, repere([3.35, 0, -2.75], 0), [1.1, 2.7, 0.5], 7, "#8A5E36", 4, 0.8); tapis(L, [0, 0, 0.7], [2.8, 1.7], "#54B8A4", "#FFE9B0");
  bx(L, [2.5, 0.42, -1.6], [0.7, 0.84, 0.7], "#C8A06A", "bois", N, null, N, "chevet"); cy(L, [2.5, 0.96, -1.6], [0.2, 0.24, 0.2], "#F0506A", "lisse", N, null, N, false); cy(L, [2.5, 1.24, -1.6], [0.5, 0.34, 0.5], "#F6E3B4", "tissu", N, null, N, false);
  cadre(L, [-1.9, 2.75, -2.93], 0, [0.95, 1.1], texSouvenir(4), "#F7C531"); cadre(L, [-0.6, 2.95, -2.93], 0, [0.8, 0.93], texSouvenir(0), "#F0705A"); cadre(L, [-3.1, 2.55, -2.93], 0, [0.9, 1.15], texAffiche(["BEST", "AMIES"], "#FFD6E0", "#A83A5A", 1.2), "#FFFDF4");
  tube(L, [-3.8, 3.75, -2.85], [-0.2, 3.75, -2.85], 0.03, "#F4F0E6", "mat"); for (let i = 0; i < 9; i++) S(L, [-3.6 + 0.42 * i, 3.68, -2.83], [0.11, 0.13, 0.11], "#C8A878", "lisse");
  return L;
}
export const fixe = memoLieu((ou) => (({ cour, rue, toits, cantine, chambre }) as Record<string, () => ListeO>)[ou]?.() ?? liste());
