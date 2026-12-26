/**
 * Géographie de « Le cimetière des cloches », en unités du RENDU (1 u ≈ 0,6 m, adulte ≈ 2,9 u) : le cimetière du Short (`../cimetiere/monde.ts`) × 1,5. PUR (nombres).
 *   Nord = −z (la chapelle, le mur de lierre, la petite tombe) ; sud = +z (l'arche, la pente, le village en bas) ; ouest = −x (la cabane, la dame du banc) ; est = +x (maman).
 *   Sol du cimetière à y = 0. Enceinte x ±36, z −36 → 30. Arche en [0, 0, 30]. Grande allée x ±2,25. Allée en travers z 3,9 → 8,1. Chapelle x ±5,25, z −21,75 → −8,25.
 *   Dehors, au sud : plateau jusqu'à z = 48, puis la colline descend (`ySol`), le chemin serpente (`xChemin`), le village est à y = −34,7, z 128 → 205.
 */
import { TOMBES as T0, type Forme } from "../cimetiere/monde";
import type { V3 } from "../fleurs/poses";

const K = 1.5;
export const ENC = { x0: -36, x1: 36, z0: -36, z1: 30, h: 3.1, ep: 1 };
export const ARCHE: V3 = [0, 0, 30];
export const CHAP = { x0: -5.25, x1: 5.25, z0: -21.75, z1: -8.25, h: 7.8 };
/** Le vitrail rond de la façade (sud) et celui du dos (nord, au-dessus de la petite porte). */
export const VITRAIL: V3 = [0, 5.78, CHAP.z1 + 0.16], VITRAIL_DOS: V3 = [2.4, 5.48, CHAP.z0 - 0.16];
/** Petite porte du dos de la chapelle (Armand en sort au chapitre 5) : milieu du seuil. */
export const PORTE_DOS: V3 = [2.4, 0, CHAP.z0];
/** Allées de gravier [x0, x1, z0, z1]. */
export const ALLEES: Array<[number, number, number, number]> = [[-2.25, 2.25, -8.25, 30], [-33.75, 33.75, 3.9, 8.1], [-8.25, 8.25, -26.1, -23.1], [6.3, 9, -23.1, 3.9], [-9, -6.3, -23.1, 3.9]];

/** Une fosse possible : centre, largeur (x), longueur (z), profondeur. La pierre est à la tête, côté −z ; le tas de terre côté −x. */
export type Fosse = { id: IdFosse; x: number; z: number; l: number; L: number; D: number };
export type IdFosse = "maman" | "a" | "b";
/** `maman` : l'enterrement (à l'est). `a` : au sud-ouest, près de l'arche. `b` : à l'ouest de la chapelle. */
export const FOSSES: Record<IdFosse, Fosse> = {
  maman: { id: "maman", x: 14.1, z: -3.9, l: 2.0, L: 4.0, D: 2.6 },
  a: { id: "a", x: -9.6, z: 18, l: 2.0, L: 4.0, D: 2.6 },
  b: { id: "b", x: -15.6, z: -3.9, l: 2.0, L: 4.0, D: 2.6 },
};
/** Place du tas de terre d'une fosse. */
export const tasDe = (f: Fosse): V3 => [f.x - f.l / 2 - 1.7, 0, f.z + 0.3];
/** Le cercueil sur ses tréteaux (à l'est de la fosse de maman) ; le chevalet de la photo. */
export const TRETEAUX: V3 = [17.9, 0, -3.9], CHEVALET: V3 = [16.9, 0, -7.0];

/** Les tombes de l'histoire (pierre). `PETITE` : la pierre « 12 MARS », au pied du mur de lierre, derrière la chapelle. */
export const PETITE: V3 = [4.8, 0, -32.4], TOMBE_MARI: V3 = [-18.3, 0, 16.2];
/** Le banc de la dame, tourné vers la pierre de son mari (elle regarde vers −z… la pierre est devant elle). */
export const BANC: V3 = [-18.3, 0, 22.2], RY_BANC = Math.PI;
export const CABANE: V3 = [-28.6, 0, -28.4];
/** La maison de maman : juste sous le mur, dehors, à droite du chemin ; façade vers −x (le chemin). De sa fenêtre on voit l'arche. */
export const MAISON_MAMAN: V3 = [17, 0, 41], RY_MAISON = -Math.PI / 2;
/** Panneau « ICI, LES MORTS PEUVENT REFUSER » (dehors) ; panneau « ON N'ARRÊTE PAS UNE CLOCHE AVEC LA MAIN » (dedans, à gauche de la grande allée). */
export const PANNEAU: V3 = [9.6, 0, 33.4], PANNEAU_MAIN: V3 = [-5.2, 0, 24.6];
/** Lanternes posées près des tombes, la nuit (positions des flammes). */
export const LANTERNES: V3[] = [[11.6, 0.42, -7.6], [-12.3, 0.42, -9.9], [18.9, 0.42, 14.6], [-21, 0.42, -13.8], [-3.2, 0.42, 9.2], [3.2, 0.42, 20.5]];

