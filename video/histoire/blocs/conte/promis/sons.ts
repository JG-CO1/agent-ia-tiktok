/** « Règle n°21 » (promis) — bande son. */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, valides } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { N } from "./histoire";
export function sonsPromis(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d);
  musiqueMarque(c, "melancolique", courbeMarque(d.fin, []), { duck: 0.5 });
  return valides(c.sons);
}
