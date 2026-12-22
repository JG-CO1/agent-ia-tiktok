/** Lieu « rings » : la table des plans [id, scène, mot] et les instants clés, partagés par la mise en scène, les plans et le son. PUR. */
import { horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // Rome 1960
  ["ROM-01", 2, 126], ["ROM-02", 2, 133], ["ROM-03", 2, 137], ["ROM-04", 2, 141], ["ROM-05", 2, 147], ["ROM-06", 2, 154], ["ROM-07", 2, 160], ["ROM-08", 2, 166], ["ROM-09", 2, 174],
  // Miami 1964
  ["MIA-01", 3, 50], ["MIA-02", 3, 54], ["MIA-03", 3, 59], ["MIA-04", 3, 64], ["MIA-05", 3, 71], ["MIA-06", 3, 80], ["MIA-07", 3, 86], ["MIA-08", 3, 89], ["MIA-09", 3, 94], ["MIA-10", 3, 100],
  ["MIA-11", 3, 104], ["MIA-12", 3, 110], ["MIA-13", 3, 116], ["MIA-14", 3, 121], ["MIA-15", 3, 126], ["MIA-16", 3, 131], ["MIA-17", 3, 138], ["MIA-18", 3, 144],
  // Atlanta 1970
  ["ATL-01", 4, 130], ["ATL-02", 4, 135], ["ATL-03", 4, 141], ["ATL-04", 4, 146],
  // New York 1971
  ["NYC-01", 4, 149], ["NYC-02", 4, 157], ["NYC-03", 4, 164], ["NYC-04", 4, 171], ["NYC-05", 4, 175], ["NYC-06", 4, 182], ["NYC-07", 4, 188], ["NYC-08", 4, 192], ["NYC-09", 4, 196], ["NYC-10", 4, 200], ["NYC-11", 4, 206],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];

/** Instants clés (s) : tout est calé sur les mots. */
function calcul(d: Donnees) {
  const m2 = (k: number) => t(d, 2, k), m3 = (k: number) => t(d, 3, k), m4 = (k: number) => t(d, 4, k);
  return {
    // Rome
    gagne: [m2(142) - 0.05, m2(144) - 0.02, m2(146) - 0.02], poings: m2(157), mal: m2(164), trois: m2(168), seul: m2(172), boxeur: m2(173), medaille: m2(177), or: m2(178),
    // Miami
    assumer: m3(56), monstre: m3(70) + 0.1, imbattable: m3(79), cloche1: m3(93), danse: m3(97), pique: m3(101), repart: m3(103), rounds: [m3(104), m3(106), m3(108)], cloche7: m3(118), assis: m3(122), releve: m3(128), fini: m3(131) - 0.04, champion: m3(139), dix: m3(145),
    // Atlanta
    rouvre: m4(140), remonte: m4(142), gagneA: m4(148),
    // New York
    frazier: m4(163), quinze: [m4(171) + 0.12, m4(174) + 0.2] as [number, number], crochet: m4(179), gauche: m4(181), tapis: m4(186), seReleve: m4(188), direct: m4(191), victoire: m4(197), aFrazier: m4(199), voila: m4(203), digne: m4(206),
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);

// ------------------------------------------------------------------ Ralenti de New York : le temps des boxeurs coule moins vite autour du crochet
export const LENT = 0.5;
/** Temps « vécu » par les boxeurs et la foule : égal à T avant le ralenti, continu ensuite. */
export function tau(d: Donnees, T: number): number {
  const k = K(d), a = k.crochet + 0.02, b = k.seReleve - 0.05;
  return T < a ? T : a + LENT * (Math.min(T, b) - a) + Math.max(0, T - b);
}
