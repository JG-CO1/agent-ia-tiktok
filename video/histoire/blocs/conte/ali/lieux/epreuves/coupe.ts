/** Lieu « epreuves » : la table des plans [id, scène, mot] et les instants clés, partagés par la mise en scène, les plans et le son. PUR. */
import { f, horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // 1967 : le centre de recrutement
  ["ARM-01", 4, 0], ["ARM-02", 4, 8], ["ARM-03", 4, 15], ["ARM-04", 4, 19],
  // tout lui tombe dessus
  ["PER-01", 4, 30], ["PER-02", 4, 38], ["PER-03", 4, 47], ["PER-04", 4, 54], ["PER-05", 4, 65],
  // la porte
  ["POR-01", 4, 72], ["POR-02", 4, 78], ["POR-03", 4, 83], ["POR-04", 4, 92], ["POR-05", 4, 97], ["POR-06", 4, 104],
  // Chicago
  ["CHI-01", 4, 110], ["CHI-02", 4, 114], ["CHI-03", 4, 120], ["CHI-04", 4, 124],
  // juin 1971 : la Cour suprême
  ["COU-01", 4, 211], ["COU-02", 4, 218], ["COU-03", 4, 225], ["COU-04", 4, 230], ["COU-05", 4, 233],
  // 1981, 1984
  ["VES-01", 6, 0], ["VES-02", 6, 6], ["VES-03", 6, 13], ["VES-04", 6, 20], ["VES-05", 6, 26], ["VES-06", 6, 34],
  // les voyages, les enfants
  ["ENF-01", 6, 40], ["ENF-02", 6, 44], ["ENF-03", 6, 48],
  // Atlanta, 19 juillet 1996
  ["VAS-01", 6, 52], ["VAS-02", 6, 58], ["VAS-03", 6, 65], ["VAS-04", 6, 75], ["VAS-05", 6, 80], ["VAS-06", 6, 85], ["VAS-07", 6, 90], ["VAS-08", 6, 94], ["VAS-09", 6, 98], ["VAS-10", 6, 104], ["VAS-11", 6, 110],
  // 1998
  ["PAI-01", 6, 119], ["PAI-02", 6, 125],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];

export type Ou = "armee" | "vitrine" | "bureau" | "tribunal" | "porte" | "chicago" | "cour" | "vestiaire" | "table" | "avion" | "hopital" | "stade" | "remise" | "paix";
const OU: Partial<Record<Seg, Ou>> = { "PER-01": "armee", "PER-02": "vitrine", "PER-03": "bureau", "POR-02": "chicago", "VES-01": "vestiaire", "VES-02": "vestiaire", "ENF-01": "avion", "VAS-10": "remise", "VAS-11": "remise" };
const PAR: Record<string, Ou> = { ARM: "armee", PER: "tribunal", POR: "porte", CHI: "chicago", COU: "cour", VES: "table", ENF: "hopital", VAS: "stade", PAI: "paix" };
/** Décor d'un plan. */
export const ouDe = (s: Seg): Ou => OU[s] ?? PAR[s.slice(0, 3)];

/** Instants clés (s) : tout est calé sur les mots. */
function calcul(d: Donnees) {
  const m = (k: number) => t(d, 4, k), n = (k: number) => t(d, 6, k);
  return {
    // 1967
    appel: m(12), non: m(18), explique: [m(20), f(d, 4, 28)] as [number, number],
    tombe: [m(32) - 0.05, m(33) + 0.12, m(35) - 0.02, m(35) + 0.32], arrete: m(37), titre: m(40), monde: m(46), tampon: m(51) - 0.02, marteau: m(59), cinq: m(61), prison: m(64), fait: m(67), libre: m(71),
    // la porte : les lampes du ring s'éteignent, trois ans passent, la porte se ferme
    eteint: [m(74), m(75) + 0.05, m(76) + 0.02, m(77)], pages: [m(80), m(81), m(82)], ans: [m(83), m(85) + 0.2, m(89) + 0.35], bouge: m(103) + 0.1, ferme: m(107), claque: m(109) + 0.06,
    // Chicago
    frappe: [m(110) + 0.12, m(112), m(113) + 0.05], change: m(126) + 0.12,
    // la Cour suprême
    leve: m(221), annule: m(230) - 0.02, fini: m(234), boxer: m(237), partout: m(238),
    // 1981
    raccroche: n(3) + 0.18, victoires: n(9), defaites: n(11), annonce: [n(18), f(d, 6, 20)] as [number, number], baisse: n(23), pose: n(32), cacher: n(37), non2: n(39),
    // les enfants
    aide: n(43), rit: n(50),
    // Atlanta
    date: n(55), seule: n(69), feu: n(74), lui: n(79), ali: n(80), entier: n(89), leve2: n(91), torche: n(93), vasque: n(96), flamme: n(97) + 0.08, or: n(101), vide: n(105), medaille: n(111), une: n(118),
    // 1998
    nations: n(122), messager: n(126),
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
