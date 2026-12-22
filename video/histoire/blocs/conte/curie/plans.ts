/** Tous les plans de la longue Marie Curie, triés par (scène, mot). */
import { trier } from "../atelier/longue";
import { PLANS as VARSOVIE } from "./lieux/varsovie/plans";
import { PLANS as PARIS } from "./lieux/paris/plans";
import { PLANS as CABANE } from "./lieux/cabane/plans";
import { PLANS as NOM } from "./lieux/nom/plans";
import { PLANS as MONDE } from "./lieux/monde/plans";
import { PLANS as LUMIERE } from "./lieux/lumiere/plans";

export const LIEUX_IDS_CURIE = ["varsovie", "paris", "cabane", "nom", "monde", "lumiere"];
export const PLANS = trier(VARSOVIE, PARIS, CABANE, NOM, MONDE, LUMIERE);
