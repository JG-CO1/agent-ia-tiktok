/** Décors fixes du lieu « cannes » : bord de mer, chambre d'accueil, cuisine, salon aux portraits, terrain et banc, vestiaire, tunnel, stade. PUR. */
import { ASSISE, affiche, arbre, banc, cadre, chaise, commode, etagere, fenetre, lampadaire, lit, maison, mur, plante, porte, radiateur, repere, sol, suspension, table, tapis, tasse } from "../../../atelier/decors";
import type { Donnees } from "../../../atelier/temps";
import { TERRAIN, but, coupe, mat, pelouse } from "../../commun";
import type { Ou } from "./coupe";
import { B, alea, bx, cy, liste, mel, nuance, pq, sp, tr, tube, type ListeO, type M4, type V3 } from "./outils";
import { texAnnee, texBande, texPortrait, texTactique } from "./toile";

// ------------------------------------------------------------------ Repères partagés avec le jeu et la caméra
/** Banc de touche : il regarde vers +x. */
export const BANC: V3 = [-28.9, 0, 0];
export const HB = 0.47;
/** Vestiaire : demi-largeur, demi-profondeur, hauteur ; miroir au mur de gauche. */
export const V = { x: 6, z: 4.4, h: 4.4, my0: 0.85, my1: 3.55, mz: 2.7 };
/** Cuisine : plateau, plat de frites, tartine. */
export const CUIS = { h: 1.08, plat: [0.95, 1.08, -0.02] as V3, pain: [-0.28, 1.08, -0.42] as V3 };
export const NUIT = { p: [-2.2, 0, 0.35] as V3, h: 0.96 };
export const TEL: V3 = [4.35, 1.12, -1.35];

// ------------------------------------------------------------------ Végétation et objets du Sud
/** Tronc de palmier courbe ; renvoie le sommet. */
export function tronc(L: ListeO, p: V3, h: number, g = 0): V3 {
  const a = alea(g) * 6.28, c = 0.35 + 0.5 * alea(g * 3), n = 7; let q = p;
  for (let i = 1; i <= n; i++) { const u = i / n, r: V3 = [p[0] + Math.cos(a) * c * u * u, p[1] + h * u, p[2] + Math.sin(a) * c * u * u]; tube(L, q, r, 0.46 - 0.16 * u, i % 2 ? "#8A6A48" : "#7A5C3E", "bois"); cy(L, r, [0.52 - 0.16 * u, 0.07, 0.52 - 0.16 * u], "#6A4E34", "bois", undefined, null, undefined, false); q = r; }
  cy(L, [p[0], p[1] + 0.6, p[2]], [0.44, 1.2, 0.44], "#8A6A48", "bois", undefined, null, undefined, "palmier");
  return q;
}
/** Couronne de palmes qui se balancent (à dessiner dans les effets). `vent` 0..1 couche les palmes. */
export function palmes(L: ListeO, s: V3, T: number, g = 0, vent = 0.15, e = 1): void {
  for (let i = 0; i < 11; i++) {
    const a = i * 0.571 + g, M = tr(null, s, [0, a + 0.05 * Math.sin(T * 1.1 + i), 0]), port = 0.75 + 0.35 * alea(i + g * 7), sous = Math.cos(a + 1.2) * vent;
    let y = 0, z = 0;
    for (let k = 0; k < 5; k++) { const t = 0.62 * port - 0.44 * k - 0.05 * Math.sin(T * (1.5 + 2 * vent) + i * 1.7 - k * 0.5) * (1 + 3 * vent) + sous * (0.3 + 0.2 * k), l = 0.56 * e, y1 = y + Math.sin(t) * l, z1 = z + Math.cos(t) * l, w = [0.24, 0.58, 0.66, 0.5, 0.26][k] * e; B(L, [0, (y + y1) / 2, (z + z1) / 2], [w, 0.05, l + 0.06], k % 2 ? "#3E8A46" : "#357A3E", "mat", M, [-t, 0, 0]); B(L, [0, (y + y1) / 2 + 0.03, (z + z1) / 2], [0.07, 0.05, l + 0.06], "#9AB05A", "mat", M, [-t, 0, 0]); y = y1; z = z1; }
  }
  for (let i = 0; i < 5; i++) sp(L, [s[0] + 0.2 * Math.sin(i * 1.3), s[1] - 0.14, s[2] + 0.2 * Math.cos(i * 1.3)], [0.2, 0.24, 0.2], "#C87A2E", "mat");
}
export function parasol(L: ListeO, p: V3, c: string, pen = 0.1): void { const M = tr(null, p, [pen, 0, pen]); cy(L, [0, 1.2, 0], [0.07, 2.4, 0.07], "#F6F2E6", "bois", undefined, M, undefined, false); for (let i = 0; i < 8; i++) B(L, [0.52 * Math.sin(i * 0.785), 2.26, 0.52 * Math.cos(i * 0.785)], [0.86, 0.06, 1.12], i % 2 ? "#FBF8F0" : c, "tissu", M, [0.34, i * 0.785, 0]); }
export function valise(L: ListeO, M: M4): void { B(L, [0, -0.36, 0], [0.3, 0.6, 0.92], "#8A5230", "cuir", M); for (const z of [-0.26, 0.26]) B(L, [0, -0.36, z], [0.32, 0.62, 0.08], "#5E3620", "cuir", M); for (const z of [-0.42, 0.42]) for (const y of [-0.1, -0.62]) B(L, [0, y, z], [0.33, 0.1, 0.1], "#D8B45A", "metal", M); B(L, [0, -0.02, 0], [0.09, 0.08, 0.34], "#3E2616", "cuir", M); }
/** Chaussure de foot seule, abandonnée. */
export function godasse(L: ListeO, p: V3, ry: number, c = "#1E1E22", pen = 0): void { const M = tr(null, p, [0, ry, pen]); B(L, [0, 0.05, 0.04], [0.3, 0.06, 0.62], "#E8E2D4", "mat", M); B(L, [0, 0.17, -0.06], [0.28, 0.2, 0.4], c, "cuir", M); B(L, [0, 0.13, 0.22], [0.27, 0.12, 0.24], c, "cuir", M, [0.15, 0, 0]); for (let i = 0; i < 3; i++) B(L, [0, 0.24 - i * 0.03, 0.04 + i * 0.07], [0.16, 0.03, 0.03], "#F6F2EA", "mat", M); }
const mer = (L: ListeO, x: number, z: number, l: number, p: number, y: number): void => bx(L, [x, y - 0.2, z], [l, 0.4, p], "#2F86C2", "lisse", undefined, null, undefined, false);
const colline = (L: ListeO, p: V3, s: V3, c: string): void => sp(L, p, s, c, "mat");

