/** Lieu « lycee » (vidéo LeBron, scène 2 entière) — voir histoire.ts, monde.ts, Decor.tsx, toile.ts, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeLycee } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsLycee } from "./sons";

export const lieu: Lieu = {
  id: "lycee",
  Monde: ({ e, T, frame, data }) => <MondeLycee e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => e.ciel ?? "#0B140F",
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsLycee,
};
