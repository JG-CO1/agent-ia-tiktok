/** Lieu « lumiere » (chapitre 6, 429,6 → 516,2 s) : la table des plans [id, scène, mot] et les instants clés, partagés par le jeu, les plans et le son. PUR. */
import { horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // un gramme de radium
  ["GRA-1", 6, 0], ["GRA-2", 6, 8], ["GRA-3", 6, 17],
  // l'Amérique ; le tube de main en main
  ["AME-1", 6, 28], ["AME-2", 6, 34], ["AME-3", 6, 43],
  // les mains, la poche
  ["MAI-1", 6, 53], ["MAI-2", 6, 62], ["MAI-3", 6, 68], ["MAI-4", 6, 77],
  // 4 juillet 1934
  ["DEP-1", 6, 88], ["DEP-2", 6, 96], ["DEP-3", 6, 105],
  // Stockholm, 1935
  ["FIL-1", 6, 109], ["FIL-2", 6, 121], ["FIL-3", 6, 131],
  // le Panthéon
  ["PAN-1", 6, 135], ["PAN-2", 6, 139], ["PAN-3", 6, 145], ["PAN-4", 6, 158], ["PAN-5", 6, 164],
  // les cahiers
  ["CAH-1", 6, 172], ["CAH-2", 6, 177], ["CAH-3", 6, 184],
  // la petite fille
  ["PET-1", 6, 190], ["PET-2", 6, 201], ["PET-3", 6, 211],
  // la question
  ["QUE-1", 6, 217], ["QUE-2", 6, 220], ["QUE-3", 6, 229], ["QUE-4", 6, 236],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => H.bornes(d, s)[1];
export type Decor = "vitrine" | "mer" | "pont" | "labo" | "stockholm" | "parvis" | "nef" | "crypte" | "archives" | "porte";
export const decorDe = (s: Seg): Decor => {
  if (s === "AME-1") return "mer";
  if (s === "AME-2") return "pont";
  const g = s.slice(0, 3);
  if (g === "GRA" || g === "AME") return "vitrine";
  if (g === "MAI" || g === "DEP") return "labo";
  if (g === "FIL") return "stockholm";
  if (g === "PAN") return s === "PAN-1" ? "parvis" : s === "PAN-2" || s === "PAN-3" ? "nef" : "crypte";
  return g === "CAH" ? "archives" : "porte";
};

/** Instants clés (s) : tout est calé sur les mots. */
function calcul(d: Donnees) {
  const m = (k: number) => t(d, 6, k), D = (s: Seg) => deb(d, s);
  return {
    // vitrine : l'étiquette se remplit (1, puis les zéros, puis $)
    prix: [m(12) + 0.1, m(14) - 0.02, m(14) + 0.12, m(15) + 0.0, m(15) + 0.1, m(16) - 0.04, m(16) + 0.16] as const, poches: m(27) - 0.18,
    sourire: m(39) - 0.05, passe0: D("AME-3") + 0.12, passe1: D("MAI-1") - 0.18,
    // les mains
    calme: m(58) - 0.1, ferme: m(64) - 0.1, glisse: m(77) + 0.25, ajoute: m(81) - 0.15,
    // Stockholm : elle cherche la place vide
    cherche: m(131) + 0.75, nomFille: m(131),
    // crypte
    clac: m(163) + 0.12, lisere: m(164) + 0.25,
    // cahiers
    couvercle: m(174) - 0.35, crache: m(180), arret: m(182) - 0.1, page: m(184) + 0.15, encore: m(189),
    // la petite fille
    seTourne: m(193) + 0.1, etiquette: D("PET-2") + 0.2, pousse: m(210) - 0.05, ouvre: D("PET-3"),
    // la fin : la petite lumière s'éteint, l'aube se lève
    eteint: m(236) + 0.7, aube0: m(236) + 1.1, aube1: d.fin - 3.4, fin: d.fin,
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
