/** Lieu « draft » (vidéo LeBron, scène 3, mots 0 à 17) — voir histoire.ts, monde.ts, Decor.tsx, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeDraft } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsDraft } from "./sons";

export const lieu: Lieu = {
  id: "draft",
  Monde: ({ e, T, frame, data }) => <MondeDraft e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => e.ciel ?? "#06070A",
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsDraft,
};
