/** Lieu « madere » (vidéo Ronaldo) : l'aube sur l'île (scène 0), l'enfance à Madère (scène 1) et la conclusion au coucher du soleil (scène 6). */
import type { Lieu } from "../../../longue/contrat";
import { MondeMadere, cielMadere } from "./Decor";
import { evenements, habitants } from "./histoire";
import { PLANS } from "./plans";
import { sonsMadere } from "./sons";

export const lieu: Lieu = {
  id: "madere",
  Monde: MondeMadere,
  ciel: cielMadere,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsMadere,
};
