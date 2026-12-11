/** « L'écran garde un spectateur » (projection) — préparation : instants RÉELS des mots (piste audio : minutage + décalage), scènes. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesP } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesP => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
