/** Longuemer — la scène 3D : l'atelier (décor, personnages, lumière), plus la vraie eau de chaque lieu, le sable modelé et la dune. */
import React, { useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import type { EtatConte } from "../lib";
import { Flot } from "../maree/MerVive";
import { Champ, axe, type FnChamp } from "../plage/objets";
import { VIF, champsA, eauxA } from "./def";
import { Y_PROM, ySable, yDune } from "./monde";

const C = (h: string) => new THREE.Color(h), lisse = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const XS = axe([[-150, -80, 5], [-80, 90, 0.7], [90, 150, 5]]), ZS = axe([[-14, -2, 0.6], [-2, 21.2, 0.4]]);
const SEC = C("#E8D4A8"), MOUILLE = C("#A88C62"), FOND = C("#6E6A50");
/** Sable : rides, traces de vent, bord mouillé ; toujours à 0–5 cm au-dessus de la pente solide (`plage()`), pour que les pieds y soient posés. */
const fnSable: FnChamp = (x, z, o) => {
  const r = 0.5 + 0.25 * Math.sin(x * 1.7 + z * 0.3) * Math.sin(z * 2.3 - x * 0.4) + 0.25 * Math.sin(x * 0.21 + z * 0.37);
  o.y = ySable(z) + 0.004 + 0.035 * r * lisse((z - 2) / 3);
  o.c.copy(SEC).lerp(MOUILLE, lisse((2.9 - z) / 2.2)); if (z < 0) o.c.lerp(FOND, Math.min(1, -z / 6));
  o.c.multiplyScalar(0.9 + 0.1 * r + 0.04 * Math.sin(x * 7.1 + z * 3) * Math.sin(z * 9.7 - x * 2));
};
const XD = axe([[-110, -60, 4], [-60, 60, 1.2], [60, 110, 4]]), ZD = axe([[29, 110, 1], [110, 160, 5]]), DUNE = C("#D9C394"), HERBE = C("#8E9A5E");
const fnDune: FnChamp = (x, z, o) => {
  o.y = z < 30.5 ? Y_PROM - 0.2 : yDune(x, z) - 0.02;
  o.c.copy(DUNE).lerp(HERBE, Math.min(0.55, Math.max(0, Math.sin(x * 0.37 + 1.1) * Math.sin(z * 0.29) + 0.2) * 0.5) * Math.min(1, (z - 40) / 8)).multiplyScalar(0.95 + 0.05 * Math.sin(x * 2.3 + z));
};
const BASE = creerMonde(VIF);
export const { ciel } = BASE;
export const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (x) => {
  const d = x.data as Donnees, T = x.frame / 30, ou = VIF.lieu(d, T);
  const lu = useMemo(() => VIF.lumiere(d, T, ou), [d, T, ou]), E = useMemo(() => eauxA(d, T, ou), [d, T, ou]), ch = champsA(ou);
  return (
    <>
      <BASE.Monde {...x} />
      {ch.sable && <Champ key="sable" xs={XS} zs={ZS} fn={fnSable} cle="lm-sable" rug={0.94} />}
      {ch.dune && <Champ key="dune" xs={XD} zs={ZD} fn={fnDune} cle="lm-dune" rug={0.95} />}
      {/* l'eau se dessine AVANT les plaques transparentes (ordre 10 : vapeur, craie sur la vitre, reflets), sinon elle les efface quand elle est derrière */}
      {E.map((q) => <Flot key={`${ou}|${q.id}`} G={q.G} T={T} lu={lu} ordre={q.ordre - 8} ech={q.ech} opac={q.opac} />)}
    </>
  );
};
