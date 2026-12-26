/**
 * « Le cimetière des cloches », l'histoire complète (longuecimetiere, vidéo longue 16:9) : le récit découpé en PASSAGES. PUR.
 * [passage, lieu, scène, mot de début] — indices : `npx tsx scripts/mots.ts longue-cimetiere`. Chaque frontière est au début d'une phrase ; aucun mot sans lieu.
 * Cinq lieux, un dossier chacun dans `lieux/` : `colline` (ouverture, chapitre 1), `maison` (chapitre 2, les fouilles, le gâteau), `enterrement` (chapitre 3, l'aube),
 * `nuit` (chapitres 4 et 5), `retour` (chapitre 6). `passage(d, T)` et `bornes(d, "regle")` de `temps.ts` donnent le passage courant et ses bornes.
 * Un changement de lieu tombe toujours sur une image entière : `def.ts` arrondit T, les plans et les lieux changent donc sur la même image.
 */
import type { Temps } from "../atelier/longue";

export const TEMPS = [
  // ouverture : la terre recrache les fleurs
  ["ouverture", "colline", 0, 0],
  // chapitre 1 : le cimetière des cloches
  ["regle", "colline", 1, 0], // « Chez nous, le cimetière, il est en haut de la colline. »
  ["refus", "colline", 1, 78], // « Le boulanger, par exemple. »
  ["banc", "colline", 1, 165], // « Et puis y'a la dame du banc. »
  ["main", "colline", 1, 209], // « Y'a qu'une seule règle, dans ce cimetière. »
  // chapitre 2 : une part de trop
  ["mere", "maison", 2, 0],
  // chapitre 3 : elle refuse
  ["trois", "enterrement", 3, 0], // « Et puis maman est tombée malade. »
  ["fouilles", "maison", 3, 98], // « Alors j'ai cherché. »
  ["soir", "enterrement", 3, 176], // « Le soir, tout le monde est redescendu. »
  // chapitre 4 : la deuxième cloche
  ["minuit", "nuit", 4, 0],
  // chapitre 5 : le douze mars
  ["mars", "nuit", 5, 0],
  // chapitre 6 : présentés
  ["aube", "enterrement", 6, 0], // « Au matin, tout le village est remonté. »
  ["presentes", "retour", 6, 40], // « La dame du banc avait tout vu. »
  ["gateau", "maison", 6, 156], // « Le douze mars, je fais un gâteau au citron. »
] as const satisfies Temps;
export type Passage = (typeof TEMPS)[number][0];
