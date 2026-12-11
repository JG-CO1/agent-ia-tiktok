/** « Le radar piéton » (humour) — préparation : instants RÉELS des mots (piste audio), répliques des trois voix, instants des événements. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesR } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesR => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
