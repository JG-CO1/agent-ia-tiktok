/** Lieu « retour » : la table unique des plans [plan, scène, mot] (indices : `npx tsx scripts/mots.ts longue-cimetiere`), le décor de chacun, et les instants clés. PUR. */
import { bornes as passage, horloge, t, type Donnees } from "../../temps";

export const COUPE = [
  // ---- la dame du banc se libère
  ["VUE", 6, 40], ["MAN", 6, 47], ["TOU", 6, 52], ["POS", 6, 63], ["OSE", 6, 70], ["QUI", 6, 75], ["ARR", 6, 81], ["RIR", 6, 87], ["COU", 6, 95], ["POR", 6, 100],
  // ---- la petite pierre ; les dimanches ; les chaussures
  ["NOM", 6, 101], ["GRA", 6, 112], ["DIM", 6, 123], ["RAC", 6, 130], ["PAI", 6, 137], ["DEM", 6, 144],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
/** Début du plan. */
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
/** Fin du plan (le dernier s'arrête avec le passage). */
export const finDe = (d: Donnees, s: Seg): number => (s === "DEM" ? passage(d, "presentes")[1] : H.bornes(d, s)[1]);
/** Avancement 0..1 dans le plan. */
export const av = (d: Donnees, T: number, s: Seg): number => Math.min(1, Math.max(0, (T - deb(d, s)) / (finDe(d, s) - deb(d, s))));

/** Variantes du décor. `aube` : la tombe de maman bordée ; `banc` : la dame et la pierre de son mari ; `rue` : la porte du village ; les autres : le cimetière au fil des saisons. */
export type Ou = "aube" | "banc" | "rue" | "printemps" | "ete" | "automne" | "hiver" | "maison";
/** Le plan des dimanches traverse trois saisons sans changer de cadre ni couper le geste. */
export const saisonDim = (d: Donnees, T: number): "ete" | "automne" | "hiver" => { const u = av(d, T, "DIM"); return u < 1 / 3 ? "ete" : u < 2 / 3 ? "automne" : "hiver"; };
export const ouA = (d: Donnees, T: number): Ou => { const s = H.seg(d, T); return s === "VUE" || s === "MAN" ? "aube" : s === "POR" ? "rue" : s === "DIM" ? saisonDim(d, T) : s === "NOM" || s === "GRA" || s === "RAC" ? "printemps" : s === "PAI" || s === "DEM" ? "maison" : "banc"; };

export type Instants = ReturnType<typeof calcul>;
const calcul = (d: Donnees) => ({
  main: t(d, 6, 51), tournee: t(d, 6, 56), mari: t(d, 6, 62), pose: t(d, 6, 66), question: t(d, 6, 69), jamais: t(d, 6, 72), ose: t(d, 6, 73), qui: t(d, 6, 75), presenter: t(d, 6, 79),
  arretee: t(d, 6, 84), an: t(d, 6, 86), an2: t(d, 6, 88), cherchait: t(d, 6, 90), dire: t(d, 6, 94), juste: t(d, 6, 98), qui2: t(d, 6, 100), frere: t(d, 6, 103), nom: t(d, 6, 106), choisi: t(d, 6, 111),
  grave: t(d, 6, 114), dessus: t(d, 6, 119), date: t(d, 6, 122), voir: t(d, 6, 126), dimanches: t(d, 6, 129), raconte: t(d, 6, 132), semaine: t(d, 6, 134), terre: t(d, 6, 140), chaussures: t(d, 6, 143), demande: t(d, 6, 148), dis: t(d, 6, 149), vent: t(d, 6, 155),
});
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };
