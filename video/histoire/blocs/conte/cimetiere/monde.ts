/**
 * « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) — géographie du monde. Fichier PUR (aucun DOM) : constantes et positions.
 *
 * Repère : sol du cimetière à y = 0, +y en haut. Le cimetière couvre le haut d'une colline ; dehors, le terrain descend vers le village (+z, loin en bas).
 * - ENCEINTE (mur de pierre bas) : x ∈ [−24 ; 24], z ∈ [−24 ; 20] ; PORTAIL au milieu du mur sud (z = 20), entre deux piliers, arche « CIMETIÈRE DU VAL » ;
 *   le panneau « ICI, LES MORTS / PEUVENT REFUSER » est planté dehors, à droite du portail ;
 * - ALLÉE CENTRALE (gravier) du portail à la chapelle (x ≈ 0), ALLÉE EN TRAVERS en z ≈ 4, petite allée derrière la chapelle ;
 * - CHAPELLE au centre (x ∈ [−3,5 ; 3,5], z ∈ [−14,5 ; −5,5]) : porte et vitrail rond au sud, petite porte et petit vitrail au nord ;
 * - coin du FOSSOYEUR au nord-ouest (cabane, brouette, pelles, tas de terre) ;
 * - TOMBE DE LA MÈRE (fosse M) à l'est ; la TOMBE MINUSCULE au fond, au pied du mur nord couvert de lierre, derrière la chapelle.
 *   Depuis la tombe minuscule, on voit la tombe de la mère en passant à droite de la chapelle (couloir laissé libre).
 * Chaque tombe a sa CLOCHE de bronze sur un arceau de fer, reliée à la pierre par une chaînette.
 */
export type V3 = [number, number, number];
/** Échelle du rendu : le monde est écrit à hauteur d'homme (≈ 1,8 u) et rendu ×K, pour des avatars d'environ 3 u (règle commune). */
export const K = 1.5;
/** Taille des personnages dans les unités du monde (×K au rendu = taille commune des avatars). */
export const ECH = 1 / K;

export const ENC = { x0: -24, x1: 24, z0: -24, z1: 20, h: 2.1, ep: 0.7 };
export const PORTAIL = { x: 0, z: 20, l: 4.8 };
export const CHAP = { x0: -3.5, x1: 3.5, z0: -14.5, z1: -5.5, h: 5.2 };
/** Allées de gravier (rectangles au sol). */
export const ALLEES: Array<[number, number, number, number]> = [
  [-1.5, 1.5, -5.5, ENC.z1], // allée centrale (portail → chapelle)
  [-22.5, 22.5, 2.6, 5.4], // allée en travers
  [-5.5, 5.5, -17.4, -15.4], // derrière la chapelle
  [4.2, 6.0, -15.4, -5.5], // le long de la chapelle (est)
  [-6.0, -4.2, -15.4, -5.5], // le long de la chapelle (ouest)
];

/** Une fosse : centre (x, z), largeur (x), longueur (z), profondeur ; tas de terre du côté −x. */
export type Fosse = { id: string; x: number; z: number; l: number; L: number; D: number };
export const FOSSES: Fosse[] = [
  { id: "p0", x: -6.4, z: 12.0, l: 1.3, L: 2.6, D: 1.9 }, // S1 : la première fosse qui se referme (vue du portail)
  { id: "p1", x: -10.4, z: -2.6, l: 1.3, L: 2.6, D: 1.9 }, // S1 : la deuxième, le fossoyeur à côté
  { id: "m", x: 9.4, z: -2.6, l: 1.3, L: 2.6, D: 1.9 }, // la tombe de la mère
];
export const FOSSE = (id: string) => FOSSES.find((f) => f.id === id)!;
/** Tas de terre (centre) à côté d'une fosse. */
export const tasDe = (f: Fosse): V3 => [f.x - f.l / 2 - 1.05, 0, f.z + 0.2];
/** Stèle de la mère (tête de la fosse, côté −z) ; tréteaux du cercueil (à l'est de la fosse). */
export const STELE_M: V3 = [9.4, 0, -4.55];
export const TRETEAUX: V3 = [11.75, 0, -2.6];
/** Chevalet de la photo (S3). */
export const CHEVALET: V3 = [10.9, 0, -4.4];

/** La tombe minuscule (stèle d'enfant, « 12 MARS »), au pied du mur nord. */
export const PETITE: V3 = [3.2, 0, -21.6];
/** Mur nord (face intérieure). */
export const Z_MUR_N = ENC.z0 + ENC.ep / 2;

/** Tombe de la veuve (une cloche qui sonne depuis des mois), son banc, ses bougies, son petit calendrier. */
export const TOMBE_VEUVE: V3 = [-12.2, 0, 12.0];
export const BANC_VEUVE: V3 = [-9.55, 0, 12.0];
/** Le vieux monsieur qui arrose (S2) et la tombe qu'il arrose. */
export const ARROSEUR: V3 = [-15.4, 0, 9.6];
/** Cabane du fossoyeur. */
export const CABANE: V3 = [-18.5, 0, -18.0];
/** Positions de l'assemblée (S3), autour de la fosse M (côté sud et côtés). */
export const ASSEMBLEE: V3[] = [
  [7.2, 0, 0.6],
  [8.5, 0, 1.5],
  [10.4, 0, 1.6],
  [11.7, 0, 0.9],
  [12.6, 0, -0.6],
  [6.6, 0, -1.1],
  [13.0, 0, -4.4],
];
/** Lanternes posées sur des tombes la nuit (positions des flammes). */
export const LANTERNES: V3[] = [
  [8.3, 0.75, -4.9],
  [-8.2, 0.75, -6.6],
  [12.6, 0.75, 10.6],
  [-14.0, 0.75, -10.4],
];
/** Le village, loin en bas de la colline (+z), et la lune. */
export const LUNE: V3 = [-160, 150, -380];

