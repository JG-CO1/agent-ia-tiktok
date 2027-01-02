/** LE DERNIER PRÉNOM — épisode 6 « Le dernier prénom », en entier (docs/DERNIER-PRENOM-EP6-V2.md). Scènes : final.ts. */
import React from "react";
import paroles from "../../../../public/mouvement/paroles-final.json";
import { episode } from "./Episode";
import { DUREE_EPISODE, ORDRE_FINAL, PASSAGES_FINAL, SCENES_FINAL } from "./final";
export const DUREE_FINAL = DUREE_EPISODE;
const DP = 0.3;
/** on change de lieu : une ombre balaie l'image et cache la coupe */
const Dessus: React.FC<{ t: number }> = ({ t }) => { const p = PASSAGES_FINAL.find((x) => Math.abs(t - x) < DP); return p === undefined ? null : <div style={{ position: "absolute", top: "-10%", height: "120%", left: "-60%", width: "220%", background: "linear-gradient(90deg, transparent 0%, #1A0A38 14%, #05030E 24%, #05030E 76%, #1A0A38 86%, transparent 100%)", transform: `translateX(${(-100 * (t - p)) / DP}%) skewX(-12deg)` }} />; };
export const EpisodeFinal = episode({ mots: paroles.mots as never, scenes: SCENES_FINAL, ordre: ORDRE_FINAL, rew: [999, 999], carton: "", dessus: Dessus });
