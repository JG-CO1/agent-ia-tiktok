/**
 * « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) — géographie du monde. Fichier PUR (aucun DOM) : constantes et positions.
 *
 * Repère : sol à y = 0, +y en haut. Les BAIES VITRÉES regardent vers −z (pistes, avions, feux bleus et blancs dehors, z < −16) ; le terminal court le long de +x :
 * - HALL DE DÉPART (terminal 1) : x ∈ [−40 ; 0], z ∈ [−16 ; 16], plafond 14 ; entrée vitrée au fond (z = 16, x ≈ −20) ; comptoirs d'enregistrement en z = −6,
 *   grand tableau DÉPARTS suspendu en z = −9,2 ; panneau de la RÈGLE suspendu en z = 2 (face à l'entrée) ;
 * - PORTIQUES de sécurité : x ∈ [0 ; 14], z ∈ [−6 ; 6], plafond 7 ;
 * - COULOIR VITRÉ (passerelle vers le terminal 2) : x ∈ [14 ; 50], z ∈ [−4,5 ; 4,5], plafond 6,5, vitré des deux côtés, tapis roulant au centre ;
 * - TERMINAL 2 : x ∈ [50 ; 114], z ∈ [−18 ; 16], plafond 13 ; rangées de sièges face aux vitres (z = −12,5 / −8,5 / −4,5), allée centrale z ≈ 4,
 *   PORTE 7 (comptoir x = 80, z = −14,6, écran au-dessus, avion garé dehors), boutiques fermées au fond (z ≈ 14),
 *   CABINE DES ANNONCES vitrée en hauteur (plancher à y = 6, x ∈ [106 ; 113,5], z ∈ [1,5 ; 8,5]) au bout de l'allée, escalier vers −x en z ≈ 10,5.
 * Les RANGÉES DE LUMIÈRES du terminal 2 sont des bandes lumineuses en travers (le long de z) en x = 54, 60, …, 108.
 */
export type V3 = [number, number, number];

export const T1 = { x0: -40, x1: 0, z0: -16, z1: 16, h: 14 };
export const SEC = { x0: 0, x1: 14, z0: -6, z1: 6, h: 7 };
export const COUL = { x0: 14, x1: 50, z0: -4.5, z1: 4.5, h: 6.5 };
export const T2 = { x0: 50, x1: 114, z0: -18, z1: 16, h: 13 };

/** Comptoirs d'enregistrement (centre des bureaux) ; Léo se présente au n° 3. */
export const COMPTOIRS = [-34, -28, -22, -16, -10];
export const Z_COMPTOIR = -6;
export const COMPTOIR_LEO: V3 = [-22, 0, -4.35];
/** Tableau DÉPARTS (centre, largeur, hauteur) et panneau de la règle. */
export const TABLEAU = { p: [-22, 10.2, -9.2] as V3, l: 10, h: 3.5 };
export const REGLE = { p: [-22, 5.3, -1] as V3, l: 5.4, h: 3.375 };
/** Écrans suspendus du hall (centre). */
export const ECRANS_T1: V3[] = [
  [-34.5, 6.2, -1.0],
  [-9.5, 6.2, -1.0],
];
/** Haut-parleurs suspendus (centre du pavillon). */
export const HP: V3[] = [
  [-31, 8.6, 6],
  [-13, 8.6, 6],
  [-27, 7.8, -3.2],
  [-14, 8.6, -3.2],
  [24, 5.4, 0],
  [40, 5.4, 0],
  [64, 9.6, -1],
  [84, 9.6, -1],
  [100, 9.6, -1],
  [70, 9.6, 6],
  [90, 9.6, 6],
];
/** Portiques de sécurité (centre au sol). */
export const PORTIQUES: V3[] = [
  [7, 0, -2.4],
  [7, 0, 2.4],
];
/** Tapis roulant du couloir. */
export const TAPIS = { x0: 18, x1: 46, z: 0, l: 2.4 };
/** Écrans du couloir. */
export const ECRANS_COUL: V3[] = [
  [26, 4.6, 0],
  [40, 4.6, 0],
];

// ------------------------------------------------------------------ Terminal 2
export const RANGEES_Z = [-12.5, -8.5, -4.5];
/** Tronçons de sièges (x0, x1) : un passage libre x ∈ [72 ; 84] mène au comptoir de la porte 7. */
export const TRONCONS: Array<[number, number]> = [
  [55, 71],
  [85, 102],
];
export const LARGE_SIEGE = 1.06;
export const H_SIEGE = 0.32;
export const PORTE7 = { comptoir: [80, 0, -14.6] as V3, ecran: [80, 5.3, -15.3] as V3, enseigne: [80, 9.0, -17.2] as V3, porte: [88.5, 0, -18] as V3 };
export const AUTRES_PORTES: Array<{ n: number; x: number }> = [
  { n: 5, x: 58 },
  { n: 6, x: 66 },
  { n: 8, x: 98 },
];
export const PILIERS_T2: V3[] = [
  [60, 0, 10],
  [76, 0, 10],
  [92, 0, 10],
];
/** Le haut-parleur du pilier auquel Léo répond (S6), face à l'allée. */
export const HP_PILIER: V3 = [76, 5.6, 9.25];
/** Écrans du terminal 2 (sur les piliers, côté allée). */
export const ECRANS_T2: V3[] = [
  [60, 4.4, 9.28],
  [92, 4.4, 9.28],
];
/** Cabine des annonces : plancher, bornes, vitre de façade (x = 106), lampe, micro, siège de la mère. */
export const CABINE = { y: 6, x0: 106, x1: 113.5, z0: 1.5, z1: 8.5, h: 3.6 };
export const LAMPE: V3 = [107.4, 7.75, 3.2];
export const SIEGE_MERE: V3 = [109.2, 6, 5.2];
/** Palier et escalier (descend vers −x). */
export const PALIER = { x0: 104.2, x1: 106.2, z0: 8.6, z1: 12.2 };
export const ESC = { xHaut: 104.2, xBas: 95.2, z0: 9.4, z1: 11.8, n: 12 };
/** Rangées de lumières du terminal 2 (bandes en travers) et du hall. */
export const RANGS_T2 = Array.from({ length: 10 }, (_, i) => 54 + 6 * i);
export const RANGS_T1 = [13, 8, 3, -2, -7, -12];

// ------------------------------------------------------------------ Dehors
export const Y_TARMAC = -0.35;
export const Z_PISTE = -121;
export const Z_TAXI = -66;
/** Avion garé à la porte 7 (nez vers le terminal). */
export const AVION_P7: V3 = [84, 0, -42];

/** Zone d'un point (x) : 0 hall, 1 portiques, 2 couloir, 3 terminal 2. */
export function zoneDe(x: number): number {
  if (x < SEC.x0) return 0;
  if (x < COUL.x0) return 1;
  if (x < T2.x0) return 2;
  return 3;
}
