/** Paquet léger : l'essai de combat « souple » (scripts/mouvement/rendre.ts) et les images de l'épisode 1 du Dernier Prénom (scripts/mouvement/episode1.ts). */
import React from "react";
import { Composition, registerRoot } from "remotion";
import { EssaiSouple } from "../histoire/blocs/conte/souple/Essai";
import { Episode1 } from "../histoire/blocs/conte/souple/Episode1";
import { DuelMinuit } from "../histoire/blocs/conte/souple/DuelMinuit";
import { DUREE as DUREE_DUEL } from "../histoire/blocs/conte/souple/duel";
import { DUREE } from "../histoire/blocs/conte/souple/combat";
registerRoot(() => <><Composition id="EssaiSouple" component={EssaiSouple} durationInFrames={Math.floor(DUREE * 60)} fps={60} width={1920} height={1080} defaultProps={{}} /><Composition id="Episode1" component={Episode1} durationInFrames={1} fps={60} width={1080} height={1920} defaultProps={{}} /><Composition id="DuelMinuit" component={DuelMinuit} durationInFrames={Math.floor(DUREE_DUEL * 60)} fps={60} width={1080} height={1920} defaultProps={{}} /></>);
