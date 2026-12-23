/** « Le p'tit déj » (metro) — composant 3D : le monde de l'atelier (def.ts). */
import React from "react";
import { creerMonde } from "../atelier/Scene";
import { DEF } from "./def";
const M = creerMonde(DEF);
/** `instant` (posé par plans.ts) n'existe que pour les miniatures : pose et table préparées, absentes de la vidéo. */
const Monde: typeof M.Monde = ({ e, frame, data }) => { const t = (e as { instant?: number }).instant; return <M.Monde e={e} frame={t === undefined ? frame : t * 30} data={data} />; };
export const METRO = { ...M, Monde };
