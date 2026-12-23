/** Léonard de Vinci (longue n°9) : quel lieu est à l'image, mot par mot. [passage, lieu, scène, mot]. Indices LOCAUX à la scène (docs/vie-leonard-regie.md). PUR. */
import type { Temps } from "../atelier/longue";

export const TEMPS: Temps = [
  // 0. Ouverture à froid, puis carton-titre
  ["ouverture", "voler", 0, 0],
  // 1. Le gamin de Vinci
  ["naissance", "vinci", 1, 0], ["nom", "vinci", 1, 20], ["parents", "vinci", 1, 34], ["maison", "vinci", 1, 51], ["ecole", "vinci", 1, 69], ["dessine", "vinci", 1, 100], ["verrocchio", "vinci", 1, 115], ["atelier", "vinci", 1, 127], ["ange", "vinci", 1, 149], ["pinceau", "vinci", 1, 180], ["historiens", "vinci", 1, 197], ["maitre", "vinci", 1, 209], ["commandes", "vinci", 1, 224], ["quitte", "vinci", 1, 242], ["toutelavie", "vinci", 1, 259],
  // 2. L'ingénieur de guerre
  ["laurent", "milan", 2, 0], ["lyre", "milan", 2, 24], ["route", "milan", 2, 29], ["reste", "milan", 2, 35], ["lettre", "milan", 2, 47], ["ingenieur", "milan", 2, 61], ["machines", "milan", 2, 85], ["arbalete", "milan", 2, 109], ["guerre", "milan", 2, 130], ["pris", "milan", 2, 141], ["cheval", "milan", 2, 157], ["douzeans", "milan", 2, 182], ["argile", "milan", 2, 198], ["bronze", "milan", 2, 208], ["canons", "milan", 2, 216], ["francais", "milan", 2, 229], ["depart", "milan", 2, 249],
  // 3. Le mur
  ["mur", "cene", 3, 0], ["refectoire", "cene", 3, 14], ["cene", "cene", 3, 33], ["trahir", "cene", 3, 44], ["tetes", "cene", 3, 64], ["photo", "cene", 3, 91], ["finit", "cene", 3, 103], ["sec", "cene", 3, 117], ["tombe", "cene", 3, 143], ["sauvee", "cene", 3, 169], ["corps", "cene", 3, 175], ["dessous", "cene", 3, 192], ["vitruve", "cene", 3, 213], ["pareil", "cene", 3, 239], ["ceinture", "cene", 3, 261], ["reve", "cene", 3, 286],
  // 4. Voler
  ["oiseaux", "voler", 4, 0], ["ailes", "voler", 4, 12], ["vis", "voler", 4, 31], ["respect", "voler", 4, 57], ["parachute", "voler", 4, 62], ["troiscents", "voler", 4, 91], ["cinqsiecles", "voler", 4, 106], ["an2000", "voler", 4, 115], ["cahier", "voler", 4, 129], ["non", "voler", 4, 142], ["avions", "voler", 4, 162], ["robot", "voler", 4, 171], ["nasa", "voler", 4, 191], ["bouge", "voler", 4, 211],
  // 5. Le sourire
  ["florence", "joconde", 5, 0], ["cartes", "joconde", 5, 8], ["bataille", "joconde", 5, 37], ["tombe", "joconde", 5, 55], ["dame", "joconde", 5, 70], ["lisa", "joconde", 5, 84], ["bebe", "joconde", 5, 98], ["sourit", "joconde", 5, 119], ["sfumato", "joconde", 5, 135], ["pense", "joconde", 5, 154], ["marchand", "joconde", 5, 167], ["garde", "joconde", 5, 186], ["voyage", "joconde", 5, 203], ["devoir", "joconde", 5, 219],
  // 6. Pas fini
  ["rome", "amboise", 6, 0], ["ennui", "amboise", 6, 24], ["francois", "amboise", 6, 41], ["titre", "amboise", 6, 55], ["sacs", "amboise", 6, 70], ["amboise", "amboise", 6, 90], ["lion", "amboise", 6, 104], ["fleurs", "amboise", 6, 125], ["tank", "amboise", 6, 135], ["eteint", "amboise", 6, 152], ["melzi", "amboise", 6, 167], ["pages", "amboise", 6, 184], ["tableaux", "amboise", 6, 195], ["louvre", "amboise", 6, 209], ["foule", "amboise", 6, 222], ["tiroir", "amboise", 6, 245], ["pasfini", "amboise", 6, 266], ["question", "amboise", 6, 275],
];
