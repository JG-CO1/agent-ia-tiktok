/** Zinédine Zidane (longue n°7) : quel lieu est à l'image, mot par mot. [passage, lieu, scène, mot]. Indices : `npx tsx scripts/mots.ts sportif-zidane` (l'indice repart de 0 à chaque scène). PUR. */
import type { Temps } from "../atelier/longue";

export const TEMPS: Temps = [
  // 0. Ouverture à froid : la tête, le pied gauche ; puis « en bas d'un immeuble » et le carton-titre (≈ 18,9 → 23,6 s)
  ["faibles", "stade98", 0, 0], ["o-gauche", "glasgow", 0, 35], ["o-lui", "stade98", 0, 49], ["o-immeuble", "castellane", 0, 54],
  // 1. La Coupe du monde d'en bas
  ["bebe", "castellane", 1, 0], ["rue", "castellane", 1, 27], ["geste", "castellane", 1, 58], ["coupe-bas", "castellane", 1, 114], ["stage", "castellane", 1, 143], ["dribbles", "castellane", 1, 181], ["sac", "castellane", 1, 209],
  // 2. Le seau et l'éponge
  ["arrivee", "cannes", 2, 0], ["frites", "cannes", 2, 18], ["suspendu", "cannes", 2, 70], ["lacombe", "cannes", 2, 99], ["seau", "cannes", 2, 166], ["debut", "cannes", 2, 202], ["nantes", "cannes", 2, 222],
  // 3. Deux buts en deux minutes
  ["bordeaux", "bordeaux", 3, 0], ["talon", "bordeaux", 3, 21], ["bleus", "bordeaux", 3, 70], ["deuxbuts", "bordeaux", 3, 109], ["lob", "bordeaux", 3, 145], ["milan", "bordeaux", 3, 176], ["bayern", "bordeaux", 3, 192], ["juve", "bordeaux", 3, 211],
  // 4. La tête
  ["turin", "stade98", 4, 0], ["joue", "stade98", 4, 37], ["nuit", "stade98", 4, 44], ["ete98", "stade98", 4, 87], ["finale", "stade98", 4, 116], ["but1", "stade98", 4, 138], ["but2", "stade98", 4, 157], ["truc", "stade98", 4, 172], ["champions", "stade98", 4, 194], ["copains", "stade98", 4, 224], ["ballondor", "stade98", 4, 253],
  // 5. Le pied gauche
  ["perdues", "glasgow", 5, 0], ["madrid", "glasgow", 5, 28], ["hampden", "glasgow", 5, 77], ["cloche", "glasgow", 5, 105], ["volee", "glasgow", 5, 133], ["casillas", "glasgow", 5, 156], ["coupe", "glasgow", 5, 172], ["plusbeau", "glasgow", 5, 185], ["meilleur", "glasgow", 5, 223],
  // 6. Repartir de zéro
  ["adieux", "banc", 6, 0], ["penalty", "banc", 6, 37], ["rouge", "banc", 6, 57], ["cours", "banc", 6, 80], ["lacombe2", "banc", 6, 113], ["zero", "banc", 6, 135], ["real", "banc", 6, 147], ["selection", "banc", 6, 190], ["gamin", "banc", 6, 227], ["question", "banc", 6, 253],
];
