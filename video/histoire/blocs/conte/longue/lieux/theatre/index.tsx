/** Lieu « theatre » (règle n°6, scène indice 6) : théâtre municipal abandonné, une seule ampoule. Voir histoire.ts, monde.ts, Decor.tsx, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";
import { MondeTheatre } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsTheatre } from "./sons";

export const lieu: Lieu = {
  id: "theatre",
  Monde: ({ e, T, frame, data }) => <MondeTheatre e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => e.ciel ?? "#0E0508",
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsTheatre,
};
