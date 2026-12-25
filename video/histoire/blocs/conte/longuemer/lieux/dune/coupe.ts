/** Lieu « dune » : la table des plans (chaque coupe tombe sur un mot du récit), les instants clés et la variante de décor de chaque plan. PUR. */
import { horloge, t, type Donnees } from "../../temps";

/** [plan, scène (indice), mot] : il se retourne, la cabane, la course, le récit de papa (scène 5, mots 37 à 321) ; l'aube (scène 6, 156 à 177) ; les trois tasses (scène 6, 208 à la fin). */
export const COUPE = [
  // ---- il se retourne
  ["FLA-1", 5, 37], ["LOU-1", 5, 43], ["TOUR", 5, 49], ["GLA-1", 5, 62], ["ARR-1", 5, 69], ["ARR-2", 5, 76], ["ARR-3", 5, 82],
  ["VIE-1", 5, 86], ["VIE-2", 5, 94], ["DUN-1", 5, 102], ["DUN-2", 5, 104],
  // ---- la cabane, morceau par morceau
  ["PLA-1", 5, 110], ["PLA-2", 5, 117], ["OEI-1", 5, 122], ["FEN-1", 5, 128], ["HOM-1", 5, 133],
  // ---- trois coups, dans l'autre sens
  ["LEV-1", 5, 139], ["LEV-2", 5, 145], ["LEV-3", 5, 149], ["ATT-1", 5, 155], ["HAU-1", 5, 157], ["SOR-1", 5, 162], ["SOR-2", 5, 167], ["PAP-1", 5, 173],
  // ---- la course, le bond
  ["COU-1", 5, 174], ["COU-2", 5, 176], ["COU-3", 5, 181], ["BON-1", 5, 183], ["BON-2", 5, 187], ["BON-3", 5, 192],
  // ---- ce que papa raconte
  ["REC-1", 5, 197], ["REC-2", 5, 202], ["REC-3", 5, 212], ["REC-4", 5, 216], ["REC-5", 5, 226], ["REC-6", 5, 238], ["REC-7", 5, 242],
  ["EAU-1", 5, 250], ["EAU-2", 5, 259], ["EAU-3", 5, 266], ["EAU-4", 5, 269], ["EAU-5", 5, 274], ["EAU-6", 5, 279],
  ["HIV-1", 5, 286], ["HIV-2", 5, 295], ["CRE-1", 5, 299], ["CRE-2", 5, 301], ["LAM-1", 5, 309], ["LAM-2", 5, 316], ["HORS-1", 6, 0],
  // ---- le lendemain matin
  ["AUB-1", 6, 156], ["AUB-2", 6, 160], ["AUB-3", 6, 166], ["AUB-4", 6, 171], ["HORS-2", 6, 178],
  // ---- trois tasses
  ["TAS-1", 6, 208], ["TAS-2", 6, 215], ["MER-1", 6, 222], ["MER-2", 6, 228], ["TOI-1", 6, 234], ["TOI-2", 6, 240], ["FIN-1", 6, 249],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => H.bornes(d, s)[1];

/**
 * « fete » : la promenade de la fête, la rue et la dune, exactement le décor du chapitre 6 (`rochers/decor.ts`) ; « vieux » : les mêmes, sans la fête (les sept ans, l'aube, le dernier soir) ;
 * « cabane » : l'intérieur ; « souvenir » : le ponton d'avant ; « versant » : l'autre côté de la dune, la nuit de la tempête ; « porte » : une façade, sa porte, sa fenêtre, et l'eau au pied.
 */
export type Ou = "fete" | "vieux" | "cabane" | "souvenir" | "versant" | "porte" | "fenetre";
export function ouDe(s: Seg): Ou {
  switch (s) {
    case "OEI-1": case "BON-2": return "souvenir";
    case "REC-1": case "REC-7": return "cabane";
    case "REC-2": case "REC-3": case "REC-4": case "REC-5": case "REC-6": return "versant";
    case "EAU-5": return "porte";
    case "HIV-1": return "fenetre";
    case "EAU-1": case "EAU-2": case "EAU-3": case "EAU-4": case "EAU-6": case "HIV-2": case "CRE-1": case "CRE-2": case "LAM-1":
    case "AUB-1": case "AUB-2": case "AUB-3": case "AUB-4": case "TAS-1": case "TAS-2": case "MER-1": case "MER-2": case "TOI-1": case "TOI-2": case "FIN-1": return "vieux";
    default: return "fete";
  }
}
const calcul = (d: Donnees) => ({
  flaque: t(d, 5, 39), main: t(d, 5, 47), vasy: t(d, 5, 48), moi: t(d, 5, 49), tourne: t(d, 5, 53), dos: t(d, 5, 54), mer: t(d, 5, 57), gens: t(d, 5, 59), hurle: t(d, 5, 61), lache: t(d, 5, 68), coup: t(d, 5, 72), bruit: t(d, 5, 75),
  derriere: t(d, 5, 76), vie: t(d, 5, 93), vu: t(d, 5, 95), planche: t(d, 5, 115), jaune: t(d, 5, 116), oeil: t(d, 5, 119), gros: t(d, 5, 125), autre: t(d, 5, 127), fenetre: t(d, 5, 130), lampe: t(d, 5, 132), homme: t(d, 5, 135), tient: t(d, 5, 138),
  leve: t(d, 5, 140), peine: t(d, 5, 148), un: t(d, 5, 149), deux: t(d, 5, 151), trois: t(d, 5, 153), attends: t(d, 5, 156), bouge: t(d, 5, 161), sorti: t(d, 5, 166), barbe: t(d, 5, 170), papa: t(d, 5, 173),
  couru: t(d, 5, 174), sable: t(d, 5, 178), fond: t(d, 5, 180), haut: t(d, 5, 182), attrape: t(d, 5, 186), ans: t(d, 5, 191),
  tempete: t(d, 5, 201), casse: t(d, 5, 205), dune: t(d, 5, 211), vivant: t(d, 5, 215), chemin: t(d, 5, 224), marcher: t(d, 5, 226), tourner: t(d, 5, 232), mer2: t(d, 5, 237), hesite: t(d, 5, 241), important: t(d, 5, 247), nous: t(d, 5, 249),
  tourne2: t(d, 5, 256), droit: t(d, 5, 263), redescendre: t(d, 5, 265), essaye: t(d, 5, 268), pas: t(d, 5, 271), eau: t(d, 5, 272), montait: t(d, 5, 273), maisons: t(d, 5, 276), versNous: t(d, 5, 278), reste: t(d, 5, 282), pres: t(d, 5, 285),
  sept: t(d, 5, 287), maman: t(d, 5, 291), soirs: t(d, 5, 294), tasses: t(d, 5, 298), criait: t(d, 5, 300), vagues: t(d, 5, 306), entendait: t(d, 5, 308), allumait: t(d, 5, 313), attendant: t(d, 5, 317), retourne: t(d, 5, 321),
  matin: t(d, 6, 159), decouvert: t(d, 6, 162), personne: t(d, 6, 166), soleil: t(d, 6, 174), leve6: t(d, 6, 176), derriere6: t(d, 6, 177),
  sort: t(d, 6, 212), troisT: t(d, 6, 214), seule: t(d, 6, 219), refroidit: t(d, 6, 221), oublies: t(d, 6, 227), ailleurs: t(d, 6, 233), toi: t(d, 6, 238), allume6: t(d, 6, 243), lampe6: t(d, 6, 245), etToi: t(d, 6, 249), retournerais: t(d, 6, 255),
});
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees): ReturnType<typeof calcul> => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };
/** La mer s'arrête (« d'un coup »), et ne repart pas avant le chapitre 6. */
export const gel = (d: Donnees): number => K(d).coup - 0.3;
