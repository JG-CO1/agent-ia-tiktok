/** « Garantie » — bande son (provisoire : musique de marque seule). */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, valides } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { N } from "./histoire";
export function sonsGarantie(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d); musiqueMarque(c, "rapide", courbeMarque(d.fin, []), { duck: 0.5 });
  return valides(c.sons);
}
