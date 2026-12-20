/**
 * « Dans cette forêt, il est interdit de parler à voix haute » (foret, lot 31 A) — géographie du monde. Fichier PUR (aucun DOM).
 *
 * Repère (unités du rendu) : sol à y = 0, +y en haut ; avatars adultes ≈ 2,9 u ; Margot (12 ans) ≈ 2,45 u.
 * - La FORÊT DU MURMURE couvre tout le nord (z < 40) ; le SENTIER de terre la traverse du sud au nord, de la lisière (z = 46) à la
 *   CLAIRIÈRE du grand chêne (centre C, z = −62) ; son axe ondule : x = px(z).
 * - Le RUISSEAU coule du nord au sud à l'ouest du sentier (x = xS(z)) et longe la clairière ; un petit PONT de bois le franchit sur un
 *   sentier secondaire (z = −2).
 * - Les trois arbres de la démonstration (S3), au bord du sentier : le BOULEAU (est, z = 16), le SAPIN (ouest, z = 4), le vieux HÊTRE
 *   (est, z = −12).
 * - Le GRAND CHÊNE au centre de la clairière : tronc de 3,4 u de côté (face avant vers +z), creux (cavité sombre), racines, branches
 *   immenses ; le petit BANC devant lui ; l'endroit où l'on pose l'oreille : devant la face avant, à droite de la croix.
 * - Le HAMEAU au sud de la lisière : la maison de pierre de la grand-mère (volets verts, façade vers l'ouest, la fenêtre de la cuisine
 *   au nord, vers la forêt), son jardin, la chaise à bascule ; deux maisons voisines ; la route du hameau (x = 0, z > 52).
 */
export type V3 = [number, number, number];

/** Échelles des personnages. */
export const ECH = 1;
export const ECH_MARGOT = 0.84;
export const ECH_MAMIE = 0.94;
export const ECH_ENFANT = 0.62;

// ================================================================== Sentier, ruisseau, clairière
/** Axe du sentier (forêt). */
export const px = (z: number) => 2.2 * Math.sin(z * 0.07);
export const SENTIER = { z0: -50, z1: 52, larg: 2.4 };
/** Axe du ruisseau (contourne la clairière par l'ouest). */
export const xS = (z: number) => -10 + 2.2 * Math.sin(z * 0.09) - 8 * Math.exp(-(((z + 62) / 16) ** 2));
/** Le pont (sentier secondaire, de l'axe vers l'ouest). */
export const PONT = { z: -2, x0: -12.9, x1: -7.9, l: 1.8 };
/** Clairière du grand chêne. */
export const C: V3 = [0, 0, -62];
export const R_CLAIR = 15;
/** Demi-largeur du tronc du chêne (face avant à C.z + 1,7). */
export const DEMI_TRONC = 1.7;
export const FACE_CHENE = C[2] + DEMI_TRONC;
/** Où l'on pose l'oreille sur le chêne (pieds), tourné vers −z (face au tronc). */
export const OREILLE_CHENE: V3 = [C[0] + 0.95, 0, C[2] + 2.22];
/** Le banc devant le chêne : centre de l'assise (le dossier côté +z : on s'y assoit face au tronc). */
export const BANC: V3 = [C[0] - 0.55, 0, C[2] + 2.95];
export const H_BANC = 0.62;
/** La croix rouge (centre sur la face avant), largeur. */
export const CROIX: V3 = [C[0] + 0.05, 3.05, FACE_CHENE + 0.09];
export const L_CROIX = 1.55;
/** Le camion des bûcherons (centre, cap vers −x), les bûches, la souche aux tronçonneuses. */
export const CAMION: V3 = [10.5, 0, -51.5];
export const SOUCHE: V3 = [6.2, 0, -55.2];
export const BUCHES: V3 = [-7.4, 0, -51.6];

// ================================================================== Les arbres de la démonstration (S3)
/** Bouleau : pied, et place de l'oreille (Margot tournée vers +x). */
export const BOULEAU: V3 = [5.6, 0, 16];
export const OREILLE_BOULEAU: V3 = [4.92, 0, 16];
export const SAPIN: V3 = [-5.5, 0, 4];
export const OREILLE_SAPIN: V3 = [-4.78, 0, 4];
export const HETRE: V3 = [5.4, 0, -12];
export const OREILLE_HETRE: V3 = [4.12, 0, -12.2];
/** Juliette âgée écoute le hêtre par sa face sud (tournée vers −z). */
export const OREILLE_JULIETTE: V3 = [5.55, 0, -10.75];

