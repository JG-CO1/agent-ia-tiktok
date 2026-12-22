/** Horloge des passages, pour les lieux (même table que `def.ts`). `passage(d, T)` = nom du passage ; `bornes(d, nom)` = [début, fin] en secondes. PUR. */
import { horloge, type Donnees } from "../atelier/temps";
import { TEMPS } from "./histoire";

const H = horloge(TEMPS.map(([n, , s, k]) => [n, s, k] as const));
export const passage = (d: Donnees, T: number): string => H.seg(d, T);
export const bornes = (d: Donnees, nom: string): [number, number] => H.bornes(d, nom);
