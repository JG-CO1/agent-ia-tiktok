/** LE DERNIER PRÉNOM — épisode 5 « Chez Minuit ». Scènes : vitre.ts. */
import paroles from "../../../../public/mouvement/paroles-vitre.json";
import { episode } from "./Episode";
import { ORDRE_VITRE, SCENES_VITRE } from "./vitre";
const Q = paroles.reperes;
export const DUREE_VITRE = paroles.duree;
export const EpisodeVitre = episode({ mots: paroles.mots as never, scenes: SCENES_VITRE, ordre: ORDRE_VITRE, rew: [Q.rew, Q.passe], stop: 1.35, carton: "Une heure plus tôt" });
