/**
 * Lieu « rosario » (vidéo Messi) — instants clés calés sur les MOTS et repères des décors. Scènes couvertes : 0 (mots 51-78 : la rue, l'ombre
 * plus courte), 1 (enfance, toute la scène) et 6 (mots 154-216 + queue : conclusion au coucher de soleil). Quatre décors indépendants, éloignés
 * de 1 000 m sur l'axe x (un seul est dessiné à la fois, celui où se trouve la caméra) :
 *  - B (x = 0)    : le quartier de Rosario (rue, maisons basses colorées, terrain vague en terre, petit club grillagé, berge du fleuve) ;
 *  - N (x = 1000) : un terrain de club de jeunes générique (rouge et noir, aucun écusson, aucune inscription) ;
 *  - M (x = 2000) : un cabinet médical stylisé ;
 *  - H (x = 3000) : la cuisine de la maison familiale, le soir.
 * Les personnages sont animés par jeu.ts (pistes datées) et dessinés directement par le Decor ; `habitants` déclare les principaux.
 */
import type { V3 } from "../../../../geo";
import type { Habitant } from "../../../../ville/foule";
import { E_LM_ENFANT, T_LM_ENFANT } from "../../cast";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;

export const B0: V3 = [0, 0, 0];
export const NW: V3 = [1000, 0, 0];
export const MED: V3 = [2000, 0, 0];
export const MAI: V3 = [3000, 0, 0];
export type Decor = "B" | "N" | "M" | "H";
export const decorDe = (x: number): Decor => (x < 500 ? "B" : x < 1500 ? "N" : x < 2500 ? "M" : "H");

// ------------------------------------------------------------------ Quartier B (repère local = monde)
/** terrain vague en terre (potrero) : centre, demi-longueur (x), demi-largeur (z) ; cages de bois en x = ±16 */
export const POT = { c: [50, 0, 29] as V3, X: 18, Z: 15, mur: 46.6 };
/** petit club grillagé (pelouse vert pâle) */
export const CLUB = { c: [-96, 0, 0] as V3, X: 26, Z: 17, marge: 4 };
export const PORTAIL_Z: [number, number] = [2, 6.4];
/** berge : rambarde en x = 149,5 */
export const RAMBARDE_X = 149.5;

// ------------------------------------------------------------------ Terrain de club N (repère local)
export const NWT = { X: 34, Z: 22 };

export function evenements(mot: Mot): Record<string, number> {
  const a = (s: number, k: number) => mot(s, k);
  return {
    r0_garcon: a(0, 51),
    r0_ballon: a(0, 63),
    r0_hormone: a(0, 68),
    r0_nom: a(0, 79),
    r1_debut: a(1, 0),
    r1_24: a(1, 5),
    r1_rosario: a(1, 9),
    r1_freres: a(1, 12),
    r1_petit: a(1, 25),
    r1_selon: a(1, 36),
    r1_rue: a(1, 51),
    r1_jour: a(1, 58),
    r1_gm: a(1, 71),
    r1_joue: a(1, 82),
    r1_emmene: a(1, 89),
    r1_commence: a(1, 93),
    r1_huit: a(1, 98),
    r1_chose: a(1, 115),
    r1_petit2: a(1, 125),
    r1_medecins: a(1, 136),
    r1_cause: a(1, 144),
    r1_parents: a(1, 151),
    r1_soir: a(1, 156),
    r1_injection: a(1, 160),
    r1_cout: a(1, 165),
    r1_dollars: a(1, 172),
    r1_payer: a(1, 175),
    r1_continuer: a(1, 184),
    r1_solution: a(1, 196),
    r1_fin: a(2, 0),
    r6_fond: a(6, 154),
    r6_rues: a(6, 162),
    r6_jouait: a(6, 175),
    r6_ocean: a(6, 181),
    r6_finales: a(6, 193),
    r6_gagnee: a(6, 197),
    r6_garcon: a(6, 202),
    r6_football: a(6, 216),
  };
}

export function habitants(_mot: Mot): Habitant[] {
  // repère pour les outils (les personnages animés sont dessinés par le Decor à partir de jeu.ts)
  return [{ id: "rosario.lm", tenue: T_LM_ENFANT, echelle: E_LM_ENFANT, graine: 3.3, etapes: [{ t: 0, p: [0, 0, 0], mode: "debout" }] }];
}
