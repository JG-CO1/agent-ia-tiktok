/** L'averse dessinée : billes d'eau (le monde à l'envers dedans), couronnes d'éclaboussures, ronds dans les flaques. Quantités fixes, tout vient de deluge.ts. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../fleurs/poses";
import type { Bille, Couronne } from "./deluge";
import { matEau } from "./eau";

const SPH = new THREE.SphereGeometry(1, 36, 26), PET = new THREE.IcosahedronGeometry(1, 2);
/** couronne d'eau : collerette évasée, onze pointes rondes (rayon 1 au sol, hauteur 1) */
const COURONNE = (() => {
  const n = 88, m = 8, pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * Math.PI, v = j / m, pic = 0.5 + 0.5 * Math.cos(a * 11 + 0.6 * Math.sin(a * 3)), h = v * (0.42 + 0.58 * pic ** 1.6), r = 0.78 + 0.34 * v * v + 0.1 * v * pic; pos.push(Math.sin(a) * r, h, Math.cos(a) * r); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
})();
const ANNEAU = new THREE.TorusGeometry(1, 0.035, 8, 56).rotateX(Math.PI / 2), DISQUE = new THREE.CylinderGeometry(1, 1.02, 0.02, 48);
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
type Pose3 = { p: V3; s: V3; ry?: number };
const Lot: React.FC<{ l: Pose3[]; max: number; geo: THREE.BufferGeometry; mat: THREE.Material; ombre?: boolean; ordre?: number }> = ({ l, max, geo, mat, ombre, ordre }) => {
  const m = useMemo(() => { const x = new THREE.InstancedMesh(geo, mat, max); x.frustumCulled = false; x.castShadow = !!ombre; if (ordre) x.renderOrder = ordre; return x; }, [geo, mat, max, ombre, ordre]);
  useLayoutEffect(() => { const n = Math.min(max, l.length); for (let i = 0; i < n; i++) m.setMatrixAt(i, M.compose(P.set(...l[i].p), Q.setFromAxisAngle(Y, l[i].ry ?? 0), S.set(...l[i].s))); m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }, [m, l, max]);
  return <primitive object={m} />;
};
export const Averse: React.FC<{ a: { grosses: Bille[]; petites: Bille[]; couronnes: Couronne[]; anneaux: Couronne[]; flaques: Couronne[] }; gris: number }> = ({ a, gris }) => {
  const mats = useMemo(() => ({ bille: matEau(true), film: matEau(false, { transparent: true, opac: 0.85 }), sol: matEau(false, { transparent: true, opac: 0.62 }) }), []);
  useLayoutEffect(() => { for (const m of Object.values(mats)) { m.uniforms.uGris.value = gris * 0.55; m.uniforms.uForce.value = 1 - 0.12 * gris; } mats.film.uniforms.uForce.value = 0.95; mats.sol.uniforms.uForce.value = 0.68; }, [mats, gris]);
  const c = useMemo(() => ({ cou: a.couronnes.map((x) => ({ p: x.p, s: [x.r, x.h, x.r] as V3, ry: x.ry })), ann: a.anneaux.filter((x) => x.h > 0.04).map((x) => ({ p: x.p, s: [x.r, 0.5 * x.h + 0.05, x.r] as V3 })), fla: a.flaques.map((x) => ({ p: x.p, s: [x.r, 1, x.r * x.h] as V3, ry: x.ry })) }), [a]);
  return (<>
    <Lot l={c.fla} max={32} geo={DISQUE} mat={mats.sol} ordre={3} />
    <Lot l={c.ann} max={260} geo={ANNEAU} mat={mats.film} ordre={4} />
    <Lot l={c.cou} max={260} geo={COURONNE} mat={mats.film} ordre={6} />
    <Lot l={a.petites} max={2600} geo={PET} mat={mats.bille} />
    <Lot l={a.grosses} max={520} geo={SPH} mat={mats.bille} ombre />
  </>);
};
