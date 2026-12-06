/** Lieu « maison » (règle n°9 : « Ne jamais laisser une lumière allumée dans une maison vide ») — rue abandonnée de nuit, maison familiale, cuisine, lettre. */
import React from "react";
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";
import { MondeMaison } from "./Decor";
import { evenementsMaison, habitantsMaison } from "./persos";
import { sonsMaison } from "./sons";

export const lieu: Lieu = {
  id: "maison",
  Monde: ({ e, T, frame, data }) => <MondeMaison e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => (e.ambiance === "int" ? "#1A1008" : "#0A0E2A"),
  habitants: habitantsMaison,
  evenements: evenementsMaison,
  plans: PLANS,
  sons: sonsMaison,
};
