/** LE DERNIER PRÉNOM — épisode 3 « Quatre coups ». Scènes : quatre.ts. */
import paroles from "../../../../public/mouvement/paroles-quatre.json";
import { episode } from "./Episode";
import { ORDRE_QUATRE, SCENES_QUATRE } from "./quatre";
const Q = paroles.reperes;
export const DUREE_QUATRE = paroles.duree;
export const EpisodeQuatre = episode({ mots: paroles.mots as never, scenes: SCENES_QUATRE, ordre: ORDRE_QUATRE, rew: [Q.rew, Q.passe], stop: 0.75, carton: "Vingt-quatre jours plus tôt" });