// ------------------------------------------------------------------ Bord de mer (il marche vers +x, la mer est du côté −z)
export const PALMIERS: Array<[number, number, number, number]> = [[-27, -2.9, 6.6, 6], [-20.5, -2.9, 7.4, 5], [-14, -2.9, 6.8, 1], [-7.5, -2.9, 7.6, 2], [-1, -2.9, 7.0, 3], [5.5, -2.9, 7.4, 4], [-17, 4.6, 7.2, 8], [-9, 4.6, 7.6, 9]];
function bord(L: ListeO): void {
  bx(L, [-14, -0.16, 0.6], [70, 0.32, 9.4], "#E6D8BE", "pave", undefined, null, undefined, "sol");
  for (let i = 0; i < 11; i++) { bx(L, [-46 + i * 6, 0.24, -4.3], [5.9, 0.5, 0.44], "#F4EEE0", "platre", undefined, null, undefined, "muret"); bx(L, [-46 + i * 6, 0.52, -4.3], [5.96, 0.09, 0.6], "#FFFFFF", "pierre", undefined, null, undefined, false); }
  bx(L, [-14, -0.75, -10], [80, 0.5, 11.6], "#F2DAA6", "mat", undefined, null, undefined, "sable"); mer(L, -14, -70, 260, 112, -0.68);
  PALMIERS.forEach(([x, z, h, g]) => { tronc(L, [x, 0, z], h, g); bx(L, [x, 0.03, z], [1.3, 0.1, 1.3], "#B8A07A", "pierre", undefined, null, undefined, false); });
  [[-24, -9, "#E8553A"], [-19, -7.6, "#2E8AC8"], [-14.5, -9.6, "#F2B83A"], [-10, -7.8, "#E8553A"], [-5.4, -9.4, "#3AA88A"]].forEach(([x, z, c], i) => { parasol(L, [x as number, -0.5, z as number], c as string, 0.05 + 0.04 * i); B(L, [(x as number) + 0.8, -0.42, (z as number) + 0.4], [0.9, 0.08, 1.9], i % 2 ? "#F6F2E6" : (c as string), "tissu", null, [0, 0.3 * i, 0]); });
  for (let i = 0; i < 3; i++) lampadaire(L, [-26 + i * 10, 0, 7.1], -1.57, 0, 5.4);
  for (let i = 0; i < 6; i++) maison(L, repere([-10 - i * 7.2, 0, 12 - i * 0.5], Math.PI), { l: 6.8, h: 7 + 2.4 * alea(i * 3), p: 6, c: ["#F4E4C4", "#F0C8A0", "#FBF4E6", "#E8B48A", "#F6E8D0", "#EED6B4"][i], toit: "#C8744A", volets: ["#4A8AA8", "#5E9A6E", "#3E7AA0"][i % 3], porte: "#7A4A2A", etages: 3 });
  colline(L, [-70, -3, -26], [70, 22, 40], "#7E9A78"); colline(L, [-92, -4, -52], [80, 34, 44], "#93AAA6"); colline(L, [-110, -6, 14], [80, 30, 50], "#8AA48A");
  for (let i = 0; i < 26; i++) B(L, [-46 - 14 * alea(i), 1 + 4 * alea(i * 3), -10 - 22 * alea(i * 5)], [1.6, 1.4, 1.4], ["#FBF4E6", "#F0C8A0", "#F4E4C4"][i % 3], "platre");
}

