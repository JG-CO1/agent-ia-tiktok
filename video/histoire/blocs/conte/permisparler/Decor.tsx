/**
 * « Il faut un PERMIS POUR PARLER » (humour) — le monde, en mode cinéma. PLEIN JOUR : soleil haut et blanc-doré qui suit le plan
 * (`lieu`, `centre`), ciel bleu franc, ambiance claire ; couleurs vives.
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { acteurs, type DonneesB } from "./histoire";
import { accessoires, decor } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure } from "./persos";
import type { EtatB } from "./plans";
import type { V3 } from "./poses";

const Lumieres: React.FC<{ centre: V3 }> = ({ centre }) => {
  const c = centre;
  return (
    <>
      <AmbianceCine ciel="#F4F8FF" sol="#9A9A8A" i={0.86} />
      <EnvCine i={0.4} />
      <SoleilCine pos={[c[0] - 16, 22, c[2] + 14]} cible={c} couleur="#FFF4E0" i={3.3} zone={16} portee={80} rayon={2.2} />
    </>
  );
};

export const MondePermisparler: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesB;
  const T = frame / 30;
  const st = e as EtatB;
  const fixe = decor(d);
  const mobile = useMemo(() => {
    const L2: Liste = liste();
    const A = acteurs(d, T);
    for (const a of A) figure(L2, a, T);
    const X = accessoires(d, T, A);
    for (const b of X.b) L2.b.push(b);
    for (const p of X.p) L2.p.push(p);
    return L2;
  }, [d, T]);
  return (
    <>
      <Lumieres centre={st.centre ?? [0, 0, 0]} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
    </>
  );
};

export const cielPermisparler = (e?: EtatConte) => e?.ciel ?? "#8CC4F2";
