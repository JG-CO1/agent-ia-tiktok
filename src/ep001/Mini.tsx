import {Affiche} from "../lib/affiche";
import {Braises, Debris, Etincelles, Fumee} from "../lib/cine";
import {C} from "../lib/marque";
import {Perso} from "../lib/perso";
import {DecorNuit, Lampes} from "./debut";
/** Le géant ricane en haut, le petit rouge hurle en bas, le texte entre les deux. */
export const Mini001:React.FC=()=>{const t=0.7,I=0.4;return <Affiche v={{p:[0.2,1.2,9],a:[0,3.55,0],fov:51,r:0.03}} y={835} expo={1.12} bloom={0.6} lignes={[{t:"4 FOIS",taille:290},{t:"LA FRANCE",c:C.jaune,taille:196}]} s={<><DecorNuit t={t} trou={(x,z)=>Math.hypot(x,z)<13||(Math.abs(x)<8&&z>0)} astre={[0.35,0.3,-1]}/><Lampes cible={[0,3,0]} i1={2.2}/><pointLight position={[1.6,2.6,5]} intensity={14} color="#ffe6d0" distance={11}/><pointLight position={[-1.5,6.4,3.4]} intensity={46} color="#ffd9b0" distance={12}/>
  <Perso geant z={-2} x={0} h={7.2} l={3.7} regard={[0.05,-0.9]} sourcil={0.1} sourire={1.3} bras={[1.7,1.7]} lueur={0.9} incline={0.06}/><Perso x={0} z={2.1} h={1.55} l={1.2} regard={[0,0.9]} bouche={1.5} sourcil={1} bras={[2.7,2.7]} lueur={1.3}/>
  <Etincelles t={t} d={I} o={[0,0.2,-0.6]} n={130} v={11} haut={8} graine="ea" f={2.6} c="#ff8a2a"/><Debris t={t} d={I} o={[0,0.1,-0.8]} n={30} v={9} haut={8} taille={0.3} graine="da"/><Fumee t={t} d={I} o={[0,0,-1]} n={14} vx={7} taille={2.6} c="#a86a4a" graine="fa" op={0.3}/><Braises t={t} o={[0,4,2]} b={[13,10,12]}/></>}/>;};
