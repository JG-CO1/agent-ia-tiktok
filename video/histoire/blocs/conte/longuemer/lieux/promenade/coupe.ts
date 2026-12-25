/** Lieu « promenade » : la table unique des plans [plan, scène, mot] (indices : `npx tsx scripts/mots.ts longue-mer`), le décor de chacun, et les instants clés. PUR. */
import { horloge, t, type Donnees } from "../../temps";

export const COUPE = [
  // ---- ouverture : l'éclair de la fête, la vague arrêtée
  ["OUV-1", 0, 0], ["OUV-2", 0, 6], ["OUV-3", 0, 10], ["OUV-4", 0, 17], ["OUV-5", 0, 20], ["OUV-6", 0, 23], ["OUV-7", 0, 26], ["OUV-8", 0, 28], ["OUV-9", 0, 35], ["OUV-10", 0, 43], ["OUV-11", 0, 47],
  // ---- chapitre 1
  ["VIL-1", 1, 0], ["VIL-2", 1, 6], ["VIL-3", 1, 8], ["VIL-4", 1, 10], ["VIL-5", 1, 16], ["MAI-1", 1, 19], ["GLA-1", 1, 38], ["GLA-2", 1, 46], ["ECO-1", 1, 57], ["ECO-2", 1, 64], ["ECO-3", 1, 70],
  ["RUE-1", 1, 74], ["RUE-2", 1, 85], ["RUE-3", 1, 93], ["RET-1", 1, 98], ["RET-2", 1, 106], ["RET-3", 1, 114], ["RET-4", 1, 119],
  ["OUB-1", 1, 196], ["TAB-1", 1, 206], ["TAB-2", 1, 215], ["TAB-3", 1, 218], ["TAB-4", 1, 224], ["TAB-5", 1, 227],
  // ---- la fête de la mer (chapitre 5)
  ["FET-1", 5, 0], ["FET-2", 5, 8], ["FET-3", 5, 15], ["FET-4", 5, 21], ["FET-5", 5, 26], ["FET-6", 5, 30],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
/** Début du plan. */
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];

/** Variantes du décor : « …V » = on regarde vers la ville (façades présentes) ; sinon vers la mer (façades ôtées derrière la caméra). */
export type Ou = "fige" | "figeV" | "figeH" | "ville" | "villeM" | "maison" | "ecole" | "rue" | "soir" | "table" | "fete" | "feteV" | "roches";
const OU: Partial<Record<Seg, Ou>> = { "OUV-3": "figeV", "OUV-8": "figeH", "MAI-1": "maison", "GLA-1": "villeM", "RET-4": "villeM", "OUB-1": "soir", "FET-3": "fete", "FET-4": "roches" };
export function ouDe(s: Seg): Ou {
  if (OU[s]) return OU[s]!;
  const p = s.slice(0, 3);
  return p === "OUV" ? "fige" : p === "ECO" ? "ecole" : p === "RUE" ? "rue" : p === "TAB" ? "table" : p === "FET" ? "feteV" : "ville";
}

export type Instants = ReturnType<typeof calcul>;
const calcul = (d: Donnees) => ({
  hurlent: t(d, 0, 14), casse: t(d, 0, 19), vole: t(d, 0, 22), regarde: t(d, 0, 25), derriere: t(d, 0, 26), jamais: t(d, 0, 43), titre: t(d, 0, 47) + 0.8,
  museau: t(d, 1, 15), tend: t(d, 1, 47), glace: t(d, 1, 52), dessus: t(d, 1, 54), epaule: t(d, 1, 56), tableau: t(d, 1, 60), vitre: t(d, 1, 63), maths: t(d, 1, 69), vagues: t(d, 1, 73),
  bonne: t(d, 1, 96), poignet: t(d, 1, 99), retro: t(d, 1, 105), pieds: t(d, 1, 113), pas: t(d, 1, 116), haut: t(d, 1, 118), interdit: t(d, 1, 122), rend: t(d, 1, 204),
  epauleT: t(d, 1, 215), quoi: t(d, 1, 222), personne: t(d, 1, 224), fete: t(d, 5, 4), lampions: t(d, 5, 17), rochers: t(d, 5, 25), serrais: t(d, 5, 31), poche: t(d, 5, 36),
});
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };
