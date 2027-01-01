/** Une image fixe pour les miniatures : une scène, un instant de la vidéo, une caméra libre (relative à un personnage), sans sous-titres. */
import React from "react";
import { ORDRE_QUATRE, SCENES_QUATRE } from "../histoire/blocs/conte/souple/quatre";
import { ORDRE_GRANDE, SCENES_GRANDE } from "../histoire/blocs/conte/souple/grande";
import { Scene } from "../histoire/blocs/conte/souple/Scene";
import type { SceneJouee } from "../histoire/blocs/conte/souple/moteur";
type N3 = [number, number, number];
export type PropsAffiche = { t: number; /** l'épisode : 3 (par défaut) ou 4 */ ep?: number; /** sans `qui` : la caméra de la vidéo */ qui?: string; pos?: N3; vers?: N3; fov?: number };
export const Affiche: React.FC<PropsAffiche> = ({ t, ep, qui, pos, vers, fov }) => {
  const ordre = ep === 4 ? ORDRE_GRANDE : ORDRE_QUATRE, [nom, , a] = ordre[ordre.findLastIndex((x) => t >= x[1])], s = ((ep === 4 ? SCENES_GRANDE : SCENES_QUATRE) as Record<string, SceneJouee>)[nom], u = t - a;
  if (!qui || !pos || !vers) return <Scene s={s} t={u} />;
  const o = s.origine(qui, s.corpsA(u)), plus = (v: N3): N3 => [o[0] + v[0], v[1], o[2] + v[2]];
  return <Scene s={{ ...s, camera: () => ({ ...s.camera(u), pos: plus(pos), look: plus(vers), fov: fov ?? 40 }) }} t={u} />;
};
