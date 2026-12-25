/** Bruitages du lieu « promenade » : EN ATTENTE (à remplacer). Contrat : `sons(recit, minutage, plans, data): Son[]`, limités à ses passages, aucun mot, aucune musique. */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
export function sons(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanGen>[], _data: unknown): Son[] { return []; }
