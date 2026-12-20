/**
 * « Le permis de s'asseoir » (humour, lot 31 C) — constantes du monde DEBOUT-LES-BAINS. Fichier PUR (aucun DOM) : partagé par
 * l'histoire, les plans, le décor et les sons.
 *
 * Deux LIEUX, très éloignés l'un de l'autre (aucune caméra d'un lieu ne voit l'autre) ; `L(lieu, x, y, z)` = point local → monde :
 *  0. LA PLACE (dehors, grand soleil de station balnéaire) : façades au NORD (z = NORD, tournées vers +z) turquoise, corail, jaune
 *     citron ; la PRÉFECTURE DE L'ASSISE (rose bonbon à colonnes) au nord-ouest ; le CAFÉ et sa terrasse au nord-est ; au-delà (x > 16)
 *     la promenade s'ouvre sur la plage (sable, cabines rayées, palmiers en blocs, la mer) ; le BANC au centre ; le CANAPÉ posé sur le
 *     trottoir à l'ouest du banc ; la BENNE géante jaune à l'est ; façades au SUD pour les contrechamps.
 *  1. LA PRÉFECTURE (intérieur) : la SALLE DES ÉPREUVES (sol en damier, murs roses), le CHRONOMÈTRE GÉANT au fond, le GUICHET 3, trois
 *     zones : la chaise invisible (ouest, contour de chaise en pointillés au sol, pupitre du jury), le cercle des chaises musicales
 *     (centre), l'estrade du tabouret à une patte (est).
 * Un personnage tourné de ry = 0 regarde vers +z (vers les caméras habituelles) ; +x est SA gauche.
 */
export type V3 = [number, number, number];

export const ORIG: V3[] = [
  [0, 0, 0],
  [0, 0, -300],
];
/** Point local d'un lieu → monde. */
export const L = (lieu: number, x: number, y: number, z: number): V3 => [ORIG[lieu][0] + x, ORIG[lieu][1] + y, ORIG[lieu][2] + z];

