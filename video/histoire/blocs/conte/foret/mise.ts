/** « Dans cette forêt, il est interdit de parler à voix haute » (foret, lot 31 A) — préparation des données (mots, répliques). */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage) => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
