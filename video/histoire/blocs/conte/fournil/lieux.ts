/** « Au pain d'hier » (fournil-souvenirs) — les lieux : la boutique (four rouge, étagères de pains à lueur), la rue et la seule vitrine allumée, l'école, la chambre et sa vitre, la cour, la porte. PUR. */
import { memoLieu } from "../atelier/Scene";
import { tr, type M4 } from "../fleurs/poses";
import { ARDOISE, BANC_BAS, BANC_COUR, BAS, COMPTOIR, FACADE, H_BANC, IMM_A, IMM_R, PI, VITRE, alea, type V3 } from "./histoire";
import { B, S, Y, balance, mc, pain, panier, sacPapier, type Sorte } from "./objets";
import { arbre, banc, bx, cadre, chaise, cy, etagere, lampadaire, lit, liste, mur, nuance, pq, repere, sol, suspension, tapis, tube, type ListeO } from "./outils";
import { texArdoise, texEcole, texEnseigne, texEtoiles, texFarine, texNom, texOuvert, texPapier } from "./toile";

const N = undefined;
type Lueur = { p: V3; c: "or" | "rose" | "bleu" | "vert" | "feu"; e: number };
const TEINTES = ["#FFD36A", "#FF9AA8", "#8AC8FF", "#B4F07A", "#FFB05A"], NOMS = ["or", "rose", "bleu", "vert", "feu"] as const;
const SORTES: Sorte[] = ["croissant", "boule", "brioche", "bretzel", "mie", "couronne", "tresse", "croissant", "brioche"];
/** Rangée de pains tous différents, une lueur au cœur de chacun. */
function rangee(L: ListeO, Q: Lueur[], x0: number, x1: number, y: number, z: number, n: number, g: number, s = 0.62): void {
  for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n, q = SORTES[Math.floor(alea(g + i * 7) * 9)], c = Math.floor(alea(g * 3 + i * 5) * 5), e = s * (0.86 + 0.24 * alea(g + i)); pain(L, tr(null, [x, y, z], [0, 0.5 * (alea(g + i * 3) - 0.5), 0]), q, e); S(L, [x, y + 0.28 * e, z + 0.24 * e], [0.16 * e, 0.2 * e, 0.12 * e], TEINTES[c], "lum", null, N, 1.25); Q.push({ p: [x, y + 0.3 * e, z + 0.34], c: NOMS[c], e: 0.95 * e }); }
}
/** Lueurs des pains de chaque lieu : elles respirent (effets.ts). */
export const LUEURS: Record<string, Lueur[]> = { boutique: [], rue: [] };

