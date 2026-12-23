/** Lieu « monde » (chapitre 5) : la table des plans [id, scène, mot], le décor de chacun et les instants clés calés sur les mots. PUR. */
import { horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // L'Académie
  ["ACA-01", 5, 0], ["ACA-02", 5, 5], ["ACA-03", 5, 14], ["ACA-04", 5, 26], ["ACA-05", 5, 34], ["ACA-06", 5, 39],
  // Solvay, Einstein
  ["SOL-01", 5, 42], ["SOL-02", 5, 51], ["SOL-03", 5, 61], ["EIN-01", 5, 70], ["EIN-02", 5, 76],
  // Les journaux, la lettre
  ["JOU-01", 5, 82], ["JOU-02", 5, 89], ["JOU-03", 5, 97],
  // Le deuxième Nobel
  ["NOB-01", 5, 103], ["NOB-02", 5, 114], ["NOB-03", 5, 122], ["NOB-04", 5, 127], ["NOB-05", 5, 137], ["NOB-06", 5, 144],
  // 1914
  ["GUE-01", 5, 154], ["GUE-02", 5, 160], ["BAN-01", 5, 166], ["BAN-02", 5, 175],
  // Les voitures
  ["VOI-01", 5, 182], ["VOI-02", 5, 189], ["VOI-03", 5, 199], ["VOI-04", 5, 206], ["VOI-05", 5, 210], ["VOI-06", 5, 214],
  // Au volant
  ["VOL-01", 5, 220], ["VOL-02", 5, 232], ["VOL-03", 5, 242],
  // Un million
  ["MIL-01", 5, 248], ["MIL-02", 5, 258], ["MIL-03", 5, 263],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
/** Fin du lieu : premier mot du chapitre suivant. */
export const FIN = (d: Donnees): number => t(d, 6, 0);

export type Ou = "academie" | "solvay" | "bureau" | "einstein" | "stockholm" | "galerie" | "labo" | "train" | "coffre" | "hopital" | "cour" | "depart" | "route" | "foyer" | "colline" | "lumieres";
const OU: Record<Seg, Ou> = {
  "ACA-01": "academie", "ACA-02": "academie", "ACA-03": "academie", "ACA-04": "academie", "ACA-05": "academie", "ACA-06": "academie",
  "SOL-01": "solvay", "SOL-02": "solvay", "SOL-03": "solvay", "EIN-01": "solvay", "EIN-02": "solvay",
  "JOU-01": "bureau", "JOU-02": "einstein", "JOU-03": "bureau", "NOB-01": "bureau",
  "NOB-02": "stockholm", "NOB-03": "stockholm", "NOB-04": "stockholm", "NOB-05": "stockholm", "NOB-06": "galerie",
  "GUE-01": "labo", "GUE-02": "labo", "BAN-01": "train", "BAN-02": "coffre", "VOI-01": "labo", "VOI-02": "hopital",
  "VOI-03": "cour", "VOI-04": "cour", "VOI-05": "depart", "VOI-06": "depart", "VOL-01": "cour", "VOL-02": "route", "VOL-03": "route",
  "MIL-01": "foyer", "MIL-02": "colline", "MIL-03": "lumieres",
};
export const ouDe = (s: Seg): Ou => OU[s];

/** Instants clés (s) : tout est calé sur les mots. */
function calcul(d: Donnees) {
  const o = (k: number) => t(d, 5, k);
  return {
    // Académie
    an: o(0), marie: o(1), presente: o(3), academie: o(5), vrille: o(13), disent: o(17), science: o(20), hommes: o(25), rentrer: o(31), pologne: o(33), vote: o(36), perd: o(38), chose: o(41),
    // Solvay
    automne: o(43), bruxelles: o(47), solvay: o(50), grands: o(53), monde: o(56), piece: o(60), vingt4: o(63), seule: o(67), femme: o(68), elle: o(69), albert: o(74), einstein: o(75), scotche: o(79), parElle: o(81),
    // Journaux
    journaux: o(85), acharnent: o(86), ecrit: o(91), lettre: o(93), betises: o(98), lis: o(100), pas: o(102), nouvelle: o(111), tombe: o(113),
    // Nobel
    deuxieme: o(114), nobel: o(116), chimie: o(119), touteSeule: o(126), discours: o(129), partage: o(131), honneur: o(134), pierre: o(136), deux: o(137), nobel2: o(139), deuxS: o(141), differentes: o(143), encore: o(146), personne: o(150), fait: o(153),
    // 1914
    quatorze: o(156), guerre: o(159), met: o(161), pause: o(165), radium: o(167), abri: o(173), coffre: o(177), banque: o(179), bordeaux: o(181),
    // voitures
    idee: o(186), balle: o(190), chirurgien: o(192), voie: o(195), est: o(198), alors: o(199), appareils: o(203), rayons: o(205), x: o(206), voitures: o(209), plus: o(210), vingt: o(212), petites: o(218), curies: o(219),
    // volant
    bureau: o(225), hein: o(226), forme: o(228), femmes: o(231), volant: o(236), combats: o(241), fille: o(244), irene: o(245), aider: o(247),
    // million
    fin: o(250), estime: o(252), sauve: o(258), million: o(260), un: o(263), million2: o(264), bout: FIN(d),
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
