/** Lieu « place » : la table unique des plans [plan, scène, mot] (indices : `npx tsx scripts/mots.ts longue-mer`), le décor de chacun, et les instants clés. PUR. */
import { horloge, t, type Donnees } from "../../temps";

export const COUPE = [
  // ---- chapitre 1 : le facteur (trois saisons), puis madame Perle
  ["FAC-1", 1, 123], ["FAC-2", 1, 127], ["FAC-3", 1, 133], ["FAC-4", 1, 136],
  ["PER-1", 1, 140], ["PER-2", 1, 152], ["ECH-1", 1, 161], ["PER-4", 1, 177], ["PER-5", 1, 187], ["PER-6", 1, 193], ["HORS-1", 1, 196],
  // ---- chapitre 4 : il demande au marchand, au facteur
  ["QUE-1", 4, 56], ["QUE-2", 4, 64], ["QUE-3", 4, 70], ["QUE-4", 4, 78], ["QUE-5", 4, 85], ["HORS-2", 4, 88],
  // ---- chapitre 4 : madame Perle
  ["DEU-1", 4, 170], ["DEU-2", 4, 175], ["DEU-3", 4, 182], ["DEU-4", 4, 186], ["DEU-5", 4, 193], ["DEU-6", 4, 196], ["HORS-3", 4, 198],
  // ---- chapitre 6 : elle se retourne la première
  ["VIL-1", 6, 137], ["VIL-2", 6, 141], ["VIL-3", 6, 146], ["VIL-4", 6, 149], ["HORS-4", 6, 156],
  // ---- aujourd'hui
  ["FEN-1", 6, 178], ["FEN-2", 6, 181], ["FEN-3", 6, 187], ["FEN-4", 6, 196], ["FEN-5", 6, 203], ["HORS-5", 6, 208],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
/** Début d'un plan. */
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => H.bornes(d, s)[1];

/** Variantes du décor fixe : la même place en cinq états, plus l'arrière des maisons. */
export type Ou = "jour" | "automne" | "hiver" | "bleu" | "nuit" | "neuf" | "dos";
export function ouDe(s: Seg): Ou {
  if (s === "FAC-2") return "automne";
  if (s === "FAC-3" || s === "FAC-4") return "hiver";
  if (s === "FEN-1" || s === "FEN-2") return "dos";
  const p = s.slice(0, 3);
  return p === "QUE" || p === "DEU" ? "bleu" : p === "VIL" ? "nuit" : p === "FEN" ? "neuf" : "jour";
}

export type Instants = ReturnType<typeof calcul>;
const calcul = (d: Donnees) => ({
  accident: t(d, 1, 126), tombe: t(d, 1, 130), onze: t(d, 1, 131), fontaine: t(d, 1, 135), meme: t(d, 1, 138), petit: t(d, 1, 143), pourquoi: t(d, 1, 148), emmene: t(d, 1, 150), perle: t(d, 1, 153),
  tricote: t(d, 1, 162), echarpe: t(d, 1, 170), tour: t(d, 1, 174), port: t(d, 1, 176), repond: t(d, 1, 183), chose: t(d, 1, 186), oublie: t(d, 1, 189), dos: t(d, 1, 195),
  derriere: t(d, 4, 60), personne: t(d, 4, 61), parle: t(d, 4, 63), demande1: t(d, 4, 65), glaces: t(d, 4, 69), tomber: t(d, 4, 73), trois: t(d, 4, 74), boules: t(d, 4, 75), coup: t(d, 4, 77), demande2: t(d, 4, 79), facteur: t(d, 4, 81), retombe: t(d, 4, 84),
  deuxieme: t(d, 4, 170), perle2: t(d, 4, 174), repondu: t(d, 4, 178), mains: t(d, 4, 184), tremblaient: t(d, 4, 185), choses: t(d, 4, 190), nous: t(d, 4, 192), attendent: t(d, 4, 194), longtemps: t(d, 4, 197),
  alors: t(d, 6, 137), levee: t(d, 6, 141), retournee: t(d, 6, 145), facteur6: t(d, 6, 148), toute: t(d, 6, 150), un1: t(d, 6, 153), un2: t(d, 6, 155),
  aujourdhui: t(d, 6, 178), maisons: t(d, 6, 180), fenetres: t(d, 6, 183), deux: t(d, 6, 185), marchand: t(d, 6, 188), regarde: t(d, 6, 192), yeux: t(d, 6, 195), tombe6: t(d, 6, 198), fontaine6: t(d, 6, 202), ca: t(d, 6, 204), lui: t(d, 6, 207),
});
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };

/** Du contact des talons avec la margelle au « plouf » (s). */
export const D_PLOUF = 0.47;
/** Les cinq plongeons : instant du « plouf » de chaque plan (contact = plouf − D_PLOUF), et ce que dit la margelle AVANT. */
export type Plongeon = { s: Seg; plouf: number; n: number; avant?: boolean };
export function plongeon(d: Donnees, s: Seg): Plongeon | null {
  const k = K(d);
  switch (s) {
    case "FAC-1": return { s, plouf: k.accident, n: 9 };
    case "FAC-2": return { s, plouf: k.tombe + 0.02, n: 10 };
    case "FAC-3": return { s, plouf: k.fontaine - 0.02, n: 10 };
    case "FAC-4": return { s, plouf: k.fontaine - 0.02, n: 11 };
    case "QUE-4": return { s, plouf: k.retombe, n: 11 };
    case "QUE-5": return { s, plouf: k.retombe, n: 12 };
    case "FEN-4": return { s, plouf: k.fontaine6 - 0.05, n: 12, avant: true };
    case "FEN-5": return { s, plouf: k.fontaine6 - 0.05, n: 13, avant: true };
    default: return null;
  }
}
