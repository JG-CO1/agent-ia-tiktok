/** Décors fixes du lieu « nom », première partie : le salon doré de l'Académie, le sous-main (gros plans de la lettre), le bureau de Stockholm, la maison des Curie. PUR. */
import { affiche, cadre, chaise, etagere, fenetre, mur, repere, sol, table, tapis } from "../../../atelier/decors";
import { B, C, PI, alea, aPlat, base, bx, cy, encrier, liste, livres, nuance, pq, sp, tr, tube, type ListeO, type M4, type V3 } from "./outils";
import { texMaths } from "./toile";

const OR = "#D8A83E", OR2 = "#F0CC70";
/** Panneau mural mouluré (cadre doré), centré en `p`, face vers +z local. */
function boiserie(L: ListeO, p: V3, ry: number, l: number, h: number, fond: string): void {
  const M = tr(null, p, [0, ry, 0]); B(L, [0, 0, 0.02], [l, h, 0.05], fond, "bois", undefined, M);
  for (const s of [-1, 1]) { B(L, [s * (l / 2 - 0.06), 0, 0.06], [0.07, h, 0.06], OR, "metal", undefined, M); B(L, [0, s * (h / 2 - 0.06), 0.06], [l, 0.07, 0.06], OR, "metal", undefined, M); for (const q of [-1, 1]) sp(L, [s * (l / 2 - 0.12), q * (h / 2 - 0.12), 0.09], [0.2, 0.2, 0.1], OR2, "metal", undefined, M); }
}
// ------------------------------------------------------------------ Le salon de l'Académie
/** Places des six savants : quatre derrière la table, deux aux bouts (tournés vers nous). [x, z, lacet]. */
export const PLACES: Array<[number, number, number]> = [[-2.8, -1.68, 0.05], [-0.95, -1.68, 0.02], [0.95, -1.68, -0.02], [2.8, -1.68, -0.05], [-4.56, 0.1, 1.25], [4.56, 0.1, -1.25]];
export const TAPIS_TABLE = 1.2;
function salon(): ListeO {
  const L = liste(); sol(L, 0, 0.6, 18, 13.6, "#A87446"); tapis(L, [0, 0, 0.3], [12.4, 6.4], "#7E2A32", "#D8A858");
  const F = [{ d: 1.5, l: 1.8, h: 4.0, y: 0.7 }, { d: 5.6, l: 1.8, h: 4.0, y: 0.7 }, { d: 9.7, l: 1.8, h: 4.0, y: 0.7 }];
  mur(L, [-9, -5], [9, -5], 6.6, { c: "#E9DEC6", soubassement: { h: 1.1, c: "#D9C8A4", k: "bois" }, corniche: OR }); mur(L, [-9, 7], [-9, -5], 6.6, { c: "#E9DEC6", ouv: F, cadre: "#F2EAD8", corniche: OR }); mur(L, [9, -5], [9, 7], 6.6, { c: "#E9DEC6", soubassement: { h: 1.1, c: "#D9C8A4", k: "bois" }, corniche: OR }); mur(L, [9, 7], [-9, 7], 6.6, { c: "#DCCFB4", corniche: OR });
  for (const z of [4.6, 0.5, -3.6]) { fenetre(L, [-9, 2.7, z], PI / 2, 1.7, 3.9, { dehors: "#DCEBF6", lum: 0.95 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B(L, [-8.72 + 0.05 * (i % 2), 2.8, z + s * (1.02 + i * 0.16)], [0.12, 4.8, 0.17], i % 2 ? "#7A2430" : "#97303C", "tissu"); B(L, [-8.7, 5.25, z], [0.24, 0.42, 2.9], "#97303C", "tissu"); B(L, [-8.62, 5.02, z], [0.26, 0.08, 2.9], OR, "metal"); }
  // mur du fond : cheminée de marbre, grand miroir doré, boiseries, bustes de plâtre
  for (const [x, l] of [[-7.4, 2.0], [-4.7, 2.6], [4.7, 2.6], [7.4, 2.0]]) boiserie(L, [x, 3.5, -4.84], 0, l, 3.6, "#E2D3B2");
  bx(L, [0, 0.75, -4.5], [3.2, 1.5, 0.7], "#D8CEC4", "pierre", undefined, null, undefined, "cheminée"); B(L, [0, 1.56, -4.45], [3.6, 0.16, 0.9], "#ECE4DA", "pierre"); B(L, [0, 0.62, -4.13], [1.7, 1.0, 0.05], "#241C1A", "mat"); for (let i = 0; i < 5; i++) sp(L, [-0.4 + i * 0.2, 0.3 + 0.06 * (i % 2), -4.08], [0.2, 0.3, 0.1], i % 2 ? "#FFB040" : "#FF8A30", "lum", undefined, null, 1.1);
  B(L, [0, 3.7, -4.82], [2.7, 3.7, 0.08], "#A9BAC6", "lisse"); for (const s of [-1, 1]) { B(L, [s * 1.42, 3.7, -4.76], [0.22, 4.0, 0.16], OR, "metal"); B(L, [0, 3.7 + s * 1.92, -4.76], [3.06, 0.22, 0.16], OR, "metal"); sp(L, [s * 1.42, 5.62, -4.68], [0.4, 0.4, 0.24], OR2, "metal"); } sp(L, [0, 5.78, -4.66], [0.8, 0.6, 0.26], OR2, "metal");
  B(L, [0, 1.98, -4.45], [0.6, 0.66, 0.3], OR, "metal"); C(L, [0, 2.06, -4.28], [0.42, 0.04, 0.42], "#F6F0E0", "lisse", [PI / 2, 0, 0]); B(L, [0, 2.12, -4.25], [0.03, 0.15, 0.02], "#22202A"); B(L, [0.05, 2.06, -4.25], [0.12, 0.03, 0.02], "#22202A"); for (const x of [-1.3, 1.3]) { C(L, [x, 1.86, -4.45], [0.16, 0.44, 0.16], OR, "metal"); for (const q of [-1, 0, 1]) { C(L, [x + q * 0.17, 2.24, -4.45], [0.07, 0.3, 0.07], "#F6EEDC", "lisse"); sp(L, [x + q * 0.17, 2.46, -4.45], [0.07, 0.14, 0.07], "#FFD080", "lum", undefined, null, 1.2); } }
  for (const x of [-3.05, 3.05, -6.1, 6.1]) { bx(L, [x, 0.75, -4.4], [0.6, 1.5, 0.6], "#CFC2AE", "pierre", undefined, null, undefined, "socle"); B(L, [x, 1.72, -4.4], [0.66, 0.42, 0.4], "#EDE6DA", "platre"); B(L, [x, 2.2, -4.36], [0.42, 0.52, 0.44], "#F2ECE2", "platre"); B(L, [x, 2.5, -4.4], [0.46, 0.14, 0.5], "#E2DACC", "platre"); B(L, [x, 1.98, -4.18], [0.32, 0.2, 0.14], "#E2DACC", "platre"); }
  boiserie(L, [8.84, 3.5, -2.6], -PI / 2, 2.8, 3.6, "#E2D3B2"); boiserie(L, [8.84, 3.5, 0.8], -PI / 2, 2.8, 3.6, "#E2D3B2"); boiserie(L, [8.84, 3.5, 4.2], -PI / 2, 2.8, 3.6, "#E2D3B2"); for (let i = 0; i < 5; i++) boiserie(L, [-7 + i * 3.5, 3.4, 6.84], PI, 2.9, 4.6, "#D8C8A6");
  // lustre
  C(L, [0, 5.9, 0.2], [0.06, 1.4, 0.06], OR, "metal"); sp(L, [0, 5.2, 0.2], [0.5, 0.5, 0.5], OR2, "metal"); for (let i = 0; i < 10; i++) { const a = (i * PI) / 5, x = Math.sin(a) * 1.25, z = 0.2 + Math.cos(a) * 1.25; tube(L, [0, 5.05, 0.2], [x, 5.0, z], 0.05, OR, "metal"); C(L, [x, 5.15, z], [0.09, 0.3, 0.09], "#F6EEDC", "lisse"); sp(L, [x, 5.37, z], [0.08, 0.16, 0.08], "#FFD690", "lum", undefined, null, 1.3); for (let k = 0; k < 3; k++) sp(L, [x * 0.92, 4.84 - k * 0.12, 0.2 + (z - 0.2) * 0.92], [0.07, 0.11, 0.07], "#E8F2FA", "verre"); }
  // la table : tapis bordeaux à galon doré, encriers, chandeliers, papiers
  const t0: V3 = [0, 0, 0]; table(L, repere(t0), [7.9, 1.18, 2.0], "#6A4228"); B(L, [0, 1.19, 0], [8.0, 0.03, 2.1], "#8C2F3A", "tissu"); B(L, [0, 0.98, 1.045], [8.0, 0.42, 0.03], "#7C2832", "tissu"); B(L, [0, 0.79, 1.06], [8.0, 0.07, 0.035], OR, "metal"); for (const s of [-1, 1]) { B(L, [s * 4.0, 0.98, 0], [0.03, 0.42, 2.1], "#7C2832", "tissu"); B(L, [s * 4.01, 0.79, 0], [0.035, 0.07, 2.1], OR, "metal"); }
  PLACES.forEach(([x, z, ry], i) => { chaise(L, repere([x, 0, z], ry), 0.46, "#8A5A30", "bois", "#97303C"); void i; });
  for (const x of [-1.9, 0.0, 1.9]) encrier(L, [x, 1.2, -0.35], 1.15); for (const x of [-3.4, 3.4]) livres(L, [x, 1.2, 0.45], 3, x > 0 ? 3 : 7);
  for (const x of [-2.4, 2.4]) { C(L, [x, 1.24, 0.5], [0.34, 0.06, 0.34], OR, "metal"); C(L, [x, 1.5, 0.5], [0.09, 0.5, 0.09], OR, "metal"); C(L, [x, 1.92, 0.5], [0.1, 0.34, 0.1], "#F6EEDC", "lisse"); sp(L, [x, 2.18, 0.5], [0.08, 0.17, 0.08], "#FFC860", "lum", undefined, null, 1.5); }
  return L;
}

// ------------------------------------------------------------------ Le sous-main, vu de très près (échelle ≈ × 2,6)
/** Encrier géant : bouchon de laiton posé à côté. */
export const ENCRIER: V3 = [2.75, 0, -1.7];
function macro(): ListeO {
  const L = liste(); bx(L, [0, -0.2, 0], [26, 0.4, 22], "#6A3A24", "bois", undefined, null, undefined, "bureau"); B(L, [0, 0.012, 0], [8.4, 0.03, 6.4], "#5E2028", "cuir"); for (const s of [-1, 1]) { B(L, [s * 4.0, 0.03, 0], [0.09, 0.02, 6.1], OR, "metal"); B(L, [0, 0.03, s * 3.0], [8.1, 0.02, 0.09], OR, "metal"); }
  const [x, , z] = ENCRIER; bx(L, [x, 0.42, z], [1.0, 0.8, 1.0], "#A8C0D4", "verre", undefined, null, undefined, false); B(L, [x, 0.34, z], [0.86, 0.58, 0.86], "#141C44", "lisse"); C(L, [x, 0.9, z], [0.56, 0.2, 0.56], OR, "metal"); C(L, [x, 1.0, z], [0.4, 0.02, 0.4], "#10163A", "lisse"); C(L, [x + 0.1, 0.12, z + 1.0], [0.6, 0.2, 0.6], OR, "metal"); sp(L, [x + 0.1, 0.27, z + 1.0], [0.24, 0.2, 0.24], OR2, "metal");
  // buvard à bascule, pile d'enveloppes, bougeoir au loin, loupe
  const M = tr(null, [-3.3, 0.04, -2.1], [0, 0.4, 0]); B(L, [0, 0.12, 0], [1.5, 0.2, 0.9], "#E8D8B8", "papier", undefined, M); B(L, [0, 0.3, 0], [1.6, 0.16, 0.95], "#7A4A28", "bois", undefined, M); sp(L, [0, 0.52, 0], [0.34, 0.34, 0.34], OR, "metal", undefined, M);
  for (let i = 0; i < 6; i++) B(L, [-3.6 + 0.05 * alea(i), 0.05 + i * 0.05, 1.7], [1.7, 0.045, 1.1], i % 2 ? "#E8DABA" : "#F0E4C8", "papier", [0, 0.2 + 0.12 * alea(i * 3), 0]);
  C(L, [-1.7, 0.1, -4.2], [1.3, 0.16, 1.3], OR, "metal"); C(L, [-1.7, 0.9, -4.2], [0.42, 1.6, 0.42], "#F2E8D2", "lisse"); sp(L, [-1.7, 1.98, -4.2], [0.3, 0.62, 0.3], "#FFB848", "lum", undefined, null, 1.7); for (let i = 0; i < 7; i++) B(L, [-6 + i * 2, 1.2, -7.5], [1.5, 2.4 + alea(i), 0.8], ["#7A3A2E", "#2E4A6A", "#8A5A34", "#5A3A5E"][i % 4], "cuir");
  return L;
}

// ------------------------------------------------------------------ Stockholm : un bureau à la neige
export const ENC_M: V3 = [-0.78, 1.18, -0.42], BUREAU: V3 = [0, 0, 0], NEIGE_F: V3 = [-1.5, 2.75, -4.4];
function stockholm(): ListeO {
  const L = liste(), MUR = "#B9C6D2"; sol(L, 0, 0.8, 13, 11.6, "#B08C62"); tapis(L, [0, 0, 0.3], [6.4, 4.4], "#3E5878", "#D8C8A0");
  mur(L, [-6, -4.4], [6, -4.4], 5.2, { c: MUR, ouv: [{ d: 2.8, l: 3.4, h: 3.1, y: 1.2 }], cadre: "#F4F2EA", soubassement: { h: 1.0, c: "#E6E4DA", k: "bois" }, corniche: "#F0EDE2" }); mur(L, [-6, 6.4], [-6, -4.4], 5.2, { c: MUR, soubassement: { h: 1.0, c: "#E6E4DA", k: "bois" }, corniche: "#F0EDE2" }); mur(L, [6, -4.4], [6, 6.4], 5.2, { c: MUR, soubassement: { h: 1.0, c: "#E6E4DA", k: "bois" }, corniche: "#F0EDE2" }); mur(L, [6, 6.4], [-6, 6.4], 5.2, { c: MUR });
  fenetre(L, NEIGE_F, 0, 3.3, 3.0, { c: "#F4F2EA", rideau: "#5E7898" }); B(L, [NEIGE_F[0], 1.24, -4.68], [3.5, 0.12, 0.4], "#EEF4FC", "neige");
  // dehors : l'eau, des maisons étroites à pignon, toits blancs, un clocher
  B(L, [0, -0.4, -16], [60, 0.2, 14], "#8FA8C4", "lisse"); B(L, [0, -0.2, -26], [70, 0.5, 8], "#DCE8F6", "neige"); for (let i = 0; i < 11; i++) { const x = -14 + i * 2.5, h = 4.4 + 2.2 * alea(i * 3), c = ["#C87A4A", "#D8A860", "#B85A44", "#E0C08A", "#A86A5A"][i % 5]; B(L, [x, h / 2, -25], [2.4, h, 3], c, "platre"); for (const s of [-1, 1]) B(L, [x + s * 0.62, h + 0.5, -25], [1.7, 0.22, 3.2], "#EAF2FC", "neige", [0, 0, -s * 0.72]); B(L, [x, h + 0.35, -24.2], [1.5, 0.9, 1.2], c, "platre"); for (let e = 0; e < 3; e++) for (const s of [-1, 1]) B(L, [x + s * 0.55, 1.2 + e * 1.4, -23.46], [0.5, 0.8, 0.06], alea(i * 7 + e * 3 + s) > 0.45 ? "#FFD084" : "#5A6A80", alea(i * 7 + e * 3 + s) > 0.45 ? "lum" : "lisse", undefined, null, 0.8); }
  B(L, [2.2, 6, -27], [1.8, 12, 1.8], "#A8644A", "brique"); C(L, [2.2, 13.4, -27], [0.5, 4, 0.5], "#6E8E92", "metal");
  // poêle de faïence, bibliothèque, tableau du prof de maths, patère et bonnet
  cy(L, [3.9, 2.0, -3.35], [1.5, 4.0, 1.5], "#EEF0EC", "carrelage", undefined, null, undefined, "poêle"); for (const y of [0.2, 1.5, 3.9]) C(L, [3.9, y, -3.35], [1.66, 0.16, 1.66], "#4A6E9A", "lisse"); B(L, [3.9, 0.85, -2.6], [0.62, 0.62, 0.08], "#C89A4A", "metal"); B(L, [3.9, 0.85, -2.55], [0.4, 0.3, 0.05], "#FF9A40", "lum", undefined, null, 1.1); for (let i = 0; i < 8; i++) { const a = -0.9 + i * 0.26; B(L, [3.9 + Math.sin(a) * 0.76, 2.6 + 0.35 * (i % 2), -3.35 + Math.cos(a) * 0.76], [0.16, 0.16, 0.03], "#4A6E9A", "lisse", [0, a, 0.78]); }
  etagere(L, repere([-5.45, 0, -2.4], PI / 2), [3.2, 4.2, 0.7], 5, "#8A6A48", 5); etagere(L, repere([-5.45, 0, 1.4], PI / 2), [3.2, 4.2, 0.7], 11, "#8A6A48", 5); const T = tr(null, [5.8, 2.75, 0.4], [0, -PI / 2, 0]); bx(L, [0, 0, 0.02], [3.5, 2.4, 0.12], "#7A5636", "bois", undefined, T, undefined, false); pq(L, [0, 0, 0.09], [3.3, 2.2], texMaths(), { M: T, rug: 0.9 });
  // le bureau
  table(L, repere(BUREAU), [3.9, 1.18, 1.8], "#8E6238"); B(L, [0, 0.62, 0.62], [3.4, 0.9, 0.08], "#7E5430", "bois"); for (const x of [-1.1, 0, 1.1]) { B(L, [x, 0.66, 0.68], [0.96, 0.62, 0.04], "#9A6E42", "bois"); } B(L, [0, 1.186, -0.1], [1.9, 0.014, 1.2], "#3E5878", "cuir"); chaise(L, repere([0, 0, -1.5]), 0.46, "#7A5232", "bois", "#4A6E9A"); encrier(L, ENC_M); livres(L, [-1.55, 1.18, -0.3], 5, 2); livres(L, [1.62, 1.18, 0.42], 2, 9);
  // solides de maths en bois clair : un cube, une pyramide, une boule
  B(L, [-1.62, 1.33, 0.5], [0.3, 0.3, 0.3], "#E2BE84", "bois", [0, 0.5, 0]); sp(L, [-1.22, 1.33, 0.62], [0.3, 0.3, 0.3], "#D8A868", "bois");
  return L;
}

// ------------------------------------------------------------------ Chez les Curie : la pièce où l'on travaille (1903, brevet, 1906), et la chambre des filles (1904)
export const PATERE: V3 = [2.35, 2.86, -3.72], TUBE: V3 = [0, 1.62, 0.3];
const MURS = "#D9B27C";
function maison(chambre: boolean): ListeO {
  const L = liste(), c = chambre ? "#A9BCCB" : MURS; sol(L, 0, 1.0, 12, 10.6, "#9A6A42");
  mur(L, [-6, -4], [6, -4], 4.8, { c, ouv: [{ d: 1.9, l: 2.2, h: 2.4, y: 1.3 }], cadre: "#F0E6D0", soubassement: { h: 1.15, c: chambre ? "#EDE6D8" : "#A8784A", k: "bois" } }); mur(L, [-6, 6.2], [-6, -4], 4.8, { c, soubassement: { h: 1.15, c: chambre ? "#EDE6D8" : "#A8784A", k: "bois" } }); mur(L, [6, -4], [6, 6.2], 4.8, { c, soubassement: { h: 1.15, c: chambre ? "#EDE6D8" : "#A8784A", k: "bois" } }); mur(L, [6, 6.2], [-6, 6.2], 4.8, { c, soubassement: { h: 1.15, c: chambre ? "#EDE6D8" : "#A8784A", k: "bois" } });
  for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) if (!(i < 3 && i > 0 && k < 3)) B(L, [-5.3 + i * 1.32 + (k % 2) * 0.66, 1.75 + k * 0.82, -3.84], [0.1, 0.16, 0.012], chambre ? "#C8D6E2" : "#E6C894", "papier", [0, 0, 0.78]);
  fenetre(L, [-3.0, 2.5, -4.02], 0, 2.1, 2.3, { c: "#F0E6D0", rideau: chambre ? "#F2DCC0" : "#8A4A3A" }); for (let i = 0; i < 6; i++) { const h = 4 + 2 * alea(i * 5); B(L, [-9 + i * 2.6, h / 2 - 1, -10], [2.5, h, 2], ["#C8B89A", "#D8C8AA", "#B8A88E"][i % 3], "pierre"); B(L, [-9 + i * 2.6, h - 0.7, -10], [2.6, 0.8, 2.1], "#7E8894", "tole"); for (let k = 0; k < 2; k++) B(L, [-9.5 + i * 2.6 + k, h * 0.45, -8.96], [0.5, 0.9, 0.06], "#6A7686", "lisse"); }
  if (chambre) {
    tapis(L, [0, 0, 0.9], [5.4, 4.0], "#C87A5A", "#F0DCB4"); etagere(L, repere([4.9, 0, -3.45]), [1.9, 2.6, 0.62], 21, "#C89A66", 3, 0.7); // jouets : cheval de bois, cubes, ballon, toupie
    const M = repere([4.2, 0, -0.6], -0.8); for (const s of [-1, 1]) B(L, [s * 0.22, 0.1, 0], [0.08, 0.12, 1.5], "#A8402E", "bois", undefined, M); B(L, [0, 0.8, 0], [0.4, 0.44, 1.0], "#E2BE84", "bois", undefined, M); B(L, [0, 1.24, 0.5], [0.26, 0.7, 0.3], "#E2BE84", "bois", [0.4, 0, 0], M); B(L, [0, 1.5, 0.76], [0.24, 0.26, 0.5], "#D8AE70", "bois", undefined, M); B(L, [0, 1.36, 0.34], [0.1, 0.6, 0.12], "#7A2E26", "laine", [0.4, 0, 0], M); for (const [x, z] of [[-0.16, 0.36], [0.16, 0.36], [-0.16, -0.36], [0.16, -0.36]]) B(L, [x, 0.4, z], [0.1, 0.56, 0.1], "#C89A5E", "bois", undefined, M);
    [["#D84A3A", -3.5, 1.4, 0], ["#E8B040", -3.05, 1.55, 0], ["#3A6EA8", -3.28, 1.45, 0.36], ["#8A5AA0", -2.5, 2.0, 0]].forEach(([q, x, z, y]) => B(L, [x as number, 0.18 + (y as number), z as number], [0.36, 0.36, 0.36], q as string, "bois", [0, (x as number) * 2, 0])); sp(L, [3.1, 0.3, 1.9], [0.6, 0.6, 0.6], "#D85A44", "lisse"); C(L, [3.1, 0.3, 1.9], [0.615, 0.1, 0.615], "#F6E8C8", "lisse", [0.4, 0, 0.5]);
    bx(L, [-4.9, 0.5, -1.0], [1.5, 1.0, 1.7], "#C89A66", "bois", undefined, null, undefined, "commode"); for (const y of [0.3, 0.72]) B(L, [-4.12, y, -1.0], [0.05, 0.34, 1.5], "#DDB47E", "bois");
    return L;
  }
  tapis(L, [0, 0, 0.1], [6.0, 4.4], "#6A3434", "#C8A468"); table(L, repere([0, 0, 0]), [3.9, 1.18, 1.7], "#9A6A3E");
  etagere(L, repere([-5.5, 0, -1.6], PI / 2), [2.8, 3.8, 0.7], 3, "#7A5030", 5); etagere(L, repere([5.5, 0, 0.6], -PI / 2), [2.8, 3.8, 0.7], 17, "#7A5030", 5); livres(L, [-1.62, 1.18, -0.5], 4, 4); livres(L, [1.66, 1.18, -0.5], 3, 1);
  // patère : planche et trois crochets ; porte au fond à droite ; tableau noir de travail
  B(L, [PATERE[0], PATERE[1], -3.8], [1.9, 0.26, 0.08], "#6A4426", "bois"); for (const s of [-0.62, 0, 0.62]) { tube(L, [PATERE[0] + s, PATERE[1], -3.76], [PATERE[0] + s, PATERE[1] - 0.02, -3.56], 0.06, "#B08A3E", "metal"); sp(L, [PATERE[0] + s, PATERE[1] + 0.01, -3.55], [0.11, 0.11, 0.11], "#C89A4A", "metal"); }
  B(L, [4.7, 1.75, -3.86], [1.7, 3.5, 0.12], "#7A5030", "bois"); for (const y of [0.9, 2.5]) B(L, [4.7, y, -3.78], [1.2, 1.2, 0.05], "#8E6038", "bois"); sp(L, [4.05, 1.6, -3.74], [0.14, 0.14, 0.14], "#D8B44A", "metal"); B(L, [0, 2.75, -3.82], [2.3, 1.6, 0.1], "#6A4426", "bois"); B(L, [0, 2.75, -3.76], [2.1, 1.4, 0.04], "#2A3234", "mat"); for (let i = 0; i < 4; i++) B(L, [-0.2 + 0.1 * alea(i), 3.2 - i * 0.26, -3.735], [1.4 - 0.4 * alea(i * 3), 0.05, 0.01], "#D8DAD2", "mat"); C(L, [0.6, 2.34, -3.735], [0.3, 0.01, 0.3], "#D8DAD2", "mat", [PI / 2, 0, 0]);
  cy(L, [5.2, 0.9, -2.5], [0.9, 1.8, 0.9], "#34343A", "metal", undefined, null, undefined, "poêle"); C(L, [5.2, 3.2, -2.5], [0.24, 2.9, 0.24], "#2A2A30", "metal"); B(L, [4.8, 0.7, -2.2], [0.3, 0.26, 0.1], "#FF9A40", "lum", [0, -0.9, 0], null, 1.0);
  for (let i = 0; i < 3; i++) B(L, [-4.6 + 1.1 * i, 1.2 * 0, 5.0], [0.9, 0.02, 0.7], "#E8D8B8", "papier");
  return L;
}
export const decor1 = (ou: string): ListeO => (ou === "salon" ? salon() : ou === "macro" ? macro() : ou === "stockholm" ? stockholm() : maison(ou === "chambre"));
export { OR, OR2, aPlat, affiche, base, cadre, nuance, tr };
export type { M4 };