// ------------------------------------------------------------------ La chambre d'accueil
function chambre(L: ListeO): void {
  sol(L, 0, 0, 7, 6.4, "#C08A54"); const c = { c: "#F2E2C6", k: "platre" as const };
  mur(L, [-3, -2.8], [3.4, -2.8], 3.9, { ...c, ouv: [{ d: 0.9, l: 1.9, h: 1.7, y: 1.25 }] }); mur(L, [-3, 3], [-3, -2.8], 3.9, c); mur(L, [3.4, -2.8], [3.4, 3], 3.9, { ...c, ouv: [{ d: 1.0, l: 1.7, h: 3.2 }] });
  bx(L, [0.2, 4.0, 0], [6.6, 0.2, 6.2], "#FBF6EA", "platre", undefined, null, undefined, "plafond");
  fenetre(L, [-1.15, 2.1, -2.8], 0, 1.9, 1.7, { dehors: "#BFE4FA", lum: 1.25, rideau: "#F6F0E0" });
  bx(L, [-1.15, 1.62, -2.93], [1.86, 0.5, 0.02], "#2F86C2", "lum", undefined, null, 0.9, false);
  lit(L, repere([-1.55, 0, -1.55], Math.PI / 2), [1.5, 2.7], "#8A5A34", "#F6F0E4", "#5A8AB8", 0.72);
  commode(L, repere(NUIT.p, Math.PI / 2), [0.95, NUIT.h, 0.78], "#9A6A3E", 2);
  tapis(L, [0.7, 0, 0.8], [2.6, 1.8], "#C8623A", "#F2D8A8", 0.1);
  const vm = repere([-0.7, 0.86, -1.6], 0.2); B(L, [0, 0.07, 0], [1.05, 0.16, 0.72], "#8A5230", "cuir", vm); B(L, [0, 0.42, -0.38], [1.05, 0.72, 0.1], "#7A4628", "cuir", vm, [-0.25, 0, 0]); for (let i = 0; i < 3; i++) B(L, [-0.32 + i * 0.32, 0.19, 0], [0.28, 0.14, 0.5], ["#C8262E", "#F6F4EE", "#2E5AA8"][i], "tissu", vm, [0, 0.1 * i, 0]);
  etagere(L, repere([1.9, 0, -2.45], 0), [1.6, 2.5, 0.5], 4, "#A87A4A", 4, 0.6);
  affiche(L, [-2.84, 2.75, 1.7], Math.PI / 2, [0.9, 0.66], texTactique(), 0.04);
  suspension(L, [0.5, 2.9, 0.2], 3.9, "#E8B04A", 1);
  godasse(L, [1.3, 0, 1.6], 0.5); godasse(L, [1.75, 0, 1.5], 0.9, "#1E1E22", 0);
}