// ------------------------------------------------------------------ Les tombes : exactement CENT, une cloche chacune
export type Tombe = { id: string; x: number; z: number; ry: number; forme: Forme; v: number };
const alea = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Clairières à laisser libres [x0, x1, z0, z1] : l'enterrement, la fosse a, la fosse b, la dame du banc, la cabane, le couloir de vue est, le carré d'herbe de la petite tombe. */
const LIBRES: Array<[number, number, number, number]> = [[7.4, 25.2, -11.5, 3.6], [-15.4, -5.4, 11.4, 23.6], [-22.5, -9.8, -8.6, 3.4], [-24.2, -13.4, 11.4, 27.5], [-35, -21.5, -35, -21.5], [4, 13, -24, -11], [-4, 12, -36, -26.4], /* la chapelle et son parvis */ [-5.8, 5.8, -22.4, -5.4], /* le panneau « avec la main » */ [-7.4, -3, 22.4, 28]];
const libre = (x: number, z: number, m = 1.1) => !LIBRES.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m) && !ALLEES.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m - 1.8 && z < d + m);
/** Les cinq tombes de l'histoire : `maman`, `a`, `b` (à la tête des trois fosses), `mari` (la dame du banc), `petite`. */
const NOMMEES: Tombe[] = [
  { id: "maman", x: 14.1, z: -6.75, ry: 0, forme: "stele", v: 903 }, { id: "a", x: -9.6, z: 15.15, ry: 0, forme: "stele", v: 901 }, { id: "b", x: -15.6, z: -6.75, ry: 0, forme: "croix", v: 902 },
  { id: "mari", x: TOMBE_MARI[0], z: TOMBE_MARI[2], ry: 0, forme: "stele", v: 904 }, { id: "petite", x: PETITE[0], z: PETITE[2], ry: 0, forme: "stele", v: 905 },
];
export const TOMBES: Tombe[] = (() => {
  const R: Tombe[] = [...NOMMEES], loin = (x: number, z: number, m: number) => R.every((t) => Math.abs(t.x - x) > m * 0.9 || Math.abs(t.z - z) > m * 1.05);
  for (const t of T0) if (/^t\d/.test(t.id) && R.length < 100 && libre(t.x * K, t.z * K, 0.6) && loin(t.x * K, t.z * K, 3.4)) R.push({ id: t.id, x: t.x * K, z: t.z * K, ry: t.ry, forme: t.forme, v: t.v });
  for (let i = 0; R.length < 100 && i < 9000; i++) { const x = -33.4 + 66.8 * alea(i * 3 + 7), z = -33.6 + 60.5 * alea(i * 7 + 3); if (libre(x, z) && loin(x, z, i < 3000 ? 3.7 : 3.2)) R.push({ id: `u${i}`, x, z, ry: 0.06 * (alea(i) - 0.5), forme: (["stele", "croix", "stele", "plate", "croix", "obelisque"] as const)[i % 6], v: 300 + i % 97 }); }
  return R;
})();
export const TOMBE = (id: string): Tombe => { const t = TOMBES.find((x) => x.id === id); if (!t) throw new Error(`Tombe inconnue : ${id}`); return t; };
/** Taille d'une tombe (les pierres sont un peu plus basses que les gens : on voit toujours les visages). */
export const E_TOMBE = 1.25;
/** Pied de l'arceau de fer d'une tombe, à droite de la pierre ; pivot de sa cloche (haut) ; centre de la cloche (là d'où part l'onde). */
export const arceauDe = (t: Tombe): V3 => { const d = t.id === "petite" ? 1.0 : t.forme === "chapelle" ? 1.75 : 1.32; return [t.x + d * Math.cos(t.ry), 0, t.z - d * Math.sin(t.ry) + 0.2]; };
export const hCloche = (t: Tombe): number => (t.id === "petite" ? 1.3 : 2.15);
export const centreCloche = (id: string | Tombe): V3 => { const t = typeof id === "string" ? TOMBE(id) : id, a = arceauDe(t); return [a[0], hCloche(t) - (t.id === "petite" ? 0.2 : 0.38), a[2]]; };

export const CYPRES: V3[] = ([[-4.2, 0, 18.6], [4.2, 0, 18.6], [-22.6, 0, 18.4], [22.6, 0, 18.4], [-22.6, 0, 6.5], [22.6, 0, 6], [-22.6, 0, -8], [22.6, 0, -6.5], [-8, 0, -22.6], [16, 0, -22.6], [22.6, 0, -18.5]] as V3[]).map(([x, y, z]) => [x * K, y, z * K]);
export const ARBRES: V3[] = ([[-17, 0, 3.4], [17.6, 0, 3.4], [-6.8, 0, -18.4], [12, 0, 17.8], [-16.4, 0, 17.8]] as V3[]).map(([x, y, z]) => [x * K, y, z * K]);

// ------------------------------------------------------------------ La colline
export const Z_PENTE = 48, Z_RAIDE = 68, Z_BAS = 122, PENTE1 = 0.25, PENTE2 = 0.55;
/** Hauteur du terrain dehors, côté sud (0 sur le plateau et dans le cimetière). */
export const ySol = (_x: number, z: number): number => (z <= Z_PENTE ? 0 : z <= Z_RAIDE ? -(z - Z_PENTE) * PENTE1 : z <= Z_BAS ? -(Z_RAIDE - Z_PENTE) * PENTE1 - (z - Z_RAIDE) * PENTE2 : Y_VILLAGE);
export const Y_VILLAGE = -(Z_RAIDE - Z_PENTE) * PENTE1 - (Z_BAS - Z_RAIDE) * PENTE2;
/** Milieu du chemin qui serpente de l'arche au village. */
export const xChemin = (z: number): number => (z < 40 ? 0 : 9.5 * Math.sin((z - 40) / 13) * Math.min(1, (z - 40) / 14));
