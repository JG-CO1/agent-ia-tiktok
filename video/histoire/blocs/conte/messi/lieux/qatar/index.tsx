/** Lieu « qatar » (vidéo Messi, agent D) : scène 5 mots 108 → 265, la Coupe du monde 2022 — voir stade.ts, toile.ts, poses.ts, pos.ts, jeu.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeQatar, cielQatar } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsQatar } from "./sons";

export const lieu: Lieu = {
  id: "qatar",
  Monde: MondeQatar,
  ciel: cielQatar,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsQatar,
};
