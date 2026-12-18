/**
 * « Tout le monde a une musique d'entrée… sauf moi ! » (humour, lot 28 C) — constantes du monde. Fichier PUR (aucun DOM) : partagé par
 * l'histoire, les plans, le décor et les sons.
 *
 * BOURG-FANFARE (ville inventée), en blocs, sous un grand soleil. Cinq « lieux » ; un seul est vu à la fois (selon la caméra) :
 *  - LA PLACE (x ∈ [-60 ; 60], dehors) : au NORD (façades à z = -20, tournées vers +z) la BOULANGERIE, la grande ARCHE d'entrée de la
 *    place (grilles, enseigne BOURG-FANFARE, enceinte municipale géante), l'ÉPICERIE BOUM et CHEZ TONTON ; à l'OUEST la MAIRIE (façade à
 *    x = -40, tournée vers +x : escalier, colonnes, horloge, drapeau) ; fontaine, kiosque, arbres ronds, lampadaires ; au SUD une rangée de
 *    maisons (façades à z = +34, tournées vers -z) pour les contrechamps. Derrière l'arche, une rue qui s'enfonce vers le nord.
 *  - quatre INTÉRIEURS posés loin de la place (décors de studio) : l'ÉPICERIE (x ≈ 200), le RESTAURANT (x ≈ 300), le HALL DE LA MAIRIE
 *    (x ≈ 400) et la SALLE DE LA CONSOLE SONORE (x ≈ 500, la nuit). Chaque intérieur : mur du fond percé d'une PORTE (par où l'on
 *    ENTRE), murs latéraux, plafond ; la caméra est du côté +z (pas de mur de devant).
 * Au-dessus de CHAQUE porte : une ENCEINTE MUNICIPALE rétro et, au-dessus d'elle, sa BANDEROLE lumineuse.
 * Un personnage tourné de ry = 0 regarde vers +z (vers la caméra des plans habituels).
 */
export type V3 = [number, number, number];

/** Les lieux. */
export type Lieu = "place" | "epicerie" | "resto" | "hall" | "console";
/** Origine (x) de chaque intérieur. */
export const XE = 200;
export const XR = 300;
export const XH = 400;
export const XC = 500;
export const lieuDe = (x: number): Lieu => (x > 450 ? "console" : x > 350 ? "hall" : x > 250 ? "resto" : x > 150 ? "epicerie" : "place");

// ------------------------------------------------------------------ La place
/** Nu des façades nord (z), sud (z), ouest (x, mairie). */
export const NORD = -20;
export const SUD = 34;
export const OUEST = -40;
/** L'ARCHE d'entrée de la place : ouverture x ∈ [-OUV ; OUV], hauteur HO ; piliers jusqu'à |x| = PIL ; linteau jusqu'à HL. */
export const ARCHE = { OUV: 6.5, HO: 7.2, PIL: 11, HL: 12.2, EP: 2.4 };
/** Enceinte de l'arche (centre), banderole (centre, taille) et enseigne. */
export const ENC_ARCHE: V3 = [0, 8.15, NORD + 0.95];
export const BAN_ARCHE = { p: [0, 9.85, NORD + 0.75] as V3, l: 8.2, h: 1.35 };
/** Grilles de l'arche : deux battants, gonds à x = ±OUV, z = NORD - 0.6 ; ouverts vers la place (+z). */
export const GRILLE_Z = NORD - 0.6;

/** Les boutiques de la rangée nord : [x0, x1], hauteur, couleur de façade, centre de la porte. */
export const BOUL = { x0: -31, x1: -15, h: 8.4, c: "#F6D38A", porte: -23 };
export const EPI = { x0: 15, x1: 27, h: 8, c: "#8FD3C7", porte: 21 };
export const TONTON = { x0: 29, x1: 43, h: 9, c: "#EE8E70", porte: 33.5 };
/** Maisons sans rôle (rangée nord, au bout). */
export const MAISONS_N: Array<{ x0: number; x1: number; h: number; c: string }> = [
  { x0: -47, x1: -33, h: 10, c: "#F2A2B8" },
  { x0: 45, x1: 58, h: 8.5, c: "#B9A3E8" },
];
/** Taille d'une porte de boutique, d'une enceinte, d'une banderole de boutique. */
export const PORTE = { l: 2.6, h: 3.9 };
export const ENC = { l: 1.7, h: 1.05, p: 0.8 };
export const BAN = { l: 5.2, h: 0.95 };
/** Hauteurs (centre) de l'enceinte et de la banderole au-dessus d'une porte de boutique. */
export const Y_ENC = 4.75;
export const Y_BAN = 6.05;

