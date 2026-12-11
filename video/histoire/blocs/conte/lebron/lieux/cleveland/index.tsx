/** Lieu « cleveland » (vidéo LeBron) — l'arène bordeaux / or / acier et la ville d'hiver (lac, ponts d'acier) : voir monde.ts, ville.ts, Decor.tsx, histoire.ts, persos.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeCleveland } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsCleveland } from "./sons";

export const lieu: Lieu = {
  id: "cleveland",
  Monde: MondeCleveland,
  ciel: (e) => e?.ciel ?? "#0A0A12",
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsCleveland,
};
