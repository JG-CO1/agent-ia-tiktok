/**
 * « Personne ne finit ses phrases » (humour, lot 34 C) — le monde, en mode cinéma. POINT-DE-SUSPENSION : une place de livre d'images posée
 * sur un champ. Lumières : NOMBRE CONSTANT (ciel/sol, environnement, un soleil à ombres, quatre ponctuelles) ; seules positions, couleurs et
 * intensités changent. Pendant le flash-back de S8, tout le monde est rejoué au passé (`temps`). Miniature : FOV « magique » (FOV_MINI).
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { accessoires, fixe } from "./decor";
import { decorMini } from "./mini";
import { FOV_MINI, MINI, R, acteurs, acteursMini, temps } from "./histoire";
import { FOUR } from "./monde";
import { DessinP, listeP } from "./objets";
import { figure } from "./persos";
import type { V3 } from "./poses";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};
/** La miniature a son propre petit décor (`mini.ts`). */
const VIDE = listeP();
type Pt = { p: V3; c: string; i: number; d: number };

const Lumieres: React.FC<{ cam: V3; look: V3; mini: boolean; boum: number }> = ({ cam, look, mini, boum }) => {
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 20 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, Math.min(3, cam[1] + (look[1] - cam[1]) * kf)), cam[2] + (look[2] - cam[2]) * kf];
  // le soleil éclaire toujours les visages du côté de la caméra
  const versSud = look[2] > cam[2];
  const dir = nrm(mini ? [-0.85, 0.5, 0.6] : versSud ? [0.45, 0.85, -0.6] : [0.45, 0.85, 0.6]);
  const pos: V3 = [foyer[0] + dir[0] * 60, foyer[1] + dir[1] * 60, foyer[2] + dir[2] * 60];
  const cz = versSud ? -1 : 1;
  const pts: Pt[] = [
    boum > 0 ? { p: [FOUR.x, 1.6, FOUR.z + 1.8], c: "#FF9A3A", i: 60 * boum, d: 12 } : mini ? { p: [MINI.margot[0] + 2.4, 1.6, MINI.margot[2] + 2.2], c: "#FF4A2A", i: 20, d: 8 } : { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [foyer[0] + 2, 1.8, foyer[2] + 3 * cz], c: "#FFE2B0", i: 2, d: 8 },
    { p: [foyer[0] - 1.5, 3.4, foyer[2] + 5 * cz], c: "#F4F8FF", i: mini ? 2.5 : 8, d: 12 },
    { p: [foyer[0] + 3, 5.4, versSud ? foyer[2] + 4 : Math.max(-8.4, foyer[2] - 4)], c: "#FFE6F0", i: 7, d: 12 },
  ];
  return (
    <>
      <AmbianceCine ciel="#DCEFFF" sol="#E0D8B0" i={mini ? 0.5 : 1.0} />
      <EnvCine i={0.34} />
      <SoleilCine pos={pos} cible={foyer} couleur="#FFF1D6" i={2.85} zone={24} portee={140} rayon={2.4} />
      {pts.map((p, i) => (
        <pointLight key={i} position={p.p} color={p.c} intensity={p.i} distance={p.d} decay={2} />
      ))}
    </>
  );
};

export const MondePhrases: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = R({ data });
  const TV = frame / 30;
  const T = temps(d.e, TV);
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const mini = Math.abs((e.cam.fov ?? 45) - FOV_MINI) < 1e-6;
  const stable = mini ? VIDE : fixe(d.e, T);
  const mobile = useMemo(() => {
    const L = listeP();
    if (mini) {
      for (const a of acteursMini(T)) figure(L, a, T);
      decorMini(L);
      return L;
    }
    for (const a of acteurs(d, T)) figure(L, a, T);
    const X = accessoires(d, T, TV);
    for (const b of X.b) L.b.push(b);
    for (const p of X.p) L.p.push(p);
    for (const p of X.s) L.s.push(p);
    return L;
  }, [d, T, TV, mini]);
  const ub = T - d.e.boum4;
  return (
    <>
      <Lumieres cam={cam} look={look} mini={mini} boum={!mini && ub >= 0 && ub < 0.45 ? 1 - ub / 0.45 : 0} />
      <DessinP key={mini ? "mini" : "fixe"} l={stable} />
      <DessinP l={mobile} />
    </>
  );
};

export const cielPhrases = (e?: EtatConte) => e?.ciel ?? "#7FD0F7";
