/** « Dans cette patinoire… » (patinoire, lot 33 A) — préparation des données (mots réels, répliques). */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage) => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
