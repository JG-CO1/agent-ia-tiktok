/** « Bakoutoubo » (humour) — préparation : événements calés sur les mots, répliques des voix. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte, type DonneesConte } from "../lib";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesB = DonneesConte & { rep: Rep[]; mots: Minutage["mots"] };
export const preparer = (r: RecitBlocs, m: Minutage): DonneesB => {
  const base = preparerConte(r, m, { habitants: () => [], evenements: () => ({}) });
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  return { ...base, rep, mots: m.mots } as DonneesB;
};
