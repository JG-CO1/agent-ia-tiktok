/** Décors intérieurs et publics de l'enfance : la chambre de la naissance, le mur aux deux fontaines, le gala amateur de 1954, la classe, le couloir du lycée, le conseil de classe. PUR. */
import { ASSISE, affiche, arbre, banc, cadre, chaise, commode, etagere, fenetre, lampadaire, lit, maison, mur, pileLivres, plante, radiateur, repere, sol, table, tapis, tasse } from "../../../atelier/decors";
import { liste, pq } from "../../../atelier/dessin";
import { memoLieu } from "../../../atelier/Scene";
import { texPanneau } from "../../../atelier/toile";
import { gradins, ring } from "../../commun";
import { texAfficheBoxe, texBlancs, texBulletin, texDiplome, texEnseigne, texJour, texNoirs, texTableau } from "./toile";
import { PI, bx, cy, nuance, pt, sp, tr, tube, type ListeO, type M4, type V3, voiture } from "./outils";

// ------------------------------------------------------------------ La chambre (janvier 1942)
export const EPHEMERIDE: V3 = [-2.55, 1.34, 1.35];
export const chambre = memoLieu(() => {
  const L = liste();
  sol(L, 0, 0.4, 11, 9.6, "#9A6A42", "parquet"); for (let i = 0; i < 14; i++) bx(L, [-5.2 + i * 0.8, 4.96, 0.6], [0.78, 0.06, 9.0], i % 2 ? "#D8C8AE" : "#D0BEA2", "sans", undefined, null, undefined, false);
  mur(L, [-5.4, -3.8], [5.4, -3.8], 4.9, { c: "#E9D3B0", soubassement: { h: 1.25, c: "#B8C8B4", k: "bois" }, cadre: "#FBF6EC", ouv: [{ d: 1.5, l: 2.0, h: 2.1, y: 1.6 }] });
  mur(L, [-5.4, 5], [-5.4, -3.8], 4.9, { c: "#E2CBA6", soubassement: { h: 1.25, c: "#B8C8B4", k: "bois" } }); mur(L, [5.4, -3.8], [5.4, 5], 4.9, { c: "#E2CBA6", soubassement: { h: 1.25, c: "#B8C8B4", k: "bois" }, ouv: [{ d: 5.4, l: 1.6, h: 3.3 }], cadre: "#FBF6EC" });
  for (let i = 0; i < 17; i++) bx(L, [-5.1 + i * 0.64, 3.0, -3.64], [0.03, 3.4, 0.01], i % 2 ? "#D8BC92" : "#DEC59E", "papier", undefined, null, undefined, false);
  // dehors, l'hiver : ciel pâle, arbre nu, toits blancs
  bx(L, [-2.9, 2.8, -7.5], [9, 6, 0.1], "#D4E4F2", "lum", undefined, null, 1.25, false); arbre(L, [-3.7, -0.6, -6.2], 5.4, 0, { nu: true, g: 2, tronc: "#5A4A42" }); bx(L, [-1.7, 1.5, -6.6], [2.6, 1.4, 0.4], "#F2F6FA", "neige", [0, 0, 0.3], null, undefined, false);
  fenetre(L, [-2.9, 2.65, -3.8], 0, 1.8, 1.95, { rideau: "#C86A5A" });
  lit(L, repere([2.75, 0, -1.7]), [2.5, 4.0], "#7A4A2A", "#F6F0E2", "#C8A24A"); etagere(L, repere([5.05, 0, 0.2], -PI / 2), [1.7, 2.6, 0.5], 5, "#7A5232", 3, 0.7);
  tapis(L, [-0.4, 0, 0.3], [4.2, 3.0], "#8A3A3A", "#E8D0A0", 0.05);
  // commode au premier plan, éphéméride, lampe à pétrole, biberon
  commode(L, repere([-2.75, 0, 1.5], 0.5), [1.7, 1.3, 0.8], "#8A5A34", 3);
  const E = tr(null, [EPHEMERIDE[0], EPHEMERIDE[1] + 0.42, EPHEMERIDE[2]], [-0.12, 0.06, 0]); bx(L, [0, 0, -0.05], [0.72, 0.9, 0.07], "#5A3A22", "bois", undefined, E, undefined, false); pq(L, [0, 0.02, 0.0], [0.6, 0.73], texJour(), { M: E, rug: 0.9 }); bx(L, [0, 0.0, -0.16], [0.1, 0.8, 0.05], "#5A3A22", "bois", [-0.3, 0, 0], E, undefined, false);
  const l: V3 = [-3.3, 1.3, 1.75]; cy(L, [l[0], l[1] + 0.12, l[2]], [0.3, 0.24, 0.3], "#B8863A", "metal", undefined, null, undefined, false); cy(L, [l[0], l[1] + 0.45, l[2]], [0.2, 0.44, 0.2], "#FFE2A0", "lum", undefined, null, 1.5, false);
  // berceau, poupée de chiffon, photo de famille
  const B = repere([0.75, 0, -2.85], 0.08); for (const x of [-0.62, 0.62]) bx(L, [x, 0.62, 0], [0.09, 1.24, 0.8], "#A8743E", "bois", undefined, B, undefined, "berceau"); bx(L, [0, 0.5, 0], [1.2, 0.12, 0.78], "#A8743E", "bois", undefined, B, undefined, "berceau"); for (const z of [-0.36, 0.36]) { bx(L, [0, 1.12, z], [1.26, 0.08, 0.07], "#A8743E", "bois", undefined, B, undefined, false); for (let i = 0; i < 7; i++) bx(L, [-0.48 + i * 0.16, 0.8, z], [0.05, 0.6, 0.05], "#B8844A", "bois", undefined, B, undefined, false); } bx(L, [0, 0.62, 0], [1.1, 0.16, 0.7], "#F6F0E2", "tissu", undefined, B, undefined, false); for (const x of [-0.62, 0.62]) bx(L, [x, 0.05, 0], [0.08, 0.08, 1.1], "#8A5A34", "bois", undefined, B, undefined, false);
  cadre(L, [4.35, 3.1, -3.62], 0, [0.8, 0.62], texPanneau({ lignes: ["♥"], ratio: 0.78, fond: "#EADFC4", encre: "#A8584A", bord: "#8A6A4A" }));
  chaise(L, repere([-0.95, 0, -1.5]), ASSISE(), "#8A5632", "bois", "#C8505A"); plante(L, [-4.7, 0, -3.1], 1.5, 0, "#B8683E", 3);
  return L;
});

