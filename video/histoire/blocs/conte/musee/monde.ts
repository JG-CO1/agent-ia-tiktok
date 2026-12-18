/**
 * « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee, lot 28 A) — géographie du monde. Fichier PUR (aucun DOM).
 *
 * Repère : sol à y = 0, +y en haut ; le monde est écrit à hauteur d'homme (≈ 2 u) et rendu ×K (avatars ≈ 3 u au rendu).
 * - LE HALL du « MUSÉE DES BATTEMENTS » (nom inventé) : x ∈ [−12 ; 12], z ∈ [−4 ; 20], verrière à 9. Sol de marbre en damier, colonnes,
 *   deux volées d'escalier vers une mezzanine au fond, tableaux, cordons rouges, banquettes, sculptures ; au centre la BORNE (plaque de verre
 *   où l'on pose la main) ; le panneau « DEUX CŒURS IDENTIQUES : INTERDIT » ; au fond, sous la mezzanine, la grande porte vers la salle.
 * - LA GRANDE SALLE DES CŒURS : x ∈ [−16 ; 16], z ∈ [−58 ; −6], hauteur 16, deux balcons (y = 5,5 et 11) ; des milliers de vitrines sur
 *   les murs et sur des tours de vitrines ; l'allée centrale (x ≈ 0) mène à la VITRINE 214, seule sur son socle (z = −40), sous un cône de
 *   lumière ; une verrière étroite au plafond (rayons de lune la nuit).
 * - LA GALERIE (couloir à tapis rouge, tableaux) derrière le mur ouest de la salle : x ∈ [−26 ; −19], porte de service au sud.
 * - LA FAÇADE et le parvis (z > 20) : marches, colonnes, fronton, enseigne ; arbres et réverbères (souvenir S7).
 * - LE COULOIR D'HÔPITAL (souvenir S7, à part, x ≈ 200) : banc, fenêtres, la chambre vitrée avec la couveuse.
 */
export type V3 = [number, number, number];
/** Échelle du rendu (avatars ≈ 3 u au rendu). */
export const K = 1.5;
export const ECH = 1 / K;
/** Échelle d'un enfant de 8 ans (Théo). */
export const ECH_ENFANT = ECH * 0.7;

export const HALL = { x0: -12, x1: 12, z0: -4, z1: 20, h: 9, ep: 0.5 };
/** La borne (pied au sol, plaque tournée vers +z). */
export const BORNE: V3 = [0, 0, 8.6];
/** Où se tient un visiteur qui pose la main sur la borne (face −z). */
export const DEVANT_BORNE: V3 = [0, 0, 9.35];
/** Le panneau de la règle (pieds), face +z. */
export const REGLE: V3 = [-3.4, 0, 12.2];
/** Le panneau d'alerte lumineux (au-dessus de la porte de la salle, sous la mezzanine). */
export const ALERTE: V3 = [0, 6.9, -0.7];
/** Grande porte du hall vers la salle (centre x, largeur, hauteur). */
export const PORTE_SALLE = { x: 0, l: 6, h: 5.2 };
/** Mezzanine du fond du hall. */
export const MEZZ = { z0: -4, z1: -0.6, y: 5.5 };
/** Colonnes du hall. */
export const COLONNES_HALL: V3[] = [-8.5, 8.5].flatMap((x) => [3.5, 9.5, 15.5].map((z) => [x, 0, z] as V3));
/** Portes d'entrée (façade sud du hall). */
export const ENTREE = { x: 0, l: 5, h: 5.5, z: 20 };

export const SALLE = { x0: -16, x1: 16, z0: -58, z1: -6, h: 16 };
/** Hauteurs des planchers des balcons. */
export const BALCONS = [5.5, 11];
/** Profondeur des balcons (depuis les murs est et ouest). */
export const PROF_BALCON = 2.5;
/** La vitrine 214 (pied du socle). */
export const V214: V3 = [0, 0, -40];
/** Le socle : hauteur, largeur ; la vitrine de verre au-dessus. */
export const SOCLE = { h: 1.0, l: 1.1 };
export const CUBE214 = { y: 1.0, h: 0.95, l: 0.92 };
/** Centre du cœur de la 214. */
export const COEUR214: V3 = [V214[0], CUBE214.y + CUBE214.h / 2, V214[2]];
/** Où se tient la gardienne, la main sur le verre (face −z). */
export const GARDE_P: V3 = [0.08, 0, -38.95];
/** Où le narrateur s'arrête derrière elle. */
export const NAR_ARRET: V3 = [0.55, 0, -36.6];
/** Gyrophare de l'alarme près de la 214 (sur une colonne de la salle). */
export const GYRO214: V3 = [-4.6, 4.2, -42.5];
/** Tours de vitrines (centres au sol) ; l'aire autour de la 214 reste libre. */
export const TOURS: V3[] = [-10.5, -6.5, 6.5, 10.5].flatMap((x) => [-13, -19, -25, -31, -51].map((z) => [x, 0, z] as V3));
export const TOUR = { l: 1.5, h: 4.4, etages: 4 };
/** Banquettes de velours devant la 214. */
export const BANCS: V3[] = [[-3.6, 0, -34.2], [3.6, 0, -34.2]];
/** Verrière étroite du plafond de la salle. */
export const VERRIERE_SALLE = { x0: -3, x1: 3, z0: -52, z1: -10 };

/** La galerie : couloir à tapis rouge (porte de service au sud). */
export const GAL = { x0: -26, x1: -19, z0: -30, z1: 14, h: 6 };
export const PORTE_SERVICE: V3 = [-22.5, 0, 14];

/** La façade (parvis au sud). */
export const PARVIS = { z: 20, marches: 5 };

/** Le couloir d'hôpital (souvenir) : le long de x, z ∈ [−3 ; 3]. */
export const HOP = { x0: 186, x1: 222, z0: -3, z1: 3, h: 4.2 };
export const BANC_HOP: V3 = [195, 0, -2.3];
/** Théo (silhouette dorée) au bout du couloir, la couveuse dans la chambre vitrée. */
export const THEO_HOP: V3 = [190.5, 0, 0];
export const COUVEUSE: V3 = [216.5, 0, 0];

/** Les vitrines lointaines s'arrêtent avant le sol de la salle : hauteur du premier rang. */
export const RANG0 = 0.75;
export const PAS_RANG = 1.15;
export const PAS_COL = 1.2;
