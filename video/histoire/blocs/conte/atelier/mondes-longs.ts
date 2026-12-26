/** Registre des vidéos longues du nouveau moteur (atelier + rendu cinéma). Clé = `mise_en_scene` du récit. */
import type { PlanLong } from "./longue";
import type { Lieu } from "../longue/contrat";
import type { Donnees } from "./temps";
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerAtelier } from "./temps";
import { PLANS as PLANS_ALI } from "../ali/plans";
import { Monde as MondeAli, ciel as cielAli } from "../ali/Decor";
import { PLANS as PLANS_CURIE } from "../curie/plans";
import { Monde as MondeCurie, ciel as cielCurie } from "../curie/Decor";
import { PLANS as PLANS_ZIDANE } from "../zidane/plans";
import { Monde as MondeZidane, ciel as cielZidane } from "../zidane/Decor";
import { PLANS as PLANS_EINSTEIN } from "../einstein/plans";
import { Monde as MondeEinstein, ciel as cielEinstein } from "../einstein/Decor";
import { PLANS as PLANS_LEONARD } from "../leonard/plans";
import { Monde as MondeLeonard, ciel as cielLeonard } from "../leonard/Decor";
import { PLANS as PLANS_MOZART } from "../mozart/plans";
import { Monde as MondeMozart, ciel as cielMozart } from "../mozart/Decor";
import { PLANS as PLANS_BOLT } from "../bolt/plans";
import { Monde as MondeBolt, ciel as cielBolt } from "../bolt/Decor";
import { PLANS as PLANS_LONGUEMER } from "../longuemer/plans";
import { Monde as MondeLonguemer, ciel as cielLonguemer } from "../longuemer/Decor";
import { PLANS as PLANS_LONGUECIMETIERE } from "../longuecimetiere/plans";
import { Monde as MondeLonguecimetiere, ciel as cielLonguecimetiere } from "../longuecimetiere/Decor";
import { PLANS_FILM as PLANS_NIVEAU99, PLANS_V2 as PLANS_NIVEAU99V2 } from "../niveau99/plans";
import { Monde as MondeNiveau99, ciel as cielNiveau99 } from "../niveau99/Decor";
import { preparer as preparerNiveau99 } from "../niveau99/mise";
import { PLANS as PLANS_PRENOM } from "../prenom/plans";
import { Monde as MondePrenom, ciel as cielPrenom } from "../prenom/Decor";

type MondeLong = { PLANS: PlanLong[]; lieuDe: (id: string) => Pick<Lieu, "Monde" | "ciel">; preparer: (r: RecitBlocs, m: Minutage) => Donnees };
const monde = (PLANS: PlanLong[], Monde: unknown, ciel: unknown): MondeLong => ({ PLANS, lieuDe: () => ({ Monde, ciel }) as Pick<Lieu, "Monde" | "ciel">, preparer: preparerAtelier });
export const MONDES_LONGS: Record<string, MondeLong> = {
  ali: monde(PLANS_ALI, MondeAli, cielAli),
  curie: monde(PLANS_CURIE, MondeCurie, cielCurie),
  zidane: monde(PLANS_ZIDANE, MondeZidane, cielZidane),
  einstein: monde(PLANS_EINSTEIN, MondeEinstein, cielEinstein),
  leonard: monde(PLANS_LEONARD, MondeLeonard, cielLeonard),
  mozart: monde(PLANS_MOZART, MondeMozart, cielMozart),
  bolt: monde(PLANS_BOLT, MondeBolt, cielBolt),
  longuemer: monde(PLANS_LONGUEMER, MondeLonguemer, cielLonguemer),
  longuecimetiere: monde(PLANS_LONGUECIMETIERE, MondeLonguecimetiere, cielLonguecimetiere),
  niveau99: { ...monde(PLANS_NIVEAU99, MondeNiveau99, cielNiveau99), preparer: preparerNiveau99 },
  niveau99v2: { ...monde(PLANS_NIVEAU99V2, MondeNiveau99, cielNiveau99), preparer: preparerNiveau99 },
  prenom: monde(PLANS_PRENOM, MondePrenom, cielPrenom),
};
