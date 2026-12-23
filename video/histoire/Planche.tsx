import React from "react";
import { Freeze, useCurrentFrame } from "remotion";

/**
 * Planches de contrôle : la page n'est chargée qu'une fois, et l'image n° i montre l'instant `instants[i]` (en images de la vidéo).
 * `dpr` : définition de la 3D (0,5 = quatre fois moins de points à calculer ; la planche est réduite de toute façon).
 * Sans `instants` (rendu, miniature), le composant est rendu tel quel : rien ne change.
 */
export type OptionsPlanche = { instants?: number[]; dpr?: number };

export function avecInstants<P extends object>(C: React.FC<P>): React.FC<P & OptionsPlanche> {
  const A: React.FC<P & OptionsPlanche> = (p) => {
    const f = useCurrentFrame();
    return p.instants ? <Freeze frame={p.instants[Math.min(f, p.instants.length - 1)]}><C {...p} /></Freeze> : <C {...p} />;
  };
  return A;
}
