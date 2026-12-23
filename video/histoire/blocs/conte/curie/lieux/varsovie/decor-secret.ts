/** Décors de l'université volante : l'escalier de l'immeuble (trois coups à la porte) et l'appartement clandestin. PUR. */
import { cadre, chaise, commode, etagere, fenetre, lit, mur, nuance, pileLivres, porte, repere, table, tapis } from "../../../atelier/decors";
import { B, C, PI, alea, bougie, bx, cy, k01, livreFerme, mel, oiseau, pq, sp, tr, tube, type ListeO, type V3 } from "./outils";
import { piece, givre } from "./decor-maison";
import { texPage, texTableauVolant } from "./toile";

// ------------------------------------------------------------------ L'escalier
/** Palier à y = 0 (x > −0,5) ; les marches descendent vers −x. */
export const solEscalier = (x: number): number => (x >= -0.5 ? 0 : -0.3 * Math.min(12, Math.ceil((-0.5 - x) / 0.56 - 1e-6)));
export const PORTE_SECRETE = { x0: 0.75, x1: 2.25, z: -1.95, main: [1.8, 1.3, -1.83] as V3 };
export function escalier(L: ListeO): void {
  const c = "#5E5A7C";
  bx(L, [2.3, -0.15, 0], [5.6, 0.3, 4.2], "#6A4A34", "parquet", undefined, null, undefined, "sol"); for (let i = 1; i <= 12; i++) { bx(L, [-0.5 - 0.56 * (i - 0.5), -0.3 * i - 0.6, 0], [0.56, 1.2, 4.2], "#6E4C36", "bois", undefined, null, undefined, "marche"); B(L, [-0.5 - 0.56 * (i - 1) - 0.03, -0.3 * i + 0.3 - 0.03, 0], [0.07, 0.07, 4.2], "#8A6244", "bois"); if (i > 1) B(L, [-0.5 - 0.56 * (i - 1.5), -0.3 * i + 0.312, 0.2], [0.58, 0.02, 1.5], "#7A3036", "laine"); }
  // mur de droite (z = −2) percé de la porte, fond du palier, mur du bas avec fenêtre de lune
  mur(L, [-8, -2.05], [5.1, -2.05], 5, { c, cadre: "#4E3424", plinthe: null, ouv: [{ d: 8.75, l: 1.5, h: 3.3 }] }); bx(L, [-3.8, -2.6, -2.05], [7.0, 5.2, 0.3], c, "platre", undefined, null, undefined, "mur"); mur(L, [5.1, -2], [5.1, 2.2], 5, { c: nuance(c, 0.9), cadre: "#4E3424" });
  bx(L, [-7.6, 0.6, 0], [0.3, 11, 6], nuance(c, 0.92), "platre", undefined, null, undefined, "mur"); fenetre(L, [-7.4, 1.5, 0.1], PI / 2, 1.8, 2.8, { c: "#C8BEB0", dehors: "#3E58A0", lum: 1.0 }); B(L, [-1, 5.1, 0], [15, 0.1, 6], "#3E3A52", "sans"); B(L, [2.3, 0.02, -0.2], [3.4, 0.03, 2.2], "#7A3036", "laine");
  // rampe tournée
  const R = "#7E5232"; for (let i = 0; i < 7; i++) { const x = -0.7 - i * 0.56, y = solEscalier(x); C(L, [x, y + 0.72, 1.75], [0.09, 1.36, 0.09], R, "bois"); } tube(L, [-0.4, 1.5, 1.75], [-4.4, -0.62, 1.75], 0.15, "#8E5E3A", "bois"); cy(L, [-0.3, 0.85, 1.75], [0.24, 1.7, 0.24], R, "bois", undefined, null, undefined, "rampe"); sp(L, [-0.3, 1.8, 1.75], [0.36, 0.36, 0.36], "#8E5E3A", "bois");
  for (let i = 0; i < 9; i++) C(L, [0.2 + i * 0.52, 0.72, 1.85], [0.09, 1.36, 0.09], R, "bois"); bx(L, [2.35, 1.46, 1.85], [5.2, 0.14, 0.16], "#8E5E3A", "bois", undefined, null, undefined, "rampe");
  // paillasson, patère, applique à pétrole au mur, tuyau, boîte
  B(L, [1.5, 0.045, -1.35], [1.3, 0.05, 0.7], "#8A6A3E", "laine"); B(L, [-0.35, 2.75, -1.86], [0.3, 0.44, 0.06], "#A8803A", "metal"); C(L, [-0.35, 2.55, -1.66], [0.3, 0.16, 0.3], "#B88E42", "metal"); C(L, [-0.35, 2.92, -1.66], [0.2, 0.56, 0.2], "#F4EEDC", "verre"); sp(L, [-0.35, 2.82, -1.66], [0.13, 0.24, 0.13], "#FFC868", "lum", undefined, null, 1.5); tube(L, [3.9, 0, -1.8], [3.9, 5, -1.8], 0.14, "#4A4660", "metal"); B(L, [3.1, 2.4, -1.86], [0.56, 0.4, 0.12], "#7A3A34", "tole");
}
/** Ce qu'on voit par l'entrebâillement : un pan de lumière chaude. `k` = ouverture 0..1. */
export function porteSecrete(L: ListeO, k: number): void {
  porte(L, [PORTE_SECRETE.x0 + 0.01, 0, -2.05], 0, 0.62 * k, { l: 1.48, h: 3.26, c: "#7E4A30" }); bx(L, [1.5, 1.65, -3.1], [2.6, 3.4, 0.1], "#F0B268", "lum", undefined, null, 0.35 + 0.55 * k, false);
}

