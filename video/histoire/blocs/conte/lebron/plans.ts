/** Tous les plans de la vidéo LeBron (sans React), triés par (scène, mot). */
import type { PlanLongue } from "../longue/contrat";
import { PLANS as epoques } from "./lieux/epoques/plans";
import { PLANS as akron } from "./lieux/akron/plans";
import { PLANS as lycee } from "./lieux/lycee/plans";
import { PLANS as draft } from "./lieux/draft/plans";
import { PLANS as cleveland } from "./lieux/cleveland/plans";
import { PLANS as miami } from "./lieux/miami/plans";
import { PLANS as losangeles } from "./lieux/losangeles/plans";
import { PLANS as paris } from "./lieux/paris/plans";
import { PLANS as finale } from "./lieux/finale/plans";

export const PLANS: PlanLongue[] = [epoques, akron, lycee, draft, cleveland, miami, losangeles, paris, finale]
  .flatMap((l, i) => l.map((p, j) => ({ p, i, j })))
  .sort((a, b) => a.p.scene - b.p.scene || a.p.mot - b.p.mot || a.i - b.i || a.j - b.j)
  .map((x) => x.p);
/** Identifiants des lieux (même ordre que lieux.ts), sans React : pour scripts/longue/sons.ts. */
export const LIEUX_IDS_LEBRON = [
  "epoques",
  "akron",
  "lycee",
  "draft",
  "cleveland",
  "miami",
  "losangeles",
  "paris",
  "finale",
];
