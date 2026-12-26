/** Lieu « retour » : les décors fixes. L'aube = le décor même d'`enterrement` ; le banc = celui de `colline` un an après ; le coin de la petite pierre aux quatre saisons ; la rue du village. PUR. */
import { arbre, maison, porte, repere, sol } from "../../../atelier/decors";
import { bx, cy, fondre, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type V3 } from "../../../fleurs/poses";
import { PORTE_DOS, BANC, TOMBE, arrosoir, bouquet, cimetiere, moufles } from "../../commun";
import { calendrier, pupitre } from "../colline/objets";
import { fixe as fixeAube } from "../enterrement/decor";
import type { Ou } from "./coupe";
import { bande, jardinet, margelle, pot } from "./objets";
import { RATIO_PAILLASSON, texNumero, texPaillasson, texRue } from "./toile";

/** Le seuil de la maison de maman : milieu du paillasson, devant la marche. */
export const PAILLASSON: V3 = [15.62, 0, 42.175];
/** La porte de la rue : milieu, largeur, hauteur ; charnière à gauche. */
export const PORTE = { l: 1.8, h: 3.4, z: 0.02 }, H_MARCHE = 0.16;

const memo = new Map<Ou, ListeO>();
export function fixe(ou: string): ListeO { const o = ou as Ou; let L = memo.get(o); if (!L) memo.set(o, (L = construire(o))); return L; }
function construire(o: Ou): ListeO {
  if (o === "aube") return fixeAube("aube");
  const L = liste();
  if (o === "rue") { rue(L); return L; }
  if (o === "banc") { fondre(L, cimetiere({ saison: "automne" })); affairesDame(L); return L; }
  fondre(L, cimetiere({ saison: o === "maison" ? "printemps" : o }));
  if (o === "maison") { seuil(L); return L; }
  margelle(L, o === "hiver"); bande(L); coin(L, o); return L;
}
/** Un an d'essais, autour de la tombe de son mari : les bouquets, le pupitre, le poisson rouge ; sur le banc, le calendrier épais de 365 jours et une paire de gants. */
function affairesDame(L: ListeO): void {
  const x = BANC[0], z = TOMBE("mari").z, C = [["#F2A0B8", "#FFFFFF"], ["#F7DC4A", "#F4A83A"], ["#E8504A", "#F2A0A8"], ["#8AA0E8", "#FFFFFF"]];
  for (let i = 0; i < 9; i++) bouquet(L, tr(null, [x + (i < 4 ? -1.15 - 0.5 * (i % 2) : i < 6 ? 0.3 * (i - 4.5) : 1.7 + 0.4 * (i % 2)), i >= 4 && i < 6 ? 0.36 : 0.02, z + 0.5 + 0.62 * (i % 4)], [0.12, i, 0.1 * (i % 3 - 1)]), 7, C[i % 4], 1.05);
  pupitre(L, tr(null, [-21.5, 0, 18.2], [0, 0.9, 0])); calendrier(L, tr(null, [x + 0.86, 0.98, BANC[2] - 0.02], [-PI / 2, 0, 0.3], 0.92), 365, 0.46);
}
/** La porte du dos de la chapelle, fermée le jour (dans `nuit`, elle est entrouverte) : planches, pentures, anneau. */
function porteDos(L: ListeO): void {
  const [x, , z] = PORTE_DOS; for (let i = 0; i < 5; i++) bx(L, [x - 0.8 + 0.4 * i, 1.85, z + 0.16], [0.385, 3.68, 0.08], i % 2 ? "#7E5230" : "#8A5C38", "bois", undefined, null, undefined, false);
  for (const y of [0.9, 2.8]) bx(L, [x - 0.12, y, z + 0.1], [1.6, 0.14, 0.05], "#2A2A30", "metal", undefined, null, undefined, false); cy(L, [x + 0.72, 1.7, z + 0.09], [0.2, 0.05, 0.2], "#C8A050", "metal", [PI / 2, 0, 0], null, undefined, false);
}
/** Le coin de la petite pierre, entretenu : arrosoir, pot de fleurs jaunes, primevères (davantage à chaque saison). */
function coin(L: ListeO, o: Ou): void {
  porteDos(L);
  if (o !== "hiver") jardinet(L, o === "printemps" ? 12 : 16); arrosoir(L, tr(null, [2.72, 0, -29.6], [0, 2.5, 0], 0.9), "#5E8E9A"); if (o === "hiver") { for (const [y, s] of [[0.3, 0.74], [0.82, 0.54], [1.2, 0.38]]) sp(L, [6.95, y, -31.6], [s, s * 0.92, s], "#F8FAFC", "neige"); moufles(L, tr(null, [6.95, 1.36, -31.6], [0, 0.4, 0]), 0.5); }
  if (o === "ete") { bx(L, [2.55, 0.03, -30.9], [1.5, 0.04, 1.3], "#F6E8CE", "tissu", [0, 0.2, 0], null, undefined, false); for (let i = 0; i < 4; i++) bx(L, [2.0 + 0.36 * i, 0.055, -30.9], [0.12, 0.012, 1.28], "#D8504A", "tissu", [0, 0.2, 0], null, undefined, false); cy(L, [2.35, 0.24, -30.8], [0.24, 0.4, 0.24], "#F7DC4A", "lisse"); cy(L, [2.8, 0.08, -31.0], [0.5, 0.05, 0.5], "#FBFAF6", "lisse"); }
  if (o === "automne") for (let i = 0; i < 40; i++) bx(L, [1.4 + 6.4 * alea(i * 3), 0.03, -31.7 + 4 * alea(i * 7)], [0.2, 0.02, 0.15], ["#D8642A", "#E8A03A", "#B8442A"][i % 3], "papier", [0, i, 0], null, undefined, false);
}
/** Le seuil : le paillasson, un cageot, l'arrosoir, un pot, les bottes d'Armand prêtées pour la pluie. */
function seuil(L: ListeO): void {
  const [x, , z] = PAILLASSON; bx(L, [x, 0.02, z], [0.98, 0.04, 1.8], "#9A6E3A", "laine", undefined, null, undefined, false); pq(L, [x, 0.045, z], [1.74, 1.74 / RATIO_PAILLASSON], texPaillasson(), { rug: 0.95 }); const P = L.p[L.p.length - 1]; P.m = tr(null, [x, 0.045, z], [-PI / 2, -PI / 2, 0], [1.74, 1.74 / RATIO_PAILLASSON, 1], "YXZ");
  pot(L, [16.15, 0, 40.7], 9, ["#F7DC4A", "#F4B83A"], 1.0); pot(L, [16.2, 0, 43.72], 7, ["#FFFFFF", "#F2A0B8"], 0.9); arrosoir(L, tr(null, [15.7, 0, 44.55], [0, 0.6, 0], 0.9), "#C2452F");
  for (const s of [-1, 1]) { const M = tr(null, [16.3, 0, 40.0 + 0.2 * s], [0, -PI / 2, 0]); bx(L, [0, 0.32, 0], [0.26, 0.6, 0.28], "#3E6A44", "cuir", undefined, M, undefined, false); bx(L, [0, 0.08, 0.14], [0.27, 0.16, 0.5], "#36603E", "cuir", undefined, M, undefined, false); }
}

