/** « Règle n°26 » (combine) — les lieux : la cuisine de papa, les vignettes, la rue pleine de fils, l'entrée, les deux cuisines. Hiver clair, neige sur les toits. PUR. */
import { arbre, banc, cadre, chaise, commode, fenetre, lampadaire, lit as litM, maison, mur, nuance, radiateur, repere, sol, suspension, table, tasse } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { texHaloChaud } from "../atelier/toile";
import { PI, alea, tr, type M4, type V3 } from "../fleurs/poses";
import { COULS, CUIS, REGLE_P, RUE } from "./histoire";
import { socle } from "./objets";
import { RATIO_REGLE, texCalendrier, texEnseigne, texRegle } from "./toile";

const F = false as const;
const NG = "#EEF4FF";
const PASTEL = ["#F0C49A", "#E8DCC0", "#D88C74", "#A8C4C0", "#F2D48A", "#C8A8B8", "#B8CCA0", "#EAB0A0"], TOITS = ["#7A4A42", "#5A5E70", "#8A4A3A", "#4E5A6E"], VOLETS = ["#2F6E8E", "#8A3A3A", "#3E7A52", "#D8922E", "#5A4A8A"];
/** Copie une liste avec un déplacement. */
export function poseListe(L: ListeO, src: ListeO, D: M4): void {
  for (const k of ["b", "c", "s"] as const) for (const q of src[k]) L[k].push({ ...q, m: q.m.clone().premultiply(D) }); for (const q of src.p) L.p.push({ ...q, m: q.m.clone().premultiply(D) });
}
/** Petite enseigne : planche, bord, texte sur la face avant (+z du repère `M`). */
export function enseigne(L: ListeO, M: M4, mots: string[], l: number, h: number, fond: string, encre: string, tel = false, bois = "#6A4A30"): void { bx(L, [0, 0, -0.04], [l + 0.12, h + 0.12, 0.08], bois, "bois", undefined, M, undefined, F); pq(L, [0, 0, 0.012], [l, h], texEnseigne(mots, fond, encre, h / l, tel), { M, brut: 0.92 }); }

