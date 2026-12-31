import voix from "../../episodes/liens003/voix.json";
import {film} from "../lib/film";
import type {Voix} from "../lib/ecran";
import {pA,pA2,pA3,pB,pV2,pV3,pV4,pV5,pV6,pF,pF2,pG} from "./actes";
/** Ouverture, passages et fin de la longue « Le bouton du volume » (16:9). */
export const {Film:Liens003,DUREE:DL3}=film(voix as Voix,({deb,mot})=>[[0,pA,"bouton"],[mot("bouton","Au")-0.08,pA2,"bouton"],[mot("bouton","dernier")-0.2,pA3,"bouton"],[deb("piege")-0.05,pB,"piege"],[deb("v2")-0.05,pV2,"v2"],[deb("v3")-0.05,pV3,"v3"],[deb("v4")-0.05,pV4,"v4"],[deb("v5")-0.05,pV5,"v5"],[deb("v6")-0.05,pV6,"v6"],[deb("bilan")-0.05,pF,"bilan"],[mot("bilan","Maintenant")-0.08,pF2,"bilan"],[deb("fin")-0.05,pG,"fin"]],pA,undefined,true);
