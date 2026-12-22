/** Les personnages : le petit rouge et le géant. Corps d'immeuble, bras, jambes, visage. */
import {useMemo} from "react";
import {random} from "remotion";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {C, V3} from "./marque";
export type Acteur={x?:number;y?:number;z?:number;/** hauteur totale */h:number;/** largeur */l?:number;saut?:number;penche?:number;incline?:number;tourne?:number;/** 1 = normal, 0.3 = aplati */ecrase?:number;/** course : nombre de pas */pas?:number|null;/** angle des bras (rad), 0 = le long du corps, 3 = levés */bras?:[number,number];regard?:[number,number];bouche?:number;cligne?:number;sourcil?:number;sourire?:number;lueur?:number;echelle?:number};
const fen=(g:string,on:string,off:string,mur:string,al:number,em:boolean)=>{const c=document.createElement("canvas");c.width=512;c.height=2048;const x=c.getContext("2d")!;x.fillStyle=em?"#000":mur;x.fillRect(0,0,512,2048);for(let r=0;r<16;r++)for(let k=0;k<4;k++){const a=random(g+r+"-"+k)<al;x.fillStyle=a?on:em?"#000":off;x.beginPath();x.roundRect(26+k*122,r*128+26,82,84,8);x.fill();}const t=new THREE.CanvasTexture(c);if(!em)t.colorSpace=THREE.SRGBColorSpace;else t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;};
const R=(n:number,p:V3,s:V3,m:React.ReactNode,rot:V3=[0,0,0])=><mesh key={n} position={p} rotation={rot} scale={s} castShadow>{m}</mesh>;
export const Perso:React.FC<Acteur&{geant?:boolean}>=({geant=false,x=0,y=0,z=0,h,l=1.3,saut=0,penche=0,incline=0,tourne=0,ecrase=1,pas=null,bras=[0.25,0.25],regard=[0,0],bouche=0.3,cligne=0,sourcil=0,sourire=0,lueur=1,echelle=1})=>{
  const T=useMemo(()=>geant?{mur:"#10162c",on:"#ffc23a",off:"#1b2340",al:0.66,tete:"#151c36",mem:"#0c1124",pied:"#070a16",neon:"#ff9a1a"}:{mur:"#d8321a",on:"#ffe6b0",off:"#8e1b0a",al:0.6,tete:C.rouge,mem:"#b52410",pied:"#5c0f05",neon:"#ff3a18"},[geant]);
  const tx=useMemo(()=>({a:fen(geant?"g":"r",T.on,T.off,T.mur,T.al,false),e:fen(geant?"g":"r",T.on,T.off,T.mur,T.al,true)}),[geant,T]);
  const cube=useMemo(()=>new RoundedBoxGeometry(1,1,1,8,0.15),[]),boite=useMemo(()=>new THREE.BoxGeometry(1,1,1),[]);
  const J=l*0.36,H=Math.max(h-J,l*0.98),corps=H-l*0.93;const st=l*0.277;const rep=Math.max(corps,0.01)/(16*st);tx.a.repeat.set(1,rep);tx.e.repeat.set(1,rep);tx.a.offset.set(0,1-(rep%1));tx.e.offset.set(0,1-(rep%1));
  const k=1/Math.sqrt(Math.max(ecrase,0.05)),o=Math.max(0.06,1-cligne);const c=pas===null?0:pas*Math.PI*2,ja=pas===null?0:Math.sin(c)*0.95,jb=pas===null?0:Math.sin(c+Math.PI)*0.95,bob=pas===null?0:Math.abs(Math.sin(c))*0.12*l;
  const membre=(px:number,py:number,rx:number,rz:number,L:number,w:number,pied:boolean,n:number)=><group key={n} position={[px,py,0]} rotation={[rx,0,rz]}><mesh position={[0,-L/2,0]} scale={[w,L,w]} geometry={cube} castShadow><meshStandardMaterial color={T.mem} roughness={0.5}/></mesh><mesh position={[0,-L,pied?w*0.4:0]} scale={pied?[w*1.5,w*0.85,w*2.2]:[w*1.45,w*1.45,w*1.45]} geometry={cube} castShadow><meshStandardMaterial color={pied?T.pied:T.tete} emissive={pied?"#000":T.tete} emissiveIntensity={pied?0:0.12} roughness={0.45}/></mesh></group>;
  return <group position={[x,y+saut+bob,z]} rotation={[incline,tourne,penche]} scale={echelle}><group scale={[k,ecrase,k]}>
    {membre(-l*0.24,J*1.12,ja,0,J*0.95,l*0.17,true,1)}{membre(l*0.24,J*1.12,jb,0,J*0.95,l*0.17,true,2)}
    {corps>0.03?<><mesh geometry={boite} position={[0,J+corps/2,0]} scale={[l*0.92,corps,l*0.92]} castShadow receiveShadow><meshStandardMaterial map={tx.a} emissiveMap={tx.e} emissive="#ffffff" emissiveIntensity={(geant?0.95:0.5)*lueur} roughness={0.42} metalness={0.25}/></mesh>
      {geant?([-1,1] as const).flatMap(a=>([-1,1] as const).map(b=><mesh key={a+"_"+b} position={[a*l*0.465,J+corps/2,b*l*0.465]} scale={[l*0.022,corps,l*0.022]}><boxGeometry/><meshBasicMaterial color={new THREE.Color(T.neon).multiplyScalar(1.9*lueur)}/></mesh>)):null}</>:null}
    <group position={[0,J+corps+l*0.5-l*0.03,0]}>
      <mesh geometry={cube} scale={[l,l,l]} castShadow receiveShadow><meshStandardMaterial color={T.tete} emissive={geant?"#1a2040":"#ff2a08"} emissiveIntensity={geant?0.35:0.1*lueur} roughness={0.33} metalness={geant?0.4:0.05}/></mesh>
      {geant?<mesh position={[0,l*0.5,0]}><boxGeometry args={[l*0.8,l*0.03,l*0.8]}/><meshBasicMaterial color={new THREE.Color(T.neon).multiplyScalar(1.8*lueur)}/></mesh>:null}
      {([-1,1] as const).map(e=><group key={e} position={[e*l*0.2,l*0.12,l*0.49]} scale={l}>
        {geant?<><mesh scale={[0.15,0.13*o,0.05]}><sphereGeometry args={[1,28,28]}/><meshBasicMaterial color={new THREE.Color("#ffb82a").multiplyScalar(1.35*lueur)}/></mesh><mesh position={[regard[0]*0.07,regard[1]*0.06,0.035]} scale={[0.05,0.075*o,0.03]}><sphereGeometry args={[1,20,20]}/><meshBasicMaterial color="#120a00"/></mesh>
          <mesh position={[0,0.1-(sourcil<0?0.055*sourcil:-0.02*sourcil),0.03]} rotation={[0,0,e*(0.42+sourcil*0.32)]} scale={[0.36,0.11,0.09]} geometry={boite}><meshStandardMaterial color={T.tete} roughness={0.5}/></mesh></>
        :<><mesh scale={[0.185,0.215*o,0.09]}><sphereGeometry args={[1,36,36]}/><meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={0.12} roughness={0.2}/></mesh>{o>0.25?<><mesh position={[regard[0]*0.085,regard[1]*0.11*o,0.062]} scale={[0.092,0.106*o,0.045]}><sphereGeometry args={[1,24,24]}/><meshBasicMaterial color="#0b0c14"/></mesh><mesh position={[regard[0]*0.085+0.03,regard[1]*0.11+0.04,0.1]} scale={0.026}><sphereGeometry args={[1,12,12]}/><meshBasicMaterial color="#fff"/></mesh></>:null}
          {Math.abs(sourcil)>0.05?<mesh position={[0,0.27,0.03]} rotation={[0,0,-e*sourcil*0.5]} scale={[0.3,0.06,0.06]} geometry={boite}><meshBasicMaterial color="#6b0f03"/></mesh>:null}</>}</group>)}
      {sourire>0.05?<mesh position={[0,-l*0.17,l*0.5]} rotation={[0,0,Math.PI]} scale={[l,l*sourire,l]}><torusGeometry args={[0.17,0.035,10,24,Math.PI]}/><meshBasicMaterial color={geant?new THREE.Color("#ffb82a").multiplyScalar(2):"#6b0f03"}/></mesh>
        :<mesh position={[0,-l*0.21,l*0.5]} scale={[l*(0.06+bouche*0.07),l*(0.02+bouche*0.13),l*0.025]}><sphereGeometry args={[1,24,24]}/><meshBasicMaterial color={geant?new THREE.Color("#ffb82a").multiplyScalar(1.8):"#4a0a02"}/></mesh>}
      {membre(-l*0.53,-l*0.12,ja*-0.9,-bras[0],l*0.42,l*0.13,false,3)}{membre(l*0.53,-l*0.12,jb*-0.9,bras[1],l*0.42,l*0.13,false,4)}
    </group></group></group>;};
void R;
