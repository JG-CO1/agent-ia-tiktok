/**
 * Lieu « turin » (vidéo Ronaldo, agent C) : scène 5, mots 0 → 112 (la Juventus, 2018-2021).
 * Voir stade.ts, monde.ts, toile.ts, trophees.tsx, poses.ts, pos.ts, jeu.ts, Decor.tsx, plans.ts, sons.ts.
 */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeTurin, cielTurin } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsTurin } from "./sons";

export const lieu: Lieu = {
  id: "turin",
  Monde: MondeTurin,
  ciel: cielTurin,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsTurin,
};
