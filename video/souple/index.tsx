/** Paquet léger : l'essai de combat « souple » (scripts/mouvement/rendre.ts) et les images de l'épisode 1 du Dernier Prénom (scripts/mouvement/episode1.ts). */
import React from "react";
import { Composition, registerRoot } from "remotion";
import { EssaiSouple } from "../histoire/blocs/conte/souple/Essai";
import { Episode1 } from "../histoire/blocs/conte/souple/Episode1";
import { DuelMinuit } from "../histoire/blocs/conte/souple/DuelMinuit";
import { DUREE as DUREE_DUEL } from "../histoire/blocs/conte/souple/duel";
import { Scene } from "../histoire/blocs/conte/souple/Scene";
import { SCENES } from "../histoire/blocs/conte/souple/episode";
import { DUREE_UN, EpisodeUn } from "../histoire/blocs/conte/souple/EpisodeUn";
import { DUREE_TOUCHE, EpisodeTouche } from "../histoire/blocs/conte/souple/EpisodeTouche";
import { DUREE_QUATRE, EpisodeQuatre } from "../histoire/blocs/conte/souple/EpisodeQuatre";
import { DUREE_GRANDE, EpisodeGrande } from "../histoire/blocs/conte/souple/EpisodeGrande";
import { DUREE_VITRE, EpisodeVitre } from "../histoire/blocs/conte/souple/EpisodeVitre";
import { DUREE_VOLET, EpisodeVolet } from "../histoire/blocs/conte/souple/EpisodeVolet";
import { Affiche } from "./Affiche";
import { DUREE } from "../histoire/blocs/conte/souple/combat";
const Une: React.FC<{ s?: string; t?: number }> = ({ s = "phase2", t = 0 }) => <Scene s={SCENES[s]} t={t} />;
registerRoot(() => <><Composition id="EssaiSouple" component={EssaiSouple} durationInFrames={Math.floor(DUREE * 60)} fps={60} width={1920} height={1080} defaultProps={{}} /><Composition id="Episode1" component={Episode1} durationInFrames={1} fps={60} width={1080} height={1920} defaultProps={{}} /><Composition id="Une" component={Une} durationInFrames={1} fps={60} width={1080} height={1920} defaultProps={{}} /><Composition id="EpisodeVolet" component={EpisodeVolet} durationInFrames={Math.floor(DUREE_VOLET * 30)} fps={30} width={1080} height={1920} defaultProps={{}} /><Composition id="EpisodeTouche" component={EpisodeTouche} durationInFrames={Math.floor(DUREE_TOUCHE * 30)} fps={30} width={1080} height={1920} defaultProps={{}} /><Composition id="EpisodeQuatre" component={EpisodeQuatre} durationInFrames={Math.floor(DUREE_QUATRE * 30)} fps={30} width={1080} height={1920} defaultProps={{}} /><Composition id="EpisodeGrande" component={EpisodeGrande} durationInFrames={Math.floor(DUREE_GRANDE * 30)} fps={30} width={1080} height={1920} defaultProps={{}} /><Composition id="EpisodeVitre" component={EpisodeVitre} durationInFrames={Math.floor(DUREE_VITRE * 30)} fps={30} width={1080} height={1920} defaultProps={{}} /><Composition id="Affiche" component={Affiche} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ t: 0 }} /><Composition id="EpisodeUn" component={EpisodeUn} durationInFrames={Math.floor(DUREE_UN * 60)} fps={60} width={1080} height={1920} defaultProps={{}} /><Composition id="DuelMinuit" component={DuelMinuit} durationInFrames={Math.floor(DUREE_DUEL * 60)} fps={60} width={1080} height={1920} defaultProps={{}} /></>);
