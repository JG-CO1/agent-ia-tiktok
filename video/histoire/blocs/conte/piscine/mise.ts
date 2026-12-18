/** « Dans cette piscine, le couloir 6 » (piscine) — préparation : instants RÉELS des mots (piste audio : minutage + décalage) et répliques. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesP } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesP => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
