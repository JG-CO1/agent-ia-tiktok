/** Miniature verticale : un plan de cinéma + 2 à 4 mots énormes (zone sûre : ni 12 % du haut, ni 20 % du bas). */
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, useVideoConfig} from "remotion";
import {C, POLICE} from "./marque";
import {CameraCine, Vue} from "./plan";
import {Image} from "./cine";
export const Affiche:React.FC<{v:Vue;s:React.ReactNode;bloom?:number;expo?:number;lignes:{t:string;c?:string;taille?:number}[];y?:number;rot?:number;aber?:number;zoom?:number;voile?:boolean}>=({v,s,bloom=0.8,expo=1.1,lignes,y=960,rot=-3,aber=0,zoom=0,voile=false})=>{const {width,height}=useVideoConfig();return <AbsoluteFill style={{background:"#02040b"}}><ThreeCanvas flat linear shadows width={width} height={height} gl={{antialias:false}}><CameraCine v={v}/>{s}<Image bloom={bloom} expo={expo} aber={aber} zoom={zoom} vignette={0.55}/></ThreeCanvas>
  {voile?<AbsoluteFill style={{background:"linear-gradient(180deg,rgba(2,4,11,.62) 0%,rgba(2,4,11,.35) 34%,rgba(2,4,11,0) 50%)"}}/>:null}<div style={{position:"absolute",left:0,right:0,top:y,textAlign:"center",rotate:`${rot}deg`,fontFamily:POLICE,fontWeight:900}}>{lignes.map((l,i)=>{const T=l.taille??270;return <div key={i} style={{fontSize:T,lineHeight:`${T*1.02}px`,letterSpacing:6,color:l.c??"#fff",WebkitTextStroke:`${T*0.15}px ${C.encre}`,paintOrder:"stroke fill",whiteSpace:"nowrap"}}>{l.t}</div>;})}</div></AbsoluteFill>;};
