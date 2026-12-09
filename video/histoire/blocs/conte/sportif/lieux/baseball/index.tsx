/** Lieu « baseball » (Birmingham, 1994) — scène 6, mots 0 à 39. Voir monde.ts, Decor.tsx, histoire.ts, persos.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeBase, cielBase } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsBase } from "./sons";

export const lieu: Lieu = {
  id: "baseball",
  Monde: MondeBase,
  ciel: cielBase,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsBase,
};
