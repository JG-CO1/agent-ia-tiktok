/** Lieu « terrain » (introduction de nuit ; aube du chapitre 1) — voir monde.ts, Decor.tsx, histoire.ts, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeTerrain } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsTerrain } from "./sons";

export const lieu: Lieu = {
  id: "terrain",
  Monde: ({ e, T, frame, data }) => <MondeTerrain e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => (e.ambiance === "aube" ? "#F6C48C" : "#08142E"),
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsTerrain,
};
