/** Lieu « terrain » — SQUELETTE à remplacer. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { sons } from "./sons";

export const lieu: Lieu = {
  id: "terrain",
  Monde: () => null,
  ciel: () => "#101826",
  habitants: () => [],
  plans: PLANS,
  sons,
};
