/** Marie Curie (longue n°6) : quel lieu est à l'image, mot par mot. [passage, lieu, scène, mot]. Indices : `npx tsx scripts/mots.ts vie-curie`. PUR. */
import type { Temps } from "../atelier/longue";

export const TEMPS: Temps = [
  // 0. Ouverture à froid (la chambre, la veilleuse), puis carton-titre (14,9 → 19,2 s) sur la même image
  ["ouverture", "cabane", 0, 0],
  // 1. L'école interdite
  ["naissance", "varsovie", 1, 0], ["famille", "varsovie", 1, 20], ["deuil", "varsovie", 1, 35], ["ecole", "varsovie", 1, 69], ["refus", "varsovie", 1, 75], ["volante", "varsovie", 1, 90], ["pacte", "varsovie", 1, 114], ["gouvernante", "varsovie", 1, 159], ["depart", "varsovie", 1, 201],
  // 2. Des tartines et des rayons
  ["sorbonne", "paris", 2, 0], ["mansarde", "paris", 2, 14], ["diplomes", "paris", 2, 47], ["pierre", "paris", 2, 63], ["mariage", "paris", 2, 97], ["irene", "paris", 2, 104], ["rayons", "paris", 2, 116], ["mesures", "paris", 2, 136], ["atome", "paris", 2, 169], ["mot", "paris", 2, 190], ["aide", "paris", 2, 210],
  // 3. La cabane à patates
  ["cabane", "cabane", 3, 0], ["chaudrons", "cabane", 3, 48], ["polonium", "cabane", 3, 97], ["retour", "cabane", 3, 134], ["poussiere", "cabane", 3, 155], ["poche", "cabane", 3, 190], ["veilleuse", "cabane", 3, 201],
  // 4. Le nom oublié
  ["lettre", "nom", 4, 0], ["absent", "nom", 4, 30], ["suede", "nom", 4, 57], ["comite", "nom", 4, 75], ["nobel", "nom", 4, 98], ["brevet", "nom", 4, 114], ["eve", "nom", 4, 156], ["rue", "nom", 4, 164], ["seule", "nom", 4, 190], ["amphi", "nom", 4, 204],
  // 5. Seule au milieu des hommes
  ["academie", "monde", 5, 0], ["solvay", "monde", 5, 42], ["einstein", "monde", 5, 70], ["journaux", "monde", 5, 82], ["nobel2", "monde", 5, 103], ["guerre", "monde", 5, 154], ["banque", "monde", 5, 166], ["voitures", "monde", 5, 182], ["volant", "monde", 5, 220], ["million", "monde", 5, 248],
  // 6. La lumière
  ["gramme", "lumiere", 6, 0], ["amerique", "lumiere", 6, 28], ["mains", "lumiere", 6, 53], ["depart34", "lumiere", 6, 88], ["fille", "lumiere", 6, 109], ["pantheon", "lumiere", 6, 135], ["cahiers", "lumiere", 6, 172], ["petite", "lumiere", 6, 190], ["question", "lumiere", 6, 217],
];
