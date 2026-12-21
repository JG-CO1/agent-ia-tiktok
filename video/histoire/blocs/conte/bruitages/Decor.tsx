/**
 * « La ville des bruitages humains » (humour) — le monde, en mode cinéma. CLIC-SUR-CLAC, une place pastel sous un grand soleil.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, une lumière à ombres, quatre ponctuelles) — seules positions et intensités changent :
 * soleil qui suit la zone regardée ; ponctuelles = ÉCLAIR ROUGE-ORANGE du HURLEMENT de Zoé (et pulsation à chaque claquement de porte du
 * concert), lueur chaude de la cuisine de Madame Pulpe, rebond chaud des pavés, contre-jour doux.
 * Miniature : la caméra de la miniature porte un FOV « magique » (FOV_MINI) ; on pose alors la scène dédiée (acteursMini).
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { accessoires, bullesMini, decor } from "./decor";
import { FOV_MINI, R, acteur, acteurs, acteursMini, boucheDe, sceneA, type DonneesE } from "./histoire";
import { COMPTOIR, NORD } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure } from "./persos";
import { type V3 } from "./poses";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};
type Pt = { p: V3; c: string; i: number; d: number };

/** Intensité du flash : hurlement (fort), claquements du concert (pulsation brève). */
function flash(d: DonneesE, T: number): number {
  const e = d.e;
  let k = 0;
  if (T >= e.cri7 && T < e.finCri7 + 0.4) k = Math.max(k, (T < e.finCri7 ? 0.75 + 0.25 * Math.sin(T * 40) : Math.max(0, 1 - (T - e.finCri7) / 0.4)));
  for (const c of e.clacs) if (T >= c && T < c + 0.25) k = Math.max(k, 0.45 * (1 - (T - c) / 0.25));
  return k;
}

const Lumieres: React.FC<{ d: DonneesE; T: number; cam: V3; look: V3; mini: boolean }> = ({ d, T, cam, look, mini }) => {
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 22 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, Math.min(3, cam[1] + (look[1] - cam[1]) * kf)), cam[2] + (look[2] - cam[2]) * kf];
  const dir = nrm([0.45, 0.85, 0.55]);
  const pos: V3 = [foyer[0] + dir[0] * 60, foyer[1] + dir[1] * 60, foyer[2] + dir[2] * 60];
  const pts: Pt[] = [
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
  ];
  // 0 : l'éclair du hurlement / du concert, devant la bouche de Zoé
  if (!mini) {
    const k = flash(d, T);
    const z = acteur(d, T, "zoe");
    if (k > 0.03 && z) {
      const b = boucheDe(z);
      pts[0] = { p: [b[0], b[1] + 0.4, b[2] + 1.4], c: "#FF5A2A", i: 12 * k, d: 9 };
    }
  } else pts[0] = { p: [-1.2, 3.6, 5.0], c: "#FF7A3A", i: 6, d: 8 };
  // 1 : lueur chaude de la cuisine de Madame Pulpe
  pts[1] = { p: [(COMPTOIR.x0 + COMPTOIR.x1) / 2, 3.8, NORD + 4.0], c: "#FFC88A", i: mini ? 0 : 2.5, d: 6 };
  // 2 : rebond chaud des pavés près du regard
  pts[2] = { p: [foyer[0] + 2, 0.6, foyer[2] + 3], c: "#FFE2B0", i: 3, d: 8 };
  // 3 : contre-jour doux (rose-orangé : ville bonbon)
  pts[3] = { p: [foyer[0] - 3, 6, foyer[2] - 7], c: "#FFD8E4", i: 30, d: 16 };
  const s = mini ? 6 : sceneA(d.e, T);
  return (
    <>
      <AmbianceCine ciel="#D8EEFF" sol={s >= 8 ? "#E8C8A8" : "#D8C49A"} i={1.0} />
      <EnvCine i={0.36} />
      <SoleilCine pos={pos} cible={foyer} couleur="#FFF0D4" i={3.2} zone={24} portee={140} rayon={2.4} />
      {pts.map((q, i) => (
        <pointLight key={i} position={q.p} color={q.c} intensity={q.i} distance={q.d} decay={2} />
      ))}
    </>
  );
};

export const MondeBruitages: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = R({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const mini = Math.abs((e.cam.fov ?? 0) - FOV_MINI) < 1e-6;
  const fixe = decor(d);
  const mobile = useMemo(() => {
    const L: Liste = liste();
    for (const a of mini ? acteursMini(T) : acteurs(d, T)) figure(L, a, T);
    const X = accessoires(d, T, cam, look, mini);
    if (mini) {
      const B = bullesMini(cam, look);
      X.b.push(...B.b);
      X.p.push(...B.p);
    }
    for (const b of X.b) L.b.push(b);
    for (const p of X.p) L.p.push(p);
    return L;
  }, [d, T, cam, look, mini]);
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} mini={mini} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
    </>
  );
};

export const cielBruitages = (e?: EtatConte) => e?.ciel ?? "#7EC8F5";
