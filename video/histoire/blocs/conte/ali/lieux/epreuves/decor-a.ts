/** Lieu « epreuves » — décors de 1967 à 1971 : centre de recrutement, vitrine, bureau, tribunal, porte géante, petite salle de Chicago, Cour suprême. PUR. */
import { ASSISE, PLATEAU, affiche, banc, chaise, etagere, fenetre, mur, porte, radiateur, repere, sol, suspension, table } from "../../../atelier/decors";
import { liste, type ListeO } from "../../../atelier/dessin";
import { ring } from "../../commun";
import { PI, alea, bx, cy, nuance, pq, sp, tr, tube, type Fam, type V3 } from "./outils";
import { texAffiche, texPanneau2 } from "./toile";

const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, nom: string | false = false, lum?: number) => bx(L, p, s, c, k, r, null, lum, nom);
/** Fenêtre haute à carreaux, vitre lumineuse derrière. */
function verriere(L: ListeO, p: V3, ry: number, l: number, h: number, c: string, lum: number, bois = "#6A6A66", nx = 3, ny = 4): void {
  const M = tr(null, p, [0, ry, 0]); bx(L, [0, 0, -0.12], [l, h, 0.02], c, "lum", undefined, M, lum, false);
  for (let i = 0; i <= nx; i++) bx(L, [-l / 2 + (i * l) / nx, 0, 0], [i % nx ? 0.07 : 0.16, h + 0.1, i % nx ? 0.1 : 0.2], bois, "bois", undefined, M, undefined, false);
  for (let i = 0; i <= ny; i++) bx(L, [0, -h / 2 + (i * h) / ny, 0], [l + 0.1, i % ny ? 0.07 : 0.16, i % ny ? 0.1 : 0.2], bois, "bois", undefined, M, undefined, false);
  bx(L, [0, -h / 2 - 0.08, 0.14], [l + 0.4, 0.12, 0.42], nuance(bois, 1.15), "bois", undefined, M, undefined, false);
}
const horlogeMurale = (L: ListeO, p: V3, ry: number, h: number, mn: number, e = 1): void => {
  const M = tr(null, p, [0, ry, 0], e); cy(L, [0, 0, 0], [1.1, 0.12, 1.1], "#3A3A3C", "lisse", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0, 0.05], [0.96, 0.06, 0.96], "#E8E4D8", "mat", [PI / 2, 0, 0], M, undefined, false);
  for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; bx(L, [Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.09], [0.035, 0.1, 0.02], "#2A2A2C", "mat", [0, 0, -a], M, undefined, false); }
  for (const [a, l, w] of [[(h * PI) / 6, 0.24, 0.05], [(mn * PI) / 30, 0.36, 0.035]] as const) bx(L, [Math.sin(a) * l * 0.45, Math.cos(a) * l * 0.45, 0.1], [w, l, 0.02], "#1A1A1C", "mat", [0, 0, -a], M, undefined, false);
};

