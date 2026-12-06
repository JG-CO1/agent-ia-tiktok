/** Lieu « gare » (règle n°5 : ne jamais prendre le dernier train) — voir monde.ts, Decor.tsx, histoire.ts, persos.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";
import { MondeGare, cielGare } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsGare } from "./sons";

export const lieu: Lieu = {
  id: "gare",
  Monde: MondeGare,
  ciel: cielGare,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsGare,
};
