/** « Règle floue » — les lieux : la cuisine de Sacha (tout y est NET : carreaux, étiquettes, photos), la rue du panneau, le palier, l'écran du téléphone, la plage de la photo,
 *  l'immeuble aux fenêtres, la ville entière ; et leurs lumières. */
import { PI, alea, borne, fen, k01, mel, tr, type V3 } from "../fleurs/poses";
import { arbre, chaise, etagere, fenetre, lampadaire, maison, mur, plante, porte, repere, sol, suspension, table } from "../atelier/decors";
import { bx, cy, liste, pq, tube, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../atelier/Scene";
import { texPanneau } from "../atelier/toile";
import { ASC, CHAISE, E, FRIGO, H, H_BANC, H_CH, H_TABLE, PANO, PANO2, S_FRIGO, S_TABLE, TABLE, scene, type Donnees, type Lieu } from "./histoire";
import { aimant, bn, chausson, cn, h, so } from "./objets";
import { texCereales, texDamier, texHorloge, texPasDePhoto, texRegle28, texRegle29 } from "./toile";

/** Pièce : sol, trois murs, plafond ; ouverte vers la caméra (+z). */
function piece(L: ListeO, x: number, z0: number, z1: number, ht: number, c: string, solC: string, solK: Parameters<typeof sol>[6], ouv?: Parameters<typeof mur>[4]["ouv"]): void {
  sol(L, 0, (z0 + z1) / 2, 2 * x + 0.4, z1 - z0 + 0.4, solC, solK); mur(L, [-x, z0], [x, z0], ht, { c, ouv, cadre: "#FFFFFF" }); mur(L, [x, z0], [x, z1], ht, { c }); mur(L, [-x, z1], [-x, z0], ht, { c });
  bx(L, [0, ht + 0.07, (z0 + z1) / 2], [2 * x + 0.4, 0.14, z1 - z0 + 0.4], "#FFFFFF", "sans", undefined, null, undefined, false);
}
const X = 3.3, Z0 = -2.9;
/** la fenêtre au-dessus de l'évier */
export const FENETRE: V3 = [-1.2, 2.86, Z0 + 0.17];

// ------------------------------------------------------------------ La cuisine de Sacha
function cuisine(): ListeO {
  const L = liste(); piece(L, X, Z0, 7.4, 4.7, "#4FA8EE", "#FFF4E2", "carrelage");
  pq(L, [0, 0.006, 2.2], [2 * X - 0.1, 10.1], texDamier("#FFB36A", "#FFF6E6", 9, 14), { r: [-PI / 2, 0, 0], rug: 0.4 }); for (let j = 0; j < 14; j++) for (let i = 0; i < 9; i++) if ((i + j) % 2) bn(L, [-X + 0.05 + 0.361 + i * 0.722, -0.02, Z0 + 0.41 + j * 0.721], [0.7, 0.056, 0.7], "#F79A4C", "lisse");
  // faïence : damier blanc et bleu, en relief, derrière le plan de travail et le long du mur de droite
  for (let j = 0; j < 3; j++) { for (let i = 0; i < 14; i++) bn(L, [-3.06 + i * 0.47, 1.45 + j * 0.44, Z0 + 0.17], [0.455, 0.425, 0.05], (i + j) % 2 ? "#FFFFFF" : "#1F6FD0", "lisse"); } bn(L, [0, 2.7, Z0 + 0.17], [6.5, 0.09, 0.08], "#FFC928", "lisse");
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) for (let i = 0; i < 19; i++) bn(L, [s * (X - 0.15), 0.24 + j * 0.44, Z0 + 0.5 + i * 0.47], [0.05, 0.425, 0.455], (i + j) % 2 ? "#FFFFFF" : "#1F6FD0", "lisse"); for (const s of [-1, 1]) bn(L, [s * (X - 0.14), 1.82, 1.9], [0.08, 0.09, 9.2], "#FFC928", "lisse");
  // plan de travail, évier, placards, tiroirs
  bx(L, [-1.18, 0.56, -2.36], [3.9, 1.12, 0.84], "#FFF6E6", "bois", undefined, null, undefined, "placard"); bn(L, [-1.18, 1.16, -2.34], [4.0, 0.1, 0.94], "#C8743A", "bois"); for (let i = 0; i < 4; i++) { bn(L, [-2.62 + i * 0.96, 0.52, -1.93], [0.86, 0.84, 0.05], "#FFFFFF", "bois"); so(L, [-2.32 + i * 0.96, 0.72, -1.88], [0.09, 0.09, 0.09], "#FFC928", "metal"); }
  bn(L, [-1.2, 1.2, -2.3], [1.05, 0.05, 0.62], "#D8E2EA", "metal"); bn(L, [-1.2, 1.215, -2.3], [0.88, 0.03, 0.46], "#7A8A98", "metal"); tube(L, [-1.2, 1.2, -2.58], [-1.2, 1.7, -2.58], 0.07, "#E4ECF2", "metal"); tube(L, [-1.2, 1.7, -2.58], [-1.2, 1.7, -2.3], 0.07, "#E4ECF2", "metal"); so(L, [-1.2, 1.7, -2.58], [0.1, 0.1, 0.1], "#E4ECF2", "metal");
  fenetre(L, FENETRE, 0, 1.75, 1.62, { c: "#FFFFFF", dehors: "#FFF0C0", lum: 1.12, rideau: "#FF6A5A" }); for (let i = 0; i < 3; i++) plante(L, [-1.75 + i * 0.55, 1.98, -2.52], 0.42, 0, ["#FFC928", "#FFFFFF", "#E8508A"][i], i * 3);
  // égouttoir, bocaux, planche, étagère à assiettes
  for (let i = 0; i < 5; i++) cn(L, [-0.36 + i * 0.13, 1.42, -2.36], [0.42, 0.03, 0.42], i % 2 ? "#FFFFFF" : "#FFC928", "lisse", [0, 0, PI / 2 - 0.15]); for (let i = 0; i < 3; i++) { cn(L, [-2.85 + i * 0.32, 1.4, -2.5], [0.26, 0.4, 0.26], ["#F2D8A0", "#E8843A", "#F6F0E0"][i], "lisse"); cn(L, [-2.85 + i * 0.32, 1.62, -2.5], [0.28, 0.07, 0.28], "#C8283A", "lisse"); }
  bn(L, [0.32, 3.1, -2.62], [1.1, 0.07, 0.36], "#C8743A", "bois"); for (let i = 0; i < 4; i++) cn(L, [-0.04 + i * 0.25, 3.27 + 0.02 * (i % 2), -2.62], [0.2, 0.28 + 0.06 * (i % 2), 0.2], ["#E8283A", "#FFFFFF", "#2EA860", "#FFC928"][i], "lisse"); bn(L, [-2.6, 3.05, -2.62], [0.95, 0.07, 0.36], "#C8743A", "bois"); for (let i = 0; i < 5; i++) bn(L, [-2.94 + i * 0.17, 3.3, -2.62], [0.13, 0.44 - 0.05 * (i % 3), 0.28], ["#E8508A", "#FFC928", "#12908A", "#FFFFFF", "#7A3ABE"][i], "papier");
  // le frigo : corps menthe, poignées ; les photos sont posées par `def.ts`
  { const [w, H_, p] = S_FRIGO, [x, , z] = FRIGO; bx(L, [x, H_ / 2 + 0.03, z], [w, H_, p], "#A6E8D0", "lisse", undefined, null, undefined, "frigo"); bn(L, [x, 0.98, z + p / 2 + 0.012], [w - 0.02, 0.04, 0.03], "#5AA890", "lisse"); bn(L, [x - w / 2 + 0.12, 1.75, z + p / 2 + 0.08], [0.09, 0.85, 0.09], "#F4FAFF", "metal"); bn(L, [x - w / 2 + 0.12, 0.72, z + p / 2 + 0.08], [0.09, 0.34, 0.09], "#F4FAFF", "metal"); for (let i = 0; i < 3; i++) bn(L, [x - 0.45 + i * 0.34, H_ + 0.24, z + 0.05], [0.28, 0.42 - 0.08 * i, 0.4], ["#FFC928", "#E8508A", "#FFFFFF"][i], "papier"); }
  // le mur de droite (fond de LA photo) : étagère, casseroles, horloge, torchons, dessins ; à gauche, la porte
  bn(L, [3.0, 2.42, 1.5], [0.42, 0.08, 2.5], "#C8743A", "bois"); for (let i = 0; i < 5; i++) { cn(L, [2.98, 2.62 + 0.02 * (i % 2), 0.55 + i * 0.48], [0.34, 0.34, 0.34], ["#E8283A", "#FFC928", "#2EA860", "#FFFFFF", "#E8508A"][i], "lisse"); cn(L, [2.98, 2.82, 0.55 + i * 0.48], [0.36, 0.05, 0.36], "#FFFFFF", "lisse"); }
  pq(L, [3.13, 3.7, 1.45], [0.95, 0.95], texHorloge(), { r: [0, -PI / 2, 0], alpha: true, rug: 0.5 }); for (let i = 0; i < 3; i++) bn(L, [3.08, 2.12, 0.7 + i * 0.75], [0.05, 0.5, 0.42], ["#FFC928", "#FF6A5A", "#FFFFFF"][i], "tissu"); plante(L, [2.85, 0, 4.0], 2.0, 0, "#E8283A", 4); etagere(L, repere([2.95, 0, 5.6], -PI / 2), [1.4, 3.0, 0.45], 3, "#FFC86A", 4, 0.8);
  porte(L, [-3.14, 0, 1.4], PI / 2, 0, { l: 1.5, h: 3.2, c: "#FFFFFF" }); bn(L, [-3.0, 0.02, 0.7], [0.7, 0.04, 1.2], "#E8283A", "laine");
  // table, nappe, paquet de céréales, confiture ; la chaise
  table(L, repere(TABLE), S_TABLE, "#E89A4A"); bn(L, [TABLE[0], H_TABLE - 0.004, TABLE[2]], [S_TABLE[0] - 0.1, 0.012, S_TABLE[2] - 0.1], "#FFFFFF", "tissu"); const cr = tr(null, [-1.66, H_TABLE + 0.38, 0.14], [0, 0.22, 0]); bn(L, [0, 0, 0], [0.5, 0.74, 0.18], "#E8283A", "papier", undefined, cr); pq(L, [0, 0, 0.093], [0.5, 0.74], texCereales(), { M: cr, rug: 0.6 });
  cn(L, [-1.62, H_TABLE + 0.13, 0.56], [0.2, 0.26, 0.2], "#C8143A", "lisse"); cn(L, [-1.62, H_TABLE + 0.28, 0.56], [0.22, 0.06, 0.22], "#FFFFFF", "tissu");
  suspension(L, [-1.05, 3.75, 0.3], 4.7, "#FFC928");
  // plafond : poutres claires et guirlande de dessins ; tapis rond, gamelle, chaussettes qui sèchent
  for (const z of [-1.6, 0.9, 3.4]) bn(L, [0, 4.6, z], [6.6, 0.2, 0.26], "#F2C48A", "bois"); for (const [z, y] of [[2.3, 4.32], [-0.4, 4.36]]) for (let i = 0; i < 11; i++) { const x = -3 + i * 0.6, f = 0.26 * (1 - ((i - 5) / 5) ** 2); bn(L, [x, y - f - 0.17, z], [0.36, 0.32, 0.025], ["#FFC928", "#E8508A", "#FFFFFF", "#2EA860", "#FF7A2E"][i % 5], "papier", [0, 0, 0.1 * (i % 3 - 1)]); if (i < 10) tube(L, [x, y - f, z], [x + 0.6, y - 0.26 * (1 - ((i - 4) / 5) ** 2), z], 0.025, "#FFFFFF", "mat"); }
  cn(L, [0.55, 0.035, 2.5], [2.7, 0.02, 2.7], "#E8508A", "laine"); cn(L, [0.55, 0.045, 2.5], [2.3, 0.02, 2.3], "#FFE9C8", "laine"); cn(L, [0.55, 0.055, 2.5], [1.3, 0.02, 1.3], "#12A898", "laine"); cn(L, [2.7, 0.08, 2.9], [0.5, 0.16, 0.5], "#2E7AE8", "lisse"); cn(L, [2.7, 0.17, 2.9], [0.4, 0.02, 0.4], "#8A4A22", "mat"); return L;
}