// ------------------------------------------------------------------ Le centre de recrutement (avril 1967)
export const GUICHET: V3 = [9.6, 0, -1.8];
function armee(): ListeO {
  const L = liste();
  sol(L, 0, 0, 27, 17, "#8E928E", "carrelage");
  for (const z of [1.62]) for (let i = 0; i < 5; i++) B(L, [-9.6 + i * 4.8, -0.018, z], [4.81, 0.06, 0.12], "#D8B43A", "mat"); // ligne peinte : c'est elle que l'on franchit
  const S = { h: 1.7, c: "#6E7C74", k: "platre" as Fam };
  mur(L, [-13.3, -8], [13.3, -8], 6.8, { c: "#A8B0A6", soubassement: S }); mur(L, [-13.3, 8.2], [-13.3, -8], 6.8, { c: "#A2AAA0", soubassement: S }); mur(L, [13.3, -8], [13.3, 8.2], 6.8, { c: "#A2AAA0", soubassement: S }); mur(L, [13.3, 8.2], [-13.3, 8.2], 6.8, { c: "#A2AAA0", soubassement: S });
  B(L, [0, 6.9, 0], [27, 0.2, 17], "#8A908C", "sans");
  for (const x of [-10.2, -5.6, 5.6, 10.2]) verriere(L, [x, 3.9, -7.8], 0, 2.5, 3.5, "#C6D2D8", 0.95);
  for (const z of [-4.4, 0.2, 4.8]) verriere(L, [-13.1, 3.9, z], PI / 2, 2.4, 3.5, "#C6D2D8", 1.0);
  pq(L, [0, 4.75, -7.82], [5.4, 1.2], texPanneau2("recrutement", [["CENTRE DE RECRUTEMENT", 1, "#E8E4D4"]], 0.222, "#3E4A44", "#2E3834")); horlogeMurale(L, [0, 3.3, -7.82], 0, 8, 2);
  // tubes au plafond, tuyaux, radiateurs, bancs, armoires, plante fatiguée
  for (const x of [-8.5, -2.8, 2.8, 8.5]) for (const z of [-3.4, 3.2]) { B(L, [x, 6.42, z], [3.2, 0.12, 0.42], "#5E6662", "sans"); B(L, [x, 6.34, z], [3.0, 0.06, 0.12], "#EEF4F0", "lum", undefined, false, 1.25); tube(L, [x - 1.2, 6.45, z], [x - 1.2, 6.85, z], 0.03, "#4A524E"); tube(L, [x + 1.2, 6.45, z], [x + 1.2, 6.85, z], 0.03, "#4A524E"); }
  tube(L, [-13, 6.1, -7.6], [13, 6.1, -7.6], 0.16, "#7A827C"); for (const x of [-7.9, 7.9]) radiateur(L, repere([x, 0, -7.5], 0), 2.2, 1.2);
  banc(L, repere([-3.6, 0, -7.1], 0), 3.0, "#7A6A54"); banc(L, repere([3.6, 0, -7.1], 0), 3.0, "#7A6A54");
  for (let i = 0; i < 4; i++) { B(L, [12.6, 1.6, 3.4 + i * 1.05], [1.0, 3.2, 1.0], "#6E7A72", "tole", undefined, "armoire"); for (let k = 0; k < 4; k++) { B(L, [12.08, 0.45 + k * 0.78, 3.4 + i * 1.05], [0.04, 0.68, 0.9], "#7E8A82", "tole"); B(L, [12.04, 0.5 + k * 0.78, 3.4 + i * 1.05], [0.05, 0.06, 0.26], "#B8BEB8", "metal"); } }
  // guichet : bureau, dossiers, téléphone, lampe
  const M = repere(GUICHET, -PI / 2); table(L, M, [4.4, 1.2, 1.7], "#7E745E"); bx(L, [0, 0.62, 0.66], [4.1, 1.05, 0.08], "#746A56", "bois", undefined, M, undefined, false);
  for (let i = 0; i < 4; i++) bx(L, [-1.75, 1.24 + i * 0.09, 0.12], [0.8, 0.08, 0.6], ["#B8A878", "#A89868", "#C0B084", "#9A8E66"][i], "papier", [0, 0.1 * (i - 1.5), 0], M, undefined, false);
  bx(L, [1.65, 1.3, 0.1], [0.6, 0.16, 0.5], "#22242A", "lisse", undefined, M, undefined, false); bx(L, [1.65, 1.44, 0.02], [0.72, 0.12, 0.16], "#22242A", "lisse", undefined, M, undefined, false);
  bx(L, [0.1, 1.225, 0.15], [0.8, 0.02, 1.0], "#EFE9D8", "papier", [0, 0.06, 0], M, undefined, false); chaise(L, repere([11.55, 0, -2.5], -PI / 2), ASSISE(1.02), "#6E5A40");
  for (let i = 0; i < 3; i++) affiche(L, [13.1, 3.6, -6.2 + i * 1.7], -PI / 2, [1.2, 1.5], texPanneau2(`avis${i}`, [["AVIS", 1.2, "#4A3A2A"], [["VISITE MÉDICALE", "FILE UNIQUE", "SILENCE"][i], 1, "#7A2A22"]], 1.2, "#E4DCC4", "#C8BC9C"));
  return L;
}

// ------------------------------------------------------------------ La vitrine de la ceinture
export const VITRINE = { y: 1.72, z: 0.12 };
function vitrine(): ListeO {
  const L = liste();
  sol(L, 0, 0, 18, 16, "#6A4630", "parquet"); mur(L, [-9, -5.2], [9, -5.2], 6.4, { c: "#4A5E58", soubassement: { h: 1.6, c: "#5A3A26", k: "bois" } }); mur(L, [-7.6, 6], [-7.6, -5.2], 6.4, { c: "#46584F", soubassement: { h: 1.6, c: "#5A3A26", k: "bois" } }); mur(L, [7.6, -5.2], [7.6, 6], 6.4, { c: "#46584F", soubassement: { h: 1.6, c: "#5A3A26", k: "bois" } });
  // socle, velours en pente, montants de la vitrine ouverte
  B(L, [0, 0.55, 0], [2.9, 1.1, 1.3], "#5E3A24", "bois", undefined, "socle"); B(L, [0, 1.12, 0], [3.0, 0.08, 1.4], "#7A4E30", "bois"); for (const x of [-0.95, 0, 0.95]) B(L, [x, 0.55, 0.66], [0.8, 0.8, 0.04], "#6E462C", "bois");
  B(L, [0, 1.52, -0.12], [2.2, 0.86, 0.1], "#5A1420", "tissu", [-0.32, 0, 0]); B(L, [0, 1.56, -0.06], [1.62, 0.36, 0.03], "#380A14", "tissu", [-0.32, 0, 0]); // l'empreinte de la ceinture
  for (const x of [-1.38, 1.38]) for (const z of [-0.58]) B(L, [x, 2.2, z], [0.07, 2.1, 0.07], "#D8B45A", "lisse"); B(L, [0, 3.24, -0.58], [2.84, 0.08, 0.08], "#D8B45A", "lisse"); B(L, [0, 2.2, -0.6], [2.7, 2.0, 0.02], "#BFE0EA", "verre");
  // la cloche de verre, posée par terre
  const M = repere([-3.35, 0, 0.9], 0.35); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bx(L, [x * 0.95, 0.85, z * 0.5], [0.06, 1.7, 0.06], "#D8B45A", "lisse", undefined, M, undefined, false); for (const y of [0.04, 1.7]) for (const z of [-0.5, 0.5]) bx(L, [0, y, z], [1.95, 0.06, 0.06], "#D8B45A", "lisse", undefined, M, undefined, false); bx(L, [0, 0.85, 0.5], [1.9, 1.62, 0.02], "#BFE0EA", "verre", undefined, M, undefined, false);
  // murs : affiches, étagère à coupes, appliques
  for (const [x, g] of [[-5.4, 0], [5.2, 1]] as const) { B(L, [x, 3.5, -5.02], [1.9, 2.5, 0.08], "#8A6A3A", "bois"); pq(L, [x, 3.5, -4.96], [1.66, 2.28], texAffiche(g)); }
  B(L, [0, 3.0, -4.9], [4.6, 0.1, 0.5], "#5A3A26", "bois"); for (let i = 0; i < 5; i++) { const x = -1.8 + i * 0.9, h = 0.5 + 0.22 * alea(i * 3 + 1); cy(L, [x, 3.12, -4.9], [0.32, 0.14, 0.32], "#3A2A1E", "bois"); cy(L, [x, 3.2 + h / 2, -4.9], [0.07, h, 0.07], "#D8A838", "lisse"); sp(L, [x, 3.28 + h, -4.9], [0.36, 0.34, 0.36], "#E8BC4A", "lisse"); for (const s of [-1, 1]) sp(L, [x + s * 0.2, 3.3 + h, -4.9], [0.1, 0.24, 0.08], "#D8A838", "lisse"); }
  for (const x of [-3.1, 3.1]) { B(L, [x, 4.6, -4.9], [0.2, 0.5, 0.2], "#C89A3A", "lisse"); sp(L, [x, 4.95, -4.8], [0.34, 0.4, 0.34], "#FFE2B0", "lum", undefined, null, 1.35); }
  etagere(L, repere([-7.1, 0, -2.2], PI / 2), [2.6, 3.4, 0.7], 5, "#5A3A26", 4, 0.7); suspension(L, [0, 5.0, 0.6], 6.4, "#3E5A4A", 1);
  return L;
}

