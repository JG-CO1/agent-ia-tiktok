/** Tous les plans de la vidéo Ronaldo (sans React), triés par (scène, mot). */
import type { PlanLongue } from "../longue/contrat";
import { PLANS as legende } from "./lieux/legende/plans";
import { PLANS as madere } from "./lieux/madere/plans";
import { PLANS as lisbonne } from "./lieux/lisbonne/plans";
import { PLANS as manchester } from "./lieux/manchester/plans";
import { PLANS as madrid } from "./lieux/madrid/plans";
import { PLANS as portugal } from "./lieux/portugal/plans";
import { PLANS as turin } from "./lieux/turin/plans";
import { PLANS as riyad } from "./lieux/riyad/plans";

export const PLANS: PlanLongue[] = [legende, madere, lisbonne, manchester, madrid, portugal, turin, riyad]
  .flatMap((l, i) => l.map((p, j) => ({ p, i, j })))
  .sort((a, b) => a.p.scene - b.p.scene || a.p.mot - b.p.mot || a.i - b.i || a.j - b.j)
  .map((x) => x.p);
/** Identifiants des lieux (même ordre que lieux.ts), sans React : pour scripts/longue/sons.ts. */
export const LIEUX_IDS_RONALDO = ["legende", "madere", "lisbonne", "manchester", "madrid", "portugal", "turin", "riyad"];
