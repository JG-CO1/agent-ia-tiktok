/** Lieu « epreuves » (vidéo Messi, agent D) : scène 4, les finales perdues sous la pluie — voir stade.ts, toile.ts, poses.ts, pos.ts, jeu.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeEpreuves, cielEpreuves } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsEpreuves } from "./sons";

export const lieu: Lieu = {
  id: "epreuves",
  Monde: MondeEpreuves,
  ciel: cielEpreuves,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsEpreuves,
};