// ------------------------------------------------------------------ La rue du panneau
const C = ["#FF9A6A", "#FFD27A", "#7AC8C0", "#F28A9A", "#B8A8F0", "#F6B8A0"], VO = ["#12908A", "#C8485A", "#3E7AB8"];
/** la cabine à photos : la seule façon d'être sûr d'exister */
export const CABINE: V3 = [2.05, 0, -3.1];
function rue(): ListeO {
  const L = liste(); sol(L, 0, -12, 60, 64, "#EAD6B6", "pave"); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2 === 0) bn(L, [-6.4 + i * 1.6, -0.02, -3.4 + j * 1.6], [1.56, 0.052, 1.56], "#F2BE94", "pave"); bn(L, [0, 0.004, -24], [5.4, 0.008, 30], "#8A8E9A", "beton"); for (let i = 0; i < 8; i++) bn(L, [0, 0.012, -11 - i * 3.2], [0.16, 0.012, 1.6], "#FFF8E8", "sans");
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const k = i * 2 + (s > 0 ? 1 : 0); maison(L, repere([s * 6.2, 0, -7.8 - i * 6.8], -s * PI / 2), { l: 6.6, h: 5.0 + 1.6 * alea(k * 3 + 2), p: 6, c: C[k % 6], toit: k % 2 ? "#B8583E" : "#8A4A5A", volets: VO[k % 3], porte: ["#C8283A", "#2E6A8A", "#8A5A2A"][k % 3], k: k % 3 === 1 ? "brique" : "platre" }); }
  { const M = repere([0, 0, -34]); bx(L, [0, 3.9, -3], [13, 7.8, 6], "#FFE2A8", "platre", undefined, M, undefined, "maison"); bn(L, [0, 8.0, -3], [13.6, 0.4, 6.6], "#C8583A", "pierre", undefined, M); for (let e = 0; e < 2; e++) for (let i = 0; i < 6; i++) bn(L, [-5.2 + i * 2.08, 2.4 + e * 2.8, 0.03], [1.3, 1.5, 0.08], "#6AB4D8", "lisse", undefined, M); bn(L, [0, 9.6, -3], [2.6, 3.4, 2.6], "#FFE2A8", "platre", undefined, M); pq(L, [0, 9.9, -1.66], [1.9, 1.9], texHorloge(), { M, alpha: true }); }
  for (const [x, z, r] of [[-3.7, -6.4, PI / 2], [3.7, -11.5, -PI / 2], [-3.7, -17, PI / 2]]) lampadaire(L, [x, 0, z], r, 0, 5.2);
  for (const [x, z, g] of [[-4.5, -4.2, 2], [4.7, -6.6, 5], [-4.7, -12.8, 7]]) { arbre(L, [x, 0, z], 5.0, 0, { g, c: "#5CB04A" }); cn(L, [x, 0.12, z], [1.1, 0.24, 1.1], "#C8583A", "beton"); }
  for (const z of [-7.2, -14]) { tube(L, [-6, 5.4, z], [6, 5.4, z], 0.05, "#FFF4E0", "mat"); for (let i = 0; i < 16; i++) bn(L, [-5.6 + i * 0.74, 5.18, z], [0.32, 0.32, 0.05], ["#FFC928", "#E8283A", "#12908A", "#FFFFFF"][i % 4], "tissu", [0, 0, PI / 4]); }
  // cabine à photos, rideau tiré, enseigne, bande de quatre portraits
  { const M = repere(CABINE, -0.22); bx(L, [0, 1.6, -0.5], [2.5, 3.2, 1.1], "#E8283A", "tole", undefined, M, undefined, "cabine"); bn(L, [0, 3.32, -0.42], [2.7, 0.7, 1.2], "#FFC928", "tole", undefined, M); pq(L, [0, 3.32, 0.185], [2.5, 0.6], texPanneau({ lignes: ["PHOTOS"], fond: "#FFC928", encre: "#C8283A", bord: "#C8283A", ratio: 0.24, neuf: true }), { M, lum: 0.9 }); bn(L, [-0.5, 1.62, 0.06], [1.3, 2.7, 0.05], "#2A1A3E", "mat", undefined, M); for (let i = 0; i < 6; i++) bn(L, [-1.05 + i * 0.22, 1.72, 0.12 + 0.03 * (i % 2)], [0.21, 2.3, 0.07], i % 2 ? "#FFF4E0" : "#2E7AE8", "tissu", undefined, M); bn(L, [0.78, 1.75, 0.07], [0.62, 1.9, 0.04], "#FFFFFF", "papier", undefined, M); }
  plante(L, [-3.5, 0, -2.2], 1.6, 0, "#12908A", 4); plante(L, [3.7, 0, -1.2], 1.5, 0, "#FFC928", 1);
  // un vélo contre l'arbre ? non : un banc sans dossier, en pierre et bois (rien autour des gens assis)
  return L;
}
/** banc sans dossier : il n'est posé que dans son plan */
export function bancPlat(L: ListeO): void { for (let i = 0; i < 3; i++) bx(L, [0, H_BANC - 0.05, -0.3 + i * 0.27], [5.6, 0.1, 0.24], "#D8843A", "bois", undefined, null, undefined, "banc"); for (const x of [-2.4, -0.88, 0.88, 2.4]) bx(L, [x, (H_BANC - 0.1) / 2, -0.03], [0.24, H_BANC - 0.1, 0.66], "#E8DCC8", "pierre", undefined, null, undefined, "pied de banc"); }
/** le panneau de la mairie ; `k` : la bâche du lendemain glisse (0 = n° 28, 1 = n° 29) */
export function lePanneau(L: ListeO, p: V3, ry: number, demain: boolean, bal = 0): void { const M = repere(p, ry); for (const s of [-1, 1]) cy(L, [s * 0.82, 1.55, -0.1], [0.14, 3.1, 0.14], "#7A4A2A", "bois", undefined, M, undefined, "poteau"); const N = tr(M, [0, 2.28, 0], [0, 0, bal]); bn(L, [0, 0, -0.04], [2.06, 2.36, 0.1], "#7A4A2A", "bois", undefined, N); pq(L, [0, 0, 0.02], [1.94, 2.24], demain ? texRegle29() : texRegle28(), { M: N, rug: 0.6 }); bn(L, [0, 1.28, 0.05], [2.3, 0.14, 0.4], "#C8583A", "bois", undefined, N); }

// ------------------------------------------------------------------ Le palier
function palier(): ListeO {
  const L = liste(); piece(L, 3.0, -1.4, 7.4, 4.6, "#FFC46A", "#E8D8C8", "carrelage", [{ d: 3.0 + ASC[0] - 0.85, l: 1.7, h: 3.2 }]); pq(L, [0, 0.006, 3.0], [5.9, 8.6], texDamier("#C8485A", "#FFF0E0", 8, 12), { r: [-PI / 2, 0, 0], rug: 0.35 }); bn(L, [1.55, 0.62, -1.26], [2.75, 1.1, 0.05], "#C8485A", "bois"); bn(L, [-2.32, 0.62, -1.26], [1.1, 1.1, 0.05], "#C8485A", "bois"); bn(L, [0, 1.2, -1.24], [0.001, 0.07, 0.08], "#FFF0E0", "bois");
  // la cabine d'ascenseur, toute en bois et miroir
  const x = ASC[0]; sol(L, x, -2.35, 1.9, 1.9, "#7A3ABE", "laine"); bx(L, [x, 1.6, -3.2], [1.9, 3.3, 0.12], "#B8703A", "bois", undefined, null, undefined, "fond"); for (const s of [-1, 1]) bx(L, [x + s * 0.93, 1.6, -2.35], [0.12, 3.3, 1.8], "#C8824A", "bois", undefined, null, undefined, "paroi"); bn(L, [x, 3.3, -2.35], [1.9, 0.1, 1.9], "#FFF4DC", "lum", undefined, null, 1.0); bn(L, [x, 1.95, -3.11], [1.4, 1.7, 0.03], "#CFE6F0", "metal"); for (let i = 0; i < 5; i++) so(L, [x + 0.84, 1.3 + i * 0.17, -1.8], [0.05, 0.1, 0.1], i === 2 ? "#FFC928" : "#FFFFFF", "lum", undefined, null, 0.9);
  for (const s of [-1, 1]) bn(L, [x + s * 0.92, 1.65, -1.2], [0.14, 3.3, 0.16], "#D8DEE8", "metal"); bn(L, [x, 3.36, -1.2], [2.0, 0.16, 0.16], "#D8DEE8", "metal"); pq(L, [x, 3.78, -1.22], [0.62, 0.52], texPanneau({ lignes: ["3"], fond: "#1A1C28", encre: "#FFB02E", bord: "#FFB02E", ratio: 0.84, neuf: true }), { lum: 1.0 });
  // la porte du voisin : trois écriteaux, trois appareils photo barrés
  const M = porte(L, [0.75, 0, -1.2], 0, 0, { l: 1.6, h: 3.25, c: "#2E6AB8" }); pq(L, [0.8, 2.3, 0.13], [0.9, 1.12], texPasDePhoto(0), { M, r: [0, 0, 0.05], rug: 0.8 }); pq(L, [0.46, 1.24, 0.14], [0.6, 0.75], texPasDePhoto(1), { M, r: [0, 0, -0.1], rug: 0.8 }); pq(L, [1.14, 1.14, 0.15], [0.56, 0.7], texPasDePhoto(2), { M, r: [0, 0, 0.12], rug: 0.8 }); bn(L, [1.55, 0.03, -0.75], [1.5, 0.06, 0.75], "#8A5A2E", "laine");
  plante(L, [2.55, 0, -0.75], 1.9, 0, "#12908A", 5); plante(L, [-2.4, 0, -0.8], 1.4, 0, "#FFFFFF", 2); cn(L, [0.9, 4.5, 1.2], [0.9, 0.12, 0.9], "#FFFFFF", "lisse"); so(L, [0.9, 4.42, 1.2], [0.8, 0.24, 0.8], "#FFF4D0", "lum", undefined, null, 1.1); return L;
}

// ------------------------------------------------------------------ L'écran : bords du téléphone, fond noir (les photos défilent dans `def.ts`)
export const L_ECR = 4.6;
function ecran(): ListeO { const L = liste(); bn(L, [0, 0, -0.35], [L_ECR + 1.4, 13, 0.1], "#0E1018", "lisse"); for (const s of [-1, 1]) { bn(L, [s * (L_ECR / 2 + 0.2), 0, 0.08], [0.4, 12.6, 0.5], "#0B0D14", "lisse"); bn(L, [s * (L_ECR / 2 + 0.52), 0, 0], [0.34, 12.8, 0.7], "#FF7A2E", "lisse"); } return L; }

// ------------------------------------------------------------------ La plage de la photo
function plage(): ListeO {
  const L = liste(); sol(L, 0, 20, 90, 54, "#F4D494", "neige", 0, 0.4); bn(L, [0, -0.09, -36], [220, 0.1, 58], "#1E92C4", "lisse"); bn(L, [0, -0.05, -9.2], [90, 0.1, 5.2], "#E8C884", "beton");
  for (let i = 0; i < 70; i++) { const x = -9 + 18 * alea(i), z = -5 + 11 * alea(i * 3); if (Math.abs(x) < 2.6 && z > 0.6 && z < 7.4) continue; /* le sable reste lisse sous l'ombre */ so(L, [x, -0.02, z], [0.5 + 0.5 * alea(i * 5), 0.09, 0.36], i % 2 ? "#EFCB88" : "#FADFA6", "neige"); }
  // parasol, serviette, château de sable, seau (mêmes places que sur la photo)
  { const M = tr(null, [2.1, 0, -1.5], [0.05, 0, -0.14]); cy(L, [0, 1.7, 0], [0.09, 3.4, 0.09], "#FFFFFF", "bois", undefined, M, undefined, "parasol"); for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; bn(L, [0.72 * Math.sin(a), 3.28, 0.72 * Math.cos(a)], [0.92, 0.07, 1.5], i % 2 ? "#FFFFFF" : "#E8283A", "tissu", [0.36, 0, 0].map((v, j) => (j === 0 ? v : 0)) as V3, tr(M, [0, 0, 0])); } so(L, [0, 3.62, 0], [0.16, 0.16, 0.16], "#FFC928", "lisse", undefined, M); }
  bn(L, [2.35, 0.02, -0.4], [1.0, 0.04, 1.7], "#2E7AE8", "tissu", [0, 0.2, 0]); bn(L, [2.35, 0.03, -0.4], [0.3, 0.04, 1.72], "#FFFFFF", "tissu", [0, 0.2, 0]);
  { const M = repere([-1.75, 0, -0.75], 0.3); bx(L, [0, 0.25, 0], [1.0, 0.5, 0.8], "#E0B468", "neige", undefined, M, undefined, "chateau"); for (const s of [-1, 1]) for (const z of [-1, 1]) { cn(L, [s * 0.44, 0.42, z * 0.34], [0.34, 0.84, 0.34], "#E8BE74", "neige", undefined, M); L.c.push({ m: tr(M, [s * 0.44, 0.93, z * 0.34], undefined, [0.38, 0.2, 0.38]), c: "#D8A85C", k: "neige", nom: false }); } tube(L, [-1.75, 0.5, -0.75], [-1.75, 1.45, -0.75], 0.04, "#8A5A2E", "bois"); bn(L, [-1.56, 1.3, -0.75], [0.36, 0.24, 0.03], "#E8283A", "tissu"); }
  cn(L, [-0.98, 0.19, 0.12], [0.36, 0.38, 0.36], "#2EA860", "lisse"); cn(L, [-0.98, 0.37, 0.12], [0.4, 0.05, 0.4], "#FFFFFF", "lisse"); for (let i = 0; i < 6; i++) so(L, [1.1 + 0.5 * alea(i * 7), 0.03, 0.4 + 1.2 * alea(i * 3)], [0.13, 0.08, 0.11], ["#FFFFFF", "#FFC0B0", "#F6E6C8"][i % 3], "lisse");
  // les dunes et les cabines, derrière elle
  for (let i = 0; i < 9; i++) so(L, [-20 + i * 5, -0.4, 19 + 3 * alea(i)], [9, 3.6 + 2 * alea(i * 3), 6], i % 2 ? "#F0CE8C" : "#E8C27C", "neige"); for (let i = 0; i < 40; i++) { const x = -14 + 28 * alea(i * 9), z = 15.4 + 1.6 * alea(i * 4); for (let k = 0; k < 3; k++) bn(L, [x + 0.1 * k, 0.55, z], [0.06, 1.0 + 0.4 * alea(i + k), 0.06], "#8AAA5A", "herbe", [0, 0, 0.25 * (k - 1)]); }
  for (let i = 0; i < 4; i++) { const xx = -8.4 + i * 2.1 + (i > 1 ? 8.4 : 0), M = repere([xx, 0, 12.6], PI); bx(L, [0, 1.3, 0], [1.6, 2.6, 1.4], ["#FF6A5A", "#FFFFFF", "#2E9AD8", "#FFC928"][i], "bois", undefined, M, undefined, "cabine"); for (const s of [-1, 1]) bn(L, [s * 0.44, 2.86, 0], [1.1, 0.1, 1.6], "#FFFFFF", "bois", [0, 0, -s * 0.6], M); bn(L, [0, 1.05, 0.72], [0.8, 2.0, 0.05], "#FFF4DC", "bois", undefined, M); }
  return L;
}

