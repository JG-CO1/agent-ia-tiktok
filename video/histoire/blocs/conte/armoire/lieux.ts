/** « Dans ma ville, quand ta mère cherche… » (humour-maman-trouve) — les décors fixes : le canyon de vêtements, la même armoire toute petite, la ville, l'île, l'observatoire, la maison. PUR. */
import { memoLieu } from "../atelier/Scene";
import { PI, alea, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { ALIEN, ARM, BOITE, COFFRE, H_BOITE, H_COFFRE, PULL_C, TENTE_C, TENTE_P } from "./histoire";
import { ROUGE, TISSUS, chaussette, cintre, coffre, filALinge, lePull, pile, pull, tee, tente } from "./objets";
import { affiche, arbre, banc, bx, cadre, canape,  commode, cy, etagere, fenetre, fondre, lampadaire, lit, liste, maison, mur, nuance, pancarte, plante, pq, repere, sol, sp, suspension, table, tapis, tasse, tube, type ListeO } from "./outils";
import { texAffiche, texBois, texEcossais, texEtiquette, texPanneau, texPapier, texTraits, type Motif } from "./toile";

const N = false as const;
const MOT: Motif[] = ["etoile", "sept", "rayures", "fraise", "coeur", "pois"];
/** Une falaise de linge : la pile, et des t-shirts mal pliés qui pendent devant. */
function falaise(L: ListeO, p: V3, ry: number, l: number, d: number, y0: number, y1: number, g: number, o: { tees?: Array<[number, number, number]>; detail?: boolean } = {}): void {
  const M = tr(null, p, [0, ry, 0]); pile(L, M, l, d, y0, y1, g, 0.5, o.detail ?? true);
  for (const [x, y, i] of o.tees ?? []) { const c = TISSUS[(i * 5 + 1) % 12]; tee(L, tr(M, [x, y, d / 2 + 0.16], [0, 0, 0.05 * Math.sin(i * 3)]), c, MOT[i % 6], c === "#F6E2B8" || c === "#D8D0C4" ? "#E8483A" : "#FFF6E0"); }
}
/** Au fond : piles lointaines, de plus en plus pâles, et les manteaux pendus à la tringle géante. */
function lointain(L: ListeO, y0: number, y1: number, ty: number): void {
  for (const [x, z, l, g] of [[-7.5, -9, 5, 3], [6.5, -10, 5, 9], [-3.4, -15, 4.4, 15], [4.6, -17, 4.2, 21], [0.4, -24, 4.4, 27], [-9, -20, 6, 33], [10, -21, 6, 39]]) falaise(L, [x, 0, z], 0.12 * Math.sin(g), l, 3, y0, y1 - 0.18 * Math.abs(z) + 3 * Math.sin(g), g, { detail: false });
  for (const z of [-7, -19]) { tube(L, [-14, ty, z], [14, ty, z], 0.8, "#C8843E", "bois"); for (let i = 0; i < 7; i++) { const x = -9 + i * 3.1 + 1.2 * alea(i + z), c = TISSUS[(i * 7 + (z === -7 ? 2 : 5)) % 12], M = tr(null, [x, ty - 1.6, z], [0, 0.5 * (alea(i * 3 + z) - 0.5), 0], 3.4); cintre(L, tr(M, [0, 0.12, 0]), 1); pull(L, M, c, nuance(c, 0.75), { bras: 0 }); } }
}
function canyon(L: ListeO): void {
  falaise(L, [-1.15, 0, -3.1], 0, 4.7, 3, -9, 36, 101, { tees: [[1.15, 25.4, 1], [-1.2, 21.6, 2], [1.0, 18.4, 0], [-1.05, 15.3, 3], [1.2, 11.6, 4], [-1.1, 8.0, 5], [0.9, 4.6, 7]] });
  falaise(L, [-5.6, 0, -1.7], 0.42, 4.2, 3, -9, 36, 211, { tees: [[0.5, 24, 6], [0.2, 19.6, 9], [0.6, 13, 8], [0.3, 7, 10]] });
  falaise(L, [5.0, 0, -1.7], -0.42, 4.2, 3, -9, 36, 307, { tees: [[-0.6, 22.2, 11], [-0.4, 16.6, 13], [-0.7, 10.2, 12], [-0.4, 5, 14]] });
  lointain(L, -14, 22, 30);
  for (const [x, y, z, r, a, b] of [[1.9, 11.2, -0.85, 0.16, "TAILLE", "XXXXL"], [-1.95, 5.9, -0.6, -0.14, "LAVAGE", "PEUT-ÊTRE"]] as Array<[number, number, number, number, string, string]>) { bx(L, [x, y, z], [1.9, 1.3, 0.06], "#FFFDF4", "papier", [0, 0, r], null, undefined, N); pq(L, [x, y, z + 0.036], [1.86, 1.26], texEtiquette(a, b), { r: [0, 0, r] }); tube(L, [x, y + 0.65, z], [x - 0.2, y + 2.4, z - 0.2], 0.05, "#FFF3D8"); }
}
function camp(L: ListeO): void {
  bx(L, [0, -0.2, 0], [24, 0.4, 24], "#A8283A", "laine", undefined, null, undefined, "sol"); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) pq(L, [i * 6, 0.012, j * 6 - 1], [6, 6], texEcossais("#A8303C", "#27406E", "#E8BE4E"), { r: [-PI / 2, 0, 0], rug: 0.98 });
  falaise(L, [-4.9, 0, -3.6], 0.5, 4.4, 3, 0, 15, 101, { tees: [[0.7, 5.6, 2], [-0.6, 8.6, 1], [1.0, 11.6, 3]] }); falaise(L, [5.6, 0, -4.2], -0.45, 4.4, 3, 0, 15, 307, { tees: [[-0.9, 6.9, 4], [0.3, 10.4, 0]] }); falaise(L, [-0.9, 0, -8.2], 0.1, 4.2, 3, 0, 5.2, 55, { tees: [[0.4, 4.4, 5]] });
  lointain(L, -1, 19, 17);
  // le fil à linge : et LE pull, juste derrière la tente
  const F0: V3 = [-3.4, 4.6, -3.0], F1: V3 = [4.6, 4.75, -3.2]; tube(L, F0, F1, 0.06, "#FFF3D8"); lePull(L, tr(null, PULL_C, [0, -0.08, 0.02], 1.08)); tee(L, tr(null, [-0.15, 4.5, -2.95], [0, 0.06, -0.03]), "#F6E2B8", "rayures", "#E8483A"); chaussette(L, tr(null, [0.92, 4.62, -2.95], [0, 0.4, 0.05], 1.1), "#8A4AB0", "#F2C84A"); chaussette(L, tr(null, [3.25, 4.66, -3.1], [0, 0.4, -0.05], 1.1), "#3E8E6A", "#FFF6E0"); tee(L, tr(null, [-1.95, 4.45, -2.98], [0, 0, 0.04]), "#E8483A", "etoile");
  tente(L, repere(TENTE_C, -0.12), undefined, "~tente"); for (let i = 0; i < 3; i++) bx(L, [2.95, 0.1 + i * 0.13, -0.75], [0.5 - 0.06 * i, 0.12, 0.36], ["#F2C84A", "#3E8E6A", "#E8483A"][i], "tole", [0, 0.3 * i, 0], null, undefined, N);
  // la boîte à chaussures du monsieur, sa réserve de bois : des cintres
  bx(L, [BOITE[0], H_BOITE / 2, BOITE[2]], [1.62, H_BOITE, 0.84], "#D9A05E", "papier", undefined, null, undefined, "boite"); bx(L, [BOITE[0], H_BOITE - 0.07, BOITE[2]], [1.7, 0.14, 0.92], "#C88A46", "papier", undefined, null, undefined, "boite"); pq(L, [BOITE[0], 0.205, BOITE[2] + 0.426], [1.6, 0.4], texTraits(), { rug: 0.95 });
  for (let i = 0; i < 7; i++) cintre(L, tr(null, [-2.85 + 0.05 * (i % 3), 0.12 + 0.1 * i, -0.9], [PI / 2 * (i % 2 ? 1 : -1) * 0 + 0.2, 0.5 + 0.2 * (i % 3), 0]), 1);
  // son abri : une chemise à carreaux tendue sur deux cintres
  const A = repere([-2.75, 0, -2.0], 0.55); for (const s of [-1, 1]) bx(L, [s * 0.5, 0.95, 0], [0.09, 2.15, 1.7], s > 0 ? "#3A6AA8" : "#2E5688", "tissu", [0, 0, s * 0.5], A, undefined, "~abri"); for (const s of [-1, 1]) bx(L, [s * 0.18, 1.86, 0.84], [0.42, 0.2, 0.12], "#FFFFFF", "tissu", [0, 0, s * -0.5], A, undefined, N); for (let i = 0; i < 4; i++) sp(L, [0, 1.6 - i * 0.36, 0.86 + 0.02 * i], [0.14, 0.14, 0.05], "#FFF6E0", "lisse", undefined, A);
}
// ------------------------------------------------------------------ La maison de Yanis
/** L'armoire, toute petite : EXACTEMENT les mêmes piles et les mêmes couleurs que le canyon (mêmes graines), dix fois moins grandes. */
export function armoire(L: ListeO, p: V3): void {
  const M = repere(p), c = "#C88A4E", w = 2.5, h = 4.0, d = 1.3; bx(L, [0, h / 2, -d + 0.05], [w, h, 0.1], nuance(c, 0.55), "bois", undefined, M, undefined, "armoire"); for (const s of [-1, 1]) bx(L, [s * (w / 2 - 0.05), h / 2, -d / 2], [0.1, h, d], c, "bois", undefined, M, undefined, "armoire"); for (const y of [0.1, h - 0.06]) bx(L, [0, y, -d / 2], [w, y < 1 ? 0.2 : 0.12, d], c, "bois", undefined, M, undefined, "armoire"); bx(L, [0, h + 0.1, -d / 2 + 0.03], [w + 0.24, 0.18, d + 0.16], nuance(c, 1.15), "bois", undefined, M, undefined, N); bx(L, [0, h + 0.3, 0.02], [1.3, 0.3, 0.1], nuance(c, 1.1), "bois", undefined, M, undefined, N); sp(L, [0, h + 0.36, 0.09], [0.24, 0.24, 0.08], "#F2C84A", "metal", undefined, M);
  const e = 0.155; pile(L, tr(M, [-0.87, 0.2, -0.72], [0, 0.0, 0], e), 4.0, 5.6, 0, 20.5, 101, 0.62); pile(L, tr(M, [0.87, 0.2, -0.72], [0, 0, 0], e), 4.0, 5.6, 0, 19.2, 307, 0.62); pile(L, tr(M, [0, 0.2, -0.86], [0, 0, 0], e), 6.4, 4.0, 0, 5.2, 55, 0.62);
  tube(L, pt(M, [-w / 2, 3.42, -0.66]), pt(M, [w / 2, 3.42, -0.66]), 0.08, "#C8CCD4", "metal"); for (const [x, i] of [[-0.98, 2], [-0.74, 1], [0.74, 4], [0.98, 0]]) tee(L, tr(M, [x, 3.3, -0.66], [0, 1.25, 0], 0.4), TISSUS[(i * 5 + 1) % 12], undefined);
  // deux battants grands ouverts contre le mur
  for (const s of [-1, 1]) { const B = tr(M, [s * w / 2, 0, 0.02], [0, s * 0.14, 0]); bx(L, [s * 0.62, h / 2, -0.02], [1.2, h - 0.1, 0.1], nuance(c, 1.06), "bois", undefined, B, undefined, "battant"); for (const y of [1.0, 2.9]) bx(L, [s * 0.62, y, 0.04], [0.84, 1.55, 0.05], nuance(c, 0.88), "bois", undefined, B, undefined, N); }
  filALinge(L, pt(M, [-1.1, 3.05, 0.02]), pt(M, [1.1, 3.05, 0.02]), 0, 0, 1, 0.05);
}
function chambre(L: ListeO, fin: boolean): void {
  sol(L, 0, 1.5, 12, 10, "#C8905A"); mur(L, [-5.2, -1.95], [5.2, -1.95], 10.9, { c: "#5AA8B8", soubassement: { h: 1.3, c: "#F2E8D2", k: "bois" }, plinthe: "#F2E8D2" });
  for (let i = -2; i <= 2; i++) for (const y of [3.75, 8.55]) pq(L, [i * 2.1, y, -1.79], [2.1, 4.8], texPapier("#58A6B8", "#6CB6C6", "raie"), { rug: 0.95 });
  tapis(L, [0.1, 0, 1.0], [4.6, 3.0], "#F2B84A", "#E8653A"); lit(L, repere([-3.55, 0, 0.1], 0), [1.9, 3.4], "#7A4A2A", "#F2ECE0", "#E8653A"); fenetre(L, [-2.75, 3.15, -1.76], 0, 1.7, 1.9, { dehors: "#BFE6FF", lum: 1.5, rideau: "#F2D27A" });
  affiche(L, [-0.98, 3.95, -1.76], 0, [0.8, 1.1], texAffiche(), 0.03); etagere(L, repere([3.35, 0, -1.4], 0), [1.4, 3.0, 0.6], 9, "#A8703E"); bx(L, [3.35, 3.2, -1.4], [0.7, 0.4, 0.5], "#D9A05E", "papier", undefined, null, undefined, N); suspension(L, [-1.7, 4.7, 0.2], 10.9, "#E8653A", 1);
  sp(L, [-1.95, 0.22, 1.9], [0.44, 0.44, 0.44], "#E8483A", "lisse"); for (const s of [-1, 1]) bx(L, [-2.3 + 0.2 * s, 0.08, 1.1 + 0.15 * s], [0.22, 0.16, 0.5], s > 0 ? "#2E8AD8" : "#E8483A", "cuir", [0, 0.4 * s, 0], null, undefined, N);
  armoire(L, ARM); lePull(L, tr(null, [ARM[0], 2.52, ARM[2] - 0.5], undefined, 0.8));
  if (!fin) tente(L, repere(TENTE_P, -0.14, 0.62), undefined, "~tente");
}
function cuisine(L: ListeO): void {
  sol(L, 0, 1, 12, 10, "#E8D6B4", "carrelage"); mur(L, [-5, -2.4], [5, -2.4], 10.7, { c: "#F2B45A", soubassement: { h: 1.5, c: "#5AA89A", k: "carrelage" }, plinthe: "#3A7A70" }); for (let i = -2; i <= 2; i++) for (const y of [3.85, 8.45]) pq(L, [i * 2.1, y, -2.235], [2.1, 4.6], texPapier("#F2B45A", "#F6C67A", "fleur"), { rug: 0.95 });
  // meubles bas, four, évier ; meubles hauts
  for (const [x, w, c] of [[-3.1, 1.5, "#FFF3DC"], [-1.6, 1.4, "#FFF3DC"], [2.9, 1.7, "#FFF3DC"]] as Array<[number, number, string]>) { bx(L, [x, 0.72, -1.85], [w, 1.44, 0.9], c, "bois", undefined, null, undefined, "meuble"); bx(L, [x, 0.74, -1.39], [w - 0.16, 1.1, 0.05], nuance(c, 0.94), "bois", undefined, null, undefined, N); sp(L, [x + w * 0.32, 0.95, -1.34], [0.1, 0.1, 0.1], "#C89A3A", "metal"); }
  bx(L, [0.05, 0.72, -1.85], [1.8, 1.44, 0.92], "#E8ECEE", "tole", undefined, null, undefined, "four"); bx(L, [0.05, 0.66, -1.38], [1.4, 0.8, 0.05], "#2A2E38", "lisse", undefined, null, undefined, N); bx(L, [0.05, 1.12, -1.33], [1.3, 0.07, 0.07], "#C8CCD4", "metal", undefined, null, undefined, N); bx(L, [0, 1.5, -1.85], [7.8, 0.12, 1.02], "#8A5A34", "bois", undefined, null, undefined, "plan");
  cy(L, [0.4, 1.86, -1.85], [0.72, 0.58, 0.72], "#E8483A", "lisse", undefined, null, undefined, N); cy(L, [0.4, 2.18, -1.85], [0.76, 0.07, 0.76], nuance("#E8483A", 0.8), "lisse", undefined, null, undefined, N); sp(L, [0.4, 2.27, -1.85], [0.14, 0.14, 0.14], "#2A2E38", "lisse"); cy(L, [-0.45, 1.68, -1.8], [0.5, 0.2, 0.5], "#3A4250", "metal", undefined, null, undefined, N);
  fenetre(L, [-2.35, 3.35, -2.2], 0, 1.9, 1.8, { dehors: "#FFE2A8", lum: 1.5, rideau: "#E8653A" }); etagere(L, repere([2.55, 2.55, -2.05], 0), [2.2, 1.7, 0.5], 4, "#A8703E", 2, 0.7); suspension(L, [0.9, 4.25, -0.4], 10.7, ROUGE, 1); plante(L, [-3.45, 1.55, -1.75], 0.8, 0, "#2E7AC8", 3); for (let i = 0; i < 4; i++) tasse(L, [2.2 + i * 0.32, 1.56, -1.7], ["#E8483A", "#5AB8C8", "#F2C84A", "#FFFFFF"][i]);
  // la table : le linge plié, bien droit
  table(L, repere([1.75, 0, 0.15], 0), [1.7, 1.18, 1.1], "#B87A42"); pile(L, tr(null, [1.45, 1.18, 0.15], [0, 0.1, 0], 0.22), 3.6, 3.4, 0, 4.4, 14, 0.62); pile(L, tr(null, [2.22, 1.18, 0.12], [0, -0.1, 0], 0.22), 2.4, 3.2, 0, 2.6, 71, 0.62); cadre(L, [0.95, 3.95, -2.22], 0, [0.7, 0.7], texPanneau({ lignes: ["TOUT", "EST LÀ"], fond: "#FFF6E0", encre: "#B8262E", ratio: 1 }), "#8A5A34", -0.03);
}
/** Le salon en désordre, la baie grande ouverte, l'immeuble d'en face. */
function salon(L: ListeO): void {
  sol(L, 0, 1, 12, 9.5, "#A8683A"); /* devant, jusque sous la caméra : on voyait le bord du plancher à 57,9 s */ sol(L, 0, 8.25, 12, 5, "#A8683A"); mur(L, [-5.2, -2.7], [5.2, -2.7], 11.6, { c: "#D86A5A", plinthe: "#FFF3DC", ouv: [{ d: 3.5, l: 3.5, h: 4.4, y: 0.55 }], cadre: "#FFF3DC" }); for (const [x, w] of [[-3.45, 3.4], [3.5, 3.3]]) for (const y of [3.3, 8.9]) pq(L, [x, y, -2.535], [w, 5.6], texPapier("#D86A5A", "#E07E6E", "losange"), { rug: 0.95 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [0.05 + s * (1.98 + 0.16 * i), 2.75, -2.44 + 0.05 * (i % 2)], [0.2, 4.7, 0.1], i % 2 ? "#F2E2B8" : "#FFF3D4", "tissu", undefined, null, undefined, N); tube(L, [-2.7, 5.15, -2.42], [2.8, 5.15, -2.42], 0.09, "#8A6A3A", "metal");
  tapis(L, [0.3, 0, 0.9], [4.4, 3.0], "#2E5E8A", "#F2C84A", 0.14); canape(L, repere([2.75, 0, -1.55], -0.14), 2.7, "#3E8E8A", undefined, []); for (const [x, y, z, r, c] of [[-2.55, 0.2, 2.0, 0.5, "#F2C84A"], [1.95, 0.24, -0.35, 1.2, "#E8653A"], [2.7, 1.2, -1.5, 0.2, "#F27FA0"]] as Array<[number, number, number, number, string]>) bx(L, [x, y, z], [0.72, 0.28, 0.7], c, "laine", [0.2, r, 0.1], null, undefined, N);
  commode(L, repere([-3.4, 0, -1.9], 0.1), [1.6, 1.5, 0.8], "#8A5232"); for (const [y, z] of [[0.55, 0.42], [1.05, 0.62]]) { bx(L, [-3.33, y, -1.9 + z], [1.3, 0.34, 0.75], "#A8683E", "bois", [0, 0.1, 0], null, undefined, N); for (let i = 0; i < 5; i++) bx(L, [-3.8 + i * 0.23, y + 0.22, -1.72 + z + 0.06 * (i % 2)], [0.3, 0.24, 0.42], TISSUS[(i * 5 + 2) % 12], "tissu", [0.3 * alea(i), i, 0.4 * (alea(i * 3) - 0.5)], null, undefined, N); }
  for (let i = 0; i < 15; i++) { const x = -2.7 + 5.2 * alea(i * 3 + 1), z = 1.75 + 1.3 * alea(i * 7 + 2); if (i % 3 === 0) bx(L, [x, 0.08, z], [0.42, 0.09, 0.32], TISSUS[(i * 5) % 12], "papier", [0, i, 0], null, undefined, N); else if (i % 3 === 1) bx(L, [x, 0.09, z], [0.6, 0.13, 0.42], TISSUS[(i * 7) % 12], "tissu", [0, i * 1.3, 0.05], null, undefined, N); else bx(L, [x, 0.06, z], [0.3, 0.015, 0.4], "#FFFDF4", "papier", [0, i, 0], null, undefined, N); }
  // la table du petit-déjeuner
  table(L, repere([-2.45, 0, -0.35], 0), [1.35, 1.12, 1.3], "#C8843E"); cy(L, [-2.2, 1.24, -0.1], [0.46, 0.2, 0.46], "#5AB8C8", "lisse", undefined, null, undefined, N); cy(L, [-2.2, 1.345, -0.1], [0.4, 0.02, 0.4], "#FFF6E0", "lisse", undefined, null, undefined, N); bx(L, [-2.75, 1.5, -0.6], [0.44, 0.72, 0.22], "#F2C84A", "papier", [0, 0.2, 0], null, undefined, N); sp(L, [-2.75, 1.52, -0.48], [0.22, 0.22, 0.03], "#E8483A", "mat"); tasse(L, [-2.6, 1.12, 0.12], "#E8483A");
  cadre(L, [-3.1, 3.7, -2.52], 0, [0.66, 0.9], texAffiche(), "#8A5A34", 0.09); plante(L, [3.6, 0, 0.3], 1.7, 0, "#F2C84A", 5);
  fondre(L, facadeEnFace(-13, 0.6)); bx(L, [0, -0.6, -9], [40, 0.4, 13], "#8A8E9A", "pave", undefined, null, undefined, N);
}
/** L'immeuble d'en face (fenêtres noires : les gens et les volets sont dans les acteurs et les effets). */
export const FEN = { nx: 3, ny: 5, dx: 2.15, dy: 2.75, y0: 1.75, l: 1.25, h: 1.55 };
export const fenetreP = (i: number, z = 0): V3 => [((i % FEN.nx) - (FEN.nx - 1) / 2) * FEN.dx, FEN.y0 + Math.floor(i / FEN.nx) * FEN.dy, z];
function facadeEnFace(z: number, e = 1): ListeO {
  const L = liste(), M = tr(null, [0.1, -0.6, z], undefined, e * 1.55); bx(L, [0, 7.4, -0.9], [8.6, 14.8, 1.6], "#F2C890", "platre", undefined, M, undefined, N); for (let i = 0; i < 15; i++) { const p = fenetreP(i); bx(L, [p[0], p[1], -0.09], [FEN.l + 0.2, FEN.h + 0.2, 0.06], "#FFF6E4", "bois", undefined, M, undefined, N); bx(L, [p[0], p[1], -0.05], [FEN.l, FEN.h, 0.05], "#5A4A6A", "mat", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [p[0] + s * 0.92, p[1], 0], [0.5, FEN.h, 0.08], "#3E8E8A", "bois", undefined, M, undefined, N);
    const s = alea(i * 3), sk = ["#F2C8A6", "#8A5636", "#D8A078", "#5A3A28"][i % 4]; bx(L, [p[0] + 0.2 * (s - 0.5), p[1] - 0.05, 0.14], [0.5, 0.5, 0.4], sk, "peau", undefined, M, undefined, N); bx(L, [p[0] + 0.2 * (s - 0.5), p[1] + 0.24, 0.12], [0.54, 0.16, 0.46], ["#2A1C14", "#C8742A", "#D8D4CC"][i % 3], "mat", undefined, M, undefined, N); bx(L, [p[0] + 0.2 * (s - 0.5), p[1] - 0.5, 0.12], [0.8, 0.42, 0.34], TISSUS[(i * 5 + 3) % 12], "tissu", undefined, M, undefined, N); } return L;
}
function facade(L: ListeO): void {
  const w = 7.6, h = 17, F = "#F0B878"; for (let j = 0; j <= FEN.ny; j++) bx(L, [0, FEN.y0 + (j - 0.5) * FEN.dy, -0.35], [w, FEN.dy - FEN.h, 0.7], F, "platre", undefined, null, undefined, "mur"); for (let i = 0; i <= FEN.nx; i++) bx(L, [(i - FEN.nx / 2) * FEN.dx, h / 2, -0.35], [FEN.dx - FEN.l, h, 0.68], F, "platre", undefined, null, undefined, "mur"); for (const s of [-1, 1]) bx(L, [s * 5.4, h / 2 - 1, -2.4], [3.4, h, 4], s > 0 ? "#D86A5A" : "#6AA8B8", "platre", undefined, null, undefined, "mur"); bx(L, [0, 7, -2.4], [w, 15, 0.2], "#4A3458", "platre", undefined, null, undefined, "mur");
  for (let i = 0; i < FEN.nx * FEN.ny; i++) { const p = fenetreP(i); bx(L, [p[0], p[1] - FEN.h / 2 - 0.03, 0.12], [FEN.l + 0.3, 0.13, 0.44], "#FFF6E4", "pierre", undefined, null, undefined, "appui"); bx(L, [p[0], p[1] + FEN.h / 2 + 0.05, 0.04], [FEN.l + 0.26, 0.14, 0.2], "#FFF6E4", "pierre", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [p[0] + s * (FEN.l / 2 + 0.04), p[1], 0.03], [0.1, FEN.h, 0.14], "#FFF6E4", "bois", undefined, null, undefined, N); if (i % 4 === 1) { bx(L, [p[0], p[1] - FEN.h / 2 + 0.12, 0.36], [1.0, 0.2, 0.2], "#B85A3A", "beton", undefined, null, undefined, N); for (let k = 0; k < 6; k++) sp(L, [p[0] - 0.42 + k * 0.17, p[1] - FEN.h / 2 + 0.3, 0.38], [0.16, 0.16, 0.16], k % 2 ? "#F27FA0" : "#E8283C", "mat"); } }
  for (let i = 0; i < 2; i++) filALinge(L, [-3.5, 2.95 + i * 5.5, 0.62], [3.5, 3.1 + i * 5.5, 0.62], 0, 0, i, 0.2); for (let j = 0; j < 5; j++) bx(L, [0, FEN.y0 + (j - 0.5) * FEN.dy, 0.02], [w, 0.1, 0.12], "#D8965A", "pierre", undefined, null, undefined, N);
}
// ------------------------------------------------------------------ La ville
function rueBase(L: ListeO): void {
  sol(L, 0, -2, 34, 34, "#C8B8A8", "pave"); for (const s of [-1, 1]) bx(L, [s * 4.6, 0.09, -4], [2.2, 0.18, 26], "#E0D4C4", "pierre", undefined, null, undefined, "trottoir");
  const G: Array<[number, string, string, string]> = [[-1.6, "#F2B45A", "#B84A3A", "#3E8E8A"], [-7.2, "#E8786A", "#5A4A6A", "#FFF3DC"], [-12.8, "#8AC0B0", "#B84A3A", "#E8653A"]], D: Array<[number, string, string, string]> = [[-2.2, "#8AB8D8", "#A8483A", "#F2C84A"], [-7.8, "#F2D08A", "#6A4A5A", "#D8485A"], [-13.4, "#D89AB8", "#A8483A", "#5AA89A"]];
  for (const [z, c, t, v] of G) maison(L, tr(null, [-5.6, 0, z], [0, PI / 2 - 0.14, 0]), { l: 5.3, h: 7.2, p: 4, c, toit: t, volets: v, porte: nuance(v, 0.8) }); for (const [z, c, t, v] of D) maison(L, tr(null, [5.7, 0, z], [0, -PI / 2 + 0.14, 0]), { l: 5.3, h: 7.6, p: 4, c, toit: t, volets: v, porte: nuance(v, 0.8) });
  maison(L, repere([-0.4, 0, -17], 0), { l: 7.4, h: 9.4, p: 5, c: "#F2E0C0", toit: "#4A7A9A", volets: "#E8653A", porte: "#B8262E" }); lampadaire(L, [-3.75, 0.18, 0.6], PI / 2, 0); lampadaire(L, [3.85, 0.18, -5.4], -PI / 2, 0); arbre(L, [3.9, 0.18, -9.6], 5.4, 0, { c: "#5AA84A", g: 2 }); arbre(L, [-3.95, 0.18, -10.4], 5.0, 0, { c: "#6AB04A", g: 5 });
}
export const FONT: V3 = [0.35, 0, -1.9];
function rue(L: ListeO): void {
  rueBase(L); const P = FONT; cy(L, [P[0], 0.3, P[2]], [3.0, 0.6, 3.0], "#D8CCBC", "pierre", undefined, null, undefined, "fontaine"); cy(L, [P[0], 0.63, P[2]], [3.2, 0.12, 3.2], "#EDE2D2", "pierre", undefined, null, undefined, "fontaine"); cy(L, [P[0], 0.68, P[2]], [2.66, 0.04, 2.66], "#5AB8D8", "lisse", undefined, null, undefined, N); cy(L, [P[0], 1.2, P[2]], [0.46, 1.2, 0.46], "#D8CCBC", "pierre", undefined, null, undefined, "fontaine"); cy(L, [P[0], 1.82, P[2]], [1.5, 0.16, 1.5], "#EDE2D2", "pierre", undefined, null, undefined, "fontaine"); cy(L, [P[0], 1.9, P[2]], [1.3, 0.05, 1.3], "#5AB8D8", "lisse", undefined, null, undefined, N); cy(L, [P[0], 2.1, P[2]], [0.24, 0.5, 0.24], "#D8CCBC", "pierre", undefined, null, undefined, N);
  // enseignes
  for (const [x, z, r, l] of [[-5.05, -1.5, PI / 2 - 0.14, "BOULANGERIE"], [5.1, -2.2, -PI / 2 + 0.14, "COIFFEUR"]] as Array<[number, number, number, string]>) { const M = tr(null, [x, 3.72, z], [0, r, 0]); bx(L, [0, 0, 0], [4.4, 0.72, 0.16], "#8A2E3E", "bois", undefined, M, undefined, N); pq(L, [0, 0, 0.09], [4.3, 0.64], texBois([l], 0.15, "#FFE9B0", "#8A2E3E"), { M }); }
  pancarte(L, [-2.3, 0, -4.2], 0.12, [1.9, 0.62], texPanneau({ lignes: ["RUE DES MAMANS"], fond: "#2E4E9A", encre: "#FFFFFF", bord: "#FFFFFF", ratio: 0.33, neuf: true }), 4.25); banc(L, repere([3.3, 0.18, -4.0], -0.9), 2.0);
  // le marchand de crêpes
  const C = repere([2.05, 0, -0.35], -0.35); bx(L, [0, 0.55, 0], [1.5, 1.1, 0.8], "#E8653A", "bois", undefined, C, undefined, "etal"); bx(L, [0, 1.13, 0], [1.64, 0.1, 0.94], "#FFF3DC", "bois", undefined, C, undefined, "etal"); cy(L, [-0.1, 1.22, 0], [0.7, 0.09, 0.7], "#2A2E38", "metal", undefined, C, undefined, N); pq(L, [0, 0.6, 0.41], [1.3, 0.46], texBois(["CRÊPES"], 0.35, "#FFF3DC", "#B8402A"), { M: C });
}
function place(L: ListeO): void {
  rueBase(L); bx(L, [0, 0.5, -3.9], [6.6, 1.0, 1.7], "#E0D4C4", "pierre", undefined, null, undefined, "estrade"); bx(L, [0, 0.98, -3.9], [6.7, 0.08, 1.8], "#F2E8DA", "pierre", undefined, null, undefined, "estrade");
  for (const s of [-1, 1]) cy(L, [s * 3.3, 3.2, -4.9], [0.16, 6.4, 0.16], "#8A5A34", "bois", undefined, null, undefined, N); bx(L, [0, 5.75, -4.9], [6.5, 1.1, 0.06], "#D8232F", "tissu", undefined, null, undefined, N); pq(L, [0, 5.75, -4.86], [6.3, 1.0], texPanneau({ lignes: ["ELLES TROUVENT TOUT"], fond: "#D8232F", encre: "#FFF3DC", bord: "#FFF3DC", ratio: 0.16, neuf: true }), {}); for (let i = 0; i < 13; i++) bx(L, [-3.2 + i * 0.53, 4.98 - 0.1 * Math.sin((i / 12) * PI), -4.8], [0.34, 0.34, 0.04], ["#F2C84A", "#FFFFFF", "#5AB8C8"][i % 3], "tissu", [0, 0, PI / 4], null, undefined, N);
}
/** L'immeuble vu en coupe : deux colonnes, trois étages (le bas passe sous les sous-titres). */
export const PIECE = { l: 3.05, h: 3.3 };
export const pieceP = (i: number): V3 => [(i % 2 ? 1 : -1) * 1.6, 3.55 * (2 - Math.floor(i / 2)), 0];
const PEINT: Array<[string, string, "losange" | "pois" | "fleur" | "raie"]> = [["#E8A04A", "#F0B468", "pois"], ["#5AA8B8", "#70B8C8", "raie"], ["#D8707A", "#E48A92", "fleur"], ["#7AA85A", "#90BA72", "losange"], ["#8A78B8", "#9E8EC8", "pois"], ["#E8C05A", "#F2D07A", "raie"]];
function coupe(L: ListeO): void {
  for (let i = 0; i < 6; i++) { const p = pieceP(i), [a, b, g] = PEINT[i]; bx(L, [p[0], p[1] + PIECE.h / 2, -1.5], [PIECE.l, PIECE.h, 0.12], a, "platre", undefined, null, undefined, "mur"); pq(L, [p[0], p[1] + PIECE.h / 2, -1.432], [PIECE.l, PIECE.h], texPapier(a, b, g), { rug: 0.95 }); bx(L, [p[0], p[1] - 0.12, -0.3], [PIECE.l + 0.12, 0.24, 2.5], "#A8683A", "parquet", undefined, null, undefined, "sol"); suspension(L, [p[0] - 0.75, p[1] + 2.75, -0.4], p[1] + PIECE.h, PEINT[(i + 2) % 6][0], 1);
    if (i % 3 === 0) fenetre(L, [p[0] - 0.85, p[1] + 1.95, -1.36], 0, 0.8, 1.0, { dehors: "#FFD98A", lum: 1.3, rideau: "#FFF3DC" }); else if (i % 3 === 1) cadre(L, [p[0] - 0.8, p[1] + 2.1, -1.4], 0, [0.7, 0.55], texAffiche(), "#8A5A34"); else etagere(L, repere([p[0] - 1.0, p[1], -1.15], 0), [0.8, 2.0, 0.45], i, "#A8703E", 3); }
  for (const x of [-3.22, 0, 3.22]) bx(L, [x, 5.3, -0.3], [0.24, 11.2, 2.6], "#B8604A", "brique", undefined, null, undefined, "mur"); bx(L, [0, 10.75, -0.3], [6.9, 0.3, 2.8], "#7A3E3A", "beton", undefined, null, undefined, "toit"); for (const s of [-1, 1]) bx(L, [s * 1.85, 11.6, -0.3], [4.3, 0.22, 2.9], "#8A4A42", "beton", [0, 0, -s * 0.42], null, undefined, N); bx(L, [2.1, 12.3, -0.8], [0.6, 1.6, 0.6], "#A85A42", "brique", undefined, null, undefined, N); sol(L, 0, -2, 40, 30, "#8A9A6A", "herbe", -0.25); for (const s of [-1, 1]) maison(L, repere([s * 8.4, -0.2, -5], -s * 0.2), { l: 6, h: 8, p: 4, c: s > 0 ? "#D89A7A" : "#8AA8C8", toit: "#6A4A5A", volets: "#FFF3DC", lum: (k) => (k % 2 ? 0.7 : 0.4) });
}
// ------------------------------------------------------------------ L'île, l'observatoire
export const PERCH: V3 = [1.74, 0.02, -1.2], BARQUE: V3 = [-3.35, 0.02, 2.2];
export const TROUS: Array<[number, number]> = [[-1.9, -1.4], [-0.35, -2.3], [2.75, 0.9], [-2.9, 0.35], [2.6, -2.6], [0.9, -3.4]];
function ile(L: ListeO): void {
  bx(L, [0, -0.36, -20], [160, 0.3, 110], "#2E9AB8", "lisse", undefined, null, undefined, "mer"); cy(L, [0, -0.2, -0.6], [12.6, 0.4, 9.6], "#F2D08A", "neige", undefined, null, undefined, "sol"); cy(L, [0, -0.24, -0.6], [13.6, 0.3, 10.6], "#D8B06A", "neige", undefined, null, undefined, N); bx(L, [COFFRE[0], COFFRE[1] / 2 - 0.05, COFFRE[2] - 0.1], [2.1, COFFRE[1] + 0.1, 1.5], "#F2D08A", "neige", undefined, null, undefined, "sol"); bx(L, [COFFRE[0], 0.05, COFFRE[2]], [2.9, 0.14, 2.2], "#EEC97E", "neige", [0, 0.2, 0], null, undefined, "sol");
  coffre(L, repere([COFFRE[0], COFFRE[1], COFFRE[2]], -0.12), H_COFFRE);
  for (const [i, [x, z]] of TROUS.entries()) { cy(L, [x, 0.012, z], [0.95, 0.03, 0.75], "#8A5E34", "neige", undefined, null, undefined, N); cy(L, [x, 0.03, z], [0.66, 0.03, 0.5], "#3E2816", "mat", undefined, null, undefined, N); for (let k = 0; k < 5; k++) sp(L, [x + 0.62 * Math.cos(k * 0.6 + i), 0.08, z - 0.35 + 0.25 * Math.sin(k + i)], [0.4, 0.26, 0.34], "#E8C27A", "neige"); if (i % 2 === 0) { cy(L, [x + 0.2, 0.72, z - 0.35], [0.08, 1.4, 0.08], "#A8703E", "bois", [0.1, 0, 0.18], null, undefined, N); bx(L, [x + 0.08, 1.44, z - 0.28], [0.34, 0.08, 0.08], "#A8703E", "bois", [0, 0, 0.18], null, undefined, N); bx(L, [x + 0.32, 0.16, z - 0.42], [0.34, 0.42, 0.06], "#8A90A0", "metal", [0.1, 0, 0.18], null, undefined, N); } }
  for (const [x, z, h, g] of [[-2.5, -2.9, 5.4, 0.3], [3.3, -1.7, 6.2, -0.28]]) { let p: V3 = [x, 0, z]; for (let i = 0; i < 8; i++) { const q: V3 = [x + g * (i + 1) * (i + 1) * 0.045 * 1.1, (h * (i + 1)) / 8, z]; tube(L, p, q, 0.36 - 0.02 * i, i % 2 ? "#A8743E" : "#8E5E30", "bois"); p = q; } for (let i = 0; i < 8; i++) { const a = i * 0.785, M = tr(null, p, [0, a, 0]); for (let k = 0; k < 4; k++) bx(L, [0, 0.2 - 0.11 * k * k, 0.36 + 0.46 * k], [0.5 - 0.09 * k, 0.07, 0.56], k % 2 ? "#3E9A4A" : "#56B45A", "herbe", [0.12 + 0.24 * k, 0, 0], M, undefined, N); } for (let i = 0; i < 3; i++) sp(L, [p[0] + 0.24 * Math.cos(i * 2.1), p[1] - 0.18, p[2] + 0.24 * Math.sin(i * 2.1)], [0.32, 0.34, 0.32], "#7A4A26", "laine"); }
  for (const [x, z, s] of [[-26, -60, 1], [18, -70, 1.5]]) { cy(L, [x, 0.2, z], [16 * s, 1.4, 8], "#D8B47A", "neige", undefined, null, undefined, N); for (let i = 0; i < 4; i++) sp(L, [x - 4 * s + i * 2.7 * s, 2.4, z], [5 * s, 5 * s, 4], "#4A8A5A", "herbe"); }
  for (let i = 0; i < 10; i++) sp(L, [-4.6 + 9.3 * alea(i * 3), 0.06, 2.2 + 1.3 * alea(i * 5)], [0.18, 0.1, 0.16], ["#FFF3DC", "#F2A08A", "#E8D8C0"][i % 3], "lisse"); pancarte(L, [-1.0, 0, -2.75], 0.1, [1.34, 0.52], texBois(["PAS ICI"], 0.39), 1.45);
}
/** Bloc oculaire du télescope, trois lunettes : une par savant. */
export const OCUL: V3 = [0.1, 3.62, -2.0];
export const OEIL: V3[] = [[-0.76, 2.28, -1.72], [0.12, 2.3, -2.62], [1.0, 2.28, -1.72]];
/** Vers où regarde chaque savant (lacet) : les trois visages convergent, on les voit tous. */
export const OEIL_RY = [0.85, 0, -0.85];
function dome(L: ListeO): void {
  sol(L, 0, 0, 16, 14, "#6A6E8A", "beton"); cy(L, [0, 0.015, -1.4], [6.4, 0.03, 6.4], "#4A5078", "beton", undefined, null, undefined, N); cy(L, [0, 0.03, -1.4], [5.9, 0.03, 5.9], "#7A80A8", "beton", undefined, null, undefined, N);
  const R = 6.6; for (let i = 0; i <= 14; i++) { const a = PI * (i / 14), x = R * Math.cos(a), z = -1.2 - R * 0.86 * Math.sin(a), ry = Math.atan2(-x, -(z + 1.2)), M = tr(null, [x, 0, z], [0, ry, 0]); bx(L, [0, 1.7, 0], [1.62, 3.4, 0.25], i % 2 ? "#3E4674" : "#475082", "tole", undefined, M, undefined, "mur"); bx(L, [0, 3.45, 0.06], [1.62, 0.16, 0.36], "#8A90B8", "metal", undefined, M, undefined, N); if (i !== 5 && i !== 6) { for (let k = 0; k < 4; k++) { const b = 0.2 + k * 0.32, c = b + 0.32, r0 = R * Math.cos(b * 0.98), y0 = 3.5 + 4.6 * Math.sin(b), y1 = 3.5 + 4.6 * Math.sin(c), r1 = R * Math.cos(c * 0.98), f0 = r0 / R, f1 = r1 / R; bx(L, [0, (y0 + y1) / 2 - 0.4, (R - (r0 + r1) / 2) * 0.96], [1.62 * (f0 + f1) / 2 + 0.06, Math.hypot(y1 - y0, r0 - r1) + 0.1, 0.18], (i + k) % 2 ? "#343C68" : "#3E4674", "tole", [Math.atan2(r0 - r1, y1 - y0), 0, 0], M, undefined, N); } } }
  // le télescope géant : il vise la fente du dôme
  const O = OCUL, V: V3 = [-0.62, 0.66, -0.52]; const P = (k: number): V3 => [O[0] + V[0] * k, O[1] + V[1] * k, O[2] - 0.35 + V[2] * k]; for (const [a, b, e, c] of [[-0.2, 1.9, 0.9, "#E8ECF4"], [1.9, 2.15, 1.2, OR_], [2.15, 4.6, 1.3, "#D8DEEA"], [4.6, 4.85, 1.62, OR_], [4.85, 7.4, 1.75, "#E8ECF4"], [7.4, 7.75, 2.1, OR_]] as Array<[number, number, number, string]>) tube(L, P(a), P(b), e, c, c === OR_ ? "metal" : "tole");
  bx(L, [O[0], O[1], O[2]], [1.15, 0.5, 0.62], "#2A3050", "tole", undefined, null, undefined, "bloc oculaire"); OEIL.forEach((q, i) => { const a = OEIL_RY[i], b: V3 = [q[0] + 0.32 * Math.sin(a), q[1], q[2] + 0.32 * Math.cos(a)], h: V3 = [b[0] * 0.75 + O[0] * 0.25, O[1] - 0.2, b[2] * 0.5 + O[2] * 0.5]; tube(L, h, b, 0.13, "#C8CCD8", "metal"); sp(L, b, [0.17, 0.17, 0.17], "#C8CCD8", "metal"); tube(L, b, q, 0.17, "#22283E", "lisse"); });
  // fourche et socle derrière
  for (const s of [-1, 1]) bx(L, [O[0] + s * 1.25, 2.4, -4.1], [0.34, 4.8, 0.7], "#5A629A", "tole", [0.1, 0, 0], null, undefined, N); cy(L, [O[0], 0.4, -4.2], [3.2, 0.8, 2.2], "#5A629A", "tole", undefined, null, undefined, "socle");
  // consoles, écran, tasses de café, potelets de la file
  const E = tr(null, [2.95, 0, -3.3], [0, -0.55, 0]); bx(L, [0, 0.75, 0], [1.9, 1.5, 0.7], "#4A5288", "tole", undefined, E, undefined, "console"); bx(L, [0, 2.35, -0.1], [1.75, 1.2, 0.12], "#1E2440", "tole", undefined, E, undefined, "console"); pq(L, [0, 2.35, -0.035], [1.62, 1.06], texPanneau({ lignes: ["· · ·"], fond: "#0E2A3A", encre: "#7AF0C0", bord: "#2EA88A", ratio: 0.65, neuf: true }), { M: E, brut: 1.1 }); for (let i = 0; i < 10; i++) sp(L, [-0.75 + i * 0.165, 1.53, 0.2], [0.1, 0.07, 0.1], ["#FF5A4A", "#FFD93A", "#5AF08A"][i % 3], "lum", undefined, E, 1.3);
  const F = tr(null, [-2.75, 0, -2.8], [0, 0.7, 0]); bx(L, [0, 0.6, 0], [1.7, 1.2, 0.7], "#4A5288", "tole", undefined, F, undefined, "console"); for (let i = 0; i < 11; i++) { const q = pt(F, [-0.66 + 0.3 * (i % 5), 1.2 + 0.23 * Math.floor(i / 5), 0.05]); tasse(L, q, ["#FFFFFF", "#F2C84A", "#E8653A"][i % 3]); }
  for (const [x, z] of [[ALIEN[0] + 0.78, ALIEN[2] - 0.55], [ALIEN[0] + 0.78, ALIEN[2] + 1.2]]) { cy(L, [x, 0.55, z], [0.09, 1.1, 0.09], OR_, "metal", undefined, null, undefined, N); cy(L, [x, 0.04, z], [0.44, 0.08, 0.44], OR_, "metal", undefined, null, undefined, N); sp(L, [x, 1.14, z], [0.17, 0.17, 0.17], OR_, "metal"); } tube(L, [ALIEN[0] + 0.78, 0.98, ALIEN[2] - 0.55], [ALIEN[0] + 0.78, 0.98, ALIEN[2] + 1.2], 0.1, "#B8262E", "tissu"); pancarte(L, [ALIEN[0] + 0.62, 0, ALIEN[2] - 1.35], -0.15, [1.3, 0.62], texPanneau({ lignes: ["FILE", "D'ATTENTE"], fond: "#FFF3DC", encre: "#B8262E", ratio: 0.48, neuf: true }), 3.95);
}
const OR_ = "#E8B84A";
/** Décors fixes, gardés en mémoire (un par nom). */
export const fixe = memoLieu((ou: string): ListeO => {
  const L = liste();
  if (ou === "canyon") canyon(L); else if (ou === "camp") camp(L); else if (ou === "chambre" || ou === "question") chambre(L, ou === "question"); else if (ou === "cuisine") cuisine(L); else if (ou === "salon") salon(L); else if (ou === "facade") facade(L); else if (ou === "rue") rue(L); else if (ou === "place") place(L); else if (ou === "coupe") coupe(L); else if (ou === "ile") ile(L); else dome(L);
  return L;
});
export type { M4 };

