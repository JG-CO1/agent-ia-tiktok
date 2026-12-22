import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import data from "../../episodes/ep001/data.json";
import voixJson from "../../episodes/ep001/voix.json";
import {C, POLICE, V3, ciel, doux, kf, pop, secousse} from "../lib/marque";
import {Avion, Camera, Eclats, Lumiere, Nuage, PetitRouge, Tour, Train, Voiture, Vue, projette} from "../lib/scene";
import {Annee, Etiquette, Source, SousTitres, Voix, reperes} from "../lib/ecran";

const voix=voixJson as Voix, R=reperes(voix), {deb,fin,mot}=R;
export const DUREE=voix.duree;
const PAYS=data.pays as Record<string,Record<string,number>>;
export const valeur=(p:string,an:number)=>{const d=PAYS[p],a=Math.floor(an),y=Object.keys(d).map(Number);const g=(q:number)=>{if(d[q]!==undefined)return d[q];const b=y.filter(v=>v<=q).pop();return d[b??y[0]];};return g(a)+(g(Math.min(2018,a+1))-g(a))*(an-a);};
const K=3500, POS:{[k:string]:[number,number]}={ar:[-0.9,0],fr:[0.9,0],us:[-3.6,-2.4],qa:[3.6,-2.8],kr:[2.72,0.1]};
const tExp=deb("explose")-0.62, tRew=mot("coree","1950"), tRem=mot("coree","huit")+1.0, tFin=DUREE-1.75;
/** année affichée à chaque instant */
export const annee=(t:number)=>{const k:[number,number][]=[[0,1900],[deb("argentine")+0.4,1900],[fin("argentine")-0.6,1910],[deb("guerre")-0.1,1910],[deb("guerre")+1.0,1945],[fin("guerre")-0.1,1945],[deb("monstre")+0.3,1949],[deb("qatar")-0.3,1949],[deb("qatar")-0.1,1950],[deb("france")+0.5,1950],[fin("france")-0.2,1975],[fin("cale"),1980],[deb("chute")+0.6,1980],[mot("chute","double"),1984],[fin("chute"),1987],[fin("gaz")-0.5,1990],[tExp,1990],[fin("explose")-0.1,2012],[deb("coree")+0.5,2018],[tRew-0.15,2018],[tRew+0.65,1950],[tRem,1950],[mot("coree","2018")+0.5,2018],[tFin,2018],[DUREE-0.35,1900]];
  let i=0;while(i+1<k.length&&t>=k[i+1][0])i++;if(i===k.length-1)return k[i][1];const x=Math.max(0,(t-k[i][0])/(k[i+1][0]-k[i][0]));const lent=k[i+1][0]-k[i][0]>2.2;return k[i][1]+(k[i+1][1]-k[i][1])*(lent?x:doux(x));};
