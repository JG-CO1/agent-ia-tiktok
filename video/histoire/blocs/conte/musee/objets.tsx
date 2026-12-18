/**
 * « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) — briques de dessin : celles du monde « projection » (listes de
 * boîtes, cylindres et plaques instanciés), plus un lot de VERRE instancié (les milliers de vitrines : un seul appel de dessin, transparent,
 * sans écriture de profondeur ni ombre portée).
 */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Boites, Dessin, Plaques, bx, cy, fondre, liste, pq, repereEcran, type Bt, type Fam, type Liste, type Pq } from "../projection/objets";
import { tr, type M4, type V3 } from "./poses";

export { Boites, Dessin, Plaques, bx, cy, fondre, liste, pq, repereEcran, type Bt, type Fam, type Liste, type Pq };

/** Liste avec un lot de verre. */
export type ListeV = Liste & { v: Bt[] };
export const listeV = (): ListeV => ({ ...liste(), v: [] });
/** Pavé de verre : centre, taille, teinte. */
export function vr(L: ListeV, p: V3, s: V3, c = "#CFE8F2", r?: V3, M: M4 | null = null): void {
  L.v.push({ m: tr(M, p, r, s), c });
}

const GEO = new THREE.BoxGeometry(1, 1, 1);
const MAT = new THREE.MeshStandardMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.2, roughness: 0.06, metalness: 0.25, depthWrite: false, side: THREE.DoubleSide });
const coul = new Map<string, THREE.Color>();
const couleur = (c: string) => {
  let v = coul.get(c);
  if (!v) {
    v = new THREE.Color(c);
    coul.set(c, v);
  }
  return v;
};
/** Toutes les vitres d'une liste (un lot instancié). */
export const Verres: React.FC<{ l: Bt[] }> = ({ l }) => {
  const cap = Math.max(32, 2 ** Math.ceil(Math.log2(Math.max(1, l.length))));
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(GEO, MAT, cap);
    m.frustumCulled = false;
    m.castShadow = false;
    m.receiveShadow = false;
    m.renderOrder = 8;
    m.userData.horsProfondeur = true;
    return m;
  }, [cap]);
  useLayoutEffect(() => {
    for (let i = 0; i < l.length; i++) {
      mesh.setMatrixAt(i, l[i].m);
      mesh.setColorAt(i, couleur(l[i].c));
    }
    mesh.count = l.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [mesh, l]);
  useEffect(() => () => void mesh.dispose(), [mesh]);
  return <primitive object={mesh} />;
};
export const DessinV: React.FC<{ l: ListeV }> = ({ l }) => (
  <>
    <Dessin l={l} />
    {l.v.length > 0 && <Verres l={l.v} />}
  </>
);
