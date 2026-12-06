/** Lieu « atelier » (règle n°3 : ne jamais jeter un verre cassé) — voir monde.ts, Decor.tsx, histoire.ts, persos.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";
import { MondeAtelier, cielAtelier } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsAtelier } from "./sons";

export const lieu: Lieu = {
  id: "atelier",
  Monde: MondeAtelier,
  ciel: cielAtelier,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsAtelier,
};
