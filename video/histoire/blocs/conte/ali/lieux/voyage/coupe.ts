/** Lieu « voyage » : la table des plans [id, scène, mot] et les instants clés, partagés par la mise en scène, les plans et le son. PUR. */
import { cut, horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // 1960 : la lettre, l'avion
  ["VOY-01", 2, 0], ["VOY-02", 2, 1], ["VOY-03", 2, 10], ["VOY-04", 2, 19],
  // la peur
  ["VOY-05", 2, 28], ["VOY-06", 2, 37], ["VOY-07", 2, 47], ["VOY-08", 2, 53], ["VOY-09", 2, 61], ["VOY-10", 2, 69],
  // le surplus, la cabine, Rome
  ["VOY-11", 2, 75], ["VOY-12", 2, 89], ["VOY-13", 2, 93], ["VOY-14", 2, 100], ["VOY-15", 2, 106], ["VOY-16", 2, 116],
  // le gamin qui parlait trop
  ["VOY-20", 3, 0], ["VOY-21", 3, 6], ["VOY-22", 3, 10], ["VOY-23", 3, 14], ["VOY-24", 3, 21], ["VOY-25", 3, 27], ["VOY-26", 3, 35], ["VOY-27", 3, 45],
  // le lendemain
  ["VOY-30", 3, 149], ["VOY-31", 3, 157], ["VOY-32", 3, 164], ["VOY-33", 3, 171], ["VOY-34", 3, 175], ["VOY-35", 3, 178],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
const memo = new WeakMap<Donnees, Map<string, number>>();
/** Début (coupe) d'un plan. */
export function deb(d: Donnees, s: Seg): number {
  let m = memo.get(d);
  if (!m) memo.set(d, (m = new Map(COUPE.map(([id, a, b]) => [id, cut(d, a, b)]))));
  return m.get(s)!;
}
/** Instants clés : débuts réels des mots. */
export function K(d: Donnees) {
  const a = (k: number) => t(d, 2, k), b = (k: number) => t(d, 3, k);
  return {
    reve: a(17), souci: a(24), gros: a(26), personne: a(33), bleue: a(42), jure: a(46), secoue: a(52), plus: a(57), jamais: a(58), lacher: a(65), arrive: a(71), convaincre: a(74),
    surplus: a(86), armee: a(88), achete: a(90), parachute: a(92), avec: a(98), serre: a(103), mains: a(105), pins: a(109), parle: a(111), monde: a(115), surnommer: a(120), maire: a(122), village: a(124),
    pro: b(2), enchaine: b(5), tient: b(7), devant: b(8), surtout: b(11), parle0: b(13), parle1: b(15), parle2: b(17), parle3: b(19), vante: b(26), repete: b(28), grand: b(32), lui: b(34), flotte: b(40), papillon: b(43), pique: b(46), abeille: b(49),
    lendemain: b(151), annonce: b(153), rejoint: b(156), nation: b(158), mouvement: b(162), musulman: b(163), bientot: b(165), change: b(167), nom: b(170), cassius: b(171), clay: b(172), termine: b(174), maintenant: b(175), appelle: b(177), muhammad: b(178), ali: b(179),
  };
}
