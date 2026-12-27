/** Paquet léger : seulement l'essai de combat « souple » (npx tsx scripts/mouvement/rendre.ts). */
import React from "react";
import { Composition, registerRoot } from "remotion";
import { EssaiSouple } from "../histoire/blocs/conte/souple/Essai";
import { DUREE } from "../histoire/blocs/conte/souple/combat";
registerRoot(() => <Composition id="EssaiSouple" component={EssaiSouple} durationInFrames={Math.floor(DUREE * 60)} fps={60} width={1920} height={1080} defaultProps={{}} />);