// ------------------------------------------------------------------ La cuisine du mercredi
function cuisine(L: ListeO): void {
  sol(L, 0, 0, 9.6, 8.4, "#E8DCC4", "carrelage"); const c = { c: "#F6E6B8", k: "platre" as const, soubassement: { h: 1.5, c: "#F6F2E6", k: "carrelage" as const } };
  mur(L, [-4.6, -3.4], [4.6, -3.4], 4, { ...c, ouv: [{ d: 3.2, l: 2.4, h: 1.7, y: 1.75 }] }); mur(L, [-4.6, 4], [-4.6, -3.4], 4, c); mur(L, [4.6, -3.4], [4.6, 4], 4, { ...c, ouv: [{ d: 0.7, l: 1.7, h: 3.3 }] });
  fenetre(L, [-0.2, 2.6, -3.4], 0, 2.4, 1.7, { dehors: "#C4E6FA", lum: 1.2, rideau: "#E8604A" });
  bx(L, [-0.2, 1.98, -3.54], [2.36, 0.4, 0.02], "#2F86C2", "lum", undefined, null, 0.9, false);
  table(L, repere([0.1, 0, 0.02]), [3.7, CUIS.h, 1.56], "#B87E48");
  chaise(L, repere([0, 0, -1.2]), ASSISE(0.96), "#9A6236", "bois", "#D85A3A"); chaise(L, repere([-2.45, 0, 0.4], 1.45), ASSISE(1), "#9A6236", "bois", "#4A8AA8");
  for (let i = 0; i < 4; i++) { const x = -3.9 + i * 1.1; if (i === 3) continue; bx(L, [x, 0.66, -2.85], [1.06, 1.32, 0.86], "#F2EEE2", "bois", undefined, null, undefined, "meuble"); B(L, [x, 0.7, -2.4], [0.9, 1.0, 0.05], "#FBF8F0", "bois"); sp(L, [x + 0.34, 0.95, -2.35], [0.09, 0.09, 0.09], "#C89A3A", "metal"); }
  B(L, [-2.8, 1.36, -2.84], [3.3, 0.09, 0.94], "#8A5A34", "bois");
  // cuisinière, friteuse, hotte
  bx(L, [2.55, 0.68, -2.82], [1.3, 1.36, 0.92], "#E8ECF0", "lisse", undefined, null, undefined, "cuisiniere"); B(L, [2.55, 0.62, -2.34], [1.0, 0.72, 0.05], "#2A2E38", "lisse"); for (let i = 0; i < 4; i++) cy(L, [2.12 + i * 0.29, 1.2, -2.33], [0.13, 0.08, 0.13], "#3A3E4A", "lisse", [1.57, 0, 0], null, undefined, false);
  cy(L, [2.55, 1.62, -2.8], [0.86, 0.5, 0.86], "#3A3E46", "metal", undefined, null, undefined, false); tube(L, [2.9, 1.74, -2.55], [3.35, 1.92, -2.1], 0.08, "#2A2A30", "metal");
  bx(L, [2.55, 3.45, -2.95], [1.5, 0.7, 0.8], "#DDE2E8", "metal", undefined, null, undefined, "hotte");
  // étagère de bocaux, horloge, calendrier, casseroles
  B(L, [-2.75, 2.75, -3.12], [2.5, 0.09, 0.42], "#9A6236", "bois"); for (let i = 0; i < 6; i++) { cy(L, [-3.75 + i * 0.4, 2.99, -3.12], [0.28, 0.4, 0.28], ["#D8623A", "#E8C050", "#7A9A4A", "#C89A6A", "#B83A3A", "#F0E0B8"][i], "verre", undefined, null, undefined, false); cy(L, [-3.75 + i * 0.4, 3.22, -3.12], [0.3, 0.07, 0.3], "#C83A34", "metal", undefined, null, undefined, false); }
  for (let i = 0; i < 3; i++) { cy(L, [-3.5 + i * 0.75, 2.24, -3.14], [0.5 - i * 0.08, 0.12, 0.5 - i * 0.08], "#C8804A", "metal", [1.57, 0, 0], null, undefined, false); }
  cy(L, [1.55, 3.3, -3.2], [0.72, 0.09, 0.72], "#FFFFFF", "lisse", [1.57, 0, 0], null, undefined, false); cy(L, [1.55, 3.3, -3.22], [0.84, 0.09, 0.84], "#C83A34", "lisse", [1.57, 0, 0], null, undefined, false); B(L, [1.55, 3.4, -3.14], [0.04, 0.26, 0.03], "#22252E", "mat"); B(L, [1.63, 3.3, -3.14], [0.2, 0.05, 0.03], "#22252E", "mat");
  plante(L, [-3.9, 1.4, -2.85], 0.8, 0, "#C86A3E", 2); tasse(L, [-1.35, CUIS.h, 0.35], "#E8604A"); suspension(L, [0.1, 3.3, 0.1], 4, "#D8502E", 1);
  // carafe, verre, baguette
  cy(L, [-1.05, CUIS.h + 0.32, -0.1], [0.34, 0.62, 0.34], "#BFE0EA", "verre", undefined, null, undefined, false); cy(L, [-1.05, CUIS.h + 0.2, -0.1], [0.28, 0.36, 0.28], "#E8803A", "lisse", undefined, null, undefined, false);
  for (let i = 0; i < 7; i++) B(L, [-1.0 + i * 0.16, CUIS.h + 0.1, 0.52], [0.17, 0.2 - 0.02 * Math.abs(i - 3), 0.27 - 0.02 * Math.abs(i - 3)], i % 2 ? "#D8944A" : "#C8823A", "papier", null, [0, 0.3, 0.05]);
}

