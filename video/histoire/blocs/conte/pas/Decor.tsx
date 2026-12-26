/** « Les pas de mon frère » — la scène 3D : le monde de l'atelier, plus le vrai sable (creusé par les pas) et la vraie eau (qui les évite). */
import React, { useMemo } from "react";
import { creerMonde } from "../atelier/Scene";
import type { EtatConte } from "../lib";
import { jusque } from "./acteurs";
import { VIF, lumiere } from "./def";
import { Nappe, type Brume } from "./Eau";
import { eauxA } from "./eaux";
import { lieuDe, planDe, type Donnees, type Lieu } from "./histoire";
import { Sable } from "./Sable";

const BASE = creerMonde(VIF);
/** Ce que chaque plan voit de près : [z du fond, z du devant, finesse]. */
const ZONE: Partial<Record<string, [number, number, number]>> = { vague: [-3.6, 7.6, 0.05], pieds: [-0.8, 3.4, 0.045], haut: [-14, 4, 0.075], restes: [-10.5, 4, 0.065], effet: [-13, 6, 0.075], retard: [-52, -38, 0.075], mini2: [-12, 6, 0.07], mini1: [-0.8, 3.4, 0.045] };
const PLAGE: Record<string, [number, number, number]> = { plage: [-3, 4.6, 0.05], jadis: [-24, 1.6, 0.08], matin: [-17.6, 1.6, 0.08], affiche: [-6, 3.5, 0.07], ville: [-6, 3.6, 0.065], ecole: [-3.5, 6, 0.05], bouton: [-1.9, 2.3, 0.04], finale: [-9, 1.6, 0.06] };
const BRUME: Partial<Record<Lieu, Brume>> = { finale: ["#F6D4C2", 40, 120], ecole: ["#F0D8D0", 60, 170], jadis: ["#F6D8C0", 50, 150] };
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (x) => {
  const d = x.data as Donnees, T = x.frame / 30, ou = lieuDe(d, T), pl = planDe(d, T), zone = ZONE[pl] ?? PLAGE[ou];
  const lu = useMemo(() => lumiere(d, T, ou), [d, T, ou]), Q = useMemo(() => eauxA(d, T, ou), [d, T, ou]), j = useMemo(() => jusque(d, T), [d, T]);
  return <><BASE.Monde {...x} />{zone && <Sable ou={ou} zone={zone} jusque={j} />}{Q.map((q) => <Nappe key={q.id} G={q.G} T={T} lu={lu} ordre={q.ordre} ech={q.ech} brume={BRUME[ou] ?? ["#F4D6D0", 55, 165]} />)}</>;
};
export const PAS_MONDE = { ...BASE, Monde };
