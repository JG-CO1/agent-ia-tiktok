/** « Règle n°20 » (cava) — composant 3D : tout est décrit dans def.ts (atelier). */
import React from "react";
import { creerMonde } from "../atelier/Scene";
import type { EtatConte } from "../lib";
import { DEF } from "./def";
import { T_MINI } from "./histoire";
const M = creerMonde(DEF);
/** Miniature 2 : le plan pose `mini`, la scène reçoit alors l'instant exact (elle le déduit du numéro d'image). La vidéo n'est pas concernée. */
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => <M.Monde {...p} frame={(p.e as { mini?: boolean }).mini ? T_MINI * 30 : p.frame} />;
export const CAVA = { ...M, Monde };
