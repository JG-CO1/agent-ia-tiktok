/** « Le contrôle technique des excuses » (humour) — préparation : événements calés sur les mots (et sur la FIN des répliques pour les tampons), répliques des voix. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { evenements, type DonneesE, type Rep } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesE => {
  const base = preparerConte(r, m, { habitants: () => [], evenements: (mot) => evenements(mot, m) });
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  return { ...base, rep, mots: m.mots } as DonneesE;
};
