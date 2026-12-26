/** Le sable dessiné : un maillage creusé par les empreintes (sable.ts), mouillé, où le ciel se reflète. Calculé une fois par plan ; les traces apparaissent derrière celui qui marche. */
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ligne, type Lieu } from "./histoire";
import { axes, sable } from "./sable";

const BLOND = new THREE.Color("#E4B67C"), BRUN = new THREE.Color("#84542F"), SEC = new THREE.Color("#F0D09C");
/** La partie finement dessinée suit le chemin, qui serpente : les petits pas, à côté, restent nets jusqu'à l'école. */
const suit = (ou: Lieu, x: number, z: number): number => (ou === "plage" || ou === "jadis" || ou === "matin" ? x + ligne(z) * Math.min(1, Math.max(0, (14 - Math.abs(x)) / 8)) : x);
const memo = new Map<string, THREE.BufferGeometry>();
function geometrie(ou: Lieu, a: number, b: number, p: number): THREE.BufferGeometry {
  const cle = `${ou}|${a}|${b}|${p}`; let g = memo.get(cle); if (g) return g;
  const { xs, zs } = axes(ou, a, b, p), nx = xs.length, nz = zs.length, n = nx * nz, P = new Float32Array(n * 3), P0 = new Float32Array(n), C = new Float32Array(n * 3), C0 = new Float32Array(n * 3), I = new Uint32Array((nx - 1) * (nz - 1) * 6), c = new THREE.Color();
  const teinte = (q: { y: number; k: number; m: number }, y: number, A: Float32Array, k: number) => { c.copy(BLOND).lerp(SEC, Math.min(1, Math.max(0, y * 1.5))).lerp(BRUN, q.m).multiplyScalar(q.k); A[k] = c.r; A[k + 1] = c.g; A[k + 2] = c.b; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const u = j * nx + i, k = u * 3, x = suit(ou, xs[i], zs[j]), q = sable(ou, x, zs[j]), r = sable(ou, x, zs[j], false); P[k] = x; P[k + 1] = q.y; P[k + 2] = zs[j]; P0[u] = r.y; teinte(q, r.y, C, k); teinte(r, r.y, C0, k); }
  let t = 0; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const u = j * nx + i, v = u + nx; I.set([u, v, u + 1, u + 1, v, v + 1], t); t += 6; }
  g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setAttribute("aPlat", new THREE.BufferAttribute(P0, 1)); g.setAttribute("aTeinte", new THREE.BufferAttribute(C0, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals();
  if (memo.size > 3) { const [k0, g0] = [...memo][0]; g0.dispose(); memo.delete(k0); } memo.set(cle, g); return g;
}
export const Sable: React.FC<{ ou: Lieu; zone: [number, number, number]; jusque?: { z: number; s: 1 | -1 } | null }> = ({ ou, zone, jusque }) => {
  const [a, b, p] = zone, o = useMemo(() => geometrie(ou, a, b, p), [ou, a, b, p]);
  const m = useMemo(() => {
    const q = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, envMapIntensity: 0.8, clearcoat: ou === "ville" || ou === "affiche" ? 0.12 : 0.6, clearcoatRoughness: 0.22 }), u = { uZ: { value: 0 }, uS: { value: 0 } };
    q.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aPlat; attribute vec3 aTeinte; uniform float uZ; uniform float uS;").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nfloat fait = uS == 0.0 ? 1.0 : step(0.0, (position.z - uZ) * uS); objectNormal = mix(vec3(0.0, 1.0, 0.0), objectNormal, fait);").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y = mix(aPlat, position.y, fait);\n#ifdef USE_COLOR\nvColor.xyz = mix(aTeinte, color.xyz, fait);\n#endif"); };
    q.customProgramCacheKey = () => "sable-pas"; q.userData.u = u; return q;
  }, [ou]);
  m.userData.u.uS.value = jusque ? jusque.s : 0; m.userData.u.uZ.value = jusque ? jusque.z : 0;
  useEffect(() => () => m.dispose(), [m]);
  return <mesh geometry={o} material={m} receiveShadow frustumCulled={false} dispose={null} />;
};