// ------------------------------------------------------------------ Le salon aux portraits
/** Cadres du mur : [x, y, indice]. Le dernier est le sien. */
export const CADRES: Array<[number, number, number]> = [[-3.7, 2.75, 0], [-3.6, 1.62, 1], [-2.55, 2.7, 2], [-2.45, 1.55, 3], [-1.4, 2.78, 4], [-1.3, 1.64, 5], [-0.25, 2.68, 6], [-0.15, 1.56, 7], [0.9, 2.76, 8], [1.0, 1.62, 9], [2.05, 2.62, 10]];
function salon(L: ListeO): void {
  sol(L, 0.4, 0, 12, 8, "#B07A48"); const c = { c: "#DCE6D4", k: "platre" as const, soubassement: { h: 0.95, c: "#F4EFE0", k: "bois" as const } };
  mur(L, [-5.6, -2.4], [6.2, -2.4], 4, c); mur(L, [6.2, -2.4], [6.2, 4], 4, { ...c, ouv: [{ d: 1.6, l: 1.8, h: 1.9, y: 1.4 }] }); mur(L, [-5.6, 4], [-5.6, -2.4], 4, c);
  fenetre(L, [6.2, 2.35, 0.1], -Math.PI / 2, 1.8, 1.9, { dehors: "#FFE8C0", lum: 1.2, rideau: "#E8B04A" });
  CADRES.forEach(([x, y, i]) => cadre(L, [x, y, -2.2], 0, i === 10 ? [0.98, 1.22] : [0.72, 0.9], texPortrait(i, i === 10), ["#8A5A34", "#C89A3A", "#3E2E24", "#D8D0C0"][i % 4], 0.03 * (alea(i) - 0.5)));
  commode(L, repere([-2.6, 0, -1.95]), [2.2, 0.98, 0.7], "#9A6A3E", 2); plante(L, [-3.3, 0.98, -1.95], 0.8, 0, "#3E7AA0", 5);
  table(L, repere([TEL[0], 0, TEL[2]]), [1.2, TEL[1], 0.9], "#8A5A34", "bois", "gueridon"); B(L, [TEL[0], TEL[1] + 0.012, TEL[2]], [1.0, 0.03, 0.74], "#FBF6EA", "tissu");
  tapis(L, [0.6, 0, 0.8], [5.4, 3], "#B8483A", "#F0D8A8"); etagere(L, repere([5.5, 0, 2.6], -Math.PI / 2), [1.8, 2.8, 0.5], 9);
}
/** Téléphone à cadran : socle, cadran, berceau (le combiné est dessiné à part). */
export function cadran(L: ListeO, p: V3, ry: number, tourne = 0): void {
  const M = repere(p, ry), c = "#C8323A"; B(L, [0, 0.1, 0.02], [0.72, 0.2, 0.62], c, "lisse", M); B(L, [0, 0.27, -0.08], [0.6, 0.2, 0.36], nuance(c, 0.92), "lisse", M, [-0.25, 0, 0]);
  const D = tr(M, [0, 0.27, 0.13], [-0.95, 0, 0]); cy(L, [0, 0, 0], [0.44, 0.05, 0.44], "#F6F2E6", "lisse", [1.57, 0, 0], D, undefined, false); for (let i = 0; i < 10; i++) { const a = 0.6 + i * 0.5 + tourne; cy(L, [0.155 * Math.sin(a), 0.155 * Math.cos(a), 0.03], [0.075, 0.03, 0.075], "#3A2A2A", "lisse", [1.57, 0, 0], D, undefined, false); } cy(L, [0, 0, 0.03], [0.14, 0.03, 0.14], c, "lisse", [1.57, 0, 0], D, undefined, false);
  for (const s of [-1, 1]) B(L, [s * 0.2, 0.42, -0.1], [0.08, 0.14, 0.24], nuance(c, 0.8), "lisse", M);
}
/** Combiné : barre et deux coupelles, le long de y. */
export function combine(L: ListeO, M: M4): void { B(L, [0, 0, 0], [0.11, 0.6, 0.12], "#C8323A", "lisse", M); for (const s of [-1, 1]) cy(L, [-0.07, s * 0.29, 0], [0.26, 0.16, 0.26], "#C8323A", "lisse", [0, 0, 1.57], M, undefined, false); }

