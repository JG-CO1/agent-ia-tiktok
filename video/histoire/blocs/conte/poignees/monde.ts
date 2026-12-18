/**
 * « Dans cette ville, la police contrôle les poignées de main… CLAC-BIP ! » (humour, lot 29 C) — constantes du monde. Fichier PUR (aucun
 * DOM) : partagé par l'histoire, les plans, le décor et les sons.
 *
 * LA PLACE DE SALUVILLE (ville inventée), en blocs, sous un grand soleil de comédie. Un seul lieu (dehors) :
 *  - au NORD (façades à z = NORD, tournées vers +z), de gauche à droite : une maison rose, la BOULANGERIE (jaune), la maison de MAMIE
 *    (corail), la MAIRIE au centre (balcon, drapeau, horloge), une petite maison lilas, la POISSONNERIE (menthe, étal de glace) et une
 *    maison jaune ; une ruelle part vers le nord entre la mairie et la maison lilas ;
 *  - au centre : la STATUE en bronze qui tend la main (personnage inventé), la FONTAINE (à l'est), la GUÉRITE de la brigade (gyrophare) et
 *    le grand PANNEAU « SALUVILLE — POIGNÉES DE MAIN SOUS CONTRÔLE » (à l'ouest) ; bancs, réverbères, arbres ronds, pigeons, un chien ;
 *  - au SUD une rangée de maisons (façades à z = SUD, tournées vers -z) pour les contrechamps ; à l'ouest et à l'est, des maisons ferment
 *    la place.
 * Un personnage tourné de ry = 0 regarde vers +z (vers la caméra des plans habituels) ; +x est SA gauche.
 */
export type V3 = [number, number, number];

/** Nu des façades nord (z), sud (z) ; fermetures ouest et est (x). */
export const NORD = -22;
export const SUD = 30;
export const OUEST = -50;
export const EST = 50;

/** Les bâtiments de la rangée nord : [x0, x1], hauteur, couleur de façade, centre de la porte. */
export const BOUL = { x0: -31, x1: -18, h: 8.6, c: "#F6CF5A", porte: -24.5 };
export const MAMIE = { x0: -16, x1: -9, h: 9.4, c: "#F28C6E", porte: -12.5 };
export const MAIRIE = { x0: -7, x1: 9, h: 12.4, c: "#F4E9D2", porte: 1 };
export const LILAS = { x0: 12, x1: 17, h: 9.6, c: "#B9A3E8", porte: 14.5 };
export const POISS = { x0: 19, x1: 32, h: 8.4, c: "#86D8C6", porte: 25.5 };
/** Maisons sans rôle (rangée nord, aux deux bouts). */
export const MAISONS_N: Array<{ x0: number; x1: number; h: number; c: string }> = [
  { x0: -47, x1: -33, h: 10, c: "#F2A2B8" },
  { x0: 34, x1: 47, h: 9, c: "#F7D36A" },
];
/** Taille d'une porte de boutique. */
export const PORTE = { l: 2.6, h: 3.9 };
/** Le BALCON de la mairie : dessus de la dalle (y), devant de la dalle (z), demi-largeur (x autour de la porte). */
export const BALCON = { y: 5.6, z: NORD + 2.2, l: 3.4 };
/** Position du maire sur le balcon (pieds). */
export const MAIRE_BALCON: V3 = [MAIRIE.porte, BALCON.y, NORD + 1.25];

export const STATUE: V3 = [0, 0, -11];
/** Socle de la statue : côté, hauteur. La statue (bronze, échelle) est debout dessus. */
export const SOCLE = { c: 2.6, h: 1.8, ech: 1.25 };
export const FONTAINE: V3 = [13, 0, -3];
/** Rayon du bassin (demi-côté du carré extérieur), hauteur de la margelle, niveau de l'eau. */
export const BASSIN = { r: 2.7, h: 0.9, eau: 0.72 };
export const GUERITE: V3 = [-15, 0, -13];
export const PANNEAU = { p: [-7.6, 0, -13.6] as V3, l: 6.4, h: 2.7, y: 4.0 };
export const ARBRES: V3[] = [
  [-36, 0, 12],
  [-27, 0, 20],
  [27, 0, 18],
  [36, 0, 6],
  [40, 0, 22],
  [-42, 0, -6],
  [21, 0, -12],
];
/** Réverbères ; le premier est celui dans lequel Lola se cogne (S1). */
export const LAMPADAIRES: V3[] = [
  [-2.2, 0, -8.6],
  [-11, 0, -16.5],
  [10.5, 0, -16.5],
  [-22, 0, 4],
  [22, 0, 4],
  [-6, 0, 22],
  [8, 0, 22],
];
/** Bancs : [x, z, ry]. */
export const BANCS: Array<[number, number, number]> = [
  [-20, -9, 0],
  [20, -8, 0],
  [-14, 10, Math.PI],
  [16, 12, Math.PI],
];
/** Rangée sud (contrechamps) : façades à z = SUD, tournées vers -z. */
export const MAISONS_S: Array<{ x0: number; x1: number; h: number; c: string }> = [
  { x0: -46, x1: -32, h: 9, c: "#F7C873" },
  { x0: -30, x1: -18, h: 11, c: "#9FCBEB" },
  { x0: -16, x1: -4, h: 8.5, c: "#F2A2B8" },
  { x0: -2, x1: 12, h: 10, c: "#B5E08C" },
  { x0: 14, x1: 26, h: 9, c: "#F4A86A" },
  { x0: 28, x1: 42, h: 11, c: "#C9B3F0" },
];
