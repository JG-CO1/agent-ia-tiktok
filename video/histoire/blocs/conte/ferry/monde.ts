/**
 * « Dans ce ferry de nuit, personne n'a le droit de toucher le chien noir » (ferry, lot 30 A) — géographie du monde. Fichier PUR (aucun DOM).
 *
 * Repère (unités du rendu, pas d'échelle) : le PONT PASSAGERS du ferry à y = 0, +y en haut ; avatars adultes ≈ 2,9 u (≈ 1,75 m : 1 m ≈ 1,7 u).
 * Le ferry « LE PASSEUR DES ÎLES » (nom inventé) a son axe long sur z : la PROUE vers +z, la POUPE (pont arrière) vers −z.
 * - Coque : x ∈ [−11 ; 11], z ∈ [−42 ; 40] puis la proue effilée jusqu'à z = 60 ; ligne de flottaison y = −6,5 ; quille à −10.
 *   Bas de coque bleu marine, bande rouge, haut de coque blanc ; nom sur les flancs et sur le tableau arrière.
 * - Pont arrière (le lieu du récit) : z ∈ [−42 ; −22], rambarde blanche (y 0 → 1,9) ; la place du chien au centre, face au sillage.
 * - Salon passagers vitré : x ∈ [−8,5 ; 8,5], z ∈ [−22 ; 22], hauteur 5,4 ; porte étanche sur sa face arrière (x = −4).
 * - Pont supérieur (toit du salon) à y = 5,6 : deux cheminées, canots de sauvetage orange ; la PASSERELLE vitrée (z ∈ [10 ; 20]) et,
 *   sur son toit, le GRAND PROJECTEUR orientable.
 * - Le QUAI (S1 et le montage de S7) : bord à x = −13,5, dessus à y = −2,5 ; passerelle d'embarquement à z = −18 ; lampadaires orange,
 *   gare maritime, panneau « FERRY DE NUIT — NE PAS TOUCHER LE CHIEN ».
 * - L'ÎLE au phare, loin devant (+z) ; une petite plage au pied du phare (S7 : « On l'a retrouvé sur l'île »).
 * - La LUNE est derrière la poupe (−z) : le chien, assis face au sillage, se découpe en contre-jour sur le chemin de lune.
 */
export type V3 = [number, number, number];

/** Échelles des personnages (squelette ≈ 2,9 u à 1). */
export const ECH = 1;
export const ECH_LINA = 0.84;
export const ECH_PETITE = 0.6;
export const ECH_CAPITAINE = 1.04;

export const EAU = -6.5;
export const COQUE = { x0: -11, x1: 11, z0: -42, z1: 40, proue: 60, quille: -10 };
/** Pont arrière. */
export const POUPE = { x0: -11, x1: 11, z0: -42, z1: -22 };
export const H_RAMBARDE = 1.9;
/** Rambarde (axe des montants) : un peu en retrait du bord. */
export const Z_RAMB = -41.6;
export const X_RAMB = 10.6;
/** Salon passagers. */
export const SALON = { x0: -8.5, x1: 8.5, z0: -22, z1: 22, h: 5.4 };
/** Porte étanche (face arrière du salon) : centre x, largeur. */
export const PORTE = { x: -4, z: -22, l: 2.0, h: 3.6 };
/** Pont supérieur. */
export const HAUT = { y: 5.6, x0: -9, x1: 9, z0: -24, z1: 22 };
/** Passerelle (poste de commande). */
export const PASSERELLE = { x0: -7, x1: 7, z0: 10, z1: 20, y0: 5.6, y1: 10.4 };
/** Le grand projecteur (centre de la lampe). */
export const PROJ: V3 = [0, 12.0, 14.6];
/** Cheminées (centre x, z). */
export const CHEMINEES: Array<[number, number]> = [[-5.6, -9], [5.6, -9]];
/** Place du chien (pont arrière, face au sillage). */
export const PLACE_CHIEN: V3 = [0, 0, -39.4];
/** Lanternes jaunes du pont arrière (sur la face arrière du salon). */
export const LANTERNES: V3[] = [[-7.2, 3.7, -22.35], [-0.6, 3.7, -22.35], [6.2, 3.7, -22.35]];
/** Bancs du pont arrière (centre), contre le salon. */
export const BANCS: V3[] = [[-6.8, 0, -23.3], [4.6, 0, -23.3]];
export const H_BANC = 0.9;

/** Le quai (S1 et montage S7). */
export const QUAI = { bord: -13.5, y: -2.5, x0: -110, z0: -140, z1: 110 };
/** Passerelle d'embarquement : du quai (pied) jusqu'au portillon de la rambarde (haut). */
export const PASS_BAS: V3 = [-22.5, QUAI.y, -18];
export const PASS_HAUT: V3 = [-11.2, 0, -18];
export const PASS_LARG = 2.4;
/** Lampadaires du quai. */
export const LAMPADAIRES: V3[] = [[-18, QUAI.y, -62], [-18, QUAI.y, -38], [-18, QUAI.y, -6], [-18, QUAI.y, 18], [-18, QUAI.y, 44]];
export const H_LAMPADAIRE = 7.4;
/** Panneau de la règle (pieds), face −x (vers le quai). */
export const PANNEAU: V3 = [-31.5, QUAI.y, -12.0];
/** Gare maritime. */
export const GARE = { x0: -72, x1: -46, z0: -48, z1: -14, h: 9 };
/** Bittes d'amarrage. */
export const BITTES: number[] = [-50, -30, 6, 30];

/** L'île au phare (loin devant). */
export const ILE: V3 = [110, EAU, 650];
export const PHARE: V3 = [92, EAU + 4, 610];
export const H_PHARE = 30;
/** La petite plage au pied du phare (S7) : le chien couché sur le sable. */
export const PLAGE: V3 = [38, EAU + 0.8, 498];

/** La lune : direction (depuis le ferry) et distance du disque. */
export const LUNE_DIR: V3 = [-0.28, 0.3, -1];
export const LUNE_DIST = 620;

/** Vitesse de croisière (u/s) : défilement de la mer. */
export const VITESSE = 9;
