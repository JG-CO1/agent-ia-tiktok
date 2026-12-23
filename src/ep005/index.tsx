import voix from "../../episodes/ep005/voix.json";
import {film} from "../lib/film";
import {kf, doux} from "../lib/marque";
import type {Voix} from "../lib/ecran";
import {Jauge} from "../lib/abysse";
import {pic} from "../lib/plan";
import {pA,pB,pC,pD,pE,pF,pG,pH,pI,pJ,pK,pL,pM,pN} from "./actes";
export const {Film:Film005,DUREE:D005}=film(voix as Voix,({deb})=>[[0,pA,"ongle"],[deb("fond")-0.05,pB,"fond"],[deb("dix")-0.05,pC,"dix"],[deb("soleil")-0.05,pD,"soleil"],[deb("eiffel")-0.05,pE,"eiffel"],[deb("noir")-0.05,pF,"noir"],[deb("manger")-0.05,pG,"manger"],[deb("titanic")-0.05,pH,"titanic"],[deb("poisson")-0.05,pI,"poisson"],[deb("everest")-0.05,pJ,"everest"],[deb("mariannes")-0.05,pK,"mariannes"],[deb("sac")-0.05,pL,"sac"],[deb("qui")-0.05,pM,"qui"],[deb("remonte")-0.05,pN,"remonte"]],pA,
(t,{deb,mot})=>{const R=mot("fond","rembobine")-0.12,A=(id:string,v:number):[number,number][]=>[[deb(id)-0.02,v]];const K:[number,number][]=[[0,10935],[R,10935],[deb("dix")-0.1,0],[deb("dix")+0.45,10],[deb("soleil")-0.3,12],...A("soleil",200).map(([a,b])=>[a+0.25,b] as [number,number]),[deb("eiffel")-0.3,215],[deb("eiffel")+0.3,332],[deb("noir")-0.3,360],[deb("noir")+0.3,1000],[deb("titanic")-0.3,1100],[deb("titanic")+0.35,3800],[deb("poisson")-0.3,3950],[deb("poisson")+0.35,8300],[deb("mariannes")-0.25,8500],[mot("mariannes","La")-0.1,10935],[999,10935]];const m=kf(t,K,doux);const al=["dix","soleil","eiffel","noir","titanic","poisson"].reduce((a,id)=>a+pic(t,deb(id)+0.35,0.5),0)+pic(t,mot("mariannes","La")-0.1,0.6);const ev=t>deb("everest")-0.05&&t<deb("mariannes")-0.05;return <Jauge m={m} alerte={Math.min(1,al)} o={ev?0:1}/>;});
