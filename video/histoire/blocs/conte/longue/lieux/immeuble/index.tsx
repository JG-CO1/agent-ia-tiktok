/** Lieu « immeuble » (règle n°7, scène indice 7) : couloir aux fresques et appartement blanc. Voir histoire.ts, monde.ts, Decor.tsx, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";
import { MondeImmeuble } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsImmeuble } from "./sons";

export const lieu: Lieu = {
  id: "immeuble",
  Monde: ({ e, T, frame, data }) => <MondeImmeuble e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => e.ciel ?? "#26151F",
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsImmeuble,
};
