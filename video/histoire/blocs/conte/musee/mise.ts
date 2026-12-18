/** « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) — préparation : instants RÉELS des mots (piste audio : minutage + décalage). */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesM } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesM => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
