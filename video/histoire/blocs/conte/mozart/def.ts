/** Mozart : assemblage des six lieux en un seul monde (dessin, physique, lumière). PUR. */
import { assembler } from "../atelier/longue";
import { TEMPS } from "./histoire";
import { LIEU as SALZBOURG } from "./lieux/salzbourg/lieu";
import { LIEU as ROME } from "./lieux/rome/lieu";
import { LIEU as COLLOREDO } from "./lieux/colloredo/lieu";
import { LIEU as VIENNE } from "./lieux/vienne/lieu";
import { LIEU as PRAGUE } from "./lieux/prague/lieu";
import { LIEU as REQUIEM } from "./lieux/requiem/lieu";

export const { DEF } = assembler([SALZBOURG, ROME, COLLOREDO, VIENNE, PRAGUE, REQUIEM], TEMPS);
