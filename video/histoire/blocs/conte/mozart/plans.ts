/** Tous les plans de la longue Mozart, triés par (scène, mot). */
import { trier } from "../atelier/longue";
import { PLANS as SALZBOURG } from "./lieux/salzbourg/plans";
import { PLANS as ROME } from "./lieux/rome/plans";
import { PLANS as COLLOREDO } from "./lieux/colloredo/plans";
import { PLANS as VIENNE } from "./lieux/vienne/plans";
import { PLANS as PRAGUE } from "./lieux/prague/plans";
import { PLANS as REQUIEM } from "./lieux/requiem/plans";

export const LIEUX_IDS_MOZART = ["salzbourg", "rome", "colloredo", "vienne", "prague", "requiem"];
export const PLANS = trier(SALZBOURG, ROME, COLLOREDO, VIENNE, PRAGUE, REQUIEM);