type Ctx={F:number;A:number;Q:number;Co:number;U:number};type Cle={t:number;p:(c:Ctx)=>V3;a:(c:Ctx)=>V3};
const CAM:Cle[]=[
 {t:0,p:()=>[-0.6,1.7,11],a:()=>[0,0.78,0]},{t:fin("hook"),p:()=>[0.5,1.35,9.6],a:()=>[0,0.74,0]},{t:fin("question"),p:()=>[0.3,1.1,8.2],a:()=>[0.03,0.8,0]},
 {t:fin("question")+0.12,p:()=>[2.9,1.35,6.4],a:()=>[0.95,0.72,0]},{t:deb("argentine")-0.12,p:()=>[1.5,1.15,5.7],a:()=>[0.9,0.7,0]},
 {t:deb("argentine")-0.1,p:()=>[-3.6,2.3,10.6],a:()=>[-0.15,0.95,0]},{t:fin("argentine"),p:()=>[-1.3,1.5,9.4],a:()=>[-0.05,1.0,0]},
 {t:deb("guerre")+0.9,p:()=>[0,1.0,10],a:()=>[0,1.05,0]},{t:deb("monstre")-0.1,p:()=>[1.9,1.2,8.6],a:()=>[0.15,1.0,0]},
 {t:deb("monstre")-0.08,p:()=>[-0.7,0.75,5.6],a:()=>[0.98,0.95,0]},{t:deb("qatar")-0.32,p:()=>[-0.4,0.7,5.0],a:()=>[1.0,1.0,0]},
 {t:deb("qatar")-0.3,p:()=>[-2.6,0.8,14],a:()=>[1.9,3.0,-1.6]},{t:deb("qatar")+1.3,p:()=>[-3.2,1.4,24],a:()=>[1.5,6.4,-1.6]},{t:mot("qatar","trois")-0.2,p:()=>[-2,3.5,29],a:()=>[0.6,6.6,-1.8]},{t:fin("qatar"),p:()=>[0.4,5.5,30],a:()=>[0.05,6.6,-1.8]},
 {t:deb("france")-0.1,p:c=>[-1.9,c.F+1.1,10.2],a:c=>[0.7,c.F-0.7,0]},{t:fin("france"),p:c=>[2.7,c.F+0.9,11.5],a:c=>[0.6,c.F-1.2,0]},
 {t:fin("france")+0.1,p:c=>[-4.8,c.A+1.0,9.6],a:c=>[-0.55,c.A-0.45,0]},{t:deb("chute")-0.1,p:c=>[-3.2,c.A+0.5,8.6],a:c=>[-0.6,c.A-0.4,0]},
 {t:deb("chute")-0.08,p:()=>[-3,8.5,29],a:()=>[1.6,7.0,-1.2]},{t:mot("chute","double")+0.1,p:c=>[-2.2,c.F+1.4,18],a:c=>[1.7,c.F-2.4,-1]},{t:deb("gaz")-0.1,p:c=>[-1.4,c.F+1.2,15],a:c=>[1.5,c.F-2.0,-0.8]},
 {t:deb("gaz")-0.08,p:()=>[5.6,1.7,9.5],a:()=>[3.3,1.9,-2.8]},{t:tExp,p:()=>[4.6,0.7,7.6],a:()=>[3.5,2.2,-2.8]},
 {t:fin("explose")-0.25,p:()=>[-7,13,92],a:()=>[1.4,25.5,-2]},{t:deb("coree")-0.12,p:()=>[-9,14,92],a:()=>[1.4,25.5,-2]},
 {t:deb("coree")-0.1,p:c=>[5.4,c.F*0.5+1.6,9.5+c.F*1.9],a:c=>[1.8,c.F*0.72+0.3,0]},{t:fin("coree"),p:c=>[2.6,c.F*0.55+1.2,9.2+c.F*1.85],a:c=>[1.8,c.F*0.73+0.3,0]},
 {t:deb("bilan")-0.12,p:()=>[-3.4,7,32],a:()=>[0,8.7,0]},{t:fin("bilan"),p:()=>[-2.2,6.4,30.5],a:()=>[-0.1,8.6,0]},{t:tFin,p:()=>[0.4,6.4,30.5],a:()=>[0,8.6,0]},{t:DUREE-0.2,p:()=>[-0.6,1.7,11],a:()=>[0,0.78,0]}];
const vue=(t:number,c:Ctx):Vue=>{let i=0;while(i+1<CAM.length&&t>=CAM[i+1].t)i++;const n=CAM[Math.min(i+1,CAM.length-1)],m=CAM[i];const x=n===m?0:doux(Math.min(1,(t-m.t)/(n.t-m.t)));const l=(a:V3,b:V3):V3=>[0,1,2].map(q=>a[q]+(b[q]-a[q])*x) as V3;
  const s1=secousse(t,deb("qatar")-0.25,1.1,0.35),s2=secousse(t,tExp,1.6,0.8),s3=secousse(t,deb("guerre")+0.7,0.8,0.12);const p=l(m.p(c),n.p(c)),a=l(m.a(c),n.a(c));return{fov:34,p:[p[0]+s1[0]+s2[0]+s3[0],p[1]+s1[1]+s2[1]+s3[1],p[2]],a:[a[0]+s1[0]*0.6+s2[0]*0.6+s3[0],a[1]+s1[1]*0.6+s2[1]*0.6+s3[1],a[2]]};};

