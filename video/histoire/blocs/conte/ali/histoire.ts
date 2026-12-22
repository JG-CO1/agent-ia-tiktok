/** Muhammad Ali (longue n°5) : quel lieu est à l'image, mot par mot. [passage, lieu, scène, mot]. Indices : `npx tsx scripts/mots.ts sportif-ali`. PUR. */
import type { Temps } from "../atelier/longue";

export const TEMPS: Temps = [
  // 0. Ouverture à froid, puis carton-titre (18,3 → 22,7 s) sur la même image
  ["ouverture", "kinshasa", 0, 0],
  // 1. Le vélo volé
  ["naissance", "louisville", 1, 0], ["separation", "louisville", 1, 27], ["velo", "louisville", 1, 54], ["policier", "louisville", 1, 77], ["gants", "louisville", 1, 136], ["premier-combat", "louisville", 1, 151], ["ecole", "louisville", 1, 176],
  // 2. L'or et le parachute
  ["rome-billet", "voyage", 2, 0], ["peur", "voyage", 2, 28], ["surplus", "voyage", 2, 75], ["cabine", "voyage", 2, 93], ["village", "voyage", 2, 100], ["rome", "rings", 2, 126], ["new-york-rue", "louisville", 2, 180], ["defile", "louisville", 2, 196], ["restaurant", "louisville", 2, 202],
  // 3. Le gamin qui parlait trop
  ["pro", "voyage", 3, 0], ["presse", "voyage", 3, 21], ["miami", "rings", 3, 50], ["annonce", "voyage", 3, 149],
  // 4. Celui qui a dit non
  ["armee", "epreuves", 4, 0], ["perte", "epreuves", 4, 30], ["porte", "epreuves", 4, 72], ["chicago", "epreuves", 4, 110], ["atlanta", "rings", 4, 130], ["new-york", "rings", 4, 149], ["cour", "epreuves", 4, 211],
  // 5. Le piège de Kinshasa
  ["kinshasa", "kinshasa", 5, 0], ["manille", "kinshasa", 5, 142], ["spinks", "kinshasa", 5, 209],
  // 6. La flamme
  ["vestiaire", "epreuves", 6, 0], ["enfants", "epreuves", 6, 40], ["vasque", "epreuves", 6, 52], ["paix", "epreuves", 6, 119], ["centre", "louisville", 6, 130], ["adieu", "louisville", 6, 166], ["cortege", "louisville", 6, 178], ["salle-fin", "louisville", 6, 218], ["question", "louisville", 6, 245],
];
