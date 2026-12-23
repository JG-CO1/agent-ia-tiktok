import voix from "../../episodes/ep004/voix.json";
import {film} from "../lib/film";
import type {Voix} from "../lib/ecran";
import {pA,pB,pC,pD,pE,pF,pG,pH,pI,pJ,pK,pL,pM,pN,pO,pP,pQ} from "./actes";
export const {Film:Film004,DUREE:D004}=film(voix as Voix,({deb})=>[[0,pA,"terrifie",1.3],[deb("six")-0.05,pB,"six"],[deb("vrai")-0.05,pC,"vrai",1.45],[deb("lion")-0.05,pD,"lion",1.35],[deb("hippo")-0.05,pE,"hippo",1.65],[deb("croco")-0.05,pF,"croco",1.65],[deb("chien")-0.05,pG,"chien",1.45],[deb("serpent")-0.05,pH,"serpent",1.35],[deb("bzz")-0.55,pI,"bzz",1.35],[deb("morts")-0.05,pJ,"morts"],[deb("enfants")-0.2,pK,"enfants",1.0],[deb("minutes")-0.05,pL,"minutes",1.4],[deb("video")-0.05,pM,"video",1.15],[deb("nous")-0.05,pN,"nous",1.2],[deb("femelle")-0.05,pO,"femelle",1.3],[deb("filet")-0.05,pP,"filet",1.1],[deb("fin")-0.05,pQ,"fin",1.3]],pA);
