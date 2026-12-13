/** Lieu « stade » (vidéo Messi, scène 3 : l'ascension 2005-2021) — voir monde.ts, toile.ts, objets.tsx, poses.ts, histoire.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeStade, cielStade } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsStade } from "./sons";

export const lieu: Lieu = {
  id: "stade",
  Monde: MondeStade,
  ciel: cielStade,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsStade,
};
