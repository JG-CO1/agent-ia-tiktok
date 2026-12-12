/** « Le commissariat des tickets » (humour) — préparation : instants RÉELS des mots (piste audio), répliques des cinq voix, instants des événements. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesC } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesC => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
