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

type MondeLong = { PLANS: PlanLong[]; lieuDe: (id: string) => Pick<Lieu, "Monde" | "ciel">; preparer: (r: RecitBlocs, m: Minutage) => Donnees };
const monde = (PLANS: PlanLong[], Monde: unknown, ciel: unknown): MondeLong => ({ PLANS, lieuDe: () => ({ Monde, ciel }) as Pick<Lieu, "Monde" | "ciel">, preparer: preparerAtelier });
export const MONDES_LONGS: Record<string, MondeLong> = {
  ali: monde(PLANS_ALI, MondeAli, cielAli),
  curie: monde(PLANS_CURIE, MondeCurie, cielCurie),
  zidane: monde(PLANS_ZIDANE, MondeZidane, cielZidane),
  einstein: monde(PLANS_EINSTEIN, MondeEinstein, cielEinstein),
  leonard: monde(PLANS_LEONARD, MondeLeonard, cielLeonard),
};
