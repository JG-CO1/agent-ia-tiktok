import voix from "../../episodes/ep007/voix.json";
import {film} from "../lib/film";
import type {Voix} from "../lib/ecran";
import {Pouls, battement} from "../lib/usine";
import {pA,pB,pC,pD,pE,pF,pG,pH,pI,pJ,pK,pL,pM,pN,pO,pP,pQ,pR} from "./actes";
/** 72 battements par minute : même rythme que le compteur affiché. */
export const {Film:Film007,DUREE:D007}=film(voix as Voix,({deb})=>[[0,pA,"compteur",1.25,-0.6],[deb("souris")-0.05,pB,"souris",1.4,-0.6],[deb("elephant")-0.05,pC,"elephant",1.25,-0.7],[deb("duel")-0.05,pD,"duel",1.3,-0.6],[deb("attends")-0.05,pE,"attends",1.25,-0.6],[deb("course")-0.05,pF,"course",1.25,-0.6],[deb("lent")-0.05,pG,"lent",1.25,-0.7],[deb("arrive")-0.05,pH,"arrive",1.3,-0.6],[deb("arrive2")-0.05,pI,"arrive2",1.25,-0.8],[deb("pareil")-0.05,pJ,"pareil",1.3,-0.8],[deb("regle")-0.05,pK,"regle",1.2,-0.6],[deb("moyenne")-0.05,pL,"moyenne",1.4,-0.6],[deb("toi")-0.05,pM,"toi",1.25,-0.6],[deb("triche")-0.05,pN,"triche",1.3,-0.4],[deb("deux")-0.05,pO,"deux",1.25,-0.8],[deb("pourquoi")-0.05,pP,"pourquoi",1.3,-0.6],[deb("bonus")-0.05,pQ,"bonus",1.25,-0.7],[deb("fin")-0.05,pR,"fin",1.25,-0.6]],pA,
  (t)=><Pouls n={Math.max(1,Math.floor(t*72/60)+1)} b={battement(Math.max(0,t)+0.06,72)}/>);
