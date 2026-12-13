/** « Règle n°10 » (prenommere) — préparation : instants RÉELS des mots (piste audio) pour l'histoire, les plans et les sons. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesP } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesP => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