// ------------------------------------------------------------------ Le terrain et le banc de touche
const PINS: Array<[number, number, number]> = [[-39, -26, 6.4], [-41, -14, 7.2], [-38.5, 16, 6.6], [-40.5, 27, 7.4], [38, -20, 7], [40, 6, 6.6], [39, 24, 7.4]];
export const PALMT: Array<[number, number, number, number]> = [[-34.5, -8.5, 6.6, 1], [-35.2, 7.6, 7.2, 2], [-33.8, 19, 6.4, 3], [-34.6, -21, 7, 5]];
/** Boîtes longues et très plates (lignes, bandes de tonte) recoupées en tronçons de 6 u au plus, épais de 0,05 : le dessus garde sa hauteur. */
export function tronconne(L: ListeO): ListeO {
  L.b = L.b.flatMap((q) => {
    const E = q.m.elements, s = [0, 4, 8].map((i) => Math.hypot(E[i], E[i + 1], E[i + 2])), long = s[0] > s[2] ? 0 : 2;
    if (s[1] >= 0.05 || s[long] <= 3) return [q];
    const n = Math.ceil(s[long] / 6), o = long * 4, dy = 0.05 / s[1];
    return Array.from({ length: n }, (_, i) => {
      const m = q.m.clone(), e = m.elements, k = (i + 0.5) / n - 0.5;
      for (let j = 0; j < 3; j++) { e[12 + j] += E[o + j] * k - (E[4 + j] / s[1]) * (0.025 - s[1] / 2); e[o + j] = E[o + j] / n; e[4 + j] = E[4 + j] * dy; }
      return { ...q, m };
    });
  });
  return L;
}
function terrain(L: ListeO): void {
  bx(L, [0, -0.45, -40], [360, 0.5, 460], "#5E9A4C", "herbe", undefined, null, undefined, false); pelouse(L, { c: "#5CA850", c2: "#529C48" }); but(L, 0, TERRAIN.p, 1); but(L, 0, -TERRAIN.p, -1);
  bx(L, [BANC[0], -0.03, 0], [2.6, 0.08, 9], "#C8B48A", "pierre", undefined, null, undefined, "sol");
  for (let i = -8; i <= 8; i++) { bx(L, [-32.4, 0.55, i * 5], [0.14, 1.1, 0.14], "#F6F4EE", "metal", undefined, null, undefined, "barriere"); for (const y of [0.55, 1.05]) B(L, [-32.4, y, i * 5 + 2.5], [0.1, 0.1, 4.9], "#F6F4EE", "metal"); }
  PINS.forEach(([x, z, h], i) => arbre(L, [x, 0, z], h, 0, { c: ["#3E7A46", "#4A8A4E"][i % 2], tronc: "#7A5638", g: i })); PALMT.forEach(([x, z, h, g]) => tronc(L, [x, 0, z], h, g));
  for (let i = 0; i < 5; i++) maison(L, repere([-52, 0, -36 + i * 17], Math.PI / 2), { l: 9, h: 6 + 2 * alea(i), p: 7, c: ["#F4E4C4", "#F0C8A0", "#FBF4E6", "#E8B48A", "#F6E8D0"][i], toit: "#C8744A", volets: "#4A8AA8", porte: "#7A4A2A", etages: 2 });
  colline(L, [-120, -6, -30], [120, 44, 170], "#8AA68A"); colline(L, [130, -6, 0], [120, 40, 190], "#93AAA6"); colline(L, [20, -8, -190], [240, 46, 120], "#93AAA6"); colline(L, [-30, -8, 170], [240, 40, 100], "#8AA68A");
  // petite tribune en face, plots, filet de ballons
  for (let i = 0; i < 4; i++) for (let k = -3; k <= 3; k++) bx(L, [31.5 + i * 0.95, 0.35 + i * 0.5, k * 5.9], [0.95, 0.7 + i * 0.5 + i * 0.5, 5.8], i % 2 ? "#D8D2C4" : "#CCC6B8", "beton", undefined, null, undefined, "gradin");
  for (const z of [-34, 34]) for (const x of [-31, 31]) mat(L, [x, 0, z], 15, 0);
  for (let i = 0; i < 5; i++) { cy(L, [-30.4, 0.18, 4.6 + i * 0.5], [0.2, 0.36, 0.2], "#F0702E", "lisse", undefined, null, undefined, false); cy(L, [-30.4, 0.03, 4.6 + i * 0.5], [0.4, 0.05, 0.4], "#F0702E", "lisse", undefined, null, undefined, false); }
}
/** Le banc de touche : du milieu, il s'allonge vers −z de `a` u et vers +z de `b` u (un tronçon de 3,6 u à la fois, qui claque en place). */
export function touche(L: ListeO, a = 0, b = 0): void {
  banc(L, repere(BANC, Math.PI / 2), 3.6, "#A8703E", HB);
  for (const [s, l] of [[-1, a], [1, b]] as Array<[number, number]>) for (let i = 1; (i - 0.8) * 3.6 < l; i++) { const k = Math.min(1, (l / 3.6 - i + 0.8) / 0.8), r = 1 - (1 - k) ** 3; banc(L, repere([BANC[0], -1.5 * (1 - r) + 0.5 * r * (1 - r), BANC[2] + s * i * 3.62], Math.PI / 2, 1), 3.6, i % 2 ? "#9E6838" : "#A8703E", HB); }
}

