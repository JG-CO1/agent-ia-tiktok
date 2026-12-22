/** Albert Einstein (longue n°8) : quel lieu est à l'image, mot par mot. [passage, lieu, scène, mot]. Indices LOCAUX à la scène (docs/vie-einstein-regie.md). PUR. */
import type { Temps } from "../atelier/longue";

export const TEMPS: Temps = [
  // 0. Ouverture à froid (l'espace imaginaire, la course derrière le rayon), puis carton-titre sur la même image
  ["ouverture", "munich", 0, 0],
  // 1. La boussole
  ["ulm", "munich", 1, 0], ["silence", "munich", 1, 12], ["docteur", "munich", 1, 22], ["bonne", "munich", 1, 41], ["boussole", "munich", 1, 62], ["scotche", "munich", 1, 96], ["violon", "munich", 1, 118], ["ecole", "munich", 1, 133], ["oncle", "munich", 1, 172], ["etudiant", "munich", 1, 183], ["reve", "munich", 1, 204], ["contrat", "munich", 1, 213], ["seul", "munich", 1, 231], ["fugue", "munich", 1, 243], ["italie", "munich", 1, 258],
  // 2. Le bureau
  ["examen", "berne", 2, 0], ["lycee", "berne", 2, 29], ["rayon", "berne", 2, 34], ["mileva", "berne", 2, 73], ["absent", "berne", 2, 102], ["refus", "berne", 2, 123], ["brevets", "berne", 2, 136], ["tete", "berne", 2, 167], ["articles", "berne", 2, 175], ["temps", "berne", 2, 205], ["formule", "berne", 2, 230], ["miracle", "berne", 2, 257], ["bureau", "berne", 2, 263],
  // 3. L'éclipse
  ["gravite", "eclipse", 3, 0], ["tordu", "eclipse", 3, 22], ["drap", "eclipse", 3, 39], ["soleil", "eclipse", 3, 64], ["relativite", "eclipse", 3, 75], ["etoile", "eclipse", 3, 92], ["eteindre", "eclipse", 3, 125], ["attente", "eclipse", 3, 146], ["guerre", "eclipse", 3, 157], ["ile", "eclipse", 3, 179], ["nuit", "eclipse", 3, 201], ["photos", "eclipse", 3, 213], ["mesures", "eclipse", 3, 231], ["telegramme", "eclipse", 3, 237], ["raison", "eclipse", 3, 249],
  // 4. La star
  ["londres", "star", 4, 0], ["journal", "star", 4, 25], ["star", "star", 4, 37], ["dame", "star", 4, 60], ["nobel", "star", 4, 76], ["discours", "star", 4, 114], ["frigo", "star", 4, 127], ["plante", "star", 4, 157], ["univers", "star", 4, 170], ["hubble", "star", 4, 208], ["respire", "star", 4, 234],
  // 5. La lettre
  ["nazis", "lettre", 5, 0], ["depart", "lettre", 5, 43], ["princeton", "lettre", 5, 49], ["szilard", "lettre", 5, 65], ["danger", "lettre", 5, 81], ["lettre", "lettre", 5, 117], ["sanslui", "lettre", 5, 133], ["japon", "lettre", 5, 147], ["regret", "lettre", 5, 163], ["comite", "lettre", 5, 191], ["racisme", "lettre", 5, 209],
  // 6. La langue
  ["chaussettes", "langue", 6, 0], ["dodo", "langue", 6, 42], ["anniversaire", "langue", 6, 77], ["langue", "langue", 6, 113], ["cherche", "langue", 6, 142], ["hopital", "langue", 6, 157], ["mots", "langue", 6, 180], ["trounoir", "langue", 6, 206], ["telephone", "langue", 6, 237], ["boussole2", "langue", 6, 253], ["question", "langue", 6, 265],
];
