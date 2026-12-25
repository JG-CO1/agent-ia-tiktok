/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer », la version longue (longuemer) : LE TEMPS du film. PUR.
 * [passage, lieu, scène, mot] pour TOUTE la vidéo, dans l'ordre du récit ; chaque frontière tombe au début d'une phrase (`npx tsx scripts/mots.ts longue-mer`).
 * Scènes : 0 ouverture · 1 la règle · 2 la mer, c'était papa · 3 maman · 4 le reflet · 5 il se retourne · 6 la ville se retourne.
 * Un lieu découpe librement SES passages en plans (`lieux/<lieu>/`) ; il ne touche jamais à cette table.
 */
import type { Temps } from "../atelier/longue";

export const TEMPS = [
  ["ouverture", "promenade", 0, 0], //   « Cette vague, elle est arrêtée en l'air. »  (0 → 19,0 s ; carton-titre de 15,4 à 18,9)
  ["regle", "promenade", 1, 0], //       « Chez moi, tout regarde la mer. »
  ["facteur", "place", 1, 123], //       « Forcément… » le facteur, madame Perle
  ["table", "promenade", 1, 196], //     « Et ceux que la mer oublie… », la table du soir
  ["papa", "ponton", 2, 0], //           chapitre 2 entier
  ["tempete", "ponton", 3, 0], //        la nuit de la tempête
  ["maman", "rochers", 3, 59], //        « Au matin… »
  ["reflet", "flaque", 4, 0], //         « Alors le soir, pendant que maman regardait… »
  ["questions", "place", 4, 56], //      « Le problème… » il demande au glacier, au facteur
  ["retroviseur", "flaque", 4, 88], //   « La seule… » Lou, l'idée du rétroviseur
  ["perle", "place", 4, 170], //         « Deuxième idée… » madame Perle
  ["compte", "flaque", 4, 198], //       « Et la troisième idée… » trois coups dans la flaque
  ["fete", "promenade", 5, 0], //        « Le lendemain, c'était la fête de la mer. »
  ["cabane", "dune", 5, 37], //          « Dans la flaque… » il se retourne, la dune, papa
  ["ecume", "rochers", 6, 0], //         « Et en bas… » maman se retourne, papa descend
  ["ville", "place", 6, 137], //         « Alors madame Perle… » se retourne la première
  ["matin", "dune", 6, 156], //          « Et le lendemain matin… »
  ["fenetres", "place", 6, 178], //      « Aujourd'hui, les maisons… »
  ["tasses", "dune", 6, 208], //         « Et le soir, on sort trois tasses. » jusqu'à la dernière image
] as const satisfies Temps;
export type Passage = (typeof TEMPS)[number][0];
