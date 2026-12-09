/** Registre des lieux de la vidéo « sportifs » (même contrat que la vidéo longue : voir ../longue/contrat.ts). */
import type { Lieu } from "../longue/contrat";
import { lieu as terrain } from "./lieux/terrain";
import { lieu as quartier } from "./lieux/quartier";
import { lieu as lycee } from "./lieux/lycee";
import { lieu as campus } from "./lieux/campus";
import { lieu as arene } from "./lieux/arene";
import { lieu as finale } from "./lieux/finale";
import { lieu as olympique } from "./lieux/olympique";
import { lieu as baseball } from "./lieux/baseball";
import { lieu as trophees } from "./lieux/trophees";

export const LIEUX: Lieu[] = [terrain, quartier, lycee, campus, arene, finale, olympique, baseball, trophees];
export const lieuDe = (id: string): Lieu => {
  const l = LIEUX.find((x) => x.id === id);
  if (!l) throw new Error(`Lieu inconnu : « ${id} » (connus : ${LIEUX.map((x) => x.id).join(", ")})`);
  return l;
};
