/** LE DERNIER PRÉNOM — épisode 5 « Chez Minuit ». Scènes : vitre.ts ; lieux : etages.ts. */
import React from "react";
import paroles from "../../../../public/mouvement/paroles-vitre.json";
import { episode } from "./Episode";
import { ORDRE_VITRE, SCENES_VITRE } from "./vitre";
const Q = paroles.reperes, POLICE: React.CSSProperties = { fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, WebkitTextStroke: "14px #0B0A1C", paintOrder: "stroke fill" };
/** où on est dans la tour : [de, à, étage au début, à la fin] */
const ETAGES: Array<[number, number, number, number]> = [[Q.ville, Q.ville + 2.4, 0, 0], [Q.monte, Q.course, 0, 40], [Q.course, Q.course + 1.5, 40, 40], [Q.rouages, Q.rouages + 1.6, 80, 80], [Q.haut, Q.tour, 80, 100], [Q.tour, Q.tour + 1.8, 100, 100]];
const Dessus: React.FC<{ t: number }> = ({ t }) => { const e = ETAGES.find(([a, b]) => t >= a && t < b), u = t - Q.passe, k = Math.max(0, Math.min(1, u / 0.2, (1.9 - u) / 0.3)); return <>
  {k > 0 && <div style={{ ...POLICE, position: "absolute", top: "82%", width: "100%", textAlign: "center", fontSize: 70, color: "#FFD34A", opacity: k }}>Elma est là-haut</div>}
  {e && <div style={{ ...POLICE, position: "absolute", top: "9%", width: "100%", textAlign: "center", fontSize: 78, color: "#FFFFFF" }}>ÉTAGE <span style={{ color: "#FFD34A", fontVariantNumeric: "tabular-nums" }}>{Math.round(e[2] + ((e[3] - e[2]) * (t - e[0])) / (e[1] - e[0]))}</span></div>}</>; };
export const DUREE_VITRE = paroles.duree;
export const EpisodeVitre = episode({ mots: paroles.mots as never, scenes: SCENES_VITRE, ordre: ORDRE_VITRE, rew: [Q.rew, Q.passe], stop: Q.ouvre + 0.35, carton: "Une heure plus tôt", dessus: Dessus });
