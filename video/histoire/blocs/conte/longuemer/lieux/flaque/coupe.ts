/** Lieu « flaque » : la table des plans (chaque coupe tombe sur un mot du récit), les instants clés et la variante de décor de chaque plan. PUR. */
import { horloge, t, type Donnees } from "../../temps";

/** [plan, scène (indice), mot] : le chapitre 4 (scène 4), en trois passages : le reflet, le rétroviseur, les trois coups. */
export const COUPE = [
  // ---- la lueur (mots 0 à 55)
  ["FLA-1", 4, 0], ["FLA-2", 4, 8], ["FLA-3", 4, 17], ["FLA-4", 4, 27], ["FLA-5", 4, 31], ["FLA-6", 4, 36], ["FLA-7", 4, 39], ["FLA-8", 4, 42], ["FLA-9", 4, 51],
  // ---- Lou, puis le rétroviseur (mots 88 à 169)
  ["RET-1", 4, 88], ["RET-2", 4, 97], ["RET-3", 4, 100], ["RET-4", 4, 105], ["RET-5", 4, 109], ["RET-6", 4, 114], ["RET-7", 4, 118], ["RET-8", 4, 125], ["RET-9", 4, 128],
  ["RET-10", 4, 138], ["RET-11", 4, 147], ["RET-12", 4, 154], ["RET-13", 4, 164], ["RET-14", 4, 167],
  // ---- « Compte ! » (mots 198 à 247)
  ["CPT-1", 4, 198], ["CPT-2", 4, 207], ["CPT-3", 4, 211], ["CPT-4", 4, 216], ["CPT-5", 4, 219], ["CPT-6", 4, 222], ["CPT-7", 4, 228], ["CPT-8", 4, 231], ["CPT-9", 4, 237], ["CPT-10", 4, 241], ["CPT-11", 4, 245],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
/** Début du plan (la fin du dernier plan de chaque passage est celle du lieu suivant : ne pas s'en servir). */
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];

/**
 * Cinq coins de la même plage à marée basse, une flaque chacun. « s1 », « s2 », « s3 » : les trois soirs ; « lou » : au bout de la grande rue (l'enquête, le rétroviseur) ;
 * « miroir » : le même coin, vu dans le rétroviseur (les toits, le début de la dune) ; « compte » : la flaque des trois coups.
 */
export type Ou = "s1" | "s2" | "s3" | "lou" | "miroir" | "compte";
export const ouDe = (s: Seg): Ou => (s === "RET-7" || s === "RET-9" ? "miroir" : s.startsWith("RET") ? "lou" : s.startsWith("CPT") ? "compte" : s === "FLA-8" ? "s2" : s === "FLA-9" ? "s3" : "s1");

const calcul = (d: Donnees) => {
  const w = (n: number) => t(d, 4, n);
  return {
    maman: w(5), moi: w(8), eau: w(11), pieds: w(16), flaque: w(22), vu: w(24), lumiere: w(26), petite: w(28), jaune: w(30), devant: w(34), reflet: w(38), derriere: w(41), revenue: w(46), heure: w(50), apres: w(54),
    seule: w(89), lou: w(96), amie: w(99), et: w(100), quelquun: w(103), enquete: w(108), idee: w(110), retro: w(113), leve: w(115), poignet: w(117), peu: w(119), haut: w(121), mesPieds: w(124), encore: w(125), encorePeu: w(127), vuT: w(129), toits: w(131), vuD: w(133), debut: w(135), dune: w(137),
    la: w(139), mer: w(141), grogne: w(143), vrai: w(146), vague: w(148), traverse: w(150), plage: w(153), venue: w(157), casser: w(158), miroir: w(160), mon: w(162), juste: w(164), juste2: w(166), avert: w(169),
    troisieme: w(200), louA: w(203), eue: w(206), accroupie: w(207), flaque2: w(210), elle: w(211), comment: w(215), regarde: w(216), compte: w(217), alors: w(219), compteJe: w(221),
    un: w(222), deux: w(224), trois: w(226), rien: w(230), un2: w(231), deux2: w(233), trois2: w(235), arrete: w(238), respirer: w(240), parce: w(241), signal: w(244), je: w(245), connais: w(247),
  };
};
export type Instants = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };
