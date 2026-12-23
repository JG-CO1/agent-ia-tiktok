import {Affiche} from "../lib/affiche";
import {Braises, Debris, Etincelles, Fumee, Halo, Onde} from "../lib/cine";
import {C} from "../lib/marque";
import {Perso} from "../lib/perso";
import {DecorNuit, Lampes} from "./debut";
/** Le géant s'écrase, le petit rouge hurle au premier plan. */
export const Mini001:React.FC=()=>{const t=0.62,I=0.4;return <Affiche v={{p:[0.4,0.55,7.4],a:[0.1,2.75,0],fov:52,r:0.05}} lignes={[{t:"4 FOIS",taille:300},{t:"LA FRANCE",c:C.jaune,taille:206}]} s={<><DecorNuit t={t}/><Lampes cible={[0,0,1]}/><pointLight position={[1.6,2.2,6.6]} intensity={12} color="#ffe6d0" distance={12}/><pointLight position={[0,1.5,-1]} intensity={26} color="#ff9a2a" distance={26}/>
  <Perso geant z={-3.6} x={0.7} h={8.2} l={3.4} regard={[-0.5,-0.9]} sourcil={-1.4} sourire={1.3} bras={[1.5,1.5]} lueur={1.15}/><Perso x={-0.75} z={3.0} h={1.85} l={1.35} regard={[0.5,0.9]} bouche={1.5} sourcil={1} bras={[2.7,2.7]} tourne={0.15} penche={0.1} lueur={1.3}/>
  <Onde t={t} d={I} o={[0,0,-2.6]} r={16} dur={0.75} f={3}/><Etincelles t={t} d={I} o={[0.4,0.2,-1.6]} n={170} v={13} haut={10} graine="ea" f={6}/><Debris t={t} d={I} o={[0.4,0.1,-1.4]} n={40} v={9} haut={9} taille={0.36} graine="da"/><Fumee t={t} d={I} o={[0.4,0,-2]} n={16} vx={8} taille={3.4} c="#c98a5a" graine="fa" op={0.35}/><Halo p={[0.4,0.6,-1.6]} s={12} c="#ff9a3a" f={0.35}/><Braises t={t} o={[0,4,2]} b={[13,10,12]}/></>}/>;};
