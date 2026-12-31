/** Miniatures du « Bouton du volume » : la longue (16:9) et ses six shorts (9:16). */
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, useVideoConfig} from "remotion";
import {Affiche} from "../lib/affiche";
import {C, POLICE} from "../lib/marque";
import {CameraCine} from "../lib/plan";
import {Etincelles, Flammes, Halo, Image} from "../lib/cine";
import {Perso} from "../lib/perso";
import {P} from "../lib/betes";
import {Cadran, Chambre, Oreille} from "../lib/silence";
import {BulleG, Crevette, FarWest, PetitPoisson} from "../lib/western";
import {Confettis, GrandStade} from "../lib/tribunes";
import {Cachalot, Fusee, Noir, Sonar} from "../lib/noir";
import {Panache, PasDeTir} from "../lib/pasdetir";
import {Colonne, Large, Palmier, TerreOnde, Volcan} from "../lib/volcan";
import {Avion} from "../lib/espace";
import {Anneau} from "../lib/regie";
import {Table, Volume} from "../liens003/actes";
const J=C.jaune;
export const Mini013:React.FC=()=>{return <Affiche v={{p:[0.2,1.7,8.0],a:[0,2.75,0],fov:50,r:-0.03}} y={250} rot={-3} bloom={0.4} lignes={[{t:"TU TIENS",taille:220},{t:"1 MINUTE ?",c:J,taille:215}]} s={<><Chambre c="bleu"/><Oreille p={[1.55,3.0,-1.2]} s={0.95} r={[0,-0.35,0]}/><Perso x={-0.1} z={1.4} h={2.25} l={1.75} regard={[0.2,-0.1]} bouche={1.7} sourcil={1} bras={[2.75,2.75]}/></>}/>;};
export const Mini014:React.FC=()=>{const t=1.2;return <Affiche v={{p:[0.3,1.3,7.6],a:[0,2.75,0],fov:50,r:0.03}} y={250} rot={-3} bloom={0.45} lignes={[{t:"ELLE TUE",taille:240},{t:"D'UN CLAC",c:J,taille:225}]} s={<><FarWest t={t} c="couchant"/><Crevette p={[-0.1,0,0.3]} s={1.45} r={[0,0.25,0]} t={t} chapeau mal={0.9} sourire={0} o={0.8} regard={[0.2,0]}/><BulleG p={[1.65,3.4,-0.4]} s={0.6} t={t}/><PetitPoisson p={[-1.6,3.2,-0.6]} s={0.8} r={[0,0.6,0]} t={t} regard={[0.5,-0.5]} bouche={1.6}/></>}/>;};
export const Mini015:React.FC=()=>{const t=1.2;return <Affiche v={{p:[0.2,1.3,8.2],a:[0,3.1,0],fov:50,r:-0.03}} y={250} rot={-3} bloom={0.45} lignes={[{t:"PLUS FORT",taille:225},{t:"QU'UN AVION",c:J,taille:185}]} s={<><GrandStade t={t} c="soir" qui="rouge" saut={1}/><Avion p={[0.6,4.3,-2.2]} r={[-0.25,-0.4,0.12]} s={0.42}/><Confettis t={2} d={0.8}/><Perso x={-0.2} z={1.6} h={2.0} l={1.55} bras={[2.7,2.7]} bouche={2} sourcil={-1} regard={[0.2,0.6]} acc={["bandeau"]}/></>}/>;};
export const Mini016:React.FC=()=>{const t=1.2;return <Affiche v={{p:[-0.3,1.6,8.0],a:[0,3.0,0],fov:50,r:0.03}} y={250} rot={-3} bloom={0.6} lignes={[{t:"236 DB ?",taille:240},{t:"PIÈGE !",c:J,taille:270}]} s={<><Noir t={t} lum={1.5} c="#0c3a5a"/><Sonar t={t} ondes={[[0.5,[0.3,2.8,1],10],[0.9,[0.3,2.8,1],10]]} trace={1.4}/><Cachalot p={[0.4,3.0,-1.6]} r={[0.03,-0.35,0]} s={1.15} t={t} nez={0.5} lum={0.35}/><Perso acc={["masque"]} x={-1.2} y={0.2} z={2.0} h={1.5} l={1.12} tourne={0.4} regard={[0.4,0.7]} bouche={1.7} bras={[2.6,2.6]}/></>}/>;};
export const Mini017:React.FC=()=>{const t=1.2;return <Affiche v={{p:[0.4,1.2,8.6],a:[0,3.35,0],fov:50,r:-0.03}} y={250} rot={-3} bloom={0.45} lignes={[{t:"ELLE FOND",taille:225},{t:"LE BÉTON ?",c:J,taille:215}]} s={<><PasDeTir t={t} c="feu"/><Fusee p={[0.4,1.1,-0.8]} s={0.68} yeux={[-0.3,-0.5]} bouche={1.6} sourcil={0.8}/><Panache p={[0.4,1.2,-0.8]} t={t} h={1.6} s={1.1} sol={0}/>{[0,1,2].map(i=><Anneau key={i} p={[0.4,2.2,-0.6]} r={[Math.PI/2+0.25,0,0]} R={1.4+i*0.8} e={0.07-i*0.015} o={0.9-i*0.25}/>)}<Perso x={-1.3} z={2.1} h={1.5} l={1.12} tourne={0.4} regard={[0.5,0.8]} bouche={1.8} bras={[2.7,2.7]} sourcil={0.9}/></>}/>;};
export const Mini018:React.FC=()=>{const t=1.2;return <Affiche v={{p:[-0.3,1.3,9.0],a:[0,3.2,0],fov:50,r:0.02}} y={250} rot={-3} bloom={0.5} lignes={[{t:"ENTENDU À",taille:215},{t:"4 800 KM",c:J,taille:255}]} s={<><Large t={t} c="cendre"/><Volcan p={[0.5,-0.2,-2.4]} s={0.92} ouvre={1} t={t}/><Colonne p={[0.5,3.2,-2.4]} k={0.85} t={t} s={0.62}/><Palmier p={[-2.1,-0.1,0.2]} s={0.8} t={t} pen={0.4}/><Etincelles t={0.5} d={0} o={[0.5,3.5,-2]} n={90} v={5} haut={8} graine="m18" f={2.3}/><Perso theme="gris" acc={["chapeau","barbe"]} x={-0.9} y={0.1} z={2.2} h={1.6} l={1.12} tourne={0.4} regard={[0.4,0.4]} bouche={1.2} bras={[0.4,2.5]}/><P g="sph" p={[-0.9,-0.1,2.0]} s={[1.5,0.3,1.0]} c="#f0d090"/></>}/>;};
export const MiniLongue003:React.FC=()=>{const {width,height}=useVideoConfig(),t=1.3;const L=(s:string,T:number,c="#fff")=><div style={{fontSize:T,lineHeight:`${T}px`,letterSpacing:4,color:c,WebkitTextStroke:`${T*0.15}px ${C.encre}`,paintOrder:"stroke fill",whiteSpace:"nowrap"}}>{s}</div>;
  return <AbsoluteFill style={{background:"#02040b"}}><ThreeCanvas flat linear shadows width={width} height={height} gl={{antialias:false}}><CameraCine v={{p:[1.6,1.6,9.0],a:[1.6,2.6,0],fov:48,r:-0.03}}/><Table t={t} c="#5a1430"/><Volume k={6} t={t} p={[-1.8,3.2,-1.6]} s={1.0} texte={false}/><Flammes p={[-3.9,0,-1]} s={0.6} h={2.4} t={t} n={6}/><Perso x={-0.6} z={2.2} h={2.0} l={1.6} tourne={0.05} regard={[-0.3,0.6]} bouche={1.9} sourcil={0.9} bras={[2.7,2.7]} lueur={1.2}/><TerreOnde p={[4.2,1.5,-0.2]} s={1.35} t={t} a={[0.7,1.3]}/><pointLight position={[-1,3.4,6]} intensity={22} color="#fff0e2" distance={13}/><Halo p={[-1.8,3.2,-3]} s={12} c="#ff4a2a" f={0.3}/><Image bloom={0.5} expo={1.12} vignette={0.5}/></ThreeCanvas>
    <div style={{position:"absolute",left:985,top:120,width:900,textAlign:"center",rotate:"-4deg",fontFamily:POLICE,fontWeight:900}}>{L("LE BRUIT",205)}{L("LE PLUS FORT",158,J)}</div></AbsoluteFill>;};
void Cadran;
