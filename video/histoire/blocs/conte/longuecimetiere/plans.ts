/** Longue « le cimetière » : tous les plans des cinq lieux, dans l'ordre du récit. */
import { trier } from "../atelier/longue";
import { PLANS as COLLINE } from "./lieux/colline/plans";
import { PLANS as ENTERREMENT } from "./lieux/enterrement/plans";
import { PLANS as MAISON } from "./lieux/maison/plans";
import { PLANS as NUIT } from "./lieux/nuit/plans";
import { PLANS as RETOUR } from "./lieux/retour/plans";

export const LIEUX_IDS_LONGUECIMETIERE = ["colline", "maison", "enterrement", "nuit", "retour"];
export const PLANS = trier(COLLINE, MAISON, ENTERREMENT, NUIT, RETOUR);
