/** Lieu « place » : grande place ronde d'une ville cubique, dix panneaux de règles, horloge, « notre maison » (scènes 1, 3 et fin de la scène 12). */
import React from "react";
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";
import { MondePlace, fondPlace } from "./Decor";
import { habitants } from "./persos";
import { evenements, ambDe, type Amb } from "./repere";
import { sons } from "./sons";

export const lieu: Lieu = {
  id: "place",
  Monde: ({ e, T, frame, data }) => <MondePlace e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => fondPlace(((e.ambiance as Amb | undefined) ?? "nuit") as Amb),
  habitants,
  evenements,
  plans: PLANS,
  sons,
};
void ambDe;
