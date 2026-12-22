/**
 * « Dans ce phare, la lumière s'éteint dix secondes chaque nuit » (phare, lot 34 A) — géographie du monde. Fichier PUR (aucun DOM).
 *
 * Repère : +y en haut, mer à y = 0 ; adultes ≈ 2,8 u ; Malo et Yanis (13 ans) ≈ 2,5 u.
 * - Le PHARE rayé (centre 0, 0) sur son rocher (plateau à y = 5) ; balcon circulaire et salle de la LANTERNE à y = 33 ; optique à y = 36,9.
 * - Au nord (−z), la BAIE, puis en face les collines ; sur l'une d'elles, YANIS et sa lampe (z ≈ −230).
 * - Au sud-est, le petit PORT : bassin (x 20 à 61, z −8 à 24), quai (z > 24, y = 1,6), môle à l'est (x 61 à 67), village derrière.
 * - Deux décors séparés, loin de tout : l'ESCALIER en colimaçon (x = 400) et la MAISON de la gardienne (x = −400).
 */
export type V3 = [number, number, number];
export const PI = Math.PI;

export const ECH_ENFANT = 0.86;
export const ECH_ROSE = 0.95;

// ------------------------------------------------------------------ Le phare
export const ROC_Y = 5;
export const R_ROC = 13;
export const GAL = 33;
export const R_GAL = 9;
export const R_LANT = 4.2;
export const H_LANT = 6.2;
export const R_BAS = 6;
export const R_HAUT = 4.7;
/** Centre de l'optique (départ du faisceau). */
export const OPT: V3 = [0, 36.9, 0];
/** La porte du phare (face sud) et le panneau. */
export const PORTE: V3 = [0, ROC_Y, R_BAS];
export const PANNEAU: V3 = [3.6, ROC_Y, 8.4];
/** Le grand interrupteur, dans la lanterne (côté ouest). */
export const INTER: V3 = [-2.9, GAL, -0.9];
/** Places sur le balcon (côté nord) : Malo au garde-corps, Rose devant la lanterne. */
export const MALO_B: V3 = [1.3, GAL, -7.6];
export const ROSE_B: V3 = [-1.0, GAL, -5.0];

// ------------------------------------------------------------------ Le port
export const QUAI_Y = 1.6;
export const QUAI_Z = 24;
export const MOLE = { x0: 61, x1: 67, z0: -14, y: 2.2 };
/** L'horloge de marine en laiton, sur son mât, au bord du quai. */
export const HORLOGE: V3 = [44.4, QUAI_Y, 27.4];
/** Le rocher de Malo et la place de Yanis (S4). */
export const ROCHER_M: V3 = [17.5, 3.0, 5];
export const YANIS_4: V3 = [63, MOLE.y, 1];
/** Bout du môle : Malo seul, face à la baie (S5). */
export const MALO_MOLE: V3 = [64, MOLE.y, -12];

// ------------------------------------------------------------------ L'autre rive
export const COL_Y = 13;
export const COLLINE: V3 = [8, COL_Y, -231];
/** Centre de la lumière de Yanis (vue de loin). */
export const LUM_Y: V3 = [8, COL_Y + 2.0, -230];

// ------------------------------------------------------------------ Décors intérieurs
export const ESC: V3 = [400, 0, 0];
export const R_ESC = 4.4;
/** L'escalier : hauteur gagnée par radian, rayon de marche. */
export const ESC_PAS = 1.0;
export const ESC_R = 2.7;
export const MAIS: V3 = [-400, 0, 0];
/** La commode (contre le mur gauche, tiroirs vers la droite). */
export const COMMODE: V3 = [MAIS[0] - 4.1, 0, -0.6];
export const TIROIR_Y = 1.32;
export const CALENDRIER: V3 = [MAIS[0] - 1.0, 2.75, -3.8];

/** Point de l'escalier à l'angle `a` (0 = face à la caméra, croissant vers la droite puis le fond) : il monte. */
export const surEscalier = (a: number): V3 => [ESC[0] + Math.sin(a) * ESC_R, ESC[1] + a * ESC_PAS, ESC[2] + Math.cos(a) * ESC_R];
/** Hauteur du sol de l'escalier de pierre (du plateau, z = 13, au quai, z = 24). */
export const solRampe = (z: number): number => (z <= 13 ? ROC_Y : z >= 24 ? QUAI_Y : ROC_Y + ((QUAI_Y - ROC_Y) * (z - 13)) / 11);
