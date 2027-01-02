/** Une image fixe pour les miniatures : une scène, un instant de la vidéo, une caméra libre (relative à un personnage), sans sous-titres. */
import React from "react";
import { ORDRE_QUATRE, SCENES_QUATRE } from "../histoire/blocs/conte/souple/quatre";
import { ORDRE_GRANDE, SCENES_GRANDE } from "../histoire/blocs/conte/souple/grande";
import { ORDRE_TOUCHE, SCENES_TOUCHE } from "../histoire/blocs/conte/souple/touche";
import { ORDRE_VITRE, SCENES_VITRE } from "../histoire/blocs/conte/souple/vitre";
import { ORDRE_FINAL, SCENES_FINAL } from "../histoire/blocs/conte/souple/final";
import { SCENES_VOLET, VOLET } from "../histoire/blocs/conte/souple/volet";
import { Scene } from "../histoire/blocs/conte/souple/Scene";
import type { SceneJouee } from "../histoire/blocs/conte/souple/moteur";
const EPISODES: Record<number, [Array<[string, number, number]>, unknown]> = { 1: [VOLET, SCENES_VOLET], 2: [ORDRE_TOUCHE, SCENES_TOUCHE], 3: [ORDRE_QUATRE, SCENES_QUATRE], 4: [ORDRE_GRANDE, SCENES_GRANDE], 5: [ORDRE_VITRE, SCENES_VITRE], 6: [ORDRE_FINAL, SCENES_FINAL] };
type N3 = [number, number, number];
export type PropsAffiche = { t: number; /** l'épisode : 1 à 6 (3 par défaut) */ ep?: number; /** sans `qui` : la caméra de la vidéo */ qui?: string; pos?: N3; vers?: N3; fov?: number };
export const Affiche: React.FC<PropsAffiche> = ({ t, ep, qui, pos, vers, fov }) => {
  const [ordre, scenes] = EPISODES[ep ?? 3], [nom, , a] = ordre[ordre.findLastIndex((x) => t >= x[1])], s = (scenes as Record<string, SceneJouee>)[nom], u = t - a;
  if (!qui || !pos || !vers) return <Scene s={s} t={u} />;
  const o = s.origine(qui, s.corpsA(u)), plus = (v: N3): N3 => [o[0] + v[0], v[1], o[2] + v[2]];
  return <Scene s={{ ...s, camera: () => ({ ...s.camera(u), pos: plus(pos), look: plus(vers), fov: fov ?? 40 }) }} t={u} />;
};