// ------------------------------------------------------------------ Le bureau où la licence est suspendue
export const CARTE: V3 = [-0.1, 1.255, 0.5];
export const ENCREUR: V3 = [2.0, 1.21, 0.42];
function bureau(): ListeO {
  const L = liste();
  sol(L, 0, 0, 14, 12, "#5E4030", "parquet"); mur(L, [-7, -4.6], [7, -4.6], 5.6, { c: "#7E8672", soubassement: { h: 1.5, c: "#5A3E28", k: "bois" } });
  table(L, repere([0, 0, 0], 0), [7.0, 1.2, 3.6], "#7A4C2C"); B(L, [0, 1.212, 0.35], [4.4, 0.024, 2.5], "#2E4A3C", "cuir"); for (const [x, z, l, p] of [[0, -0.88, 4.4, 0.06], [0, 1.58, 4.4, 0.06], [-2.18, 0.35, 0.06, 2.5], [2.18, 0.35, 0.06, 2.5]]) B(L, [x, 1.225, z], [l, 0.015, p], "#C8A04A", "lisse");
  // lampe de banquier, téléphone, encrier, stylo, tasse, dossiers
  cy(L, [-2.75, 1.24, -0.65], [0.6, 0.08, 0.6], "#C89A3A", "lisse"); tube(L, [-2.75, 1.24, -0.65], [-2.75, 2.3, -0.65], 0.07, "#C89A3A", "lisse"); cy(L, [-2.75, 2.34, -0.5], [0.52, 1.25, 0.52], "#2E6A4A", "lisse", [0, 0, PI / 2]); B(L, [-2.75, 2.12, -0.5], [1.1, 0.04, 0.3], "#FFE8B8", "lum", undefined, false, 1.5);
  B(L, [2.85, 1.3, -0.75], [0.8, 0.2, 0.66], "#1E2026", "lisse"); B(L, [2.85, 1.5, -0.82], [0.98, 0.14, 0.2], "#1E2026", "lisse"); cy(L, [2.85, 1.42, -0.6], [0.42, 0.06, 0.42], "#E8E2D2", "lisse", [0.3, 0, 0]);
  for (let i = 0; i < 5; i++) B(L, [-2.85, 1.26 + i * 0.08, 0.72], [1.0, 0.07, 1.25], ["#C8B88C", "#A89868", "#B8583E", "#C0B084", "#8E9A7E"][i], "papier", [0, 0.09 * (i - 2), 0]);
  B(L, [ENCREUR[0] + 0.95, ENCREUR[1] + 0.05, ENCREUR[2] + 0.2], [0.9, 0.1, 0.7], "#2A2A30", "tole"); B(L, [ENCREUR[0] + 0.95, ENCREUR[1] + 0.105, ENCREUR[2] + 0.2], [0.74, 0.02, 0.54], "#8E141A", "tissu"); cy(L, [1.3, 1.265, 1.3], [0.07, 0.9, 0.07], "#1A1A20", "lisse", [PI / 2, 0, 1.2]);
  for (let i = 0; i < 6; i++) B(L, [-1.7 + 0.13 * i, 1.24, 1.32 - 0.05 * i], [0.24, 0.02, 0.06], "#C8CCD2", "metal", [0, 0.5 * i, 0]);
  chaise(L, repere([0.55, 0, -2.5], 0), ASSISE(1.02), "#5A3420"); etagere(L, repere([-3.6, 0, -4.1], 0), [3.0, 4.2, 0.8], 9, "#5A3A26", 5, 0.95); B(L, [3.4, 1.7, -4.0], [2.4, 3.4, 0.9], "#5E6A5C", "tole"); for (let k = 0; k < 4; k++) { B(L, [3.4, 0.5 + k * 0.82, -3.53], [2.2, 0.72, 0.04], "#6E7A6C", "tole"); B(L, [3.4, 0.6 + k * 0.82, -3.49], [0.4, 0.07, 0.05], "#C8CCC4", "metal"); }
  return L;
}