// ------------------------------------------------------------------ Les deux fontaines
export const FONT = { x: 2.7, z: -2.2 };
export const fontaines = memoLieu(() => {
  const L = liste();
  sol(L, 0, 3, 60, 14, "#C8BEA8", "carrelage"); sol(L, 0, 16, 60, 12, "#8A8480", "beton", -0.14); for (let i = 0; i < 2; i++) bx(L, [0, -0.04, 10 + i * 0.05], [60, 0.2, 0.2], "#D8CEBA", "pierre", undefined, null, undefined, false);
  mur(L, [-14, -3], [14, -3], 7.2, { c: "#D9BE96", k: "platre", soubassement: { h: 1.5, c: "#9A6A4A", k: "brique" }, plinthe: "#6A4A3A", corniche: "#EADFC8", cadre: "#EFE6D2", ouv: [{ d: 5.2, l: 1.9, h: 3.7 }, { d: 20.9, l: 1.9, h: 3.7 }] });
  bx(L, [0, 7.4, -3], [28.4, 0.5, 1.0], "#EADFC8", "pierre", undefined, null, undefined, false);
  // à gauche, le côté soigné : meuble chromé, sol lavé, plante, porte peinte
  bx(L, [-7.85, 1.8, -3.02], [1.7, 3.5, 0.12], "#2E6A8A", "bois", undefined, null, undefined, false); bx(L, [-7.85, 2.5, -2.94], [1.1, 1.5, 0.03], "#D8ECF4", "lisse", undefined, null, undefined, false); sp(L, [-7.2, 1.7, -2.9], [0.14, 0.14, 0.14], "#E8C860", "metal"); pq(L, [-7.85, 4.35, -2.8], [2.2, 0.7], texBlancs(), { rug: 0.3 });
  // à droite : porte étroite, peinture écaillée
  bx(L, [7.85, 1.8, -3.02], [1.7, 3.5, 0.12], "#7A6A58", "bois", undefined, null, undefined, false); for (let i = 0; i < 5; i++) bx(L, [7.2 + i * 0.33, 1.8, -2.95], [0.025, 3.4, 0.02], "#4A3E34", "bois", undefined, null, undefined, false); sp(L, [7.2, 1.6, -2.9], [0.12, 0.12, 0.12], "#6A5A4A", "metal"); pq(L, [7.85, 4.35, -2.8], [2.2, 0.7], texNoirs(), { rug: 0.9, r: [0, 0, -0.03] });
  // fontaine « BLANCS » : chrome et émail, réfrigérée
  const A = repere([-FONT.x, 0, -2.35]); bx(L, [0, 0.85, 0], [1.3, 1.7, 0.95], "#EEF2F4", "lisse", undefined, A, undefined, "fontaine"); bx(L, [0, 1.74, 0.02], [1.4, 0.1, 1.05], "#D8DCE2", "metal", undefined, A, undefined, "fontaine"); cy(L, [0, 1.8, 0.05], [0.9, 0.05, 0.72], "#B8C4CC", "metal", undefined, A, undefined, false); tube(L, pt(A, [0.3, 1.78, -0.1]), pt(A, [0.3, 2.06, -0.06]), 0.07, "#E8ECF0", "metal"); tube(L, pt(A, [0.3, 2.05, -0.06]), pt(A, [0.16, 2.1, 0.02]), 0.06, "#E8ECF0", "metal"); for (let i = 0; i < 6; i++) bx(L, [-0.4 + i * 0.16, 0.5, 0.49], [0.05, 0.5, 0.03], "#B8C0C8", "metal", undefined, A, undefined, false); bx(L, [0, 1.35, 0.5], [0.5, 0.14, 0.05], "#C8CED6", "metal", undefined, A, undefined, false);
  bx(L, [-FONT.x, 3.55, -2.83], [2.5, 0.92, 0.08], "#D8DCE2", "metal", undefined, null, undefined, false); pq(L, [-FONT.x, 3.55, -2.78], [2.36, 0.78], texBlancs(), { rug: 0.3 });
  // fontaine « NOIRS » : petite vasque ébréchée, tuyau rouillé, flaque
  const N = repere([FONT.x, 0, -2.62]); bx(L, [0, 1.18, 0], [0.86, 0.3, 0.66], "#D6CEBC", "beton", undefined, N, undefined, "fontaine"); bx(L, [0, 1.3, 0.04], [0.62, 0.12, 0.44], "#8A8272", "beton", undefined, N, undefined, false); bx(L, [0.38, 1.3, 0.28], [0.16, 0.12, 0.12], "#B8AE9A", "beton", [0.3, 0.4, 0.2], N, undefined, false); tube(L, pt(N, [0, 1.05, 0]), pt(N, [0, 0, 0]), 0.13, "#8A5A3E", "tole"); tube(L, pt(N, [0.2, 0.7, -0.22]), pt(N, [0.2, 2.0, -0.22]), 0.08, "#8A5A3E", "tole"); tube(L, pt(N, [0.2, 1.98, -0.22]), pt(N, [0.1, 1.95, 0.04]), 0.07, "#9A6A48", "tole"); bx(L, [0.1, 0.008, 0.7], [1.3, 0.01, 0.8], "#8A9AA0", "verre", undefined, N, undefined, false);
  pq(L, [FONT.x, 3.55, -2.83], [2.36, 0.78], texNoirs(), { rug: 0.9, r: [0, 0, 0.035] }); for (const x of [-1.05, 1.05]) sp(L, [FONT.x + x, 3.55 + x * 0.035, -2.8], [0.08, 0.08, 0.05], "#5A3A2A", "metal");
  // entre les deux : un tuyau de descente qui coupe le mur
  tube(L, [0, 7.1, -2.74], [0, 0, -2.74], 0.24, "#6E7A74", "tole"); for (const y of [1.2, 3.4, 5.6]) cy(L, [0, y, -2.74], [0.34, 0.14, 0.34], "#5A645E", "metal", undefined, null, undefined, false);
  // marquise à droite : elle garde ce côté dans l'ombre
  bx(L, [7.1, 6.1, -0.9], [13.8, 0.22, 4.0], "#7A6A58", "tole", [0.06, 0, 0], null, undefined, false); for (const x of [3.4, 8.4, 13.4]) tube(L, [x, 6.0, 0.9], [x, 7.0, -2.8], 0.07, "#4A4A4E", "metal");
  // en face, de l'autre côté de la rue : maisons, arbres, voiture, réverbère
  for (const [x, c, i] of [[-15, "#C8B8A0", 0], [-3.5, "#A8BCC4", 1], [8, "#D8B8A0", 2], [19, "#B8C4A8", 3]] as Array<[number, string, number]>) maison(L, repere([x, -0.1, 21], PI), { l: 8.6, h: 4.8 + (i % 2), p: 7, c, toit: i % 2 ? "#5A6470" : "#7A4A3E", k: "bois", volets: i % 2 ? "#F2EEE4" : "#5A6A7A", etages: 1 }); sol(L, 0, 24, 80, 16, "#7EA858", "herbe", -0.1);
  for (const [x, g] of [[-9, 1], [2.6, 2], [13.6, 3]]) arbre(L, [x, -0.1, 18.4], 6.8, 0, { g }); voiture(L, repere([-6.5, -0.14, 15], PI / 2), { c: "#5A8A7A", toit: "#F2EAD8" }); lampadaire(L, [6.4, 0, 9.4], 0, 0, 5.4);
  // banc, corbeille, réverbère, haie côté gauche ; journaux et caisse côté droit
  banc(L, repere([-5.3, 0, -1.9]), 1.9); for (const x of [-10.4, -4.1]) { cy(L, [x, 0.36, -2.2], [0.8, 0.72, 0.8], "#C86A3E", "beton", undefined, null, undefined, "bac"); for (let i = 0; i < 9; i++) sp(L, [x + 0.28 * Math.sin(i * 2.4), 0.86 + 0.12 * (i % 3), -2.2 + 0.28 * Math.cos(i * 2.4)], [0.4, 0.36, 0.4], i % 3 ? "#4E8E3E" : "#E86A7A", "herbe"); }
  bx(L, [5.5, 0.4, -2.3], [1.0, 0.8, 0.8], "#9A744A", "bois", [0, 0.2, 0], null, undefined, "caisse"); bx(L, [4.4, 0.012, 0.6], [0.6, 0.012, 0.44], "#DAD4C4", "papier", [0, 0.6, 0], null, undefined, false);
  return L;
});

