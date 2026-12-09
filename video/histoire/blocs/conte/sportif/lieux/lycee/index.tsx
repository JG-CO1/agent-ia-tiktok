/** Lieu « lycee » (gymnase, couloir, chambre ; scène 1 mots 76 à 158) — voir monde.ts, Decor.tsx, histoire.ts, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeLycee } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsLycee } from "./sons";

export const lieu: Lieu = {
  id: "lycee",
  Monde: ({ e, T, frame, data }) => <MondeLycee e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => (e.ambiance === "cor" ? "#6A7482" : e.ambiance === "chambre" ? "#E6D3AC" : "#E9DFC4"),
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsLycee,
};
