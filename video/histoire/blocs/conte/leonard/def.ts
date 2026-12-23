/** Léonard de Vinci : assemblage des six lieux en un seul monde (dessin, physique, lumière). PUR. */
import { assembler } from "../atelier/longue";
import { TEMPS } from "./histoire";
import { LIEU as VINCI } from "./lieux/vinci/lieu";
import { LIEU as MILAN } from "./lieux/milan/lieu";
import { LIEU as CENE } from "./lieux/cene/lieu";
import { LIEU as VOLER } from "./lieux/voler/lieu";
import { LIEU as JOCONDE } from "./lieux/joconde/lieu";
import { LIEU as AMBOISE } from "./lieux/amboise/lieu";

export const { DEF } = assembler([VINCI, MILAN, CENE, VOLER, JOCONDE, AMBOISE], TEMPS);
