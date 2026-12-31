/** LE DERNIER PRÉNOM — épisode 1 « Le volet » (1080×1920, 30 images par seconde). Scènes : volet.ts. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import paroles from "../../../../public/mouvement/paroles-volet.json";
import { SousTitres, grouper } from "./EpisodeUn";
import { Scene } from "./Scene";
import { REW, SCENES_VOLET, VOLET } from "./volet";
const G = grouper(paroles.mots as Array<[string, number, number]>);
export const DUREE_VOLET = paroles.duree;
/** le retour en arrière : bandes de cassette, puis « dix minutes plus tôt » sur le volet recollé */
const Cassette: React.FC<{ t: number; f: number }> = ({ t, f }) => { const k = Math.min(1, (t - REW[0]) / 0.12, (REW[1] - t) / 0.12); return <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.55 * k }}>{Array.from({ length: 7 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: `${(i * 17 + f * 9.3 * (1 + (i % 3) * 0.4)) % 108 - 6}%`, height: 10 + 26 * ((i * 7) % 3), background: i % 2 ? "rgba(176,108,255,.55)" : "rgba(190,215,255,.4)" }} />)}</AbsoluteFill>; };
const Carton: React.FC<{ t: number }> = ({ t }) => { const u = t - REW[1], k = Math.max(0, Math.min(1, u / 0.2, (2.3 - u) / 0.3)); return k <= 0 ? null : <AbsoluteFill style={{ alignItems: "center", top: "21%", height: "auto" }}><div style={{ fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, fontSize: 74, letterSpacing: 2, color: "#FFFFFF", WebkitTextStroke: "14px #0B0A1C", paintOrder: "stroke fill", opacity: k }}>Dix minutes plus tôt</div></AbsoluteFill>; };
export const EpisodeVolet: React.FC<{ t?: number }> = ({ t: fixe }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(), t0 = fixe ?? f / fps, rew = t0 >= REW[0] && t0 < REW[1], t = rew ? (REW[0] * (REW[1] - t0)) / (REW[1] - REW[0]) : t0, [nom, , a] = VOLET[Math.max(0, VOLET.findLastIndex((x) => t >= x[1] - 1e-6))]; return <AbsoluteFill style={{ background: "#0B1440" }}><Scene key={nom} s={SCENES_VOLET[nom]} t={t - a} />{rew ? <Cassette t={t0} f={f} /> : <SousTitres t={t} groupes={G} />}<Carton t={t0} /></AbsoluteFill>; };
