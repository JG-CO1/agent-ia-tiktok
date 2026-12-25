/**
 * Lieu « rue » : la géographie. PUR. La rue monte en pente douce, de la maison de Nino (en bas, z = 10, qui la ferme et regarde vers le haut) jusqu'à la place (z < −56, à plat).
 * On regarde presque toujours vers −z : plus les gens sont loin, plus ils sont haut dans l'image, et la tour est au bout. Chaussée |x| < 3,9 ; trottoirs jusqu'aux façades |x| = 6,3.
 * La cour de l'école est un décor à part (variante « cour »), à plat, école au fond (z = −12), grille à droite (x = 11).
 */
import type { V3 } from "../../../fleurs/poses";

export const PENTE = 0.055, Z_MAISON = 10, Z_HAUT = -56, Y_PLACE = PENTE * (Z_MAISON - Z_HAUT);
export const X_ROUTE = 3.9, X_FAC = 6.3, H_TROT = 0.16;
/** Hauteur de la chaussée à l'abscisse z. */
export const yRue = (z: number): number => PENTE * (Z_MAISON - Math.max(Z_HAUT, z));
/** Hauteur du sol (chaussée, trottoirs, place). */
export const sol = (x: number, z: number): number => yRue(z) + (Math.abs(x) > X_ROUTE && z > Z_HAUT ? H_TROT : 0);
/** Point posé au sol. */
export const au = (x: number, z: number): V3 => [x, sol(x, z), z];
/** Sol plat (cour). */
export const plat = (): number => 0;

/** Perron de la maison de Nino : dessus de la plus haute marche, bord vers la rue. */
export const PERRON = { y: 0.54, z0: 7.9, z1: 10, l: 3.6 } as const;
/** Devant chez la voisine (à droite) : seuil de sa porte, milieu de la voiture garée. */
export const Z_VOISINE = -3.4, Z_BOUL = -11.4;
/** Le haut de la rue : là où Elio attend, debout, à la fin. */
export const ELIO_PLACE: V3 = [0.6, Y_PLACE, -60.5];
/** La tour, au bout de toutes les rues : pied, vue depuis la rue. */
export const TOUR: V3 = [0, Y_PLACE - 4, -190];
/** Cour : la grille (milieu du portail), le rond d'enfants. */
export const GRILLE: V3 = [11, 0, 1.2], ROND: V3 = [-0.6, 0, 0.6], R_ROND = 2.75;
