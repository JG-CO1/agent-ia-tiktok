/**
 * « Dans ma ville, chaque objet exige son bruit humain… » (humour, lot 32 C) — constantes du monde CLIC-SUR-CLAC. Fichier PUR (aucun DOM) :
 * partagé par l'histoire, les plans, le décor et les sons.
 *
 * UN SEUL LIEU : la PLACE carrée, ensoleillée, façades pastel (menthe, framboise, citron…).
 *  - au NORD (z = NORD, façades tournées vers +z), d'ouest en est : la BOULANGERIE (auvent rayé, grille-pain dehors), la maison de GÉRARD
 *    (menthe, BALCON fleuri au 1er étage), la maison de MADAME GONDOLE (framboise, PORTE NEUVE bleu ciel), une maison lavande, la maison de
 *    MADAME PULPE (citron, CUISINE OUVERTE : comptoir sous auvent, grande fenêtre), une maison pêche, une maison bleu ciel ;
 *  - au centre : la FONTAINE (bassin octogonal, socle central où Zoé monte en S9) ;
 *  - au sud de la fontaine : la PISTE CYCLABLE en damier (z ∈ PISTE) qui traverse la place d'ouest en est ;
 *  - au SUD (z = SUD, tournées vers -z) : d'autres façades pastel (contrechamps) ;
 *  - lampadaires ronds, bancs, bacs à fleurs.
 * Un personnage tourné de ry = 0 regarde vers +z (vers les caméras habituelles) ; +x est SA gauche.
 */
export type V3 = [number, number, number];

export const NORD = -14;
export const SUD = 15;
export const OUEST = -34;
export const EST = 34;
/** Façades nord : [x0, x1], hauteur, couleur, porte (x du centre ; la charnière est à l'ouest). */
export type Maison = { x0: number; x1: number; h: number; c: string; porte: number; pc: string };
export const MAISONS_N: Maison[] = [
  { x0: -33, x1: -23, h: 8.5, c: "#FFE9C8", porte: -28, pc: "#C8503A" }, // boulangerie (crème)
  { x0: -22.5, x1: -14, h: 10.5, c: "#8FE3C4", porte: -15.6, pc: "#2E8A6A" }, // Gérard (menthe)
  { x0: -13.5, x1: -4.5, h: 9.5, c: "#FF7AA8", porte: -9.0, pc: "#8FD8FF" }, // Gondole (framboise, porte NEUVE bleu ciel)
  { x0: -4, x1: 3.5, h: 8.5, c: "#C9B8FF", porte: -0.2, pc: "#6A4AC8" }, // lavande
  { x0: 4, x1: 13, h: 9.0, c: "#FFE45A", porte: 11.6, pc: "#3A8A3A" }, // Madame Pulpe (citron)
  { x0: 13.5, x1: 22.5, h: 10, c: "#FFB98A", porte: 18.0, pc: "#C85A2A" }, // pêche
  { x0: 23, x1: 33, h: 9, c: "#9AD8FF", porte: 28.0, pc: "#2A5AA8" }, // bleu ciel
];
export const MAISONS_S: Maison[] = [
  { x0: -33, x1: -24, h: 9.5, c: "#FFB0CC", porte: -28.5, pc: "#3A7AC8" },
  { x0: -23.5, x1: -14, h: 8.5, c: "#FFE45A", porte: -18.8, pc: "#C83A5A" },
  { x0: -13.5, x1: -4, h: 10, c: "#8FE3C4", porte: -8.8, pc: "#FF7A3A" },
  { x0: -3.5, x1: 5, h: 9, c: "#FF9A7A", porte: 0.8, pc: "#2A6AC8" },
  { x0: 5.5, x1: 14.5, h: 10.5, c: "#C9B8FF", porte: 10.0, pc: "#FFD23A" },
  { x0: 15, x1: 24, h: 9, c: "#9AD8FF", porte: 19.5, pc: "#E83A6A" },
  { x0: 24.5, x1: 33, h: 10, c: "#FFE9C8", porte: 28.8, pc: "#2E8A6A" },
];
/** Largeur et hauteur des portes. */
export const PORTE = { l: 1.8, h: 3.2 };
/** Le BALCON de Gérard (1er étage) : centre x, dessus de la dalle (y), avant (z). Gérard s'y tient en pied. */
export const BALCON = { x: -18.2, y: 3.6, z0: NORD, z1: NORD + 1.9, l: 4.4 };
export const GERARD_BALCON: V3 = [-18.2, 3.6, NORD + 1.05];
/** La CUISINE OUVERTE de Madame Pulpe : comptoir (x0..x1, z0..z1, hauteur), auvent, place de Pulpe, du mixeur, du chat, de la fleur. */
export const COMPTOIR = { x0: 5.8, x1: 10.6, z0: NORD + 1.6, z1: NORD + 2.6, h: 1.15 };
export const PULPE_CUISINE: V3 = [8.0, 0, NORD + 0.85];
export const MIXEUR: V3 = [7.7, COMPTOIR.h, NORD + 2.05];
export const CHAT: V3 = [9.8, COMPTOIR.h, NORD + 2.1];
export const FLEUR: V3 = [6.3, COMPTOIR.h, NORD + 2.1];
/** La BOULANGERIE : le boulanger devant sa porte, la petite table du grille-pain. */
export const BOULANGER: V3 = [-26.4, 0, NORD + 2.2];
export const TABLE_GP: V3 = [-24.6, 0, NORD + 2.5];
/** La FONTAINE (centre, rayon du bassin, hauteur du rebord ; socle central où Zoé monte). */
export const FONTAINE = { c: [0, -4.2] as [number, number], r: 2.5, h: 0.75, socle: 1.25 };
/** La PISTE CYCLABLE en damier (z0..z1), d'ouest en est. */
export const PISTE = { z0: 5.4, z1: 8.6 };
/** Le LAMPADAIRE « BZZZ » (et son homme) ; les autres lampadaires ronds (x, z). */
export const LAMPE_BZ: [number, number] = [16.4, -6.2];
export const LAMPES: Array<[number, number]> = [
  [LAMPE_BZ[0], LAMPE_BZ[1]],
  [-11.5, -6.0],
  [-21.0, 10.6],
  [21.0, 10.6],
  [-2.0, 11.2],
  [-6.2, 4.6],
];
/** Bacs à fleurs (x, z) et bancs (x, z, ry). */
export const BACS: Array<[number, number]> = [
  [-30, -9.5],
  [-20.5, -10.6],
  [2.4, -10.8],
  [25.5, -10.2],
  [-27, 11.6],
  [9, 11.8],
];
export const BANCS: Array<[number, number, number]> = [
  [-24, 3.2, Math.PI / 2],
  [25, 2.6, -Math.PI / 2],
];
/** Le cône du « virage » de Gérard (S4) sur la piste. */
export const CONE: V3 = [-9.4, 0, 6.2];