// ------------------------------------------------------------------ Le tribunal (juin 1967)
export const TRIB = { y: 1.5, banc: 3.02, z: -5.3, fen: [9.4, 3.8, 2.4] as V3, barre: [0, 0, 1.5] as V3 };
function tribunal(): ListeO {
  const L = liste(), bois = "#7A4C2E";
  sol(L, 0, 1, 20, 22, "#6A4A36", "parquet"); for (let i = 0; i < 3; i++) B(L, [0, -0.01, -3.6 + i * 5], [3.2, 0.06, 5], "#6E2A2E", "tissu");
  const S = { h: 2.6, c: bois, k: "bois" as Fam };
  mur(L, [-9.6, -9], [9.6, -9], 8, { c: "#B8A88C", soubassement: S }); mur(L, [-9.6, 12], [-9.6, -9], 8, { c: "#B0A084", soubassement: S });
  mur(L, [9.6, -9], [9.6, 12], 8, { c: "#B0A084", soubassement: { ...S, h: 1.2 }, cadre: "#6A4228", ouv: [{ d: 8.4, l: 6, h: 5.2, y: 1.3 }] }); mur(L, [9.6, 12], [-9.6, 12], 8, { c: "#B8A88C", soubassement: S, ouv: [{ d: 7.6, l: 4, h: 4.8 }] });
  B(L, [0, 8.1, 1], [20, 0.2, 22], "#8E8068", "sans"); for (const z of [-5, 0, 5, 10]) B(L, [0, 7.8, z], [19.4, 0.4, 0.4], bois, "sans");
  // estrade et banc du juge
  B(L, [0, TRIB.y / 2, -7.2], [9, TRIB.y, 3.4], nuance(bois, 0.8), "bois", undefined, "estrade"); B(L, [0, 1.6, TRIB.z], [7.2, 3.2, 0.5], bois, "bois", undefined, "banc du juge"); B(L, [0, TRIB.banc - 0.02, TRIB.z - 0.32], [7.6, 0.14, 1.5], nuance(bois, 1.2), "bois", undefined, "plateau du juge");
  for (let i = 0; i < 6; i++) B(L, [-3 + i * 1.2, 1.6, TRIB.z + 0.27], [0.92, 2.4, 0.06], nuance(bois, 1.12), "bois"); chaise(L, repere([0.95, TRIB.y, -6.95], 0), 1.05, "#5A2A24", "cuir"); B(L, [0.95, 4.35, -7.75], [1.5, 2.6, 0.2], "#6A2A2A", "cuir");
  for (let i = 0; i < 4; i++) B(L, [-2.7, TRIB.banc + 0.12 + i * 0.14, -5.7], [0.9, 0.13, 0.62], ["#7A2A2A", "#2E4A3E", "#8A6A3A", "#2E3A5A"][i], "cuir", [0, 0.1 * (i - 1.5), 0]); cy(L, [2.9, TRIB.banc + 0.3, -5.7], [0.28, 0.5, 0.28], "#BFE0EA", "verre");
  // la barre de l'accusé, balustrade, bancs du public, colonnes du fond, porte
  table(L, repere([1.9, 0, 0.1], 0), [3.4, 1.2, 1.4], bois); for (let i = 0; i < 3; i++) B(L, [2.7, 1.24 + i * 0.07, 0.15], [0.8, 0.06, 0.6], ["#C8B88C", "#B8A878", "#D8CCA8"][i], "papier", [0, 0.12 * i, 0]);
  for (const s of [-1, 1]) { B(L, [s * 5.6, 1.35, 4.0], [7.2, 0.16, 0.3], bois, "bois", undefined, "balustrade"); for (let i = 0; i < 12; i++) cy(L, [s * (2.3 + i * 0.6), 0.66, 4.0], [0.14, 1.3, 0.14], nuance(bois, 1.15), "bois"); for (let r = 0; r < 4; r++) { B(L, [s * 5.4, 0.42, 5.4 + r * 1.5], [6.4, 0.12, 0.8], bois, "bois", undefined, "banc"); B(L, [s * 5.4, 0.95, 5.85 + r * 1.5], [6.4, 1.1, 0.12], nuance(bois, 0.9), "bois", undefined, "banc"); } }
  for (const x of [-6.6, -3.2, 3.2, 6.6]) { B(L, [x, 5.2, 11.78], [0.7, 5.2, 0.3], "#D0C2A4", "platre"); B(L, [x, 2.75, 11.7], [0.95, 0.3, 0.45], "#C4B492", "platre"); }
  for (const s of [-1, 1]) porte(L, [s * 1.96, 0, 11.95], s > 0 ? PI : 0, 0, { l: 1.92, h: 4.6, c: "#6A4228" }); horlogeMurale(L, [0, 6.2, 11.8], PI, 10, 10, 1.25);
  for (const z of [-2, 6]) suspension(L, [0, 6.0, z], 8, "#C8B48A", 1);
  // montants fixes de la grande fenêtre
  for (const z of [0.5, 2.4, 4.3]) B(L, [9.6, 3.9, z], [0.14, 5.2, 0.14], "#6A4228", "bois"); B(L, [9.6, 4.6, 2.4], [0.14, 0.14, 6], "#6A4228", "bois"); B(L, [11.4, 3.9, 2.4], [0.02, 7, 9], "#F0E2C0", "lum", undefined, false, 0.95);
  return L;
}

