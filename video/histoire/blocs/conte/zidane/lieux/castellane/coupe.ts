/** Lieu « castellane » (ouverture 17,1 → 23,7 s et chapitre 1) : la table des plans [id, scène, mot], le décor de chacun et les instants clés calés sur les mots. PUR. */
import { horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // l'ouverture : la Lune, l'immeuble, le ballon
  ["OUV-01", 0, 54], ["OUV-02", 0, 61],
  // le bébé
  ["BEB-01", 1, 0], ["BEB-02", 1, 5], ["BEB-03", 1, 11], ["BEB-04", 1, 19],
  // la rue
  ["RUE-01", 1, 27], ["RUE-02", 1, 34], ["RUE-03", 1, 41], ["RUE-04", 1, 49],
  // le geste
  ["GES-01", 1, 58], ["GES-02", 1, 66], ["GES-03", 1, 71], ["GES-04", 1, 76], ["GES-05", 1, 85], ["GES-06", 1, 96], ["GES-07", 1, 99], ["GES-08", 1, 105],
  // la coupe des copains
  ["COU-01", 1, 114], ["COU-02", 1, 127], ["COU-03", 1, 132], ["COU-04", 1, 137],
  // le stage
  ["STA-01", 1, 143], ["STA-02", 1, 151], ["STA-03", 1, 159], ["STA-04", 1, 167], ["STA-05", 1, 171],
  // les six dribbles
  ["DRI-01", 1, 181], ["DRI-02", 1, 187], ["DRI-03", 1, 192], ["DRI-04", 1, 199], ["DRI-05", 1, 203],
  // le sac, le train
  ["SAC-01", 1, 209], ["SAC-02", 1, 216],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => (s === "SAC-02" ? t(d, 2, 0) - d.dec - 0.06 : s === "OUV-02" ? deb(d, "BEB-01") : H.bornes(d, s)[1]);

/** Le même geste raté, huit fois : une lumière par prise. */
export const PRISES = ["matin", "midi", "pluie", "soir", "nuit", "aube", "gris", "dore"] as const;
export const prise = (d: Donnees, T: number): { i: number; u: number; t0: number } => {
  const a = deb(d, "GES-04"), b = fin(d, "GES-04"), n = PRISES.length, x = Math.min(n - 1e-4, Math.max(0, ((T - a) / (b - a)) * n)), i = Math.floor(x);
  return { i, u: x - i, t0: a + ((b - a) * i) / n };
};
export type Ou = "nuit" | "cite" | "chambre" | "hall" | "mur" | "stage" | "piece" | "quai";
export const ouDe = (d: Donnees, T: number): Ou => {
  const s = H.seg(d, T);
  if (s.startsWith("OUV")) return "nuit";
  if (s === "GES-04") return PRISES[prise(d, T).i] === "nuit" ? "nuit" : "cite";
  if (s === "GES-08") return "mur";
  if (s === "BEB-01") return "cite";
  if (s === "RUE-02") return "hall";
  if (s.startsWith("BEB")) return "chambre";
  if (s.startsWith("STA") || s.startsWith("DRI")) return "stage";
  return s === "SAC-01" ? "piece" : s === "SAC-02" ? "quai" : "cite";
};

function calcul(d: Donnees) {
  const m = (k: number) => t(d, 1, k) - 0.02, o = (k: number) => t(d, 0, k), D = (s: Seg) => deb(d, s);
  return {
    // ouverture : le ballon passe devant la Lune et tombe
    apex: D("OUV-01") + 0.12, chute: D("OUV-02") - 0.06, semelle: o(61) + 1.62, leve: D("OUV-02") + 2.75,
    // bébé
    gigote: m(7), zinedine: m(8), parents: D("BEB-03"), cinq: m(19), lui: m(22), dernier: m(26),
    // rue
    panne: D("RUE-02"), arrete: m(45), sourit: m(46), lance: m(50) - 0.05, retombe: m(57) - 0.05,
    // geste
    ligne: m(63) + 0.05, demiTour: m(65), geste: m(70) - 0.1, craie: D("GES-03"), roulette: D("GES-05") + 0.3, pose: m(95) + 0.12, clin: m(97) + 0.1, folie: D("GES-07"), ombre: D("GES-08"),
    // coupe
    alu: D("COU-01"), anse: m(122), brille: m(124), tableau: D("COU-02"), leveC: m(133), retiens: m(138), compter: m(142) - 0.1,
    // stage
    quatorze: m(149), stage: m(155), regarde: m(166) - 0.1, sappelle: m(168) - 0.05, jean: m(169), costaud: m(180) - 0.05, rapide: m(184), dribbler: m(191) - 0.05,
    // les six : le quatrième passe entre « Trois » et « Cinq »
    six: [m(193) - 0.02, m(194), m(195), (m(195) + m(196)) / 2 + 0.03, m(196) + 0.06, m(197)] as const,
    fin6: D("DRI-04"), crayon: D("DRI-04") + 0.3, phrase: m(204), ballon: m(208),
    // départ
    coupeSac: m(213), zip: m(215) + 0.1, train: D("SAC-02") + 0.35, cannes: m(217),
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
