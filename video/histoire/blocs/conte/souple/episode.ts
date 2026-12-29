/** LE DERNIER PRÉNOM, épisode 1 : toutes les scènes, dans l'ordre. */
import type { SceneJouee } from "./moteur";
import { PHASE2 } from "./phase2";
import { S1, S2, S3 } from "./dialogues";
export const SCENES: Record<string, SceneJouee> = { s1: S1, s2: S2, phase2: PHASE2, s3: S3 };
