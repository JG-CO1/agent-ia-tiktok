/** Usain Bolt (longue n°11) : quel lieu est à l'image, mot par mot. [passage, lieu, scène, mot]. Indices LOCAUX à la scène (docs/sportif-bolt-regie.md). PUR. */
import type { Temps } from "../atelier/longue";

export const TEMPS: Temps = [
  // 0. Ouverture à froid, puis carton-titre
  ["ouverture", "pekin", 0, 0], ["chute", "relais", 0, 29], ["bolt", "pekin", 0, 48],
  // 1. Le cricket
  ["naissance", "trelawny", 1, 0], ["rue", "trelawny", 1, 30], ["ecole", "trelawny", 1, 69], ["fout", "trelawny", 1, 96], ["coach", "trelawny", 1, 106], ["essaye", "trelawny", 1, 155], ["mcneil", "trelawny", 1, 159], ["lycees", "trelawny", 1, 180],
  // 2. Quinze ans
  ["juniors", "kingston", 2, 0], ["depart", "kingston", 2, 41], ["titre", "kingston", 2, 50], ["surnom", "kingston", 2, 63], ["pro", "kingston", 2, 96], ["amerique", "kingston", 2, 128], ["athenes", "kingston", 2, 160], ["maison", "kingston", 2, 203],
  // 3. Fainéant
  ["blesse", "mills", 3, 0], ["langues", "mills", 3, 40], ["mills", "mills", 3, 77], ["idee", "mills", 3, 92], ["armoire", "mills", 3, 134], ["record", "mills", 3, 155], ["osaka", "mills", 3, 182], ["declic", "mills", 3, 197], ["crete", "mills", 3, 219], ["genoux", "mills", 3, 243], ["newyork", "mills", 3, 273],
  // 4. Le lacet
  ["finale", "pekin", 4, 0], ["pistolet", "pekin", 4, 28], ["deplie", "pekin", 4, 39], ["ralentit", "pekin", 4, 71], ["chrono", "pekin", 4, 97], ["encore", "pekin", 4, 126], ["nuggets", "pekin", 4, 171],
  // 5. L'éclair
  ["berlin", "berlin", 5, 0], ["voiture", "berlin", 5, 55], ["deuxcents", "berlin", 5, 81], ["tombe", "berlin", 5, 97], ["londres", "berlin", 5, 124], ["foudre", "berlin", 5, 159], ["rio", "berlin", 5, 198], ["huit", "berlin", 5, 237],
  // 6. La dernière course
  ["adieu", "relais", 6, 0], ["temoin", "relais", 6, 37], ["lache", "relais", 6, 63], ["releve", "relais", 6, 96], ["foot", "relais", 6, 128], ["papa", "relais", 6, 174], ["merci", "relais", 6, 202], ["lacet", "relais", 6, 255], ["question", "relais", 6, 281],
];
