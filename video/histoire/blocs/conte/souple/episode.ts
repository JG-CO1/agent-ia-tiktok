/** LE DERNIER PRÉNOM, épisode 1 : toutes les scènes, dans l'ordre. */
import type { SceneJouee } from "./moteur";
import { PHASE2 } from "./phase2";
import { S1, S2, S3 } from "./dialogues";
import { D0, D1, D2, POV, R1, R2 } from "./volet";
export const SCENES: Record<string, SceneJouee> = { s1: S1, s2: S2, phase2: PHASE2, s3: S3, d0: D0, r1: R1, r2: R2, r2b: R2, pov: POV, d1: D1, d2: D2 };
