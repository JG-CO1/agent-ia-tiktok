/** « Bakoutoubo » (humour) — préparation : instants RÉELS des mots (piste audio), répliques des voix, occurrences du prénom. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesB } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesB => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
