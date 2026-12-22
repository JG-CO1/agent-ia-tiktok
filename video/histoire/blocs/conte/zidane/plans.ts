/** Tous les plans de la longue Zinédine Zidane, triés par (scène, mot). */
import { trier } from "../atelier/longue";
import { PLANS as CASTELLANE } from "./lieux/castellane/plans";
import { PLANS as CANNES } from "./lieux/cannes/plans";
import { PLANS as BORDEAUX } from "./lieux/bordeaux/plans";
import { PLANS as STADE98 } from "./lieux/stade98/plans";
import { PLANS as GLASGOW } from "./lieux/glasgow/plans";
import { PLANS as BANC } from "./lieux/banc/plans";

export const LIEUX_IDS_ZIDANE = ["castellane", "cannes", "bordeaux", "stade98", "glasgow", "banc"];
export const PLANS = trier(CASTELLANE, CANNES, BORDEAUX, STADE98, GLASGOW, BANC);
