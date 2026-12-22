/** « Règle n°18 : la chaise vide » (chaise) — préparation : instants RÉELS des mots pour l'histoire, les plans et les sons. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesC } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesC => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
