/** Lieu « ponton » : la table des plans (chaque coupe tombe sur un mot du récit), les instants clés et la variante de décor de chaque plan. PUR. */
import { horloge, t, type Donnees } from "../../temps";

/** [plan, scène (indice), mot] : le chapitre 2 (scène 2), puis la nuit de la tempête (scène 3, mots 0 à 58). */
export const COUPE = [
  // ---- chapitre 2 : papa
  ["PAP-1", 2, 0], ["PAP-2", 2, 6], ["PAP-3", 2, 12], ["PAP-4", 2, 15], ["PAP-5", 2, 23], ["PAP-6", 2, 32], ["PAP-7", 2, 38], ["PAP-8", 2, 45], ["PAP-9", 2, 53], ["PAP-10", 2, 58],
  ["BIS-1", 2, 63], ["BIS-2", 2, 66], ["BIS-3", 2, 70],
  ["SOI-1", 2, 75], ["SOI-2", 2, 84], ["SOI-3", 2, 92], ["SOI-4", 2, 102], ["SOI-5", 2, 108], ["SOI-6", 2, 118], ["LAM-1", 2, 126], ["LAM-2", 2, 133],
  ["DIM-1", 2, 139], ["DIM-2", 2, 150], ["DIM-3", 2, 153], ["DIM-4", 2, 161], ["DIM-5", 2, 170],
  ["DEM-1", 2, 182], ["DEM-2", 2, 192], ["DEM-3", 2, 196], ["DEM-4", 2, 199], ["DEM-5", 2, 209], ["FIN-1", 2, 217], ["FIN-2", 2, 220],
  // ---- chapitre 3 : la tempête
  ["TEM-1", 3, 0], ["TEM-2", 3, 9], ["TEM-3", 3, 17], ["TEM-4", 3, 23], ["TEM-5", 3, 30], ["TEM-6", 3, 36], ["TEM-7", 3, 40], ["TEM-8", 3, 43], ["TEM-9", 3, 46], ["TEM-10", 3, 52],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
/** Début et fin du plan. */
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => H.bornes(d, s)[1];

/** « mer » : on regarde vers le large (façades ôtées derrière la caméra) ; « terre » : la ville et la maison du petit ; « chambre » : dans sa chambre. */
export type Ou = "mer" | "terre" | "chambre";
const MER: Seg[] = ["PAP-6", "PAP-7", "SOI-2", "DIM-3", "DEM-2", "FIN-2", "TEM-2", "TEM-3", "TEM-5"], CHAMBRE: Seg[] = ["SOI-5", "TEM-6", "TEM-7", "TEM-10"];
export const ouDe = (s: Seg): Ou => (MER.includes(s) ? "mer" : CHAMBRE.includes(s) ? "chambre" : "terre");

const calcul = (d: Donnees) => ({
  papa: t(d, 2, 11), pecheur: t(d, 2, 14), jaune: t(d, 2, 22), moi: t(d, 2, 25), oeil: t(d, 2, 29), gros: t(d, 2, 35), oublie: t(d, 2, 54), echarpe: t(d, 2, 56),
  jeu: t(d, 2, 81), rochers: t(d, 2, 90), allume: t(d, 2, 93), un: t(d, 2, 96), deux: t(d, 2, 98), trois: t(d, 2, 100), rentre: t(d, 2, 107), fenetre: t(d, 2, 112), poche: t(d, 2, 117), coups: t(d, 2, 118), attends: t(d, 2, 125),
  vois: t(d, 2, 129), moussaillon: t(d, 2, 132), loin: t(d, 2, 138), montait: t(d, 2, 142), chantait: t(d, 2, 151), tellement: t(d, 2, 154), faux: t(d, 2, 155), mouettes: t(d, 2, 158), allaient: t(d, 2, 160), jamais: t(d, 2, 165),
  tourne: t(d, 2, 173), existe: t(d, 2, 180), pas: t(d, 2, 181), envie: t(d, 2, 192), derriere: t(d, 2, 195), souri: t(d, 2, 198), retourne: t(d, 2, 204), important: t(d, 2, 213), mer: t(d, 2, 216), cinq: t(d, 2, 218), compris: t(d, 2, 222),
  noir: t(d, 3, 13), comptais: t(d, 3, 26), jauneT: t(d, 3, 35), lampe: t(d, 3, 39), coups1: t(d, 3, 40), rien1: t(d, 3, 42), coups2: t(d, 3, 43), rien2: t(d, 3, 45), nuit: t(d, 3, 51), eteigne: t(d, 3, 55), main: t(d, 3, 58),
});
export type Instants = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };
