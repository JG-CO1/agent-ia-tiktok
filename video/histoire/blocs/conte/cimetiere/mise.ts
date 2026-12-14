/** « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) — préparation : instants RÉELS des mots (piste audio : minutage + décalage). */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesC } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesC => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
