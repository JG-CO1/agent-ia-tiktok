/** Lieu « cour » (règle n°8, scène indice 8) : cour pavée au soleil couchant, ombres. Voir histoire.ts, monde.ts, Decor.tsx, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";
import { MondeCour } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsCour } from "./sons";

export const lieu: Lieu = {
  id: "cour",
  Monde: ({ e, T, frame, data }) => <MondeCour e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => e.ciel ?? "#D6805A",
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsCour,
};
