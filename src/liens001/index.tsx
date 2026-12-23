import voix from "../../episodes/liens001/voix.json";
import {film} from "../lib/film";
import type {Voix} from "../lib/ecran";
import {pChute,pCom,pFin,pPari,pPorte,pQ1,pQ2,pQ3,pQ4,pQ5,pQ5a,pQ5b,pR1,pR2,pR3,pR4,pR5,pRegles,pScore} from "./actes";
export const {Film:Liens001,DUREE:DL1}=film(voix as Voix,({deb})=>{const a=(id:string,q=0.07)=>deb(id)-q;return[[0,pChute,"chute"],[a("regles"),pRegles,"regles"],[a("pari"),pPari,"pari"],[a("porte"),pPorte,"porte"],[a("q1",0.45),pQ1,"q1"],[a("r1",0.12),pR1,"r1"],[a("q2",0.45),pQ2,"q2"],[a("r2",0.12),pR2,"r2"],[a("q3",0.45),pQ3,"q3"],[a("r3",0.12),pR3,"r3"],[a("q4",0.45),pQ4,"q4"],[a("r4",0.12),pR4,"r4"],[a("q5a",0.45),pQ5a,"q5a"],[a("q5b"),pQ5b,"q5b"],[a("q5"),pQ5,"q5"],[a("r5",0.12),pR5,"r5"],[a("score"),pScore,"score"],[a("com"),pCom,"com"],[a("fin"),pFin,"fin"]];},pChute,undefined,true);