// ------------------------------------------------------------------ La cuisine
export const MUR_C = "#86BDBB", BOIS_C = "#B4763E";
function meubleBas(L: ListeO, x: number, l: number, z: number, c = "#F2E8D2"): void {
  bx(L, [x, 0.56, z], [l, 1.0, 0.86], c, "bois", undefined, null, undefined, "meuble"); bx(L, [x, 1.11, z + 0.02], [l + 0.06, 0.1, 0.94], "#C08A52", "bois", undefined, null, undefined, "plan"); const n = Math.max(1, Math.round(l / 0.8));
  for (let i = 0; i < n; i++) { const X = x - l / 2 + (l * (i + 0.5)) / n; bx(L, [X, 0.56, z + 0.44], [l / n - 0.08, 0.84, 0.04], nuance(c, 1.04), "bois", undefined, null, undefined, F); bx(L, [X, 0.86, z + 0.48], [0.26, 0.05, 0.05], "#C89A3A", "metal", undefined, null, undefined, F); }
}
/** Dehors, derrière la fenêtre de la cuisine : toits blancs, façades, fils de couleur en travers. */
function dehors(L: ListeO, nuit: boolean): void {
  for (let i = 0; i < 5; i++) { const x = -9 + i * 5.6, h = 3.4 + 1.5 * alea(i * 7), z = -13 - 2 * (i % 2); maison(L, repere([x, -0.6, z], 0.06 * (i - 2)), { l: 5, h, p: 4, c: PASTEL[(i * 3 + 1) % 8], toit: TOITS[i % 4], volets: VOLETS[i % 5], etages: 1, lum: () => (nuit ? 0.5 + 0.5 * alea(i * 11) : 0) }); neigeToit(L, repere([x, -0.6, z], 0.06 * (i - 2)), 5, h, 4); }
  bx(L, [0, -0.8, -12], [44, 0.4, 18], NG, "neige", undefined, null, undefined, F);
}
export function neigeToit(L: ListeO, M: M4, l: number, h: number, p: number): void {
  const pente = 0.72, lp = (p / 2 + 0.4) / Math.cos(pente); for (const q of [-1, 1]) bx(L, [0, h + (p / 4) * Math.tan(pente) + 0.25, -p / 2 + (q * (p / 2 + 0.3)) / 2], [l + 0.36, 0.22, lp * 0.95], NG, "neige", [q * pente, 0, 0], M, undefined, F); bx(L, [0, h + (p / 2) * Math.tan(pente) + 0.3, -p / 2], [l + 0.4, 0.26, 0.7], "#FFFFFF", "neige", undefined, M, undefined, F);
}
export function cuisine(nuit: boolean): ListeO {
  const L = liste(), { x: X, z: Z, h, fen, fl, fh } = CUIS;
  sol(L, 0, 2.4, 2 * X + 0.3, 10, "#E8D2AC", "carrelage"); for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) if ((i + j) % 2) bx(L, [-X + 0.38 + i * 0.735, 0.004, Z + 0.55 + j * 0.735], [0.72, 0.012, 0.72], "#C9785A", "carrelage", undefined, null, undefined, F);
  mur(L, [-X, Z], [X, Z], h, { c: MUR_C, corniche: "#F4EAD6", soubassement: { h: 1.2, c: "#F2E8D2", k: "carrelage" }, cadre: "#FFF8EA", ouv: [{ d: fen[0] + X - fl / 2, l: fl, y: fen[1] - fh / 2, h: fh }] });
  mur(L, [-X, 7], [-X, Z], h, { c: nuance(MUR_C, 0.94), corniche: "#F4EAD6", soubassement: { h: 1.2, c: "#F2E8D2", k: "carrelage" } }); mur(L, [X, Z], [X, 7], h, { c: nuance(MUR_C, 0.94), corniche: "#F4EAD6", soubassement: { h: 1.2, c: "#F2E8D2", k: "carrelage" } });
  bx(L, [0, h + 0.1, 2.3], [2 * X + 0.3, 0.2, 9.8], "#F6EEDD", "platre", undefined, null, undefined, F); for (let i = 0; i < 4; i++) bx(L, [0, h - 0.08, -1.2 + i * 2.2], [2 * X, 0.24, 0.26], "#8A5A34", "bois", undefined, null, undefined, F);
  // fenêtre entrouverte : un battant rabattu, l'autre laisse passer le fil
  for (const s of [-1, 1]) { const M = tr(null, [fen[0] + s * (fl / 2 - 0.05), fen[1], Z + 0.12], [0, s * (s > 0 ? 1.15 : 0.12), 0]); for (const y of [-fh / 2 + 0.06, 0.1, fh / 2 - 0.06]) bx(L, [-s * fl * 0.24, y, 0], [fl * 0.47, 0.09, 0.07], "#FFF8EA", "bois", undefined, M, undefined, F); for (const x of [0.03, fl * 0.46]) bx(L, [-s * x, 0, 0], [0.08, fh - 0.06, 0.07], "#FFF8EA", "bois", undefined, M, undefined, F); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [fen[0] + s * (fl / 2 + 0.2 - i * 0.13), fen[1] + 0.05, Z + 0.3 + 0.04 * (i % 2)], [0.15, fh + 0.35, 0.07], i % 2 ? "#F4F0E4" : "#E8574A", "tissu", undefined, null, undefined, F); tube(L, [fen[0] - 1.25, fen[1] + 1.06, Z + 0.3], [fen[0] + 1.25, fen[1] + 1.06, Z + 0.3], 0.06, "#C89A3A", "metal");
  meubleBas(L, 1.72, 3.0, Z + 0.62); bx(L, [1.55, 1.13, Z + 0.62], [0.95, 0.08, 0.6], "#D8E0E4", "metal", undefined, null, undefined, F); tube(L, [1.55, 1.15, Z + 0.28], [1.55, 1.62, Z + 0.28], 0.06, "#C8D0D6", "metal"); tube(L, [1.55, 1.62, Z + 0.28], [1.55, 1.55, Z + 0.56], 0.055, "#C8D0D6", "metal");
  // cuisinière, casserole, hotte
  bx(L, [-0.72, 0.58, Z + 0.62], [1.2, 1.16, 0.88], "#F4F2EA", "lisse", undefined, null, undefined, "cuisiniere"); bx(L, [-0.72, 0.5, Z + 1.07], [0.94, 0.58, 0.03], "#3A3632", "lisse", undefined, null, undefined, F); bx(L, [-0.72, 0.92, Z + 1.1], [0.94, 0.06, 0.06], "#C89A3A", "metal", undefined, null, undefined, F); for (let i = 0; i < 4; i++) cy(L, [-1.08 + i * 0.24, 1.06, Z + 1.08], [0.1, 0.05, 0.1], "#D8322A", "lisse", [PI / 2, 0, 0], null, undefined, F);
  for (const x of [-0.98, -0.46]) cy(L, [x, 1.18, Z + 0.6], [0.4, 0.04, 0.4], "#2A2624", "metal", undefined, null, undefined, F); cy(L, [-0.46, 1.38, Z + 0.6], [0.48, 0.36, 0.48], "#D8443A", "lisse", undefined, null, undefined, F); cy(L, [-0.46, 1.58, Z + 0.6], [0.5, 0.05, 0.5], "#B83028", "lisse", undefined, null, undefined, F); sp(L, [-0.46, 1.63, Z + 0.6], [0.1, 0.09, 0.1], "#2A2624", "lisse");
  bx(L, [-0.72, 3.62, Z + 0.5], [1.3, 0.3, 0.8], "#D8E0E4", "tole", undefined, null, undefined, F); bx(L, [-0.72, 4.2, Z + 0.36], [0.6, 1.0, 0.5], "#C4CDD2", "tole", undefined, null, undefined, F);
  // réfrigérateur couvert de dessins
  bx(L, [-2.32, 1.62, Z + 0.62], [1.34, 3.2, 1.02], "#F2F0E6", "lisse", undefined, null, undefined, "frigo"); bx(L, [-2.32, 2.2, Z + 1.14], [1.3, 0.03, 0.03], "#B8B4A8", "metal", undefined, null, undefined, F); for (const y of [1.8, 2.55]) bx(L, [-1.8, y, Z + 1.18], [0.07, 0.4, 0.08], "#C8D0D6", "metal", undefined, null, undefined, F);
  for (const [x, y, a, c] of [[-2.55, 2.75, 0.08, "#FFE27A"], [-2.1, 2.68, -0.1, "#A8DCF4"], [-2.5, 1.5, -0.06, "#FFC4D4"]] as Array<[number, number, number, string]>) { bx(L, [x, y, Z + 1.145], [0.42, 0.5, 0.01], c, "papier", [0, 0, a], null, undefined, F); sp(L, [x, y + 0.2, Z + 1.17], [0.08, 0.08, 0.05], "#D8322A", "lisse"); bx(L, [x, y - 0.03, Z + 1.153], [0.2, 0.24, 0.01], nuance(c, 0.6), "papier", [0, 0, a + 0.3], null, undefined, F); }
  // étagère : bocaux, tasses ; prise d'air : torchon
  bx(L, [-2.32, 3.65, Z + 0.4], [1.5, 0.08, 0.5], BOIS_C, "bois", undefined, null, undefined, F); for (let i = 0; i < 4; i++) cy(L, [-2.8 + i * 0.33, 3.88, Z + 0.4], [0.24, 0.38, 0.24], ["#E8B84A", "#C86A3A", "#8AB85A", "#D8D0B8"][i], "lisse", undefined, null, undefined, F);
  for (let i = 0; i < 3; i++) tasse(L, [2.45 + i * 0.26, 1.16, Z + 0.55], ["#E8413A", "#2F7FE0", "#F4F0E6"][i]); for (let i = 0; i < 3; i++) cy(L, [0.62 + i * 0.09, 1.36, Z + 0.45], [0.07, 0.5, 0.04], ["#C08A52", "#D8E0E4", "#8A5A34"][i], "bois", [0.06 * i, 0, 0.1 * (i - 1)], null, undefined, F); cy(L, [0.7, 1.26, Z + 0.45], [0.26, 0.24, 0.26], "#5AA0A8", "beton", undefined, null, undefined, F);
  bx(L, [X - 0.24, 2.6, 0.6], [0.4, 0.08, 2.2], BOIS_C, "bois", undefined, null, undefined, F); for (let i = 0; i < 7; i++) bx(L, [X - 0.26, 2.86 + 0.05 * alea(i), -0.3 + i * 0.26], [0.3, 0.42 + 0.1 * alea(i * 3), 0.16], COULS[i % 8], "papier", undefined, null, undefined, F);
  suspension(L, [0.1, 3.78, 1.0], h, "#E8574A", nuit ? 0.25 : 0.9); dehors(L, nuit);
  return L;
}

