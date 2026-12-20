/**
 * « Le permis de s'asseoir » (humour) — le monde, en mode cinéma. DEBOUT-LES-BAINS sous un soleil de station balnéaire ; la salle des
 * épreuves de la préfecture éclairée par néons.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, une lumière à ombres, quatre ponctuelles) — seules positions et intensités changent :
 * soleil chaud qui suit la zone regardée ; ponctuelles = ÉCLAIR ROUGE à chaque coup de TAMPON, lueur du chronomètre géant (salle),
 * néon d'appoint, contre-jour doux.
 * Miniature : la caméra de la miniature porte un FOV « magique » (FOV_MINI) ; on pose alors la scène dédiée (acteursMini).
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { accessoires, decor, pointCoup } from "./decor";
import { FOV_MINI, R, acteurs, acteursMini, deroule, impact, lieuA, type DonneesE } from "./histoire";
import { CHRONO, L as LL, SALLE } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure } from "./persos";
import { type V3 } from "./poses";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};
type Pt = { p: V3; c: string; i: number; d: number };

const Lumieres: React.FC<{ d: DonneesE; T: number; cam: V3; look: V3; mini: boolean }> = ({ d, T, cam, look, mini }) => {
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 22 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, Math.min(2.5, cam[1] + (look[1] - cam[1]) * kf)), cam[2] + (look[2] - cam[2]) * kf];
  const lieu = mini ? 0 : lieuA(d.e, T);
  const dedans = lieu !== 0;
  const dir = nrm(dedans ? [0.3, 0.9, 0.6] : [0.5, 0.8, 0.6]);
  const pos: V3 = [foyer[0] + dir[0] * 60, foyer[1] + dir[1] * 60, foyer[2] + dir[2] * 60];
  const pts: Pt[] = [
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
  ];
  // 0 : l'éclair rouge du coup de TAMPON
  if (!mini) {
    const im = impact(d.e, T);
    if (im.c && im.k > 0.03) {
      const p = pointCoup(d, im.c);
      if (p) pts[0] = { p: [p[0], p[1] + 0.8, p[2] + 0.6], c: "#FF3A3A", i: 26 * im.k, d: 6 };
    }
  } else pts[0] = { p: [-0.8, 3.2, 2.3], c: "#FFE0C0", i: 9, d: 9 };
  // 1 : lueur rouge du chronomètre géant (salle)
  if (dedans) pts[1] = { p: LL(1, CHRONO.p[0], CHRONO.p[1] - 1.4, SALLE.z0 + 1.6), c: "#FF6A6A", i: 6, d: 6 };
  // 2 : néon d'appoint dans la salle ; dehors : reflet chaud du sable
  pts[2] = dedans ? { p: [foyer[0], 7.0, foyer[2]], c: "#F4FAFF", i: 11, d: 14 } : { p: [foyer[0] + 2, 0.6, foyer[2] + 3], c: "#FFE2B0", i: 6, d: 8 };
  // 3 : contre-jour doux
  pts[3] = { p: [foyer[0] - 3, 6, foyer[2] - 7], c: dedans ? "#FFE8F4" : "#FFE6C8", i: dedans ? 14 : 30, d: 16 };
  return (
    <>
      <AmbianceCine ciel={dedans ? "#FFF0F6" : "#D8EEFF"} sol={dedans ? "#C8B8B8" : "#D8C49A"} i={dedans ? 0.8 : 1.0} />
      <EnvCine i={dedans ? 0.28 : 0.35} />
      <SoleilCine pos={pos} cible={foyer} couleur={dedans ? "#FFF8EE" : "#FFF0D4"} i={dedans ? 2.1 : 3.2} zone={24} portee={140} rayon={2.4} />
      {pts.map((q, i) => (
        <pointLight key={i} position={q.p} color={q.c} intensity={q.i} distance={q.d} decay={2} />
      ))}
    </>
  );
};

export const MondeAssise: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = R({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const mini = Math.abs((e.cam.fov ?? 0) - FOV_MINI) < 1e-6;
  const fixe = decor(d);
  const mobile = useMemo(() => {
    const L: Liste = liste();
    const pv = deroule(d, T);
    for (const a of mini ? acteursMini(T) : acteurs(d, T)) figure(L, a, T, { pv, marquePv: T >= d.e.coup8 });
    const X = accessoires(d, T, cam, mini);
    for (const b of X.b) L.b.push(b);
    for (const p of X.p) L.p.push(p);
    return L;
  }, [d, T, cam, mini]);
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} mini={mini} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
    </>
  );
};

export const cielAssise = (e?: EtatConte) => e?.ciel ?? "#7EC8F5";
