/** Lieu « colline » : les décors fixes : le cimetière à chaque saison, les trois tombes des refus, le fournil, la cuisine de la voisine. PUR. */
import { etagere, fenetre, repere, sol, table } from "../../../atelier/decors";
import { bx, cy, fondre, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type M4, type V3 } from "../../../fleurs/poses";
import { TOMBE, brouette, cercueil, chevalet, cimetiere, fleur, pelleObjet, treteaux, TRETEAUX, CHEVALET, Y_CERCUEIL, type Rect, type Tombe } from "../../commun";
import type { Ou } from "./coupe";
import { beret, brioche, canne, corbeille, sabot, seau, toquePierre } from "./objets";
import { RATIO_NOM, texEtiquette, texNom } from "./toile";

/** Les trois morts du récit : le boulanger (au sud-est, devant la chapelle), madame Rose (à l'est, contre le mur) ; Lucien prend la tombe `a`, face à l'arche. */
export const BOUL: Tombe = { id: "boulanger", x: 13.6, z: 13.6, ry: 0, forme: "stele", v: 910 }, ROSE: Tombe = { id: "madame-rose", x: 27.0, z: -6.4, ry: 0, forme: "stele", v: 913 }, LUCIEN: Tombe = TOMBE("a");
/** Clairières autour d'elles. */
export const SANS: Rect[] = [[9, 19.5, 9, 21.4], [21, 34, -12, 1.4]];
/** Le banc de l'attente : la brouette d'Armand (réduite pour qu'on s'y assoie) et le seau du petit, à côté de la fosse `b`. */
export const E_BR = 0.74, BROUETTE: V3 = [-12.1, 0, -3.5], RY_BR = -0.62, SEAU: V3 = [-10.5, 0, -2.7];
/** Le fournil et la cuisine : leur propre décor, autour de l'origine. */
export const COFFRE: V3 = [-0.4, 0, 0.7], FOUR: V3 = [0, 0, 0.1], H_FOUR = 0.78;

const plaque = (L: ListeO, t: Tombe, nom: string, signe: Parameters<typeof texNom>[1]): void => { pq(L, [t.x, 1.32, t.z + 0.158], [0.98, 0.98 / RATIO_NOM], texNom(nom, signe), { rug: 0.8 }); };
const memo = new Map<Ou, ListeO>();
export function fixe(ou: string): ListeO { const o = ou as Ou; let L = memo.get(o); if (!L) memo.set(o, (L = construire(o))); return L; }
function construire(o: Ou): ListeO {
  const L = liste();
  if (o === "fournil") { fournil(L); return L; }
  if (o === "cuisine") { cuisine(L); return L; }
  if (o === "orage") { fondre(L, cimetiere({ saison: "automne", fosses: ["maman"] })); treteaux(L, TRETEAUX); cercueil(L, tr(null, [TRETEAUX[0], Y_CERCUEIL, TRETEAUX[2]])); chevalet(L, CHEVALET, -0.2); return L; }
  if (o === "or") { fondre(L, cimetiere({ saison: "automne", fosses: ["b"], maman: false })); brouette(L, repere(BROUETTE, RY_BR + PI, E_BR)); bx(L, [0, 1.02, -0.3], [1.74, 0.08, 0.66], "#A8743E", "bois", undefined, repere(BROUETTE, RY_BR + PI, E_BR), undefined, "planche"); seau(L, repere(SEAU)); pelleObjet(L, tr(null, [-8.6, 1.95, -5.2], [0.12, 0, 0.16])); return L; }
  if (o === "refus") {
    fondre(L, cimetiere({ saison: "automne", maman: false, sans: SANS, plus: [BOUL, ROSE] })); plaque(L, BOUL, "LE BOULANGER", "pain"); plaque(L, ROSE, "MADAME ROSE", "rose"); plaque(L, LUCIEN, "LUCIEN", "main");
    toquePierre(L, repere([BOUL.x, 0, BOUL.z]), 2.16); corbeille(L, repere([BOUL.x + 0.1, 0.35, BOUL.z + 0.85])); for (let i = 0; i < 7; i++) fleur(L, tr(null, [BOUL.x - 0.44 + 0.15 * i, 0.32, BOUL.z + 1.7 + 0.12 * (i % 3)], [0.2, i, 0.16 * (i % 3) - 0.16]), ["#F08A24", "#F2B03A", "#E86A1E"][i % 3], 1.1);
    for (const s of [-1, 1]) rosier(L, [ROSE.x + s * 1.3 - (s > 0 ? -1.0 : 0), 0, ROSE.z + 0.5], s); 
    canne(L, tr(null, [LUCIEN.x - 0.5, 0.2, LUCIEN.z + 0.5], [-0.12, 0.6, -0.06])); beret(L, repere([LUCIEN.x, 2.17, LUCIEN.z])); return L;
  }
  fondre(L, cimetiere({ saison: o, maman: false }));
  if (o === "hiver") { const M = repere([-20.6, 0, 19.4], 0.5); for (const [y, s] of [[0.42, 1.0], [1.12, 0.72], [1.62, 0.5]]) sp(L, [0, y, 0], [s, s * 0.92, s], "#F8FAFC", "neige", undefined, M); cy(L, [0, 1.92, 0], [0.62, 0.05, 0.62], "#2A2630", "laine", undefined, M, undefined, false); cy(L, [0, 2.04, 0], [0.4, 0.26, 0.4], "#2A2630", "laine", undefined, M, undefined, false); bx(L, [0, 1.6, 0.3], [0.07, 0.07, 0.26], "#F08A2E", "lisse", undefined, M, undefined, false); for (const s of [-1, 1]) sp(L, [s * 0.1, 1.7, 0.21], [0.06, 0.07, 0.05], "#1E1A20", "lisse", undefined, M); }
  return L;
}
/** Un rosier rouge en buisson. */
function rosier(L: ListeO, p: V3, g: number): void { for (let i = 0; i < 9; i++) { const a = i * 2.4 + g, r = 0.34 * Math.sqrt(i / 9); sp(L, [p[0] + r * Math.cos(a), 0.4 + 0.12 * (i % 4), p[2] + r * Math.sin(a)], [0.5, 0.46, 0.5], i % 2 ? "#3E7A36" : "#4A8A40", "herbe"); } for (let i = 0; i < 14; i++) { const a = i * 2.4 + g, r = 0.5 * Math.sqrt((i + 1) / 14); sp(L, [p[0] + r * Math.cos(a), 0.52 + 0.34 * alea(i + g * 3) + 0.2 * (1 - r), p[2] + r * Math.sin(a)], [0.19, 0.17, 0.19], i % 3 ? "#D8281E" : "#EE5A4A", "tissu"); } }

