/**
 * « Dans ma ville, personne ne finit jamais ses phrases… sauf moi » (humour, lot 34 C) — constantes du monde POINT-DE-SUSPENSION.
 * Fichier PUR (aucun DOM) : partagé par l'histoire, les plans, le décor et les sons.
 *
 * UN SEUL LIEU, une place posée sur un CHAMP : sol en papier de cahier (lignes bleues, marge rouge), façades au nord (z = NORD, tournées vers
 * +z), rivière et pont coupé au sud. TOUT ce qui est bâti est un ÉLÉMENT qui peut DISPARAÎTRE (pouf) puis REVENIR (pop) : la liste ordonnée
 * est dans histoire.ts (`disparitions`). Sous la ville, il n'y a que de l'herbe : quand tout a disparu, il reste le champ.
 *  - x ≈ −15 : la cuisine-terrasse de tatie Huguette (S4), sa maison violette, le CLOCHER derrière ;
 *  - x ≈ −6 : la BOULANGE de Gontran (S3, S8) ; x ≈ 0 : le TROU d'eau (S1), COIFF ;
 *  - x ≈ +9 : la fontaine en trois boules (S5), le CINÉMA (S6), la PISCINE, la PHARMA ; x ≈ +19 : le DOCTEUR.
 */
export type V3 = [number, number, number];

export const NORD = -12;
/** Dalle de papier de la place. */
export const PLACE = { x0: -30, x1: 30, z0: NORD, z1: 18 };
/** Petit morceau de place qui reste devant la boulangerie jusqu'à la révélation. */
export const PLACE_B = { x0: -12.5, x1: 4.5, z0: NORD, z1: 7 };
export const RIVIERE = { z0: 20, z1: 27 };
export const PONT = { x: -3.4, l: 3.2 };

/** Le TROU d'eau (centre, rayon). */
export const TROU = { x: 0, z: 5.2, r: 1.35 };

// ------------------------------------------------------------------ Marques des personnages
export const GONT1: V3 = [-1.95, 0, -2.4];
export const MAR2: V3 = [0, 0, 2.3];
export const COMPTOIR = { x: -6.2, z: -9.5, l: 4.4, h: 1.15, p: 1.1 };
export const GONT3: V3 = [-7.45, 0, -7.6];
export const MAR3: V3 = [-4.95, 0, -7.2];
export const FOUR = { x: -13.7, z: -7.7, l: 1.9, h: 1.55, p: 1.4 };
export const TAT4: V3 = [-15.15, 0, -5.7];
export const MAR4: V3 = [-12.3, 0, -5.5];
export const STE5: V3 = [8.25, 0, -0.4];
export const MAR5: V3 = [10.35, 0, -0.3];
export const VIOL5: V3 = [6.4, 0, -3.0];
export const MAR6A: V3 = [4.9, 0, -6.2];
export const MAR6B: V3 = [-1.5, 0, 15.6];
export const BANC2: V3 = [-21.0, 0, 1.2];
export const MAR6D: V3 = [18.1, 0, -5.4];
export const DOC6: V3 = [20.15, 0, -5.6];
export const MAR7: V3 = [10.6, 0, 2.0];
export const HUG7: V3 = [7.9, 0, -1.7];
export const STE7: V3 = [12.9, 0, -1.5];
export const GONT7: V3 = [6.0, 0, -3.4];
export const GONT8: V3 = [-6.55, 0, -7.0];
export const MAR8: V3 = [-4.55, 0, -5.4];
export const HUG8: V3 = [-8.05, 0, -5.7];
export const STE8: V3 = [-3.2, 0, -7.0];

// ------------------------------------------------------------------ Les éléments : milieu au sol, dimensions (pour les poufs et la caméra)
export type Elem = { c: V3; s: V3 };
const imm = (x0: number, x1: number, h: number, z = NORD, p = 5): Elem => ({ c: [(x0 + x1) / 2, 0, z - p / 2], s: [x1 - x0, h, p] });
export const ELEMS = {
  // --- petites choses de la place
  arbre1: { c: [-3.5, 0, -5.4], s: [2.4, 4.8, 2.4] },
  lampe1: { c: [3.2, 0, -3.4], s: [1.0, 4.8, 1.0] },
  statue: { c: [-1.9, 0, -9.0], s: [2.0, 4.2, 2.0] },
  arbre2: { c: [3.6, 0, -8.2], s: [2.4, 4.8, 2.4] },
  parasol: { c: [-9.2, 0, -8.6], s: [2.6, 3.4, 2.6] },
  pot: { c: [-4.4, 0, -10.8], s: [1.4, 3.4, 1.4] },
  velo: { c: [-8.7, 0, -10.9], s: [2.2, 1.7, 0.8] },
  arbre3: { c: [-10.6, 0, -12.4], s: [2.4, 4.8, 2.4] },
  banc1: { c: [12.3, 0, -3.5], s: [2.4, 2.0, 1.4] },
  violon: { c: [VIOL5[0], 0, VIOL5[2]], s: [1.6, 2.8, 1.4] },
  fontaine: { c: [9.4, 0, -6.0], s: [5.0, 3.0, 2.6] },
  piscine: { c: [14.6, 0, -7.6], s: [4.8, 3.6, 3.6] },
  // --- bâtiments
  coiff: imm(-2, 3, 8),
  tatie: imm(-19, -13.6, 8),
  clocher: { c: [-11.4, 0, -21], s: [3.6, 15, 3.6] },
  pharma: imm(11, 16, 8.5),
  cine: imm(3.5, 10.5, 9),
  tour1: imm(4.6, 10, 16.5, -19),
  tour2: imm(12, 17, 14.5, -19),
  docte: imm(16.6, 22, 10.5),
  boulange: imm(-9.5, -2.5, 8),
  epice: imm(-25.5, -19.6, 8.5),
  tour0: imm(-5, 1, 13, -19),
  tour3: imm(-21, -15.5, 13.5, -19),
  // --- le reste de la ville
  cuisine: { c: [-13.7, 0, -6.2], s: [7.4, 1.8, 5.2] },
  banc2: { c: [BANC2[0], 0, BANC2[2]], s: [2.4, 2.0, 1.4] },
  pont: { c: [PONT.x, 0, 23.5], s: [4, 3.2, 10] },
  riviere: { c: [0, 0, 23.5], s: [60, 0.6, 7] },
  sud: { c: [-2, 0, 33], s: [40, 6, 4] },
  trou: { c: [TROU.x, 0, TROU.z], s: [3, 0.5, 3] },
  passants: { c: [2, 0, -7], s: [14, 2.6, 3] },
  place: { c: [0, 0, 3], s: [60, 0.3, 30] },
  placeB: { c: [-6, 0, -4], s: [13, 0.3, 16] },
  // --- le champ (derniers « poufs » : personne ne les commente)
  nuage1: { c: [-15, 23, -70], s: [16, 6, 5] },
  meule: { c: [-9.6, 0, -13.5], s: [2.6, 2.2, 2.2] },
  nuage2: { c: [7, 27, -72], s: [15, 6, 5] },
  vache: { c: [-1.0, 0, -13.5], s: [2.8, 2.2, 1.4] },
  fleur1: { c: [-9.9, 0, -5.4], s: [0.9, 1.5, 0.9] },
  fleur2: { c: [-2.1, 0, -4.2], s: [0.9, 1.5, 0.9] },
} satisfies Record<string, Elem>;
export type IdE = keyof typeof ELEMS;
export const IDS = Object.keys(ELEMS) as IdE[];
