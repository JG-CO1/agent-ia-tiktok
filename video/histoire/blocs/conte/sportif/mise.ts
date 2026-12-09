/** Branchement de la vidéo « sportifs » sur le moteur : données (personnages de tous les lieux), sons. */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import { preparerConte, type DonneesConte } from "../lib";
import type { PlanLongue } from "../longue/contrat";
import { LIEUX } from "./lieux";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesConte =>
  preparerConte(r, m, {
    habitants: (mot) => LIEUX.flatMap((l) => l.habitants(mot)),
    evenements: (mot) => Object.assign({}, ...LIEUX.map((l) => l.evenements?.(mot) ?? {})),
  });

export function sonsSportif(r: RecitBlocs, m: Minutage, plans: PlanMinute<PlanLongue>[], data: DonneesConte) {
  return LIEUX.flatMap((l) => l.sons(r, m, plans.filter((p) => p.def.lieu === l.id), data));
}
