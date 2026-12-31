/** Raccourcis de mise en scène (longue 3) : caméra à deux clés, titre 3D, ondes, courbe tracée, foule de curieux. */
import {useMemo} from "react";
import * as THREE from "three";
import {pop, V3} from "./marque";
import {Texte3D} from "./cine";
import {choc, trajet} from "./plan";
/** De la vue `a` (position, cible) à la vue `b`. `x` : secousses, focale, vie, roulis. */
export const cam=(t:number,d:number,f:number,a:[V3,V3],b:[V3,V3],x:{c?:[number,number][];fov?:number;vie?:number;r?:[number,number]}={})=>trajet(t,[[d,a[0],a[1],x.fov??50,x.r?.[0]??0.03],[f,b[0],b[1],x.fov??50,x.r?.[1]??-0.03]],x.c??[],x.vie??0.9);
export const OR="#ffc400",BL="#fffaf0",RO="#ff4524";
export const T3:React.FC<{t:number;d:number;x:string;y:number;h?:number;z?:number;c?:string;px?:number;bord?:string;r?:V3;f?:number}>=({t,d,x,y,h=0.9,z=-0.4,c=OR,px=0,bord,r,f=0.45})=><Texte3D t={x} p={[px,y,z]} h={h} rot={r} s={pop(t,d,0.28)*choc(t,d,0.12)} c={c} bord={bord??(c===OR?"#8a3a10":c===RO?"#5a0a00":"#2a3a78")} f={f}/>;
/** Anneau lumineux posé dans le plan (rayon, épaisseur, transparence). */
export const Anneau:React.FC<{p:V3;r?:V3;R:number;e?:number;c?:string;o?:number;f?:number}>=({p,r=[0,0,0],R,e=0.05,c="#ffe08a",o=1,f=1.4})=>o<=0.02||R<=0.01?null:<mesh position={p} rotation={r}><torusGeometry args={[R,e,8,64]}/><meshBasicMaterial color={new THREE.Color(c).multiplyScalar(f)} transparent opacity={o} depthWrite={false}/></mesh>;
/** Trait en relief qui passe par des points. */
export const Trait:React.FC<{pts:V3[];e?:number;c?:string;f?:number}>=({pts,e=0.04,c="#ff4524",f=1.4})=>{const g=useMemo(()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q))),Math.max(8,pts.length*3),e,6),[JSON.stringify(pts),e]);return <mesh geometry={g}><meshBasicMaterial color={new THREE.Color(c).multiplyScalar(f)}/></mesh>;};
