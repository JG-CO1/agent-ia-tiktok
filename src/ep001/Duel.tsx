import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import voixJson from "../../episodes/ep001/voix.json";
import {Image} from "../lib/cine";
import {CameraCine} from "../lib/plan";
import {projette} from "../lib/scene";
import {POLICE} from "../lib/marque";
import {SousTitres, Voix, reperes} from "../lib/ecran";
import {Plan, planA, planB, planC, planD, planE} from "./debut";
const voix=voixJson as Voix;const {deb,mot}=reperes(voix);export const DUREE=voix.duree;
const P:[number,(t:number,d:number,f:number)=>Plan][]=[[0,planA],[deb("quatre")-0.02,(t,d,f)=>planB(t,d,f,mot("quatre","fois"))],[deb("petit")-0.04,planC],[deb("pire")-0.04,(t,d,f)=>planD(t,d,f,mot("pire","nous"),mot("pire","l'écrasions"))],[deb("truc")-0.04,(t,d,f)=>planE(t,d,f,mot("truc","Sous"))],[deb("desert")-0.06,planA]];
export const Duel:React.FC=()=>{const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=f/fps;let i=0;while(i+1<P.length&&t>=P[i+1][0])i++;const d=P[i][0],fi=P[i+1]?.[0]??DUREE,q=P[i][1](t,d,fi);
  return <AbsoluteFill style={{background:"#02040b"}}><ThreeCanvas flat linear shadows width={width} height={height} gl={{antialias:false,powerPreference:"high-performance"}}><CameraCine v={q.v}/><group key={i}>{q.s}</group><Image bloom={q.bloom} zoom={q.zoom} aber={q.aber} expo={q.expo??1} centre={q.centre}/></ThreeCanvas>
    {q.flash?<AbsoluteFill style={{background:"#fff3da",opacity:Math.min(1,q.flash)}}/>:null}{q.noms?.map((n,k)=>{const e=projette(q.v,n.p,width,height);return n.o<0.02?null:<div key={k} style={{position:"absolute",left:e.x,top:e.y,translate:"-50% -50%",scale:String(n.o),fontFamily:POLICE,fontWeight:900,fontSize:96,lineHeight:"100px",color:"#fff",whiteSpace:"nowrap",textShadow:`0 0 18px ${n.c},0 0 46px ${n.c},0 6px 0 rgba(0,0,0,.55)`}}>{n.t}</div>;})}<SousTitres voix={voix}/></AbsoluteFill>;};
