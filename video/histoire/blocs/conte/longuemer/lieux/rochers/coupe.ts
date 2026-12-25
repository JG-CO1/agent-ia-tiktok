/** Lieu « rochers » : la table des plans (chaque coupe tombe sur un mot du récit), les instants clés et la variante de décor de chaque plan. PUR. */
import { horloge, t, type Donnees } from "../../temps";

/** [plan, scène (indice), mot] : le matin d'après et les sept ans (scène 3, mots 59 à 225), puis « retourne-toi » (scène 6, mots 0 à 136). */
export const COUPE = [
  // ---- chapitre 3 : le matin plat
  ["MAT-1", 3, 59], ["MAT-2", 3, 66], ["MAT-3", 3, 74], ["VIL-1", 3, 83], ["VIL-2", 3, 90], ["VIL-3", 3, 96], ["ECH-1", 3, 103], ["ECH-2", 3, 111],
  // ---- les soirs, les deux tasses, l'hiver
  ["SOIR-1", 3, 119], ["THE-1", 3, 138], ["THE-2", 3, 145], ["NEI-1", 3, 161], ["NEI-2", 3, 170], ["NEI-3", 3, 178], ["NEI-4", 3, 183], ["NEI-5", 3, 187],
  ["MAI-1", 3, 191], ["MAI-2", 3, 196], ["DET-1", 3, 201], ["DET-2", 3, 212], ["DET-3", 3, 216],
  // ---- chapitre 6 : la mer arrêtée
  ["BAS-1", 6, 0], ["BAS-2", 6, 9], ["BAS-3", 6, 15], ["CRI-1", 6, 19], ["CRI-2", 6, 26], ["CRI-3", 6, 29], ["CRI-4", 6, 34], ["PAP-1", 6, 43], ["PAP-2", 6, 49], ["PAP-3", 6, 55],
  ["TAS-1", 6, 57], ["TOURNE", 6, 61], ["VU", 6, 82], ["PAS-1", 6, 83], ["PAS-2", 6, 90], ["PAS-3", 6, 92], ["PAS-4", 6, 98], ["RET-1", 6, 102], ["RET-2", 6, 109], ["ECH-3", 6, 120], ["ECH-4", 6, 124], ["BIS-1", 6, 129],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => H.bornes(d, s)[1];
const FIGE: Seg[] = ["BAS-1", "BAS-2", "BAS-3", "CRI-1", "CRI-2", "CRI-3", "CRI-4", "PAP-1", "PAP-2", "PAP-3", "TAS-1", "TOURNE", "VU", "PAS-1", "PAS-2", "PAS-3", "PAS-4", "RET-1", "RET-2", "ECH-3", "ECH-4", "BIS-1"];
/** Chapitre 6 (nuit de lampions qui rosit) ? */
export const nuit = (s: Seg): boolean => FIGE.includes(s);

/** « jour » : la plage, la ville et les rochers du chapitre 3 (jamais la dune) ; « neige » : les mêmes, blancs ; « entree » : l'entrée de la maison ; « fige » : la nuit de la fête, avec la dune ; « rive » : les retrouvailles. */
export type Ou = "jour" | "neige" | "entree" | "fige" | "rive";
export const ouDe = (s: Seg): Ou => (s === "ECH-1" ? "entree" : s.startsWith("NEI") || s.startsWith("MAI") ? "neige" : s === "RET-2" || s === "ECH-3" || s === "ECH-4" || s === "BIS-1" ? "rive" : nuit(s) ? "fige" : "jour");

const calcul = (d: Donnees) => ({
  // le matin
  rame: t(d, 3, 80), une: t(d, 3, 81), aiguilles: t(d, 3, 95), pose: t(d, 3, 93), pris: t(d, 3, 107), echarpe: t(d, 3, 108), montee: t(d, 3, 114),
  // les soirs : le premier, le lendemain, « aussi », puis neuf autres, réguliers
  soirs: (() => { const a = t(d, 3, 129), b = t(d, 3, 138); return [t(d, 3, 119), t(d, 3, 126), t(d, 3, 128), ...Array.from({ length: 9 }, (_, i) => a + (i * (b - a - 0.42)) / 8)]; })(),
  thermos: t(d, 3, 141), deux: t(d, 3, 143), elle: t(d, 3, 145), lui: t(d, 3, 148), verse: t(d, 3, 151), les2: t(d, 3, 153), regarde: t(d, 3, 157), refroidir: t(d, 3, 160),
  viens: t(d, 3, 174), finViens: t(d, 3, 177) + 0.45, tend: t(d, 3, 191), jamais: t(d, 3, 196), meme: t(d, 3, 197), moi: t(d, 3, 200), caillou: t(d, 3, 209), monte: t(d, 3, 216),
  // la nuit
  crie: t(d, 6, 26), finCrie: t(d, 6, 29) - 0.35, secoue: t(d, 6, 31), papaCrie: t(d, 6, 46), oublie: t(d, 6, 52), echarpe6: t(d, 6, 55), tombe: t(d, 6, 57), casse: t(d, 6, 60) + 0.12,
  tourne: t(d, 6, 61), dos: t(d, 6, 73), et: t(d, 6, 79), vu: t(d, 6, 82), pas1: t(d, 6, 87), pas2: t(d, 6, 98), pas3: t(d, 6, 100), retombent: t(d, 6, 105), douces: t(d, 6, 107), touche: t(d, 6, 113), pieds: t(d, 6, 115), repart: t(d, 6, 119),
  sorti: t(d, 6, 121), mise: t(d, 6, 126), bisou: t(d, 6, 134),
});
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees): ReturnType<typeof calcul> => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };
