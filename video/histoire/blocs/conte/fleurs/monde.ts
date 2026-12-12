/**
 * « Règle n°9 : chaque mensonge fait pousser une fleur sur ta tête » (fleurs) — le monde : constantes et géométrie PURES (aucun DOM, aucun tsx ;
 * lues par l'histoire, les plans, le dessin et les sons). Cinq lieux, un seul dessiné à la fois (`lieu` du plan) :
 *   0 = la ville de printemps (unités ≈ un avatar de 3 u) : la PLACE pavée (|x| < 14, |z| < 12, y = 0) ; au nord l'ÉCOLE (grille en fer en z = -12,
 *       portail ouvert |x| < 1,7 ; cour de sable z -12 → -24 ; bâtiment crème à volets verts, façade en z = -24) ; à l'est la MAIRIE (façade en x = 16,
 *       perron de trois marches) ; à l'ouest des maisons crème et terre cuite ; au sud la RUE EN PENTE (|x| < 3,4, z 12 → 74, y = PENTE·(z - 12)),
 *       bordée de maisons en escalier, avec tout en haut le panneau « RÈGLE N°10 » (plan calme de l'appel à s'abonner) ;
 *   1 = la cuisine (matin) ; 2 = la chambre du narrateur (nuit bleutée) ; 3 = la chambre de la mère (le vase) ; 4 = le cabinet du dentiste.
 */
export type V3 = [number, number, number];
export const PI = Math.PI;

// ------------------------------------------------------------------ Ville (lieu 0)
export const PLACE = { x: 14, z: 12 };
export const ECOLE = { grille: -12, porte: 1.7, facade: -24, x: 12, h: 7.6, p: 8 };
export const MAIRIE = { x: 16, z: 8, h: 9.4, p: 10, marche: 0.2, perron: 3 };
export const PENTE = 0.11;
export const RUE = { x: 3.4, trot: 5.0, z0: 12, z1: 74 };
/** Hauteur du sol (pieds) en (x, z). */
export function solY(x: number, z: number): number {
  if (z > RUE.z0) return PENTE * (z - RUE.z0) + (Math.abs(x) > RUE.x && Math.abs(x) < RUE.trot + 0.4 ? 0.14 : 0);
  // perron de la mairie : trois marches de 0,2 (x de 13,6 à 16)
  if (x > 13.6 && x < MAIRIE.x && Math.abs(z) < 4.2) return Math.min(3, Math.floor((x - 13.6) / 0.8) + 1) * MAIRIE.marche;
  return 0;
}
export const pose3 = (x: number, z: number): V3 => [x, solY(x, z), z];
/** Panneau municipal « RÈGLE N°9 » (place, côté ouest, face à l'est) et panneau « RÈGLE N°10 » (haut de la rue en pente, face au nord). */
export const PANNEAU9: V3 = [-9.6, 0, 3.4];
export const PANNEAU10: V3 = [-1.2, solY(0, 50), 50];
export const FONTAINE: V3 = [-6.5, 0, -3];
/** Maisons de la rue en pente (x > 0 : côté est), de bas en haut. */
export type Maison = { cote: 1 | -1; za: number; zb: number; h: number; mur: string; toit: string; volet: string; balcon: boolean };
const MURS = ["#F1E4C8", "#D98A5E", "#EFD9B0", "#E3A37A", "#F4EBD6", "#C97A52", "#EADBB8"];
const TOITS = ["#B4553A", "#9E4A34", "#C0643E", "#A85A40"];
const VOLETS = ["#5F9A6A", "#4E8A7A", "#7FAF6A", "#3F7A5E"];
export const MAISONS: Maison[] = [];
for (const cote of [1, -1] as const)
  for (let i = 0; i < 8; i++) {
    const za = RUE.z0 + 1 + i * 7.6;
    MAISONS.push({ cote, za, zb: za + 7.2, h: 6.2 + ((i * 3 + (cote > 0 ? 1 : 2)) % 4) * 0.7, mur: MURS[(i * 2 + (cote > 0 ? 0 : 3)) % MURS.length], toit: TOITS[(i + (cote > 0 ? 0 : 1)) % TOITS.length], volet: VOLETS[(i + (cote > 0 ? 1 : 0)) % VOLETS.length], balcon: (i + (cote > 0 ? 0 : 1)) % 2 === 0 });
  }
/** Cerisiers en fleurs (place et cour). */
export const CERISIERS: V3[] = [[-11, 0, -8.5], [11, 0, 9.5], [-7.5, 0, -19], [8.5, 0, -18.6], [-11.5, 0, 9.8]];

// ------------------------------------------------------------------ Positions clés en ville
/** devant la grille (scènes 3-4) : la mère, le narrateur */
export const GRILLE_MERE: V3 = [0.95, 0, -8.9];
export const GRILLE_NARR: V3 = [-0.55, 0, -8.6];
/** la maîtresse (cour, scène 2) et sa petite table */
export const MAITRESSE: V3 = [4.6, 0, -19.6];
export const TABLE_COUR: V3 = [4.6, 0, -18.7];
/** le maire en haut du perron */
export const MAIRE: V3 = [15.2, 0.6, 0];
/** plan de l'appel : mère et fils dans la rue en pente, le matin */
export const RUE_MATIN: V3 = [0.4, 0, 30];

// ------------------------------------------------------------------ Intérieurs (lieux 1-4) : pièces centrées sur l'origine
export type Piece = { x: number; z: number; h: number };
export const CUISINE: Piece = { x: 5.4, z: 4.4, h: 4.4 };
export const TABLE_CUISINE: V3 = [0, 0, 0.1];
export const POT_TERRE: V3 = [0.55, 1.06, -0.05];
export const CHAMBRE: Piece = { x: 4.8, z: 4.4, h: 4.2 };
/** lit du narrateur : centre (x, z), largeur, longueur, hauteur du matelas ; la tête est côté -z (contre le mur) */
export const LIT = { x: -2.4, z: -2.7, l: 1.7, L: 3.3, h: 0.72 };
/** tête du narrateur couché (centre) ; ses pieds (racine du squelette) en sont à 2,35 × échelle vers +z */
export const ECH_NARR = 0.8;
export const TETE_LIT: V3 = [LIT.x, LIT.h + 0.4, LIT.z - LIT.L / 2 + 0.4];
export const CHEVET: V3 = [-0.9, 0, -4.0];
export const PORTE_CH = { x: CHAMBRE.x, z0: 0.8, z1: 2.1 };
export const CHAMBRE_MERE: Piece = { x: 4.8, z: 4.4, h: 4.2 };
export const COMMODE: V3 = [0.6, 0, -3.85];
export const VASE: V3 = [0.75, 1.02, -3.85];
export const LIT_MERE = { x: -3.4, z: -2.6, l: 2.2, L: 3.2, h: 0.62 };
export const CABINET: Piece = { x: 5, z: 4.4, h: 4.2 };
export const FAUTEUIL: V3 = [0, 0, 0];

// ------------------------------------------------------------------ Le jardin sur la tête de la mère (repère de la tête : y = 0,8 = dessus du crâne, +z = devant)
/** Tiges « héros » à étiquette (gros plans de la scène 5), devant le jardin : position (x, z) sur le crâne, hauteur, inclinaison, texte. */
export const ETIQ_MERE: Array<{ x: number; z: number; h: number; r: number; texte: string }> = [
  { x: -0.34, z: 0.52, h: 0.62, r: 0.16, texte: "J'AI DÉJÀ MANGÉ" },
  { x: 0.3, z: 0.56, h: 0.7, r: -0.14, texte: "JE NE SUIS PAS FATIGUÉE" },
  { x: -0.05, z: 0.68, h: 0.5, r: 0.04, texte: "TON PÈRE RENTRE BIENTÔT" },
  { x: 0.56, z: 0.3, h: 0.56, r: -0.3, texte: "TOUT VA BIEN, MON CŒUR" },
];
/** taille d'une étiquette (u, repère de la tête) */
export const ETIQ_TAILLE: [number, number] = [0.42, 0.25];
/** Étiquettes des fleurs du narrateur dans le vase (scène 8). */
export const ETIQ_VASE = ["J'AI PAS PEUR", "JE L'AI PAS FAIT EXPRÈS", "PAPA ME MANQUE PAS"];
