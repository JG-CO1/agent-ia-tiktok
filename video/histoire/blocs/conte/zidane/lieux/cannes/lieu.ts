/** Lieu « cannes » (chapitre 2) : assemblage. Décors dans decor.ts, jeu dans jeu.ts, objets et lumière dans vie.ts, découpage dans coupe.ts. PUR. */
import type { LieuAtelier } from "../../../atelier/longue";
import { ouDe } from "./coupe";
import { fixe } from "./decor";
import { jeu } from "./jeu";
import { effets, lumiere, mobile } from "./vie";

export const LIEU: LieuAtelier = { id: "cannes", ou: ouDe, acteurs: jeu, fixe: (v, d) => fixe(v, d), mobile, effets, lumiere };
