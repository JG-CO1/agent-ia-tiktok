/** Registre des lieux de la vidéo « La vie de Cristiano Ronaldo racontée façon Roblox » (contrat : ../longue/contrat.ts). */
import type { Lieu } from "../longue/contrat";
import { lieu as legende } from "./lieux/legende";
import { lieu as madere } from "./lieux/madere";
import { lieu as lisbonne } from "./lieux/lisbonne";
import { lieu as manchester } from "./lieux/manchester";
import { lieu as madrid } from "./lieux/madrid";
import { lieu as portugal } from "./lieux/portugal";
import { lieu as turin } from "./lieux/turin";
import { lieu as riyad } from "./lieux/riyad";

export const LIEUX: Lieu[] = [legende, madere, lisbonne, manchester, madrid, portugal, turin, riyad];
export const LIEUX_IDS = LIEUX.map((l) => l.id);
export const lieuDe = (id: string): Lieu => {
  const l = LIEUX.find((x) => x.id === id);
  if (!l) throw new Error(`Lieu inconnu : « ${id} » (connus : ${LIEUX.map((x) => x.id).join(", ")})`);
  return l;
};
