/** Lieu « chambre » : la chambre d'enfant abandonnée (règle n°10, puis la dernière lettre — mots 0 à 130 de la conclusion). */
import React from "react";
import type { Lieu } from "../../contrat";
import { MondeChambre } from "./Decor";
import { evenementsChambre, habitantsChambre } from "./persos";
import { PLANS } from "./plans";
import { sonsChambre } from "./sons";

export const lieu: Lieu = {
  id: "chambre",
  Monde: ({ e, T, frame, data }) => <MondeChambre e={e} T={T} frame={frame} data={data} />,
  ciel: () => "#1A0F08",
  habitants: habitantsChambre,
  evenements: evenementsChambre,
  plans: PLANS,
  sons: sonsChambre,
};
