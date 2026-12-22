/** « Personne ne finit ses phrases » — préparation des données : repères [scène][mot] et événements calés sur la voix. */
import { preparerConte } from "../lib";
import type { Minutage, RecitBlocs } from "../../decoupage";
import { completer, type DonneesE } from "./histoire";
export const preparer = (r: RecitBlocs, m: Minutage): DonneesE => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
