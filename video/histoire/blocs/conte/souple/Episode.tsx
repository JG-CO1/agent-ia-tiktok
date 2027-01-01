/** LE LECTEUR D'UN ÉPISODE (1080×1920, 30 images par seconde) : la bonne scène au bon moment, le retour en arrière, le carton « … plus tôt », les sous-titres. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SousTitres, grouper } from "./EpisodeUn";
import { Scene } from "./Scene";
import type { SceneJouee } from "./moteur";
type Montage = { mots: unknown; scenes: Record<string, SceneJouee>; ordre: Array<[string, number, number]>; /** le retour en arrière : de, à */ rew: readonly [number, number]; /** la seconde où le retour en arrière s'arrête (0 : la toute première image) */ stop?: number; carton: string; /** par-dessus l'image */ dessus?: React.FC<{ t: number }> };
/** bandes de cassette, pendant que l'ouverture se rejoue à l'envers */
const Cassette: React.FC<{ t: number; f: number; r: readonly [number, number] }> = ({ t, f, r }) => { const k = Math.min(1, (t - r[0]) / 0.12, (r[1] - t) / 0.12); return <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.55 * k }}>{Array.from({ length: 7 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: `${(i * 17 + f * 9.3 * (1 + (i % 3) * 0.4)) % 108 - 6}%`, height: 10 + 26 * ((i * 7) % 3), background: i % 2 ? "rgba(176,108,255,.55)" : "rgba(190,215,255,.4)" }} />)}</AbsoluteFill>; };
const Carton: React.FC<{ u: number; texte: string }> = ({ u, texte }) => { const k = Math.max(0, Math.min(1, u / 0.2, (2.3 - u) / 0.3)); return k <= 0 ? null : <AbsoluteFill style={{ alignItems: "center", top: texte.length > 22 ? "10%" : "21%", height: "auto" }}><div style={{ fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, fontSize: texte.length > 22 ? 64 : 74, letterSpacing: 2, color: "#FFFFFF", WebkitTextStroke: "14px #0B0A1C", paintOrder: "stroke fill", opacity: k }}>{texte}</div></AbsoluteFill>; };
export function episode(E: Montage): React.FC<{ t?: number }> {
  const G = grouper(E.mots as Array<[string, number, number]>), [r0, r1] = E.rew, Dessus = E.dessus;
  return ({ t: fixe }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(), t0 = fixe ?? f / fps, rew = t0 >= r0 && t0 < r1, s0 = E.stop ?? 0, t = rew ? s0 + ((r0 - s0) * (r1 - t0)) / (r1 - r0) : t0, [nom, , a] = E.ordre[Math.max(0, E.ordre.findLastIndex((x) => t >= x[1] - 1e-6))]; return <AbsoluteFill style={{ background: "#0B1440" }}><Scene key={nom} s={E.scenes[nom]} t={t - a} />{Dessus && !rew && <Dessus t={t0} />}{rew ? <Cassette t={t0} f={f} r={E.rew} /> : <SousTitres t={t} groupes={G} />}<Carton u={t0 - r1} texte={E.carton} /></AbsoluteFill>; };
}