// ------------------------------------------------------------------ La rue du village (son propre décor, façade en z = 0, rue vers +z)
function volet(L: ListeO, x: number, y: number, c: string): void {
  bx(L, [x, y, 0.03], [1.3, 1.6, 0.08], "#3E5666", "lisse", undefined, null, undefined, false); for (const [dx, dy, a, b] of [[0, 0, 0.07, 1.6], [0, 0.15, 1.3, 0.07], [-0.66, 0, 0.1, 1.7], [0.66, 0, 0.1, 1.7], [0, 0.82, 1.45, 0.1]]) bx(L, [x + dx, y + dy, 0.09], [a, b, 0.09], "#F4EEDE", "bois", undefined, null, undefined, false);
  for (const q of [-1, 1]) { bx(L, [x + q * 1.04, y, 0.1], [0.66, 1.68, 0.08], c, "bois", undefined, null, undefined, false); for (let k = 0; k < 6; k++) bx(L, [x + q * 1.04, y - 0.62 + k * 0.25, 0.15], [0.52, 0.06, 0.03], "#1F6E78", "bois", undefined, null, undefined, false); }
  bx(L, [x, y - 0.98, 0.26], [1.7, 0.3, 0.42], "#8A5A36", "bois", undefined, null, undefined, false); for (let i = 0; i < 9; i++) sp(L, [x - 0.72 + 0.18 * i, y - 0.76 + 0.08 * (i % 2), 0.3], [0.24, 0.24, 0.24], i % 3 ? "#E8504A" : "#4E8E3E", "tissu");
}
function rue(L: ListeO): void {
  sol(L, 0, 6, 40, 15, "#B8AEA0", "pave"); const C = "#EEC98E", H = 7.4, l = PORTE.l / 2;
  // la façade, percée de sa porte
  for (const [x0, x1] of [[-5.6, -l], [l, 5.6]]) bx(L, [(x0 + x1) / 2, H / 2, -0.15], [x1 - x0, H, 0.3], C, "platre", undefined, null, undefined, "mur"); bx(L, [0, (PORTE.h + H) / 2, -0.15], [PORTE.l, H - PORTE.h, 0.3], C, "platre", undefined, null, undefined, "mur");
  for (const [x0, x1] of [[-5.6, -l - 0.18], [l + 0.18, 5.6]]) bx(L, [(x0 + x1) / 2, 0.45, 0.03], [x1 - x0, 0.9, 0.08], "#B08A5A", "pierre", undefined, null, undefined, false);
  for (const s of [-1, 1]) bx(L, [s * (l + 0.09), PORTE.h / 2, 0.04], [0.2, PORTE.h, 0.16], "#F4EAD2", "pierre", undefined, null, undefined, false); bx(L, [0, PORTE.h + 0.12, 0.05], [PORTE.l + 0.56, 0.26, 0.2], "#F4EAD2", "pierre", undefined, null, undefined, false); bx(L, [0, H_MARCHE / 2, 0.42], [2.5, H_MARCHE, 0.86], "#A8A092", "pierre", undefined, null, undefined, "marche");
  volet(L, -3.35, 2.55, "#2A8A96"); volet(L, 3.35, 2.55, "#2A8A96"); for (const x of [-3.35, 0, 3.35]) volet(L, x, 5.7, "#2A8A96");
  // l'entrée derrière la porte : carreaux, papier peint clair, patères, lampe, escalier
  bx(L, [0, H_MARCHE - 0.15, -1.9], [4.2, 0.3, 3.4], "#C2724A", "carrelage", undefined, null, undefined, "sol"); bx(L, [0, 2.2, -3.5], [4.4, 4.4, 0.2], "#F6E2B4", "platre", undefined, null, undefined, "mur"); for (const s of [-1, 1]) bx(L, [s * 2.1, 2.2, -1.9], [0.2, 4.4, 3.2], "#F2DAA6", "platre", undefined, null, undefined, "mur"); bx(L, [0, 4.4, -1.9], [4.4, 0.2, 3.4], "#FBF2DC", "platre", undefined, null, undefined, false);
  bx(L, [0.5, 2.5, -3.36], [1.5, 0.1, 0.08], "#7A4E2C", "bois", undefined, null, undefined, false); for (let i = 0; i < 3; i++) { bx(L, [0.05 + 0.45 * i, 1.95, -3.28], [0.36, 1.0 - 0.2 * i, 0.2], ["#D8504A", "#4E7FA8", "#F2C21E"][i], "laine", undefined, null, undefined, false); } sp(L, [-0.9, 3.3, -2.6], [0.4, 0.4, 0.4], "#FFE0A0", "lum", undefined, null, 1.6);
  // la rue : plaque, numéro, lanterne, rosier grimpant, banc de pierre, vélo de maisons voisines, puits
  pq(L, [2.0, 4.12, 0.03], [1.5, 0.47], texRue(), { rug: 0.4 }); pq(L, [1.32, 2.6, 0.03], [0.46, 0.46], texNumero(), { rug: 0.4, alpha: true }); bx(L, [-1.42, 3.0, 0.3], [0.07, 0.07, 0.5], "#2A2624", "metal", undefined, null, undefined, false); bx(L, [-1.42, 2.72, 0.5], [0.28, 0.42, 0.28], "#FFE4A8", "lum", undefined, null, 0.8, false); bx(L, [-1.42, 2.98, 0.5], [0.38, 0.09, 0.38], "#2A2624", "metal", undefined, null, undefined, false);
  for (let i = 0; i < 46; i++) { const u = i / 46, x = -5.4 + 0.7 * Math.sin(i * 1.7) + 0.4 * u, y = 0.4 + 6.4 * u; sp(L, [x, y, 0.14], [0.5, 0.42, 0.26], i % 2 ? "#4E8E3E" : "#5EA04A", "herbe"); if (i % 3 === 0) sp(L, [x + 0.12, y + 0.1, 0.32], [0.24, 0.22, 0.2], i % 2 ? "#F2A0B8" : "#FFFFFF", "tissu"); }
  bx(L, [3.3, 0.5, 0.75], [2.2, 0.14, 0.7], "#B8B0A2", "pierre", undefined, null, undefined, "banquette"); for (const x of [2.5, 4.1]) bx(L, [x, 0.22, 0.75], [0.3, 0.44, 0.6], "#A8A092", "pierre", undefined, null, undefined, "banquette"); pot(L, [1.75, 0, 0.85], 8, ["#F7DC4A", "#F4B83A"], 1.0); pot(L, [-3.1, 0, 0.6], 7, ["#E8504A", "#F2A0A8"], 0.95);
  maison(L, repere([-10.6, 0, -0.6]), { l: 9, h: 6.6, p: 7, c: "#D8E2D2", toit: "#A8503A", volets: "#C2504A", porte: "#7A4A2A" }); maison(L, repere([10.4, 0, -0.9]), { l: 8.6, h: 6.2, p: 7, c: "#F2D8C8", toit: "#B4583A", volets: "#5A7AA0", porte: "#3E5E4A" }); arbre(L, [7.0, 0, 3.6], 5, 0, { c: "#D88A3A", g: 2 });
  for (let i = 0; i < 26; i++) bx(L, [-8 + 16 * alea(i * 3), 0.02, 0.9 + 7 * alea(i * 7)], [0.2, 0.02, 0.15], ["#D8642A", "#E8A03A", "#B8442A"][i % 3], "papier", [0, i, 0], null, undefined, false);
}
/** Le battant de la rue : `u` 0 fermé → 1 ouvert vers l'intérieur. Solide, dans `mobile`. */
export const battant = (L: ListeO, u: number): void => { porte(L, [-PORTE.l / 2 + 0.03, H_MARCHE, -0.18], 0, 1.75 * u, { l: PORTE.l - 0.06, h: PORTE.h - H_MARCHE - 0.02, c: "#C2452F" }); };
