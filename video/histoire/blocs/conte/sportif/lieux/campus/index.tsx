/** Lieu « campus » (université de Caroline du Nord, 1981-1984) — scène 3, mots 0 à 175. Voir monde.ts, Decor.tsx, histoire.ts, persos.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeCampus, cielCampus } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsCampus } from "./sons";

export const lieu: Lieu = {
  id: "campus",
  Monde: MondeCampus,
  ciel: cielCampus,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsCampus,
};
