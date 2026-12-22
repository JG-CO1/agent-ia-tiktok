/** « Règle n°19 : les rires » (lot 34 B) — préparation : instants RÉELS des mots pour l'histoire, les plans et les sons. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesR } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesR => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