// ------------------------------------------------------------------ Le vestiaire
export const CROCHETS = [-4.6, -3.4, -2.2, -1.0, 0.45, 1.7, 2.9, 4.1];
export function vestiaire(L: ListeO, miroir: boolean): void {
  const { x, z, h } = V, c = { c: "#DCE4DE", k: "platre" as const, soubassement: { h: 1.75, c: "#C8DCDC", k: "carrelage" as const } };
  sol(L, 0, 0, 2 * x + 0.6, 2 * z + 0.6, "#CDD8D8", "carrelage"); bx(L, [0, h + 0.1, 0], [2 * x + 0.6, 0.2, 2 * z + 0.6], "#EEF0EA", "platre", undefined, null, undefined, "plafond");
  mur(L, [-x, -z - 0.15], [x, -z - 0.15], h, c); mur(L, [x, z + 0.15], [-x, z + 0.15], h, c);
  mur(L, [x + 0.15, -z], [x + 0.15, z], h, { ...c, ouv: [{ d: 0.7, l: 2.6, h: 0.95, y: 2.95 }, { d: z + 0.55, l: 1.9, h: 3.3 }] });
  if (miroir) mur(L, [-x - 0.15, z], [-x - 0.15, -z], h, { ...c, corniche: null, plinthe: null, cadre: "#8A9298", ouv: [{ d: z - V.mz, l: 2 * V.mz, h: V.my1 - V.my0, y: V.my0 }] });
  else { mur(L, [-x - 0.15, z], [-x - 0.15, -z], h, c); bx(L, [-x + 0.03, (V.my0 + V.my1) / 2, 0], [0.08, V.my1 - V.my0, 2 * V.mz], "#A8C0C8", "metal", undefined, null, undefined, "miroir"); for (const y of [V.my0, V.my1]) B(L, [-x + 0.06, y, 0], [0.14, 0.12, 2 * V.mz + 0.1], "#8A9298", "metal"); for (const s of [-1, 1]) B(L, [-x + 0.06, (V.my0 + V.my1) / 2, s * V.mz], [0.14, V.my1 - V.my0, 0.12], "#8A9298", "metal"); }
  bx(L, [x + 0.12, 3.42, -z + 2.0], [0.02, 0.92, 2.56], "#FFD8A0", "lum", undefined, null, 1.5, false);
  // banc du fond, planche à crochets, étiquettes, maillots
  for (let i = 0; i < 3; i++) banc0(L, [-3.5 + i * 3.5, 0, -z + 0.5]);
  for (let i = 0; i < 2; i++) B(L, [-2.7 + i * 5.4, 1.72, -z + 0.05], [5.4, 0.2, 0.09], "#A8703E", "bois");
  CROCHETS.forEach((u, i) => {
    B(L, [u, 1.7, -z + 0.16], [0.07, 0.07, 0.2], "#8A9298", "metal"); B(L, [u, 1.76, -z + 0.27], [0.07, 0.17, 0.06], "#8A9298", "metal");
    if (i !== 4) { pq(L, [u + 0.05, 2.03, -z + 0.03], [0.8, 0.27], texBande("", i), { rug: 0.9, r: [0, 0, 0.04 * (alea(i) - 0.5)] }); habit(L, [u, 1.66, -z + 0.24], i % 3 === 1 ? "#A8ACB2" : "#C8262E", i); }
  });
  for (let i = 0; i < 5; i++) godasse(L, [-4.8 + i * 2.1 + 0.3 * alea(i), 0, -z + 1.15 + 0.12 * alea(i * 3)], 0.5 * (alea(i * 7) - 0.5), i % 2 ? "#1E1E22" : "#2E2A26");
  // casiers, tableau, radiateur, tuyaux
  for (let i = 0; i < 4; i++) { bx(L, [-4.4 + i * 0.98, 1.35, z - 0.33], [0.94, 2.7, 0.62], i % 2 ? "#5E86A0" : "#54789A", "metal", undefined, null, undefined, "casier"); for (let k = 0; k < 4; k++) B(L, [-4.4 + i * 0.98, 2.3 - k * 0.09, z - 0.65], [0.5, 0.03, 0.03], "#2E4458", "metal"); B(L, [-4.1 + i * 0.98, 1.3, z - 0.66], [0.06, 0.22, 0.05], "#D8DCE0", "metal"); }
  cadre(L, [1.6, 2.6, z - 0.02], Math.PI, [2.2, 1.45], texTactique(), "#7A5232"); radiateur(L, repere([3.9, 0, z - 0.25], Math.PI), 1.8, 1.1);
  for (const y of [3.75, 3.95]) for (let i = 0; i < 2; i++) tube(L, [-6 + i * 6, y, -z + 0.12], [0 + i * 6, y, -z + 0.12], 0.1, y > 3.8 ? "#C8623A" : "#8A9298", "metal");
}
const banc0 = (L: ListeO, p: V3): void => { bx(L, [p[0], 0.44, p[2]], [3.46, 0.1, 0.7], "#B07A46", "bois", undefined, null, undefined, "banc"); for (const s of [-1, 1]) bx(L, [p[0] + s * 1.4, 0.2, p[2]], [0.1, 0.4, 0.6], "#6A7280", "metal", undefined, null, undefined, false); };
/** Maillot pendu à son crochet. */
function habit(L: ListeO, p: V3, c: string, g: number): void { const M = tr(null, p, [0, 0.2 * (alea(g) - 0.5), 0.06 * (alea(g * 3) - 0.5)]); B(L, [0, -0.42, 0], [0.7, 0.76, 0.12], c, "tissu", M); for (const s of [-1, 1]) B(L, [s * 0.42, -0.24, 0], [0.22, 0.42, 0.11], c, "tissu", M, [0, 0, s * 0.32]); B(L, [0, -0.06, 0], [0.28, 0.08, 0.14], "#F6F4EE", "tissu", M); }

