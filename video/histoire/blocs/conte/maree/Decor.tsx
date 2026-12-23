/** « La mer a sonné » — la scène 3D : la ville (atelier), plus la vraie eau (corps de la mer, océan, ruban, murs). */
import React, { useMemo } from "react";
import { creerMonde } from "../atelier/Scene";
import type { EtatConte } from "../lib";
import { VIF, lieuDe, lumiere } from "./def";
import { eauxA } from "./eaux";
import type { Donnees } from "./histoire";
import { merA } from "./jeu";
import { Flot, MerVive } from "./MerVive";

const BASE = creerMonde(VIF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (x) => {
  const d = x.data as Donnees, T = x.frame / 30, ou = lieuDe(d, T);
  const lu = useMemo(() => lumiere(d, T, ou), [d, T, ou]), C = useMemo(() => merA(d, T), [d, T]), E = useMemo(() => eauxA(d, T, ou), [d, T, ou]);
  return <><BASE.Monde {...x} />{E.map((q) => <Flot key={q.id} G={q.G} T={T} lu={lu} ordre={q.ordre} ech={q.ech} opac={q.opac} />)}{C.map((c, i) => <MerVive key={i} C={c} T={T} lu={lu} ordre={30 + i * 4} />)}</>;
};
export const MAREE = { ...BASE, Monde };
