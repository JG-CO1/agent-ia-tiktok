/** « Règle n°34 » (regle-attendre) — composant du monde (lumière, décor, acteurs, effets) : tout vient de `def.ts`. */
import { creerMonde } from "../atelier/Scene";
import { DEF } from "./def";
export const ATTENDRE = creerMonde(DEF);
