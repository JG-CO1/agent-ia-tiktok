/** Branchement de « rococo » sur le moteur : événements calés sur les mots, acteurs, répliques (qui parle quand) et mots du minutage. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { acteurs, evenements, type DonneesR, type Rep } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesR => {
  const base = preparerConte(r, m, { habitants: () => [], evenements });
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  return { ...base, defs: acteurs(base.mot), rep, mots: m.mots } as unknown as DonneesR;
};
