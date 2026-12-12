/**
 * « Bourg-les-Oui » (humour) — le monde, en mode cinéma. Lumière dorée de fin d'après-midi : soleil bas et chaud (ombres longues) qui suit le décor
 * du plan (`lieu`, `centre`), ciel chaud, rebond de sol ocre. Intérieurs (boulangerie, librairie) : soleil rasant par la vitrine + suspensions
 * chaudes. Pendant le silence figé, rien ne change : seule la feuille tombe.
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { L, acteurs, chevre, type DonneesB } from "./histoire";
import { accessoires, decor } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure, figureChevre } from "./persos";
import type { EtatB } from "./plans";
import type { V3 } from "./poses";

const Lumieres: React.FC<{ lieu: number; centre: V3 }> = ({ lieu, centre }) => {
  const c = centre;
  if (lieu === 2 || lieu === 3) {
    const o = L(lieu, 0, 0, 0);
    return (
      <>
        <AmbianceCine ciel="#FFE9CC" sol="#A87850" i={0.85} />
        <EnvCine i={0.36} />
        <SoleilCine pos={[o[0] - 9, 9, o[2] + 16]} cible={[o[0], 0, o[2] - 1]} couleur="#FFC98A" i={2.4} zone={8} portee={50} rayon={2.5} />
        <pointLight position={[o[0] - 2.5, 3.2, o[2] - 0.4]} color="#FFD9A0" intensity={9} distance={10} decay={2} />
        <pointLight position={[o[0] + 2.5, 3.2, o[2] - 0.4]} color="#FFD9A0" intensity={9} distance={10} decay={2} />
        <pointLight position={[o[0], 3.0, o[2] + 2.5]} color="#FFE2B8" intensity={7} distance={10} decay={2} />
      </>
    );
  }
  return (
    <>
      <AmbianceCine ciel="#FFE6C4" sol="#B08860" i={0.78} />
      <EnvCine i={0.34} />
      <SoleilCine pos={[c[0] - 24, 13, c[2] + 20]} cible={c} couleur="#FFC98A" i={3.0} zone={15} portee={80} rayon={2.4} />
    </>
  );
};

export const MondeBourgoui: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesB;
  const T = frame / 30;
  const st = e as EtatB;
  const fixe = decor();
  const mobile = useMemo(() => {
    const L2: Liste = liste();
    const A = acteurs(d, T);
    for (const a of A) figure(L2, a, T);
    const ch = chevre(d, T);
    if (ch) figureChevre(L2, ch, T);
    const X = accessoires(d, T, A);
    for (const b of X.b) L2.b.push(b);
    for (const p of X.p) L2.p.push(p);
    return L2;
  }, [d, T]);
  return (
    <>
      <Lumieres lieu={st.lieu ?? 0} centre={st.centre ?? [0, 0, -2]} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
    </>
  );
};

export const cielBourgoui = (e?: EtatConte) => e?.ciel ?? "#F6C88E";