export const Ep001:React.FC=()=>{const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=f/fps,an=annee(t);
  const naitQ=pop(t,deb("qatar")-0.28,0.75),naitK=pop(t,mot("coree","Corée")-0.1,0.45),naitU=pop(t,mot("qatar","trois")-0.5,0.5);const retour=t>tFin?1-doux(Math.min(1,(t-tFin)/1.1)):1;
  const val={fr:valeur("fr",an),ar:valeur("ar",an),us:valeur("us",an),qa:valeur("qa",Math.max(1950,an)),kr:valeur("kr",an)};
  const h={fr:val.fr/K,ar:val.ar/K,us:val.us/K*naitU*retour,qa:val.qa/K*naitQ*retour,kr:val.kr/K*naitK*retour};
  const ctx:Ctx={F:h.fr,A:h.ar,Q:h.qa,Co:h.kr,U:h.us},v=vue(t,ctx);
  const fond=ciel(t,[[0,C.jaune],[deb("guerre")-0.05,"#B98A35"],[deb("monstre")-0.08,C.encre],[deb("qatar")-0.3,"#FF9A1F"],[deb("france")-0.1,C.jaune],[fin("france")+0.1,C.creme],[deb("chute")-0.08,"#FF9A1F"],[deb("gaz")-0.08,C.encre],[tExp,C.jaune],[deb("coree")-0.1,C.creme],[deb("bilan")-0.12,C.jaune]],0.2);
  const sombre=(t>deb("monstre")-0.08&&t<deb("qatar")-0.3)||(t>deb("gaz")-0.08&&t<tExp);const encre=sombre?C.creme:C.encre;
  const X=(k:[number,number][])=>kf(t,k);const cl=[1.9,5.6,8.4,12.9,18.6,26.2,34.1,41,49.2,56.5,64.3].reduce((m,q)=>Math.max(m,1-Math.min(1,Math.abs(t-q)/0.09)),0);
  const gx=X([[0,-0.9],[2.6,-0.9],[2.9,0],[4.5,0],[4.7,-0.8],[6.1,-0.6],[6.3,0],[10.3,0],[10.8,-0.9],[deb("guerre"),-0.9],[deb("guerre")+0.6,-0.5],[deb("monstre")-0.1,-0.6],[deb("monstre")+0.35,0.95],[deb("france")-0.2,0.8],[deb("france")+0.2,0.1],[mot("france","voitures")-0.1,0.1],[mot("france","voitures")+0.2,-0.6],[mot("france","trains"),0.5],[mot("france","avions"),0.7],[fin("france"),0],[fin("france")+0.3,-0.9],[deb("chute"),-0.7],[deb("chute")+0.4,0.9],[mot("chute","double"),0.6],[mot("chute","double")+0.3,0],[tExp,0.4],[tExp+0.3,0.9],[deb("coree"),0.8],[tRem,0.9],[fin("coree"),0.95],[deb("bilan"),-0.7],[deb("boucle"),-0.5],[deb("boucle")+0.4,0],[tFin,0],[DUREE-0.4,-0.9]]);
  const gy=X([[0,0.05],[deb("argentine"),0],[fin("argentine"),0.5],[deb("guerre")+0.6,-0.4],[deb("monstre")-0.1,0.1],[deb("monstre")+0.4,0.95],[deb("france")-0.2,0.9],[deb("france")+0.2,0.1],[fin("france"),0.2],[fin("france")+0.3,-0.8],[deb("chute"),-0.6],[deb("chute")+0.4,0.8],[mot("chute","double"),-0.6],[mot("chute","double")+0.4,0],[tExp,-0.4],[tExp+0.3,1],[deb("coree"),0.1],[tRew+0.5,-0.7],[tRem,-0.7],[mot("coree","2018")+0.4,0.05],[deb("bilan"),-0.8],[deb("boucle")+0.4,0],[DUREE-0.4,0.05]]);
  const bouche=X([[0,0.25],[4.4,0.25],[4.9,0.9],[6.2,0.9],[6.4,0.15],[10.4,0.2],[13.8,0.7],[deb("guerre"),0.5],[deb("monstre")-0.1,0.2],[deb("monstre")+0.3,1.2],[deb("france")-0.2,1],[deb("france")+0.2,0.1],[fin("cale"),0.1],[deb("chute")+1.5,0.5],[mot("chute","double"),0.1],[tExp,0.4],[tExp+0.25,1.3],[deb("coree"),0.8],[tRew,0.2],[mot("coree","2018")+0.5,0.9],[deb("bilan"),0.4],[deb("boucle")+0.4,0.1],[tFin,0.2],[DUREE-0.4,0.25]]);
  const sour=X([[0,0],[deb("argentine")+2.8,0],[deb("argentine")+3.2,-0.6],[deb("guerre")+0.3,0.9],[deb("monstre")-0.12,0.9],[deb("monstre")-0.07,0.01],[deb("france")+0.1,0],[deb("france")+0.4,-0.7],[fin("france"),-0.7],[fin("france")+0.3,0],[mot("chute","double")-0.1,0],[mot("chute","double")+0.15,-0.8],[deb("gaz"),0],[DUREE,0]]);
  const saut=(d:number)=>{const x=(t-d)/0.45;return x>0&&x<1?1+0.16*Math.sin(x*Math.PI*2)*(1-x):1;};const ecr=[0.5,4.5,deb("guerre")+0.85,deb("monstre")+0.25,mot("chute","double"),mot("coree","colle"),mot("boucle","prochaine")].reduce((m,d)=>m*saut(d),1);
  const lab=(k:keyof typeof val,x=0,dy=0.34)=>{const q=projette(v,[POS[k][0],Math.max(h[k],k==="fr"?1.0:0)+dy,POS[k][1]],width,height);return{x:Math.min(905,Math.max(180,q.x+x)),y:Math.min(1290,Math.max(620,q.y-14))};};
  const vis=(p:[number,number][])=>p.reduce((m,[a,b])=>Math.max(m,Math.min(pop(t,a,0.3),t<b?1:Math.max(0,1-(t-b)/0.12))),0);
  const oF=vis([[-1,fin("question")],[mot("regle","petit")-0.1,fin("regle")+0.1],[mot("argentine","passe"),deb("monstre")-0.1],[deb("france")+0.3,fin("france")],[deb("chute"),deb("gaz")-0.1],[tExp+1.1,deb("coree")-0.12],[tRew-0.4,DUREE+1]]);
  const oA=vis([[-1,fin("question")],[mot("argentine","passe"),deb("monstre")-0.1],[deb("cale"),fin("cale")],[deb("bilan"),DUREE+1]]);
  const oQ=vis([[deb("qatar")+0.45,fin("qatar")],[deb("chute"),deb("gaz")-0.1],[tExp+0.5,deb("coree")-0.12]]),oU=vis([[mot("qatar","trois"),fin("qatar")]]),oK=vis([[mot("coree","Corée")+0.1,deb("bilan")-0.12]]);
  const orb=(d:number,r:number,s:number,y:number):{p:V3;ry:number;o:number}=>{const a=(t-d)*s-0.6;return{p:[POS.fr[0]+Math.sin(a)*r,h.fr+y,Math.cos(a)*r],ry:a,o:Math.min(pop(t,d,0.4),t>fin("france")-0.05?0:1)};};
  const vo=orb(mot("france","voitures")-0.05,1.45,1.25,-1.75),tr=orb(mot("france","trains")-0.05,1.75,1.1,-2.9),av=orb(mot("france","avions")-0.05,1.9,1.3,0.55);
  const large=Math.max(9,Math.min(60,Math.hypot(v.p[0]-v.a[0],v.p[1]-v.a[1],v.p[2]-v.a[2])*0.62));const zoomAn=1+0.05*Math.max(0,1-Math.abs(an-Math.round(an))*0)*0+0.18*Math.max(0,1-(t-(deb("guerre")+0.95))/0.3)*(t>deb("guerre")+0.95?1:0)+0.22*Math.max(0,1-(t-deb("qatar")+0.12)/0.3)*(t>deb("qatar")-0.12?1:0);
  return <AbsoluteFill style={{background:fond}}>
    <ThreeCanvas flat shadows width={width} height={height} style={{background:"transparent"}}>
      <Camera v={v}/><Lumiere suit={[v.a[0],Math.max(0,v.a[1]-1),v.a[2]]} large={large} force={sombre?0.55:1} ombre={sombre?"#000000":"#6b3f00"}/>
      <Tour x={POS.ar[0]} z={POS.ar[1]} h={h.ar} mur="#fff0cf" on={C.encre} off="#d8b765" graine="ar" allume={0.45}/>
      <PetitRouge x={POS.fr[0]} z={POS.fr[1]} h={h.fr} humeur={{regard:[gx,gy],bouche,cligne:cl,sourcil:Math.abs(sour)<0.05?0:sour,ecrase:ecr,tourne:gx*0.3}}/>
      <Tour x={POS.us[0]} z={POS.us[1]} h={h.us} graine="us" l={1.5}/><Tour x={POS.qa[0]} z={POS.qa[1]} h={h.qa} graine="qa" l={1.9} allume={0.7}/><Tour x={POS.kr[0]} z={POS.kr[1]} h={h.kr} graine="kr" mur="#1d2b52" allume={0.55}/>
      <Eclats t={t} d={mot("argentine","vend")} n={12} o={[-0.9,1.3,0]} vx={2.6} vy={5} taille={0.24} couleurs={["#c98a3a",C.creme,C.rouge]} graine="ca"/><Eclats t={t} d={mot("argentine","blé")} n={16} o={[-0.9,1.4,0]} vx={2.8} vy={5.4} taille={0.16} couleurs={[C.jaune,"#e0a100",C.creme]} graine="bl"/>
      <Eclats t={t} d={deb("guerre")+0.55} n={26} o={[0.9,0.7,0]} vx={3} vy={4.4} taille={0.17} couleurs={["#7a3a22","#3a3330",C.rouge]} graine="gu"/>
      <Eclats t={t} d={deb("qatar")-0.28} n={70} o={[3.6,0.5,-1.6]} vx={5} vy={15} g={13} vie={2.3} taille={0.42} etale={0.7} couleurs={[C.encre3d,"#1c1c26",C.encre3d]} forme="bille" graine="pe"/>
      <Eclats t={t} d={deb("chute")+0.9} n={46} o={[3.6,h.qa,-2.8]} vx={4} vy={3} g={8} vie={1.8} etale={2} taille={0.36} couleurs={[C.encre3d,C.jaune,"#2c3145"]} graine="ch"/>
      <Eclats t={t} d={mot("gaz","Du")-0.1} n={60} o={[3.3,-0.3,-1.2]} vx={1.5} vy={2.4} g={-3.4} vie={1.9} etale={2.6} taille={0.26} couleurs={[C.jaune,C.creme,"#ffdf7a"]} forme="bille" graine="ga"/>
      <Eclats t={t} d={tExp} n={70} o={[3.6,1,-5]} vx={19} vy={31} g={18} vie={3} taille={0.95} couleurs={[C.rouge,C.creme,C.encre3d]} graine="ex"/>
      {vo.o>0?<group position={vo.p} rotation={[0,vo.ry,0]} scale={vo.o}><Voiture/></group>:null}{tr.o>0?<group position={tr.p} rotation={[0,tr.ry,0]} scale={tr.o}><Train/></group>:null}{av.o>0?<group position={av.p} rotation={[0.15,av.ry,0.12]} scale={av.o*1.15}><Avion/></group>:null}
      {t>deb("qatar")?([[ -4.5,9.5,-9,1.5],[6.5,12,-10,1.9],[0.5,14.5,-14,1.7],[-9,20,-14,3],[9.5,25,-12,3.2],[-7,33,-16,3.4],[10,39,-14,3],[-2.8,7.2,-7,0.9],[5.6,6.2,-8,1]] as const).map((n,i)=><Nuage key={i} p={[n[0]+Math.sin(t*0.12+i)*1.2,n[1],n[2]]} s={n[3]*retour} c={sombre?"#3a4058":"#fffaf0"}/>):null}
    </ThreeCanvas>
    <Source t={"PIB PAR HABITANT, EN DOLLARS DE 2011 · SOURCE : MADDISON PROJECT 2020"} couleur={encre}/><Annee v={an} couleur={encre} fond={fond} zoom={zoomAn} o={t>deb("monstre")-0.08&&t<deb("qatar")-0.3?0:1}/>
    <Etiquette {...lab("us")} drapeau="us" valeur={val.us} o={oU}/><Etiquette {...lab("ar")} drapeau="ar" valeur={val.ar} o={oA}/><Etiquette {...lab("kr",95)} drapeau="kr" valeur={val.kr} o={oK}/><Etiquette {...lab("qa",t>deb("chute")&&t<deb("gaz")?75:0,0.5)} drapeau="qa" valeur={val.qa} o={oQ}/><Etiquette {...lab("fr",t>deb("coree")&&t<deb("bilan")-0.12?-105:t>deb("chute")&&t<deb("gaz")?-75:0)} drapeau="fr" valeur={val.fr} o={oF} fort/>
    {t<fin("question")?<div style={{position:"absolute",left:0,right:0,top:lab("fr").y-104,textAlign:"center",fontFamily:POLICE,fontWeight:900,fontSize:170,lineHeight:"120px",color:t>mot("question","exploser.")?C.rouge:C.encre,scale:String(pop(t,mot("hook","même")-0.1,0.35)*(t>mot("question","exploser.")?1+0.5*pop(t,mot("question","exploser."),0.3):1))}}>{t>mot("question","exploser.")?"≠":"="}</div>:null}
    <SousTitres voix={voix}/>
  </AbsoluteFill>;};
