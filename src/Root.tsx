import {Composition, Still, registerRoot} from "remotion";
import {Mini001} from "./ep001/Mini";
import {Duel, DUREE as D2} from "./ep001/Duel";
import {Film002, D002} from "./ep002";
import {Film003, D003} from "./ep003";
import {Film004, D004} from "./ep004";
import {Film005, D005} from "./ep005";
import {Film006, D006} from "./ep006";
import {Film007, D007} from "./ep007";
import {Film008, D008} from "./ep008";
import {Film009, D009} from "./ep009";
import {Film010, D010} from "./ep010";
import {Film011, D011} from "./ep011";
import {Film012, D012} from "./ep012";
import {Film013, D013} from "./ep013";
import {Film014, D014} from "./ep014";
import {Film015, D015} from "./ep015";
import {Film016, D016} from "./ep016";
import {Film017, D017} from "./ep017";
import {Film018, D018} from "./ep018";
import {Film019, D019} from "./ep019";
import {Film020, D020} from "./ep020";
import {Film021, D021} from "./ep021";
import {Liens003, DL3} from "./liens003";
import {Liens002, DL2} from "./liens002";
import {Liens001, DL1} from "./liens001";
import {Longue001, DL} from "./longue001";
import {MiniLongue001} from "./longue001/Mini";
import {Mini002, Mini003, Mini004, Mini005} from "./minis";
import {Mini006, Mini007, Mini008, Mini009, Mini010, Mini011, Mini012, MiniLongue002} from "./minis/vies";
import {Mini013, Mini014, Mini015, Mini016, Mini017, Mini018, MiniLongue003} from "./minis/bruit";
const Racine:React.FC=()=><>
  <Composition id="ep001" component={Duel} width={1080} height={1920} fps={30} durationInFrames={Math.round(D2*30)}/><Still id="mini-ep001" component={Mini001} width={1080} height={1920}/>
  <Composition id="ep002" component={Film002} width={1080} height={1920} fps={30} durationInFrames={Math.round(D002*30)} defaultProps={{}}/>
  <Composition id="ep003" component={Film003} width={1080} height={1920} fps={30} durationInFrames={Math.round(D003*30)} defaultProps={{}}/>
  <Composition id="ep004" component={Film004} width={1080} height={1920} fps={30} durationInFrames={Math.round(D004*30)} defaultProps={{}}/>
  <Composition id="ep005" component={Film005} width={1080} height={1920} fps={30} durationInFrames={Math.round(D005*30)} defaultProps={{}}/>
  <Composition id="ep006" component={Film006} width={1080} height={1920} fps={30} durationInFrames={Math.round(D006*30)} defaultProps={{}}/>
  <Composition id="ep007" component={Film007} width={1080} height={1920} fps={30} durationInFrames={Math.round(D007*30)} defaultProps={{}}/>
  <Composition id="ep008" component={Film008} width={1080} height={1920} fps={30} durationInFrames={Math.round(D008*30)} defaultProps={{}}/>
  <Composition id="ep009" component={Film009} width={1080} height={1920} fps={30} durationInFrames={Math.round(D009*30)} defaultProps={{}}/>
  <Composition id="ep010" component={Film010} width={1080} height={1920} fps={30} durationInFrames={Math.round(D010*30)} defaultProps={{}}/>
  <Composition id="ep011" component={Film011} width={1080} height={1920} fps={30} durationInFrames={Math.round(D011*30)} defaultProps={{}}/>
  <Composition id="ep012" component={Film012} width={1080} height={1920} fps={30} durationInFrames={Math.round(D012*30)} defaultProps={{}}/>
  <Composition id="ep013" component={Film013} width={1080} height={1920} fps={30} durationInFrames={Math.round(D013*30)} defaultProps={{}}/>
  <Composition id="ep014" component={Film014} width={1080} height={1920} fps={30} durationInFrames={Math.round(D014*30)} defaultProps={{}}/>
  <Composition id="ep015" component={Film015} width={1080} height={1920} fps={30} durationInFrames={Math.round(D015*30)} defaultProps={{}}/>
  <Composition id="ep016" component={Film016} width={1080} height={1920} fps={30} durationInFrames={Math.round(D016*30)} defaultProps={{}}/>
  <Composition id="ep017" component={Film017} width={1080} height={1920} fps={30} durationInFrames={Math.round(D017*30)} defaultProps={{}}/>
  <Composition id="ep018" component={Film018} width={1080} height={1920} fps={30} durationInFrames={Math.round(D018*30)} defaultProps={{}}/>
  <Composition id="ep019" component={Film019} width={1080} height={1920} fps={30} durationInFrames={Math.round(D019*30)} defaultProps={{}}/>
  <Composition id="ep020" component={Film020} width={1080} height={1920} fps={30} durationInFrames={Math.round(D020*30)} defaultProps={{}}/>
  <Composition id="ep021" component={Film021} width={1080} height={1920} fps={30} durationInFrames={Math.round(D021*30)} defaultProps={{}}/>
  {([["ep019-large",Film019,D019],["ep020-large",Film020,D020],["ep021-large",Film021,D021],["liens003-large",Liens003,DL3],["ep018-large",Film018,D018],["ep017-large",Film017,D017],["ep016-large",Film016,D016],["ep015-large",Film015,D015],["ep014-large",Film014,D014],["ep013-large",Film013,D013],["liens002-large",Liens002,DL2],["ep012-large",Film012,D012],["ep011-large",Film011,D011],["ep010-large",Film010,D010],["ep009-large",Film009,D009],["ep008-large",Film008,D008],["ep007-large",Film007,D007],["ep006-large",Film006,D006],["ep001-large",Duel,D2],["ep002-large",Film002,D002],["ep003-large",Film003,D003],["ep004-large",Film004,D004],["ep005-large",Film005,D005],["liens001-large",Liens001,DL1]] as [string,React.FC<any>,number][]).map(([id,F,d])=><Composition key={id} id={id} component={F} width={1920} height={1080} fps={30} durationInFrames={Math.round(d*30)} defaultProps={{suite:true}}/>)}
  <Composition id="longue001" component={Longue001} width={1920} height={1080} fps={30} durationInFrames={DL}/>
  <Still id="mini-longue001" component={MiniLongue001} width={1920} height={1080}/>
  <Still id="mini-longue003" component={MiniLongue003} width={1920} height={1080}/>
  <Still id="mini-longue002" component={MiniLongue002} width={1920} height={1080}/>
  {([["006",Mini006],["007",Mini007],["008",Mini008],["009",Mini009],["010",Mini010],["011",Mini011],["012",Mini012],["013",Mini013],["014",Mini014],["015",Mini015],["016",Mini016],["017",Mini017],["018",Mini018]] as [string,React.FC][]).map(([n,M])=><Still key={n} id={"mini-ep"+n} component={M} width={1080} height={1920}/>)}
  <Still id="mini-ep002" component={Mini002} width={1080} height={1920}/>
  <Still id="mini-ep003" component={Mini003} width={1080} height={1920}/>
  <Still id="mini-ep004" component={Mini004} width={1080} height={1920}/>
  <Still id="mini-ep005" component={Mini005} width={1080} height={1920}/>
</>;
registerRoot(Racine);
