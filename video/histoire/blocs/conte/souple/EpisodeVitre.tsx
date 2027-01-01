/** LE DERNIER PRÉNOM — épisode 5 « Chez Minuit ». Scènes : vitre.ts ; lieux : etages.ts. L'histoire se suit dans l'ordre (Gabriel) : pas de retour en arrière. */
import React from "react";
import paroles from "../../../../public/mouvement/paroles-vitre.json";
import { episode } from "./Episode";
import { ORDRE_VITRE, SCENES_VITRE } from "./vitre";
const Q = paroles.reperes, POLICE: React.CSSProperties = { fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, WebkitTextStroke: "14px #0B0A1C", paintOrder: "stroke fill" };
/** où on est dans la tour : [de, à, étage au début, à la fin] */
const ETAGES: Array<[number, number, number, number]> = [[Q.ville + 0.3, Q.ville + 2, 0, 0], [Q.monte, Q.palier, 0, 80], [Q.haut, Q.tour, 80, 100]];
/** on change de lieu : une ombre balaie l'image et cache la coupe */
const PASSAGES = [Q.ville, Q.monte, Q.palier, Q.haut, Q.tour, Q.seule], DP = 0.3;
const Dessus: React.FC<{ t: number }> = ({ t }) => { const e = ETAGES.find(([a, b]) => t >= a && t < b), p = PASSAGES.find((x) => Math.abs(t - x) < DP), u = t - (Q.pied - 1.5), k = Math.max(0, Math.min(1, u / 0.25, (1.5 - u) / 0.2)); return <>
  {k > 0 && <div style={{ ...POLICE, position: "absolute", top: "82%", width: "100%", textAlign: "center", fontSize: 70, color: "#FFD34A", opacity: k }}>Elma est là-haut</div>}
  {e && <div style={{ ...POLICE, position: "absolute", top: "9%", width: "100%", textAlign: "center", fontSize: 78, color: "#FFFFFF" }}>ÉTAGE <span style={{ color: "#FFD34A", fontVariantNumeric: "tabular-nums" }}>{Math.round(e[2] + ((e[3] - e[2]) * (t - e[0])) / (e[1] - e[0]))}</span></div>}
  {p !== undefined && <div style={{ position: "absolute", top: "-10%", height: "120%", left: "-60%", width: "220%", background: "linear-gradient(90deg, transparent 0%, #1A0A38 14%, #05030E 24%, #05030E 76%, #1A0A38 86%, transparent 100%)", transform: `translateX(${(-100 * (t - p)) / DP}%) skewX(-12deg)` }} />}</>; };
export const DUREE_VITRE = paroles.duree;
export const EpisodeVitre = episode({ mots: paroles.mots as never, scenes: SCENES_VITRE, ordre: ORDRE_VITRE, rew: [999, 999], carton: "", dessus: Dessus });
