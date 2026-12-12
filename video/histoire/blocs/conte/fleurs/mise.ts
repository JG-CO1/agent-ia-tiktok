/** « Règle n°9 » (fleurs) — préparation : instants RÉELS des mots (piste audio) pour l'histoire, les plans et les sons. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesF } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesF => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
