/** Lieu « trophees » (draft 1984, salle des trophées, palmarès, Hall of Fame 2009, héritage, question finale) — voir monde.ts, toile.ts, histoire.ts, persos.tsx, tir.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeTrophees, cielTrophees } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sons } from "./sons";

export const lieu: Lieu = {
  id: "trophees",
  Monde: MondeTrophees,
  ciel: cielTrophees,
  habitants,
  evenements,
  plans: PLANS,
  sons,
};
