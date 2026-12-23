import voix from "../../episodes/ep003/voix.json";
import {film} from "../lib/film";
import type {Voix} from "../lib/ecran";
import {pA,pB,pC,pD,pE,pF,pG,pH,pI,pJ,pK,pL,pM,pN,pO} from "./actes";
export const {Film:Film003,DUREE:D003}=film(voix as Voix,({deb})=>[[0,pA,"chat"],[deb("debut")-0.05,pB,"debut"],[deb("bolt")-0.05,pC,"bolt"],[deb("marche")-0.05,pD,"marche"],[deb("levrier")-0.05,pE,"levrier"],[deb("guepard")-0.05,pF,"guepard"],[deb("ciel")-0.05,pG,"ciel"],[deb("machines")-0.05,pH,"machines"],[deb("station")-0.05,pI,"station"],[deb("apollo")-0.05,pJ,"apollo"],[deb("sonde")-0.05,pK,"sonde"],[deb("lumiere")-0.4,pL,"lumiere"],[deb("terre")-0.05,pM,"terre"],[deb("arret")-0.05,pN,"arret"],[deb("toi")-0.05,pO,"toi"]],pA);
