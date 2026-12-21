/** Lieu « legende » (introduction de la vidéo Ronaldo) — voir histoire.ts, monde.ts, Decor.tsx, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeLegende, cielLegende } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsLegende } from "./sons";

export const lieu: Lieu = {
  id: "legende",
  Monde: ({ e, T, frame, data }) => <MondeLegende e={e} T={T} frame={frame} data={data} />,
  ciel: cielLegende,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsLegende,
};
