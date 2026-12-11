/** Lieu « losangeles » (vidéo LeBron, scène 6) — voir histoire.ts, monde.ts, toile.ts, Decor.tsx, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeLosAngeles, cielLosAngeles } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsLosangeles } from "./sons";

export const lieu: Lieu = {
  id: "losangeles",
  Monde: ({ e, T, frame, data }) => <MondeLosAngeles e={e} T={T} frame={frame} data={data} />,
  ciel: cielLosAngeles,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsLosangeles,
};
