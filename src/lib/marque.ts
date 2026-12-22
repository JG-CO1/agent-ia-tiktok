import {loadFont} from "@remotion/fonts";
import {staticFile, Easing, interpolate} from "remotion";
export const C={jaune:"#FFC400",encre:"#171A26",rouge:"#FF4524",creme:"#FFF3D6",encre3d:"#0b0f20",rouge3d:"#FF4524"};
export const POLICE="GrosEcart";
loadFont({family:POLICE,url:staticFile("police.woff2"),weight:"900"});
export type V3=[number,number,number];
export const doux=Easing.bezier(0.65,0,0.35,1), sortie=Easing.bezier(0.16,1,0.3,1);
/** Valeur animée par points clés [temps, valeur]. */
export const kf=(t:number,k:[number,number][],e=doux)=>k.length===1?k[0][1]:interpolate(t,k.map(x=>x[0]),k.map(x=>x[1]),{easing:e,extrapolateLeft:"clamp",extrapolateRight:"clamp"});
/** Apparition avec rebond, de 0 à 1. */
export const pop=(t:number,d:number,dur=0.5)=>{const x=(t-d)/dur;if(x<=0)return 0;if(x>=1)return 1;const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
export const secousse=(t:number,d:number,dur:number,f:number):V3=>{const x=(t-d)/dur;if(x<0||x>1)return[0,0,0];const a=f*Math.pow(1-x,2);return[a*Math.sin(t*71),a*Math.sin(t*83+1),a*0.4*Math.sin(t*59+2)];};
const h2=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const mixe=(a:string,b:string,x:number)=>{const A=h2(a),B=h2(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*x)).join(",")})`;};
/** Couleur qui change aux instants donnés (fondu court). */
export const ciel=(t:number,k:[number,string][],f=0.28)=>{let i=0;while(i+1<k.length&&t>=k[i+1][0])i++;if(i===0)return mixe(k[0][1],k[0][1],0);return mixe(k[i-1][1],k[i][1],Math.min(1,(t-k[i][0])/f));};
export const fmt=(n:number)=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,"\u202f");