/** Une pièce ouverte vers la caméra (+z) : murs, sol, plafond à poutres. */
function piece(L: ListeO, l: number, p: number, h: number, o: { mur: string; bas: string; sol: string; sol2: string; poutre: string }): void {
  sol(L, 0, 1.2, l + 1, p + 7, o.sol, "carrelage"); for (let i = 0; i < 14; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) bx(L, [-l / 2 + (i + 0.5) * l / 14, 0.004, -p / 2 + (j + 0.5) * 0.92], [l / 14 - 0.03, 0.012, 0.89], o.sol2, "carrelage", undefined, null, undefined, false);
  bx(L, [0, h / 2, -p / 2 - 0.15], [l + 0.6, h, 0.3], o.mur, "platre", undefined, null, undefined, "mur"); for (const s of [-1, 1]) bx(L, [s * (l / 2 + 0.15), h / 2, 1.4], [0.3, h, p + 3], o.mur, "platre", undefined, null, undefined, "mur");
  bx(L, [0, 0.6, -p / 2 + 0.02], [l, 1.2, 0.05], o.bas, "bois", undefined, null, undefined, false); for (let i = 0; i < 22; i++) bx(L, [-l / 2 + (i + 0.5) * l / 22, 0.6, -p / 2 + 0.05], [0.04, 1.18, 0.02], "#5A3A22", "bois", undefined, null, undefined, false); bx(L, [0, 1.24, -p / 2 + 0.06], [l, 0.1, 0.12], o.poutre, "bois", undefined, null, undefined, false);
  bx(L, [0, h + 0.1, 1.4], [l + 0.6, 0.2, p + 3], "#E8D8B8", "platre", undefined, null, undefined, false); for (let i = 0; i < 6; i++) bx(L, [-l / 2 + 1 + i * (l - 2) / 5, h - 0.14, 1.4], [0.34, 0.34, p + 3], o.poutre, "bois", undefined, null, undefined, false);
}
const pain = (L: ListeO, M: M4, i: number): void => { if (i % 3 === 0) { sp(L, [0, 0.16, 0], [0.62, 0.34, 0.44], "#C87A30", "papier", undefined, M); for (const x of [-0.14, 0, 0.14]) bx(L, [x, 0.32, 0], [0.05, 0.03, 0.3], "#F0CC90", "papier", [0, 0.5, 0], M, undefined, false); } else if (i % 3 === 1) for (const x of [-0.16, 0, 0.16]) cy(L, [x, 0.12, 0], [0.16, 0.5, 0.16], "#DE9A48", "papier", [PI / 2, 0, 0], M, undefined, false); else brioche(L, M); };
/** Le fournil : four de briques qui rougeoie, étagères de pains, sacs de farine, coffre ouvert au milieu, sabots fleuris près de la porte. */
function fournil(L: ListeO): void {
  piece(L, 11.4, 7, 4.9, { mur: "#F2C888", bas: "#A8683A", sol: "#C88A5A", sol2: "#B87848", poutre: "#6A4226" });
  bx(L, [-4.0, 1.2, -2.5], [2.9, 2.4, 1.9], "#B05A38", "brique", undefined, null, undefined, "four"); bx(L, [-4.0, 3.6, -2.7], [2.0, 2.6, 1.4], "#A85434", "brique", undefined, null, undefined, "four"); bx(L, [-4.0, 1.15, -1.54], [1.5, 0.9, 0.06], "#1E100A", "mat", undefined, null, undefined, false); bx(L, [-4.0, 0.98, -1.5], [1.3, 0.52, 0.05], "#FF8A2A", "lum", undefined, null, 1.7, false); bx(L, [-4.0, 0.84, -1.47], [1.0, 0.24, 0.05], "#FFD060", "lum", undefined, null, 2.2, false); for (let i = 0; i < 7; i++) { const a = PI * i / 6; bx(L, [-4.0 - 0.86 * Math.cos(a), 1.5 + 0.34 * Math.sin(a), -1.5], [0.3, 0.26, 0.14], "#8A4028", "brique", [0, 0, a], null, undefined, false); }
  for (const y of [1.95, 2.85]) { bx(L, [0.3, y, -3.1], [4.6, 0.1, 0.7], "#8A5A34", "bois", undefined, null, undefined, "etagere"); for (let i = 0; i < 6; i++) pain(L, repere([-1.6 + i * 0.76, y + 0.05, -3.05]), i + (y > 2 ? 1 : 0)); }
  fenetre(L, [3.9, 2.5, -3.36], 0, 1.7, 1.7, { c: "#8A5A34", dehors: "#FFC27A", rideau: "#F6E2BC" });
  // le coffre ouvert, son bazar
  const K = repere(COFFRE); for (const [p, s] of [[[0, 0.5, 0.42], [2.3, 0.9, 0.1]], [[0, 0.5, -0.42], [2.3, 0.9, 0.1]], [[-1.1, 0.5, 0], [0.1, 0.9, 0.84]], [[1.1, 0.5, 0], [0.1, 0.9, 0.84]], [[0, 0.1, 0], [2.3, 0.12, 0.9]]] as Array<[V3, V3]>) bx(L, p, s, "#9A5E34", "bois", undefined, K, undefined, "coffre"); for (const x of [-0.8, 0.8]) bx(L, [x, 0.5, 0.48], [0.14, 0.92, 0.04], "#4A3A30", "metal", undefined, K, undefined, false); bx(L, [0, 0.72, 0.49], [0.3, 0.26, 0.05], "#D8B45A", "metal", undefined, K, undefined, false);
  for (let i = 0; i < 9; i++) bx(L, [-0.85 + 0.21 * i, 0.86 + 0.06 * (i % 3), 0.05 * (i % 4) - 0.1], [0.3, 0.34, 0.26], ["#F6E8C8", "#E8A84A", "#C86A3A", "#F2F0E8", "#D8D2C4"][i % 5], i % 2 ? "papier" : "tissu", [0.3 * alea(i), alea(i * 3), 0.4 * alea(i * 5) - 0.2], K, undefined, false);
  // sacs de farine, table de travail, sabots
  for (const [x, z, r] of [[-3.3, 0.4, 0.2], [-4.4, 0.9, -0.2], [-3.9, 1.5, 0.35]] as V3[]) { const M = repere([x, 0, z], r); bx(L, [0, 0.5, 0], [0.95, 1.0, 0.7], "#EADBB8", "tissu", undefined, M, undefined, "sac"); bx(L, [0, 1.06, 0], [0.8, 0.16, 0.5], "#F8F4EA", "tissu", undefined, M, undefined, false); pq(L, [0, 0.52, 0.36], [0.72, 0.48], texEtiquette("FARINE"), { M, rug: 0.9 }); }
  const T = repere([4.35, 0, -1.5]); bx(L, [0, 0.98, 0], [1.7, 0.12, 1.5], "#C89058", "bois", undefined, T, undefined, "table"); for (const x of [-0.7, 0.7]) for (const z of [-0.6, 0.6]) bx(L, [x, 0.46, z], [0.14, 0.92, 0.14], "#9A6236", "bois", undefined, T, undefined, false); for (let i = 0; i < 5; i++) sp(L, [-0.5 + 0.26 * i, 1.14, 0.2 - 0.3 * (i % 2)], [0.3, 0.2, 0.28], "#F6E8C4", "platre", undefined, T); cy(L, [0.1, 1.12, 0.5], [0.14, 0.9, 0.14], "#D8A468", "bois", [0, 0, PI / 2], T, undefined, false);
  bx(L, [4.6, 0.2, 0.9], [1.7, 0.4, 0.7], "#8A5A34", "bois", undefined, null, undefined, "banquette"); sabot(L, repere([4.35, 0.4, 0.9], -0.1), "#B87E42", true); sabot(L, repere([4.95, 0.4, 0.9], 0.1), "#B87E42", true); // il en manque un : celui qu'elle retourne
  for (let i = 0; i < 6; i++) { cy(L, [-1.7 + i * 0.62, 4.0, -2.2], [0.03, 0.8, 0.03], "#3A302A", "metal", undefined, null, undefined, false); cy(L, [-1.7 + i * 0.62, 3.5, -2.2], [0.42 - 0.03 * i, 0.2, 0.42 - 0.03 * i], i % 2 ? "#D88A4A" : "#B8703A", "metal", undefined, null, undefined, false); }
}
/** La cuisine de la voisine : tout est rouge, et la cocotte prend toute la place. */
function cuisine(L: ListeO): void {
  piece(L, 11, 7, 4.9, { mur: "#F6D2BE", bas: "#C2584A", sol: "#F2E6D8", sol2: "#D8705E", poutre: "#7A3E2E" });
  const M = repere(FOUR); bx(L, [0, H_FOUR / 2, 0], [3.0, H_FOUR, 1.5], "#F4EEE4", "lisse", undefined, M, undefined, "fourneau"); bx(L, [0, H_FOUR - 0.03, 0], [3.1, 0.07, 1.6], "#3A3234", "metal", undefined, M, undefined, "fourneau"); bx(L, [-0.6, 0.38, 0.77], [1.2, 0.5, 0.05], "#3A3234", "metal", undefined, M, undefined, false); bx(L, [-0.6, 0.38, 0.8], [0.9, 0.28, 0.03], "#FF9A4A", "lum", undefined, M, 1.0, false); bx(L, [-0.6, 0.68, 0.82], [1.0, 0.05, 0.05], "#D8B45A", "metal", undefined, M, undefined, false); for (let i = 0; i < 4; i++) cy(L, [0.45 + i * 0.26, 0.6, 0.78], [0.15, 0.08, 0.15], "#D8281E", "lisse", [PI / 2, 0, 0], M, undefined, false);
  fenetre(L, [-3.4, 2.6, -3.36], 0, 2.0, 1.9, { c: "#F8F4EC", dehors: "#FFD8A8", rideau: "#D8483C" }); etagere(L, repere([3.7, 0, -3.0]), [2.4, 3.4, 0.7], 4, "#A85A42", 4, 0.8);
  for (let i = 0; i < 7; i++) { cy(L, [-1.3 + i * 0.5, 3.7, -2.9], [0.03, 0.5, 0.03], "#3A302A", "metal", undefined, null, undefined, false); cy(L, [-1.3 + i * 0.5, 3.34, -2.9], [0.44 - 0.03 * i, 0.22, 0.44 - 0.03 * i], i % 2 ? "#D88A4A" : "#C2452F", "metal", undefined, null, undefined, false); } bx(L, [0.2, 3.96, -2.9], [3.8, 0.08, 0.08], "#3A302A", "metal", undefined, null, undefined, false);
  table(L, repere([-3.9, 0, 0.6]), [1.9, 1.18, 1.5], "#C2584A"); for (let i = 0; i < 6; i++) sp(L, [-4.4 + 0.2 * i, 1.3, 0.5 + 0.24 * (i % 3)], [0.27, 0.24, 0.27], i % 3 ? "#E0382A" : "#F2B03A", "lisse"); cy(L, [-3.2, 1.36, 0.2], [0.34, 0.36, 0.34], "#F6EEDC", "lisse"); pq(L, [-3.2, 1.36, 0.375], [0.3, 0.2], texEtiquette("SEL", "#B4382A"), { rug: 0.8 });
  for (let i = 0; i < 7; i++) sp(L, [4.6, 3.6 - 0.24 * i, 0.2 + 0.05 * (i % 2)], [0.26, 0.28, 0.26], i % 2 ? "#F6EEDC" : "#E8D8C0", "lisse"); for (const s of [0, 1, 2]) { bx(L, [2.7 + s * 0.42, 0.55, 1.3 - 0.1 * s], [0.38, 1.1, 0.34], ["#F2B03A", "#E0382A", "#F6EEDC"][s], "tissu", [0, 0.1 * s, 0], null, undefined, "caisse"); }
}
