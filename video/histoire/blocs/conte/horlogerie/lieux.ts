/** « J'ai vendu mon dimanche » (horlogerie-heures) — les décors fixes : la boutique (vue de face, vue du comptoir, le rayon d'Elias), la rue, la cantine, le bureau, le collège, la chambre. PUR. */
import { PI, alea, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { arbre, cadre, chaise, fenetre, lampadaire, maison, memoLieu, mur, nuance, pileLivres, radiateur, repere, sol, suspension, table } from "./outils";
import { CX0, CX1, DC, FEN, HC, HE, HS, LIT, MURZ, RAYON_X, RAYON_Y, RAYON_Z, XB, YP } from "./histoire";
import { LAITON, TEINTES, bocalLoin, cochon, voiture } from "./objets";
import { texArdoise, texCadran, texEnnui, texEnseigne, texPlaque, texTapis } from "./toile";

const N = false as const, BOIS = "#6B3D22", BOISC = "#8E5630", SOMBRE = "#3C2316";
export type Lum = { p: V3; c: string; g: number };
/** Les petites lumières des bocaux de chaque décor (elles flottent : effets.ts). */
export const LUM: Record<string, Lum[]> = {};
const pose = (L: ListeO, ou: string, p: V3, ry: number, g: number): void => { bocalLoin(L, p, ry, g); (LUM[ou] ??= []).push({ p: [p[0], p[1] + 0.35, p[2]], c: TEINTES[Math.floor(alea(g * 13 + 5) * TEINTES.length)], g }); };
/** Mur d'étagères le long de z (`cote` −1 gauche, 1 droite) : planches, montants, bocaux. */
function murCote(L: ListeO, ou: string, cote: 1 | -1, x: number, z0: number, z1: number, rangs = 8): void {
  const zc = (z0 + z1) / 2, l = z1 - z0; bx(L, [cote * (x + 0.36), 4.6, zc], [0.2, 9.4, l], SOMBRE, "bois", undefined, null, undefined, "mur"); bx(L, [cote * x, 0.42, zc], [0.62, 0.84, l], BOIS, "bois", undefined, null, undefined, "etagere");
  for (let i = 0; i < Math.round(l / 0.9); i++) { const z = z0 + 0.45 + i * 0.9; bx(L, [cote * (x - 0.32), 0.44, z], [0.03, 0.6, 0.78], BOISC, "bois", undefined, null, undefined, N); sp(L, [cote * (x - 0.36), 0.52, z], [0.09, 0.09, 0.09], LAITON, "metal"); }
  for (let r = 0; r < rangs; r++) { const y = 0.9 + r * 0.92; bx(L, [cote * x, y - 0.04, zc], [0.62, 0.08, l], BOISC, "bois", undefined, null, undefined, "etagere"); for (let i = 0; i < Math.floor((l - 0.2) / 0.56); i++) { const g = 100 * r + i + (cote > 0 ? 5000 : 0); if (alea(g * 3) > 0.06) pose(L, ou, [cote * (x - 0.04), y, z0 + 0.4 + i * 0.56], -cote * PI / 2, g); } }
  for (let z = z0 + 0.12; z <= z1; z += 2.24) bx(L, [cote * (x - 0.02), 4.6, z], [0.6, 7.5, 0.1], BOIS, "bois", undefined, null, undefined, "etagere");
}
function rangees(L: ListeO, ou: string, X: number[], z: number, x0: number, x1: number, g0: number, rangs = 8, y0 = 0.9): void {
  const xc = (x0 + x1) / 2, l = x1 - x0; bx(L, [xc, y0 / 2 - 0.03, z], [l, y0 - 0.06, 0.62], BOIS, "bois", undefined, null, undefined, "etagere");
  for (let r = 0; r < rangs; r++) { const y = y0 + r * 0.92; bx(L, [xc, y - 0.04, z], [l, 0.08, 0.62], BOISC, "bois", undefined, null, undefined, "etagere"); X.forEach((x, i) => { const g = g0 + 100 * r + i; if (alea(g * 3) > 0.05) pose(L, ou, [x, y, z + 0.04], 0, g); }); }
  for (const x of [x0, x1]) bx(L, [x, 4.6, z], [0.1, 7.5, 0.62], BOIS, "bois", undefined, null, undefined, "etagere");
}
/** Le comptoir : panneaux, plateau, barre de laiton, plaque émaillée sur le devant (`dos` = vu du côté de l'horloger). */
function comptoir(L: ListeO): void {
  const xc = (CX0 + CX1) / 2, l = CX1 - CX0; bx(L, [xc, (HC - 0.12) / 2, 0], [l - 0.16, HC - 0.12, 2 * DC - 0.16], BOIS, "bois", undefined, null, undefined, "comptoir"); bx(L, [xc, HC - 0.06, 0], [l, 0.12, 2 * DC], "#9C5E33", "bois", undefined, null, undefined, "comptoir");
  bx(L, [xc, HC - 0.17, 0], [l - 0.06, 0.1, 2 * DC - 0.06], SOMBRE, "bois", undefined, null, undefined, N); bx(L, [xc, 0.1, 0], [l - 0.04, 0.2, 2 * DC - 0.04], SOMBRE, "bois", undefined, null, undefined, N);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const x = CX0 + 0.56 + i * 1.02; bx(L, [x, 0.78, s * (DC - 0.07)], [0.88, 0.98, 0.04], BOISC, "bois", undefined, null, undefined, N); bx(L, [x, 0.78, s * (DC - 0.045)], [0.7, 0.8, 0.03], "#7A4828", "bois", undefined, null, undefined, N); }
  bx(L, [CX0 + 0.06, 0.78, 0], [0.04, 0.98, 0.72], BOISC, "bois", undefined, null, undefined, N);
  tube(L, [CX0 + 0.1, 0.34, DC + 0.1], [CX1 - 0.05, 0.34, DC + 0.1], 0.07, LAITON, "metal"); for (let i = 0; i < 4; i++) tube(L, [CX0 + 0.3 + i * 0.86, 0.34, DC + 0.1], [CX0 + 0.3 + i * 0.86, 0.34, DC - 0.1], 0.05, LAITON, "metal");
  bx(L, [0.24, 0.98, DC - 0.01], [1.32, 0.6, 0.05], "#C99A3E", "metal", undefined, null, undefined, N); pq(L, [0.24, 0.98, DC + 0.02], [1.24, 0.508], texEnnui(), { rug: 0.35 });
  bx(L, [xc - 0.28, HE / 2, -DC - 1.0], [l + 0.56, HE, 2.0], "#5A3420", "bois", undefined, null, undefined, "estrade"); bx(L, [xc - 0.28, HE - 0.02, -DC - 1.99], [l + 0.56, 0.06, 0.05], LAITON, "metal", undefined, null, undefined, N);
}
/** Objets du comptoir : registre, balance d'horloger, petite cloche. */
function posesComptoir(L: ListeO): void {
  const M = tr(null, [1.98, HC, -0.05], [0, -0.3, 0]); cy(L, [0, 0.03, 0], [0.34, 0.06, 0.34], SOMBRE, "bois", undefined, M, undefined, N); cy(L, [0, 0.36, 0], [0.05, 0.62, 0.05], LAITON, "metal", undefined, M, undefined, N); bx(L, [0, 0.64, 0], [0.72, 0.035, 0.04], LAITON, "metal", [0, 0, 0.09], M, undefined, N);
  for (const s of [-1, 1]) { const y = 0.64 + s * 0.032; for (const q of [-1, 1]) bx(L, [s * 0.34 + q * 0.05, y - 0.15, 0], [0.008, 0.3, 0.008], LAITON, "metal", [0, 0, q * 0.32], M, undefined, N); cy(L, [s * 0.34, y - 0.3, 0], [0.24, 0.03, 0.24], "#E4B85A", "metal", undefined, M, undefined, N); }
}
/** La grande horloge du fond : socle, colonnes, enseigne, cadran ; le balancier bouge (effets/mobile). */
function horloge(L: ListeO): void {
  bx(L, [XB, HS / 2 - 0.02, -3.72], [2.1, HS - 0.04, 1.5], BOIS, "bois", undefined, null, undefined, "socle"); bx(L, [XB, HS - 0.05, -3.72], [2.2, 0.1, 1.58], "#A8672E", "bois", undefined, null, undefined, "socle"); bx(L, [XB, 0.76, -2.96], [1.6, 0.96, 0.04], BOISC, "bois", undefined, null, undefined, N); bx(L, [XB, 0.76, -2.93], [1.3, 0.7, 0.03], "#7A4828", "bois", undefined, null, undefined, N);
  bx(L, [XB, 4.9, -4.42], [2.1, 6.8, 0.12], "#2E1A12", "bois", undefined, null, undefined, "horloge"); for (const s of [-1, 1]) { cy(L, [XB + s * 0.98, 3.45, -3.15], [0.2, 3.9, 0.2], "#A8672E", "bois", undefined, null, undefined, "horloge"); for (const y of [1.62, 5.34]) cy(L, [XB + s * 0.98, y, -3.15], [0.3, 0.16, 0.3], LAITON, "metal", undefined, null, undefined, N); bx(L, [XB + s * 1.02, 3.45, -3.9], [0.06, 3.9, 1.1], SOMBRE, "bois", undefined, null, undefined, "horloge"); }
  bx(L, [XB, 4.86, -2.98], [2.42, 0.94, 0.12], "#C99A3E", "metal", undefined, null, undefined, N); pq(L, [XB, 4.86, -2.91], [2.32, 0.846], texEnseigne(), { rug: 0.5 });
  bx(L, [XB, 6.72, -3.35], [2.3, 2.6, 0.5], BOIS, "bois", undefined, null, undefined, "horloge"); cy(L, [XB, 6.72, -3.08], [2.14, 0.1, 2.14], LAITON, "metal", [PI / 2, 0, 0], null, undefined, N); pq(L, [XB, 6.72, -3.02], [1.96, 1.96], texCadran(), { alpha: true, rug: 0.5 }); bx(L, [XB, 8.12, -3.35], [2.7, 0.24, 0.66], "#A8672E", "bois", undefined, null, undefined, N);
}
function boutique(ou: "horlo" | "envers"): ListeO {
  const L = liste(), face = ou === "horlo"; LUM[ou] = [];
  sol(L, 0, face ? 2 : 0, 6.4, face ? 13.6 : 11, "#7A4A2C", "parquet"); comptoir(L);
  if (face) {
    bx(L, [0, 4.6, -4.75], [6.4, 9.4, 0.2], SOMBRE, "bois", undefined, null, undefined, "mur"); murCote(L, ou, -1, 2.62, -4.3, 6.4); murCote(L, ou, 1, 2.62, -4.3, 6.4); rangees(L, ou, [0.52, 1.02, 1.52, 2.02], -4.34, 0.24, 2.32, 9900); horloge(L); posesComptoir(L);
    tube(L, [0.24, 6.9, -3.96], [2.32, 6.9, -3.96], 0.07, LAITON, "metal"); bx(L, [-0.4, 0.02, 2.0], [3.0, 0.04, 2.4], "#8C2F38", "laine", undefined, null, undefined, N); bx(L, [-0.4, 0.03, 2.0], [2.6, 0.04, 2.0], "#B04A48", "laine", undefined, null, undefined, N);
    suspension(L, [1.5, 4.1, -0.2], 9.2, "#2F6A58", 0.7);
  } else {
    murCote(L, ou, -1, 2.62, -4.2, 5.0); murCote(L, ou, 1, 2.62, -4.2, 5.0);
    mur(L, [-2.95, 5.2], [2.95, 5.2], 9.2, { c: "#5A3626", k: "bois", ep: 0.24, plinthe: null, corniche: null, cadre: "#A8672E", ouv: [{ d: 1.95, l: 1.9, h: 3.4 }, { d: 0.5, l: 1.05, h: 2.2, y: 1.2 }, { d: 4.3, l: 1.15, h: 2.2, y: 1.2 }] });
    for (const x of [-1.93, 1.92]) bx(L, [x, 2.3, 5.24], [1.0, 2.1, 0.03], "#BFE0EA", "verre", undefined, null, undefined, N);
    // la rue, derrière : trottoir, façades bleues du soir, un réverbère
    bx(L, [0, -0.16, 9.4], [16, 0.3, 8.2], "#5A6478", "pave", undefined, null, undefined, "sol"); bx(L, [0, 4.6, 13.2], [18, 10, 0.3], "#56688C", "brique", undefined, null, undefined, N); for (let i = 0; i < 5; i++) { bx(L, [-4 + i * 2.05, 2.7, 13.0], [1.0, 1.5, 0.08], i % 2 ? "#FFCB70" : "#2E3A56", i % 2 ? "lum" : "lisse", undefined, null, 0.7, N); bx(L, [-4 + i * 2.05, 5.8, 13.0], [1.0, 1.5, 0.08], i % 3 ? "#2E3A56" : "#FFCB70", i % 3 ? "lisse" : "lum", undefined, null, 0.7, N); }
    lampadaire(L, [1.6, 0, 9.6], PI, 0.6, 5.2);
    bx(L, [0, 0.02, 2.6], [2.6, 0.04, 3.4], "#8C2F38", "laine", undefined, null, undefined, N);
  }
  return L;
}
/** Le rayon d'Elias, de face : trois étages vides (ses bocaux sont animés), une plaque à son nom ; tout autour, les heures des autres. */
function rayon(): ListeO {
  const L = liste(), ou = "rayon"; LUM[ou] = []; sol(L, 0, 2.4, 9, 9, "#7A4A2C", "parquet"); bx(L, [0, 4.4, RAYON_Z - 0.42], [9, 9, 0.2], SOMBRE, "bois", undefined, null, undefined, "mur"); bx(L, [0, 0.45, RAYON_Z + 0.03], [9, 0.9, 0.74], BOIS, "bois", undefined, null, undefined, "etagere");
  for (let i = 0; i < 9; i++) { const x = -3.8 + i * 0.95; bx(L, [x, 0.46, RAYON_Z + 0.415], [0.82, 0.66, 0.04], BOISC, "bois", undefined, null, undefined, N); sp(L, [x, 0.5, RAYON_Z + 0.46], [0.1, 0.1, 0.1], LAITON, "metal"); }
  for (let r = 0; r < 7; r++) {
    const y = RAYON_Y[0] + r * 0.97; bx(L, [0, y - 0.04, RAYON_Z], [9, 0.08, 0.64], BOISC, "bois", undefined, null, undefined, "etagere"); bx(L, [0, y - 0.04, RAYON_Z + 0.33], [9, 0.06, 0.03], "#B4763E", "bois", undefined, null, undefined, N);
    for (let i = 0; i < 16; i++) { const x = -3.8 + i * 0.52; if (r < 3 && x > -0.3 && x < 1.98) continue; const g = 300 + 100 * r + i; if (alea(g * 3) > 0.05) pose(L, ou, [x + (x > 1.9 ? 0.08 : -0.06), y, RAYON_Z + 0.03], 0, g); }
  }
  for (const x of [-0.25, 1.93]) bx(L, [x, 3.9, RAYON_Z], [0.09, 6.2, 0.64], BOIS, "bois", undefined, null, undefined, "etagere");
  pq(L, [(RAYON_X[0] + RAYON_X[3]) / 2, RAYON_Y[1] - 0.045, RAYON_Z + 0.352], [0.52, 0.146], texPlaque("ELIAS"), { rug: 0.4 }); return L;
}
function rue(): ListeO {
  const L = liste(), ou = "rue"; LUM[ou] = []; bx(L, [0, -0.15, 2.6], [22, 0.3, 5.6], "#8A8F9C", "pave", undefined, null, undefined, "sol"); bx(L, [0, -0.25, 9.4], [22, 0.3, 8.2], "#4C515E", "beton", undefined, null, undefined, "sol"); bx(L, [0, -0.06, 5.45], [22, 0.18, 0.24], "#B4B8C2", "pierre", undefined, null, undefined, N);
  // la boutique : étroite, haute, vert sombre et laiton
  bx(L, [0, 7.0, -0.45], [4.3, 4.2, 0.6], "#B8694A", "brique", undefined, null, undefined, "mur"); for (const x of [-0.95, 0.95]) { bx(L, [x, 7.0, -0.12], [1.0, 1.7, 0.08], "#FFC76A", "lum", undefined, null, 0.62, N); for (const [a, b] of [[0.07, 1.7], [1.0, 0.07]]) bx(L, [x, 7.0, -0.06], [a, b, 0.06], "#F0E4CC", "bois", undefined, null, undefined, N); bx(L, [x, 6.08, -0.05], [1.24, 0.12, 0.3], "#E8DCC4", "pierre", undefined, null, undefined, N); }
  bx(L, [0, 4.42, -0.2], [4.3, 1.5, 0.5], "#17352F", "bois", undefined, null, undefined, "mur"); bx(L, [0, 5.2, -0.08], [4.5, 0.16, 0.8], "#C99A3E", "metal", undefined, null, undefined, N); pq(L, [0, 4.42, 0.075], [3.7, 1.349], texEnseigne(), { rug: 0.5 });
  for (const x of [-2.02, 0.42, 2.02]) bx(L, [x, 1.85, -0.18], [0.28, 3.7, 0.46], "#1E443C", "bois", undefined, null, undefined, "mur"); bx(L, [-0.8, 0.45, -0.18], [2.2, 0.9, 0.46], "#1E443C", "bois", undefined, null, undefined, "mur"); bx(L, [-0.8, 0.46, 0.06], [1.9, 0.62, 0.03], "#2A5A4E", "bois", undefined, null, undefined, N);
  bx(L, [0, 2.0, -2.2], [4.2, 4.4, 0.2], "#4A2A1A", "bois", undefined, null, undefined, N); for (let r = 0; r < 3; r++) { const y = 0.95 + r * 0.92; bx(L, [-0.8, y - 0.03, -0.75], [2.1, 0.06, 0.6], BOISC, "bois", undefined, null, undefined, N); for (let i = 0; i < 4; i++) pose(L, ou, [-1.55 + i * 0.5, y, -0.62], 0, 40 + r * 10 + i); }
  bx(L, [-0.8, 2.3, 0.0], [2.14, 2.76, 0.03], "#CFE8F0", "verre", undefined, null, undefined, N);
  bx(L, [1.22, 1.65, -0.12], [1.32, 3.3, 0.12], "#7A3A26", "bois", undefined, null, undefined, "porte"); bx(L, [1.22, 2.25, -0.04], [0.86, 1.5, 0.03], "#FFC66E", "lum", undefined, null, 0.6, N); for (const [a, b] of [[0.06, 1.5], [0.86, 0.06]]) bx(L, [1.22, 2.25, -0.015], [a, b, 0.03], "#5A2A1A", "bois", undefined, null, undefined, N); sp(L, [1.74, 1.5, 0.0], [0.14, 0.14, 0.14], LAITON, "metal"); bx(L, [1.22, 0.07, 0.3], [1.6, 0.14, 0.7], "#A8A49A", "pierre", undefined, null, undefined, "marche");
  maison(L, repere([-5.0, 0, -0.2]), { l: 5.4, h: 8.6, p: 4, c: "#8898B4", toit: "#4A5268", volets: "#5A6E94", porte: "#3E4E70", lum: (i) => (i % 3 === 1 ? 0.35 : 0) }); maison(L, repere([5.0, 0, -0.2]), { l: 5.4, h: 8.0, p: 4, c: "#C0A48C", toit: "#5A4A4E", volets: "#8A5A52", porte: "#5E3A34", lum: (i) => (i % 3 === 0 ? 0.35 : 0) }); lampadaire(L, [-2.75, 0, 2.6], 0.6, 0.8, 5.0);
  return L;
}
function cantine(): ListeO {
  const L = liste(); sol(L, 0, 1, 12, 12, "#E6DCC2", "carrelage"); mur(L, [-6, -2.9], [6, -2.9], 6, { c: "#F2D27A", k: "platre", soubassement: { h: 1.5, c: "#6FB2A6", k: "carrelage" } }); bx(L, [0, 0.62, -1.3], [7, 1.24, 0.9], "#C6CDD4", "tole", undefined, null, undefined, "rampe"); bx(L, [0, 1.29, -1.3], [7.1, 0.1, 1.06], "#E9EDF0", "metal", undefined, null, undefined, "rampe"); for (let i = 0; i < 3; i++) tube(L, [-3.5, 1.02, -0.66 + i * 0.09], [3.5, 1.02, -0.66 + i * 0.09], 0.05, "#D8DEE4", "metal");
  for (let i = 0; i < 6; i++) { const x = -2.7 + i * 1.08; bx(L, [x, 1.36, -1.35], [0.9, 0.08, 0.62], "#8A949C", "metal", undefined, null, undefined, N); for (let k = 0; k < 7; k++) sp(L, [x - 0.33 + 0.11 * k, 1.42, -1.35 + 0.16 * (alea(i * 9 + k) - 0.5) * 2], [0.2, 0.16, 0.2], ["#E8A03A", "#5FAE4A", "#D8523A", "#F2DC8A", "#B8743E", "#7FC05A"][i], "mat"); }
  bx(L, [0, 4.1, -2.72], [2.6, 0.9, 0.06], "#2E5A54", "bois", undefined, null, undefined, N); pq(L, [0, 4.1, -2.68], [2.4, 0.76], texPlaque("CANTINE"), {}); for (const x of [-1.6, 1.6]) suspension(L, [x, 3.7, -1.3], 6, "#D8523A", 0.6); return L;
}
function bureau(): ListeO {
  const L = liste(); sol(L, 0, 1, 9, 9, "#B98C5E", "parquet"); mur(L, [-4, -1.7], [4, -1.7], 6, { c: "#7C93B8", k: "platre" }); table(L, repere([0, 0, 0.62]), [2.6, 1.02, 1.15], "#C08A54"); chaise(L, repere([0, 0, -0.42]), 0.62, "#8A5A34"); pileLivres(L, [-0.98, 1.02, 0.4], 5, 3); cadre(L, [-1.05, 3.3, -1.53], 0, [0.9, 0.9], texCadran(), "#3A5E9A");
  const M = repere([0.98, 1.02, 0.32], -0.5); cy(L, [0, 0.03, 0], [0.34, 0.06, 0.34], "#E8604C", "lisse", undefined, M, undefined, N); bx(L, [0, 0.34, -0.06], [0.05, 0.62, 0.05], "#E8604C", "lisse", [-0.2, 0, 0], M, undefined, N); cy(L, [0, 0.66, 0.06], [0.36, 0.22, 0.36], "#E8604C", "lisse", [0.5, 0, 0], M, undefined, N); return L;
}
function ecole(): ListeO {
  const L = liste(); sol(L, 0, 2, 16, 14, "#A9ADB4", "pave"); bx(L, [0, 2.9, -4.6], [15, 5.8, 0.4], "#D88A5E", "brique", undefined, null, undefined, "mur"); for (let i = 0; i < 5; i++) { const x = -5 + i * 2.5; bx(L, [x, 3.3, -4.36], [1.4, 1.7, 0.08], "#8FC2DC", "lisse", undefined, null, undefined, N); for (const [a, b] of [[0.08, 1.7], [1.4, 0.08]]) bx(L, [x, 3.3, -4.3], [a, b, 0.06], "#F4EEDF", "bois", undefined, null, undefined, N); }
  for (let i = 0; i < 22; i++) if (Math.abs(-5.4 + i * 0.52) > 1.5) cy(L, [-5.4 + i * 0.52, 1.2, -1.9], [0.08, 2.4, 0.08], "#2E5E54", "metal", undefined, null, undefined, N); for (const s of [-1, 1]) { tube(L, [s * 1.6, 2.2, -1.9], [s * 5.8, 2.2, -1.9], 0.09, "#2E5E54", "metal"); bx(L, [s * 1.55, 1.45, -1.9], [0.34, 2.9, 0.34], "#E6DCC4", "pierre", undefined, null, undefined, "pilier"); }
  bx(L, [0, 3.9, -4.33], [2.0, 0.5, 0.06], "#F4EEDF", "bois", undefined, null, undefined, N); pq(L, [0, 3.9, -4.28], [1.9, 0.46], texPlaque("COLLÈGE"), {}); const M = repere([1.18, 0, -0.35], -0.22); for (const s of [-1, 1]) bx(L, [s * 0.5, 0.95, -0.08], [0.09, 1.9, 0.09], BOISC, "bois", [0.06 * 0, 0, 0], M, undefined, N); bx(L, [0, 1.55, 0], [1.3, 0.84, 0.08], BOISC, "bois", undefined, M, undefined, "ardoise"); pq(L, [0, 1.55, 0.05], [1.2, 0.72], texArdoise("LUNDI"), { M }); arbre(L, [-3.0, 0, -3.0], 5.6, 0, { c: "#5E9A46" }); return L;
}
function chambre(): ListeO {
  const L = liste(), X = LIT.x, Z = LIT.z, l = LIT.l, p = LIT.p, MUR = "#5F86A0"; sol(L, 0, 2, 7, 9.4, "#B98A5C", "parquet"); mur(L, [-3.3, MURZ], [3.3, MURZ], 7.4, { c: MUR, k: "platre", ep: 0.24, plinthe: "#F0EADC", cadre: "#F4EEDF", ouv: [{ d: FEN[0] + 3.3 - 1.0, l: 2.0, h: 2.1, y: FEN[1] - 1.05 }] });
  bx(L, [-3.3, 3.7, 2], [0.24, 7.4, 9], nuance(MUR, 0.94), "platre", undefined, null, undefined, "mur"); bx(L, [3.3, 3.7, 2], [0.24, 7.4, 9], nuance(MUR, 0.94), "platre", undefined, null, undefined, "mur"); for (const x of [-1, 0, 1]) bx(L, [FEN[0] + x * 0.95, FEN[1], MURZ + 0.02], [x ? 0.1 : 0.07, 2.1, 0.12], "#F4EEDF", "bois", undefined, null, undefined, N); for (const y of [-1.0, 0.1, 1.0]) bx(L, [FEN[0], FEN[1] + y, MURZ + 0.02], [2.0, 0.07, 0.12], "#F4EEDF", "bois", undefined, null, undefined, N); radiateur(L, repere([FEN[0], 0, MURZ + 0.3]), 1.6, 0.86);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [FEN[0] + s * (1.22 - i * 0.13), FEN[1] - 0.12, MURZ + 0.27 + 0.05 * (i % 2)], [0.16, 2.8, 0.08], i % 2 ? "#D98A3E" : "#EDA24E", "tissu", undefined, null, undefined, N); tube(L, [FEN[0] - 1.45, FEN[1] + 1.32, MURZ + 0.28], [FEN[0] + 1.45, FEN[1] + 1.32, MURZ + 0.28], 0.07, "#8A5A34", "bois");
  // le lit superposé : celui de Tom en bas, celui d'Elias en haut ; dessous, de la place pour douze bocaux
  const B = (q: V3, s: V3, c: string, k: "bois" | "tissu" = "bois", nom: string | false = "lit") => bx(L, q, s, c, k, undefined, null, undefined, nom); for (const x of [-1, 1]) for (const z of [-1, 1]) B([X + x * (l / 2 - 0.07), 2.02, Z + z * (p / 2 - 0.07)], [0.15, 4.04, 0.15], "#C98B4C");
  for (const [y, dr, co] of [[LIT.bas, "#F4EEDF", "#D8453C"], [LIT.haut + 0.32, "#F4EEDF", "#3E6E9E"]] as Array<[number, string, string]>) { B([X, y - 0.24, Z], [l - 0.1, 0.16, p], "#B0733A"); B([X, y - 0.09, Z], [l - 0.24, 0.18, p - 0.16], dr, "tissu", "~matelas"); B([X - 0.36, y + 0.03, Z + 0.02], [l - 1.0, 0.1, p - 0.06], co, "tissu", "~couette"); B([X + l / 2 - 0.5, y + 0.08, Z], [0.62, 0.18, p - 0.4], "#FFFFFF", "tissu", "~oreiller"); }
  B([X, LIT.haut + 0.72, Z + p / 2 - 0.05], [l - 0.2, 0.12, 0.08], "#C98B4C"); for (const x of [-1, 1]) B([X + x * (l / 2 - 0.07), LIT.haut + 0.5, Z], [0.1, 0.5, p - 0.2], "#C98B4C"); const xe = X - l / 2 + 0.28; for (const s of [0, 0.56]) B([xe + s, 1.86, Z + p / 2 + 0.05], [0.09, 3.6, 0.08], "#B0733A", "bois", N); for (let i = 0; i < 5; i++) B([xe + 0.28, 0.5 + i * 0.58, Z + p / 2 + 0.06], [0.6, 0.08, 0.08], "#B0733A", "bois", N);
  bx(L, [-0.35, 0.02, 0.85], [4.1, 0.04, 3.1], "#E9E4D2", "laine", undefined, null, undefined, N); pq(L, [-0.35, 0.045, 0.85], [3.96, 2.97], texTapis(), { r: [-PI / 2, 0, 0], rug: 0.95 });
  // vie : guirlande de fanions, étoiles au mur, petites voitures garées, coffre à jouets
  for (let i = 0; i < 9; i++) { const u = i / 8, x = -0.35 + u * 3.4 - 0.1, y = 4.62 - 0.32 * 4 * u * (1 - u); bx(L, [x, y - 0.13, MURZ + 0.17], [0.2, 0.2, 0.02], ["#F2B23C", "#E8604C", "#6CC4A8", "#6C8BE0"][i % 4], "tissu", [0, 0, PI / 4], null, undefined, N); }
  bx(L, [-2.68, 0.4, -1.55], [0.86, 0.8, 1.0], "#6CA88E", "bois", undefined, null, undefined, "coffre"); bx(L, [-2.68, 0.84, -1.55], [0.94, 0.09, 1.08], "#8CC4AA", "bois", undefined, null, undefined, "coffre"); sp(L, [-2.72, 1.06, -1.4], [0.42, 0.42, 0.42], "#E8604C", "lisse"); bx(L, [-2.6, 1.02, -1.82], [0.3, 0.3, 0.3], "#F2B23C", "bois", [0, 0.4, 0], null, undefined, N);
  const V: Array<[number, number, number, string]> = [[-1.95, 1.5, 0.5, "#E8453C"], [-1.98, 0.55, 2.8, "#3F7FE0"], [1.22, 1.35, -0.4, "#F2B23C"], [1.3, 0.3, 1.9, "#8A5AD0"], [-1.2, 2.05, 1.6, "#F4F0E6"]]; for (const [x, z, a, c] of V) voiture(L, tr(null, [x, 0.05, z], [0, a, 0]), c, 0, 0.9); return L;
}
export const CADRAN_P: V3 = [-1.5, 4.5, MURZ + 0.16];
export const fixe = memoLieu((ou) => (ou === "envers" ? boutique("envers") : ou === "rayon" ? rayon() : ou === "rue" ? rue() : ou === "cantine" ? cantine() : ou === "bureau" ? bureau() : ou === "ecole" ? ecole() : ou === "chambre" ? chambre() : boutique("horlo")));
/** Les lumières d'un décor : on construit d'abord le décor (sinon la toute première image dessinée n'en aurait aucune). */
export const lumDe = (ou: string): Lum[] => { fixe(ou as Parameters<typeof fixe>[0]); return LUM[ou] ?? []; };
void cochon; void YP; export type { M4 };
