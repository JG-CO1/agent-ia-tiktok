/**
 * « Règle n°27 : on ne dit pas « plus tard » » (carton) — PUR : découpage calé sur les mots, instants des gestes, géographie des lieux.
 * LA RÈGLE VISIBLE : chaque « plus tard » = un carton (scotch rouge, étiquette écrite à la main) qui tombe du ciel sur celui à qui on l'a dit ; une ombre ronde grandit au sol
 * une demi-seconde avant. OBJET CENTRAL : le tout premier carton « LACETS / SEPTEMBRE », tout en bas de la tour. FIL ROUGE : les lacets de Mia, toujours défaits. 1 u ≈ 0,6 m.
 * RUE : elle file vers −z ; chaussée |x| < 2,2, trottoirs jusqu'à 5. CHAMBRE : la porte est à z = 3,6, la cabane au fond, la tour à droite, le ciel au-dessus.
 */
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { f, horloge, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["pouf", 0, 0], ["souleve", 0, 6], ["dehaut", 0, 10], ["regle", 1, 0], ["couple", 1, 7], ["duciel", 1, 14], ["autre", 1, 19],
  ["chien", 2, 0], ["promenade", 2, 9], ["voisin", 2, 12],
  ["truc", 3, 0], ["joues", 3, 10], ["regardes", 3, 15], ["lacets", 3, 20], ["rale", 4, 0], ["senva", 4, 4], ["jetait", 4, 12],
  ["porte", 5, 0], ["wesh", 5, 9], ["plafond", 6, 0], ["ranges", 6, 4], ["cabane", 6, 9],
  ["pourquoi", 7, 0], ["ben", 7, 6], ["pasnon", 7, 11], ["petite", 8, 0], ["premier", 8, 5], ["ouvert", 8, 10], ["bulles", 9, 0], ["paire", 9, 3],
  ["genoux", 10, 0], ["boucle", 10, 6], ["commeca", 10, 14], ["onze", 11, 0], ["soirs", 11, 6], ["ville", 12, 0], ["demain", 12, 5], ["question", 12, 8],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export type { Donnees };

/** Tailles : Lou (13 ans), Mia (6 ans), adultes, papi. */
export const EL = 0.86, EM = 0.6, EA = 0.98, EP = 0.93;
// ------------------------------------------------------------------ La rue
export const PANNEAU: V3 = [-1.95, 0, -3.3], CAFE: V3 = [3.35, 0, -8.2], BANC: V3 = [-3.05, 0, -8.5], RY_BANC = 0.5;
export const LOU0: V3 = [-0.9, 0, -0.15], MIA0: V3 = [0.42, 0, 0.95];
// ------------------------------------------------------------------ La montagne du chien : 7 étages de 0,72
export const HM = 0.72, SOMMET: V3 = [0, 7 * HM, -0.35];
// ------------------------------------------------------------------ La maison
export const TROU_S: V3 = [0.36, 4.6, -0.3], TROU_C: V3 = [0.78, 4.6, 0.1], TROU_K: V3 = [0.45, 4.6, -2.6];
/** Porte de la chambre : au bout du couloir (z = −8) ; dans la chambre : z = 3,6. */
export const ZP = -8, ZC = 3.6;
// ------------------------------------------------------------------ La chambre
export const TOUR: V3 = [2.3, 0, -1.15], ARDOISE: V3 = [-2.45, 0, -1.0], RY_ARD = 0.42;
/** Lou à genoux près de la tour, le carton tiré devant elle, Mia sur la marche de la cabane. */
export const LOU_T: V3 = [1.12, 0, -0.62], CARTON_T: V3 = [1.72, 0, 0.32], S_T: V3 = [0.92, 0.7, 0.82], MIA_T: V3 = [-0.35, 0, -0.98];
/** La leçon de lacets : Mia sur un carton, Lou à genoux en face, les deux visages vers nous. */
export const MIA_L: V3 = [-0.55, 0, 0.15], RY_L = 0.85, LOU_L: V3 = [0.8, 0, 0.1], H_MARCHE = 0.42;

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0];
  return {
    c, fin: d.fin,
    pouf: -0.06, oups: 0.16, second: 1.02, leve: c("souleve") + 0.12, voit: c("souleve") + 0.5, dehaut: c("dehaut") + 0.62,
    montre: t(d, 1, 1) - 0.1, refus: t(d, 1, 9) - 0.1, parle: t(d, 1, 11) + 0.12, pluie: [c("duciel") + 0.62, c("duciel") + 0.98, c("duciel") + 1.32],
    ombre: c("autre") + 0.12, glisse: t(d, 1, 23) - 0.05, papi: t(d, 1, 26) + 0.02,
    prom: [t(d, 2, 9) + 0.12, t(d, 2, 10) + 0.12, t(d, 2, 11) + 0.12], oui: t(d, 2, 12), jette: t(d, 2, 15) + 0.12,
    tire: t(d, 3, 6) - 0.25, joue: t(d, 3, 14) + 0.1, regarde: t(d, 3, 19) + 0.1, lacet: t(d, 3, 26) + 0.1,
    enleve: c("rale") + 0.3, hausse: t(d, 4, 13) - 0.1, entre: t(d, 4, 14),
    pousse: t(d, 5, 3) - 0.05, yeux: c("wesh") + 0.35, wesh: t(d, 5, 11),
    monte: c("plafond"), compte: t(d, 6, 4), tourne: t(d, 6, 12),
    dem: t(d, 7, 0), non: t(d, 7, 12), pose: t(d, 8, 2) - 0.1, posee: t(d, 8, 4) + 0.1,
    tire0: t(d, 8, 6) - 0.25, sort: t(d, 8, 7) + 0.18, boum: t(d, 8, 7) + 0.42,
    ouvre: t(d, 8, 11) - 0.05, bulles: t(d, 8, 11) + 0.22, prend: t(d, 9, 1), montreL: t(d, 9, 3) - 0.25, retombe: t(d, 9, 2) + 0.35, ferme: c("genoux") + 1.25,
    genou: t(d, 10, 3), croise: t(d, 10, 7) - 0.1, b1: t(d, 10, 10) - 0.1, b2: t(d, 10, 13) - 0.05, serre: t(d, 10, 15), bravo: t(d, 10, 18) - 0.05,
    efface: t(d, 11, 2) - 0.2, ecrit: t(d, 11, 4) - 0.05,
    soulevePan: t(d, 12, 6) - 0.1, tend: c("question") + 0.15, regardeH: t(d, 12, 16) + 0.25, final: t(d, 12, 18) + 0.28,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

const DANS: Partial<Record<Plan, string>> = { chien: "jardin", promenade: "jardin", voisin: "jardin", truc: "salon", joues: "salon", regardes: "cuisine", lacets: "couloir", rale: "couloir", senva: "couloir", jetait: "couloir", porte: "couloirNuit" };
const CHAMBRE: Plan[] = ["wesh", "plafond", "ranges", "cabane", "pourquoi", "ben", "pasnon", "petite", "premier", "ouvert", "bulles", "paire", "genoux", "boucle", "commeca", "onze", "soirs"];
/** Pendant l'effet, les murs de cartons vibrent : ils quittent le décor fixe. */
export const vibre = (d: Donnees, T: number): boolean => T >= E(d).ouvre && T < E(d).ferme + 0.2;
/** T ≥ 200 : hors du film, poses des deux miniatures (rue, puis chambre). */
export const lieuDe = (d: Donnees, T: number): string => { if (T >= 200) return T < 210 ? "rue" : "chambre"; const p = H.seg(d, T); return DANS[p] ?? (p === "wesh" ? "chambreP" : CHAMBRE.includes(p) ? (vibre(d, T) ? "chambreV" : "chambre") : p === "ville" || p === "demain" || p === "question" ? "rueFin" : "rue"); };
export { PI, alea, borne, f, fen, k01, lisse, mel, t };
export type { V3 };
