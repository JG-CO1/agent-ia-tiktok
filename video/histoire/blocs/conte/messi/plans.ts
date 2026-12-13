/** Tous les plans de la vidéo Messi (sans React), triés par (scène, mot). */
import type { PlanLongue } from "../longue/contrat";
import { PLANS as epoques } from "./lieux/epoques/plans";
import { PLANS as rosario } from "./lieux/rosario/plans";
import { PLANS as barcelone } from "./lieux/barcelone/plans";
import { PLANS as stade } from "./lieux/stade/plans";
import { PLANS as epreuves } from "./lieux/epreuves/plans";
import { PLANS as reconquete } from "./lieux/reconquete/plans";
import { PLANS as qatar } from "./lieux/qatar/plans";
import { PLANS as miami } from "./lieux/miami/plans";

export const PLANS: PlanLongue[] = [epoques, rosario, barcelone, stade, epreuves, reconquete, qatar, miami]
  .flatMap((l, i) => l.map((p, j) => ({ p, i, j })))
  .sort((a, b) => a.p.scene - b.p.scene || a.p.mot - b.p.mot || a.i - b.i || a.j - b.j)
  .map((x) => x.p);
/** Identifiants des lieux (même ordre que lieux.ts), sans React : pour scripts/longue/sons.ts. */
export const LIEUX_IDS_MESSI = [
  "epoques",
  "rosario",
  "barcelone",
  "stade",
  "epreuves",
  "reconquete",
  "qatar",
  "miami",
];
