/** « Dans ce supermarché, un caddie abandonné revient toujours (lot 27 A) » — bande son (SQUELETTE à remplacer par l'agent de monde). */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";

export function sonsSupermarche(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanGen>[], _data: unknown): Son[] {
  return [];
}
