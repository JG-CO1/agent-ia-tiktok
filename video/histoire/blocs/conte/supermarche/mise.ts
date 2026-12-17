/** « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) — préparation : instants RÉELS des mots (piste audio : minutage + décalage). */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesS } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesS => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