// ------------------------------------------------------------------ Le premier combat (1954) : une petite salle des fêtes
export const GALA = { r: 2.5, h: 0.8 };
export const PUBLIC_GALA = [{ c: [0, 0.1, -5.4] as V3, ry: 0, rangs: 4, parRang: 13, energie: 0.45, g: 11, marche: 0.42, nuit: 0.4 }, { c: [-5.9, 0.1, 0] as V3, ry: PI / 2, rangs: 3, parRang: 9, energie: 0.4, g: 311, marche: 0.42, nuit: 0.4 }, { c: [5.9, 0.1, 0] as V3, ry: -PI / 2, rangs: 3, parRang: 9, energie: 0.4, g: 511, marche: 0.42, nuit: 0.4 }, { c: [0, 0.1, 8.2] as V3, ry: PI, rangs: 3, parRang: 13, energie: 0.35, g: 711, marche: 0.42, nuit: 0.4 }];
export const gala = memoLieu(() => {
  const L = liste();
  sol(L, 0, 0, 22, 24, "#7A5636", "parquet");
  mur(L, [-10.5, -9.8], [10.5, -9.8], 7.4, { c: "#5A3A34", k: "platre", soubassement: { h: 2.2, c: "#3E2A24", k: "bois" } }); mur(L, [-10.5, 12], [-10.5, -9.8], 7.4, { c: "#543630", soubassement: { h: 2.2, c: "#3E2A24", k: "bois" } }); mur(L, [10.5, -9.8], [10.5, 12], 7.4, { c: "#543630", soubassement: { h: 2.2, c: "#3E2A24", k: "bois" } }); mur(L, [10.5, 12], [-10.5, 12], 7.4, { c: "#543630", soubassement: { h: 2.2, c: "#3E2A24", k: "bois" } });
  // rideau de scène, bannière, fanions
  for (let i = 0; i < 34; i++) bx(L, [-8.2 + i * 0.5, 4.2, -9.5 + 0.1 * (i % 2)], [0.5, 5.6, 0.18], i % 2 ? "#8A2430" : "#741C28", "tissu", undefined, null, undefined, false);
  bx(L, [0, 5.75, -9.2], [9.6, 1.5, 0.08], "#F2E6CC", "tissu", undefined, null, undefined, false); pq(L, [0, 5.75, -9.14], [9.3, 1.3], texEnseigne("BOXE AMATEUR  •  1954", "#F2E6CC", "#8A2430", 0.14), { rug: 0.9 });
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const u = i / 15, x = s * (0.4 + u * 9.6), z = -6 + u * 7, y = 6.9 - 1.6 * 4 * u * (1 - u) * 0.4; bx(L, [x, y, z], [0.34, 0.42, 0.02], ["#C8323A", "#F2E6CC", "#2E5AA8"][i % 3], "tissu", [0, s * -0.63, PI / 4], null, undefined, false); }
  ring(L, [0, 0, 0], { r: GALA.r, h: GALA.h, tapis: "#CFC7B2", tapis2: "#8A2430", jupe: "#23315E" });
  for (const p of PUBLIC_GALA) gradins(L, p, "#4A3A30", "bois");
  // table des juges
  table(L, repere([0, 0, 5.1]), [5.6, 1.16, 0.8], "#6A4A32", "bois", "table des juges"); bx(L, [0, 0.62, 4.68], [5.5, 1.0, 0.05], "#23315E", "tissu", undefined, null, undefined, false); for (const x of [-1.85, 0, 1.85]) { chaise(L, repere([x, 0, 6.05], PI), ASSISE(), "#5A4030"); bx(L, [x + 0.35, 1.18, 5.0], [0.42, 0.02, 0.56], "#FBF7EA", "papier", [0, 0.1, 0], null, undefined, false); }
  cy(L, [2.55, 1.24, 5.0], [0.3, 0.16, 0.3], "#D8B44A", "metal", undefined, null, undefined, false); sp(L, [2.55, 1.32, 5.0], [0.3, 0.22, 0.3], "#E8C860", "metal"); tasse(L, [-2.5, 1.16, 5.0]);
  return L;
});

