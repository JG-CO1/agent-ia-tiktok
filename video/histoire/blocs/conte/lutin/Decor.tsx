/**
 * « Le lutin a pété un câble » (humour, Noël) — le monde, en mode cinéma. La maison de Noël un matin d'hiver ensoleillé.
 * Lumières : NOMBRE CONSTANT (ciel/sol, une lumière à ombres, quatre ponctuelles) — seules positions et intensités changent :
 * - DEDANS : la lumière à ombres est placée SOUS le plafond et suit la zone regardée (ombres nettes des personnages au sol) ;
 *   ponctuelles chaudes : la cheminée, le sapin, les suspensions de la cuisine, la lampe de chevet / l'entrée (selon la pièce) ;
 * - DEHORS (jardin, S7–S8) : soleil d'hiver bas et doré, ciel clair, neige qui renvoie la lumière.
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { acteurs, R } from "./histoire";
import { accessoires, decor } from "./maison";
import { CHEMINEE, CUISINE, DRESSING, MAISON, SALON, SAPIN, TABLE } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure } from "./persos";
import type { V3 } from "./poses";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};
export const dehorsDe = (cam: V3) => cam[2] < MAISON.FOND - MAISON.EP - 0.2 || cam[1] > MAISON.H + 0.5;

const Lumieres: React.FC<{ cam: V3; look: V3; dehors: boolean }> = ({ cam, look, dehors }) => {
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, (dehors ? 22 : 10) / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, Math.min(2.5, cam[1] + (look[1] - cam[1]) * kf)), cam[2] + (look[2] - cam[2]) * kf];
  let pos: V3;
  if (dehors) {
    const dir = nrm([0.55, 0.62, 0.5]);
    pos = [foyer[0] + dir[0] * 50, foyer[1] + dir[1] * 50, foyer[2] + dir[2] * 50];
  } else {
    foyer[2] = Math.max(MAISON.FOND + 0.5, Math.min(MAISON.AVANT - 0.5, foyer[2]));
    const yl = MAISON.H - 0.45;
    const dir = nrm([0.28, 1, 0.5]);
    const k = (yl - foyer[1]) / dir[1];
    pos = [foyer[0] + dir[0] * k, yl, Math.min(MAISON.AVANT - 0.3, foyer[2] + dir[2] * k)];
  }
  // la 4e ponctuelle suit la pièce : lampe de chevet (chambre), suspensions (cuisine), fenêtre du salon, entrée
  const x = foyer[0];
  const piece: { p: V3; c: string; i: number } =
    x < DRESSING[1]
      ? { p: [-26, 2.6, -8.5], c: "#FFD49A", i: 30 }
      : x < CUISINE[1]
        ? { p: [TABLE[0], MAISON.H - 2.7, TABLE[2]], c: "#FFE2B0", i: 40 }
        : x < SALON[1]
          ? { p: [7.5, 5.2, 2.5], c: "#FFE8C8", i: 34 }
          : { p: [23, 4.6, -4], c: "#FFE8C8", i: 34 };
  return (
    <>
      <AmbianceCine ciel={dehors ? "#E8F0FF" : "#FFF2E0"} sol={dehors ? "#C8D4E4" : "#7A5A44"} i={dehors ? 0.95 : 0.72} />
      <EnvCine i={dehors ? 0.35 : 0.25} />
      <SoleilCine pos={pos} cible={foyer} couleur={dehors ? "#FFF0D8" : "#FFF4E6"} i={dehors ? 3.0 : 1.9} zone={dehors ? 20 : 12} portee={dehors ? 110 : 30} rayon={2.4} />
      <pointLight position={[CHEMINEE[0], 1.2, CHEMINEE[2] + 2.4]} color="#FF9A4A" intensity={dehors ? 0 : 26} distance={10} decay={2} />
      <pointLight position={[SAPIN[0], 3.2, SAPIN[2] + 1.8]} color="#FFD08A" intensity={dehors ? 0 : 20} distance={9} decay={2} />
      <pointLight position={[-10, MAISON.H - 1.2, -2]} color="#FFE8C8" intensity={dehors ? 0 : 30} distance={14} decay={2} />
      <pointLight position={piece.p} color={piece.c} intensity={dehors ? 0 : piece.i} distance={13} decay={2} />
    </>
  );
};

export const MondeLutin: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = R({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const dehors = dehorsDe(cam);
  const fixe = decor(d);
  const mobile = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T)) figure(L, a, T);
    const X = accessoires(d, T, look, dehors);
    for (const b of X.b) L.b.push(b);
    for (const p of X.p) L.p.push(p);
    return L;
  }, [d, T, look, dehors]);
  return (
    <>
      <Lumieres cam={cam} look={look} dehors={dehors} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
    </>
  );
};

export const cielLutin = (e?: EtatConte) => e?.ciel ?? "#BFD8F2";
