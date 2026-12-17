/**
 * « Le lutin a pété un câble » (humour, Noël) — constantes du monde. Fichier PUR (aucun DOM) : partagé par l'histoire, les plans,
 * le décor et les sons.
 *
 * UNE MAISON DE NOËL à colombages, sous la neige, en blocs. Rez-de-chaussée d'un seul tenant, d'ouest en est :
 *   CHAMBRE / DRESSING (x ∈ [-30 ; -16]) · CUISINE (x ∈ [-16 ; 0]) · SALON (x ∈ [0 ; 18]) · ENTRÉE (x ∈ [18 ; 28]).
 * Murs du fond (façade sur le jardin) à z = -12 (nu intérieur), murs de devant à z = +7 ; plafond à 6,4 ; cloisons entre les pièces
 * percées d'un grand passage (z ∈ [-2,5 ; 4,5]). La PORTE D'ENTRÉE est dans le mur du fond de l'entrée : elle ouvre sur le JARDIN
 * enneigé (z < -12,4), où le traîneau du Père Noël est garé. Sol de la maison à y = 0 ; neige du jardin à y = -0,35.
 * +z = vers la caméra des plans intérieurs (un personnage tourné de ry = 0 nous regarde) ; dans le jardin la caméra est au nord
 * (z très négatif) et regarde la façade : un personnage qui nous regarde y est tourné de ry = π.
 */
export type V3 = [number, number, number];

/** Murs : nu intérieur du fond (FOND), de devant (AVANT) ; épaisseur ; plafond. */
export const MAISON = { x0: -30, x1: 28, FOND: -12, AVANT: 7, EP: 0.4, H: 6.4 };
/** Pièces [x0, x1]. */
export const DRESSING: [number, number] = [-30, -16];
export const CUISINE: [number, number] = [-16, 0];
export const SALON: [number, number] = [0, 18];
export const ENTREE: [number, number] = [18, 28];
/** Cloisons (x) et leur passage (z). */
export const CLOISONS = [-16, 0, 18];
export const PASSAGE: [number, number] = [-2.5, 4.5];
/** Hauteur de la neige du jardin. */
export const Y_NEIGE = -0.35;

// ------------------------------------------------------------------ Cuisine
/** Plan de travail le long du mur du fond : [x0, x1], profondeur, hauteur. */
export const COMPTOIR = { x0: -15.2, x1: -5.6, z: MAISON.FOND + 0.75, prof: 1.5, h: 1.45 };
/** Tiroirs du comptoir (centres x) : ils s'ouvrent, VIDES, sur « Ça libère les tiroirs ! ». */
export const TIROIRS = [-13.0, -11.4, -9.8];
/** Le frigo (centre au sol), noué d'un énorme ruban rouge. */
export const FRIGO: V3 = [-3.0, 0, MAISON.FOND + 0.85];
export const FRIGO_T = { l: 2.0, h: 3.7, p: 1.5 };
/** La table de la cuisine (centre au sol), plateau à TABLE_H : les céréales triées en rangées. */
export const TABLE: V3 = [-10.2, 0, -6.4];
export const TABLE_T = { l: 3.4, p: 1.9 };
export const TABLE_H = 1.25;
/** Étagère des boîtes de céréales (sur le mur du fond, au-dessus du comptoir, côté ouest). */
export const ETAGERE: V3 = [-13.6, 3.3, MAISON.FOND + 0.3];
/** Fenêtre de la cuisine (centre x, bas, haut). */
export const FEN_CUISINE = { x: -9.6, l: 3.0, y0: 2.4, y1: 4.6 };
/** Zone des couverts suspendus (x0, x1, z0, z1) et hauteur de leurs pointes. */
export const COUVERTS = { x0: -15.0, x1: -1.0, z0: -10.6, z1: 0.6, y0: 3.85, y1: 5.7 };

// ------------------------------------------------------------------ Chambre / dressing
/** L'armoire (centre au sol, face vers +z). */
export const ARMOIRE: V3 = [-23.0, 0, MAISON.FOND + 0.85];
export const ARMOIRE_T = { l: 4.4, h: 4.4, p: 1.5 };
export const LIT: V3 = [-27.6, 0, -6.0];
export const FEN_CHAMBRE = { x: -18.6, l: 2.6, y0: 2.2, y1: 4.6 };

// ------------------------------------------------------------------ Salon
export const SAPIN: V3 = [2.4, 0, -9.4];
export const CHEMINEE: V3 = [8.2, 0, MAISON.FOND];
/** La CHAISE emballée (centre au sol, face vers +z). */
export const CHAISE: V3 = [6.0, 0, -4.8];
/** Le fauteuil de la grand-mère (centre au sol), tourné vers le salon. */
export const FAUTEUIL: V3 = [4.4, 0, -8.6];
export const FAUTEUIL_RY = 0.45;
/** Le chat emballé, sur un coussin, à droite de la cheminée. */
export const CHAT: V3 = [11.0, 0, -10.4];
/** Le parcours de guirlandes : de l'entrée du parcours à la porte des toilettes (au fond, à droite). */
export const PARCOURS = { x0: 11.8, x1: 17.4, z0: -11.4, z1: -2.6 };
/** La porte des TOILETTES (dans le mur du fond), centre x. */
export const WC = { x: 15.8, l: 1.9, h: 3.6 };
/** Panneau « PARCOURS HOMOLOGUÉ » (pied au sol), à l'entrée du parcours. */
export const PANNEAU: V3 = [11.0, 0, -2.4];
/** Où le héros reste suspendu (les PIEDS pris dans les guirlandes du haut, la tête en bas). */
export const SUSPENDU: V3 = [15.7, 3.45, -7.0];
export const FEN_SALON = { x: 5.0, l: 2.4, y0: 2.4, y1: 4.8 };

// ------------------------------------------------------------------ Entrée et jardin
/** La porte d'entrée (dans le mur du fond de l'entrée), centre x ; elle s'ouvre vers l'intérieur (gonds côté ouest). */
export const PORTE = { x: 23.0, l: 2.2, h: 3.8 };
/** Le traîneau du Père Noël dans le jardin (centre au sol), orienté le long de x. */
export const TRAINEAU: V3 = [23.0, Y_NEIGE, -22.5];
export const TRAINEAU_T = { l: 5.6, h: 2.5, p: 2.7 };
/** Bonhomme de neige et sapins du jardin. */
export const BONHOMME: V3 = [15.5, Y_NEIGE, -19.5];
export const SAPINS_JARDIN: V3[] = [
  [5, Y_NEIGE, -26],
  [10.5, Y_NEIGE, -31],
  [33, Y_NEIGE, -27],
  [38, Y_NEIGE, -20],
  [-4, Y_NEIGE, -21],
  [-14, Y_NEIGE, -27],
  [-24, Y_NEIGE, -20],
  [29, Y_NEIGE, -34],
  [17, Y_NEIGE, -38],
];
