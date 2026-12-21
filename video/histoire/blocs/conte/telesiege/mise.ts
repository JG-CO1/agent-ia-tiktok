/** « La voix du télésiège n°9 » (telesiege, lot 32 A) — préparation des données (mots, répliques, course du câble). */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage) => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
