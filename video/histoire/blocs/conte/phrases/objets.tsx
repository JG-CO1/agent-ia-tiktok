/**
 * « Personne ne finit ses phrases » — briques de dessin : boîtes et plaques du monde « bakoutoubo », plus des BOULES (lots instanciés) pour la
 * fumée des « poufs », la fontaine en trois points, les nuages, les boucles d'oreilles. Aucune horloge.
 */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Boites, Plaques, bx, pq, repereEcran, type Bt, type Fam, type Liste } from "../bakoutoubo/objets";
import { tr, type M4, type V3 } from "./poses";

export { bx, pq, repereEcran };
export type { Bt, Fam, Liste };
export type ListeP = Liste & { s: Bt[] };
export const listeP = (): ListeP => ({ b: [], p: [], s: [] });
/** Boule (ou œuf) : centre, diamètres. */
export function bl(L: ListeP, p: V3, s: V3 | number, c: string, k: Fam = "mat", M: M4 | null = null, lum?: number): void {
  L.s.push({ m: tr(M, p, undefined, typeof s === "number" ? [s, s, s] : s), c, k, lum });
}
/** Ajoute `A` à `L`, transformé par `M` (repère monde). */
export function verser(L: ListeP, A: ListeP, M?: THREE.Matrix4): void {
  const f = <X extends { m: M4 }>(x: X): X => (M ? { ...x, m: new THREE.Matrix4().multiplyMatrices(M, x.m) } : x);
  for (const x of A.b) L.b.push(f(x));
  for (const x of A.p) L.p.push(f(x));
  for (const x of A.s) L.s.push(f(x));
}

const SPH = new THREE.SphereGeometry(0.5, 20, 14);
const mats = new Map<string, THREE.Material>();
function materiau(k: Fam): THREE.Material {
  let m = mats.get(k);
  if (!m) {
    m = k === "lum" ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial(k === "mat" || k === "sans" ? { roughness: 0.9, metalness: 0 } : k === "lisse" ? { roughness: 0.3, metalness: 0 } : { roughness: 0.4, metalness: 0.9 });
    mats.set(k, m);
  }
  return m;
}
const COUL = new THREE.Color();
const Lot: React.FC<{ l: Bt[]; k: Fam }> = ({ l, k }) => {
  const cap = Math.max(32, 2 ** Math.ceil(Math.log2(Math.max(1, l.length))));
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(SPH, materiau(k), cap);
    m.frustumCulled = false;
    m.castShadow = k !== "lum" && k !== "sans";
    m.receiveShadow = k !== "lum" && k !== "sans";
    return m;
  }, [cap, k]);
  useLayoutEffect(() => {
    for (let i = 0; i < l.length; i++) {
      mesh.setMatrixAt(i, l[i].m);
      mesh.setColorAt(i, COUL.set(l[i].c).multiplyScalar(k === "lum" ? (l[i].lum ?? 1) : 1));
    }
    mesh.count = l.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [mesh, l, k]);
  useEffect(() => () => void mesh.dispose(), [mesh]);
  return <primitive object={mesh} />;
};
const FAMS: Fam[] = ["mat", "lisse", "metal", "lum", "sans"];
const Boules: React.FC<{ l: Bt[] }> = ({ l }) => {
  const lots = useMemo(() => FAMS.map((k) => l.filter((b) => (b.k ?? "mat") === k)), [l]);
  return <>{FAMS.map((k, i) => (lots[i].length ? <Lot key={k} l={lots[i]} k={k} /> : null))}</>;
};
export const DessinP: React.FC<{ l: ListeP }> = ({ l }) => (
  <>
    <Boites l={l.b} />
    <Boules l={l.s} />
    <Plaques l={l.p} />
  </>
);
