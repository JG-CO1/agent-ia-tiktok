/** Lieu « cabane » : la table des plans [id, scène, mot] et les instants clés, partagés par la mise en scène, les plans et le son. PUR. */
import { f, horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // Ouverture : la veilleuse
  ["OUV-1", 0, 0], ["OUV-1B", 0, 5], ["OUV-2", 0, 11], ["OUV-3", 0, 15], ["OUV-4", 0, 27], ["OUV-5", 0, 31], ["OUV-6", 0, 34], ["OUV-7", 0, 42],
  // Le hangar, vu par Ostwald
  ["CAB-1", 3, 0], ["CAB-2", 3, 6], ["CAB-3", 3, 14], ["CAB-4", 3, 21], ["CAB-5", 3, 24], ["CAB-6", 3, 35], ["CAB-7", 3, 40], ["CAB-8", 3, 43],
  // Les chaudrons
  ["CHA-1", 3, 48], ["CHA-2", 3, 56], ["CHA-3", 3, 61], ["CHA-4", 3, 68], ["CHA-5", 3, 71], ["CHA-6", 3, 74], ["CHA-7", 3, 77], ["CHA-8", 3, 84], ["CHA-9", 3, 89],
  // 1898
  ["POL-1", 3, 97], ["POL-2", 3, 106], ["POL-3", 3, 111], ["POL-4", 3, 115], ["POL-5", 3, 119], ["POL-6", 3, 124], ["POL-7", 3, 132],
  // Elle y retourne
  ["RET-1", 3, 134], ["RET-2", 3, 144], ["RET-3", 3, 148],
  // 1902, la poussière
  ["POU-1", 3, 155], ["POU-2", 3, 162], ["POU-3", 3, 168], ["POU-4", 3, 170], ["POU-5", 3, 177], ["POU-6", 3, 181], ["POU-7", 3, 186],
  // La poche, puis la veilleuse du début
  ["POC-1", 3, 190], ["POC-2", 3, 196], ["VEI-1", 3, 201], ["VEI-2", 3, 216], ["VEI-3", 3, 226],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
/** Plans de la chambre. */
export const enChambre = (s: Seg) => s[0] === "O" || s[0] === "V";
/** Plans de nuit dans le hangar (la lampe à pétrole ou les lueurs). */
export const NUIT: Seg[] = ["CHA-7", "RET-3", "POU-5", "POU-6", "POU-7"];

/** Instants clés (s) : tout est calé sur les mots. */
function calcul(d: Donnees) {
  const o = (k: number) => t(d, 0, k), c = (k: number) => t(d, 3, k);
  return {
    // ouverture
    joli: o(14), truc: o(18), malade: o(26), curie: o(30), deux: o(31), nobel: o(33), pas: o(41), nom: o(44), finNom: f(d, 0, 44),
    // Ostwald
    allemand: c(8), visiter: c(13), blague: c(20), jure: c(22), ecurie: c(34), finEcurie: f(d, 3, 34), patates: c(38), fuit: c(42), partout: c(47),
    // chaudrons
    passe: c(53), journees: c(55), bouillent: c(60), pechblende: c(67), entieres: c(76), cassee: c(81), mains: c(84), tonnes: c(90), tonnes2: c(95),
    // polonium
    truc2: c(100), date: c(107), paye: c(110), neuf: c(114), appelle: c(116), polonium: c(118), pologne: c(121), pays: c(123), deuxieme: c(131), radium: c(133),
    // retour
    pas2: c(140), montrer: c(143), retourne: c(147), fatigue: c(154),
    // poussière
    annoncent: c(160), ont: c(164), pur: c(167), deci: c(169), caillou: c(173), poussiere: c(176), eteint: c(179) - 0.25, brille: c(182), noir: c(185), chauffe: c(187),
    // poche, veilleuse
    poche: c(195), gens: c(200), cote: c(209), lit: c(212), veilleuse: c(215), souviens: c(218), dangereux: c(225), personne: c(226),
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
