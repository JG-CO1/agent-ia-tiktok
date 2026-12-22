/** Zinédine Zidane : assemblage des six lieux en un seul monde (dessin, physique, lumière). PUR. */
import { assembler } from "../atelier/longue";
import { TEMPS } from "./histoire";
import { LIEU as CASTELLANE } from "./lieux/castellane/lieu";
import { LIEU as CANNES } from "./lieux/cannes/lieu";
import { LIEU as BORDEAUX } from "./lieux/bordeaux/lieu";
import { LIEU as STADE98 } from "./lieux/stade98/lieu";
import { LIEU as GLASGOW } from "./lieux/glasgow/lieu";
import { LIEU as BANC } from "./lieux/banc/lieu";

export const { DEF } = assembler([CASTELLANE, CANNES, BORDEAUX, STADE98, GLASGOW, BANC], TEMPS);
