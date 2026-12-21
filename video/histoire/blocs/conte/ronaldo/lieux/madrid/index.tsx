/** Lieu « madrid » (vidéo Ronaldo, scène 4, mots 0 → 165) — voir briques.ts, toile.ts, objets.tsx, poses.ts, histoire.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeMadrid, cielMadrid } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsMadrid } from "./sons";

export const lieu: Lieu = {
  id: "madrid",
  Monde: MondeMadrid,
  ciel: cielMadrid,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsMadrid,
};