// ------------------------------------------------------------------ La porte géante de la salle de boxe
export const PORTE = { l: 4, h: 10.2, ep: 0.55 };
export const BANCP: V3 = [-9.4, 0, 2.2];
function laPorte(): ListeO {
  const L = liste(), br = "#8A4A38";
  B(L, [0, -0.15, 9], [60, 0.3, 26], "#3A4048", "pave", undefined, "sol"); B(L, [0, -0.02, 2.1], [48, 0.1, 5.4], "#6E7278", "beton", undefined, "trottoir"); B(L, [0, 0.0, 4.9], [48, 0.14, 0.24], "#8A8E92", "pierre", undefined, false);
  // façade percée, piliers de pierre, linteau, enseigne
  for (const s of [-1, 1]) { B(L, [s * 13.4, 7.5, -0.4], [17.6, 15, 0.8], br, "brique", undefined, "façade"); B(L, [s * 4.35, 5.4, 0.1], [0.9, 10.8, 1.2], "#B0A48E", "pierre", undefined, "pilier"); B(L, [s * 4.35, 0.5, 0.15], [1.2, 1.0, 1.5], "#9A8E7A", "pierre", undefined, "pilier"); }
  B(L, [0, 12.9, -0.4], [9.3, 4.6, 0.8], br, "brique"); B(L, [0, 10.75, 0.1], [9.8, 1.0, 1.25], "#B0A48E", "pierre"); B(L, [0, 15.1, 0], [45, 0.5, 1.4], "#A89C86", "pierre");
  B(L, [0, 12.55, 0.12], [8.4, 1.7, 0.2], "#22283A", "tole"); pq(L, [0, 12.55, 0.24], [8.1, 1.42], texPanneau2("salle", [["SALLE DE BOXE", 1, "#FFE0A0"]], 0.176, "#1E2436", "#C89A3A"), { lum: 0.85 }); for (let i = 0; i < 15; i++) for (const y of [11.62, 13.48]) sp(L, [-4.0 + i * 0.572, y, 0.26], [0.15, 0.15, 0.13], "#FFDFA0", "lum", undefined, null, 1.25);
  // fenêtres murées, affiches délavées, borne, caisses, poubelle, tuyau
  for (const s of [-1, 1]) for (const x of [7.6, 11.4, 15.2]) { B(L, [s * x, 8.6, 0.02], [2.1, 3.2, 0.12], "#5E3428", "brique"); B(L, [s * x, 6.9, 0.1], [2.5, 0.22, 0.4], "#A89C86", "pierre"); B(L, [s * x, 10.3, 0.1], [2.5, 0.3, 0.3], "#A89C86", "pierre"); }
  for (let i = 0; i < 3; i++) affiche(L, [6.2 + i * 1.65, 2.9, 0.04], 0, [1.4, 1.95], texAffiche(i), 0.02 * (i - 1)); tube(L, [-6.0, 0, 0.12], [-6.0, 14, 0.12], 0.2, "#4A5058");
  cy(L, [13.4, 0.55, 3.3], [0.5, 1.0, 0.5], "#B8342E", "lisse", undefined, null, undefined, "borne"); sp(L, [13.4, 1.12, 3.3], [0.5, 0.4, 0.5], "#B8342E", "lisse"); for (const [x, z, e] of [[-14.2, 1.0, 1.1], [-13.0, 1.1, 0.9], [-13.7, 1.0, 0.8]] as const) B(L, [x, e === 0.8 ? 1.5 : e / 2 + 0.03, z], [e, e, e], "#8A6A44", "bois", [0, 0.2 * e, 0], "caisse");
  banc(L, repere(BANCP, 0), 3.0, "#6A5A44");
  for (const [x, z] of [[-17.5, 4.3], [17, 4.3]] as const) { tube(L, [x, 0, z], [x, 6.4, z], 0.18, "#2A2E36", "tole"); tube(L, [x, 6.4, z], [x, 6.4, z + 1.3], 0.12, "#2A2E36", "tole"); B(L, [x, 6.3, z + 1.3], [0.5, 0.2, 0.8], "#2A2E36", "tole"); B(L, [x, 6.18, z + 1.3], [0.36, 0.05, 0.6], "#FFDFA0", "lum", undefined, false, 1.5); }
  // en face : immeubles endormis (vus de l'intérieur)
  for (let i = 0; i < 7; i++) { const x = -21 + i * 7, h = 9 + 5 * alea(i * 3 + 2), c = ["#4A4458", "#5A4650", "#3E4A5E", "#52484E"][i % 4]; B(L, [x, h / 2, 20.5], [6.9, h, 4], c, "brique"); for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 2.9); b++) { const on = alea(i * 31 + a * 7 + b * 3) > 0.52; B(L, [x - 2 + a * 2, 2.4 + b * 2.7, 18.48], [1.05, 1.5, 0.05], on ? "#F2C880" : "#262A3C", on ? "lum" : "lisse", undefined, false, 0.8); B(L, [x - 2 + a * 2, 1.58 + b * 2.7, 18.42], [1.3, 0.12, 0.2], "#8A8290", "pierre"); } }
  // l'intérieur : plancher, ring, gradins vides, murs
  B(L, [0, -0.16, -12], [26, 0.3, 24], "#7A5238", "parquet", undefined, "sol"); mur(L, [-13, -24], [13, -24], 13, { c: "#6A4A44", k: "brique", plinthe: null }); for (const s of [-1, 1]) mur(L, s > 0 ? [13, -24] : [-13, -0.8], s > 0 ? [13, -0.8] : [-13, -24], 13, { c: "#634640", k: "brique", plinthe: null }); B(L, [0, 13.2, -12.4], [26, 0.2, 23], "#3A2E30", "sans");
  ring(L, [0, 0, -12], { r: 3.5, tapis: "#D8CDB4", tapis2: "#A8242C", jupe: "#7E1E2A", coins: ["#B8242C", "#F2EEE4", "#23418E", "#F2EEE4"] });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B(L, [s * (6.6 + i * 1.3), 0.3 + i * 0.5, -12.5], [1.3, 0.6 + i * 1.0, 15], i % 2 ? "#6A4632" : "#5E3E2C", "bois"); for (let i = 0; i < 4; i++) B(L, [0, 0.3 + i * 0.5, -18.6 - i * 1.3], [11, 0.6 + i, 1.3], i % 2 ? "#6A4632" : "#5E3E2C", "bois");
  for (const x of [-3.2, 3.2]) B(L, [x, 9.0, -12], [0.2, 0.2, 7], "#22242C", "sans"); for (const z of [-15, -9]) B(L, [0, 9.0, z], [6.6, 0.2, 0.2], "#22242C", "sans");
  return L;
}

