/** Lieu « epoques » (introduction de la vidéo LeBron) — voir histoire.ts, monde.ts, Decor.tsx, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeEpoques, cielEpoques } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsEpoques } from "./sons";

export const lieu: Lieu = {
  id: "epoques",
  Monde: ({ e, T, frame, data }) => <MondeEpoques e={e} T={T} frame={frame} data={data} />,
  ciel: cielEpoques,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsEpoques,
};
