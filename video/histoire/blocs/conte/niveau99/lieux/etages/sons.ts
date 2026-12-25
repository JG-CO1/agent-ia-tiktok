/** Bruitages du lieu « etages » — en attente. UNE seule fonction exportée (sons), pour les deux vidéos (`film(d)`). */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
export function sons(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanGen>[], _data: unknown): Son[] {
  return [];
}
