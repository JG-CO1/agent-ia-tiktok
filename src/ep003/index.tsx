import voix from "../../episodes/ep003/voix.json";
import {film} from "../lib/film";
import type {Voix} from "../lib/ecran";
import {pA,pB,pC,pD,pE,pF,pG,pH,pI,pJ,pK,pL,pM,pN,pO} from "./actes";
export const {Film:Film003,DUREE:D003}=film(voix as Voix,({deb})=>[[0,pA,"chat",1.4],[deb("debut")-0.05,pB,"debut",1.2],[deb("bolt")-0.05,pC,"bolt",1.3],[deb("marche")-0.05,pD,"marche"],[deb("levrier")-0.05,pE,"levrier",1.6],[deb("guepard")-0.05,pF,"guepard",1.55],[deb("ciel")-0.05,pG,"ciel",1.2],[deb("machines")-0.05,pH,"machines",1.25],[deb("station")-0.05,pI,"station",1.7],[deb("apollo")-0.05,pJ,"apollo",1.35],[deb("sonde")-0.05,pK,"sonde",1.6],[deb("lumiere")-0.4,pL,"lumiere"],[deb("terre")-0.05,pM,"terre"],[deb("arret")-0.05,pN,"arret",2.5],[deb("toi")-0.05,pO,"toi",1.45]],pA);
