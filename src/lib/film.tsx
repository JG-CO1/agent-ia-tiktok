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
/** Recule la caméra de k (1 = inchangé) sans passer sous le sol. */
export const recule=(v:Vue,k:number):Vue=>k===1?v:{...v,p:[v.a[0]+(v.p[0]-v.a[0])*k,v.p[1]<v.a[1]?v.p[1]:v.a[1]+(v.p[1]-v.a[1])*k,v.a[2]+(v.p[2]-v.a[2])*k]};
/** [instant, plan, segment, recul de caméra, inclinaison : négatif = regarder plus bas, donc sujet plus haut à l'écran] */
type Ligne=[number,Prise,string,number?,number?];
export const film=(voix:Voix,liste:(r:ReturnType<typeof reperes>)=>Ligne[],boucle:Prise,hud?:(t:number,r:ReturnType<typeof reperes>)=>React.ReactNode,/** pas de retour au premier plan à la fin */sansBoucle=false)=>{const r=reperes(voix),DUREE=voix.duree;let cache:Ligne[]|null=null;/* calculé au premier affichage : un épisode en chantier ne bloque pas les autres */const plans=()=>cache??(cache=liste(r));const BO=DUREE-0.5;
  const Film:React.FC<{t0?:number;suite?:boolean}>=({t0,suite})=>{const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=t0??f/fps,L=width>height;/* L = format large (vidéos longues) */const fin=t>=BO&&t0===undefined&&!suite&&!sansBoucle;const P=plans();let i=0;while(i+1<P.length&&t>=P[i+1][0])i++;const [d,p,seg,re,dy]=P[i],fi=P[i+1]?.[0]??(suite||sansBoucle?DUREE:BO);const q=fin?boucle(t-DUREE,0,P[1][0],w=>r.mot(P[0][2],w)):p(t,d,fi,w=>r.mot(seg,w));{const k=(fin?P[0][3]:re)??1;q.v=recule(q.v,L?1+(k-1)*0.35:k);}{const y=((fin?P[0][4]:dy)??0)*(L?0.45:1);if(y)q.v={...q.v,a:[q.v.a[0],q.v.a[1]+y,q.v.a[2]]};}
    return <AbsoluteFill style={{background:"#02040b"}}><ThreeCanvas flat linear shadows width={width} height={height} gl={{antialias:false,powerPreference:"high-performance"}}><CameraCine v={q.v}/><group key={fin?"b":i}>{q.s}</group><Image bloom={q.bloom} seuil={q.seuil} zoom={q.zoom} aber={q.aber} expo={q.expo??1} centre={q.centre} vignette={q.vignette}/></ThreeCanvas>
      {q.flash?<AbsoluteFill style={{background:q.fc??"#fff3da",opacity:Math.min(1,q.flash)}}/>:null}{q.noms?.map((n,k)=>{if(n.o<0.02)return null;const e=projette(q.v,n.p,width,height),T=(n.taille??(n.case||n.fort?76:96))*(L?0.86:1),bo=n.fort||n.case;return <div key={k} style={{position:"absolute",left:L?Math.min(1620,Math.max(300,e.x)):Math.min(800,Math.max(280,e.x)),top:L?Math.min(760,Math.max(n.s?170:140,e.y)):Math.min(1200,Math.max(n.s?345:300,e.y)),translate:"-50% -50%",scale:String(n.o),textAlign:"center",fontFamily:POLICE,fontWeight:900,fontSize:T,lineHeight:`${T*1.06}px`,color:bo&&!n.fort?C.encre:"#fff",whiteSpace:"nowrap",background:n.fort?C.rouge:n.case?C.creme:undefined,borderRadius:22,padding:bo?"10px 28px":0,textShadow:bo?undefined:`0 0 18px ${n.c??"#ffb52a"},0 0 46px ${n.c??"#ffb52a"},0 6px 0 rgba(0,0,0,.55)`}}>{n.t}{n.s?<div style={{fontSize:T*0.46,lineHeight:`${T*0.52}px`,opacity:0.9}}>{n.s}</div>:null}</div>;})}{q.source?<Source t={q.source} couleur="#fff3d6"/>:null}{q.hud}{hud&&t0===undefined?hud(fin?t-DUREE:t,r):null}{t0===undefined?<SousTitres voix={voix}/>:null}</AbsoluteFill>;};
  return{Film,DUREE,r};};
