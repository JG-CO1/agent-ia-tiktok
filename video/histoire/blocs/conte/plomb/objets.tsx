/**
 * « Règle n°11 » (plomb) — briques de dessin du mode cinéma : celles du monde « plage » (listes de boîtes et de cylindres instanciés, plaques
 * texturées, plaques additives pour les halos, dôme de ciel en shader avec disque du soleil, étoiles, et environnement tiré du ciel), plus des
 * SPHÈRES low-poly instanciées (nuages, ballons, ampoules, lanternes de papier, têtes de rivets).
 */
import React from "react";
import * as THREE from "three";
import { Boites, Plaques, bx, cy, pq, repereEcran, type Bt, type Fam, type Liste } from "../plage/objets";
import { tr, type M4, type V3 } from "./poses";

export { Ciel, EnvCiel } from "../plage/objets";
export type { SpecCiel } from "../plage/objets";
export { bx, cy, pq, repereEcran };
export type { Bt, Fam };

/** Liste de dessin : boîtes, plaques, cylindres et sphères. */
export type ListeP = Liste & { s: Bt[] };
export const liste = (): ListeP => ({ b: [], p: [], c: [], s: [] });
/** Sphère low-poly : centre `p`, taille [x, y, z], couleur, famille, rotation. */
export function sp(L: ListeP, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void {
  L.s.push({ m: tr(M, p, r, s), c, k, lum });
}
export function fondre(L: ListeP, src: ListeP): void {
  for (const b of src.b) L.b.push(b);
  for (const q of src.p) L.p.push(q);
  for (const c of src.c) L.c.push(c);
  for (const s of src.s) L.s.push(s);
}
const SPHERE = new THREE.IcosahedronGeometry(0.5, 2);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 28);
export const Dessin: React.FC<{ l: ListeP }> = ({ l }) => (
  <>
    <Boites l={l.b} />
    {l.c.length > 0 && <Boites l={l.c} geo={CYL} />}
    {l.s.length > 0 && <Boites l={l.s} geo={SPHERE} />}
    <Plaques l={l.p} />
  </>
);
