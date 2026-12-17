/** « Le lutin a pété un câble » (humour) — préparation : instants RÉELS des mots (piste audio), répliques, instants des événements. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesL } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesL => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
