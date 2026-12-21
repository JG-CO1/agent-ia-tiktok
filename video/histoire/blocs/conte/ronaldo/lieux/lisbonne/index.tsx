/** Lieu « lisbonne » (vidéo Ronaldo, scène 2, mots 0 → 145) — voir monde.ts, briques.ts, toile.ts, poses.ts, histoire.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeLisbonne, cielLisbonne } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsLisbonne } from "./sons";

export const lieu: Lieu = {
  id: "lisbonne",
  Monde: MondeLisbonne,
  ciel: cielLisbonne,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsLisbonne,
};
