/** Lieu « arene » — l'arène de Chicago (générique, rouge et noir) : voir monde.ts, Decor.tsx, histoire.ts, persos.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeArene } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsArene } from "./sons";

export const lieu: Lieu = {
  id: "arene",
  Monde: MondeArene,
  ciel: (e) => e?.ciel ?? "#070B16",
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsArene,
};
