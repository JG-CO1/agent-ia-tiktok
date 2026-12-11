/** Lieu « miami » (vidéo LeBron) : 2010-2013, « The Decision », la réaction à Cleveland, Miami, 2011, les titres 2012 et 2013 — voir monde.ts, toile.ts, poses.ts, jeu.ts, histoire.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeMiami, cielMiami } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsMiami } from "./sons";

export const lieu: Lieu = {
  id: "miami",
  Monde: MondeMiami,
  ciel: cielMiami,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsMiami,
};
