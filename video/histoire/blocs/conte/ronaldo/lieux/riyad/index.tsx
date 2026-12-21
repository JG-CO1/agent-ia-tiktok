/** Lieu « riyad » (vidéo Ronaldo, agent D) : scène 5 mots 154 → 206 et scène 6 mots 91 → 150 — voir stade.ts, avion.ts, toile.ts, poses.ts, pos.ts, action.ts, jeu.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeRiyad, cielRiyad } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsRiyad } from "./sons";

export const lieu: Lieu = {
  id: "riyad",
  Monde: MondeRiyad,
  ciel: cielRiyad,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsRiyad,
};
