/** Lieu « portugal » (vidéo Ronaldo, agent D) : scène 4 mots 166 → 275 et scène 6 mots 0 → 90 — voir stade.ts, vestiaire.ts, toile.ts, poses.ts, pos.ts, action.ts, jeu.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondePortugal, cielPortugal } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsPortugal } from "./sons";

export const lieu: Lieu = {
  id: "portugal",
  Monde: MondePortugal,
  ciel: cielPortugal,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsPortugal,
};
