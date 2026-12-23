/** Le montage : une liste de plans [instant, plan, segment], la caméra, l'image finale, les étiquettes et les sous-titres. */
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {Image} from "./cine";
import {C, POLICE, V3} from "./marque";
import {CameraCine, Vue} from "./plan";
import {projette} from "./scene";
import {Source, SousTitres, Voix, reperes} from "./ecran";
export type Nom={p:V3;t:string;s?:string;c?:string;o:number;/** pastille rouge */fort?:boolean;/** pastille claire */case?:boolean;taille?:number};
export type Plan={v:Vue;s:React.ReactNode;bloom?:number;seuil?:number;zoom?:number;aber?:number;expo?:number;flash?:number;fc?:string;centre?:[number,number];noms?:Nom[];source?:string;vignette?:number;hud?:React.ReactNode};
export type Mo=(mot:string)=>number;export type Prise=(t:number,d:number,f:number,m:Mo)=>Plan;
export const film=(voix:Voix,liste:(r:ReturnType<typeof reperes>)=>[number,Prise,string][],boucle:Prise,hud?:(t:number,r:ReturnType<typeof reperes>)=>React.ReactNode)=>{const r=reperes(voix),DUREE=voix.duree;let cache:[number,Prise,string][]|null=null;/* calculé au premier affichage : un épisode en chantier ne bloque pas les autres */const plans=()=>cache??(cache=liste(r));const BO=DUREE-0.5;
  const Film:React.FC<{t0?:number}>=({t0})=>{const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=t0??f/fps;const fin=t>=BO&&t0===undefined;const P=plans();let i=0;while(i+1<P.length&&t>=P[i+1][0])i++;const [d,p,seg]=P[i],fi=P[i+1]?.[0]??BO;const q=fin?boucle(t-DUREE,0,P[1][0],w=>r.mot(P[0][2],w)):p(t,d,fi,w=>r.mot(seg,w));
    return <AbsoluteFill style={{background:"#02040b"}}><ThreeCanvas flat linear shadows width={width} height={height} gl={{antialias:false,powerPreference:"high-performance"}}><CameraCine v={q.v}/><group key={fin?"b":i}>{q.s}</group><Image bloom={q.bloom} seuil={q.seuil} zoom={q.zoom} aber={q.aber} expo={q.expo??1} centre={q.centre} vignette={q.vignette}/></ThreeCanvas>
      {q.flash?<AbsoluteFill style={{background:q.fc??"#fff3da",opacity:Math.min(1,q.flash)}}/>:null}{q.noms?.map((n,k)=>{if(n.o<0.02)return null;const e=projette(q.v,n.p,width,height),T=n.taille??(n.case||n.fort?76:96),bo=n.fort||n.case;return <div key={k} style={{position:"absolute",left:Math.min(800,Math.max(280,e.x)),top:Math.min(1240,Math.max(300,e.y)),translate:"-50% -50%",scale:String(n.o),textAlign:"center",fontFamily:POLICE,fontWeight:900,fontSize:T,lineHeight:`${T*1.06}px`,color:bo&&!n.fort?C.encre:"#fff",whiteSpace:"nowrap",background:n.fort?C.rouge:n.case?C.creme:undefined,borderRadius:22,padding:bo?"10px 28px":0,textShadow:bo?undefined:`0 0 18px ${n.c??"#ffb52a"},0 0 46px ${n.c??"#ffb52a"},0 6px 0 rgba(0,0,0,.55)`}}>{n.t}{n.s?<div style={{fontSize:T*0.46,lineHeight:`${T*0.52}px`,opacity:0.9}}>{n.s}</div>:null}</div>;})}{q.source?<Source t={q.source} couleur="#fff3d6"/>:null}{q.hud}{hud&&t0===undefined?hud(fin?t-DUREE:t,r):null}{t0===undefined?<SousTitres voix={voix}/>:null}</AbsoluteFill>;};
  return{Film,DUREE,r};};