// ------------------------------------------------------------------ Tombes
export type Forme = "stele" | "croix" | "chapelle" | "obelisque" | "plate";
export type Tombe = { id: string; x: number; z: number; ry: number; forme: Forme; v: number; cloche: boolean; fosse?: string };
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Zones à laisser libres (rectangles x0, x1, z0, z1) : fosses, clairière de la mère, banc de la veuve, couloir de vue tombe minuscule → mère, cabane. */
const LIBRES: Array<[number, number, number, number]> = [
  [5.2, 15.0, -8.6, 2.4], // clairière de l'enterrement
  [-8.6, -4.0, 9.6, 14.6], // fosse p0
  [-12.6, -8.2, -5.4, 0.2], // fosse p1 et le fossoyeur
  [-14.6, -8.2, 10.0, 14.2], // veuve
  [-21.5, -15.5, -21.5, -14.6], // cabane
  [3.0, 8.4, -15.6, -7.6], // couloir de vue (est de la chapelle)
];
function libre(x: number, z: number): boolean {
  for (const [a, b, c, d] of LIBRES) if (x > a - 0.8 && x < b + 0.8 && z > c - 0.9 && z < d + 0.9) return false;
  return true;
}
function genTombes(): Tombe[] {
  const out: Tombe[] = [];
  const formes: Forme[] = ["stele", "croix", "stele", "plate", "croix", "stele", "obelisque", "stele"];
  let i = 0;
  const bloc = (x0: number, x1: number, zs: number[], ry: number, pas = 3.1) => {
    for (const z of zs)
      for (let x = x0; x <= x1 + 1e-6; x += pas) {
        const jx = x + (alea(i * 3 + 1) - 0.5) * 0.5;
        const jz = z + (alea(i * 3 + 2) - 0.5) * 0.4;
        i++;
        if (!libre(jx, jz)) continue;
        const r = alea(i * 7 + 5);
        const forme: Forme = r > 0.93 ? "chapelle" : formes[Math.floor(alea(i * 11 + 3) * formes.length)];
        out.push({ id: `t${i}`, x: jx, z: jz, ry: ry + (alea(i * 5) - 0.5) * 0.08, forme, v: i, cloche: true });
      }
  };
  // sud-ouest et sud-est (entre le portail et l'allée en travers) : les tombes regardent l'allée centrale
  bloc(-20.5, -4.6, [8.2, 11.8, 15.4], 0);
  bloc(4.6, 20.5, [8.2, 11.8, 15.4], 0);
  // nord-ouest et nord-est (au-delà de l'allée en travers)
  bloc(-20.5, -7.4, [0.4, -3.2, -6.8, -10.4, -14.0], 0);
  bloc(8.0, 20.5, [-10.4, -14.0, -17.6, -21.0], 0);
  bloc(15.6, 20.5, [0.4, -3.2, -6.8], 0);
  bloc(-20.5, -7.4, [-17.6], 0, 4.0);
  return out;
}
export const TOMBES: Tombe[] = [
  ...genTombes(),
  // tombes « nommées » de l'histoire
  { id: "p0", x: -6.4, z: 12.0 - 1.3 - 0.55, ry: 0, forme: "stele", v: 901, cloche: true, fosse: "p0" },
  { id: "p1", x: -10.4, z: -2.6 - 1.3 - 0.55, ry: 0, forme: "croix", v: 902, cloche: true, fosse: "p1" },
  { id: "m", x: STELE_M[0], z: STELE_M[2], ry: 0, forme: "stele", v: 903, cloche: true, fosse: "m" },
  { id: "veuve", x: TOMBE_VEUVE[0], z: TOMBE_VEUVE[2] - 1.35, ry: 0, forme: "chapelle", v: 904, cloche: true },
  { id: "petite", x: PETITE[0], z: PETITE[2], ry: 0, forme: "stele", v: 905, cloche: true },
];
/** Arceau de la cloche d'une tombe : à droite de la pierre (+x local), pied au sol. */
export function arceauDe(t: Tombe): V3 {
  const petite = t.id === "petite";
  const dx = petite ? 0.62 : t.forme === "chapelle" ? 1.25 : 0.95;
  return [t.x + dx * Math.cos(t.ry), 0, t.z - dx * Math.sin(t.ry) + 0.15];
}
/** Hauteur du pivot de la cloche au-dessus du sol. */
export const H_CLOCHE = (t: Tombe) => (t.id === "petite" ? 1.05 : 1.55);
export const TOMBE = (id: string) => TOMBES.find((t) => t.id === id)!;

/** Arbres : cyprès (x, z, hauteur) le long des murs ; arbres d'automne (x, z, taille). */
export const CYPRES: V3[] = [
  [-4.2, 0, 18.6],
  [4.2, 0, 18.6],
  [-22.6, 0, 18.4],
  [22.6, 0, 18.4],
  [-22.6, 0, 6.5],
  [22.6, 0, 6.0],
  [-22.6, 0, -8.0],
  [22.6, 0, -6.5],
  [-8.0, 0, -22.6],
  [16.0, 0, -22.6],
  [22.6, 0, -18.5],
];
export const ARBRES: V3[] = [
  [-17.0, 0, 3.9],
  [17.6, 0, 3.9],
  [-6.8, 0, -18.4],
  [12.0, 0, 17.8],
  [-13.5, 0, 17.6],
];
