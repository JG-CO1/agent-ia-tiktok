/** Tous les plans de la longue Léonard de Vinci, triés par (scène, mot). */
import { trier } from "../atelier/longue";
import { PLANS as VINCI } from "./lieux/vinci/plans";
import { PLANS as MILAN } from "./lieux/milan/plans";
import { PLANS as CENE } from "./lieux/cene/plans";
import { PLANS as VOLER } from "./lieux/voler/plans";
import { PLANS as JOCONDE } from "./lieux/joconde/plans";
import { PLANS as AMBOISE } from "./lieux/amboise/plans";

export const LIEUX_IDS_LEONARD = ["vinci", "milan", "cene", "voler", "joconde", "amboise"];
export const PLANS = trier(VINCI, MILAN, CENE, VOLER, JOCONDE, AMBOISE);
