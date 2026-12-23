/** Usain Bolt : assemblage des six lieux en un seul monde (dessin, physique, lumière). PUR. */
import { assembler } from "../atelier/longue";
import { TEMPS } from "./histoire";
import { LIEU as PEKIN } from "./lieux/pekin/lieu";
import { LIEU as TRELAWNY } from "./lieux/trelawny/lieu";
import { LIEU as KINGSTON } from "./lieux/kingston/lieu";
import { LIEU as MILLS } from "./lieux/mills/lieu";
import { LIEU as BERLIN } from "./lieux/berlin/lieu";
import { LIEU as RELAIS } from "./lieux/relais/lieu";

export const { DEF } = assembler([PEKIN, TRELAWNY, KINGSTON, MILLS, BERLIN, RELAIS], TEMPS);
