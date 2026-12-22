/** Marie Curie : assemblage des six lieux en un seul monde (dessin, physique, lumière). PUR. */
import { assembler } from "../atelier/longue";
import { TEMPS } from "./histoire";
import { LIEU as VARSOVIE } from "./lieux/varsovie/lieu";
import { LIEU as PARIS } from "./lieux/paris/lieu";
import { LIEU as CABANE } from "./lieux/cabane/lieu";
import { LIEU as NOM } from "./lieux/nom/lieu";
import { LIEU as MONDE } from "./lieux/monde/lieu";
import { LIEU as LUMIERE } from "./lieux/lumiere/lieu";

export const { DEF } = assembler([VARSOVIE, PARIS, CABANE, NOM, MONDE, LUMIERE], TEMPS);
