/** Lieu « barcelone » (vidéo Messi, scène 2) : océan, essai, match de jeunes, serviette, La Masia, progression, débuts — voir monde.ts, stade.ts, histoire.ts, Decor.tsx, plans.ts, sons.ts. */
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeBarcelone, cielBarcelone } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsBarcelone } from "./sons";

export const lieu: Lieu = {
  id: "barcelone",
  Monde: MondeBarcelone,
  ciel: cielBarcelone,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsBarcelone,
};
