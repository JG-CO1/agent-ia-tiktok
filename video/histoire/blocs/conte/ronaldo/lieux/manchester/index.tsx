/**
 * Lieu « manchester » (vidéo Ronaldo, agent C) : fin de la scène 2 (arrivée en Angleterre), scène 3 entière (2005, l'ascension, Moscou 2008,
 * la sphère dorée, le départ) et scène 5 mots 113 → 153 (retour de 2021, départ de novembre 2022).
 * Voir stade.ts, monde.ts, toile.ts, trophees.tsx, poses.ts, pos.ts, jeu.ts, Decor.tsx, plans.ts, sons.ts.
 */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeManchester, cielManchester } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsManchester } from "./sons";

export const lieu: Lieu = {
  id: "manchester",
  Monde: MondeManchester,
  ciel: cielManchester,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsManchester,
};
