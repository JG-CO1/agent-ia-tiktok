import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, valides } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N } from "./histoire";
export function sonsPull(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), e = E(d);
  musiqueMarque(c, "melancolique", courbeMarque(d.fin, [[e.crie, e.souffle]]), { duck: 0.5 });
  return valides(c.sons);
}
