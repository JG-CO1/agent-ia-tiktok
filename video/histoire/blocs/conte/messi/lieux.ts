/** Registre des lieux de la vidéo « La vie de Lionel Messi racontée façon Roblox » (contrat : ../longue/contrat.ts). */
import type { Lieu } from "../longue/contrat";
import { lieu as epoques } from "./lieux/epoques";
import { lieu as rosario } from "./lieux/rosario";
import { lieu as barcelone } from "./lieux/barcelone";
import { lieu as stade } from "./lieux/stade";
import { lieu as epreuves } from "./lieux/epreuves";
import { lieu as reconquete } from "./lieux/reconquete";
import { lieu as qatar } from "./lieux/qatar";
import { lieu as miami } from "./lieux/miami";

export const LIEUX: Lieu[] = [epoques, rosario, barcelone, stade, epreuves, reconquete, qatar, miami];
export const LIEUX_IDS = LIEUX.map((l) => l.id);
export const lieuDe = (id: string): Lieu => {
  const l = LIEUX.find((x) => x.id === id);
  if (!l) throw new Error(`Lieu inconnu : « ${id} » (connus : ${LIEUX.map((x) => x.id).join(", ")})`);
  return l;
};
