/** Albert Einstein : assemblage des six lieux en un seul monde (dessin, physique, lumière). PUR. */
import { assembler } from "../atelier/longue";
import { TEMPS } from "./histoire";
import { LIEU as MUNICH } from "./lieux/munich/lieu";
import { LIEU as BERNE } from "./lieux/berne/lieu";
import { LIEU as ECLIPSE } from "./lieux/eclipse/lieu";
import { LIEU as STAR } from "./lieux/star/lieu";
import { LIEU as LETTRE } from "./lieux/lettre/lieu";
import { LIEU as LANGUE } from "./lieux/langue/lieu";

export const { DEF } = assembler([MUNICH, BERNE, ECLIPSE, STAR, LETTRE, LANGUE], TEMPS);
