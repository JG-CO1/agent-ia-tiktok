/** Lieu « quartier » (Brooklyn puis Wilmington, scène 1 mots 0 à 75) — voir monde.ts, Decor.tsx, histoire.ts, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeQuartier } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsQuartier } from "./sons";

export const lieu: Lieu = {
  id: "quartier",
  Monde: ({ e, T, frame, data }) => <MondeQuartier e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => (e.ambiance === "wilm" ? "#A8CBEA" : "#E5A3B4"),
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsQuartier,
};
