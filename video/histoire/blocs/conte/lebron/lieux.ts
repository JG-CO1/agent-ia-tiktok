/** Registre des lieux de la vidéo « La vie de LeBron James racontée façon Roblox » (contrat : ../longue/contrat.ts). */
import type { Lieu } from "../longue/contrat";
import { lieu as epoques } from "./lieux/epoques";
import { lieu as akron } from "./lieux/akron";
import { lieu as lycee } from "./lieux/lycee";
import { lieu as draft } from "./lieux/draft";
import { lieu as cleveland } from "./lieux/cleveland";
import { lieu as miami } from "./lieux/miami";
import { lieu as losangeles } from "./lieux/losangeles";
import { lieu as paris } from "./lieux/paris";
import { lieu as finale } from "./lieux/finale";

export const LIEUX: Lieu[] = [epoques, akron, lycee, draft, cleveland, miami, losangeles, paris, finale];
export const LIEUX_IDS = LIEUX.map((l) => l.id);
export const lieuDe = (id: string): Lieu => {
  const l = LIEUX.find((x) => x.id === id);
  if (!l) throw new Error(`Lieu inconnu : « ${id} » (connus : ${LIEUX.map((x) => x.id).join(", ")})`);
  return l;
};
