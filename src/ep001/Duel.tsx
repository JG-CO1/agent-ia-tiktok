import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import voixJson from "../../episodes/ep001/voix.json";
import {Image} from "../lib/cine";
import {CameraCine} from "../lib/plan";
import {projette} from "../lib/scene";
import {recule} from "../lib/film";
import {POLICE} from "../lib/marque";
import {Etiquette, Source, SousTitres, Voix, reperes} from "../lib/ecran";
import {Plan, planA, planB, planC, planD, planE} from "./debut";
import {planF, planG, planH, planI, planJ, planK, planL, planM, planN, planO, planP, planQ, planR, planS} from "./suite";
const voix=voixJson as Voix;const {deb,mot}=reperes(voix);export const DUREE=voix.duree;
const m=(s:string)=>(w:string)=>mot(s,w);const tombes=voix.segments.find(q=>q.id==="tombe")!.mots.filter(q=>/^tombe/i.test(q.m)).map(q=>q.d);
type Prise=(t:number,d:number,f:number)=>Plan;const c=(s:string,p:(t:number,d:number,f:number,m:(w:string)=>number)=>Plan,a=0.05):[number,Prise]=>[deb(s)-a,(t,d,f)=>p(t,d,f,m(s))];
const P:[number,Prise][]=[[0,planA],[deb("quatre")-0.02,(t,d,f)=>planB(t,d,f,mot("quatre","fois"))],[deb("petit")-0.04,planC],[deb("pire")-0.04,(t,d,f)=>planD(t,d,f,mot("pire","nous"),mot("pire","l'écrasions"))],[deb("truc")-0.04,(t,d,f)=>planE(t,d,f,mot("truc","Sous"))],
 c("desert",planF,0.08),c("six",planG),c("embargo",planH),c("court",planI),c("crash",planJ),[deb("tombe")-0.05,(t,d,f)=>planK(t,d,f,tombes)],c("double",planL),c("sauf",planM,0.12),c("bateau",planN),c("froid",planO),c("part",planP),c("boum",planQ,0.22),c("psg",planR),c("fin",planS),[DUREE-0.5,(t)=>planA(t-DUREE)]];
export const Duel:React.FC<{suite?:boolean}>=({suite})=>{const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=f/fps,L=width>height;let i=0;while(i+1<P.length-(suite?1:0)&&t>=P[i+1][0])i++;const d=P[i][0],fi=P[i+1]?.[0]??DUREE,q=P[i][1](t,d,fi);if(L)q.v=recule(q.v,0.92);
  return <AbsoluteFill style={{background:"#02040b"}}><ThreeCanvas flat linear shadows width={width} height={height} gl={{antialias:false,powerPreference:"high-performance"}}><CameraCine v={q.v}/><group key={i}>{q.s}</group><Image bloom={q.bloom} zoom={q.zoom} aber={q.aber} expo={q.expo??1} centre={q.centre} vignette={q.vignette}/></ThreeCanvas>
    {q.flash?<AbsoluteFill style={{background:"#fff3da",opacity:Math.min(1,q.flash)}}/>:null}{q.noms?.map((n,k)=>{const e=projette(q.v,n.p,width,height);return n.o<0.02?null:<div key={k} style={{position:"absolute",left:e.x,top:e.y,translate:"-50% -50%",scale:String(n.o),fontFamily:POLICE,fontWeight:900,fontSize:96,lineHeight:"100px",color:"#fff",whiteSpace:"nowrap",textShadow:`0 0 18px ${n.c},0 0 46px ${n.c},0 6px 0 rgba(0,0,0,.55)`}}>{n.t}</div>;})}{q.source?<Source t={q.source} couleur="#fff3d6"/>:null}{q.etq?.map((n,k)=>{const e=projette(q.v,n.p,width,height);return <Etiquette key={k} x={Math.min(L?1700:880,Math.max(L?220:200,e.x))} y={Math.min(L?800:1270,Math.max(L?170:330,e.y))} drapeau={n.d} valeur={n.v} o={n.o} fort={n.fort}/>;})}<SousTitres voix={voix}/></AbsoluteFill>;};
