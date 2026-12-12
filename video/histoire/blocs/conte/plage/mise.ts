/** « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — préparation : instants RÉELS des mots (piste audio : minutage + décalage), scènes. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesPl } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesPl => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
