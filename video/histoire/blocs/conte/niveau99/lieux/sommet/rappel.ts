/**
 * Version 2 — « La quatrième seconde, j'l'ai pas prise. J'l'ai donnée. » : on revoit le poing qui s'arrête à un doigt (plan CD-58), un peu au ralenti, puis Nino relève la tête vers lui.
 * `rejoue(d, T)` : pendant ce rappel, tout le lieu joue l'instant du combat. Fichier à part : plans.ts et lieu.ts s'en servent tous les deux.
 */
import { t, trou, type Donnees } from "../../commun";
import { D } from "./duel";

/** x : début après « ans. » (4, 145) ; d : durée ; entre : où l'on entre dans CD-58 ; v : vitesse. */
export const RAPPEL = { x: 0.6, d: 2.46, entre: 0.12, v: 0.52 };
/** Le début du plan CD-58, dans le film. */
export const debut58 = (d: Donnees): number => D(d).f0 + 35.14;
export const debR = (d: Donnees): number => (trou(d, "donnee")[0] < Infinity ? t(d, 4, 145) - 0.13 + RAPPEL.x : Infinity);
export function rejoue(d: Donnees, T: number): number { const u = T - debR(d); return u >= -1e-3 && u < RAPPEL.d - 1e-3 ? debut58(d) + RAPPEL.entre + RAPPEL.v * u : T; }