// ------------------------------------------------------------------ Chicago : la petite salle, l'hiver
export const SACC: V3 = [-3.6, 4.7, -1.2];
export const RINGC: V3 = [5.3, 0, -1.5];
export const CALEND: V3 = [-0.55, 2.75, -5.78];
export const RCHI = { r: 2.45, h: 0.55, tapis: "#B8AC92", tapis2: "#7A2E2A", jupe: "#3E4A5A", cordes: ["#A83A32", "#E8DEC8", "#A83A32"], coins: ["#8E3A2E", "#D8CDB4", "#3A5A7A", "#D8CDB4"] as [string, string, string, string] };
function chicago(): ListeO {
  const L = liste(), br = "#9A5C44";
  sol(L, 1, 0.3, 18, 13.4, "#7E5E42", "parquet");
  mur(L, [-7.6, -6], [9.8, -6], 5, { c: br, k: "brique", plinthe: "#4A3428", cadre: "#5E6A6E", corniche: null, ouv: [{ d: 2.6, l: 3.0, h: 2.3, y: 1.75 }, { d: 10.6, l: 3.4, h: 2.3, y: 1.75 }] });
  mur(L, [-7.6, 6.8], [-7.6, -6], 5, { c: "#8E9A92", soubassement: { h: 1.7, c: "#5A7268", k: "platre" }, corniche: null }); mur(L, [9.8, -6], [9.8, 6.8], 5, { c: "#8E9A92", soubassement: { h: 1.7, c: "#5A7268", k: "platre" }, corniche: null }); mur(L, [9.8, 6.8], [-7.6, 6.8], 5, { c: br, k: "brique", corniche: null });
  B(L, [1, 5.1, 0.3], [18, 0.2, 13.4], "#4E3E34", "sans"); for (const x of [-5.4, -1.8, 1.8, 5.4, 9]) B(L, [x, 4.82, 0.3], [0.26, 0.36, 13.2], "#5E4636", "sans");
  // dehors : neige, immeuble d'en face, ciel clair d'hiver
  B(L, [1, 3.5, -12.5], [34, 11, 0.1], "#A9BCD0", "lum", undefined, false, 0.8); for (const [x, w, h, c] of [[-6.4, 3.4, 5.2, "#7A5A54"], [-2.6, 3, 4.2, "#5E6A7A"], [4.4, 3.6, 5.0, "#7A5A54"], [8.6, 3.4, 4.0, "#5E6A7A"]] as const) { B(L, [x, h / 2, -10.5], [w, h, 1.4], c, "brique"); B(L, [x, h + 0.12, -10.4], [w + 0.2, 0.28, 1.7], "#F2F6FA", "neige"); for (let i = 0; i < 2; i++) B(L, [x - 0.7 + i * 1.4, h - 1.3, -9.78], [0.6, 0.9, 0.04], "#F2CE8A", "lum", undefined, false, 0.9); }
  for (const x of [-3.5, 4.7]) { B(L, [x, 1.86, -6.12], [3.2, 0.16, 0.34], "#F4F8FC", "neige"); for (const q of [-1, 0, 1]) B(L, [x + q * 0.85, 2.9, -6], [0.07, 2.3, 0.1], "#5E6A6E", "tole"); B(L, [x, 2.95, -6], [3.0, 0.07, 0.1], "#5E6A6E", "tole"); radiateur(L, repere([x, 0, -5.55], 0), 2.2, 1.25); }
  ring(L, RINGC, RCHI);
  // miroir, affiches, banc, casiers, seau, tapis, poids, ballons médicinaux, serviettes, lampes, tuyaux
  B(L, [-7.4, 2.3, 1.8], [0.06, 2.9, 4.4], "#A8C0C8", "lisse"); for (const y of [0.85, 3.75]) B(L, [-7.36, y, 1.8], [0.1, 0.12, 4.5], "#6A4A32", "bois"); for (const z of [-0.4, 4.0]) B(L, [-7.36, 2.3, z], [0.1, 3.0, 0.12], "#6A4A32", "bois");
  for (let i = 0; i < 3; i++) affiche(L, [9.6, 3.3, 1.4 + i * 1.6], -PI / 2, [1.3, 1.8], texAffiche(i + 1), 0.04 * (i - 1)); affiche(L, [-6.35, 2.9, -5.82], 0, [1.15, 1.6], texAffiche(2), -0.03);
  B(L, [-0.4, ASSISE(1) - 0.05, 5.9], [4.2, 0.1, 0.7], "#8A6240", "bois", undefined, "banc"); for (const x of [-2.2, 1.4]) B(L, [x, 0.2, 5.9], [0.12, 0.4, 0.6], "#5A3E28", "bois"); for (let i = 0; i < 4; i++) { B(L, [4.6 + i * 1.12, 1.6, 6.2], [1.08, 3.2, 0.9], i % 2 ? "#5E7A70" : "#54706A", "tole", undefined, "casier"); for (let k = 0; k < 3; k++) B(L, [4.6 + i * 1.12, 2.7 - k * 0.1, 5.74], [0.5, 0.03, 0.03], "#3A4A46", "mat"); }
  for (const [x, z, c] of [[-6.7, -4.6, "#7A4A2E"], [-6.6, -3.7, "#8E5A38"], [-5.9, -4.5, "#6A3E28"]] as const) sp(L, [x, 0.34, z], [0.68, 0.68, 0.68], c, "cuir"); for (const z of [-2.4, -1.8]) { tube(L, [-7.0, 0.18, z - 0.0], [-6.3, 0.18, z], 0.1, "#3A3C42", "metal"); for (const x of [-7.0, -6.3]) sp(L, [x, 0.18, z], [0.34, 0.34, 0.34], "#2E3036", "tole"); }
  cy(L, [1.55, 0.26, 3.6], [0.56, 0.5, 0.56], "#8A9096", "tole", undefined, null, undefined, "seau"); B(L, [1.7, 0.55, 3.75], [0.5, 0.08, 0.3], "#EDE6D6", "tissu", [0.1, 0.4, 0.1]); tube(L, [-7.4, 4.5, -5.7], [9.6, 4.5, -5.7], 0.14, "#8A6A54"); tube(L, [-7.35, 0, -5.7], [-7.35, 4.5, -5.7], 0.14, "#8A6A54");
  B(L, [CALEND[0], CALEND[1] - 0.05, CALEND[2] - 0.05], [1.98, 2.42, 0.06], "#5A3E2A", "bois"); return L;
}

