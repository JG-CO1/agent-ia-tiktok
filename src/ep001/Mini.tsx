import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, Img, staticFile, useVideoConfig} from "remotion";
import {C, POLICE} from "../lib/marque";
import {Camera, Lumiere, Nuage, PetitRouge, Tour, Vue} from "../lib/scene";
/** Miniature verticale 1080x1920 : texte dans la zone sûre (ni 12 % du haut, ni 20 % du bas). */
export const Mini001:React.FC=()=>{const {width,height}=useVideoConfig();const v:Vue={p:[-0.9,1.6,9.2],a:[0.05,2.55,0],fov:36};
  const drap=(c:string,x:number,y:number,s:number)=><Img src={staticFile(`drapeaux/${c}.svg`)} style={{position:"absolute",left:x,top:y,width:s,height:s,borderRadius:"50%",border:`10px solid ${C.encre}`,boxSizing:"border-box",background:C.encre}}/>;
  return <AbsoluteFill style={{background:C.jaune}}><ThreeCanvas flat shadows width={width} height={height} style={{background:"transparent"}}><Camera v={v}/><Lumiere suit={[0,1.5,0]} large={9}/>
    <Tour x={1.12} z={-0.9} h={12} l={2} graine="qa" allume={0.65}/><Nuage p={[-3.2,5.6,-6]} s={1.1}/><Nuage p={[-0.4,3.6,-7]} s={0.8}/>
    <PetitRouge x={-0.55} z={1.1} h={1.6} l={1.6} humeur={{regard:[0.9,1],bouche:1.25,tourne:0.25,sourcil:0.8}}/></ThreeCanvas>
    {drap("fr",190,1075,180)}{drap("qa",760,980,180)}
    <div style={{position:"absolute",left:0,right:0,top:262,textAlign:"center",fontFamily:POLICE,fontWeight:900,fontSize:300,letterSpacing:14,lineHeight:"318px",color:"#fff",WebkitTextStroke:`44px ${C.encre}`,paintOrder:"stroke fill",rotate:"-3deg"}}>4 FOIS<br/><span style={{color:C.jaune}}>PLUS ?!</span></div></AbsoluteFill>;};
