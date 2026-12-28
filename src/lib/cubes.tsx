/** Beaucoup de boîtes (ou autre forme) d'un coup, chacune avec sa couleur : une seule pièce à dessiner. La liste doit rester la même tant que `cle` ne change pas. */
import {useEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {V3} from "./marque";
export type Boite={p:V3;s:V3;c:string;r?:V3};
export const Boites:React.FC<{l:()=>Boite[];cle:string;g?:"cube"|"cone"|"boule"|"cyl";ei?:number;ro?:number;ombre?:boolean}>=({l,cle,g="cube",ei=0,ro=0.8,ombre=true})=>{const r=useRef<THREE.InstancedMesh>(null);const L=useMemo(l,[cle]);const G=useMemo(()=>g==="cube"?new THREE.BoxGeometry(1,1,1):g==="cone"?new THREE.ConeGeometry(1,1,7):g==="cyl"?new THREE.CylinderGeometry(1,1,1,16):new THREE.IcosahedronGeometry(1,2),[g]);
  useEffect(()=>{const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),K=new THREE.Color();L.forEach((b,i)=>{M.compose(new THREE.Vector3(...b.p),Q.setFromEuler(E.set(...(b.r??[0,0,0]))),new THREE.Vector3(...b.s));r.current!.setMatrixAt(i,M);r.current!.setColorAt(i,K.set(b.c));});r.current!.instanceMatrix.needsUpdate=true;if(r.current!.instanceColor)r.current!.instanceColor.needsUpdate=true;},[L]);
  return <instancedMesh key={cle} ref={r} args={[G,undefined,L.length]} frustumCulled={false} castShadow={ombre} receiveShadow={ombre}><meshStandardMaterial roughness={ro} emissive="#ffffff" emissiveIntensity={ei}/></instancedMesh>;};