// ------------------------------------------------------------------ L'immeuble : six fenêtres et, en bas, le balcon du voisin
/** centre bas de chaque ouverture (allège) ; la personne se tient derrière, à z = −1 */
export const BAIES: V3[] = [[-1.3, 10.35, 0], [1.3, 10.35, 0], [-1.3, 7.45, 0], [1.3, 7.45, 0], [-1.3, 4.6, 0], [1.3, 4.6, 0]], L_BAIE = 1.9, H_BAIE = 2.0, BALCON: V3 = [0, 0.3, 0];
const INT = ["#FFD98A", "#FFC4A0", "#C8E8D8", "#FFE4B0", "#E0D0FF", "#FFD0D8"];
function facade(): ListeO {
  const L = liste(), Y0 = 0, Y1 = 14.6, mu = "#F2805E"; sol(L, 0, 3, 30, 12, "#EAD6B6", "pave", -0.02);
  // trumeaux et bandeaux (l'ouverture reste vraiment ouverte)
  const V = (x0: number, x1: number, y0: number, y1: number, c = mu) => bn(L, [(x0 + x1) / 2, (y0 + y1) / 2, -0.12], [x1 - x0, y1 - y0, 0.36], c, "brique"); const a = 1.3 - L_BAIE / 2, b = 1.3 + L_BAIE / 2; V(-6, -b, Y0, Y1); V(b, 6, Y0, Y1); V(-a, a, 3.6, Y1); let y = 3.6; for (const q of [4.6, 7.45, 10.35]) { for (const s of [-1, 1]) V(s > 0 ? a : -b, s > 0 ? b : -a, y, q); y = q + H_BAIE; } for (const s of [-1, 1]) V(s > 0 ? a : -b, s > 0 ? b : -a, y, Y1); V(-b, -1.0, Y0, 3.6); V(1.0, b, Y0, 3.6); bn(L, [0, 3.62, 0.1], [6.6, 0.16, 0.5], "#FFF4E0", "pierre"); for (const q of [7.02, 9.9, 12.85]) bn(L, [0, q, 0.1], [7.4, 0.12, 0.3], "#FFF4E0", "pierre");
  BAIES.forEach(([x, q], i) => { for (const s of [-1, 1]) { bn(L, [x + s * (L_BAIE / 2), q + H_BAIE / 2, 0.08], [0.12, H_BAIE + 0.1, 0.16], "#FFFFFF", "bois"); } bn(L, [x, q + H_BAIE, 0.08], [L_BAIE + 0.2, 0.14, 0.18], "#FFFFFF", "bois"); bn(L, [x, q, 0.18], [L_BAIE + 0.3, 0.12, 0.42], "#FFFFFF", "pierre"); bn(L, [x, q + 0.4, -2.6], [2.5, 2.8, 0.1], INT[i], "platre"); for (const s of [-1, 1]) bn(L, [x + s * 1.24, q + 0.4, -1.4], [0.08, 2.8, 2.4], INT[(i + 1) % 6], "platre"); if (i < 2) bn(L, [x, q + 2.2, -1.4], [2.5, 0.08, 2.4], "#FFFFFF", "platre"); bn(L, [x, q - 1.03, -1.5], [2.5, 0.12, 2.3], "#FFF4E0", "platre"); bn(L, [x + (i % 2 ? -0.6 : 0.6), q + 1.35, -2.5], [0.7, 0.85, 0.06], C[(i + 2) % 6], "papier"); for (let k = 0; k < 7; k++) so(L, [x - 0.78 + k * 0.26, q + 0.16, 0.26], [0.24, 0.22, 0.22], k % 2 ? "#E8283A" : "#3EA04A", "laine"); });
  // le balcon
  bn(L, [0, 1.75, -2.4], [3.4, 3.6, 0.1], "#BFD8F4", "platre"); bn(L, [0.62, 2.35, -2.32], [0.86, 0.7, 0.05], "#FFFFFF", "bois"); bn(L, [0.62, 2.35, -2.28], [0.7, 0.54, 0.05], "#E8506A", "papier"); so(L, [0.62, 2.35, -2.25], [0.26, 0.26, 0.05], "#FFD24A", "papier"); for (const s of [-1, 1]) bn(L, [s * 1.6, 1.75, -1.4], [0.1, 3.6, 2.2], "#A8C8EC", "platre"); bx(L, [0, 0.15, 0.2], [2.5, 0.3, 2.4], "#FFF4E0", "pierre", undefined, null, undefined, "balcon"); for (const s of [-1, 1]) bn(L, [s * 1.0, 1.9, 0.08], [0.14, 3.3, 0.2], "#FFFFFF", "bois"); plante(L, [-1.75, 0, 1.0], 1.5, 0, "#12908A", 3); plante(L, [1.8, 0, 1.0], 1.4, 0, "#FFC928", 6); return L;
}

