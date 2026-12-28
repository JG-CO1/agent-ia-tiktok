import voix from "../../episodes/liens002/voix.json";
import {film} from "../lib/film";
import type {Voix} from "../lib/ecran";
import {pA,pA2,pA3,pB,pV2,pV3,pV4,pV5,pV6,pV7,pF,pF2} from "./actes";
/** Ouverture, passages et fin de la longue « Sept vies » (16:9 surtout). */
export const {Film:Liens002,DUREE:DL2}=film(voix as Voix,({deb,mot})=>[[0,pA,"sept"],[mot("sept","La")-0.08,pA2,"sept"],[mot("sept","dernière")-0.25,pA3,"sept"],[deb("place")-0.08,pB,"place"],[deb("v2")-0.12,pV2,"v2"],[deb("v3")-0.12,pV3,"v3"],[deb("v4")-0.12,pV4,"v4"],[deb("v5")-0.12,pV5,"v5"],[deb("v6")-0.12,pV6,"v6"],[deb("v7")-0.12,pV7,"v7"],[deb("bilan")-0.12,pF,"bilan"],[mot("bilan","question,")-0.4,pF2,"bilan"]],pA,undefined,true);
