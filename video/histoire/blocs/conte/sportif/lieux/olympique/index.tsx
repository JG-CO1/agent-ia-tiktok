/** Lieu « olympique » (Barcelone 1992 : salle de compétition générique, Dream Team en blocs) — voir monde.ts, Decor.tsx, histoire.ts, persos.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeOlympique, cielOlympique } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sons } from "./sons";

export const lieu: Lieu = {
  id: "olympique",
  Monde: MondeOlympique,
  ciel: cielOlympique,
  habitants,
  evenements,
  plans: PLANS,
  sons,
};
