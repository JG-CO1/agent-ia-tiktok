/**
 * « Poirville » (humour) — le monde, en mode cinéma (copie adaptée de « bourgoui »). Lumière chaude de fin d'après-midi : soleil bas et doré qui
 * suit le décor du plan (`lieu`, `centre`), ciel chaud. Bureau du maire : soleil par la fenêtre + suspensions chaudes, puis l'alarme rouge qui
 * clignote après le bouton.
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { L, acteurs, fanfare, poires, sceneA, scooters, type DonneesB } from "./histoire";
import { accessoires, decor } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure, figurePoire, figureScooter } from "./persos";
import type { EtatB } from "./plans";
import type { V3 } from "./poses";

const Lumieres: React.FC<{ lieu: number; centre: V3; alarme: number }> = ({ lieu, centre, alarme }) => {
  const c = centre;
  if (lieu === 2) {
    const o = L(lieu, 0, 0, 0);
    return (
      <>
        <AmbianceCine ciel="#FFE9CC" sol="#A87850" i={0.85} />
        <EnvCine i={0.36} />
        <SoleilCine pos={[o[0] - 6, 9, o[2] + 16]} cible={[o[0], 0, o[2] - 1.5]} couleur="#FFC98A" i={2.4} zone={8} portee={50} rayon={2.5} />
        <pointLight position={[o[0] - 2.5, 3.2, o[2] - 0.4]} color="#FFD9A0" intensity={9} distance={10} decay={2} />
        <pointLight position={[o[0] + 2.5, 3.2, o[2] - 0.4]} color="#FFD9A0" intensity={9} distance={10} decay={2} />
        <pointLight position={[o[0], 3.0, o[2] + 2.5]} color="#FFE2B8" intensity={7} distance={10} decay={2} />
        {alarme > 0 ? <pointLight position={[o[0] - 2.4, 3.2, o[2] - 3.0]} color="#FF2A2A" intensity={18 * alarme} distance={12} decay={2} /> : null}
      </>
    );
  }
  return (
    <>
      <AmbianceCine ciel="#FFE6C4" sol="#B08860" i={0.8} />
      <EnvCine i={0.34} />
      <SoleilCine pos={[c[0] - 22, 14, c[2] + 22]} cible={c} couleur="#FFC98A" i={3.0} zone={15} portee={80} rayon={2.4} />
    </>
  );
};

export const MondePoirville: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesB;
  const T = frame / 30;
  const st = e as EtatB;
  const fixe = decor();
  const mobile = useMemo(() => {
    const L2: Liste = liste();
    const A = acteurs(d, T);
    for (const a of A) figure(L2, a, T);
    for (const q of poires(d, T)) figurePoire(L2, q, T);
    for (const q of fanfare(d, T)) figurePoire(L2, q, T);
    for (const s of scooters(d, T)) figureScooter(L2, s, T);
    const X = accessoires(d, T, A);
    for (const b of X.b) L2.b.push(b);
    for (const p of X.p) L2.p.push(p);
    return L2;
  }, [d, T]);
  const s = sceneA(d.e, T);
  const alarme = (s === 12 && T >= d.e.impact) || (s === 13 && T < d.e.cuts.s13place) ? 0.5 + 0.5 * Math.sin((T - d.e.impact) * 14) : 0;
  return (
    <>
      <Lumieres lieu={st.lieu ?? 0} centre={st.centre ?? [0, 0, -2]} alarme={alarme} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
    </>
  );
};

export const cielPoirville = (e?: EtatConte) => e?.ciel ?? "#F6C88E";
