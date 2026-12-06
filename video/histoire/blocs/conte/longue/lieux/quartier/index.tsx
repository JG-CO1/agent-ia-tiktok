/** Lieu « quartier » : rue de petites maisons cubiques, porte rouge, terrain vide, salon qui s'éteint, téléphone (scène 2 : règle n°1). */
import React from "react";
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";
import { MondeQuartier, fondQuartier } from "./Decor";
import { habitants } from "./persos";
import { evenements, type Amb } from "./repere";
import { sons } from "./sons";

export const lieu: Lieu = {
  id: "quartier",
  Monde: ({ e, T, frame, data }) => <MondeQuartier e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => fondQuartier(((e.ambiance as Amb | undefined) ?? "soir") as Amb),
  habitants,
  evenements,
  plans: PLANS,
  sons,
};
