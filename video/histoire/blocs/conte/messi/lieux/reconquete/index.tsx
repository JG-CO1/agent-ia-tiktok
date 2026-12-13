/** Lieu « reconquete » (vidéo Messi, scène 5, mots 0 → 107) : Maracanã 2021, août 2021 (stade vide, casier), Paris, Wembley 2022 — voir monde.ts, histoire.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeReconquete, cielReconquete } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsReconquete } from "./sons";

export const lieu: Lieu = {
  id: "reconquete",
  Monde: MondeReconquete,
  ciel: cielReconquete,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsReconquete,
};
