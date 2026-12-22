/** Tous les plans de la longue Muhammad Ali, triés par (scène, mot). */
import { trier } from "../atelier/longue";
import { PLANS as KINSHASA } from "./lieux/kinshasa/plans";
import { PLANS as RINGS } from "./lieux/rings/plans";
import { PLANS as LOUISVILLE } from "./lieux/louisville/plans";
import { PLANS as VOYAGE } from "./lieux/voyage/plans";
import { PLANS as EPREUVES } from "./lieux/epreuves/plans";

export const LIEUX_IDS_ALI = ["kinshasa", "rings", "louisville", "voyage", "epreuves"];
export const PLANS = trier(KINSHASA, RINGS, LOUISVILLE, VOYAGE, EPREUVES);
