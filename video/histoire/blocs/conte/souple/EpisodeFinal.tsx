/** LE DERNIER PRÉNOM — épisode 6. Pour l'instant : le grand combat seul (les voix arrivent après le 14 janvier). */
import paroles from "../../../../public/mouvement/paroles-final.json";
import { episode } from "./Episode";
import { DUREE_COMBAT, ORDRE_FINAL, SCENES_FINAL } from "./final";
export const DUREE_FINAL = DUREE_COMBAT;
export const EpisodeFinal = episode({ mots: paroles.mots as never, scenes: SCENES_FINAL, ordre: ORDRE_FINAL, rew: [999, 999], carton: "" });
