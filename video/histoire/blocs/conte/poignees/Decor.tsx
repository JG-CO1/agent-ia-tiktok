/**
 * « La police des poignées de main » (humour) — le monde, en mode cinéma. La place de Saluville sous un grand soleil de comédie.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, une lumière à ombres, quatre ponctuelles) — seules positions et intensités changent :
 * soleil chaud qui suit la zone regardée ; ponctuelles = FLASH ROUGE de l'appareil à chaque CLAC (et lueur de son écran), gyrophare de
 * la guérite (rouge / bleu), lumière dorée de l'insigne de la commandante (fin de S7, S8), contre-jour doux.
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { accessoires, decor } from "./decor";
import { R, acteur, acteurs, appareil, gyro, sceneA, teteDe, type DonneesE } from "./histoire";
import { GUERITE } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure } from "./persos";
import { type V3 } from "./poses";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};
type Pt = { p: V3; c: string; i: number; d: number };

const Lumieres: React.FC<{ d: DonneesE; T: number; cam: V3; look: V3 }> = ({ d, T, cam, look }) => {
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 22 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, Math.min(2.5, cam[1] + (look[1] - cam[1]) * kf)), cam[2] + (look[2] - cam[2]) * kf];
  const dir = nrm([0.45, 0.85, 0.55]);
  const pos: V3 = [foyer[0] + dir[0] * 60, foyer[1] + dir[1] * 60, foyer[2] + dir[2] * 60];
  const pts: Pt[] = [
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
  ];
  const a = appareil(d, T);
  if (a) {
    const rouge = a.ecran === "non" || a.ecran === "contravention";
    const i = rouge ? 5 + 30 * a.flash : 1.6;
    pts[0] = { p: [a.corps[0], a.corps[1] + 0.6, a.corps[2]], c: rouge ? "#FF2A2A" : a.ecran === "conforme" ? "#3AFF7A" : "#7ADFFF", i, d: rouge ? 9 : 4 };
  }
  const g = gyro(T);
  const rb = Math.sin(g) > 0;
  pts[1] = { p: [GUERITE[0], 4.2, GUERITE[2] + 1.2], c: rb ? "#FF3A3A" : "#3A6AFF", i: 10, d: 7 };
  const s = sceneA(d.e, T);
  const lola = acteur(d, T, "collegue");
  if (lola && lola.insigne) {
    const h = teteDe(lola);
    pts[2] = { p: [h[0] + 0.6, h[1] + 1.2, h[2] + 1.6], c: "#FFC84A", i: s === 6 ? 26 : 14, d: 7 };
  }
  // contre-jour doux (lumière de rebord sur les silhouettes)
  pts[3] = { p: [foyer[0] - 3, 6, foyer[2] - 7], c: "#FFE6C8", i: 30, d: 16 };
  return (
    <>
      <AmbianceCine ciel="#DDEEFF" sol="#B8A890" i={1.0} />
      <EnvCine i={0.35} />
      <SoleilCine pos={pos} cible={foyer} couleur="#FFF2DC" i={3.0} zone={24} portee={140} rayon={2.4} />
      {pts.map((q, i) => (
        <pointLight key={i} position={q.p} color={q.c} intensity={q.i} distance={q.d} decay={2} />
      ))}
    </>
  );
};

export const MondePoignees: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = R({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const fixe = decor(d);
  const mobile = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T)) figure(L, a, T);
    const X = accessoires(d, T, cam);
    for (const b of X.b) L.b.push(b);
    for (const p of X.p) L.p.push(p);
    return L;
  }, [d, T, cam]);
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
    </>
  );
};

export const cielPoignees = (e?: EtatConte) => e?.ciel ?? "#8FCBF2";
