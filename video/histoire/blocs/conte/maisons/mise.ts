/** « Règle n°16 » (maisons) — préparation : instants RÉELS des mots (piste audio) pour l'histoire, les plans et les sons. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesM } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesM => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