/** LA MAIRIE (façade ouest, tournée vers +x) : z ∈ [z0 ; z1], hauteur, escalier (marches vers +x), porte (centre z). */
export const MAIRIE = { z0: -16, z1: 12, h: 13, porte: -2, marches: 4, pas: 1.1, hm: 0.32 };
/** Pied de l'escalier de la mairie (x), haut de l'escalier (x, y). */
export const PIED_MAIRIE = OUEST + MAIRIE.marches * MAIRIE.pas + 0.6;
export const HAUT_MAIRIE = { x: OUEST + 0.9, y: MAIRIE.marches * MAIRIE.hm };

export const FONTAINE: V3 = [14, 0, 4];
export const KIOSQUE: V3 = [32, 0, 14];
export const ARBRES: V3[] = [
  [-33, 0, 22],
  [-26, 0, 27],
  [24, 0, 26],
  [40, 0, 2],
  [44, 0, 22],
  [-48, 0, 30],
  [52, 0, 8],
];
export const LAMPADAIRES: V3[] = [
  [-10, 0, -15.5],
  [10, 0, -15.5],
  [-31, 0, 6],
  [27, 0, -12],
  [-6, 0, 24],
  [12, 0, 24],
];
/** Rangée sud (contrechamps) : façades à z = SUD, tournées vers -z. */
export const MAISONS_S: Array<{ x0: number; x1: number; h: number; c: string }> = [
  { x0: -46, x1: -32, h: 9, c: "#F7C873" },
  { x0: -30, x1: -18, h: 11, c: "#9FCBEB" },
  { x0: -16, x1: -4, h: 8.5, c: "#F2A2B8" },
  { x0: -2, x1: 12, h: 10, c: "#B5E08C" },
  { x0: 14, x1: 26, h: 9, c: "#F4A86A" },
  { x0: 28, x1: 42, h: 11, c: "#C9B3F0" },
  { x0: 44, x1: 58, h: 8, c: "#8FD3C7" },
];

// ------------------------------------------------------------------ Intérieurs (repère : x relatif à l'origine du lieu)
/** Pièce : demi-largeur, fond (nu intérieur, z), plafond. */
export const PIECE = { epicerie: { L: 10, F: -8, H: 7.6 }, resto: { L: 11, F: -8, H: 7.6 }, hall: { L: 13, F: -10, H: 10 }, console: { L: 10, F: -8, H: 7 } };
/** Portes d'entrée des intérieurs (x absolu du centre, largeur, hauteur). */
export const PORTE_EPI = { x: XE - 5, l: 2.6, h: 4.0 };
export const PORTE_RES = { x: XR - 6, l: 2.6, h: 4.0 };
export const PORTE_HALL = { x: XH, l: 3.4, h: 5.2 };
/** Comptoir de l'épicerie (x0, x1, z du devant, profondeur, hauteur). */
export const COMPTOIR = { x0: XE - 0.6, x1: XE + 5.2, z: -2.6, p: 1.5, h: 1.35 };
/** Tables du restaurant (centres au sol) ; la TABLE QUATRE (n° 4) est celle de la cliente. */
export const TABLES: Array<{ p: V3; n: number }> = [
  { p: [XR - 7.4, 0, 1.4], n: 1 },
  { p: [XR + 6.6, 0, 1.2], n: 2 },
  { p: [XR + 6.0, 0, -4.4], n: 3 },
  { p: [XR + 0.8, 0, -2.6], n: 4 },
];
export const TABLE_H = 1.25;
export const TABLE_T = { l: 2.6, p: 1.8 };
/** Tapis rouge du hall (largeur), de la porte jusqu'à z = TAPIS_Z1. */
export const TAPIS = { l: 2.8, z1: 5 };
/** Chaises du hall : rangées de part et d'autre du tapis. */
export const RANGS_Z = [-6.4, -3.4, -0.4];
export const RANGS_X = [3.2, 5.0, 6.8];
/** La console (centre du pupitre au sol, longueur), le gros bouton rouge (dessus du pupitre). */
export const CONSOLE = { x: XC, z: -4.6, l: 14, h: 1.45, p: 2.2 };
export const BOUTON: V3 = [XC, 1.62, -3.75];
/** Porte latérale de la salle de la console (mur ouest, centre z). */
export const PORTE_CONS = { x: XC - 10, z: 1.2, l: 2.4, h: 3.8 };
/**
 * Hauteur du sol sur l'escalier de la mairie en (x, z) : marches de `pas` en x, dessus de la marche k (k = 0 en bas) à (k + 1)·hm ;
 * le palier (x < OUEST + 0,6) à marches·hm. 0 hors de l'escalier. Le décor et les personnages utilisent la MÊME fonction.
 */
export const LARG_ESC = 12;
export function yMarche(x: number, z: number): number {
  if (x >= PIED_MAIRIE || x < OUEST || Math.abs(z - MAIRIE.porte) > LARG_ESC / 2) return 0;
  return Math.min(MAIRIE.marches, Math.ceil((PIED_MAIRIE - x) / MAIRIE.pas)) * MAIRIE.hm;
}