// ------------------------------------------------------------------ Le tunnel et le stade
function tunnel(L: ListeO): void {
  bx(L, [0, -0.15, -2], [5, 0.3, 30], "#6E7480", "beton", undefined, null, undefined, "sol");
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { bx(L, [s * 2.35, 1.9, -14 + i * 5.6], [0.3, 3.8, 5.56], "#A8AEB4", "beton", undefined, null, undefined, "mur"); B(L, [s * 2.19, 0.75, -14 + i * 5.6], [0.04, 1.5, 5.56], "#B82A30", "lisse"); B(L, [s * 2.18, 1.56, -14 + i * 5.6], [0.05, 0.1, 5.56], "#F6F4EE", "lisse"); }
  for (let i = 0; i < 5; i++) { bx(L, [0, 3.9, -14 + i * 5.6], [5, 0.2, 5.56], "#8A9098", "beton", undefined, null, undefined, "plafond"); B(L, [0, 3.76, -14 + i * 5.6], [0.3, 0.09, 2.2], "#FFF4DC", "lum", null, undefined, 1.8); B(L, [0, 3.7, -11.4 + i * 5.6], [4.6, 0.34, 0.34], "#7A8088", "beton"); }
  bx(L, [0, 1.95, -10.6], [4.8, 3.9, 0.3], "#C4C8CC", "platre", undefined, null, undefined, "mur"); pq(L, [-0.92, 2.5, -10.42], [2.4, 0.9], texAnnee("1989", "#B82A30"), { alpha: true, rug: 0.9 });
  for (const s of [-1, 1]) tube(L, [s * 1.9, 3.5, -10], [s * 1.9, 3.5, -4.2], 0.1, "#C8623A", "metal");
}
function stade(L: ListeO): void { pelouse(L, {}); for (const [x, z] of [[-32, -36], [32, -36], [-32, 46], [32, 46]]) mat(L, [x, 0, z], 22, 1); but(L, 0, -TERRAIN.p, -1); }

const FAIRE: Record<Ou, (L: ListeO) => void> = { bord, chambre, cuisine, salon, terrain, vestiaire: (L) => vestiaire(L, false), miroir: (L) => { vestiaire(L, true); avenir(L); }, tunnel, stade };
/** Derrière le miroir : la pelouse et les gradins de ce qui l'attend. */
function avenir(L: ListeO): void { bx(L, [-22, -0.16, 0], [31, 0.3, 60], "#4E9A46", "herbe", undefined, null, undefined, "sol"); for (let i = 0; i < 4; i++) B(L, [-9 - i * 3, 0.0, 0], [1.5, 0.03, 40], "#5CAC52", "herbe"); }
export function fixe(ou: string, _d: Donnees): ListeO { const L = liste(); FAIRE[ou as Ou]?.(L); return tronconne(L); }
export { coupe, mel, porte };
