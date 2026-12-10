/** « Bakoutoubo » (humour) — SQUELETTE D'ESSAI du mode cinéma (lumières réelles, ombres, effets). À remplacer par les 8 décors. */
import React from "react";
import { Avatar, Bloc, TENUE_JOUEUR, poseDebout, type Tenue } from "../../avatar";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";

const HEROS: Tenue = { ...TENUE_JOUEUR, genre: "figurant", haut: "#2FB7A8", bas: "#27364F", cheveux: "#F2C230", peau: "#E6B98F" };
const BAKOU: Tenue = { ...TENUE_JOUEUR, genre: "figurant", haut: "#E8572A", bas: "#3B2A22", cheveux: "#2A1B14", peau: "#C98F62" };

export const MondeBakoutoubo: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ frame }) => {
  const T = frame / 30;
  return (
    <>
      <AmbianceCine i={0.7} />
      <EnvCine i={0.3} />
      <SoleilCine pos={[9, 16, 11]} cible={[0, 0, 0]} i={2.4} zone={14} />
      <pointLight position={[3.2, 3.4, -1.5]} color="#FFB45A" intensity={14} distance={14} decay={2} />
      {/* sol, mur du fond, estrade */}
      <Bloc p={[0, -0.25, 0]} s={[40, 0.5, 40]} c="#C9B79A" rug={0.9} />
      <Bloc p={[0, 4, -6]} s={[24, 8, 0.6]} c="#E9E2D0" rug={0.95} />
      <Bloc p={[4, 0.5, -3]} s={[3, 1, 3]} c="#7C5A3C" rug={0.7} />
      <Bloc p={[4, 1.45, -3]} s={[1.2, 0.9, 1.2]} c="#B9C2CC" rug={0.25} metal={1} />
      {/* enseigne lumineuse : rayonne dans le bloom */}
      <Bloc p={[3.2, 4.2, -5.5]} s={[3.4, 0.9, 0.2]} c="#FFC83D" lum={2.6} />
      <Bloc p={[-5, 1.5, -4]} s={[1.6, 3, 1.6]} c="#3F7FD9" />
      <Avatar p={[-1.5, 0, 0]} ry={0.25} pose={poseDebout(T, 1)} tenue={HEROS} emotion="effraye" frame={frame} graine={1} />
      {[0, 1, 2, 3].map((i) => (
        <Avatar key={i} p={[1.2 + i * 1.4, 0, -1 - (i % 2) * 1.3]} ry={-0.5} pose={poseDebout(T, 3 + i)} tenue={BAKOU} emotion="sourire" frame={frame} graine={3 + i} />
      ))}
    </>
  );
};

export const cielBakoutoubo = (e?: EtatConte) => e?.ciel ?? "#8EC9F5";
