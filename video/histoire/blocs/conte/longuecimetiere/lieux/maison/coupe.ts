/** Lieu « maison » : la table unique des plans [plan, scène, mot] (indices : `npx tsx scripts/mots.ts longue-cimetiere`), le décor de chacun, l'âge de l'enfant et les instants clés. PUR. */
import { bornes as passage, horloge, t, type Donnees } from "../../temps";

export const COUPE = [
  // ---- chapitre 2 : la petite maison sous le mur, maman qui fait tout en trop
  ["MER-1", 2, 0], ["MER-2", 2, 8], ["MER-3", 2, 20], ["MER-4", 2, 23], ["MER-5", 2, 28],
  ["MOU-1", 2, 34], ["MOU-2", 2, 40], ["MOU-3", 2, 46], ["MOU-4", 2, 57],
  // ---- l'anniversaire : même cadre à 5, 7 et 9 ans, la troisième part, le lendemain
  ["ANN-1", 2, 65], ["ANN-2", 2, 71], ["ANN-3", 2, 77], ["ANN-4", 2, 80], ["ANN-5", 2, 84], ["ANN-6", 2, 85], ["ANN-7", 2, 99], ["ANN-8", 2, 106], ["ANN-9", 2, 115],
  // ---- la berceuse coupée
  ["BER-1", 2, 123], ["BER-2", 2, 130], ["BER-3", 2, 134], ["BER-4", 2, 144], ["BER-5", 2, 153],
  // ---- les dimanches, la terre sous les chaussures
  ["DIM-1", 2, 162], ["DIM-2", 2, 166], ["DIM-3", 2, 172], ["DIM-4", 2, 181], ["DIM-5", 2, 187], ["DIM-6", 2, 192], ["DIM-7", 2, 198], ["DIM-8", 2, 202],
  // ---- chapitre 3 : les fouilles, un seul long plan
  ["FOU-1", 3, 98],
  // ---- chapitre 6 : le gâteau, la neige, la question
  ["GAT-1", 6, 156], ["GAT-2", 6, 165], ["GAT-3", 6, 176], ["GAT-4", 6, 182], ["GAT-5", 6, 191], ["GAT-6", 6, 197], ["GAT-7", 6, 202], ["GAT-8", 6, 214], ["GAT-9", 6, 225], ["GAT-10", 6, 231],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
/** Début du plan. */
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
/** Fin du plan (le dernier de chaque passage s'arrête où commence le lieu suivant). */
export const finDe = (d: Donnees, s: Seg): number => (s === "DIM-8" ? passage(d, "mere")[1] : s === "FOU-1" ? passage(d, "fouilles")[1] : H.bornes(d, s)[1]);

/** Variantes du décor. « dos » : la cuisine vue du jardin, par la fenêtre. */
export type Ou = "dehors" | "dehors-hiver" | "cuisine" | "salon" | "salon-hiver" | "chambre" | "fouilles" | "cuisine-moi" | "cuisine-neige" | "dos";
export const ouA = (d: Donnees, T: number): Ou => {
  const s = H.seg(d, T), p = s.slice(0, 3);
  if (s === "MER-1" || s === "MER-2" || s === "DIM-8") return "dehors";
  if (p === "MOU") return "salon-hiver";
  if (p === "DIM" && s !== "DIM-7") return "salon";
  if (p === "BER") return "chambre";
  if (p === "FOU") return "fouilles";
  if (s === "GAT-1" || s === "GAT-2" || s === "GAT-3") return "cuisine-moi";
  if (s === "GAT-4") return "dehors-hiver";
  if (s === "GAT-5") return "dos";
  return p === "GAT" ? "cuisine-neige" : "cuisine";
};
/** Âge de l'enfant dans le plan. */
export const age = (s: Seg): number => (s === "ANN-4" ? 7 : /^ANN-[5-9]/.test(s) ? 9 : /^ANN|^MER|^MOU/.test(s) ? 5 : 8);

export type Instants = ReturnType<typeof calcul>;
const calcul = (d: Donnees) => ({
  riait: t(d, 2, 21), fort: t(d, 2, 22), chantait: t(d, 2, 24), trop: t(d, 2, 33), tricotait: t(d, 2, 37), moufles: t(d, 2, 39), deuxP: t(d, 2, 43), pareilles: t(d, 2, 45), mains: t(d, 2, 55), repond: t(d, 2, 61), casou: t(d, 2, 63),
  douze: t(d, 2, 69), gateau: t(d, 2, 74), citron: t(d, 2, 76), coupait: t(d, 2, 81), trois: t(d, 2, 82), parts: t(d, 2, 83), troisieme: t(d, 2, 87), cuillere: t(d, 2, 96), acote: t(d, 2, 98), qui: t(d, 2, 104), disait: t(d, 2, 107), faim: t(d, 2, 112), demain: t(d, 2, 114), part: t(d, 2, 119), plusla: t(d, 2, 121),
  berceuse: t(d, 2, 129), quatre: t(d, 2, 130), arretait: t(d, 2, 137), endroit: t(d, 2, 143), suite: t(d, 2, 151), si: t(d, 2, 153), mais: t(d, 2, 154), pas: t(d, 2, 159), toi: t(d, 2, 161),
  dimanches: t(d, 2, 165), sortait: t(d, 2, 167), air: t(d, 2, 169), revenait: t(d, 2, 173), terre: t(d, 2, 177), chaussures: t(d, 2, 180), yeux: t(d, 2, 183), rouges: t(d, 2, 186), vent: t(d, 2, 189), jamais: t(d, 2, 194), question: t(d, 2, 197),
  // les fouilles
  livre: t(d, 3, 104), biblio: t(d, 3, 107), onze: t(d, 3, 110), retard: t(d, 3, 113), cloche1: t(d, 3, 115), avoue: t(d, 3, 119), vase: t(d, 3, 122), chat: t(d, 3, 127), moi: t(d, 3, 129), cloche2: t(d, 3, 131), retourne: t(d, 3, 135), maison: t(d, 3, 138), lettres: t(d, 3, 142), listes: t(d, 3, 144), etiquettes: t(d, 3, 149), confitures: t(d, 3, 152), pardon: t(d, 3, 155), merci: t(d, 3, 160), aimais: t(d, 3, 169), cloche3: t(d, 3, 172), toujours: t(d, 3, 175),
  // le gâteau, la question
  seul: t(d, 6, 168), coupe: t(d, 6, 173), parts6: t(d, 6, 175), trop6: t(d, 6, 181), neige: t(d, 6, 186), chante: t(d, 6, 194), entier: t(d, 6, 198), suite6: t(d, 6, 200), ose: t(d, 6, 209), chez: t(d, 6, 212), annees: t(d, 6, 219), autrement: t(d, 6, 224), ettoi: t(d, 6, 225), savoir: t(d, 6, 230),
});
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };
/** Les quatre notes de maman, coupées (chapitre 2) : une par étoile du mobile. */
export const P_BER = 0.42;
export const notesMaman = (d: Donnees): number[] => [0, 1, 2, 3].map((i) => K(d).quatre + 0.05 + i * P_BER);
/** À la fin, la phrase entière, une seule fois : quatre notes qui montent, puis la suite, qui commence sur « La suite ». */
export const P_FIN = 0.6;
export const notesFin = (d: Donnees): number[] => { const b = K(d).suite6 - 0.12; return [4, 3, 2, 1].map((i) => b - i * P_FIN).concat([0, 1, 2, 3].map((i) => b + i * P_FIN)); };
/** Les trois sonneries des fouilles : [début, fin]. La dernière ne s'arrête pas. */
export const sonneries = (d: Donnees): Array<[number, number]> => { const k = K(d); return [[k.cloche1 - 0.25, k.avoue - 0.1], [k.cloche2 - 0.1, k.retourne + 0.1], [k.cloche3 - 0.22, finDe(d, "FOU-1") + 9]]; };
