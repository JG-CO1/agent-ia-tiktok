import voix from "../../episodes/ep002/voix.json";
import {film} from "../lib/film";
import type {Voix} from "../lib/ecran";
import {pA,pB,pC,pD,pE,pF,pG,pH} from "./actes";
import {pI,pJ,pK,pL,pM,pN,pO,pP} from "./suite";
export const {Film:Film002,DUREE:D002}=film(voix as Voix,({deb})=>[[0,pA,"insecte"],[deb("lui")-0.04,pB,"lui"],[deb("jours")-0.05,pC,"jours"],[deb("ans")-0.05,pD,"ans"],[deb("metre")-0.05,pE,"metre"],[deb("tours")-0.05,pF,"tours"],[deb("maisons")-0.05,pG,"maisons"],[deb("mammouth")-0.05,pH,"mammouth"],[deb("claque")-0.05,pI,"claque"],[deb("rome")-0.05,pJ,"rome"],[deb("triche")-0.05,pK,"triche"],[deb("place")-0.05,pL,"place"],[deb("ruine")-0.05,pM,"ruine"],[deb("dort")-0.05,pN,"dort"],[deb("vole")-0.05,pO,"vole"],[deb("leve")-0.05,pP,"leve"]],pA);
