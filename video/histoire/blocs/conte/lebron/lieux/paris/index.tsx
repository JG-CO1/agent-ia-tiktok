/** Lieu « paris » (vidéo LeBron, scène 6, mots 175 à 197) — voir histoire.ts, monde.ts, Decor.tsx, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeParis } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsParis } from "./sons";

export const lieu: Lieu = {
  id: "paris",
  Monde: ({ e, T, frame, data }) => <MondeParis e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => e.ciel ?? "#0A1330",
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsParis,
};
