import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {V3, doux} from "./marque";
/** Vue de caméra : position, cible, focale, roulis. */
export type Vue={p:V3;a:V3;fov:number;r?:number};
export const CameraCine:React.FC<{v:Vue}>=({v})=>{const c=useThree(s=>s.camera) as THREE.PerspectiveCamera;c.up.set(Math.sin(v.r??0),Math.cos(v.r??0),0);c.position.set(...v.p);c.fov=v.fov;c.near=0.05;c.far=700;c.lookAt(...v.a);c.updateProjectionMatrix();c.updateMatrixWorld();return null;};
type Cle=[number,V3,V3,number?,number?];
/** Trajet de caméra par points clés [temps, position, cible, focale, roulis] + tremblé d'épaule + secousses [instant, force]. */
export const trajet=(t:number,k:Cle[],chocs:[number,number][]=[],vie=1,e=doux):Vue=>{let i=0;while(i+1<k.length&&t>=k[i+1][0])i++;const a=k[i],b=k[Math.min(i+1,k.length-1)],x=a===b?0:e(Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))));const m=(p:number,q:number)=>p+(q-p)*x;const D=Math.hypot(a[1][0]-a[2][0],a[1][1]-a[2][1],a[1][2]-a[2][2])*0.006*vie;
  let sx=Math.sin(t*2.3)*D+Math.sin(t*5.1+1)*D*0.4,sy=Math.sin(t*1.9+2)*D+Math.sin(t*4.3)*D*0.4,r=Math.sin(t*1.3)*0.012*vie;for(const [d,f] of chocs){const q=t-d;if(q>0&&q<0.9){const g=f*Math.pow(1-q/0.9,2.4);sx+=g*Math.sin(q*88);sy+=g*Math.sin(q*103+1);r+=g*0.05*Math.sin(q*71+2);}}
  return{p:[m(a[1][0],b[1][0])+sx,m(a[1][1],b[1][1])+sy,m(a[1][2],b[1][2])],a:[m(a[2][0],b[2][0])+sx*0.8,m(a[2][1],b[2][1])+sy*0.8,m(a[2][2],b[2][2])],fov:m(a[3]??40,b[3]??40),r:m(a[4]??0,b[4]??0)+r};};
/** Pic bref (0→1→0) pour les flashs et les flous d'impact. */
export const pic=(t:number,d:number,dur=0.35)=>t<d||t>d+dur?0:Math.pow(1-(t-d)/dur,2);
export const lim=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const entre=(t:number,a:number,b:number)=>lim((t-a)/(b-a));
export const lerp=(a:number,b:number,x:number)=>a+(b-a)*x;
/** Chute puis rebond amorti : hauteur au-dessus du sol. */
export const chute=(t:number,d:number,impact:number,H:number)=>t<=d?H:t<impact?H*(1-Math.pow((t-d)/(impact-d),2)):t<impact+0.22?H*0.012*Math.sin((t-impact)/0.22*Math.PI):0;
export const choc=(t:number,d:number,f=0.45,dur=0.5)=>{const x=(t-d)/dur;return x<0||x>1?1:1-f*Math.exp(-5*x)*Math.cos(x*17);};
