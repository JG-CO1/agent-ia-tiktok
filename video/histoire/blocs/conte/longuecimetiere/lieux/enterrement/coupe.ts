/** Lieu « enterrement » : la table unique des plans [plan, scène, mot] (indices : `npx tsx scripts/mots.ts longue-cimetiere`), le décor de chacun, et les instants clés. PUR. */
import { bornes as passage, f, horloge, t, type Donnees } from "../../temps";

export const COUPE = [
  // ---- chapitre 3 : elle refuse. CRE = le cadre où l'on creuse, REF = le cadre de la première image de la vidéo : trois fois les mêmes
  ["MAL", 3, 0], ["MON", 3, 6], ["VIL", 3, 15], ["DES", 3, 23], ["CRE-1", 3, 29], ["FLE", 3, 35], ["CLO", 3, 41], ["COU", 3, 45], ["REF-1", 3, 49], ["PLU", 3, 54], ["HAB", 3, 58],
  ["CRE-2", 3, 65], ["REF-2", 3, 74], ["CRE-3", 3, 78], ["REF-3", 3, 82], ["RIT", 3, 86], ["DIT", 3, 88], ["CHE", 3, 97],
  // ---- le soir
  ["SOI-1", 3, 176], ["SOI-2", 3, 183], ["SOI-3", 3, 194], ["SOI-4", 3, 203],
  // ---- chapitre 6 : l'aube
  ["AUB-1", 6, 0], ["AUB-2", 6, 7], ["AUB-3", 6, 12], ["AUB-4", 6, 19], ["AUB-5", 6, 26], ["AUB-6", 6, 32],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
/** Début du plan. */
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
/** Fin du plan (les passages ne se touchent pas : le dernier plan de chacun s'arrête avec lui). */
export const finDe = (d: Donnees, s: Seg): number => (s === "CHE" ? passage(d, "trois")[1] : s === "SOI-4" ? passage(d, "soir")[1] : s === "AUB-6" ? passage(d, "aube")[1] : H.bornes(d, s)[1]);
/** Avancement 0..1 dans le plan. */
export const av = (d: Donnees, T: number, s: Seg): number => Math.min(1, Math.max(0, (T - deb(d, s)) / (finDe(d, s) - deb(d, s))));

/** Variantes du décor. `jour` : tréteaux vides ; `refus` : le décor même de l'ouverture (cercueil sur ses tréteaux) ; `soir` : cercueil posé bas, sur deux chevrons ; `aube` : cercueil en terre. */
export type Ou = "malade" | "jour" | "refus" | "soir" | "aube";
export const ouA = (d: Donnees, T: number): Ou => { const s = H.seg(d, T); return s === "MAL" ? "malade" : s.startsWith("AUB") ? "aube" : s.startsWith("SOI") ? "soir" : H.index(d, T) < COUPE.findIndex((x) => x[0] === "HAB") ? "jour" : "refus"; };

export type Instants = ReturnType<typeof calcul>;
const calcul = (d: Donnees) => ({
  beau: t(d, 3, 22), descendu: t(d, 3, 26), la: t(d, 3, 40), sonne: t(d, 3, 44), coup: t(d, 3, 46), remonte: t(d, 3, 51), dun: t(d, 3, 52), recrache: t(d, 3, 55), crie: t(d, 3, 60), habitude: t(d, 3, 64),
  repris: t(d, 3, 68), pelle: t(d, 3, 70), creuse: t(d, 3, 73), fois: t(d, 3, 87), dire: t(d, 3, 94), cherche: t(d, 3, 97),
  soir: t(d, 3, 177), redescendu: t(d, 3, 182), moi: t(d, 3, 184), assis: t(d, 3, 188), elle: t(d, 3, 193), maman: t(d, 3, 200), comprends: t(d, 3, 202), finPas: f(d, 3, 203),
  matin: t(d, 6, 1), soleil: t(d, 6, 8), peine: t(d, 6, 11), terre: t(d, 6, 14), refermee: t(d, 6, 16), seule: t(d, 6, 20), doucement: t(d, 6, 22), couverture: t(d, 6, 25), refuse: t(d, 6, 29), nous: t(d, 6, 38), presenter: t(d, 6, 39),
  /** instants où la terre jaillit, de plus en plus vite : le deuxième et le troisième refus */ e1: t(d, 3, 55) - 0.04, e2: t(d, 3, 76) + 0.02, e3: deb(d, "REF-3") + 0.36,
});
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };
