/** Registre des lieux de la vidéo longue. Une ligne par lieu ; l'ordre n'a pas d'importance. */
import type { Lieu } from "./contrat";
import { lieu as place } from "./lieux/place";
import { lieu as quartier } from "./lieux/quartier";
import { lieu as atelier } from "./lieux/atelier";
import { lieu as cantine } from "./lieux/cantine";
import { lieu as gare } from "./lieux/gare";
import { lieu as theatre } from "./lieux/theatre";
import { lieu as immeuble } from "./lieux/immeuble";
import { lieu as cour } from "./lieux/cour";
import { lieu as maison } from "./lieux/maison";
import { lieu as chambre } from "./lieux/chambre";

export const LIEUX: Lieu[] = [place, quartier, atelier, cantine, gare, theatre, immeuble, cour, maison, chambre];
export const lieuDe = (id: string): Lieu => {
  const l = LIEUX.find((x) => x.id === id);
  if (!l) throw new Error(`Lieu inconnu : « ${id} » (connus : ${LIEUX.map((x) => x.id).join(", ")})`);
  return l;
};
