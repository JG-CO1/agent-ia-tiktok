import {useMemo} from "react";
import {useThree} from "@react-three/fiber";
import {random} from "remotion";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {C, V3} from "./marque";

export type Vue={p:V3;a:V3;fov:number};
export const Camera:React.FC<{v:Vue}>=({v})=>{const c=useThree(s=>s.camera) as THREE.PerspectiveCamera;c.position.set(...v.p);c.fov=v.fov;c.near=0.1;c.far=400;c.lookAt(...v.a);c.updateProjectionMatrix();c.updateMatrixWorld();return null;};
/** Position à l'écran d'un point 3D (pour accrocher un texte à un objet). */
export const projette=(v:Vue,p:V3,w:number,h:number)=>{const c=new THREE.PerspectiveCamera(v.fov,w/h,0.1,400);c.position.set(...v.p);c.lookAt(...v.a);c.updateMatrixWorld();c.updateProjectionMatrix();const q=new THREE.Vector3(...p).project(c);return{x:(q.x+1)/2*w,y:(1-q.y)/2*h,devant:q.z<1};};

/** Lumière + sol qui reçoit les ombres. `suit` = centre de la zone éclairée, `large` = sa taille. */
export const Lumiere:React.FC<{suit?:V3;large?:number;force?:number;ombre?:string}>=({suit=[0,0,0],large=12,force=1,ombre="#6b3f00"})=>{const cible=useMemo(()=>new THREE.Object3D(),[]);cible.position.set(...suit);cible.updateMatrixWorld();
  return <><hemisphereLight args={["#ffffff","#ffcf6a",1.8*force]}/><primitive object={cible}/>
  <directionalLight key={Math.round(large)} target={cible} position={[suit[0]-8,suit[1]+14,suit[2]+11]} intensity={2.6*force} castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-large} shadow-camera-right={large} shadow-camera-top={large} shadow-camera-bottom={-large} shadow-camera-near={0.5} shadow-camera-far={large*4+60} shadow-bias={-0.0006} shadow-normalBias={0.03}/>
  <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[600,600]}/><shadowMaterial color={ombre} opacity={0.4}/></mesh></>;};

