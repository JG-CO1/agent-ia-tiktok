import {Composition, Still, registerRoot} from "remotion";
import {Ep001, DUREE as D1} from "./ep001/Scene";
import {Mini001} from "./ep001/Mini";
const Racine:React.FC=()=><>
  <Composition id="ep001" component={Ep001} width={1080} height={1920} fps={30} durationInFrames={Math.round(D1*30)}/><Still id="mini-ep001" component={Mini001} width={1080} height={1920}/>
</>;
registerRoot(Racine);
