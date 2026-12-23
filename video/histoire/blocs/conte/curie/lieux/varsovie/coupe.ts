/** Lieu « varsovie » : la table des plans [id, scène, mot], le décor de chaque plan et les instants clés, partagés par la mise en scène, les plans et le son. PUR. */
import { horloge, t, type Donnees } from "../../../atelier/temps";
import { bornes } from "../../temps";

export const COUPE = [
  ["VAR-01", 1, 0], ["VAR-02", 1, 5], ["VAR-03", 1, 9], ["VAR-04", 1, 11], // naissance
  ["VAR-05", 1, 20], ["VAR-06", 1, 27], // famille
  ["VAR-07", 1, 35], ["VAR-08", 1, 43], ["VAR-09", 1, 49], ["VAR-10", 1, 57], ["VAR-11", 1, 66], // deuil
  ["VAR-12", 1, 69], // école
  ["VAR-13", 1, 75], ["VAR-14", 1, 81], ["VAR-15", 1, 83], ["VAR-16", 1, 87], // refus
  ["VAR-17", 1, 90], ["VAR-18", 1, 97], ["VAR-19", 1, 103], ["VAR-20", 1, 107], ["VAR-21", 1, 110], // université volante
  ["VAR-22", 1, 114], ["VAR-23", 1, 125], ["VAR-24", 1, 129], ["VAR-25", 1, 138], ["VAR-26", 1, 143], ["VAR-27", 1, 147], ["VAR-28", 1, 155], // pacte
  ["VAR-29", 1, 159], ["VAR-30", 1, 169], ["VAR-31", 1, 177], ["VAR-32", 1, 187], ["VAR-33", 1, 195], ["VAR-34", 1, 197], // gouvernante
  ["VAR-35", 1, 201], ["VAR-36", 1, 204], ["VAR-37", 1, 208], ["VAR-38", 1, 212], // départ
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const finLieu = (d: Donnees): number => bornes(d, "depart")[1];

export type Decor = "rue" | "berceau" | "bureau" | "table" | "classe" | "universite" | "rue-nuit" | "escalier" | "volante" | "chambre" | "gare" | "salon" | "mansarde";
const n = (a: number, b: number, o: Decor) => Array.from({ length: b - a + 1 }, (_, i) => [`VAR-${String(a + i).padStart(2, "0")}`, o] as const);
export const OU = Object.fromEntries([
  ...n(1, 1, "rue"), ...n(2, 4, "berceau"), ...n(5, 6, "bureau"), ...n(7, 11, "table"), ...n(12, 12, "classe"), ...n(13, 16, "universite"), ...n(17, 17, "rue-nuit"), ...n(18, 18, "escalier"), ...n(19, 21, "volante"),
  ...n(22, 25, "chambre"), ...n(26, 26, "gare"), ...n(27, 27, "mansarde"), ...n(28, 28, "chambre"), ...n(29, 31, "salon"), ...n(32, 37, "mansarde"), ...n(38, 38, "gare"),
]) as Record<Seg, Decor>;

function calcul(d: Donnees) {
  const m = (k: number) => t(d, 1, k);
  return {
    nom: m(9), nomFin: m(10) + 0.75, tetes: [m(13), m(15), m(16), m(17) + 0.12] as number[],
    curieuse: m(32), tout: m(34),
    mere: m(45), tuberculose: m(48), soeur: m(51), typhus: m(56), lacher: m(65), accroche: m(68),
    doigt: m(71), forte: m(74),
    non: m(82), ferme: m(86) - 0.02, reserve: m(87),
    cachette: [m(101) + 0.06, m(101) + 0.3, m(101) + 0.54] as number[], ouvre: m(101) + 0.85,
    volante: m(106), souffle: m(108) + 0.02, rallume: m(110) - 0.02, apprendre: m(111),
    etudier: m(126), etranger: m(128), argent: m(132), marche: m(137), pacte: m(140), soeurs: m(142),
    pars: m(145), payer: m(153), echange: m(158),
    cours: m(172), livres: m(186), minute: m(182), physique: m(189), chimie: m(192), maths: m(194), cinq: m(197), long: m(200),
    an: m(203), tour: m(207), valise: m(211), paris: m(213),
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