// ------------------------------------------------------------------ La ville : un amphithéâtre de maisons, des centaines de fenêtres habitées
export type Fen = { p: V3; d: number; g: number };
/** d'où part l'onde : la fenêtre de Sacha */
export const SOURCE: V3 = [0, 2.3, 0.6];
export const FENETRES: Fen[] = [];
function ville(): ListeO {
  const L = liste(); FENETRES.length = 0; bn(L, [0, -0.2, -20], [120, 0.4, 90], "#7CC060", "herbe"); bn(L, [0, 0.02, 6], [60, 0.05, 14], "#EAD6B6", "pave"); let n = 0;
  const bloc = (x: number, z: number, y: number, l: number, ht: number, ry: number, g: number): void => {
    const M = tr(null, [x, y, z], [0, ry, 0]), c = C[g % 6]; bn(L, [0, ht / 2, -1.6], [l, ht, 3.2], c, g % 3 ? "platre" : "brique", undefined, M); bn(L, [0, -1.6, -1.6], [l + 0.6, 3.4, 3.8], "#B8A890", "pierre", undefined, M); for (const s of [-1, 1]) bn(L, [0, ht + 0.62, -1.6 + s * 0.95], [l + 0.5, 0.2, 2.5], g % 2 ? "#B8583E" : "#8A4A6A", "beton", [s * 0.6, 0, 0], M);
    const nx = Math.max(2, Math.floor(l / 1.35)), ny = Math.floor((ht - 0.5) / 1.75); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p: V3 = [(i - (nx - 1) / 2) * (l / nx), 1.25 + j * 1.75, 0.02], w = M.clone(); bn(L, p, [0.98, 1.2, 0.08], "#FFFFFF", "bois", undefined, M); const e = tr(w, [p[0], p[1], 0.07]).elements, q: V3 = [e[12], e[13], e[14]]; FENETRES.push({ p: q, d: Math.hypot(q[0] - SOURCE[0], q[1] - SOURCE[1], q[2] - SOURCE[2]), g: n++ }); }
  };
  // la maison de Sacha, au centre et devant ; puis cinq rangées sur la colline
  bloc(0, 0, 0, 4.0, 4.4, 0, 3); for (const s of [-1, 1]) { bloc(s * 5.0, -0.8, 0, 4.4, 6.0, -s * 0.16, s > 0 ? 1 : 4); bloc(s * 9.8, -0.2, 0, 4.4, 5.0, -s * 0.36, s > 0 ? 2 : 0); }
  for (let r = 1; r < 6; r++) { const m = 5 + (r > 2 ? 2 : 0), R = 6 + r * 6.4; for (let i = 0; i < m; i++) { const a = (i - (m - 1) / 2) * (4.9 / R) * 1.06; bloc(R * Math.sin(a) * 1.0, 4 - R * Math.cos(a) - 2, r * 2.7, 4.2, 4.4 + 2.6 * alea(r * 13 + i * 5), -a * 0.8, r * 3 + i * 5); } }
  for (let i = 0; i < 26; i++) { const r = 1 + (i % 5), a = 1.9 * (alea(i * 3) - 0.5), R = 9.4 + r * 6.4; so(L, [R * Math.sin(a), r * 2.7 + 1.2, 5.4 - R * Math.cos(a)], [1.7, 2.1, 1.7], i % 2 ? "#4EA048" : "#6CBE58", "herbe"); } return L;
}

