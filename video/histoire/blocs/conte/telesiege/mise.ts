/** « La voix du télésiège n°9 (lot 32 A) » — préparation (SQUELETTE à remplacer par l'agent de monde). */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";

export const preparer = (r: RecitBlocs, m: Minutage) => preparerConte(r, m, { habitants: () => [], evenements: () => ({}) });
