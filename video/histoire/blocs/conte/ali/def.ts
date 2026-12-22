/** Muhammad Ali : assemblage des cinq lieux en un seul monde (dessin, physique, lumière). PUR. */
import { assembler } from "../atelier/longue";
import { TEMPS } from "./histoire";
import { LIEU as KINSHASA } from "./lieux/kinshasa/lieu";
import { LIEU as RINGS } from "./lieux/rings/lieu";
import { LIEU as LOUISVILLE } from "./lieux/louisville/lieu";
import { LIEU as VOYAGE } from "./lieux/voyage/lieu";
import { LIEU as EPREUVES } from "./lieux/epreuves/lieu";

export const { DEF } = assembler([KINSHASA, RINGS, LOUISVILLE, VOYAGE, EPREUVES], TEMPS);