const fenetres=(mur:string,on:string,off:string,graine:string,allume:number)=>{const c=document.createElement("canvas");c.width=512;c.height=2048;const x=c.getContext("2d")!;x.fillStyle=mur;x.fillRect(0,0,512,2048);
  for(let r=0;r<16;r++)for(let k=0;k<4;k++){x.fillStyle=random(`${graine}${r}-${k}`)<allume?on:off;x.beginPath();x.roundRect(26+k*122,r*128+26,82,84,8);x.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapT=THREE.RepeatWrapping;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return t;};
const PAS=16*0.36;
/** Tour qui sort du sol : `h` = hauteur. Les fenêtres suivent le toit. */
export const Tour:React.FC<{x:number;z:number;h:number;l?:number;mur?:string;on?:string;off?:string;graine:string;allume?:number;toit?:boolean;creux?:number}>=({x,z,h,l=1.3,mur=C.encre3d,on=C.jaune,off="#2c3145",graine,allume=0.6,toit=true,creux=0})=>{
  const t=useMemo(()=>fenetres(mur,on,off,graine,allume),[mur,on,off,graine,allume]);const g=useMemo(()=>new THREE.BoxGeometry(1,1,1),[]);const gt=useMemo(()=>new RoundedBoxGeometry(l*1.07,0.16,l*1.07,4,0.06),[l]);
  const H=Math.max(h-creux,0.02);t.repeat.set(1,H/PAS);t.offset.set(0,1-(H/PAS)%1-(creux?0:0.012));
  if(h<=0.02)return null;
  return <group position={[x,0,z]}><mesh geometry={g} scale={[l,H,l]} position={[0,H/2,0]} castShadow receiveShadow><meshStandardMaterial map={t} roughness={0.55}/></mesh>
    {toit?<mesh geometry={gt} position={[0,h,0]} castShadow receiveShadow><meshStandardMaterial color={mur} roughness={0.5}/></mesh>:null}</group>;};

export type Humeur={regard?:[number,number];bouche?:number;cligne?:number;sourcil?:number;ecrase?:number;tourne?:number};
/** Le petit rouge : la mascotte. `h` = hauteur totale de sa tour, sa tête reste en haut. */
export const PetitRouge:React.FC<{x:number;z:number;h:number;l?:number;humeur?:Humeur;corps?:boolean}>=({x,z,h,l=1.3,humeur={},corps=true})=>{
  const {regard=[0,0],bouche=0.35,cligne=0,sourcil=0,ecrase=1,tourne=0}=humeur;const g=useMemo(()=>new RoundedBoxGeometry(1,1,1,8,0.16),[]);
  const tete=Math.min(h,l)*ecrase,y=Math.max(h,tete)-tete/2+(h>l?(tete-l)/2:0);const o=Math.max(0.06,1-cligne);
  return <group><group>{corps&&h>l+0.02?<Tour x={x} z={z} h={h-l*0.93} l={l*0.92} mur="#e0371a" on={C.creme} off="#9c1e0a" graine="fr" allume={0.62} toit={false}/>:null}</group>
  <group position={[x,y,z]} rotation={[0,tourne,0]} scale={[l*(2-ecrase>1?1+(1-ecrase)*0.5:1/Math.sqrt(ecrase)),tete,l*(1+(1-ecrase)*0.4)]}>
    <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial color={C.rouge3d} roughness={0.42}/></mesh>
    {[-0.2,0.2].map(e=><group key={e} position={[e,0.13,0.49]}>
      <mesh scale={[0.185,0.215*o,0.09]}><sphereGeometry args={[1,40,40]}/><meshStandardMaterial color="#fff" roughness={0.25} emissive="#fff" emissiveIntensity={0.3}/></mesh>
      {o>0.25?<><mesh position={[regard[0]*0.085,regard[1]*0.11*o,0.062]} scale={[0.098,0.112*o,0.045]}><sphereGeometry args={[1,28,28]}/><meshBasicMaterial color={C.encre}/></mesh>
      <mesh position={[regard[0]*0.085+0.03,regard[1]*0.11+0.04,0.104]} scale={0.025}><sphereGeometry args={[1,14,14]}/><meshBasicMaterial color="#fff"/></mesh></>:null}
      {sourcil!==0?<mesh position={[0,0.27,0.03]} rotation={[0,0,-Math.sign(e)*sourcil*0.5]} scale={[0.3,0.055,0.05]}><boxGeometry/><meshBasicMaterial color="#7a1406"/></mesh>:null}</group>)}
    <mesh position={[0.0,-0.22,0.5]} scale={[0.05+bouche*0.05,0.02+bouche*0.11,0.02]}><sphereGeometry args={[1,28,28]}/><meshBasicMaterial color="#7a1406"/></mesh>
  </group></group>;};

/** Projection de morceaux (caisses, gouttes, poussière) : trajectoires calculées, donc stables au rendu. */
export const Eclats:React.FC<{t:number;d:number;n:number;o:V3;vie?:number;vx?:number;vy?:number;g?:number;taille?:number;couleurs:string[];forme?:"cube"|"bille";graine:string;etale?:number}>=({t,d,n,o,vie=1.4,vx=2.5,vy=5,g=9,taille=0.16,couleurs,forme="cube",graine,etale=0.35})=>{
  if(t<d||t>d+vie+etale)return null;return <group>{new Array(n).fill(0).map((_,i)=>{const r=(k:string)=>random(graine+k+i);const x=t-d-r("d")*etale;if(x<0||x>vie)return null;const a=r("a")*Math.PI*2,v=vx*(0.35+r("v")*0.65),y=o[1]+vy*(0.6+r("y")*0.5)*x-g*x*x/2;const s=taille*(0.6+r("s")*0.7)*Math.min(1,(vie-x)*4);
    return <mesh key={i} castShadow position={[o[0]+Math.cos(a)*v*x,Math.max(s/2,y),o[2]+Math.sin(a)*v*x]} rotation={[x*5*r("rx"),x*6*r("ry"),0]} scale={s}>{forme==="cube"?<boxGeometry/>:<sphereGeometry args={[0.62,14,14]}/>}<meshStandardMaterial color={couleurs[i%couleurs.length]} roughness={0.5}/></mesh>;})}</group>;};
export const Nuage:React.FC<{p:V3;s?:number;c?:string}>=({p,s=1,c="#fffaf0"})=><group position={p} scale={s}>{([[0,0,0,1],[0.95,-0.12,0.1,0.72],[-0.95,-0.15,0,0.68],[0.35,0.42,-0.1,0.72],[-0.42,0.32,0.1,0.6]] as const).map((b,i)=><mesh key={i} position={[b[0],b[1],b[2]]} scale={[b[3],b[3]*0.78,b[3]*0.8]}><sphereGeometry args={[1,24,24]}/><meshStandardMaterial color={c} roughness={0.9} emissive={c} emissiveIntensity={0.25}/></mesh>)}</group>;
const B:React.FC<{p:V3;s:V3;c:string;r?:number}>=({p,s,c,r=0.06})=>{const g=useMemo(()=>new RoundedBoxGeometry(s[0],s[1],s[2],3,Math.min(r,s[0]/2.1,s[1]/2.1,s[2]/2.1)),[s[0],s[1],s[2],r]);return <mesh geometry={g} position={p} castShadow receiveShadow><meshStandardMaterial color={c} roughness={0.5}/></mesh>;};
const Roue:React.FC<{p:V3;r?:number}>=({p,r=0.13})=><mesh position={p} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[r,r,0.09,20]}/><meshStandardMaterial color={C.encre3d}/></mesh>;
export const Voiture:React.FC=()=><group><B p={[0,0.24,0]} s={[1,0.26,0.46]} c={C.creme}/><B p={[-0.05,0.46,0]} s={[0.55,0.24,0.4]} c={C.encre3d}/>{[-0.3,0.3].flatMap(x=>[-0.22,0.22].map(z=><Roue key={x+"_"+z} p={[x,0.13,z]}/>))}</group>;
export const Train:React.FC=()=><group>{[0,-1.02,-2.04].map((x,i)=><group key={i} position={[x,0,0]}><B p={[0,0.36,0]} s={[0.96,0.5,0.46]} c={i?C.creme:C.encre3d} r={0.12}/><B p={[0,0.42,0]} s={[0.7,0.16,0.48]} c={i?C.encre3d:C.jaune} r={0.03}/></group>)}</group>;
export const Avion:React.FC=()=><group><B p={[0,0,0]} s={[1.5,0.28,0.28]} c={C.creme} r={0.13}/><B p={[0.05,0,0]} s={[0.36,0.05,1.7]} c={C.encre3d} r={0.02}/><B p={[-0.62,0.22,0]} s={[0.2,0.38,0.06]} c={C.rouge3d} r={0.02}/><B p={[-0.62,0.05,0]} s={[0.2,0.04,0.6]} c={C.encre3d} r={0.02}/></group>;
