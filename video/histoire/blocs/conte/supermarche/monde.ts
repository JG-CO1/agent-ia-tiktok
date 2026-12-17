/**
 * « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) — géographie du monde. Fichier PUR (aucun DOM).
 *
 * Repère : sol à y = 0, +y en haut ; le monde est écrit à hauteur d'homme (≈ 2 u) et rendu ×K.
 * - LE MAGASIN « MARCHÉ DU PONT » (nom inventé) : x ∈ [−22 ; 22], z ∈ [−38 ; 0], plafond à 6,5. Façade vitrée au sud (z = 0) ;
 *   PORTES AUTOMATIQUES à gauche (x ≈ −14) ; derrière elles, l'étal des FRUITS ; une rangée de CAISSES (z ≈ −9) : 1 à 6 et 8, puis,
 *   un peu à l'écart au bout à droite, la CAISSE 7 (x = 19) sous sa lampe chaude ; les RAYONS (gondoles) de z = −15 à −33 ; au fond la
 *   BOULANGERIE (à gauche) et la porte de la CHAMBRE FROIDE (x = 10, z = −38 ; la pièce froide est derrière le mur du fond).
 * - LE PARKING (z ∈ [0 ; 48]) : trottoir devant la façade, places tracées, voitures sans marque, ABRI À CADDIES, lampadaires ; le
 *   panneau « UN CADDIE ABANDONNÉ / REVIENT TOUJOURS » près de l'entrée ; au sud, la COLLINE (elle monte de z = 48 à z = 96) et sa route.
 * - LA RUE DU VOISIN (x ≈ 150, loin, à part) : maisons de ville des deux côtés, la porte du voisin.
 */
export type V3 = [number, number, number];
/** Échelle du rendu (avatars ≈ 3 u au rendu). */
export const K = 1.5;
export const ECH = 1 / K;

export const MAG = { x0: -22, x1: 22, z0: -38, z1: 0, h: 6.5, ep: 0.4 };
/** Portes automatiques (centre x, largeur, hauteur). */
export const PORTES = { x: -14, l: 4.4, h: 3.0 };
/** Caisses : numéro, x du tapis ; z du centre du tapis = Z_CAISSE. */
export const Z_CAISSE = -9.0;
export const CAISSES: Array<{ n: number; x: number }> = [
  { n: 1, x: -8.0 },
  { n: 2, x: -4.4 },
  { n: 3, x: -0.8 },
  { n: 4, x: 2.8 },
  { n: 5, x: 6.4 },
  { n: 6, x: 10.0 },
  { n: 8, x: 13.6 },
  { n: 7, x: 19.0 },
];
export const C7 = { x: 19.0, z: Z_CAISSE };
/** Tabouret de la caissière (caisse 7), lampe chaude au-dessus. */
export const TABOURET: V3 = [18.0, 0, -8.3];
export const LAMPE7: V3 = [19.8, 4.4, -6.9];
/** Le caddie 7 arrêté dans la file de la caisse 7 (centre) ; sa poignée est côté −z. */
export const ARRET7: V3 = [20.4, 0, -5.9];
/** Gondoles (rayons) : x des centres, z de début et de fin, largeur, hauteur. */
export const GONDOLES = [-19.4, -13.8, -8.2, -2.6, 3.0, 8.6, 14.2];
export const RAYON = { z0: -33, z1: -15, l: 1.3, h: 2.5 };
/** Allées (x des centres) entre les gondoles. */
export const ALLEES = [-16.6, -11.0, -5.4, 0.2, 5.8, 11.4, 18.1];
/** Allée transversale de devant (entre les rayons et les caisses). */
export const Z_TRAVERSE = -13.0;
/** Chambre froide : porte dans le mur du fond. */
export const FROIDE = { x: 10, l: 2.2, h: 2.6, x0: 6, x1: 14, z0: -47, z1: -38 };

/** Parking. */
export const TROTTOIR = 3.2;
export const ABRI: V3 = [9.0, 0, 18.0];
export const ABRI2: V3 = [-28.0, 0, 20.0];
/** Panneau de la règle (pieds), tourné vers le parking. */
export const REGLE: V3 = [-7.6, 0, 2.3];
/** La colline : hauteur du sol en z (au sud du parking). */
export const COL = { z0: 48, z1: 96, h: 14, xRoute: -24 };
export function solColline(z: number): number {
  if (z <= COL.z0) return 0;
  if (z >= COL.z1) return COL.h;
  return ((z - COL.z0) / (COL.z1 - COL.z0)) * COL.h;
}
export const PENTE = Math.atan(COL.h / (COL.z1 - COL.z0));

/** La rue du voisin (à part). */
export const RUE = { x: 150, zMaisonsN: -6.8, zMaisonsS: 6.8 };
/** Porte du voisin (centre au sol, face +z). */
export const PORTE_V: V3 = [150, 0, -6.6];

/** Voitures du parking : position (centre), lacet, couleur. Aucune marque. */
export const VOITURES: Array<{ p: V3; ry: number; c: string }> = [
  { p: [-2.2, 0, 9.0], ry: Math.PI, c: "#B8C4CE" }, // S1 : le client charge son coffre (côté +z)
  { p: [-8.6, 0, 9.0], ry: 0, c: "#7A2E2E" },
  { p: [5.6, 0, 9.0], ry: 0, c: "#2E4A6E" },
  { p: [12.0, 0, 9.0], ry: Math.PI, c: "#E8E4DA" },
  { p: [-18.0, 0, 9.0], ry: 0, c: "#3E5A3E" },
  { p: [24.0, 0, 9.0], ry: Math.PI, c: "#5A5A60" },
  { p: [-6.0, 0, 27.0], ry: Math.PI, c: "#C89A3A" },
  { p: [3.2, 0, 27.0], ry: 0, c: "#9AA4AE" },
  { p: [16.0, 0, 27.0], ry: Math.PI, c: "#2A2A30" },
  { p: [-16.0, 0, 27.0], ry: 0, c: "#6A8AA8" },
  { p: [27.0, 0, 27.0], ry: 0, c: "#8A3A5A" },
];
/** Lampadaires du parking. */
export const LAMPADAIRES: V3[] = [
  [-20, 0, 17.5],
  [0.5, 0, 17.5],
  [20, 0, 33],
  [-20, 0, 36],
  [30, 0, 17.5],
];
