/**
 * « Règle n°33 » (regle-numero) — composant 3D : le monde de l'atelier (def.ts) et, pendant l'effet, les deux filles à six et à neuf ans, en transparence,
 * qui font exactement le même geste au même instant. Une passe de profondeur d'abord : on ne voit que la surface, jamais l'intérieur des boîtes.
 */
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { liste, type Bt } from "../atelier/dessin";
import { personnage } from "../atelier/persos";
import { creerMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import type { EtatConte } from "../lib";
import { fantomes } from "./acteurs";
import { DEF } from "./def";
import { E, H, k01 } from "./histoire";

const GEO = { b: new THREE.BoxGeometry(1, 1, 1), c: new THREE.CylinderGeometry(0.5, 0.5, 1, 20), s: new THREE.SphereGeometry(0.5, 18, 12), p: new THREE.PlaneGeometry(1, 1) };
/** Présence des fantômes 0..1 : une montée, une descente, douces. */
export const presence = (d: Donnees, T: number): number => { const e = E(d); return H.seg(d, T) === "effet" ? k01(T, e.c("effet") + 0.02, e.c("effet") + 0.42) * (1 - k01(T, e.fc("effet") - 0.42, e.fc("effet") - 0.04)) : 0; };
const lot = (l: Bt[], g: THREE.BufferGeometry, m: THREE.Material, ordre: number, teinte: boolean): THREE.InstancedMesh => { const q = new THREE.InstancedMesh(g, m, Math.max(1, l.length)), c = new THREE.Color(), b = new THREE.Color("#FFE9B8"); l.forEach((x, i) => { q.setMatrixAt(i, x.m); if (teinte) q.setColorAt(i, c.set(x.c).lerp(b, 0.22)); }); q.count = l.length; q.frustumCulled = false; q.renderOrder = ordre; q.userData.horsProfondeur = true; return q; };
const Fantomes: React.FC<{ d: Donnees; T: number; k: number }> = ({ d, T, k }) => {
  const objets = useMemo(() => {
    const L = liste(); for (const { a } of fantomes(d, T)) for (const q of a) personnage(L, q, T);
    const prof = new THREE.MeshBasicMaterial({ colorWrite: false }), mat = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.5 * k, depthWrite: false, roughness: 0.8 }), R: THREE.Object3D[] = [];
    for (const n of ["b", "c", "s"] as const) if (L[n].length) { R.push(lot(L[n], GEO[n], prof, 40, false), lot(L[n], GEO[n], mat, 41, true)); }
    for (const q of L.p) { const m = new THREE.Mesh(GEO.p, new THREE.MeshStandardMaterial({ map: q.tex, transparent: true, opacity: 0.62 * k, depthWrite: false, roughness: 0.8 })); m.matrixAutoUpdate = false; m.matrix.copy(q.m); m.renderOrder = 42; m.frustumCulled = false; m.userData.horsProfondeur = true; R.push(m); }
    return { R, prof, mat };
  }, [d, T, k]);
  useEffect(() => () => { objets.prof.dispose(); objets.mat.dispose(); for (const o of objets.R) { if (o instanceof THREE.InstancedMesh) o.dispose(); else if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose(); } }, [objets]);
  return <>{objets.R.map((o, i) => <primitive key={i} object={o} />)}</>;
};
const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => { const d = p.data as Donnees, T = p.frame / 30, k = presence(d, T); return <><M.Monde {...p} />{k > 0.01 && <Fantomes d={d} T={T} k={k} />}</>; };
export const NUMERO = { Monde, ciel: M.ciel };
