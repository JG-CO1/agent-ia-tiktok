/** « Dans ce ferry de nuit, le chien noir » (ferry, lot 30 A) — préparation : instants RÉELS des mots (piste audio : minutage + décalage) et répliques. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesF } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesF => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
