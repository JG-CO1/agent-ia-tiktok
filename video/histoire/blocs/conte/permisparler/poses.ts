/**
 * « Il faut un PERMIS POUR PARLER dans cette ville » (humour) — poses des personnages. Fichier PUR (maths seulement).
 * Squelette en blocs (≈ 2,75 u, bassin à 0,95) et outils du monde « bakoutoubo » (mêmes conventions) :
 * membre = [x, z, pli] ; x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral ; pli = coude (< 0 vers l'avant) ou genou (> 0 vers l'arrière).
 */
import { HANCHE, PI, alea, borne, centreTete, fen, k01, lisse, mel, mixM, pt, squelette, tr, type M4, type Mb, type Pose, type V3 } from "../bakoutoubo/poses";
import { repereMain } from "../radar/poses";

export { HANCHE, PI, alea, borne, centreTete, fen, k01, lisse, mel, mixM, pt, squelette, tr, repereMain };
export type { M4, Mb, Pose, V3 };
