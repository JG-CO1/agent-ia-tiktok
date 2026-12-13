/** Lieu « miami » (vidéo Messi, scène 6 : l'héritage 2023-2026) — voir monde.ts, toile.ts, objets.tsx, poses.ts, histoire.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeMiami, cielMiami } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsMiami } from "./sons";

export const lieu: Lieu = {
  id: "miami",
  Monde: MondeMiami,
  ciel: cielMiami,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsMiami,
};
