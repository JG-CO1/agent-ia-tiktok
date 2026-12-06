/** Tous les plans de la vidéo longue (sans React), triés par (scène, mot). */
import type { PlanLongue } from "./contrat";
import { PLANS as place } from "./lieux/place/plans";
import { PLANS as quartier } from "./lieux/quartier/plans";
import { PLANS as atelier } from "./lieux/atelier/plans";
import { PLANS as cantine } from "./lieux/cantine/plans";
import { PLANS as gare } from "./lieux/gare/plans";
import { PLANS as theatre } from "./lieux/theatre/plans";
import { PLANS as immeuble } from "./lieux/immeuble/plans";
import { PLANS as cour } from "./lieux/cour/plans";
import { PLANS as maison } from "./lieux/maison/plans";
import { PLANS as chambre } from "./lieux/chambre/plans";

export const PLANS: PlanLongue[] = [place, quartier, atelier, cantine, gare, theatre, immeuble, cour, maison, chambre]
  .flatMap((l, i) => l.map((p, j) => ({ p, i, j })))
  .sort((a, b) => a.p.scene - b.p.scene || a.p.mot - b.p.mot || a.i - b.i || a.j - b.j)
  .map((x) => x.p);