// ------------------------------------------------------------------ Vignettes : même cadre, trois pièces
function piece(L: ListeO, c: string, k: Fam, sc: string, sk: Fam, sb: string): void { sol(L, 0, 2.4, 6.4, 9, sc, sk); mur(L, [-3.2, -2], [3.2, -2], 5.2, { c, k, corniche: "#F8F2E4", soubassement: { h: 1.3, c: sb, k: k === "carrelage" ? "carrelage" : "bois" } }); mur(L, [-3.2, 6], [-3.2, -2], 5.2, { c: nuance(c, 0.94), k, corniche: "#F8F2E4" }); mur(L, [3.2, -2], [3.2, 6], 5.2, { c: nuance(c, 0.94), k, corniche: "#F8F2E4" }); }
export function douche(): ListeO {
  const L = liste(); piece(L, "#BFE2EA", "carrelage", "#F0EDE2", "carrelage", "#5FB0C4");
  // baignoire à pieds, rideau ouvert, pomme de douche
  const z = -0.6; bx(L, [0, 0.2, z], [2.1, 0.1, 1.15], "#F6F4EC", "lisse", undefined, null, undefined, "baignoire"); for (const s of [-1, 1]) { bx(L, [s * 1.02, 0.56, z], [0.12, 0.78, 1.2], "#FFFFFF", "lisse", undefined, null, undefined, F); bx(L, [0, 0.56, z + s * 0.58], [2.14, 0.78, 0.1], "#FFFFFF", "lisse", undefined, null, undefined, F); for (const t of [-1, 1]) sp(L, [s * 0.86, 0.09, z + t * 0.42], [0.2, 0.2, 0.2], "#D8B04A", "metal"); }
  bx(L, [0, 0.96, z + 0.58], [2.26, 0.08, 0.18], "#FFFFFF", "lisse", undefined, null, undefined, F); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [s * (1.42 + 0.13 * i), 2.3, z + 0.62 + 0.05 * (i % 2)], [0.15, 3.9, 0.08], i % 2 ? "#FFFFFF" : "#F48A7A", "tissu", undefined, null, undefined, F); tube(L, [-2.1, 4.3, z + 0.64], [2.1, 4.3, z + 0.64], 0.06, "#C8D0D6", "metal");
  tube(L, [0.1, 4.5, -1.85], [0.1, 4.5, z - 0.1], 0.08, "#C8D0D6", "metal"); cy(L, [0.1, 4.4, z - 0.1], [0.62, 0.1, 0.62], "#D8E0E4", "metal", undefined, null, undefined, F);
  bx(L, [0.35, 0.03, 1.75], [2.1, 0.06, 1.2], "#F6D86A", "laine", undefined, null, undefined, F); for (const [x, c] of [[0.2, "#FFC21A"], [0.5, "#F08A2A"]] as Array<[number, string]>) bx(L, [x + 0.05, 0.09, 1.7], [0.24, 0.1, 0.56], c, "tissu", [0, 0.1, 0], null, undefined, F); // savates
  cy(L, [2.3, 1.0, -1.6], [0.7, 0.16, 0.5], "#FFFFFF", "lisse", undefined, null, undefined, F); cy(L, [2.3, 0.5, -1.7], [0.24, 1.0, 0.24], "#FFFFFF", "lisse", undefined, null, undefined, F); bx(L, [2.3, 2.7, -1.82], [0.9, 1.2, 0.05], "#D4F0F8", "verre", undefined, null, undefined, F); bx(L, [2.3, 2.7, -1.84], [1.04, 1.34, 0.04], "#D8B04A", "bois", undefined, null, undefined, F);
  sp(L, [0.72, 1.12, z + 0.5], [0.26, 0.22, 0.3], "#FFD21A", "lisse"); sp(L, [0.72, 1.28, z + 0.56], [0.17, 0.17, 0.17], "#FFD21A", "lisse"); bx(L, [0.72, 1.26, z + 0.67], [0.08, 0.04, 0.08], "#F0702A", "lisse", undefined, null, undefined, F);
  return L;
}
export function repas(): ListeO {
  const L = liste(); piece(L, "#F0C878", "platre", "#B87A48", "parquet", "#C08A52");
  bx(L, [0.1, 0.02, 1.75], [3.9, 0.04, 2.5], "#C8584A", "laine", undefined, null, undefined, F); for (let i = 0; i < 5; i++) bx(L, [0.1, 0.043, 0.95 + i * 0.44], [3.9, 0.012, 0.12], i % 2 ? "#FFE27A" : "#F8F0DC", "laine", undefined, null, undefined, F); // tapis rayé
  table(L, repere([0, 0, 0.42]), [2.3, 1.18, 1.0], "#C8864A"); chaise(L, repere([0, 0, -0.7]), 0.46, "#8A5630"); fenetre(L, [-1.9, 3.1, -1.82], 0, 1.3, 1.6, { dehors: "#CFE8FA", lum: 0.95, rideau: "#D8443A" }); commode(L, repere([2.2, 0, -1.4]), [1.3, 1.4, 0.8], "#8A5630"); cadre(L, [0.75, 3.75, -1.83], 0, [0.8, 0.7], texCalendrier("11"), "#8A5630");
  tasse(L, [2.0, 1.4, -1.3], "#2F7FE0"); cy(L, [2.5, 1.68, -1.35], [0.3, 0.56, 0.3], "#5AA0A8", "beton", undefined, null, undefined, F); for (let i = 0; i < 3; i++) sp(L, [2.4 + 0.12 * i, 2.1 + 0.06 * (i % 2), -1.35], [0.2, 0.2, 0.2], ["#F06AA8", "#FF8A2A", "#F4F0E6"][i], "laine");
  return L;
}
export const LIT_P: V3 = [0, 0, 0.1];
export function chambre(): ListeO {
  const L = liste(); piece(L, "#5E78B4", "platre", "#8A5A3A", "parquet", "#8A6A4A");
  litM(L, repere([0, 0, 0.55]), [1.9, 4.0], "#7A4A2A", "#F2ECE0", "#3F8E86", 0.8); commode(L, repere([-2.0, 0, -1.35]), [1.0, 1.1, 0.8], "#7A4A2A", 2); cy(L, [-2.0, 1.25, -1.3], [0.16, 0.3, 0.16], "#D8B04A", "metal", undefined, null, undefined, F); cy(L, [-2.0, 1.62, -1.3], [0.6, 0.46, 0.6], "#FFDFA0", "lum", undefined, null, 0.95, F);
  fenetre(L, [1.9, 3.2, -1.82], 0, 1.4, 1.7, { dehors: "#1C2C66", lum: 0.7, rideau: "#D8A03A" }); sp(L, [2.1, 3.5, -1.86], [0.3, 0.3, 0.05], "#FFF4D0", "lum", undefined, null, 1.2); cadre(L, [-0.3, 3.7, -1.83], 0, [0.8, 0.7], texCalendrier("11"), "#8A5630"); bx(L, [0, 0.03, 3.4], [2.6, 0.06, 1.2], "#C8584A", "laine", undefined, null, undefined, F);
  return L;
}
export function maternite(): ListeO {
  const L = liste(); piece(L, "#F6D8DC", "platre", "#DCE8E4", "carrelage", "#A8D8D0");
  fenetre(L, [1.75, 3.0, -1.82], 0, 1.7, 1.9, { dehors: "#CFE8FA", lum: 0.95, rideau: "#8AC8E0" }); radiateur(L, repere([1.75, 0, -1.68]), 1.6, 0.9);
  // berceau transparent, fiche BILAL, ballons
  const z = -0.75, x = -1.55; for (const s of [-1, 1]) for (const t of [-1, 1]) cy(L, [x + s * 0.5, 0.5, z + t * 0.3], [0.06, 1.0, 0.06], "#C8D0D6", "metal", undefined, null, undefined, F); bx(L, [x, 1.05, z], [1.2, 0.1, 0.76], "#FFFFFF", "lisse", undefined, null, undefined, "berceau"); bx(L, [x, 1.3, z], [1.16, 0.42, 0.7], "#D8F0F8", "verre", undefined, null, undefined, F); bx(L, [x, 1.16, z], [1.0, 0.12, 0.6], "#F4C84A", "laine", undefined, null, undefined, F); enseigne(L, tr(null, [x, 1.0, z + 0.45], [0, 0, 0]), ["BILAL"], 0.8, 0.32, "#FFFFFF", "#D8322A", false, "#8AC8E0");
  for (const [i, bx0, by, c] of [[0, -2.5, 3.5, "#E8413A"], [1, -2.05, 3.85, "#FFC21A"], [2, -2.75, 4.05, "#58B0E0"]] as Array<[number, number, number, string]>) { sp(L, [bx0, by, -1.3], [0.56, 0.68, 0.56], c, "lisse"); tube(L, [bx0, by - 0.34, -1.3], [-2.2 + 0.05 * i, 1.4, z], 0.014, "#FFFFFF"); }
  return L;
}

