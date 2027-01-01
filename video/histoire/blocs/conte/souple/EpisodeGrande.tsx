/** LE DERNIER PRÉNOM — épisode 4 « Plus grande ». Scènes : grande.ts. */
import React from "react";
import { AbsoluteFill } from "remotion";
import paroles from "../../../../public/mouvement/paroles-grande.json";
import { episode } from "./Episode";
import { ORDRE_GRANDE, SCENES_GRANDE } from "./grande";
const Q = paroles.reperes, [G0, G1, G2, G3] = Q.g, JOURS: Array<[number, number, number]> = [[G0 - 0.55, G0 + 0.6, 45], [G0 + 0.64, G1 + 0.4, 38], [G2 - 0.44, G2 + 0.6, 31], [G2 + 0.64, G3 + 0.5, 24], [Q.iris, Q.tombe + 0.5, 20]];
export const DUREE_GRANDE = paroles.duree;
/** le jour qui tombe, en haut de l'image */
const Jour: React.FC<{ t: number }> = ({ t }) => { const j = JOURS.find(([a, b]) => t >= a && t < b); if (!j) return null; const k = Math.min(1, (t - j[0]) / 0.1); return <AbsoluteFill style={{ alignItems: "center", top: "13%", height: "auto" }}><div style={{ fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, fontSize: 104, letterSpacing: 2, color: "#FF9A3C", WebkitTextStroke: "18px #0B0A1C", paintOrder: "stroke fill", transform: `scale(${1.35 - 0.35 * k})`, opacity: k }}>JOUR {j[2]}</div></AbsoluteFill>; };
export const EpisodeGrande = episode({ mots: paroles.mots as never, scenes: SCENES_GRANDE, ordre: ORDRE_GRANDE, rew: [Q.rew, Q.passe], stop: 1.35, carton: "Vingt-neuf jours plus tôt", dessus: Jour });
