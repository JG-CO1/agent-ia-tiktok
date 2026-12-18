/**
 * « Dans cette piscine, personne ne nage dans le couloir 6 après la fermeture » (piscine, lot 29 A) — géographie du monde. Fichier PUR (aucun DOM).
 *
 * Repère : sol (plage du bassin) à y = 0, +y en haut ; le monde est écrit à hauteur d'homme (≈ 2 u) et rendu ×K (avatars ≈ 3 u au rendu).
 * - LA HALLE DU BASSIN de la « PISCINE DES TILLEULS » (nom inventé) : x ∈ [−22 ; 18], z ∈ [−20 ; 20], plafond à 13.
 *   Le BASSIN de 25 m (8 couloirs de 2,8 u) : x ∈ [−11,2 ; 11,2], z ∈ [−14 ; 14] ; surface de l'eau à y = −0,35, fond à −2,5.
 *   Plots de départ numérotés 1–8 au bout nord (z = −14), sous le TABLEAU D'AFFICHAGE, l'horloge-chronomètre et le fronton.
 *   Gradins à l'ouest, grande verrière à l'est (nuit bleue dehors), plongeoir au coin nord-ouest.
 *   Le COULOIR 6 : centre x = 4,2. Au fond, les LETTRES « I N È S » en carreaux noirs (I côté nord, S côté sud).
 * - LE HALL D'ENTRÉE (z ∈ [21 ; 33], x ∈ [−4 ; 14]) : tourniquet, vitrine (trophée, vieille photo de Papi Jo), banc.
 * - LES VESTIAIRES (z ∈ [21 ; 33], x ∈ [−22 ; −5]) : casiers de couleur, bancs, carrelage ; porte vers la halle (x = −12).
 * - LA RUE (z > 34) : façade, trottoir, réverbères, maisons en face.
 */
export type V3 = [number, number, number];
/** Échelle du rendu (avatars ≈ 3 u au rendu). */
export const K = 1.5;
export const ECH = 1 / K;
/** Inès, 12 ans. */
export const ECH_INES = ECH * 0.84;
/** Papi Jo : grand. */
export const ECH_PAPI = ECH * 1.05;

export const HALLE = { x0: -22, x1: 18, z0: -20, z1: 20, h: 13 };
export const BASSIN = { x0: -11.2, x1: 11.2, z0: -14, z1: 14 };
export const EAU_Y = -0.35;
export const FOND_Y = -2.5;
export const LARG_COULOIR = 2.8;
/** Centre (x) du couloir k (1..8). */
export const xCouloir = (k: number) => BASSIN.x0 + LARG_COULOIR * (k - 0.5);
export const X6 = xCouloir(6);
/** Rangées de lampes du plafond (z), éteintes une à une en S2. */
export const RANGEES = [-14, -6, 2, 10, 17];
/** Le tableau d'affichage (centre), sur le mur nord, face +z. */
export const TABLEAU: V3 = [3.2, 6.4, -19.55];
export const TABLEAU_TAILLE: [number, number] = [9.6, 3.0];
/** L'horloge-chronomètre géante (centre), à gauche du tableau. */
export const HORLOGE: V3 = [-7.6, 6.6, -19.55];
export const HORLOGE_R = 1.7;
/** Le fronton « PISCINE DES TILLEULS » (centre). */
export const FRONTON: V3 = [-1.5, 10.4, -19.55];
/** Le capteur de mouvement du couloir 6 (sur la margelle nord, au-dessus de l'eau). */
export const CAPTEUR: V3 = [X6 + 1.0, 0.55, BASSIN.z0 - 0.75];
/** Le panneau « COULOIR 6 : INTERDIT APRÈS LA FERMETURE » (pieds), sur la plage sud, face au sud (vers +z). */
export const PANNEAU: V3 = [X6 + 0.2, 0, BASSIN.z1 + 2.2];
/** Plots de départ (nord). */
export const Z_PLOTS = BASSIN.z0 - 0.55;
/** Porte des vestiaires (mur sud de la halle) et porte du hall (mur sud). */
export const PORTE_VEST: V3 = [-12, 0, HALLE.z1];
export const PORTE_HALL: V3 = [9.0, 0, HALLE.z1];
export const LARG_PORTE = 2.6;
export const H_PORTE = 4.2;
/** Gradins (ouest). */
export const GRADINS = { x0: -22, x1: -15, z0: -12, z1: 12, marches: 5 };
/** Plongeoir (pied de la tour). */
export const PLONGEOIR: V3 = [-13.6, 0, -12.5];

/** Le hall d'entrée. */
export const HALL = { x0: -4, x1: 14, z0: 21, z1: 33, h: 5.5 };
export const VITRINE: V3 = [-3.2, 0, 25.0];
export const BANC_HALL: V3 = [3.6, 0, 29.4];
export const TOURNIQUET: V3 = [9.0, 0, 27.6];
/** Les vestiaires. */
export const VEST = { x0: -22, x1: -5, z0: 21, z1: 33, h: 4.6 };
/** Le casier où se cache Inès (pieds devant lui, face +z : la porte du casier s'ouvre vers +z). */
export const CASIER: V3 = [-14.2, 0, 21.6];
/** La rue : façade à z = 34, trottoir, chaussée, maisons en face. */
export const RUE = { zFacade: 34, zBord: 39, zFace: 50 };
export const REVERBERES: V3[] = [[-16, 0, 38.2], [-2, 0, 38.2], [12, 0, 38.2], [26, 0, 38.2]];

/** Les lettres « INÈS » au fond du couloir 6 : grille de carreaux (5 colonnes × lignes), du nord (I) au sud (S). */
export const LETTRES: Record<string, string[]> = {
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  È: [".#...", "..#..", "#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
};
export const PRENOM = ["I", "N", "È", "S"];
/** Taille d'un carreau des lettres : en travers (x) et en long (z). */
export const CARREAU = { x: 0.44, z: 0.4 };
/** Lignes de séparation entre deux lettres. */
export const ECART_LETTRES = 1;
/** Première ligne (nord) des lettres (z). */
export const Z_LETTRES = BASSIN.z0 + 4.0;
/** Liste des carreaux noirs : centre (x, z), indice de la lettre (0..3), indice d'ordre de pose (pour le chantier). */
export type Carreau = { x: number; z: number; lettre: number; i: number };
let CARREAUX: Carreau[] | null = null;
export function carreaux(): Carreau[] {
  if (CARREAUX) return CARREAUX;
  const out: Carreau[] = [];
  let ligne = 0;
  PRENOM.forEach((l, li) => {
    const g = LETTRES[l];
    g.forEach((row, r) => {
      [...row].forEach((ch, c) => {
        if (ch !== "#") return;
        out.push({ x: X6 + (c - 2) * CARREAU.x, z: Z_LETTRES + (ligne + r + 0.5) * CARREAU.z, lettre: li, i: out.length });
      });
    });
    ligne += g.length + ECART_LETTRES;
  });
  CARREAUX = out;
  return out;
}
/** Centre (z) de chaque lettre. */
export function zLettre(li: number): number {
  let ligne = 0;
  for (let k = 0; k < li; k++) ligne += LETTRES[PRENOM[k]].length + ECART_LETTRES;
  return Z_LETTRES + (ligne + LETTRES[PRENOM[li]].length / 2) * CARREAU.z;
}