// ------------------------------------------------------------------ La rue
export type Mais = { x: number; z: number; l: number; h: number; c: string; toit: string; v: string; g: number };
export const MAISONS: Mais[] = [-1, 1].flatMap((s, j) => Array.from({ length: 8 }, (_, i) => ({ x: s * RUE.x, z: 9.5 - i * 7.6 - (j ? 2.2 : 0), l: 7.2, h: 5.9 + 1.7 * alea(i * 5 + j * 31), c: PASTEL[(i * 3 + j * 4) % 8], toit: TOITS[(i + j) % 4], v: VOLETS[(i * 2 + j) % 5], g: i + j * 17 })));
/** Maison de papa et boulangerie, côte à côte à droite de la rue. */
export const CHEZ_PAPA: V3 = [RUE.x, 0, MAISONS[9].z], BOUL_Z = MAISONS[10].z;
export function rue(nuit = false, chez = true): ListeO {
  const L = liste();
  sol(L, 0, -20, 11.4, 76, "#B8AFA6", "pave"); for (const s of [-1, 1]) { for (let i = 0; i < 14; i++) { const z = 15.2 - i * 5.44; bx(L, [s * 4.65, -0.012, z], [1.9, 0.06, 5.43], i % 2 ? "#D6D0C8" : "#D1CBC2", "pierre", undefined, null, undefined, F); bx(L, [s * 3.68, -0.006, z], [0.14, 0.07, 5.43], "#8E8880", "pierre", undefined, null, undefined, F); } for (let i = 0; i < 26; i++) sp(L, [s * (5.15 + 0.3 * alea(i * 3 + s)), 0, 14 - i * 2.8], [1.1 + 0.9 * alea(i), 0.34 + 0.4 * alea(i * 7), 2.6], i % 3 ? NG : "#FFFFFF", "neige"); }
  for (const q of MAISONS) { if (q.x > 0 && q.z === BOUL_Z) continue; const M = repere([q.x, 0, q.z], q.x < 0 ? PI / 2 : -PI / 2); maison(L, M, { l: q.l, h: q.h, p: 6, c: q.c, toit: q.toit, volets: q.v, porte: q.x > 0 && q.z === CHEZ_PAPA[2] ? "#2F8E8A" : nuance(q.v, 0.8), lum: (i) => (nuit ? alea(q.g * 7 + i) : 0) }); neigeToit(L, M, q.l, q.h, 6); for (let i = 0; i < 9; i++) cy(L, [-q.l / 2 + 0.5 + i * 0.78, q.h - 0.16 - 0.12 * alea(i + q.g), 0.36], [0.06, 0.24 + 0.24 * alea(i * 3 + q.g), 0.06], "#EAF6FF", "verre", undefined, M, undefined, F); }
  if (chez) boulangerie(L);
  for (const [x, z] of [[-3.75, 5], [3.75, -1.5], [-3.75, -9.4], [3.75, -17], [-3.75, -25], [3.75, -33]]) { lampadaire(L, [x, 0, z], x < 0 ? PI / 2 : -PI / 2, nuit ? 1 : 0.5, 5.4); sp(L, [x, 5.55, z], [0.5, 0.22, 0.5], NG, "neige"); if (nuit) L.p.push({ m: tr(null, [x * 0.76, 0.05, z], [-PI / 2, 0, 0], [7, 7, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: 0.5, brut: 1 }); }
  for (const [x, z, g] of [[4.3, 5.4, 1], [-4.3, -16.6, 2], [4.3, -25, 3], [-4.3, -33, 4]]) { arbre(L, [x, 0, z], 5.4, 0, { nu: true, g, tronc: "#6A5040" }); for (let i = 0; i < 6; i++) sp(L, [x + 0.7 * Math.sin(i * 2.1 + g), 2.7 + 0.42 * i, z + 0.7 * Math.cos(i * 2.1 + g)], [0.7, 0.3, 0.7], "#FFFFFF", "neige"); }
  banc(L, repere([-4.75, 0, -5.6], PI / 2), 2.2, "#A86A3E"); bx(L, [-4.8, 0.52, -5.2], [0.7, 0.14, 0.9], NG, "neige", undefined, null, undefined, F);
  // le bout de la rue : clocher, colline, sapins
  bx(L, [1.2, 6, -60], [4.6, 12, 4.6], "#E8D8BC", "pierre", undefined, null, undefined, F); cy(L, [1.2, 9.8, -57.6], [2.4, 0.2, 2.4], "#FFFBEC", "lisse", [PI / 2, 0, 0], null, undefined, F); bx(L, [1.2, 10.1, -57.45], [0.14, 0.8, 0.05], "#2A2624", "mat", undefined, null, undefined, F); bx(L, [1.45, 9.8, -57.45], [0.6, 0.14, 0.05], "#2A2624", "mat", undefined, null, undefined, F); for (let i = 0; i < 6; i++) bx(L, [1.2, 12.4 + i * 1.0, -60], [5.2 - i * 0.85, 1.05, 5.2 - i * 0.85], i % 2 ? "#5A5E70" : "#4E5468", "beton", undefined, null, undefined, F); sp(L, [1.2, 18.2, -60], [0.7, 0.7, 0.7], "#FFC21A", "metal");
  for (const [x, r] of [[-26, 34], [22, 40], [-4, 30]]) sp(L, [x, -4, -88 - r * 0.2], [r * 1.9, r * 0.9, r], "#DDE8F8", "neige"); for (let i = 0; i < 16; i++) { const x = -34 + i * 4.6, z = -72 - 6 * alea(i), h = 5 + 3 * alea(i * 3); for (let k = 0; k < 3; k++) cy(L, [x, 3 + h * (0.24 + 0.26 * k), z], [3.4 - k * 0.95, h * 0.26, 3.4 - k * 0.95], k % 2 ? "#EAF2FC" : "#3E6E5A", "herbe", undefined, null, undefined, F); }
  bx(L, [0, -0.6, -70], [120, 1, 60], NG, "neige", undefined, null, undefined, F);
  return L;
}
/** Boulangerie : vitrine, pains, store rayé ; enseigne « PAIN SANS FIL ». */
function boulangerie(L: ListeO): void {
  const M = repere([RUE.x, 0, BOUL_Z], -PI / 2), h = 6.6; bx(L, [0, h / 2, -3], [7.2, h, 6], "#F6E4C4", "platre", undefined, M, undefined, "maison"); neigeToit(L, M, 7.2, h, 6);
  bx(L, [0, 1.95, 0.04], [6.6, 3.7, 0.14], "#A8452E", "bois", undefined, M, undefined, F); bx(L, [-0.9, 2.0, 0.13], [3.6, 2.3, 0.05], "#FFE6B0", "lum", undefined, M, 0.72, F); for (const y of [1.0, 1.75]) bx(L, [-0.9, y, 0.3], [3.5, 0.06, 0.4], "#C08A52", "bois", undefined, M, undefined, F);
  for (let i = 0; i < 9; i++) sp(L, [-2.4 + i * 0.38, i % 2 ? 1.17 : 1.92, 0.32], [0.36, 0.24, 0.26], ["#D8923E", "#C8762A", "#E8AE5A"][i % 3], "tissu", undefined, M); for (let i = 0; i < 5; i++) bx(L, [-2.3 + i * 0.2, 2.35, 0.3], [0.12, 0.95, 0.12], "#D8923E", "tissu", [0, 0, 0.12], M, undefined, F);
  bx(L, [2.1, 1.65, 0.16], [1.5, 3.2, 0.1], "#7A2E1E", "bois", undefined, M, undefined, F); bx(L, [2.1, 2.1, 0.23], [1.0, 1.6, 0.03], "#FFE6B0", "lum", undefined, M, 0.62, F); sp(L, [2.6, 1.5, 0.28], [0.14, 0.14, 0.14], "#D8B04A", "metal", undefined, M);
  for (let i = 0; i < 12; i++) bx(L, [-3.2 + i * 0.58, 3.72, 0.72], [0.58, 0.07, 1.5], i % 2 ? "#FFF6E4" : "#E8413A", "tissu", [0.42, 0, 0], M, undefined, F); bx(L, [0, 4.08, 0.5], [7.0, 0.14, 0.9], NG, "neige", [0.3, 0, 0], M, undefined, F);
  enseigne(L, tr(M, [0, 4.72, 0.12]), ["PAIN SANS FIL"], 4.6, 0.82, "#FFF2CC", "#A8322A"); bx(L, [0, 5.24, 0.16], [4.9, 0.16, 0.3], NG, "neige", undefined, M, undefined, F);
}
/** Le panneau de la règle, sur deux poteaux au bord du trottoir. */
export function panneauRegle(L: ListeO, P: V3 = REGLE_P, ry = -0.1, a = 0): void {
  const M = tr(null, P, [0, ry, a]), l = 2.35, h = l * RATIO_REGLE, y = 3.55;
  for (const s of [-1, 1]) bx(L, [s * 0.88, (y + 1) / 2, -0.12], [0.18, y + 1, 0.16], "#6A4A30", "bois", undefined, M, undefined, "poteau");
  bx(L, [0, y, 0], [l + 0.18, h + 0.18, 0.14], "#6A4A30", "bois", undefined, M, undefined, "panneau"); pq(L, [0, y, 0.08], [l, h], texRegle(), { M, brut: 0.96 }); bx(L, [0, y + h / 2 + 0.2, 0], [l + 0.4, 0.26, 0.5], NG, "neige", [0, 0, 0.02], M, undefined, F); for (const s of [-1, 1]) { sp(L, [s * 0.88, 0.02, 0], [0.9, 0.4, 0.8], NG, "neige", undefined, M); cy(L, [s * (l / 2 - 0.12), y + h / 2 - 0.12, 0.1], [0.09, 0.04, 0.09], "#C8D0D6", "metal", [PI / 2, 0, 0], M, undefined, F); }
}

// ------------------------------------------------------------------ L'entrée (la porte s'ouvre sur la rue)
export const PORTE_E: V3 = [-0.86, 0, -1.5];
export function entree(): ListeO {
  const L = liste(); sol(L, 0, 2.2, 6.2, 7.4, "#B47444", "parquet"); mur(L, [-3.1, -1.5], [3.1, -1.5], 5, { c: "#E8B868", corniche: "#F8F0DC", soubassement: { h: 1.3, c: "#8A5A34", k: "bois" }, cadre: "#FFF8EA", ouv: [{ d: 3.1 - 0.95, l: 1.9, h: 3.5 }] }); mur(L, [-3.1, 6], [-3.1, -1.5], 5, { c: "#DCAA5A", corniche: "#F8F0DC", soubassement: { h: 1.3, c: "#8A5A34", k: "bois" } }); mur(L, [3.1, -1.5], [3.1, 6], 5, { c: "#DCAA5A", corniche: "#F8F0DC", soubassement: { h: 1.3, c: "#8A5A34", k: "bois" } });
  bx(L, [0, 0.03, 0.5], [1.9, 0.05, 1.3], "#C8443A", "laine", undefined, null, undefined, F); for (const x of [-0.8, 0.8]) bx(L, [x, 0.058, 0.5], [0.1, 0.02, 1.3], "#FFE27A", "laine", undefined, null, undefined, F);
  bx(L, [-0.1, 0.02, 3.2], [2.7, 0.04, 2.7], "#3F8E86", "laine", undefined, null, undefined, F); for (let i = 0; i < 6; i++) bx(L, [-0.1, 0.043, 2.05 + i * 0.46], [2.7, 0.012, 0.13], i % 2 ? "#F8F0DC" : "#FFC24A", "laine", undefined, null, undefined, F); // grand tapis du premier plan
  // patères, manteaux, miroir, meuble
  bx(L, [2.05, 3.0, -1.3], [1.5, 0.2, 0.08], "#6A4228", "bois", undefined, null, undefined, F); for (const [x, c, h] of [[1.6, "#D8342C", 1.2], [2.05, "#2F6F9E", 1.7], [2.5, "#4A8A5A", 1.4]] as Array<[number, string, number]>) { sp(L, [x, 3.0, -1.2], [0.1, 0.1, 0.16], "#D8B04A", "metal"); bx(L, [x, 2.9 - h / 2, -1.14], [0.42, h, 0.22], c, "tissu", undefined, null, undefined, F); }
  bx(L, [-2.1, 2.9, -1.33], [0.9, 1.2, 0.05], "#6A4228", "bois", undefined, null, undefined, F); bx(L, [-2.1, 2.9, -1.29], [0.76, 1.06, 0.03], "#D4ECF4", "lisse", undefined, null, undefined, F); commode(L, repere([-2.15, 0, -1.0]), [1.2, 1.3, 0.7], "#7A4A2A", 2); cy(L, [-2.4, 1.5, -1.0], [0.26, 0.4, 0.26], "#2F7FE0", "lisse", undefined, null, undefined, F); for (let i = 0; i < 4; i++) sp(L, [-2.4 + 0.12 * Math.cos(i * 1.6), 1.86 + 0.05 * (i % 2), -1.0 + 0.1 * Math.sin(i * 1.6)], [0.2, 0.2, 0.2], ["#F06AA8", "#FFC21A", "#F4F0E6", "#E8413A"][i], "laine");
  for (const [x, c] of [[1.55, "#3A2A2A"], [1.95, "#E8413A"]] as Array<[number, string]>) for (const s of [-1, 1]) bx(L, [x + s * 0.09, 0.1, -1.0], [0.15, 0.18, 0.4], c, "cuir", undefined, null, undefined, F);
  // dehors : le trottoir d'en face, la neige, les façades
  bx(L, [0, -0.15, -9], [34, 0.3, 14.7], "#C4BCB4", "pave", undefined, null, undefined, "sol"); for (let i = 0; i < 9; i++) sp(L, [-10 + i * 2.6, 0, -11.2 + alea(i)], [3, 0.7 + 0.4 * alea(i * 3), 1.6], NG, "neige"); for (const s of [-1, 1]) sp(L, [s * 2.5, 0, -2.7], [2.6, 0.7, 1.2], NG, "neige");
  for (let i = 0; i < 5; i++) { const M = repere([-15 + i * 7.5, 0, -12.6], 0), h = 5.6 + 1.6 * alea(i * 9 + 2); maison(L, M, { l: 7.2, h, p: 6, c: PASTEL[(i * 3 + 2) % 8], toit: TOITS[i % 4], volets: VOLETS[(i + 1) % 5], lum: () => 0 }); neigeToit(L, M, 7.2, h, 6); }
  bx(L, [0, 5.09, 0.9], [6.5, 0.2, 5.3], "#F6EEDD", "platre", undefined, null, undefined, F);
  return L;
}

// ------------------------------------------------------------------ Les deux cuisines, dos à dos (coupe de maison)
export const LARG = 2.75;
export function demiCuisine(L: ListeO, s: 1 | -1): void {
  const x = (v: number) => s * v, Z = -1.7, h = 4.6; bx(L, [x(LARG / 2 + 0.12), -0.12, 0.6], [LARG, 0.24, 4.6], "#C98A5E", "parquet", undefined, null, undefined, "sol"); bx(L, [x(LARG / 2 + 0.12), h / 2, Z], [LARG, h, 0.2], MUR_C, "platre", undefined, null, undefined, "mur"); bx(L, [x(LARG + 0.2), h / 2, 0.2], [0.2, h, 3.9], nuance(MUR_C, 0.9), "platre", undefined, null, undefined, "mur"); bx(L, [x(LARG / 2 + 0.12), 0.6, Z + 0.12], [LARG, 1.2, 0.06], "#F2E8D2", "carrelage", undefined, null, undefined, F); bx(L, [x(LARG / 2 + 0.12), h + 0.1, 0.2], [LARG + 0.2, 0.2, 3.9], "#F6EEDD", "platre", undefined, null, undefined, F);
  // petit meuble et son socle jaune, vide depuis onze ans ; tabouret ; casserole
  bx(L, [x(2.2), 0.55, -0.95], [0.95, 1.1, 0.8], "#F2E8D2", "bois", undefined, null, undefined, "meuble"); bx(L, [x(2.2), 1.13, -0.93], [1.02, 0.09, 0.88], "#C08A52", "bois", undefined, null, undefined, F); socle(L, tr(null, [x(2.12), 1.18, -0.86], [0, -s * 0.3, 0]));
}
export const FEN_D: V3 = [1.62, 2.75, -1.58];
export function deux(): ListeO {
  const L = liste(); demiCuisine(L, -1); demiCuisine(L, 1); bx(L, [0, 2.4, 0.2], [0.26, 5.0, 3.9], "#F0E4CC", "platre", undefined, null, undefined, "mur"); for (let i = 0; i < 16; i++) bx(L, [0, 0.12 + i * 0.3, 2.16], [0.27, 0.27, 0.04], i % 2 ? "#B8604A" : "#A85240", "brique", undefined, null, undefined, F);
  for (const s of [-1, 1]) { bx(L, [s * (LARG + 0.2), 2.4, 2.16], [0.24, 5, 0.04], "#A85240", "brique", undefined, null, undefined, F); bx(L, [s * 1.62, 5.35, 0.2], [3.5, 0.2, 4.4], "#7A4A42", "beton", [0, 0, -s * 0.34], null, undefined, F); bx(L, [s * 1.6, 5.56, 0.2], [3.4, 0.24, 4.5], NG, "neige", [0, 0, -s * 0.34], null, undefined, F); } bx(L, [0, 6.2, 0.2], [0.9, 0.3, 4.6], "#FFFFFF", "neige", undefined, null, undefined, F);
  bx(L, [0, -0.5, 0.6], [7.2, 0.56, 4.8], "#8E8880", "pierre", undefined, null, undefined, F); bx(L, [0, -0.9, 0], [60, 0.4, 40], NG, "neige", undefined, null, undefined, F); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const xx = s * (5 + i * 3.4), h = 4 + 2 * alea(i + s); for (let k = 0; k < 3; k++) cy(L, [xx, h * (0.2 + 0.26 * k) - 0.7, -7 - 2 * (i % 2)], [2.8 - k * 0.8, h * 0.27, 2.8 - k * 0.8], k % 2 ? "#DCE8F8" : "#345E52", "herbe", undefined, null, undefined, F); }
  return L;
}

// ------------------------------------------------------------------ La nuit coupée en deux par le mur : Bilal tout près, l'oncle très loin
export const LOIN: V3 = [2.55, 0, -8.6];
export function loin(): ListeO {
  const L = liste(), c = liste(); sol(L, -2.2, 1.4, 5.2, 8.6, "#D8C09A", "carrelage"); for (let i = 0; i < 7; i++) for (let j = 0; j < 11; j++) if ((i + j) % 2) bx(L, [-4.2 + i * 0.735, 0.004, -2.0 + j * 0.735], [0.72, 0.012, 0.72], "#B4684E", "carrelage", undefined, null, undefined, F);
  mur(L, [-4.8, -2.6], [0.2, -2.6], 5.4, { c: MUR_C, corniche: "#F4EAD6", soubassement: { h: 1.2, c: "#F2E8D2", k: "carrelage" } }); bx(L, [0.34, 2.7, 0.2], [0.28, 5.4, 5.8], MUR_C, "platre", undefined, null, undefined, "mur"); for (let i = 0; i < 18; i++) bx(L, [0.34, 0.15 + i * 0.3, 3.12], [0.29, 0.27, 0.05], i % 2 ? "#B8604A" : "#A85240", "brique", undefined, null, undefined, F);
  bx(L, [-1.7, 1.62, -2.0], [1.24, 3.2, 0.9], "#F2F0E6", "lisse", undefined, null, undefined, "frigo"); for (const [x, y, k] of [[-1.9, 2.6, "#FFE27A"], [-1.5, 2.5, "#A8DCF4"]] as Array<[number, number, string]>) bx(L, [x, y, -1.54], [0.36, 0.44, 0.01], k, "papier", [0, 0, 0.1], null, undefined, F); cadre(L, [-0.45, 3.3, -2.42], 0, [0.6, 0.7], texCalendrier("11"), "#8A5630"); bx(L, [-0.42, 0.56, -2.1], [1.2, 1.1, 0.8], "#F2E8D2", "bois", undefined, null, undefined, "meuble"); bx(L, [-0.42, 1.14, -2.08], [1.26, 0.08, 0.88], "#C08A52", "bois", undefined, null, undefined, F);
  // dehors, la nuit : neige, sapins, maisons allumées ; tout au fond, une cuisine identique, ouverte
  bx(L, [18, -0.9, -14], [35.2, 0.4, 44], "#B8C8F0", "neige", undefined, null, undefined, F); const D = tr(null, LOIN), G = (p: V3, s: V3, k: string, m: Fam = "platre", r?: V3) => bx(c, p, s, k, m, r, null, undefined, F);
  bx(c, [0, -0.12, 0.2], [3.7, 0.24, 3.2], "#C98A5E", "parquet", undefined, null, undefined, "sol"); G([0, 2.3, -1.3], [3.7, 4.6, 0.2], MUR_C); G([1.85, 2.3, 0.1], [0.2, 4.6, 3], nuance(MUR_C, 0.9)); G([-1.85, 2.3, 0.1], [0.2, 4.6, 3], nuance(MUR_C, 0.9)); G([0, 0.6, -1.18], [3.6, 1.2, 0.05], "#F2E8D2", "carrelage"); G([1.12, 1.62, -0.8], [1.0, 3.2, 0.8], "#F2F0E6", "lisse"); G([-1.1, 0.56, -0.8], [1.2, 1.1, 0.8], "#F2E8D2", "bois"); G([-1.1, 1.14, -0.8], [1.26, 0.08, 0.86], "#C08A52", "bois"); cadre(c, [-0.35, 3.4, -1.18], 0, [0.6, 0.7], texCalendrier("11"), "#8A5630");
  for (const s of [-1, 1]) { G([s * 1.05, 5.25, 0.1], [2.5, 0.22, 3.5], "#5A5E70", "beton", [0, 0, -s * 0.5]); G([s * 1.05, 5.46, 0.1], [2.5, 0.26, 3.6], NG, "neige", [0, 0, -s * 0.5]); } G([0, 4.9, -1.2], [2.6, 1.2, 0.2], "#D88C74"); for (let i = 0; i < 4; i++) G([0, 4.75 + i * 0.3, 1.5], [3.4 - i * 0.95, 0.3, 0.12], "#D88C74"); suspension(c, [0, 3.8, 0.4], 4.6, "#E8574A", 1); G([0, -0.45, 0.2], [4.2, 0.5, 3.6], "#8E8880", "pierre"); poseListe(L, c, D);
  for (let i = 0; i < 7; i++) { const x = [6.4, 8.5, 11, 14, 1.8, 6.2, 17][i], z = [-15, -10, -18, -13, -21, -24, -22][i], h = 5 + 2.4 * alea(i * 3); for (let k = 0; k < 3; k++) cy(L, [x, h * (0.22 + 0.26 * k) - 0.7, z], [3 - k * 0.85, h * 0.27, 3 - k * 0.85], k % 2 ? "#C4D4F4" : "#2A4C56", "herbe", undefined, null, undefined, F); }
  for (const [x, z, g] of [[-1.5, -26, 1], [5.6, -30, 2], [11, -28, 3], [16, -32, 5]]) { const M = repere([x, -0.7, z]), h = 4 + alea(g); maison(L, M, { l: 5.4, h, p: 4, c: PASTEL[g], toit: TOITS[g % 4], volets: VOLETS[g % 5], etages: 1, lum: (i) => 0.4 + 0.6 * alea(i + g) }); neigeToit(L, M, 5.4, h, 4); }
  return L;
}