const cache = new Map<string, ListeO>();
export function decor(ou: string): ListeO { let L = cache.get(ou); if (!L) { const F: Record<Lieu, () => ListeO> = { cuisine, rue, palier, ecran, plage, facade, ville }; cache.set(ou, (L = F[ou as Lieu]())); } return L; }

// ------------------------------------------------------------------ Ce qui bouge et qui est solide
/** Position d'un chausson du voisin : ils sortent de l'ascenseur, l'un après l'autre. */
export function chaussons(d: Donnees, T: number): Array<{ p: V3; ry: number; rx: number }> {
  const e = E(d), n = 7, dur = 0.27, u = (T - e.sort) / dur, ry = 0.34; return [0, 1].map((c) => { let z = 0, y = 0, rx = 0; for (let i = c; i < n; i += 2) { const v = borne((u - i) / 1); z += (i === c ? 0.42 : 0.62) * (v * v * (3 - 2 * v)); if (v > 0 && v < 1) { y = 0.24 * Math.sin(PI * v); rx = 0.35 * Math.sin(2 * PI * v); } } const s = c ? -1 : 1, z0 = -2.15 + z; return { p: [ASC[0] + Math.sin(ry) * z * 0.9 + s * 0.25 * Math.cos(ry), 0.01 + y, z0 - s * 0.25 * Math.sin(ry)] as V3, ry, rx }; });
}
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), p = H.seg(d, T), e = E(d);
  // la chaise : rangée au bout de la table ; tirée quand il grimpe dessus ; hors champ sur LA photo
  if (ou === "cuisine" && p !== "s11p1") { const s = scene(p), M = s === "s9" || s === "s10" ? repere(CHAISE, PI / 2) : repere([-2.45, 0, 0.35], PI / 2); chaise(L, M, H_CH, "#E8283A", "lisse"); }
  if (ou === "palier") { const k = k01(T, e.ouvre, e.ouvre + 0.55); for (const s of [-1, 1]) { const x = ASC[0] + s * (0.43 + 0.74 * k); bn(L, [x, 1.6, -1.42 - 0.001 * s], [0.86, 3.2, 0.09], "#B8C4D0", "metal"); bn(L, [x - s * 0.36, 1.6, -1.36], [0.03, 3.1, 0.03], "#7A8694", "metal"); } for (const c of chaussons(d, T)) chausson(L, tr(null, c.p, [c.rx, c.ry, 0], 1, "YXZ")); }
  if (ou === "rue") { if (p === "s2p1" || p === "s12p2") lePanneau(L, p === "s12p2" ? PANO2 : PANO, 0.14, p === "s12p2" && T > e.n29 - 0.6, 0.012 * h(T, 3.1)); if (p === "s2p3") bancPlat(L); }
  if (ou === "plage") { // la mer respire
    for (let i = 0; i < 5; i++) { const z = -7.2 - i * 2.6 + 0.5 * h(T, 0.9, i * 1.4); bn(L, [0, 0.01 - 0.01 * i, z], [70, 0.06, 0.34 - 0.04 * i], "#FFFFFF", "neige"); } }
  if (ou === "rue" || ou === "ville" || ou === "plage") for (let i = 0; i < 6; i++) { const b = ou === "ville" ? 34 : 21, x = -28 + i * 11 + 1.8 * h(T, 0.25, i), y = b + 7 * alea(i * 3), g = 1 + 0.6 * alea(i * 5), z = ou === "plage" && scene(p) === "s7" ? 70 : ou === "ville" ? -84 : -62; for (let k = 0; k < 6; k++) so(L, [x + (k - 2.5) * 1.9 * g, y + 0.9 * g * Math.sin((PI * (k + 0.5)) / 6) + 0.5 * alea(i + k * 3), z + 2 * alea(k)], [3.4 * g, (1.7 + 1.1 * Math.sin((PI * (k + 0.5)) / 6)) * g, 2.4], "#FFFFFF", "sans"); }
  return L;
}
export { aimant, scene };