// ------------------------------------------------------------------ L'appartement clandestin
export const VOL = {
  tableau: [4.15, 2.15, -2.15] as V3, ryT: -0.86,
  /** [x, z, ry, assise] des élèves ; la première place est celle de Maria */ places: [[-0.55, -1.0, 1.05, 0.46], [-2.35, -2.35, 1.1, 0.46], [-3.75, -0.95, 1.35, 0.46], [0.5, -2.65, 0.75, 0.46], [-2.2, 0.55, 1.5, 0.46], [-4.35, -2.75, 1.0, 0]] as Array<[number, number, number, number]>,
  /** bougies posées : sol, guéridon, rebord */ bougies: [[0.75, 0.86, -0.35, 0.34], [1.15, 0.86, -0.1, 0.24], [0.95, 0.86, -0.62, 0.42], [-1.15, 1.38, -3.45, 0.36], [2.55, 1.52, -3.5, 0.3], [-5.1, 1.5, -2.2, 0.38]] as Array<[number, number, number, number]>,
  fenetre: [-2.95, 2.85, -3.9] as V3,
};
export function volante(L: ListeO): void {
  piece(L, { w: 5.8, d: 3.9, h: 5.0, c: "#8A4E4A", sol: "#6E4A32", soub: { h: 1.2, c: "#4E3226", k: "bois" }, fond: [{ d: 1.75, l: 2.2, h: 2.5, y: 1.6 }], plafond: "#5E4238" });
  fenetre(L, VOL.fenetre, 0, 2.1, 2.5, { c: "#C8BCA8" }); givre(L, [VOL.fenetre[0], VOL.fenetre[1], -3.8], 2.0, 2.5); // la rue de nuit derrière la vitre (la patrouille passe devant : voir `patrouille`)
  bx(L, [-2.95, 2.85, -5.4], [4.6, 4.2, 0.1], "#3A5498", "lum", undefined, null, 0.8, false); for (let i = 0; i < 4; i++) B(L, [-4.4 + i * 1.1, 1.5 + 0.2 * (i % 2), -5.3], [1.12, 1.2 + 0.2 * (i % 3), 0.1], "#2E4690", "sans");
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B(L, [VOL.fenetre[0] + s * (1.42 - i * 0.13), 2.7, -3.62 + 0.05 * (i % 2)], [0.17, 3.1, 0.09], i % 2 ? "#7A3440" : "#8E3E4A", "tissu"); tube(L, [-4.6, 4.3, -3.6], [-1.3, 4.3, -3.6], 0.07, "#A8803A", "metal");
  // tableau noir sur chevalet, bâton de craie
  const M = tr(null, [VOL.tableau[0], 0, VOL.tableau[2]], [0, VOL.ryT, 0]); bx(L, [0, VOL.tableau[1], -0.02], [2.85, 2.0, 0.09], "#6A4226", "bois", undefined, M, undefined, "tableau"); for (const s of [-1, 1]) B(L, [s * 1.0, 1.25, -0.22], [0.12, 2.6, 0.1], "#6A4226", "bois", [0.1, 0, 0], M); B(L, [0, 1.12, 0.1], [2.8, 0.07, 0.2], "#7E5232", "bois", undefined, M);
  // guéridon aux bougies, chaises, livres empilés, commode, bibliothèque, divan
  cy(L, [0.95, 0.82, -0.35], [1.15, 0.08, 1.15], "#7A5030", "bois", undefined, null, undefined, "guéridon"); cy(L, [0.95, 0.4, -0.35], [0.16, 0.8, 0.16], "#6A4428", "bois", undefined, null, undefined, "guéridon"); C(L, [0.95, 0.04, -0.35], [0.7, 0.08, 0.7], "#6A4428", "bois");
  VOL.places.forEach(([x, z, ry, h]) => { if (h > 0) chaise(L, repere([x, 0, z], ry), h, "#7E5232"); }); commode(L, repere([2.55, 0, -3.45]), [1.5, 1.45, 0.7], "#5E3C26"); etagere(L, repere([0.65, 0, -3.62]), [1.5, 3.3, 0.5], 17, "#5A3A24", 4); table(L, repere([-1.15, 0, -3.42]), [0.9, 1.3, 0.6], "#6A4428");
  commode(L, tr(null, [-5.35, 0, -2.2], [0, PI / 2, 0]), [1.5, 1.45, 0.7], "#5E3C26"); pileLivres(L, [-5.3, 1.45, -1.75], 5, 4); pileLivres(L, [-1.35, 0, 0.35], 4, 1); pileLivres(L, [3.1, 0, -0.5], 3, 3); livreFerme(L, repere([1.25, 0.86, -0.6], 0.5), [0.42, 0.12, 0.56], "#3E4E7E"); tapis(L, [-0.4, 0, -0.6], [6.4, 3.6], "#6E2E34", "#C08A4A"); cadre(L, [-0.85, 3.2, -3.72], 0, [0.8, 1.0], texPage(1), "#8A6A3A");
}
/** Tableau (se remplit, puis les formules s'en détachent), bougies. `on(i)` = flamme de la bougie i. */
export function vieVolante(L: ListeO, T: number, k: number, v: number, on: (i: number) => number): void {
  const M = tr(null, [VOL.tableau[0], VOL.tableau[1], VOL.tableau[2]], [0, VOL.ryT, 0]); pq(L, [0, 0, 0.03], [2.66, 1.82], texTableauVolant(k, v), { M, rug: 0.95 }); VOL.bougies.forEach(([x, y, z, h], i) => bougie(L, [x, y, z], h, on(i), T, i * 1.7));
}
/** La patrouille : trois ombres coiffées de casquettes, dehors, une lanterne au poing. `u` = avancée (0 → 1 : de gauche à droite de la fenêtre). */
export function patrouille(L: ListeO, u: number, T: number): V3 {
  for (let i = 0; i < 3; i++) { const x = mel(-6.4, 0.6, u) - i * 0.95, y = 2.5 + 0.05 * Math.abs(Math.sin(T * 6 + i)), c = "#04060E"; B(L, [x, y - 0.5, -4.7], [0.74, 1.3, 0.3], c, "sans"); B(L, [x, y + 0.42, -4.7], [0.46, 0.5, 0.3], c, "sans"); B(L, [x, y + 0.72, -4.7], [0.62, 0.14, 0.34], c, "sans"); B(L, [x + 0.2, y + 0.64, -4.7], [0.4, 0.05, 0.34], c, "sans"); tube(L, [x - 0.3, y - 0.6, -4.72], [x - 0.36, y + 1.3, -4.72], 0.06, c, "sans"); }
  const q: V3 = [mel(-6.4, 0.6, u) + 0.55, 2.5, -4.55]; B(L, q, [0.26, 0.34, 0.16], "#FFD27A", "lum", undefined, null, 1.7); return q;
}
/** Les formules s'envolent : une spirale d'oiseaux de papier autour du groupe, jamais devant un visage (rayon ≥ 2,3 u, au-dessus des têtes, et plus haut encore autour du professeur). `t` = secondes depuis l'envol. */
export function envol(L: ListeO, t: number, n: number, T: number): void {
  if (t <= 0) return; const D: V3 = [VOL.tableau[0] - 0.25, VOL.tableau[1], VOL.tableau[2] + 0.2], C0: V3 = [-0.6, 0, -1.5];
  for (let i = 0; i < n; i++) {
    const s = t - 0.045 * i * (i < 14 ? 1 : 0.62) - (i < 14 ? 0 : 0.24); if (s <= 0) continue; const k = k01(s, 0, 0.7 + 0.35 * alea(i)), r = 2.5 + 1.5 * alea(i * 3), a0 = Math.atan2(D[0] - C0[0], D[2] - C0[2]) - 0.3 + 0.6 * alea(i * 7), w = 1.5 + 0.7 * alea(i * 5), a = a0 + w * s + (i > 13 ? alea(i * 11) * 5 : 0);
    const cible: V3 = [C0[0] + Math.sin(a) * r, 2.95 + 1.55 * alea(i * 13) + 0.16 * Math.sin(T * 2.2 + i), C0[2] + Math.cos(a) * r * 0.72], p: V3 = [mel(D[0], cible[0], k), mel(D[1] + (alea(i) - 0.5) * 1.2, cible[1], k) + 0.5 * Math.sin(PI * k), mel(D[2], cible[2], k)];
    if (p[2] > 1.5) p[1] = Math.max(p[1], 3.6); if (p[0] > 1.2 && p[0] < 3.7 && p[2] > -3.0) p[1] = Math.max(p[1], 3.3 + 0.5 * alea(i * 19)); oiseau(L, tr(null, p, [-0.16, a + PI / 2, 0.24 * Math.sin(T * 3 + i)], 1, "YXZ"), 0.42 + 0.62 * Math.sin(T * (13 + 4 * alea(i)) + i * 2), i, (0.8 + 0.45 * alea(i * 17)) * k01(s, 0, 0.18));
  }
}
export { lit };
