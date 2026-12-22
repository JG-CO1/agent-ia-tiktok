import {Composition, Still, registerRoot} from "remotion";
import {Mini001} from "./ep001/Mini";
import {Duel, DUREE as D2} from "./ep001/Duel";
const Racine:React.FC=()=><>
  <Composition id="ep001" component={Duel} width={1080} height={1920} fps={30} durationInFrames={Math.round(D2*30)}/><Still id="mini-ep001" component={Mini001} width={1080} height={1920}/>
</>;
registerRoot(Racine);
