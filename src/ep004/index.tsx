import voix from "../../episodes/ep004/voix.json";
import {film} from "../lib/film";
import type {Voix} from "../lib/ecran";
import {pA,pB,pC,pD,pE,pF,pG,pH,pI,pJ,pK,pL,pM,pN,pO,pP,pQ} from "./actes";
export const {Film:Film004,DUREE:D004}=film(voix as Voix,({deb})=>[[0,pA,"terrifie"],[deb("six")-0.05,pB,"six"],[deb("vrai")-0.05,pC,"vrai"],[deb("lion")-0.05,pD,"lion"],[deb("hippo")-0.05,pE,"hippo"],[deb("croco")-0.05,pF,"croco"],[deb("chien")-0.05,pG,"chien"],[deb("serpent")-0.05,pH,"serpent"],[deb("bzz")-0.55,pI,"bzz"],[deb("morts")-0.05,pJ,"morts"],[deb("enfants")-0.2,pK,"enfants"],[deb("minutes")-0.05,pL,"minutes"],[deb("video")-0.05,pM,"video"],[deb("nous")-0.05,pN,"nous"],[deb("femelle")-0.05,pO,"femelle"],[deb("filet")-0.05,pP,"filet"],[deb("fin")-0.05,pQ,"fin"]],pA);