// ------------------------------------------------------------------ La Cour suprême (juin 1971)
export const COUR = { y: 2.4, drap: { l: 6.0, h: 7.86, y: 10.3, z: -1.35 } };
/** Hauteur du sol : marches, puis perron. */
export const marcheY = (z: number): number => (z <= 3.2 ? COUR.y : z >= 9.2 ? 0 : COUR.y - 0.3 * (Math.floor((z - 3.2) / 0.75) + 1) + 0.0);
function colonne(L: ListeO, x: number, z: number, h: number, c: string): void {
  const y = COUR.y; B(L, [x, y + 0.2, z], [2.0, 0.4, 2.0], c, "pierre", undefined, "colonne"); cy(L, [x, y + 0.52, z], [1.75, 0.26, 1.75], nuance(c, 1.04), "mat"); cy(L, [x, y + 0.6 + h / 2, z], [1.4, h, 1.4], c, "mat", undefined, null, undefined, "colonne");
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; cy(L, [x + Math.sin(a) * 0.68, y + 0.6 + h / 2, z + Math.cos(a) * 0.68], [0.17, h - 0.3, 0.17], nuance(c, 1.05), "mat"); }
  const t = y + 0.6 + h; cy(L, [x, t + 0.1, z], [1.6, 0.24, 1.6], nuance(c, 1.05), "mat"); B(L, [x, t + 0.42, z], [2.1, 0.44, 2.0], c, "mat"); for (const s of [-1, 1]) cy(L, [x + s * 0.94, t + 0.34, z], [0.62, 2.06, 0.62], nuance(c, 1.03), "mat", [PI / 2, 0, 0]);
}
function cour(): ListeO {
  const L = liste(), c = "#D8D2C6", H = 9.0;
  B(L, [0, -0.15, 29], [90, 0.3, 44], "#B8B2A6", "pave", undefined, "sol"); B(L, [0, COUR.y / 2, -3.4], [44, COUR.y, 13.2], "#C8C2B4", "pierre", undefined, "perron");
  for (let i = 0; i < 8; i++) B(L, [0, (COUR.y - 0.3 * (i + 1)) / 2 + 0.0, 3.2 + 0.375 + i * 0.75], [30, Math.max(0.02, COUR.y - 0.3 * (i + 1)), 0.75], i % 2 ? "#D0CABC" : "#C6C0B2", "pierre", undefined, "marche");
  for (const s of [-1, 1]) { B(L, [s * 16.4, 1.7, 6.0], [2.6, 3.4, 7.4], "#CCC6B8", "pierre", undefined, "muret"); B(L, [s * 16.4, 3.5, 6.0], [3.0, 0.3, 7.8], "#DCD6CA", "pierre"); cy(L, [s * 16.4, 4.4, 8.2], [1.1, 1.5, 1.1], "#3E5E54", "lisse"); sp(L, [s * 16.4, 5.4, 8.2], [1.5, 1.2, 1.5], "#4E8A54", "herbe"); }
  for (const x of [4.2, 8.0, 11.8, 15.6]) for (const s of [-1, 1]) colonne(L, s * x, -1.6, H, c);
  const t = COUR.y + 0.6 + H + 0.64; B(L, [0, t + 0.5, -2.2], [34.6, 1.0, 3.2], c, "mat"); B(L, [0, t + 1.5, -2.2], [34.2, 1.0, 3.0], "#D0CABC", "mat"); B(L, [0, t + 2.1, -2.0], [35.6, 0.34, 3.9], nuance(c, 1.04), "mat"); for (let i = 0; i < 30; i++) B(L, [-16.5 + i * 1.138, t + 1.88, -0.55], [0.5, 0.2, 0.3], c, "mat");
  for (let i = 0; i < 9; i++) B(L, [0, t + 2.45 + i * 0.36, -2.4], [32 - i * 3.6, 0.38, 2.6], i % 2 ? "#CEC8BA" : "#D6D0C4", "mat");
  // fond du portique : mur de pierre, grande porte sombre
  B(L, [0, COUR.y + 5.2, -9.6], [36, 10.6, 0.6], "#A8A294", "pierre"); B(L, [0, COUR.y + 3.4, -9.2], [5.0, 6.8, 0.3], "#5E4A3A", "bois"); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) B(L, [s * 1.2, COUR.y + 1.0 + k * 1.6, -9.0], [1.9, 1.3, 0.1], "#6E5844", "bois");
  // arbres au loin, pelouses
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (22 + i * 3.4), z = -4 + 5 * alea(i * 3 + s); tube(L, [x, 0, z], [x, 3.4, z], 0.5, "#5A4030", "bois"); for (let k = 0; k < 5; k++) sp(L, [x + 1.5 * Math.sin(k * 2.2), 4.6 + 0.8 * Math.cos(k * 1.7), z + 1.3 * Math.cos(k * 2.2)], [2.9, 2.5, 2.9], k % 2 ? "#4E8248" : "#5E9654", "herbe"); }
  for (const s of [-1, 1]) B(L, [s * 26, 0.02, 14], [20, 0.1, 16], "#6A9A54", "herbe");
  // de l'autre côté de l'esplanade : bassin, allées d'arbres, longs bâtiments clairs, réverbères
  cy(L, [0, 0.3, 24], [9, 0.6, 9], "#C8C2B4", "mat"); cy(L, [0, 0.52, 24], [8.2, 0.2, 8.2], "#8AB4CC", "lisse"); cy(L, [0, 1.2, 24], [1.0, 1.6, 1.0], "#D8D2C6", "mat"); cy(L, [0, 2.0, 24], [3.0, 0.26, 3.0], "#D8D2C6", "mat");
  for (let i = 0; i < 12; i++) { const x = -27.5 + i * 5, z = 34 + 2 * alea(i * 3); if (Math.abs(x) < 3) continue; tube(L, [x, 0, z], [x, 3.6, z], 0.5, "#5A4030", "bois"); for (let k = 0; k < 6; k++) sp(L, [x + 1.6 * Math.sin(k * 2.2), 4.9 + 1.0 * Math.cos(k * 1.7), z + 1.4 * Math.cos(k * 2.2)], [3.2, 2.9, 3.2], k % 2 ? "#4E8248" : "#5E9654", "herbe"); }
  for (const [x, w, h] of [[-26, 24, 9], [0, 22, 11], [26, 24, 9]] as const) { B(L, [x, h / 2, 48], [w, h, 6], "#CFC8BA", "pierre"); B(L, [x, h + 0.3, 47.8], [w + 1, 0.7, 7], "#DCD6CA", "mat"); for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) B(L, [x - w / 2 + (w / 8) * (i + 0.5), 2.8 + k * 3.8, 44.95], [w / 16, 2.3, 0.1], "#6A7A8A", "lisse"); }
  for (const [x, z] of [[-17, 25], [11, 15.5]]) { tube(L, [x, 0, z], [x, 4.6, z], 0.16, "#2E3A3A", "tole"); sp(L, [x, 4.95, z], [0.7, 0.8, 0.7], "#F6EED8", "mat"); }
  return L;
}
export const DECOR_A = { armee, vitrine, bureau, tribunal, porte: laPorte, chicago, cour };
export { ASSISE, PLATEAU };
