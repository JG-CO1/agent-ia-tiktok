/** Lieu « colline » : la table unique des plans [plan, scène, mot] (indices : `npx tsx scripts/mots.ts longue-cimetiere`), le décor de chacun, et les instants clés. PUR. */
import { bornes as passage, horloge, t, type Donnees } from "../../temps";

export const COUPE = [
  // ---- ouverture : l'éclair de l'enterrement de maman, le troisième refus
  ["OUV-1", 0, 0], ["OUV-2", 0, 6], ["OUV-3", 0, 9], ["OUV-4", 0, 13], ["OUV-5", 0, 16], ["OUV-6", 0, 21], ["OUV-7", 0, 27], ["OUV-8", 0, 35], ["OUV-9", 0, 43],
  // ---- chapitre 1 : la colline, la règle du jeu
  ["COL-1", 1, 0], ["COL-2", 1, 14], ["COL-3", 1, 19], ["COL-4", 1, 26], ["COL-5", 1, 36], ["COL-6", 1, 40], ["ATT-1", 1, 45], ["ATT-2", 1, 54], ["ATT-3", 1, 60], ["ATT-4", 1, 64], ["CHE-1", 1, 74],
  // ---- les trois refus : orange, rouge, bleu
  ["BOU-1", 1, 78], ["BOU-2", 1, 82], ["BOU-3", 1, 88], ["BOU-4", 1, 91], ["BOU-5", 1, 102], ["BOU-6", 1, 106], ["COC-1", 1, 110], ["COC-2", 1, 117], ["COC-3", 1, 123], ["COC-4", 1, 129],
  ["LUC-1", 1, 137], ["LUC-2", 1, 147], ["LUC-3", 1, 155], ["LUC-4", 1, 164],
  // ---- la dame du banc, la règle
  ["BAN-1", 1, 165], ["BAN-2", 1, 172], ["BAN-3", 1, 182], ["BAN-4", 1, 189], ["BAN-5", 1, 196], ["BAN-6", 1, 200], ["BAN-7", 1, 206], ["MAI-1", 1, 209], ["MAI-2", 1, 216], ["MAI-3", 1, 225],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
/** Début du plan. */
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
/** Fin du plan. */
export const finDe = (d: Donnees, s: Seg): number => (s === "MAI-3" ? passage(d, "main")[1] : H.bornes(d, s)[1]);

/** Variantes du décor. */
export type Ou = "orage" | "or" | "refus" | "fournil" | "cuisine" | "automne" | "hiver" | "printemps" | "ete";
export type Instants = ReturnType<typeof calcul>;
const calcul = (d: Donnees) => ({
  fleurs: t(d, 0, 6), fois: t(d, 0, 12), touche: t(d, 0, 15), enleve: t(d, 0, 24), casquette: t(d, 0, 26), dit: t(d, 0, 30), refuse: t(d, 0, 34), titre: t(d, 0, 45) + 0.9,
  tait: t(d, 1, 30), sonne: t(d, 1, 39), terre: t(d, 1, 41), attendre: t(d, 1, 47), cest: t(d, 1, 54), vieux: t(d, 1, 58),
  trois: t(d, 1, 86), brioche: t(d, 1, 101), sabot: t(d, 1, 105), rien: t(d, 1, 109), cocotte: t(d, 1, 116), pretee: t(d, 1, 119), pose: t(d, 1, 128), arretee: t(d, 1, 133),
  pardon: t(d, 1, 154), semaines: t(d, 1, 160), monter: t(d, 1, 162), colline: t(d, 1, 164), dame: t(d, 1, 169), ca: t(d, 1, 172), an: t(d, 1, 176), tous: t(d, 1, 177), jours: t(d, 1, 179), asseoir: t(d, 1, 182), cloche: t(d, 1, 194), sonne2: t(d, 1, 195), essaye: t(d, 1, 199),
  regle: t(d, 1, 212), on: t(d, 1, 216), cloche2: t(d, 1, 220), avecMain: t(d, 1, 223), jamais: t(d, 1, 224), ecoute: t(d, 1, 228),
});
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };
/** La saison du banc : hiver, printemps, été, puis automne de nouveau. */
export const saisonBan = (d: Donnees, T: number): "automne" | "hiver" | "printemps" | "ete" => { const k = K(d), a = deb(d, "BAN-2"); return T < a ? "automne" : T < k.an - 0.12 ? "hiver" : T < k.jours - 0.5 ? "printemps" : T < deb(d, "BAN-3") ? "ete" : T < deb(d, "BAN-5") ? "automne" : T < deb(d, "BAN-6") ? "printemps" : T < deb(d, "BAN-7") ? "ete" : "automne"; };
export const ouA = (d: Donnees, T: number): Ou => {
  const s = H.seg(d, T), p = s.slice(0, 3);
  return p === "OUV" ? "orage" : p === "BAN" ? saisonBan(d, T) : s === "BOU-4" || s === "BOU-5" ? "fournil" : s === "COC-2" ? "cuisine" : p === "BOU" || p === "COC" || p === "LUC" || p === "CHE" ? "refus" : "or";
};
