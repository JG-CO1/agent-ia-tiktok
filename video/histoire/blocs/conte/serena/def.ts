/** Serena Williams : assemblage des six lieux en un seul monde (dessin, physique, lumière). PUR. */
import { assembler } from "../atelier/longue";
import { TEMPS } from "./histoire";
import { LIEU as TELE } from "./lieux/tele/lieu";
import { LIEU as COMPTON } from "./lieux/compton/lieu";
import { LIEU as FLORIDE } from "./lieux/floride/lieu";
import { LIEU as SLAM } from "./lieux/slam/lieu";
import { LIEU as MELBOURNE } from "./lieux/melbourne/lieu";
import { LIEU as BALLE } from "./lieux/balle/lieu";

export const { DEF } = assembler([TELE, COMPTON, FLORIDE, SLAM, MELBOURNE, BALLE], TEMPS);
