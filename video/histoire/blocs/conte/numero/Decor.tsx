/**
 * « Règle n°33 » (regle-numero) — composant 3D : le monde de l'atelier (def.ts) et, pendant l'effet, les deux filles à six et à neuf ans, en transparence,
 * étagées au-dessus de la table (jamais devant un visage), qui font exactement le même geste au même instant. Une passe de profondeur d'abord : on ne voit que la surface, jamais l'intérieur des boîtes.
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
import { AGES, E, H, TB, k01, pousse, type Age, type V3 } from "./histoire";
import { creme, plateau } from "./objets";
import { tr } from "../fleurs/poses";
import { table } from "./outils";

const GEO = { b: new THREE.BoxGeometry(1, 1, 1), c: new THREE.CylinderGeometry(0.5, 0.5, 1, 20), s: new THREE.SphereGeometry(0.5, 18, 12), p: new THREE.PlaneGeometry(1, 1) };
/** Présence des fantômes 0..1 : une montée, une descente, douces. */
export const presence = (d: Donnees, T: number): number => { const e = E(d); return H.seg(d, T) === "effet" ? k01(T, e.c("effet") + 0.02, e.c("effet") + 0.42) * (1 - k01(T, e.fc("effet") - 0.42, e.fc("effet") - 0.04)) : 0; };
const lot = (l: Bt[], g: THREE.BufferGeometry, m: THREE.Material, ordre: number, teinte: boolean): THREE.InstancedMesh => { const q = new THREE.InstancedMesh(g, m, Math.max(1, l.length)), c = new THREE.Color(), b = new THREE.Color("#FFE9B8"); l.forEach((x, i) => { q.setMatrixAt(i, x.m); if (teinte) q.setColorAt(i, c.set(x.c).lerp(b, 0.22)); }); q.count = l.length; q.frustumCulled = false; q.renderOrder = ordre; q.userData.horsProfondeur = true; return q; };
/** Les souvenirs s'étagent derrière elles : neuf ans, puis six ans plus haut. */
const OU: Record<Age, V3> = { 13: [0, 0, 0], 9: [0, 1.45, -1.5], 6: [0, 2.75, -2.9] };
const Fantomes: React.FC<{ d: Donnees; T: number; k: number }> = ({ d, T, k }) => {
  const objets = useMemo(() => {
    const prof = new THREE.MeshBasicMaterial({ colorWrite: false }), mat = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.66 * k, depthWrite: false, roughness: 0.8 }), R: THREE.Object3D[] = [], G = pousse(T - E(d).p), decale = new THREE.Matrix4();
    for (const { age, a } of fantomes(d, T)) {
    const L = liste(), h = AGES[age].h, o = OU[age]; for (const q of a) personnage(L, q, T);
    table(L, tr(null, [0, 0, (TB.z0 + TB.z1) / 2]), [TB.hx * 2, TB.h, TB.z1 - TB.z0], "#F0C27A"); plateau(L, tr(null, [0.33, TB.h, -0.34])); creme(L, tr(null, G.d, [0, 0.4, 0]), 0, true); creme(L, tr(null, [0.35, TB.h + 0.035, -0.12], [0, 2.4, 0]), 0, true);
    for (const s of [-1, 1]) L.b.push({ m: tr(null, [s * AGES[age].x, h / 2, -0.35], [0, -s * 0.74, 0], [0.62, h, 0.56]), c: "#FF9A4A" } as Bt);
    decale.makeTranslation(...o); for (const n of ["b", "c", "s"] as const) for (const q of L[n]) q.m = decale.clone().multiply(q.m); for (const q of L.p) q.m = decale.clone().multiply(q.m);
    for (const n of ["b", "c", "s"] as const) if (L[n].length) { R.push(lot(L[n], GEO[n], prof, 40, false), lot(L[n], GEO[n], mat, 41, true)); }
    for (const q of L.p) { const m = new THREE.Mesh(GEO.p, new THREE.MeshStandardMaterial({ map: q.tex, transparent: true, opacity: 0.8 * k, depthWrite: false, roughness: 0.8 })); m.matrixAutoUpdate = false; m.matrix.copy(q.m); m.renderOrder = 42; m.frustumCulled = false; m.userData.horsProfondeur = true; R.push(m); }
    }
    return { R, prof, mat };
  }, [d, T, k]);
  useEffect(() => () => { objets.prof.dispose(); objets.mat.dispose(); for (const o of objets.R) { if (o instanceof THREE.InstancedMesh) o.dispose(); else if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose(); } }, [objets]);
  return <>{objets.R.map((o, i) => <primitive key={i} object={o} />)}</>;
};
const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => { const d = p.data as Donnees, T = p.frame / 30, k = presence(d, T); return <><M.Monde {...p} />{k > 0.01 && <Fantomes d={d} T={T} k={k} />}</>; };
export const NUMERO = { Monde, ciel: M.ciel };
