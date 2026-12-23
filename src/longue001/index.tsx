/** Vidéo longue 1 : « L'ascenseur aux 5 duels ». Enchaîne les passages et les 5 épisodes en 16:9 (episodes/longue001/montage.json, fait par tools/longue.py). */
import {AbsoluteFill, Sequence, useCurrentFrame} from "remotion";
import montage from "../../episodes/longue001/montage.json";
import {entre} from "../lib/plan";
import {doux} from "../lib/marque";
import {Duel} from "../ep001/Duel";
import {Film002} from "../ep002";
import {Film003} from "../ep003";
import {Film004} from "../ep004";
import {Film005} from "../ep005";
import {Liens001} from "../liens001";
import {Etage, Portes} from "../liens001/decor";
const FILMS:Record<string,React.FC<{suite?:boolean}>>={ep001:Duel,ep002:Film002,ep003:Film003,ep004:Film004,ep005:Film005,liens001:Liens001};
const Habillage:React.FC<{n:number;duree:number}>=({n,duree})=>{const f=useCurrentFrame();return <><AbsoluteFill style={{background:"#fff3da",opacity:Math.pow(1-entre(f,0,7),2)*0.9}}/><Etage n={n}/><Portes n={n} o={1-doux(entre(f,duree-11,duree-1))}/></>;};
export const DL=montage.reduce((a,m)=>a+m.n,0);
export const Longue001:React.FC=()=><AbsoluteFill style={{background:"#02040b"}}>{montage.map((m,i)=>{const F=FILMS[m.src];return <Sequence key={i} from={m.a} durationInFrames={m.n} name={m.src}><Sequence from={-m.de}><F suite/></Sequence>{m.etage?<Habillage n={m.etage} duree={m.n}/>:null}</Sequence>;})}</AbsoluteFill>;
