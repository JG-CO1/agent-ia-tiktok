/** LE DERNIER PRÉNOM — épisode 1 « Le volet » (1080×1920, 30 images par seconde). Scènes : volet.ts. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import paroles from "../../../../public/mouvement/paroles-volet.json";
import { SousTitres, grouper } from "./EpisodeUn";
import { Scene } from "./Scene";
import { SCENES_VOLET, VOLET } from "./volet";
const G = grouper(paroles.mots as Array<[string, number, number]>);
export const DUREE_VOLET = paroles.duree;
export const EpisodeVolet: React.FC<{ t?: number }> = ({ t: fixe }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(), t = fixe ?? f / fps, [nom, , a] = VOLET[Math.max(0, VOLET.findLastIndex((x) => t >= x[1] - 1e-6))]; return <AbsoluteFill style={{ background: "#0B1440" }}><Scene key={nom} s={SCENES_VOLET[nom]} t={t - a} /><SousTitres t={t} groupes={G} /></AbsoluteFill>; };
