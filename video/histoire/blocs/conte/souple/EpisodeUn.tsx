/** LE DERNIER PRÉNOM — l'épisode 1 entier (1080×1920, 60 images par seconde) : les scènes dans l'ordre et les sous-titres mot à mot. L'ordre et les durées viennent de scripts/longue/voix_prenom.py (paroles-prenom.json). */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import paroles from "../../../../public/mouvement/paroles-prenom.json";
import { DuelMinuit } from "./DuelMinuit";
import { Scene } from "./Scene";
import { SCENES } from "./episode";

type Mot = [string, number, number];
const M = paroles.mots as Mot[], ORDRE = paroles.scenes as Array<[string, number, number, number]>;
/** trois mots au plus à l'écran, jamais à cheval sur deux phrases */
export const grouper = (M: Mot[]): Mot[][] => { const r: Mot[][] = []; let g: Mot[] = []; M.forEach((m, i) => { g.push(m); const s = M[i + 1], fin = /[.?!,…]$/.test(m[0]); if (!s || fin || g.length >= 3 || s[1] - m[2] > 0.35 || g.map((x) => x[0]).join(" ").length + s[0].length > 15) { r.push(g); g = []; } }); return r; };
const GROUPES = grouper(M);
export const DUREE_UN = paroles.duree;
export const SousTitres: React.FC<{ t: number; groupes?: Mot[][] }> = ({ t, groupes: G = GROUPES }) => {
  const i = G.findIndex((g, k) => t >= g[0][1] - 0.04 && t < Math.min(g[g.length - 1][2] + 0.18, G[k + 1]?.[0][1] ?? 1e9)); if (i < 0) return null; const g = G[i], u = t - g[0][1] + 0.04, e = u < 0.1 ? 0.86 + 1.4 * u : 1;
  return <AbsoluteFill style={{ alignItems: "center", top: "69%", height: "auto" }}><div style={{ transform: `scale(${e})`, fontFamily: "Inter, Arial Black, sans-serif", fontWeight: 900, fontSize: 82, lineHeight: 1.08, textAlign: "center", maxWidth: 940, whiteSpace: "nowrap", WebkitTextStroke: "16px #0A0B22", paintOrder: "stroke fill", letterSpacing: -1 }}>{g.map((m, k) => <span key={k} style={{ color: t >= m[1] - 0.03 && (k === g.length - 1 || t < g[k + 1][1] - 0.03) ? "#FF9A2E" : "#FFFFFF" }}>{(k ? " " : "") + m[0].replace(/\.\.\./g, "…").replace(/ ([?!])/g, "\u00a0$1").replace(/[.,]$/, "")}</span>)}</div></AbsoluteFill>;
};
export const EpisodeUn: React.FC<{ t?: number }> = ({ t: fixe }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = fixe ?? f / fps, k = Math.max(0, ORDRE.findLastIndex((x) => t >= x[1] - 1e-6)), [nom, a, de] = ORDRE[k], v = t - a + de;
  return <AbsoluteFill style={{ background: "#0B1440" }}>{nom.startsWith("duel") ? <DuelMinuit key={nom} t={v} taxi={nom === "duelB"} /> : <Scene key={nom} s={SCENES[nom]} t={v} />}<SousTitres t={t} /></AbsoluteFill>;
};
