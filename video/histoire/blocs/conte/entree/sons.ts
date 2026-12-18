/** « Tout le monde a une musique d'entrée… sauf moi (lot 28 C, humour) » — bande son (SQUELETTE à remplacer par l'agent de monde). */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";

export function sonsEntree(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanGen>[], _data: unknown): Son[] {
  return [];
}
