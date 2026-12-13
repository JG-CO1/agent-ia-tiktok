/** « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) — préparation : instants RÉELS des mots (piste audio : minutage + décalage). */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { completer, type DonneesA } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesA => completer(preparerConte(r, m, { habitants: () => [], evenements: () => ({}) }), r, m);
