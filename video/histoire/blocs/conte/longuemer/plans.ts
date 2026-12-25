/** Longuemer — tous les plans, dans l'ordre du récit. `LIEUX_IDS_LONGUEMER` : l'ordre des lieux pour les bruitages. PUR. */
import { trier } from "../atelier/longue";
import { PLANS as DUNE } from "./lieux/dune/plans";
import { PLANS as FLAQUE } from "./lieux/flaque/plans";
import { PLANS as PLACE } from "./lieux/place/plans";
import { PLANS as PONTON } from "./lieux/ponton/plans";
import { PLANS as PROMENADE } from "./lieux/promenade/plans";
import { PLANS as ROCHERS } from "./lieux/rochers/plans";

export const LIEUX_IDS_LONGUEMER = ["promenade", "place", "ponton", "rochers", "flaque", "dune"];
export const PLANS = trier(PROMENADE, PLACE, PONTON, ROCHERS, FLAQUE, DUNE);