// ------------------------------------------------------------------ La classe
export const PUPITRES: V3[] = [[-2.7, 0, 0.2], [0.2, 0, 0.2], [3.1, 0, 0.2], [-2.7, 0, 2.7], [0.2, 0, 2.7], [3.1, 0, 2.7]];
function pupitre(L: ListeO, p: V3, g: number): void {
  // élève assis en p, tourné vers −z ; le plateau est devant lui
  const M = repere(p, PI); chaise(L, M, ASSISE(0.92), "#A8743E");
  bx(L, [0, 1.08, 1.02], [1.35, 0.09, 0.86], "#C8955A", "bois", [0.05, 0, 0], M, undefined, "pupitre"); bx(L, [0, 0.95, 1.06], [1.2, 0.16, 0.7], "#A8743E", "bois", undefined, M, undefined, false); for (const x of [-0.55, 0.55]) bx(L, [x, 0.48, 1.12], [0.08, 0.96, 0.5], "#3A3E44", "metal", undefined, M, undefined, "pied de pupitre");
  bx(L, [-0.1, 1.15, 0.98], [0.62, 0.02, 0.46], "#FBF7EA", "papier", [0.05, 0.12 * ((g % 3) - 1), 0], M, undefined, false); tube(L, pt(M, [0.34, 1.16, 0.86]), pt(M, [0.44, 1.14, 1.16]), 0.03, "#E8B03A", "mat"); if (g % 2) pileLivres(L, pt(M, [0.42, 1.12, 1.2]), 2, g);
}
export const classe = memoLieu(() => {
  const L = liste();
  sol(L, 0, 0.6, 12, 12, "#A8784A", "parquet"); for (let i = 0; i < 15; i++) bx(L, [-5.6 + i * 0.8, 5.46, 0.9], [0.78, 0.06, 11.0], i % 2 ? "#D8CCAC" : "#D0C4A2", "sans", undefined, null, undefined, false);
  mur(L, [-6, -4.6], [6, -4.6], 5.4, { c: "#E6D8B0", soubassement: { h: 1.5, c: "#7A9A8A", k: "bois" } }); mur(L, [6, 6.4], [-6, 6.4], 5.4, { c: "#E0D2AA", soubassement: { h: 1.5, c: "#7A9A8A", k: "bois" }, ouv: [{ d: 9.2, l: 1.6, h: 3.4 }] });
  mur(L, [6, -4.6], [6, 6.4], 5.4, { c: "#E6D8B0", soubassement: { h: 1.5, c: "#7A9A8A", k: "bois" }, cadre: "#FBF6EC", ouv: [{ d: 2.0, l: 3.6, h: 2.6, y: 1.55 }, { d: 7.0, l: 3.0, h: 2.6, y: 1.55 }] }); mur(L, [-6, 6.4], [-6, -4.6], 5.4, { c: "#DCCEA6", soubassement: { h: 1.5, c: "#7A9A8A", k: "bois" } });
  bx(L, [-0.2, 2.9, -4.38], [6.4, 2.75, 0.12], "#7A5230", "bois", undefined, null, undefined, "tableau"); pq(L, [-0.2, 2.9, -4.3], [6.1, 2.5], texTableau(), { rug: 0.9 }); bx(L, [-0.2, 1.5, -4.22], [6.2, 0.08, 0.26], "#8A6038", "bois", undefined, null, undefined, false); for (let i = 0; i < 4; i++) bx(L, [-2 + i * 0.4, 1.57, -4.2], [0.2, 0.05, 0.05], ["#FFFFFF", "#FFE2A0", "#FFFFFF", "#F2B8B0"][i], "mat", [0, i, 0], null, undefined, false);
  PUPITRES.forEach((p, i) => pupitre(L, p, i));
  // dehors : grand ciel et un nuage en forme de gant de boxe
  bx(L, [13, 5, 1], [0.1, 18, 34], "#7FBEEE", "lum", undefined, null, 1.05, false); const N = (y: number, z: number, e: number) => sp(L, [12.2, y, z], [0.8, e * 0.92, e], "#FFFFFF", "lum", undefined, null, 1.12);
  for (const [y, z, e] of [[5.4, -0.7, 2.0], [5.7, 0.4, 2.2], [5.2, 1.2, 1.8], [4.7, 0.2, 2.0], [4.9, -0.9, 1.7], [4.1, -1.8, 1.2], [4.5, -2.0, 1.0], [3.5, 0.6, 1.3], [3.4, -0.3, 1.2], [5.0, 0.4, 2.2], [6.6, -5.5, 1.3], [6.5, -6.4, 1.5], [6.2, 7, 1.6], [6.4, 8.2, 1.3]] as Array<[number, number, number]>) N(y, z, e);
  arbre(L, [9.4, -1.2, 4.8], 5.6, 0, { g: 3 }); bx(L, [10.6, -0.5, 1], [6, 0.4, 30], "#6AA04A", "herbe", undefined, null, undefined, false);
  for (const z of [-1.4, 3.4]) for (let i = 0; i < 4; i++) for (const s of [-1, 1]) bx(L, [5.72, 2.9, -0.8 + (z > 0 ? 4.7 : 0) + s * (1.7 - i * 0.14)], [0.1, 3.0, 0.17], i % 2 ? "#F0D89A" : "#E4C884", "tissu", undefined, null, undefined, false);
  affiche(L, [-5.82, 3.3, 0.6], PI / 2, [1.9, 1.3], texPanneau({ titre: "ALPHABET", lignes: ["A B C D E F", "G H I J K L"], ratio: 0.68, fond: "#F2EAD2", encre: "#3A4A6A", bord: "#8A3A2E" }), 0.01); etagere(L, repere([-5.5, 0, 3.4], PI / 2), [2.6, 2.3, 0.6], 9, "#8A5E36", 3); radiateur(L, repere([5.65, 0, 0.0], -PI / 2), 2.2, 0.95);
  const G: V3 = [-5.4, 2.55, 3.0]; sp(L, [G[0], G[1] + 0.3, G[2]], [0.7, 0.7, 0.7], "#4A8AC0", "lisse"); for (let i = 0; i < 5; i++) sp(L, [G[0] + 0.24 * Math.sin(i * 1.4), G[1] + 0.3 + 0.16 * Math.cos(i * 2), G[2] + 0.24 * Math.cos(i * 1.4)], [0.26, 0.24, 0.26], "#6AA04A", "lisse"); cy(L, [G[0], G[1] - 0.1, G[2]], [0.4, 0.08, 0.4], "#5A3A22", "bois", undefined, null, undefined, false);
  table(L, repere([-4.0, 0, -2.4], 0.1), [2.0, 1.2, 1.1], "#8A5A34", "bois", "bureau"); pileLivres(L, [-4.5, 1.2, -2.4], 5, 3); sp(L, [-3.4, 1.3, -2.2], [0.24, 0.22, 0.24], "#C8302A", "lisse"); cy(L, [5.2, 4.7, -4.4], [0.86, 0.1, 0.86], "#F6F2E6", "lisse", [PI / 2, 0, 0], null, undefined, false);
  return L;
});