// ------------------------------------------------------------------ 0. LA PLACE
/** Nu des façades nord, des façades sud ; bornes ouest / est de la place. */
export const NORD = -14;
export const SUD = 14;
export const OUEST = -34;
export const EST = 40;
/** La PRÉFECTURE DE L'ASSISE (façade nord, rose bonbon) : x0..x1, hauteur, porte (x). */
export const PREF = { x0: -17, x1: -4, h: 11, porte: -10.5 };
/** Le CAFÉ (façade nord) et sa terrasse (tables) devant lui. */
export const CAFE = { x0: 2, x1: 15, h: 9.5 };
/** Tables de la terrasse (x, z) ; deux chaises par table (à l'ouest et à l'est), tournées vers le sud. */
export const TABLES: Array<[number, number]> = [
  [5.2, -10.6],
  [9.4, -10.6],
  [13.2, -10.6],
  [7.2, -8.0],
  [11.4, -8.0],
];
/** Chaise n° i de la terrasse (2 par table) : position (x, z), rotation. */
export const CHAISE_T = (i: number): { x: number; z: number; ry: number } => {
  const [tx, tz] = TABLES[Math.floor(i / 2)];
  const s = i % 2 ? 1 : -1;
  return { x: tx + s * 1.0, z: tz + 0.35, ry: -s * 0.35 };
};
export const NB_CHAISES_T = TABLES.length * 2;
/** Le BANC (centre de la place), assise tournée vers +z. */
export const BANC = { p: [0, 0, -5.2] as V3, l: 3.4 };
/** Où Lucien s'assoit (presque) sur le banc. */
export const SIEGE_BANC: V3 = [0.2, 0, -4.75];
/** Le CANAPÉ posé au milieu du trottoir (le passant affalé dedans). */
export const CANAPE = { p: [-7.0, 0, -3.6] as V3, ry: 0.35 };
/** Le chien sur sa mini-chaise, le pigeon sur son tabouret miniature. */
export const CHIEN: V3 = [3.0, 0, -7.4];
export const PIGEON: V3 = [-2.6, 0, -6.6];
/** La BENNE géante jaune (centre, taille : longueur x, hauteur, largeur z). */
export const BENNE = { p: [10.2, 0, -3.4] as V3, s: [5.2, 2.5, 2.8] as V3 };
/** Où Lucien s'assoit par terre (S6–S7), devant la benne. */
export const SOL_LUCIEN: V3 = [5.6, 0, -1.4];
/** Panneaux « INTERDIT DE S'ASSEOIR SANS PERMIS » (x, z, ry). */
export const PANNEAUX: Array<[number, number, number]> = [
  [-3.4, -8.6, 0],
  [-19.5, -6.0, 0.5],
  [17.5, -6.5, -0.5],
  [-12.0, 9.5, Math.PI],
];
/** Palmiers (x, z). */
export const PALMIERS: Array<[number, number]> = [
  [-20.5, -9.8],
  [17.8, -12.5],
  [22.5, -16.0],
  [27.5, -12.0],
  [-1.8, 10.5],
  [16.0, 9.6],
];
/** Lampadaires (x, z). */
export const LAMPES: Array<[number, number]> = [
  [-15.5, -6.0],
  [4.5, -5.4],
  [-9.0, 9.8],
  [9.0, 9.8],
];
/** Façades nord (hors préfecture et café) et sud : [x0, x1], hauteur, couleur. */
export const MAISONS_N: Array<{ x0: number; x1: number; h: number; c: string }> = [
  { x0: -34, x1: -26, h: 9, c: "#3FD0C8" },
  { x0: -25.5, x1: -17.5, h: 10.5, c: "#FF8A6A" },
  { x0: -3.5, x1: 1.5, h: 8.5, c: "#FFE14A" },
];
export const MAISONS_S: Array<{ x0: number; x1: number; h: number; c: string }> = [
  { x0: -34, x1: -24, h: 10, c: "#FFE14A" },
  { x0: -23.5, x1: -13, h: 9, c: "#3FD0C8" },
  { x0: -12.5, x1: -3, h: 11, c: "#FF8A6A" },
  { x0: -2.5, x1: 7, h: 9.5, c: "#8FE07A" },
  { x0: 7.5, x1: 17, h: 10, c: "#FF7AB8" },
  { x0: 17.5, x1: 27, h: 9, c: "#FFE14A" },
  { x0: 27.5, x1: 38, h: 10.5, c: "#3FD0C8" },
];
/** La plage : bord de la promenade (x), début du sable (z), la mer (z au-delà). */
export const PLAGE = { x: 16.5, zSable: -14, zMer: -32 };
/** Cabines de plage rayées (x, z, couleur des rayures). */
export const CABINES: Array<[number, number, string]> = [
  [20, -20.5, "#E8304A"],
  [23, -20.5, "#2E7AE8"],
  [26, -20.5, "#2FB55A"],
  [29, -20.5, "#F2A01A"],
  [32, -20.5, "#E8304A"],
  [35, -20.5, "#2E7AE8"],
];

// ------------------------------------------------------------------ 1. LA PRÉFECTURE (salle des épreuves, local)
export const SALLE = { x0: -16, x1: 16, z0: -10, h: 9.5 };
/** Le chronomètre géant (mur du fond, centre) : centre et rayon. */
export const CHRONO = { p: [0, 6.0] as [number, number], r: 1.9 };
/** Le GUICHET 3 (mur du fond, ouest). */
export const GUICHET3: V3 = [-11.5, 0, -8.6];
/** Zone A — la chaise invisible : où Lucien « s'assoit » sur rien ; le pupitre du jury. */
export const INVISIBLE: V3 = [-8.2, 0, -4.2];
export const PUPITRE: V3 = [-4.6, 0, -5.4];
/** Zone B — le cercle des chaises musicales (centre, rayon, 4 chaises tournées vers l'extérieur). */
export const CERCLE = { c: [3.0, -4.4] as [number, number], r: 1.45 };
/** Zone C — l'estrade (centre au sol, taille) et le tabouret à une patte. */
export const ESTRADE = { p: [11.0, 0, -5.4] as V3, s: [4.4, 0.55, 3.4] as V3 };
export const TABOURET: V3 = [11.0, 0.55, -5.0];
