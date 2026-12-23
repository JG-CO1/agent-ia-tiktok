/** Miniature 16:9 de la vidéo longue 1. Texte à droite, rien en bas à droite (durée YouTube). */
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, useVideoConfig} from "remotion";
import {C, POLICE} from "../lib/marque";
import {CameraCine} from "../lib/plan";
import {Image, Etincelles, Halo, Vitesse} from "../lib/cine";
import {Perso} from "../lib/perso";
import {Cabine, Gaine} from "../liens001/decor";
export const MiniLongue001:React.FC=()=>{const {width,height}=useVideoConfig();const t=1.3;const L=(s:string,T:number,c="#fff")=><div style={{fontSize:T,lineHeight:`${T*1.0}px`,letterSpacing:4,color:c,WebkitTextStroke:`${T*0.15}px ${C.encre}`,paintOrder:"stroke fill",whiteSpace:"nowrap"}}>{s}</div>;
  return <AbsoluteFill style={{background:"#02040b"}}><ThreeCanvas flat linear shadows width={width} height={height} gl={{antialias:false}}><CameraCine v={{p:[1.9,1.5,7.0],a:[1.75,2.75,0],fov:50,r:0.13}}/>
    <Gaine off={3.1} c="#1f7aff" f={2.4} flou={0.35} fond="#050c22"/><hemisphereLight args={["#e8f0ff","#2a3a7a",0.9]}/><Cabine etage="!!!" boutons={0} alarme={1} lum={0.7} r={[0.05,0,-0.05]}><Perso x={-0.95} y={1.0} z={1.2} h={3.0} l={2.1} tourne={0.42} incline={0.1} bras={[2.75,2.6]} regard={[0.25,-0.15]} bouche={1.75} sourcil={1.2} lueur={1.25}/></Cabine>
    <pointLight position={[0.4,3.4,6.4]} intensity={34} color="#fff0e2" distance={13}/><pointLight position={[-4,1,3]} intensity={30} color="#ffb03a" distance={10}/><Halo p={[1.8,3,-4]} s={15} c="#1a6aff" f={0.5}/><Etincelles t={0.42} d={0} o={[-4.3,3.2,1.6]} n={90} v={5} haut={10} g={-6} c="#ffc04a" f={3} larg={0.07} graine="ml1" sol={false}/><Etincelles t={0.42} d={0} o={[4.6,3.6,0.6]} n={90} v={5} haut={10} g={-6} c="#ffc04a" f={3} larg={0.07} graine="ml2" sol={false}/><Vitesse t={t} axe="y" n={70} v={-70} c="#8ac0ff" f={0.9} r={[5,9]} long={8} graine="mlv"/>
    <Image bloom={0.6} expo={1.18} vignette={0.5} aber={0.004}/></ThreeCanvas>
    <div style={{position:"absolute",left:905,top:150,width:990,textAlign:"center",rotate:"-4deg",fontFamily:POLICE,fontWeight:900}}>{L("TU FERAS PAS",166)}{L("5/5",520,C.jaune)}</div></AbsoluteFill>;};
