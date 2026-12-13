/** Lieu « rosario » (vidéo Messi) — scène 0 (rue, ombres), scène 1 entière, conclusion de la scène 6. Voir histoire.ts, jeu.ts, monde.ts, Decor.tsx, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeRosario, cielRosario } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsRosario } from "./sons";

export const lieu: Lieu = {
  id: "rosario",
  Monde: ({ e, T, frame, data }) => <MondeRosario e={e} T={T} frame={frame} data={data} />,
  ciel: cielRosario,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsRosario,
};
