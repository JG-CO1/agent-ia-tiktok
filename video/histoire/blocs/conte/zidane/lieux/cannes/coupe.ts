/** Lieu « cannes » (chapitre 2 : 89,1 → 160 s) : la table des plans [id, scène, mot], le décor de chacun et les instants clés, tous calés sur les mots. PUR. */
import { f, horloge, t, type Donnees } from "../../../atelier/temps";

const S = 2;
export const COUPE = [
  // l'arrivée : la mer, puis l'étiquette
  ["ARR-1", S, 0], ["ARR-2", S, 11],
  // la famille d'accueil et les frites
  ["FRI-1", S, 18], ["FRI-2", S, 25], ["FRI-3", S, 34], ["FRI-4", S, 40], ["FRI-5", S, 47], ["FRI-6", S, 50], ["FRI-7", S, 60], ["FRI-8", S, 67],
  // suspendu, suspendu, encore suspendu
  ["SUS-1", S, 70], ["SUS-2", S, 77], ["SUS-3", S, 87], ["SUS-3B", S, 92], ["SUS-4", S, 94], ["SUS-5", S, 95], ["SUS-6", S, 96],
  // Guy Lacombe et le banc sans fin
  ["LAC-1", S, 99], ["LAC-2", S, 104], ["LAC-3", S, 115], ["LAC-4", S, 131], ["LAC-5", S, 138], ["LAC-6", S, 150], ["LAC-7", S, 157],
  // le seau, l'éponge, le miroir
  ["SEA-1", S, 166], ["SEA-2", S, 172], ["SEA-3", S, 179], ["SEA-4", S, 185], ["SEA-5", S, 191], ["SEA-6", S, 198],
  // 1989
  ["DEB-1", S, 202], ["DEB-2", S, 205], ["DEB-3", S, 211], ["DEB-4", S, 220],
  // le premier but
  ["NAN-1", S, 222], ["NAN-2", S, 231], ["NAN-3", S, 234],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => (s === "NAN-3" ? t(d, 3, 0) - d.dec - 0.06 : H.bornes(d, s)[1]);

export type Ou = "bord" | "chambre" | "cuisine" | "salon" | "terrain" | "vestiaire" | "miroir" | "tunnel" | "stade";
export const ouDe = (d: Donnees, T: number): Ou => {
  const s = H.seg(d, T);
  if (s === "ARR-1") return "bord";
  if (s === "SEA-5") return "miroir";
  if (s === "ARR-2" || s === "DEB-1" || s.startsWith("SEA")) return "vestiaire";
  if (s === "FRI-1") return "chambre";
  if (s === "FRI-6" || s === "FRI-7" || s === "FRI-8") return "salon";
  if (s.startsWith("FRI")) return "cuisine";
  if (s.startsWith("SUS") || s.startsWith("LAC")) return "terrain";
  return s === "DEB-2" ? "tunnel" : "stade";
};
/** Le vestiaire est boueux avant qu'il frotte. */
export const boueux = (s: Seg) => s === "SEA-1" || s === "SEA-2" || s === "SEA-5";

function calcul(d: Donnees) {
  const m = (k: number) => t(d, S, k), D = (s: Seg) => deb(d, s);
  return {
    loin: m(7), zizou: m(14), yazid: m(17),
    coupe: D("FRI-1") + 0.62, plat: m(30) - 0.02, frites: m(36), mercredi: m(38), range: D("FRI-4") + 0.02, pain: m(47), jure: m(48), decroche: D("FRI-7") + 0.08, contact: m(66), seul: m(67),
    souci: m(76), trop: m(79), coups: m(86), choc: m(84) - 0.05, rend: m(91), sifflet: m(92) - 0.02, susp: [m(94), m(95), m(97)] as const,
    lacombe: m(102), assoit: D("LAC-2") + 0.06, stretch: m(119) - 0.12, carriere: m(121), doue: m(128), venge: m(134), passer: m(140), touche: m(145), autres: m(149), defouler: m(156),
    seau: m(158) + 0.02, vestiaire: m(160), quoi: m(164),
    lendemain: m(168), sseau: m(173), eponge: m(175), frotte: m(178), recommence: m(184), annees: m(188), futur: m(192), meilleur: m(193), monde: m(196), frere: m(197), lave: m(199), fvest: f(d, S, 201),
    paye: m(204), an89: m(206), dixsept: m(209), joue: m(213), premier: m(215), division: m(219), nantes1: m(221),
    but: m(225), deux: m(227), plus: m(229), nantes2: m(232), aussi: m(233), pauvres: m(235),
    tir: D("NAN-2") + 0.3, filet: D("NAN-2") + 0.72,
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
