/** Le temps de cette longue : passages de TEMPS et outils communs de l'atelier. PUR. */
import { horloge, type Donnees } from "../atelier/temps";
import { TEMPS, type Passage } from "./histoire";

const H = horloge(TEMPS.map(([n, , s, k]) => [n, s, k] as const));
/** Passage courant (« ouverture », « refus »…). */
export const passage = (d: Donnees, T: number): Passage => H.seg(d, T) as Passage;
/** Début et fin d'un passage, en secondes. */
export const bornes = (d: Donnees, nom: Passage): [number, number] => H.bornes(d, nom);
export { bavarde, cut, dit, f, horloge, t, type Donnees } from "../atelier/temps";