// ------------------------------------------------------------------ La boutique
export const FOUR: V3 = [-2.75, 0, -3.5];
function four(L: ListeO): void {
  const M = repere(FOUR), R = "#C4241C", O = "#E2B344";
  bx(L, [0, 0.35, 0], [3.9, 0.7, 2.3], "#7A4A3A", "brique", N, M, N, "four"); bx(L, [0, 2.3, 0], [3.6, 3.3, 2.1], R, "lisse", N, M, N, "four"); S(L, [0, 3.95, 0], [3.6, 1.7, 2.1], R, "lisse", M); B(L, [0, 3.95, 0.02], [3.72, 0.14, 2.2], O, "metal", M); B(L, [0, 0.78, 0.02], [3.72, 0.14, 2.2], O, "metal", M);
  // la gueule : voûte noire, braises
  B(L, [0, 1.82, 1.03], [2.2, 1.3, 0.12], O, "metal", M); B(L, [0, 1.8, 1.07], [1.98, 1.1, 0.1], "#1C0E0A", "mat", M); B(L, [0, 1.6, 1.12], [1.8, 0.62, 0.05], "#FF7A1E", "lum", M, N, 1.5); B(L, [0, 1.42, 1.15], [1.7, 0.26, 0.05], "#FFD060", "lum", M, N, 1.9); for (let i = 0; i < 7; i++) B(L, [-0.84 + i * 0.28, 1.82, 1.19], [0.05, 1.14, 0.05], "#3A2A26", "metal", M);
  B(L, [0, 1.12, 1.24], [2.3, 0.1, 0.42], O, "metal", M); Y(L, [0, 3.05, 1.08], [0.62, 0.08, 0.62], O, "metal", M, [PI / 2, 0, 0]); Y(L, [0, 3.05, 1.12], [0.5, 0.05, 0.5], "#FFF6DC", "lisse", M, [PI / 2, 0, 0]); B(L, [0.05, 3.1, 1.16], [0.04, 0.22, 0.02], "#C8281E", "mat", M, [0, 0, -0.6]);
  for (const x of [-1.35, 1.35]) { Y(L, [x, 2.9, 1.09], [0.22, 0.08, 0.22], O, "metal", M, [PI / 2, 0, 0]); B(L, [x, 2.1, 1.08], [0.24, 0.6, 0.06], nuance(R, 1.2), "lisse", M); }
  cy(L, [0.5, 8.2, -0.1], [0.95, 7.6, 0.95], "#A83226", "tole", N, M, N, false); for (const y of [5.0, 7.0, 9.2]) Y(L, [0.5, y, -0.1], [1.06, 0.14, 1.06], O, "metal", M);
  for (let i = 0; i < 9; i++) Y(L, [-1.2 + (i % 5) * 0.55 + (i > 4 ? 0.27 : 0), 0.24 + (i > 4 ? 0.3 : 0), 1.2], [0.3, 0.5, 0.3], i % 2 ? "#8A5A34" : "#A8703E", "bois", M, [PI / 2, 0, 0]);
}
/** Le comptoir : bois sculpté, marbre crème, son bout vers nous. */
function comptoir(L: ListeO): void {
  const { hx, z0, z1, h } = COMPTOIR, zc = (z0 + z1) / 2, lz = z1 - z0;
  bx(L, [0, (h - 0.1) / 2, zc], [hx * 2 - 0.12, h - 0.1, lz - 0.1], "#8A4E2C", "bois", N, null, N, "comptoir"); bx(L, [0, h - 0.05, zc], [hx * 2, 0.1, lz], "#FFF0D6", "lisse", N, null, N, "comptoir"); B(L, [0, 0.08, zc], [hx * 2, 0.16, lz], "#5A3020", "bois"); B(L, [0, h - 0.14, zc], [hx * 2 - 0.04, 0.07, lz - 0.02], "#D8A83A", "metal");
  B(L, [0, 0.62, z1 - 0.04], [0.84, 0.74, 0.05], "#A8623A", "bois"); for (let i = 0; i < 7; i++) for (const q of [-1, 1]) S(L, [q * 0.07 * (i < 6 ? 1 : 0), 0.44 + i * 0.075, z1 + 0.0], [0.09, 0.15, 0.05], "#F2C45A", "lisse", null, [0, 0, -q * 0.6]); B(L, [0, 0.44, z1], [0.03, 0.4, 0.04], "#F2C45A", "lisse");
}
function boutique(): ListeO {
  const L = liste(), Q = (LUEURS.boutique = []) as Lueur[];
  sol(L, 0, 4.4, 14, 19.4, "#D8A06A", "carrelage"); for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) B(L, [-4.8 + i * 1.2, 0.004, -3.6 + j * 1.2], [1.2, 0.012, 1.2], "#A8512F", "carrelage");
  mur(L, [-6.6, -4.8], [6.6, -4.8], 12, { c: "#D98B4E", soubassement: { h: 1.7, c: "#7A3F26", k: "bois" } }); mur(L, [-6.6, 14], [-6.6, -4.8], 12, { c: "#D98B4E", soubassement: { h: 1.7, c: "#7A3F26", k: "bois" } }); mur(L, [6.6, -4.8], [6.6, 14], 12, { c: "#D98B4E", soubassement: { h: 1.7, c: "#7A3F26", k: "bois" } });
  bx(L, [0, 12.1, 4.4], [13.4, 0.2, 19.4], "#6A3A24", "sans", N, null, N, false); for (let e = 0; e < 2; e++) for (let i = 0; i < 4; i++) pq(L, [-4.9 + i * 3.27, 4.35 + e * 5.0, -4.63], [3.26, 4.95], texPapier(), { rug: 0.95 }); B(L, [0, 6.86, -4.58], [13.2, 0.12, 0.08], "#8A4A2C", "bois");
  four(L); comptoir(L);
  // les étagères de droite : cinq rayons, des pains tous différents
  const X0 = 0.35, X1 = 6.2, xc = (X0 + X1) / 2; bx(L, [xc, 3.15, -4.52], [X1 - X0, 6.3, 0.1], "#5A2E1C", "bois", N, null, N, "etagere"); for (const x of [X0, xc, X1]) bx(L, [x, 3.15, -4.1], [0.14, 6.3, 0.86], "#7A4226", "bois", N, null, N, "etagere");
  for (let i = 0; i < 6; i++) { const y = 0.75 + i * 1.08; bx(L, [xc, y, -4.1], [X1 - X0, 0.1, 0.9], "#8E5230", "bois", N, null, N, "etagere"); if (i < 5) for (const [a, b] of [[X0, xc], [xc, X1]]) rangee(L, Q, a + 0.1, b - 0.1, y + 0.05, -3.98, 3, i * 11 + (a > 1 ? 50 : 3)); } B(L, [xc, 6.42, -4.1], [X1 - X0 + 0.3, 0.2, 1.0], "#A8623A", "bois");
  // à gauche : une planche au mur, l'ardoise, des sacs, des paniers
  bx(L, [-5.5, 2.2, -4.3], [1.4, 0.1, 0.8], "#8E5230", "bois", N, null, N, false); rangee(L, Q, -6.1, -4.9, 2.25, -4.25, 2, 77); bx(L, [-5.5, 3.5, -4.3], [1.4, 0.1, 0.8], "#8E5230", "bois", N, null, N, false); rangee(L, Q, -6.1, -4.9, 3.55, -4.25, 2, 91);
  for (const [x, z, s, r] of [[-2.35, 2.6, 1, 0.2], [-2.95, 1.6, 1.15, -0.2], [3.05, 2.2, 1.1, 0.3]] as const) { bx(L, [x, 0.46 * s, z], [0.82 * s, 0.92 * s, 0.6 * s], "#EAD9B4", "tissu", [0, r, 0.02], null, N, "~sac"); S(L, [x, 0.94 * s, z], [0.76 * s, 0.24 * s, 0.54 * s], "#FFFFFF", "mat"); pq(L, [0, 0.46 * s, 0.31 * s], [0.62 * s, 0.48 * s], texFarine(), { M: tr(null, [x, 0, z], [0, r, 0.02]), alpha: true }); }
  panier(L, repere([2.5, 0, 3.4], -0.3, 1.5)); balance(L, repere([0, COMPTOIR.h, -1.75], 0.5, 0.95), 0.12); for (let i = 0; i < 3; i++) sacPapier(L, repere([-0.3 + 0.3 * i, COMPTOIR.h, -2.3], 0.2 * i, 0.62));
  tapis(L, [0, 0, 5.4], [5.0, 4.2], "#A82E3A", "#F2C46A");
  // le tapis à losanges, la farine tombée, les traces de pas de la boulangère, des miettes : le sol raconte la nuit de travail
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -1.75 + i * 0.7, z = 4.2 + j * 0.8; B(L, [x, 0.052, z], [0.36, 0.012, 0.36], (i + j) % 2 ? "#D8584A" : "#E8A04A", "tissu", null, [0, PI / 4, 0]); B(L, [x, 0.06, z], [0.17, 0.012, 0.17], "#FFE2A8", "tissu", null, [0, PI / 4, 0]); }
  for (let i = 0; i < 34; i++) { const a = alea(i * 3) * 6.28, r = alea(i * 5); S(L, [0.55 + 1.3 * r * Math.sin(a), 0.014, 9.2 + 1.5 * r * Math.cos(a)], [0.05 + 0.1 * alea(i) * (1 - 0.5 * r), 0.012, 0.05 + 0.08 * alea(i * 7)], "#EBC890", "mat"); }
  for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { const x = -0.55 + 0.1 * i + q * 0.13, z = 11.4 - i * 0.72 - (q > 0 ? 0.34 : 0); S(L, [x, 0.02, z - 0.06], [0.12, 0.012, 0.21], "#E2B67A", "mat"); S(L, [x + 0.01, 0.02, z + 0.13], [0.095, 0.012, 0.095], "#E2B67A", "mat"); }
  for (let i = 0; i < 40; i++) B(L, [-2.4 + 4.8 * alea(i * 11), 0.02, 1.4 + 9.6 * alea(i * 13)], [0.07 + 0.07 * alea(i), 0.03, 0.07], ["#D8923E", "#E8B05A", "#B8702E"][i % 3], "mat", null, [0, i, 0]);
  suspension(L, [-3.0, 6.0, 0.4], 12, "#C8281E", 1); suspension(L, [0.1, 5.0, -0.8], 12, "#C8281E", 1); suspension(L, [3.2, 6.0, 0.4], 12, "#C8281E", 1);
  for (let i = 0; i < 5; i++) { const x = -5.6 + i * 0.5; tube(L, [x, 8.2, -4.4], [x, 7.6 - 0.12 * (i % 3), -4.4], 0.04, "#3A2A22"); Y(L, [x, 7.4 - 0.12 * (i % 3), -4.36], [0.42, 0.08, 0.42], "#C87A3A", "metal", null, [PI / 2, 0, 0]); }
  return L;
}
// ------------------------------------------------------------------ La rue, la nuit
/** Façade de rue endormie : volets clos, vitres noires. */
function maisonNoire(L: ListeO, x: number, l: number, h: number, c: string, v: string, z = 0, ry = 0): void {
  const M = repere([x, 0, z], ry); bx(L, [0, h / 2, -1.5], [l, h, 3], c, "platre", N, M, N, "maison"); B(L, [0, 0.45, 0.03], [l, 0.9, 0.08], nuance(c, 0.7), "pierre", M); B(L, [0, 4.2, 0.05], [l, 0.16, 0.16], nuance(c, 1.2), "pierre", M); B(L, [0, 7.9, 0.05], [l, 0.16, 0.16], nuance(c, 1.2), "pierre", M);
  const n = Math.max(1, Math.round(l / 2)); for (let e = 0; e < 3; e++) for (let i = 0; i < n; i++) { const X = -l / 2 + (l * (i + 0.5)) / n, y = 2.2 + e * 3.7; B(L, [X, y, 0.04], [1.06, 1.7, 0.08], "#DDE2F2", "bois", M); B(L, [X, y, 0.09], [0.86, 1.5, 0.05], "#22305E", "lisse", M); for (const q of [-1, 1]) { B(L, [X + q * 0.74, y, 0.1], [0.42, 1.66, 0.08], v, "bois", M); } B(L, [X, y, 0.13], [0.06, 1.5, 0.04], "#DDE2F2", "bois", M); B(L, [X, y - 0.92, 0.18], [1.3, 0.1, 0.34], nuance(c, 1.25), "pierre", M); }
}
export const VITRINE = { x0: -2.9, x1: 1.35, y0: 0.85, y1: 3.75 } as const;
function rue(): ListeO {
  const L = liste(), Q = (LUEURS.rue = []) as Lueur[], { x0, x1, y0, y1 } = VITRINE;
  bx(L, [0, -0.2, 9.4], [34, 0.4, 14.8], "#4A5688", "pave", N, null, N, "sol"); bx(L, [0, -0.13, 1.0], [34, 0.42, 2.3], "#6A74A4", "pierre", N, null, N, "trottoir"); B(L, [0, 0.04, 2.2], [34, 0.16, 0.2], "#8A94C0", "pierre");
  // la boulangerie : façade rouge sombre, vitrine percée, porte vitrée
  const F = "#A32A22"; bx(L, [-3.35, 2.1, -0.15], [0.9, 4.2, 0.3], F, "bois", N, null, N, "facade"); bx(L, [1.62, 2.1, -0.15], [0.54, 4.2, 0.3], F, "bois", N, null, N, "facade"); bx(L, [3.55, 2.1, -0.15], [0.5, 4.2, 0.3], F, "bois", N, null, N, "facade"); bx(L, [(x0 + x1) / 2, y0 / 2, -0.15], [x1 - x0, y0, 0.34], nuance(F, 0.85), "bois", N, null, N, "facade"); bx(L, [0, 4.0, -0.15], [7.6, 0.5, 0.34], F, "bois", N, null, N, "facade");
  B(L, [(x0 + x1) / 2, y0 + 0.03, 0.12], [x1 - x0 + 0.2, 0.12, 0.44], "#E2B344", "metal"); for (const x of [x0, x1]) B(L, [x, (y0 + y1) / 2, 0.02], [0.1, y1 - y0, 0.12], "#E2B344", "metal"); B(L, [(x0 + x1) / 2, y1, 0.02], [x1 - x0, 0.1, 0.12], "#E2B344", "metal");
  B(L, [0, 4.92, 0.1], [7.3, 1.34, 0.34], "#6A1612", "bois"); pq(L, [0, 4.92, 0.29], [7.0, 1.26], texEnseigne(), { lum: 1.15 }); for (const x of [-2.6, 0, 2.6]) { tube(L, [x, 5.7, 0.1], [x, 5.95, 0.75], 0.05, "#E2B344", "metal"); B(L, [x, 5.9, 0.8], [0.5, 0.14, 0.24], "#E2B344", "metal"); }
  pq(L, [(x0 + x1) / 2, 3.36, 0.1], [3.7, 0.55], texOuvert(), { alpha: true, brut: 1.15 });
  // l'étage au-dessus, puis les voisins
  bx(L, [0, 9.0, -1.5], [7.6, 6.9, 3], "#5A5F96", "platre", N, null, N, "maison"); for (const x of [-2.2, 0, 2.2]) for (const y of [7.4, 10.9]) { B(L, [x, y, 0.04], [1.06, 1.8, 0.08], "#DDE2F2", "bois"); B(L, [x, y, 0.09], [0.86, 1.6, 0.05], "#22305E", "lisse"); for (const q of [-1, 1]) B(L, [x + q * 0.74, y, 0.1], [0.42, 1.76, 0.08], "#4A78B8", "bois"); }
  maisonNoire(L, -7.0, 6.2, 12.4, "#59609A", "#3E6AA8"); maisonNoire(L, 7.0, 6.2, 12.4, "#66609A", "#7A5AA8");
  // dedans : sol, fond chaud, étagères, comptoir
  bx(L, [-0.1, 0.12, -2.4], [7.0, 0.06, 4.4], "#D8A06A", "carrelage", N, null, N, "sol2"); bx(L, [-0.1, 2.1, -4.7], [7.2, 4.4, 0.2], "#E8A860", "platre", N, null, N, false); for (const x of [-3.7, 3.7]) bx(L, [x, 2.1, -2.4], [0.2, 4.2, 4.6], "#D88A4A", "platre", N, null, N, false); bx(L, [0, 4.24, -2.4], [7.4, 0.1, 4.6], "#F2C890", "sans", N, null, N, false);
  for (let i = 0; i < 4; i++) { const y = 0.95 + i * 0.82; B(L, [-0.4, y, -4.3], [5.6, 0.08, 0.7], "#8E5230", "bois"); if (i < 3) rangee(L, Q, -3.1, 2.3, y + 0.04, -4.2, 7, 130 + i * 13, 0.52); }
  // l'étal de la vitrine
  bx(L, [(x0 + x1) / 2, 0.86, -0.72], [x1 - x0, 0.08, 0.7], "#C87A42", "bois", N, null, N, false); rangee(L, Q, x0 + 0.1, x1 - 0.1, 0.9, -0.62, 6, 211, 0.55);
  // trottoir : l'ardoise, le banc, une caisse, un vélo rangé
  const A = repere(ARDOISE, -0.28); for (const [r, z] of [[-0.14, 0.12], [0.2, -0.24]] as const) bx(L, [0, 0.92, z], [1.42, 1.84, 0.07], "#8A5A34", "bois", [r, 0, 0], A, N, z > 0 ? "ardoise" : false);
  for (const [x, z, r] of [[-3.3, 1.3, 0.2], [-2.75, 1.05, -0.1]] as const) { bx(L, [x, 0.32, z], [0.62, 0.5, 0.52], "#A8703E", "bois", [0, r, 0], null, N, "caisse"); for (let i = 0; i < 6; i++) { S(L, [x + 0.16 * (i % 3) - 0.16, 0.72 + 0.12 * alea(i), z + 0.14 * (i > 2 ? 1 : -1)], [0.24, 0.24, 0.24], ["#E8546A", "#F2A83A", "#F6EFE0"][(i + (x > -3 ? 1 : 0)) % 3], "laine"); S(L, [x + 0.18 * (i % 3) - 0.18, 0.6, z + 0.2 * (i > 2 ? 1 : -1)], [0.26, 0.2, 0.2], "#4E8E5A", "laine"); } }
  const PL = lampadaire(L, [-5.2, 0, 3.2], 0.8, 0, 6.4); void PL; for (let i = 0; i < 18; i++) { const x = -6 + 12 * alea(i * 3), z = 5.6 + 7 * alea(i * 5), r = 0.4 + 0.5 * alea(i); for (let j = 0; j < 3; j++) S(L, [x + (j - 1) * r * 0.8, 0.0, z + 0.22 * Math.sin(i + j * 2)], [r * (1.7 - 0.4 * (j % 2)), 0.02, r * (0.75 + 0.2 * (j % 2))], "#566AB4", "lisse"); }
  return L;
}
export const poseArdoise = (): M4 => tr(repere(ARDOISE, -0.28), [0, 0.94, 0.17], [-0.14, 0, 0]);
// ------------------------------------------------------------------ L'école, le jour
export const CASIER = { p: [1.12, 0, 2.6] as V3, ry: -0.78 };
function ecole(): ListeO {
  const L = liste(); sol(L, 0, -2, 34, 34, "#C9A98E", "beton"); mur(L, [-14, -12], [14, -12], 9.5, { c: "#F2C27E", soubassement: { h: 1.6, c: "#B8604A", k: "brique" } });
  for (let e = 0; e < 2; e++) for (let i = 0; i < 9; i++) { const x = -11.2 + i * 2.8, y = 3.6 + e * 3.9; B(L, [x, y, -11.8], [2.0, 2.3, 0.12], "#FFFFFF", "bois"); for (const q of [-0.47, 0.47]) B(L, [x + q, y, -11.72], [0.84, 2.06, 0.06], "#7CB8E4", "lisse"); }
  B(L, [0, 9.6, -11.8], [28.4, 0.4, 0.9], "#B8604A", "beton"); pq(L, [-0.06, 5.55, -11.6], [3.6, 0.89], texEcole(), { rug: 0.6 }); B(L, [-0.06, 5.55, -11.66], [3.78, 1.04, 0.08], "#2F5E8A", "bois");
  arbre(L, [-4.4, 0, -8.6], 7.2, 0, { c: "#E89A3A", g: 1 }); arbre(L, [4.6, 0, -8.8], 7.6, 0, { c: "#D8703A", g: 3 }); for (let i = 0; i < 34; i++) B(L, [-5 + 10 * alea(i * 3), 0.012, -8 + 15 * alea(i * 5)], [0.22, 0.014, 0.15], ["#E89A3A", "#D8632E", "#F2C24A"][i % 3], "mat", null, [0, i, 0]);
  // au premier plan : les lignes peintes de la cour, son cartable posé tout seul, des feuilles
  for (let i = 0; i < 26; i++) { const a = PI * (0.04 + 0.035 * i); B(L, [1.6 + 3.1 * Math.cos(a), 0.006, 9.4 - 2.4 * Math.sin(a)], [0.42, 0.012, 0.13], "#F6F0E0", "mat", null, [0, a + PI / 2 - 0.12 * Math.cos(a), 0]); } B(L, [0, 0.006, 9.4], [12, 0.012, 0.13], "#F6F0E0", "mat"); for (let i = 0; i < 30; i++) B(L, [-3.2 + 6.4 * alea(i * 17), 0.014, 5.4 + 5.2 * alea(i * 19)], [0.24, 0.014, 0.16], ["#E89A3A", "#D8632E", "#F2C24A"][i % 3], "mat", null, [0, i, 0]);
  { const M = repere([1.0, 0, 4.7], -0.35, 0.8); bx(L, [0, 0.36, 0], [0.66, 0.72, 0.36], "#F2B03A", "tissu", N, M, N, "cartable"); B(L, [0, 0.52, 0.17], [0.7, 0.34, 0.1], "#D8902A", "tissu", M); B(L, [0, 0.36, 0.23], [0.12, 0.12, 0.03], "#F6F0E0", "metal", M); B(L, [0, 0.78, 0], [0.26, 0.05, 0.06], "#8A5A34", "cuir", M); }
  // la marelle, puis les casiers sous le préau
  for (let i = 0; i < 7; i++) for (const q of i % 3 === 2 ? [-0.42, 0.42] : [0]) { B(L, [-1.9 + q, 0.005, 7.4 - i * 0.82], [0.78, 0.012, 0.74], "#FFFFFF", "mat"); B(L, [-1.9 + q, 0.009, 7.4 - i * 0.82], [0.68, 0.012, 0.64], ["#F28A6A", "#6AB8E8", "#F2C84A", "#8AD07A"][i % 4], "mat"); }
  const M = repere(CASIER.p, CASIER.ry), C = ["#2F9AA8", "#F2B03A", "#E0604A", "#2F9AA8"];
  for (let i = 0; i < 4; i++) { const x = -0.76 + i * 0.76 + 0.38, vide = i === 1; bx(L, [x, 1.2, -0.62], [0.74, 2.24, 0.06], nuance(C[i], 0.55), "tole", N, M, N, "casier"); for (const q of [-0.35, 0.35]) bx(L, [x + q, 1.2, -0.32], [0.05, 2.24, 0.62], nuance(C[i], 0.8), "tole", N, M, N, "casier"); for (const y of [0.1, 2.32]) bx(L, [x, y, -0.32], [0.74, 0.06, 0.64], nuance(C[i], 0.8), "tole", N, M, N, "casier"); if (!vide) { bx(L, [x, 1.21, 0.02], [0.7, 2.18, 0.05], C[i], "tole", N, M, N, "casier"); for (let k = 0; k < 4; k++) B(L, [x, 1.86 + k * 0.08, 0.05], [0.4, 0.025, 0.02], nuance(C[i], 0.6), "mat", M); B(L, [x + 0.24, 1.2, 0.06], [0.06, 0.2, 0.05], "#E8ECF2", "metal", M); } else { B(L, [x, 1.92, -0.32], [0.66, 0.04, 0.54], "#D8E2EA", "tole", M); B(L, [x, 1.8, -0.5], [0.05, 0.16, 0.1], "#E8ECF2", "metal", M); const P = tr(M, [x - 0.34, 0, 0.02], [0, 1.85, 0]); bx(L, [-0.0 - 0.34, 1.21, 0], [0.68, 2.18, 0.05], C[i], "tole", N, tr(P, [0, 0, 0], [0, PI, 0]), N, "~porte"); pq(L, [0.34, 1.9, 0.035], [0.56, 0.22], texNom("ANIS"), { M: P }); pq(L, [0.34, 1.9, -0.035], [0.56, 0.22], texNom("ANIS"), { M: P, r: [0, PI, 0] }); } }
  B(L, [0.38, 0.05, -0.3], [3.2, 0.1, 0.8], "#7A7E8A", "beton", M); B(L, [0.38, 2.42, -0.3], [3.2, 0.1, 0.8], "#F6F0E0", "tole", M);
  return L;
}
// ------------------------------------------------------------------ La chambre de Romane (deuxième étage) et la cour, en bas
/** Façade d'immeuble : `trou` = la fenêtre qui compte, laissée noire ici (elle s'allume dans effets.ts). */
export function immeuble(L: ListeO, M: M4, l: number, h: number, c: string, v: string, neige = false): void {
  bx(L, [0, h / 2, -1.5], [l, h, 3], c, "platre", N, M, N, "immeuble"); B(L, [0, 0.4, 0.03], [l, 0.8, 0.08], nuance(c, 0.68), "pierre", M); const n = Math.max(2, Math.round(l / 2.1)), et = Math.round(h / 3.4);
  for (let e = 0; e < et; e++) { if (e) B(L, [0, e * 3.4 + 0.1, 0.05], [l, 0.15, 0.16], nuance(c, 1.2), "pierre", M); for (let i = 0; i < n; i++) { const x = -l / 2 + (l * (i + 0.5)) / n, y = 2.0 + e * 3.4; B(L, [x, y, 0.04], [1.16, 1.66, 0.08], "#E4E8F6", "bois", M); B(L, [x, y, 0.08], [0.98, 1.48, 0.05], "#26345F", "lisse", M); B(L, [x, y, 0.12], [0.06, 1.48, 0.04], "#E4E8F6", "bois", M); B(L, [x, y - 0.88, 0.2], [1.34, 0.1, 0.36], nuance(c, 1.25), "pierre", M); if (neige) B(L, [x, y - 0.8, 0.22], [1.3, 0.08, 0.34], "#F2F7FF", "neige", M); for (const q of [-1, 1]) B(L, [x + q * 0.8, y, 0.09], [0.4, 1.64, 0.08], v, "bois", M); } }
  B(L, [0, h + 0.1, 0.1], [l + 0.4, 0.26, 0.7], nuance(c, 0.6), "tole", M);
}
/** Fenêtre d'Anis vue de la chambre (centre) ; sa taille. */
export const FEN_A_LOIN: V3 = [-3.48, BAS + 2.0, -23.9];
function chambre(): ListeO {
  const L = liste(), { x0, x1, y0, y1 } = VITRE, C = "#6E63B4"; sol(L, 0, 5.2, 13, 11, "#B8784A", "parquet");
  mur(L, [-6, 0], [6, 0], 11, { c: C, cadre: "#FFF4E4", ouv: [{ d: x0 + 6, l: x1 - x0, h: y1 - y0, y: y0 }], soubassement: undefined }); mur(L, [-6, 10.5], [-6, 0], 11, { c: C }); mur(L, [6, 0], [6, 10.5], 11, { c: C }); bx(L, [0, 11.1, 5.2], [12.4, 0.2, 11], "#E8E4F4", "sans", N, null, N, false);
  for (let e = 0; e < 2; e++) { pq(L, [-4.05, 2.95 + e * 5.6, 0.17], [3.7, 5.5], texEtoiles(), { rug: 0.95 }); pq(L, [3.6, 2.95 + e * 5.6, 0.17], [4.6, 5.5], texEtoiles(), { rug: 0.95 }); } pq(L, [-0.45, 7.9, 0.17], [3.6, 5.6], texEtoiles(), { rug: 0.95 });
  // rideaux, tringle, radiateur, poignée (dans effets : elle brille), petite lampe, lit, patère
  tube(L, [-2.7, 5.15, 0.4], [1.8, 5.15, 0.4], 0.08, "#E2B344", "metal"); for (const [a, s] of [[-2.42, -1], [1.5, 1]] as const) for (let i = 0; i < 4; i++) B(L, [a + s * (i - 1.5) * 0.17, 2.75, 0.36 + 0.06 * (i % 2)], [0.2, 4.7, 0.1], i % 2 ? "#F28AA0" : "#E8708C", "tissu");
  lit(L, repere([-3.6, 0, 3.2], 0.0), [2.4, 4.2], "#F6EFE2", "#FFFFFF", "#3FA878", 0.8); tapis(L, [0.9, 0, 2.7], [3.2, 2.9], "#4E8FD0", "#F6EFE0"); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) B(L, [-0.1 + i * 0.68, 0.055, 1.9 + j * 0.8], [0.3, 0.012, 0.3], (i + j) % 2 ? "#FFD88A" : "#F2F6FF", "tissu", null, [0, PI / 4, 0]); for (const [x, z, r] of [[0.28, 1.75, 0.3], [0.56, 1.68, 0.1]] as const) { B(L, [x, 0.1, z], [0.2, 0.09, 0.42], "#F28AA0", "laine", null, [0, r, 0]); B(L, [x, 0.17, z + 0.1], [0.21, 0.1, 0.2], "#FFD0DA", "laine", null, [0, r, 0]); } chaise(L, repere([3.05, 0, 0.95], -0.5), 0.44, "#F2B84A", "bois", "#3FA878"); etagere(L, repere([4.6, 0, 0.6]), [1.9, 4.0, 0.7], 5, "#F6EFE2", 4); B(L, [2.5, 3.0, 0.2], [0.9, 0.16, 0.08], "#F6EFE2", "bois"); for (const x of [2.25, 2.75]) Y(L, [x, 2.96, 0.32], [0.07, 0.26, 0.07], "#E2B344", "metal", null, [PI / 2, 0, 0]); cadre(L, [2.55, 4.3, 0.18], 0, [1.1, 0.8], texEtoiles(), "#F6EFE2"); for (const [x, z, c] of [[-1.7, 4.6, "#E8604A"], [-1.35, 4.95, "#6AB8E8"], [2.6, 4.9, "#F2B84A"]] as const) B(L, [x, 0.07, z], [0.5, 0.13, 0.36], c, "papier", null, [0, x, 0]);
  // la cour, en bas
  cour1(L); return L;
}
function cour1(L: ListeO): void {
  const y = BAS; bx(L, [0, y - 0.2, -14], [30, 0.4, 27], "#7A86B8", "pave", N, null, N, false); const M = repere([-1.2, y, -24]); immeuble(L, M, 11.4, 6.9, "#7E84BE", "#4A78B8"); immeuble(L, repere([8.4, y, -23]), 7.6, 7.4, "#9A7EAE", "#5A5A9A"); immeuble(L, repere([-10.4, y, -22]), 7.0, 7.6, "#8A86B0", "#7A5A9A"); banc(L, repere(BANC_BAS), 3.0, "#C88446", H_BANC); arbre(L, [1.9, y, -14.4], 6.0, 0, { nu: true, tronc: "#5A4A5A", g: 1 }); for (let i = 0; i < 5; i++) B(L, [1.9 + Math.sin(i * 1.26) * 0.9, y + 0.1, -14.4 + Math.cos(i * 1.26) * 0.9], [1.0, 0.24, 0.24], "#A8B0D4", "pierre", null, [0, i * 1.26, 0]);
  lampadaire(L, [-3.3, y, -11.3], 1.35, 1, 4.4); B(L, [0, y + 0.55, -21.6], [12, 0.05, 0.05], "#4A5688", "metal"); for (const x of [-4.4, 3.9]) { B(L, [x, y + 0.34, -9.6], [1.7, 0.68, 0.8], "#B07A5A", "pierre"); for (let i = 0; i < 8; i++) S(L, [x + (alea(i) - 0.5) * 1.4, y + 0.8 + 0.2 * alea(i * 3), -9.6 + (alea(i * 5) - 0.5) * 0.6], [0.5, 0.46, 0.5], "#3E7A5E", "laine"); }
}
// ------------------------------------------------------------------ La cour, vue d'en bas
export const FEN_A: V3 = [3.15, 2.0, 0.1], FEN_R: V3 = [-3.15, 8.8, 0.1];
function cour(): ListeO {
  const L = liste(); bx(L, [0, -0.2, 2], [34, 0.4, 28], "#6A78B0", "pave", N, null, N, "sol"); immeuble(L, repere(IMM_A.p, IMM_A.ry), 8.4, 10.2, "#7A80BE", "#4A78B8"); immeuble(L, repere(IMM_R.p, IMM_R.ry), 8.4, 10.2, "#9A78AE", "#6A4A9A");
  // au fond : le porche, et derrière lui la rue et la vitrine
  for (const x of [-1.95, 1.95]) bx(L, [x, 2.6, -8.2], [1.7, 5.2, 0.8], "#66709E", "pierre", N, null, N, "porche"); bx(L, [0, 4.55, -8.2], [2.3, 1.3, 0.8], "#66709E", "pierre", N, null, N, "porche"); B(L, [0, 5.3, -8.2], [5.8, 0.2, 1.1], "#8A94C4", "pierre"); for (const x of [-1.12, 1.12]) B(L, [x, 1.95, -7.76], [0.16, 3.9, 0.14], "#A8B0DC", "pierre"); B(L, [0, 3.92, -7.76], [2.4, 0.18, 0.14], "#A8B0DC", "pierre");
  B(L, [0, 2.6, -13.4], [6, 5.2, 0.2], "#8E1F1A", "bois"); B(L, [0, 1.75, -13.25], [3.4, 1.9, 0.06], "#FFC468", "lum", null, N, 1.35); for (let i = 0; i < 4; i++) B(L, [0, 1.2 + i * 0.44, -13.2], [3.2, 0.05, 0.04], "#A8602A", "bois"); pq(L, [0, 3.4, -13.2], [3.9, 0.7], texEnseigne(), { lum: 1.1 });
  { const R = repere(IMM_R.p, IMM_R.ry), [x, y] = FEN_R; bx(L, [x, y - 1.82, 0.5], [2.1, 0.2, 1.0], "#E4E8F6", "pierre", N, R, N, "balcon"); B(L, [x, y - 1.2, 0.98], [2.06, 1.1, 0.1], "#C8D0F0", "tole", R); for (const q of [-1, 1]) B(L, [x + q * 1.0, y - 1.2, 0.5], [0.08, 1.1, 0.96], "#B0BAE4", "tole", R); B(L, [x, y - 0.62, 1.0], [2.2, 0.1, 0.18], "#F4F6FF", "bois", R); for (let i = 0; i < 9; i++) S(L, [x - 0.9 + i * 0.225, y - 0.62 + 0.08 * (i % 2), 1.14], [0.3, 0.3, 0.26], i % 3 ? "#3E8A66" : "#F28AA0", "laine", R); }
  banc(L, repere(BANC_COUR), 3.0, "#C88446", H_BANC); arbre(L, [2.9, 0, -2.2], 6.6, 0, { nu: true, tronc: "#5E4C5E", g: 0.4 }); for (let i = 0; i < 6; i++) B(L, [2.9 + Math.sin(i * 1.05) * 0.95, 0.12, -2.2 + Math.cos(i * 1.05) * 0.95], [1.0, 0.26, 0.26], "#A8B0D4", "pierre", null, [0, i * 1.05, 0]);
  lampadaire(L, [-2.7, 0, -1.1], 1.2, 1, 5.0);
  // de quoi garnir le sol : bacs de fleurs, pavés clairs, feuilles
  for (const [x, z] of [[-2.55, 3.0], [2.6, 2.6]] as const) { bx(L, [x, 0.3, z], [1.3, 0.6, 0.8], "#B07A5A", "pierre", N, null, N, "bac"); for (let i = 0; i < 9; i++) { S(L, [x + (alea(i) - 0.5) * 1.0, 0.72 + 0.22 * alea(i * 3), z + (alea(i * 5) - 0.5) * 0.5], [0.42, 0.4, 0.42], i % 2 ? "#3E8A66" : "#2F7A5A", "laine"); if (i % 3 === 0) S(L, [x + (alea(i * 7) - 0.5) * 1.0, 1.0 + 0.1 * alea(i), z + 0.22], [0.2, 0.2, 0.2], ["#F2F4FF", "#F28AA0", "#FFD36A"][i / 3], "laine"); } }
  for (let i = 0; i < 44; i++) B(L, [-3.6 + 7.2 * alea(i * 3), 0.008, 1.0 + 10.5 * alea(i * 5)], [0.55 + 0.3 * alea(i), 0.014, 0.42], ["#8894CA", "#5E6CA6", "#94A0D4"][i % 3], "pierre", null, [0, 0.1 * alea(i * 9), 0]); for (let i = 0; i < 22; i++) B(L, [-3.4 + 6.8 * alea(i * 13 + 1), 0.024, -1 + 8 * alea(i * 11)], [0.2, 0.014, 0.14], ["#D8893A", "#C8603A", "#E8B84A"][i % 3], "mat", null, [0, i, 0]);
  return L;
}
// ------------------------------------------------------------------ Le pied de l'immeuble
export const PORTE_L = 1.75, SONNETTE: V3 = [-1.42, 1.62, 0.16];
function porteLieu(): ListeO {
  const L = liste(), M = repere(FACADE.p, FACADE.ry), c = "#8E7EBE"; bx(L, [0, -0.2, 4], [34, 0.4, 26], "#6A78B0", "pave", N, null, N, "sol");
  // la façade percée : la porte est en x = 0 du repère
  const H0 = 3.6, w = PORTE_L / 2; bx(L, [-w - 2.4, 6, -0.2], [4.8, 12, 0.4], c, "platre", N, M, N, "facade"); bx(L, [w + 3, 6, -0.2], [6, 12, 0.4], c, "platre", N, M, N, "facade"); bx(L, [0, H0 + 4.2, -0.2], [PORTE_L, 8.4, 0.4], c, "platre", N, M, N, "facade"); B(L, [-w - 2.4, 0.45, 0.03], [4.8, 0.9, 0.08], nuance(c, 0.7), "pierre", M); B(L, [w + 3, 0.45, 0.03], [6, 0.9, 0.08], nuance(c, 0.7), "pierre", M);
  for (const x of [-w - 0.1, w + 0.1]) bx(L, [x, H0 / 2, 0.02], [0.24, H0, 0.56], "#FFF4E4", "pierre", N, M, N, "cadre"); bx(L, [0, H0 + 0.1, 0.02], [PORTE_L + 0.5, 0.26, 0.6], "#FFF4E4", "pierre", N, M, N, false); B(L, [0, H0 + 0.62, 0.05], [0.8, 0.52, 0.1], "#2F4E9A", "tole", M); pq(L, [0, H0 + 0.62, 0.11], [0.7, 0.44], texNom("12"), { M });
  // le hall éclairé
  bx(L, [0, 0.0, -1.6], [2.6, 0.08, 2.8], "#E8C08A", "carrelage", N, M, N, "sol2"); B(L, [0, 1.9, -3.0], [2.6, 3.9, 0.1], "#FFD58A", "platre", M); for (const q of [-1, 1]) B(L, [q * 1.3, 1.9, -1.7], [0.1, 3.9, 2.6], "#F2BC6E", "platre", M); B(L, [0, 3.7, -1.7], [2.6, 0.1, 2.6], "#FFE6B0", "sans", M); for (let i = 0; i < 6; i++) B(L, [0.55, 0.16 + i * 0.3, -1.9 - i * 0.2], [1.3, 0.3, 0.24], "#C8804A", "bois", M); B(L, [0, 0.07, 0.42], [2.3, 0.14, 0.8], "#B8B0DC", "pierre", M);
  // sonnettes, boîte aux lettres, plante, lampe de façade
  bx(L, [SONNETTE[0], SONNETTE[1], 0.05], [0.44, 0.82, 0.1], "#D8A83A", "metal", N, M, N, false); for (let i = 0; i < 4; i++) { B(L, [SONNETTE[0] - 0.08, SONNETTE[1] + 0.27 - i * 0.18, 0.11], [0.22, 0.1, 0.02], "#FFFDF4", "papier", M); Y(L, [SONNETTE[0] + 0.13, SONNETTE[1] + 0.27 - i * 0.18, 0.12], [0.1, 0.05, 0.1], i ? "#FFFFFF" : "#FFE08A", i ? "lisse" : "lum", M, [PI / 2, 0, 0], 1.5); }
  for (const x of [-3.1, 3.0]) { B(L, [x, 2.3, 0.05], [1.3, 1.9, 0.1], "#E4E8F6", "bois", M); B(L, [x, 2.3, 0.1], [1.1, 1.7, 0.05], "#26345F", "lisse", M); B(L, [x, 2.3, 0.14], [0.07, 1.7, 0.04], "#E4E8F6", "bois", M); B(L, [x, 6.3, 0.05], [1.3, 1.9, 0.1], "#E4E8F6", "bois", M); B(L, [x, 6.3, 0.1], [1.1, 1.7, 0.05], "#26345F", "lisse", M); } B(L, [0, 6.6, 0.05], [1.3, 1.9, 0.1], "#E4E8F6", "bois", M); B(L, [0, 6.6, 0.1], [1.1, 1.7, 0.05], "#FFC468", "lum", M, N, 1.1); B(L, [0, 6.6, 0.14], [0.07, 1.7, 0.04], "#E4E8F6", "bois", M);
  B(L, [-1.42, 3.0, 0.2], [0.14, 0.14, 0.4], "#3A3230", "metal", M); S(L, [-1.42, 2.86, 0.42], [0.34, 0.36, 0.34], "#FFE2A0", "lum", M, N, 1.7);
  const P = tr(M, [1.55, 0, 0.65]); cy(L, [0, 0.34, 0], [0.74, 0.68, 0.74], "#C86A4A", "beton", N, P, N, "pot"); for (let i = 0; i < 14; i++) S(L, [Math.sin(i * 2.4) * 0.3, 0.86 + 0.09 * i, Math.cos(i * 2.4) * 0.3], [0.5 - 0.02 * i, 0.4, 0.5 - 0.02 * i], i % 3 ? "#3E8A66" : "#57A878", "laine", P);
  // l'immeuble d'en face, au fond à gauche, et la cour derrière lui
  immeuble(L, repere([-5.2, 0, -8.5], 0.5), 9.5, 13.6, "#7A80BE", "#4A78B8"); immeuble(L, repere([-0.6, 0, -13], 0), 9, 13.6, "#6E78B4", "#5A5A9A"); arbre(L, [-3.1, 0, -4.2], 6.4, 0, { nu: true, tronc: "#5E4C5E", g: 2 }); banc(L, repere([-2.6, 0, -2.0], 0.7), 2.2, "#C88446", H_BANC);
  for (let i = 0; i < 30; i++) B(L, [-4 + 8 * alea(i * 3), 0.008, 1.4 + 6.5 * alea(i * 5)], [0.55 + 0.3 * alea(i), 0.014, 0.42], ["#8894CA", "#5E6CA6", "#94A0D4"][i % 3], "pierre", null, [0, 0.1 * alea(i * 9), 0]); for (let i = 0; i < 20; i++) B(L, [-3.6 + 7.2 * alea(i * 13 + 1), 0.024, 0.8 + 7 * alea(i * 11)], [0.2, 0.014, 0.14], ["#D8893A", "#C8603A", "#E8B84A"][i % 3], "mat", null, [0, i, 0]);
  return L;
}
void mc; void texArdoise;
export const fixe = memoLieu((ou) => (ou === "rue" ? rue() : ou === "ecole" ? ecole() : ou === "chambre" ? chambre() : ou === "cour" ? cour() : ou === "porte" ? porteLieu() : boutique()));
