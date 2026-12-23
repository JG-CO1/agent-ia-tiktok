import {ThreeCanvas} from "@remotion/three";
import {Composition, registerRoot, useCurrentFrame} from "remotion";
import {CameraCine} from "./lib/plan";
import {Ciel, Image, SolMiroir} from "./lib/cine";
import {Lampes, NUIT} from "./ep001/debut";
import {Baudroie, Bete, Faucon, Moustique, PoissonPale, Requin, Serpent} from "./lib/betes";
import {Perso} from "./lib/perso";
const A:React.FC=()=>{const f=useCurrentFrame(),t=f/30+1;return <ThreeCanvas flat linear shadows width={1600} height={2000} gl={{antialias:false}}><CameraCine v={{p:[0,15,34],a:[0,7.2,0],fov:44}}/><Ciel {...NUIT}/><SolMiroir brume={NUIT.brume} t={t}/><Lampes large={24} cible={[0,8,0]}/><pointLight position={[0,14,16]} intensity={200} color="#fff0e0" distance={50}/>
  <Bete e="chat" p={[-9,0,8]} r={[0,0.6,0]} s={1.7} t={t} pas={t*2}/><Bete e="levrier" p={[-3.4,0,8]} r={[0,1.0,0]} s={1.1} t={t} pas={t*2}/><Bete e="guepard" p={[3,0,8]} r={[0,0.9,0]} s={1.2} t={t} pas={t*2+0.3} mal={0.6}/><Bete e="lion" p={[9,0,8]} r={[0,-0.5,0]} s={1.2} t={t} gueule={0.8} mal={1}/>
  <Bete e="hippo" p={[-9,5.4,0]} r={[0,0.5,0]} s={1.2} t={t} gueule={1} mal={1}/><Bete e="croco" p={[-1.5,5.4,0]} r={[0,0.8,0]} s={1.1} t={t} gueule={0.7} mal={1}/><Bete e="chien" p={[5,5.4,0]} r={[0,0.4,0]} s={1.6} t={t} gueule={0.6} mal={1} yeux="#ff4a2a"/><Serpent p={[10,5.4,0]} s={0.7} t={t} gueule={0.8}/>
  <Bete e="mammouth" p={[-8,11.5,-4]} r={[0,0.7,0]} s={1.05} t={t} mal={1}/><Requin p={[0,14,-4]} r={[0,0.5,0]} s={1.0} t={t} gueule={1} acc="chapeau"/><Moustique p={[8,14,-4]} r={[0,-0.5,0]} s={1.25} t={t} sang={0.8}/>
  <Faucon p={[-9,21,-8]} r={[0.5,0.5,0]} s={1.4} t={t} pique={0}/><Baudroie p={[-1,21,-8]} r={[0,0.4,0]} s={1.2} t={t} gueule={1}/><PoissonPale p={[6,20,-8]} r={[0,-0.5,0]} s={1.5} t={t}/>
  <Perso x={11.5} y={18.5} z={-8} h={3} theme="or" geant acc={["chapeau","lunettes"]}/><Perso x={-12.5} y={5.4} z={2} h={3} theme="bleu" acc={["bandeau"]}/><Perso x={-13} y={11.5} z={-4} h={3} acc={["barbe"]}/><Perso x={12.5} y={11} z={-3} h={3} acc={["masque"]}/>
  <Image bloom={0.8}/></ThreeCanvas>;};
registerRoot(()=><Composition id="zoo" component={A} width={1600} height={2000} fps={30} durationInFrames={60}/>);
