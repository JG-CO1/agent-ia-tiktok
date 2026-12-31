/** LE DERNIER PRÉNOM — épisode 2 « Celui qu'on ne touche pas ». Scènes : touche.ts. */
import React from "react";
import { AbsoluteFill } from "remotion";
import paroles from "../../../../public/mouvement/paroles-touche.json";
import { episode } from "./Episode";
import { ORDRE_TOUCHE, SCENES_TOUCHE, jourDefile } from "./touche";
const Q = paroles.reperes;
export const DUREE_TOUCHE = paroles.duree;
/** les jours qui tombent, en grand, pendant l'entraînement */
const Compteur: React.FC<{ t: number }> = ({ t }) => { const [j, u] = jourDefile(t); return j ? <AbsoluteFill style={{ alignItems: "center", top: "9%", height: "auto" }}><div style={{ textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, color: "#FFB84A", WebkitTextStroke: "16px #0B0A1C", paintOrder: "stroke fill", lineHeight: 0.95, transform: `scale(${1 + 0.22 * Math.exp(-u * 14)})` }}><div style={{ fontSize: 250 }}>{j}</div><div style={{ fontSize: 62, letterSpacing: 10, color: "#FFFFFF" }}>JOURS</div></div></AbsoluteFill> : null; };
export const EpisodeTouche = episode({ mots: paroles.mots, scenes: SCENES_TOUCHE, ordre: ORDRE_TOUCHE, rew: [Q.rew, Q.passe], carton: "Vingt-quatre jours plus tôt", dessus: Compteur });
