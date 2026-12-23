/** Tous les plans de la longue Serena Williams, triés par (scène, mot). */
import { trier } from "../atelier/longue";
import { PLANS as TELE } from "./lieux/tele/plans";
import { PLANS as COMPTON } from "./lieux/compton/plans";
import { PLANS as FLORIDE } from "./lieux/floride/plans";
import { PLANS as SLAM } from "./lieux/slam/plans";
import { PLANS as MELBOURNE } from "./lieux/melbourne/plans";
import { PLANS as BALLE } from "./lieux/balle/plans";

export const LIEUX_IDS_SERENA = ["tele", "compton", "floride", "slam", "melbourne", "balle"];
export const PLANS = trier(TELE, COMPTON, FLORIDE, SLAM, MELBOURNE, BALLE);