// ------------------------------------------------------------------ Le couloir du lycée : casiers, sol ciré, porte vitrée au bout
export const COULOIR = { l: 2.9, z0: -30, z1: 9 };
export const couloir = memoLieu(() => {
  const L = liste(), X = COULOIR.l, LG = COULOIR.z1 - COULOIR.z0, zc = (COULOIR.z0 + COULOIR.z1) / 2;
  sol(L, 0, zc, X * 2, LG, "#C2B08C", "carrelage"); for (const x of [-1.5, 1.5]) for (let i = 0; i < 8; i++) bx(L, [x, -0.021, zc - LG / 2 + (i + 0.5) * (LG / 8)], [0.26, 0.06, LG / 8 + 0.01], "#7A2A2E", "carrelage", undefined, null, undefined, false);
  for (const s of [-1, 1]) {
    bx(L, [s * (X + 0.16), 2.7, zc], [0.3, 5.4, LG], "#E8DCBC", "platre", undefined, null, undefined, "mur"); bx(L, [s * (X - 0.02), 3.55, zc], [0.1, 0.16, LG], "#7A2A2E", "bois", undefined, null, undefined, false);
    let z = COULOIR.z0 + 1.6, i = 0;
    while (z < COULOIR.z1 - 0.6) {
      const porteIci = i % 13 === (s > 0 ? 5 : 11);
      if (porteIci) { // porte de classe vitrée
        bx(L, [s * (X - 0.02), 1.75, z + 0.75], [0.14, 3.5, 1.7], "#8A5A34", "bois", undefined, null, undefined, "porte"); bx(L, [s * (X - 0.1), 2.3, z + 0.75], [0.03, 1.7, 0.95], "#FFF0C8", "lum", undefined, null, 0.95, false); sp(L, [s * (X - 0.14), 1.5, z + 0.2], [0.13, 0.13, 0.13], "#D8B44A", "metal"); z += 1.72; i++; continue;
      }
      const c = ["#3E6A7A", "#3A6474", "#427080"][i % 3]; // casier : deux portes, ouïes, cadenas
      bx(L, [s * (X - 0.25), 1.62, z + 0.35], [0.5, 3.1, 0.69], c, "tole", undefined, null, undefined, "casier"); for (const y of [0.88, 2.42]) { bx(L, [s * (X - 0.515), y, z + 0.35], [0.03, 1.46, 0.6], nuance(c, 1.12), "tole", undefined, null, undefined, false); for (let k = 0; k < 3; k++) bx(L, [s * (X - 0.535), y + 0.5 - k * 0.08, z + 0.35], [0.02, 0.025, 0.34], nuance(c, 0.6), "mat", undefined, null, undefined, false); bx(L, [s * (X - 0.55), y - 0.05, z + 0.56], [0.05, 0.15, 0.08], "#C8CCD4", "metal", undefined, null, undefined, false); }
      if ((i * 7 + (s > 0 ? 3 : 0)) % 11 === 0) pq(L, [s * (X - 0.54), 2.0, z + 0.35], [0.34, 0.44], texAfficheBoxe(i % 4), { r: [0, -s * PI / 2, 0.05] });
      z += 0.7; i++;
    }
    bx(L, [s * (X - 0.25), 0.05, zc], [0.5, 0.12, LG], "#3A3A3E", "mat", undefined, null, undefined, false);
  }
  // plafond, globes, panneau, bannière
  bx(L, [0, 5.45, zc], [X * 2 + 0.6, 0.12, LG], "#F0E8D2", "platre", undefined, null, undefined, false); for (let i = 0; i < 9; i++) { const z = 6 - i * 4.2; tube(L, [0, 5.4, z], [0, 4.85, z], 0.05, "#8A7A5A", "metal"); sp(L, [0, 4.62, z], [0.56, 0.5, 0.56], "#FFF2D0", "lum", undefined, null, 1.25); }
  // cadre de la grande porte du bout
  for (const s of [-1, 1]) bx(L, [s * 2.45, 2.3, COULOIR.z0 + 0.1], [1.2, 4.6, 0.3], "#E8DCBC", "platre", undefined, null, undefined, "mur"); bx(L, [0, 4.75, COULOIR.z0 + 0.1], [6, 1.5, 0.3], "#E8DCBC", "platre", undefined, null, undefined, "mur"); bx(L, [0, 4.0, COULOIR.z0 + 0.26], [3.9, 0.16, 0.2], "#7A5230", "bois", undefined, null, undefined, false);
  banc(L, repere([-1.95, 0, 1.4], PI / 2), 2.2, "#A8743E");
  return L;
});

