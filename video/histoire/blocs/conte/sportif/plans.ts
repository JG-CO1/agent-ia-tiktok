/** Tous les plans de la vidéo « sportifs » (sans React), triés par (scène, mot). */
import type { PlanLongue } from "../longue/contrat";
import { PLANS as terrain } from "./lieux/terrain/plans";
import { PLANS as quartier } from "./lieux/quartier/plans";
import { PLANS as lycee } from "./lieux/lycee/plans";
import { PLANS as campus } from "./lieux/campus/plans";
import { PLANS as arene } from "./lieux/arene/plans";
import { PLANS as finale } from "./lieux/finale/plans";
import { PLANS as olympique } from "./lieux/olympique/plans";
import { PLANS as baseball } from "./lieux/baseball/plans";
import { PLANS as trophees } from "./lieux/trophees/plans";

export const PLANS: PlanLongue[] = [terrain, quartier, lycee, campus, arene, finale, olympique, baseball, trophees]
  .flatMap((l, i) => l.map((p, j) => ({ p, i, j })))
  .sort((a, b) => a.p.scene - b.p.scene || a.p.mot - b.p.mot || a.i - b.i || a.j - b.j)
  .map((x) => x.p);
