/** « Tout le monde a une musique d'entrée… sauf moi ! » (humour) — préparation : instants RÉELS des mots (piste audio), répliques, trous entre répliques, instants des gags. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesE } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesE => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
