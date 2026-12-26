/** NIVEAU 99 — tous les plans, dans l'ordre du récit : le film (16:9) et le Short n°1 (vertical). `LIEUX_IDS_NIVEAU99` : l'ordre des lieux pour les bruitages. PUR. */
import { trier } from "../atelier/longue";
import { declarerPlans } from "./doux";
import * as BAKO from "./lieux/bako/plans";
import * as BORNE from "./lieux/borne/plans";
import * as ETAGES from "./lieux/etages/plans";
import * as MAISON from "./lieux/maison/plans";
import * as RUE from "./lieux/rue/plans";
import * as SOMMET from "./lieux/sommet/plans";

const L = [MAISON, BORNE, RUE, BAKO, ETAGES, SOMMET];
export const LIEUX_IDS_NIVEAU99 = ["maison", "borne", "rue", "bako", "etages", "sommet"];
export const PLANS_FILM = trier(...L.map((x) => x.FILM));
export const PLANS_EP1 = trier(...L.map((x) => x.EP1));
/** Version 2 (docs/NIVEAU-99-COMBATS.md) : les combats rouverts. */
export const PLANS_V2 = trier(...L.map((x) => (x as { V2?: typeof x.FILM }).V2 ?? x.FILM));
declarerPlans("v2", PLANS_V2); declarerPlans("film", PLANS_FILM); declarerPlans("ep1", PLANS_EP1); // les coupes, pour les raccords de `doux.ts`
