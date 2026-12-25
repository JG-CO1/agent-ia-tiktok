/**
 * Lieu « maison » : la géographie. PUR. Un rez-de-chaussée au bout de la rue. Le salon-cuisine (x de −8 à 8, z de −6 à 9) : la porte d'entrée au fond, au centre (z = −6), la rue derrière (vers −z), la tour au bout.
 * La table ronde à droite (nappe carrée : quatre coins qui tombent, quatre ouvertures). La chambre des deux frères à gauche (x de −21,6 à −8), sa porte dans l'axe du poing : d'elle on voit Elio debout dans le salon.
 */
import { assise } from "./mesures";
import type { V3 } from "../../../fleurs/poses";

export const HAUT = 7.4;
export const SALON = { x0: -8, x1: 8, z0: -6, z1: 9 } as const;
export const CHAMBRE = { x0: -21.6, x1: -8, z0: -6, z1: 5 } as const;
/** Porte d'entrée : trop basse pour lui. */
export const PORTE = { x0: -1.35, x1: 1.35, h: 4.4 } as const;
/** Fenêtre du salon et fenêtre de la chambre (mur z = −6). */
export const FEN = { x0: 3.2, x1: 6.8, y0: 1.3, y1: 4.3 } as const, FENC = { x0: -17.8, x1: -13.8, y0: 1.15, y1: 4.75 } as const;
/** Passage entre la chambre et le salon (mur x = −8). */
export const PASSAGE = { z0: -3.15, z1: -1.15, h: 3.7 } as const;

/** La table ronde. */
export const TABLE = { c: [3.4, 0, 1.0] as V3, r: 1.55, h: 1.45 } as const;
/** De la table vers la porte (unitaire) : l'ouverture de la nappe d'où Nino voit tout. */
export const U: V3 = (() => { const d = Math.hypot(3.2, 5.0); return [-3.2 / d, 0, -5.0 / d]; })();
export const RY_U = Math.atan2(U[0], U[2]);
/** Nino caché, tourné vers la porte ; ou de l'autre côté de la nappe, dos à la porte. */
export const CACHE: V3 = [TABLE.c[0] + 0.98 * U[0], 0, TABLE.c[2] + 0.98 * U[2]], CACHE_B: V3 = [TABLE.c[0] - 0.98 * U[0], 0, TABLE.c[2] - 0.98 * U[2]];
/** Les deux chaises : Elio à gauche, Nino à droite. */
export const CH_ELIO = { p: [1.35, 0, 1.35] as V3, ry: Math.PI / 2 - 0.12, h: assise.elio }, CH_NINO = { p: [5.05, 0, 0.05] as V3, ry: -Math.PI / 2 + 0.52, h: assise.nino };

/** Le seuil (il s'y plie), là où il s'arrête, là où Elio l'attend, là d'où il frappe et reste debout. */
export const SEUIL: V3 = [0, 0, -5.7], DEDANS: V3 = [0.35, 0, -3.95];
export const ELIO_0: V3 = [-2.3, 0, -0.7], ELIO_1: V3 = [-0.75, 0, -2.05];

/** Chambre : le pied du lit, le point où les poings se touchent, la photo, le coffre dessous. */
export const LIT = { x: -11.15, z: -4.05, l: 2.5, p: 3.7, h: 0.56 } as const;
export const POING: V3 = [-11.15, 2.0, -1.45];
export const PHOTO: V3 = [-8.17, 3.35, -0.1];
export const COFFRE = { p: [-8.72, 0, -0.1] as V3, s: [1.0, 0.72, 1.5] as V3 };

/** La rue : elle monte vers la tour. */
export const PENTE = 0.05, X_FAC = 6.7, TOUR: V3 = [0, 4, -150];
export const yRue = (z: number): number => 0.0 + PENTE * Math.max(0, -8 - z);
export const REVERBERES: V3[] = [[-4.1, 0, -12], [4.1, 0, -16.5], [-4.1, 0, -21], [4.1, 0, -26], [-4.1, 0, -31], [4.1, 0, -37], [-4.1, 0, -43], [4.1, 0, -50]].map(([x, , z]) => [x, yRue(z), z] as V3);
