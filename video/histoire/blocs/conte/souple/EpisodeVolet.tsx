/** LE DERNIER PRÉNOM — épisode 1 « Le volet ». Scènes : volet.ts. */
import paroles from "../../../../public/mouvement/paroles-volet.json";
import { episode } from "./Episode";
import { REW, SCENES_VOLET, VOLET } from "./volet";
export const DUREE_VOLET = paroles.duree;
export const EpisodeVolet = episode({ mots: paroles.mots, scenes: SCENES_VOLET, ordre: VOLET, rew: REW, carton: "Dix minutes plus tôt" });