// ------------------------------------------------------------------ Lumières
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = H.seg(d, T), e = E(d), s = scene(p), I = ECLAIRAGES.interieur, J = ECLAIRAGES.jour;
  if (ou === "rue") return { ...J, ciel: { ...J.ciel, nuages: 0.5 }, hemi: ["#DCEBFF", "#E8C49A", 1.0], soleil: { dir: [0.6, 0.74, 0.66], c: "#FFEFCB", i: 2.05, ombre: 0.55 }, appoint: ["#FFF4E6", 0.18] };
  if (ou === "ville") { const k = k01(T, e.flash + 1.4, e.flash + 5); return { ...J, ciel: { ...J.ciel, zen: "#2A4E9E", mil: "#6E96D2", hor: "#FFCF9A", nuages: 0.4 }, hemi: ["#B8CCFF", "#C89A8A", mel(0.55, 0.78, k)], soleil: { dir: [0.5, 0.6, 0.75], c: "#FFD2A0", i: mel(0.75, 1.35, k), ombre: 0.5, zone: 30 }, appoint: ["#FFE4C8", 0.06] }; }
  if (ou === "facade") return { ...J, hemi: ["#E4EEFF", "#F0C8A0", 1.0], soleil: { dir: [0.45, 0.62, 0.9], c: "#FFEFCB", i: 1.9, ombre: 0.5, zone: 9 }, appoint: ["#FFF4E6", 0.14], lampes: BAIES.map((b) => ({ p: [b[0], b[1] + 1.7, -0.45] as V3, c: "#FFE2B0", i: 2.2, dd: 3.4 })) };
  if (ou === "palier") return { ...I, envI: 0.42, hemi: ["#FFF4E2", "#E0A884", 0.95], soleil: { dir: [0.4, 0.92, 0.72], c: "#FFEFD2", i: 1.4, ombre: 0.5 }, appoint: ["#FFF4E8", 0.2], lampes: [{ p: [0.9, 3.9, 1.3], c: "#FFEBC8", i: 8, dd: 9 }, { p: [ASC[0], 2.7, -2.2], c: "#FFE6B8", i: 5, dd: 4.5 }] };
  if (ou === "ecran") return { ...I, envI: 0.3, hemi: ["#FFFFFF", "#C8C8D8", 1.5], soleil: { dir: [0.2, 0.5, 1], c: "#FFFFFF", i: 1.2, ombre: 0.2 }, appoint: ["#FFFFFF", 0.05] };
  if (ou === "plage") {
    // le soleil est derrière elle : bas, doré ; la face du petit est éclairée, elle est à contre-jour
    const contre = p === "s7p2", c: Eclairage = { ...J, ciel: { ...J.ciel, zen: "#4A9AE0", mil: "#A8D8F6", hor: "#FFF0CC", nuages: 0.4, sol: [0.12, 0.42, 0.9], solC: "#FFE9B0", halo: 0.3, disque: 0 }, hemi: ["#DDEEFF", "#F0CC90", 1.05], soleil: { dir: [0.25, 0.62, 0.8], c: "#FFEBC0", i: 1.9, ombre: 0.35 }, appoint: ["#FFF2DC", 0.16] };
    return contre ? { ...c, ciel: { ...c.ciel, zen: "#5A7AC8", mil: "#F0A878", hor: "#FFD890", sol: [0.05, 0.2, 1], solC: "#FFE09A", halo: 0.6, disque: 1, nuages: 0.5 }, hemi: ["#FFD8B8", "#D89A6A", 0.78], soleil: { dir: [0.1, 0.3, 1], c: "#FFC27A", i: 2.3, ombre: 0.5 }, appoint: ["#FFD8B0", 0.1] } : c;
  }
  // la cuisine : matin clair par la fenêtre ; plus elle s'efface, plus il fait froid ; après l'éclair, tout est d'or
  const froid = s === "s8" ? k01(T, e.c("s8p1"), e.c("s8p1") + 1.0) : s === "s5" ? 0.35 : 0, or = p === "s11p2" ? 1 : s === "s11" ? 0.6 : s === "s12" ? 0.45 : 0, ecr = p === "s4p4" || p === "s6p1" ? 1 : 0, w = fen(T, e.flash - 0.01, e.flash + 0.01, e.flash + 0.1, e.flash + 0.7);
  const mix = (a: string, b: string, k: number): string => (k < 0.34 ? a : k < 0.67 ? a : b);
  const lampes: Eclairage["lampes"] = [{ p: [0.3, 4.1, 1.8], c: "#FFF0D0", i: 8 * (1 - 0.5 * froid), dd: 9 }, { p: [FENETRE[0], 2.9, -1.9], c: froid > 0.5 ? "#CFE4FF" : "#FFE9B4", i: 6 + 5 * or, dd: 6 }];
  if (ecr) lampes.push({ p: p === "s4p4" ? [0.7, 1.66, 1.22] : [0.2, 1.9, 0.6], c: "#BFE0FF", i: 1.5, dd: 2.6 });
  if (or) lampes.push({ p: p === "s11p2" ? [-0.9, 3.5, -0.9] : [0.2, 3.6, 2.2], c: "#FFCF7A", i: 8 * or, dd: 8 });
  if (w > 0.01) lampes.push({ p: [-0.3, 2.7, 1.9], c: "#FFF4D8", i: 14 * w, dd: 14 });
  return { ...I, envI: 0.42, hemi: [mix("#F4F8FF", "#D8E6FF", froid), mix("#E8B88A", "#A8A8C0", froid), 0.98 - 0.22 * froid - 0.1 * ecr], soleil: { dir: [0.42, 0.9, 0.74], c: or > 0.5 ? "#FFDf9A".toUpperCase() : "#FFF0D2", i: 1.5 - 0.5 * froid + 0.5 * or, ombre: 0.5 }, appoint: [or ? "#FFE8C4" : "#FFF6EC", 0.2], lampes: lampes.slice(0, 6) };
}