// ================================================================== Entrée de la forêt (S1, S2)
/** Le panneau « FORÊT DU MURMURE » (pieds), tourné vers le sud-ouest. */
export const PANNEAU: V3 = [4.6, 0, 37.5];
export const RY_PANNEAU = -0.35;
/** Le randonneur (S1). */
export const RANDO: V3 = [2.0, 0, 26.5];
/** L'arbre de la lisière contre lequel une villageoise pose l'oreille (S2). */
export const ARBRE_LISIERE: V3 = [-6.2, 0, 35.5];
export const OREILLE_LISIERE: V3 = [-5.2, 0, 35.7];

// ================================================================== Le hameau
/** Maison de la grand-mère (pierre) : façade ouest (x0), fenêtre nord (z0). */
export const MAISON = { x0: 4.5, x1: 12.5, z0: 51, z1: 61, h: 4.2, toit: 3.0 };
export const PORTE_M = { z: 56.6, l: 1.5, h: 2.9 };
/** Fenêtre nord (cuisine), centre x, bas et haut. */
export const FENETRE_N = { x: 8.4, y0: 1.25, y1: 2.75, l: 1.7 };
/** La grand-mère à la fenêtre (S5), face au nord (−z). */
export const MAMIE_FENETRE: V3 = [8.4, 0.15, 52.05];
/** Chaise à bascule (sur la terrasse, devant la façade ouest), tournée vers l'ouest. */
export const BASCULE: V3 = [3.0, 0, 59.4];
/** Clôture du jardin (x), portillon (z). */
export const CLOTURE_X = 0.9;
export const PORTILLON_Z = 56.6;
/** Maisons voisines (centre, demi-tailles). */
export const VOISINES: Array<{ c: V3; dx: number; dz: number; h: number; mur: string; volet: string }> = [
  { c: [-15, 0, 66], dx: 3.6, dz: 4.4, h: 3.6, mur: "#C8BCA6", volet: "#3A6A9A" },
  { c: [22, 0, 70], dx: 4.2, dz: 3.4, h: 3.8, mur: "#D2C4A8", volet: "#9A3A2E" },
];
/** Lisière de la forêt (z), selon x. */
export const lisiere = (x: number) => 41 + 2.5 * Math.sin(x * 0.11) + 1.5 * Math.sin(x * 0.27 + 1);

// ================================================================== Sol
const sstep = (a: number, b: number, x: number) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** Distance horizontale au sentier (forêt, route du hameau, sentier du pont, allée du jardin). */
export function dSentier(x: number, z: number): number {
  let d = 1e9;
  if (z >= SENTIER.z0 && z <= SENTIER.z1) d = Math.abs(x - px(z));
  else if (z < SENTIER.z0) d = Math.hypot(x - px(SENTIER.z0), z - SENTIER.z0);
  else d = Math.hypot(x - px(SENTIER.z1), z - SENTIER.z1);
  // route du hameau (vers le sud)
  if (z > 50) d = Math.min(d, Math.abs(x - mixRoute(z)));
  // sentier du pont (vers l'ouest)
  if (x < px(PONT.z) && x > -26) d = Math.min(d, Math.abs(z - PONT.z));
  // allée du jardin (portillon → porte)
  if (x > CLOTURE_X - 0.5 && x < MAISON.x0 && z > 50) d = Math.min(d, Math.abs(z - PORTILLON_Z) * 1.6);
  return d;
}
const mixRoute = (z: number) => px(SENTIER.z1) * Math.max(0, 1 - (z - 52) / 10);
/** Distance au centre de la clairière. */
export const dClairiere = (x: number, z: number) => Math.hypot(x - C[0], z - C[2]);
/** Hauteur du sol : plat sur les sentiers, la clairière et le hameau ; bosses douces ailleurs ; lit du ruisseau. */
export function solY(x: number, z: number): number {
  const loinSentier = sstep(5, 13, dSentier(x, z));
  const loinClair = sstep(R_CLAIR + 1, R_CLAIR + 9, dClairiere(x, z));
  const loinHameau = 1 - sstep(lisiere(x) - 8, lisiere(x), z);
  const bosse = 0.9 * (0.5 + 0.5 * Math.sin(x * 0.13 + 1.3) * Math.sin(z * 0.11 + 0.4)) + 0.5 * (0.5 + 0.5 * Math.sin(x * 0.31 - z * 0.23));
  const lit = -0.7 * Math.exp(-(((x - xS(z)) / 1.5) ** 2));
  return bosse * loinSentier * loinClair * loinHameau + lit;
}
/** Hauteur où posent les pieds d'un personnage (sentiers plats ; le pont). */
export function piedY(x: number, z: number): number {
  if (Math.abs(z - PONT.z) < PONT.l / 2 + 0.2 && x > PONT.x0 && x < PONT.x1) return 0.32 + 0.18 * Math.sin((Math.PI * (x - PONT.x0)) / (PONT.x1 - PONT.x0));
  return Math.max(0, solY(x, z));
}
