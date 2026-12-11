/** Lieu « finale » (vidéo LeBron) : finale NBA 2016, septième match, le contre décisif et le premier titre — voir monde.ts, toile.ts, poses.ts, jeu.ts, histoire.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeFinale, cielFinale } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsFinale } from "./sons";

export const lieu: Lieu = {
  id: "finale",
  Monde: MondeFinale,
  ciel: cielFinale,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsFinale,
};
