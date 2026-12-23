/** Tous les plans de la longue Usain Bolt, triés par (scène, mot). */
import { trier } from "../atelier/longue";
import { PLANS as PEKIN } from "./lieux/pekin/plans";
import { PLANS as TRELAWNY } from "./lieux/trelawny/plans";
import { PLANS as KINGSTON } from "./lieux/kingston/plans";
import { PLANS as MILLS } from "./lieux/mills/plans";
import { PLANS as BERLIN } from "./lieux/berlin/plans";
import { PLANS as RELAIS } from "./lieux/relais/plans";

export const LIEUX_IDS_BOLT = ["pekin", "trelawny", "kingston", "mills", "berlin", "relais"];
export const PLANS = trier(PEKIN, TRELAWNY, KINGSTON, MILLS, BERLIN, RELAIS);