// ------------------------------------------------------------------ Le conseil de classe
export const conseil = memoLieu(() => {
  const L = liste();
  sol(L, 0, 0.5, 12.4, 10, "#7A5232", "parquet"); for (let i = 0; i < 16; i++) bx(L, [-6.0 + i * 0.8, 5.06, 0.6], [0.78, 0.06, 9.8], i % 2 ? "#B8A88A" : "#B0A080", "sans", undefined, null, undefined, false);
  mur(L, [-6.2, -4.2], [6.2, -4.2], 5, { c: "#C8B890", soubassement: { h: 1.6, c: "#6A4630", k: "bois" }, cadre: "#6A4630", ouv: [{ d: 9.3, l: 1.7, h: 3.5 }] }); mur(L, [-6.2, 5.4], [-6.2, -4.2], 5, { c: "#C2B28A", soubassement: { h: 1.6, c: "#6A4630", k: "bois" }, cadre: "#6A4630", ouv: [{ d: 4.2, l: 2.4, h: 2.6, y: 1.5 }] }); mur(L, [6.2, -4.2], [6.2, 5.4], 5, { c: "#C2B28A", soubassement: { h: 1.6, c: "#6A4630", k: "bois" } });
  fenetre(L, [-6.2, 2.8, 0.0], PI / 2, 2.3, 2.5, { dehors: "#F6E2B4", lum: 1.5, rideau: "#6A2E2E", c: "#6A4630" });
  // couloir vu par la porte vitrée
  bx(L, [3.95, 2.5, -8.4], [6, 5, 0.1], "#F2E6C4", "lum", undefined, null, 0.85, false); sol(L, 3.95, -6.4, 5, 4.2, "#C2B08C", "carrelage"); for (let i = 0; i < 6; i++) bx(L, [2.2 + i * 0.7, 1.6, -8.0], [0.68, 3.1, 0.5], i % 2 ? "#3E6A7A" : "#427080", "tole", undefined, null, undefined, "casier");
  // porte vitrée fermée : bois en bas, carreau clair en haut
  bx(L, [3.95, 0.75, -4.2], [1.6, 1.5, 0.13], "#7A4E2E", "bois", undefined, null, undefined, "porte"); bx(L, [3.95, 3.36, -4.2], [1.6, 0.24, 0.13], "#7A4E2E", "bois", undefined, null, undefined, "porte"); for (const s of [-1, 1]) bx(L, [3.95 + s * 0.72, 2.3, -4.2], [0.16, 2.0, 0.13], "#7A4E2E", "bois", undefined, null, undefined, "porte"); bx(L, [3.95, 2.38, -4.2], [1.3, 1.75, 0.03], "#D8E8EA", "verre", undefined, null, undefined, "vitre"); sp(L, [3.3, 1.55, -4.08], [0.14, 0.14, 0.14], "#D8B44A", "metal");
  table(L, repere([0, 0, 0]), [5.6, 1.18, 1.9], "#6A3E24", "bois", "table"); bx(L, [0, 1.19, 0], [5.0, 0.02, 1.4], "#2E5A44", "tissu", undefined, null, undefined, false);
  for (const x of [-1.55, 0.35]) chaise(L, repere([x, 0, -1.55]), ASSISE(), "#5A3622", "bois", "#7A2A2E"); chaise(L, repere([3.45, 0, 0.05], -PI / 2), ASSISE(), "#5A3622", "bois", "#7A2A2E");
  etagere(L, repere([-2.6, 0, -3.8]), [3.6, 3.8, 0.6], 21, "#5A3622", 4); cadre(L, [1.4, 3.2, -4.02], 0, [1.5, 1.05], texPanneau({ lignes: ["LYCÉE"], ratio: 0.7, fond: "#EADFC4", encre: "#5A3622", bord: "#8A6A4A" })); plante(L, [5.4, 0, -3.3], 1.9, 0, "#7A5A3A", 7);
  tasse(L, [1.0, 1.2, -0.62]); tasse(L, [-2.1, 1.2, -0.55], "#D8E0E4"); pileLivres(L, [2.2, 1.2, -0.45], 4, 2); cy(L, [2.45, 1.3, 0.45], [0.2, 0.26, 0.2], "#2A2A30", "lisse", undefined, null, undefined, false); for (let i = 0; i < 3; i++) tube(L, [2.45, 1.35, 0.45], [2.45 + 0.1 * (i - 1), 1.75, 0.45 + 0.05 * i], 0.03, ["#D0202A", "#2E4A9A", "#E8B03A"][i], "mat");
  return L;
});
/** Bulletin et diplôme sur la table (le diplôme se déplace : `mobile`). */
export const poseBulletin = (L: ListeO, p: V3, ry: number): void => { const M = tr(null, p, [-PI / 2, 0, ry]); bx(L, [0, 0, -0.006], [0.76, 1.0, 0.012], "#F2ECD8", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.004], [0.74, 0.98], texBulletin(), { M, rug: 0.95 }); };
export const poseDiplome = (L: ListeO, p: V3, ry: number): void => { const M = tr(null, p, [-PI / 2, 0, ry]); bx(L, [0, 0, -0.008], [1.12, 0.8, 0.016], "#F2E6C4", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.004], [1.08, 0.76], texDiplome(), { M, rug: 0.95 }); };
export type { M4 };
