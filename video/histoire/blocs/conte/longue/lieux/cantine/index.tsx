/** Lieu « cantine » (règle n°4 : ne jamais s'asseoir à une table avec une place vide) — voir monde.ts, Decor.tsx, histoire.ts, persos.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";
import { MondeCantine, cielCantine } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsCantine } from "./sons";

export const lieu: Lieu = {
  id: "cantine",
  Monde: MondeCantine,
  ciel: cielCantine,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsCantine,
};
