/** « Règle n°12 : chacun doit tenir son ombre en laisse (lot 27 B) » — préparation (SQUELETTE à remplacer par l'agent de monde). */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";

export const preparer = (r: RecitBlocs, m: Minutage) => preparerConte(r, m, { habitants: () => [], evenements: () => ({}) });
