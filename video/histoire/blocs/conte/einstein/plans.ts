/** Tous les plans de la longue Albert Einstein, triés par (scène, mot). */
import { trier } from "../atelier/longue";
import { PLANS as MUNICH } from "./lieux/munich/plans";
import { PLANS as BERNE } from "./lieux/berne/plans";
import { PLANS as ECLIPSE } from "./lieux/eclipse/plans";
import { PLANS as STAR } from "./lieux/star/plans";
import { PLANS as LETTRE } from "./lieux/lettre/plans";
import { PLANS as LANGUE } from "./lieux/langue/plans";

export const LIEUX_IDS_EINSTEIN = ["munich", "berne", "eclipse", "star", "lettre", "langue"];
export const PLANS = trier(MUNICH, BERNE, ECLIPSE, STAR, LETTRE, LANGUE);
