/** Lieu « quartier » : SQUELETTE vide, à remplacer par le décor réel (voir ../../contrat.ts). */
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";

export const lieu: Lieu = {
  id: "quartier",
  Monde: () => null,
  ciel: () => "#0B1030",
  habitants: () => [],
  plans: PLANS,
  sons: () => [],
};
