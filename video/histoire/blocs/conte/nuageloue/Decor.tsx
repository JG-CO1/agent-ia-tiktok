/** « Le nuage à louer » — la scène 3D : la rue (atelier), plus le vrai nuage de coton et la vraie eau. */
import React, { useMemo } from "react";
import { creerMonde } from "../atelier/Scene";
import type { EtatConte } from "../lib";
import type { V3 } from "../fleurs/poses";
import { laisseA, nuageA } from "./acteurs";
import { Averse } from "./Averse";
import { VIF } from "./def";
import { averse } from "./deluge";
import { H, type Donnees } from "./histoire";
import { NuageVif } from "./NuageVif";

const BASE = creerMonde(VIF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (x) => {
  const d = x.data as Donnees, T = x.frame / 30, pos = x.e.cam.pos as V3, look = x.e.cam.look as V3;
  const n = useMemo(() => ({ E: nuageA(d, T), l: laisseA(d, T) }), [d, T]), a = useMemo(() => averse(d, T, { pos, look }), [d, T, pos, look]);
  return <><BASE.Monde {...x} /><NuageVif E={n.E} laisse={n.l} bal={0.08 * Math.sin(T * 5.2)} /><Averse a={a} gris={H.seg(d, T) === "s6p1" ? 1 : 0} /></>;
};
export const NUAGELOUE = { ...BASE, Monde };
