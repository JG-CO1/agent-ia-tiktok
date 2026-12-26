/** « La salle d'arcade » (arcade-souvenir) — composant 3D : le monde de l'atelier (def.ts) et les LUEURS (halos additifs et bulles tournés vers nous, une seule géométrie instanciée). */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import type { EtatConte } from "../lib";
import type { V3 } from "../fleurs/poses";
import { DEF } from "./def";
import { lueurs } from "./effets";
import type { Lueur } from "./souvenirs";

const VL = /* glsl */ `
attribute vec4 aP; attribute vec4 aC; varying vec2 vU; varying vec4 vC;
void main() { vU = uv * 2.0 - 1.0; vC = aC; vec4 p = modelViewMatrix * vec4(aP.xyz, 1.0); p.xy += position.xy * abs(aP.w); gl_Position = projectionMatrix * p; if (aP.w < 0.0) { vec4 q = projectionMatrix * vec4(p.xy, p.z + 1.0, 1.0); gl_Position.z = q.z / q.w * gl_Position.w; } }`;
// taille négative : boule posée au sol, son halo passe devant la moquette au lieu d'être coupé net
// alpha 0 : halo doux ; alpha 1 : bulle (bord brillant, reflet), le bord de la boule est à 0,735
const FL = /* glsl */ `
varying vec2 vU; varying vec4 vC;
void main() {
  float r = length(vU); if (r > 1.0) discard; float bord = 1.0 - smoothstep(0.55, 1.0, r);
  float halo = exp(-r * r * 9.0) * 0.6 + exp(-r * 4.2) * 0.3;
  float d = (r - 0.70) / 0.055; float bulle = 0.75 * exp(-d * d) + 0.10 * (1.0 - smoothstep(0.62, 0.74, r)) + 0.7 * exp(-dot(vU - vec2(-0.30, 0.38), vU - vec2(-0.30, 0.38)) * 130.0) + 0.16 * exp(-max(0.0, r - 0.72) * 14.0) * step(0.72, r);
  gl_FragColor = vec4(vC.rgb * mix(halo * bord, bulle * bord * 1.15, vC.a), 1.0);
}`;
const MAX = 1024, TMP = new THREE.Color();
const Lueurs: React.FC<{ l: Lueur[] }> = ({ l }) => {
  const o = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.setIndex(b.getIndex()); g.setAttribute("position", b.getAttribute("position")); g.setAttribute("uv", b.getAttribute("uv"));
    const p = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), c = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); g.setAttribute("aP", p); g.setAttribute("aC", c);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VL, fragmentShader: FL, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.frustumCulled = false; m.renderOrder = 25; m.userData.horsProfondeur = true;
    return { m, g, p, c };
  }, []);
  useLayoutEffect(() => {
    const n = Math.min(MAX, l.length);
    for (let i = 0; i < n; i++) { const q = l[i]; o.p.setXYZW(i, q.p[0], q.p[1], q.p[2], q.t); TMP.set(q.c); o.c.setXYZW(i, TMP.r * q.k, TMP.g * q.k, TMP.b * q.k, q.m ?? 0); }
    o.g.instanceCount = n; o.p.needsUpdate = true; o.c.needsUpdate = true;
  }, [o, l]);
  return <primitive object={o.m} />;
};
const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => {
  const d = p.data as Donnees, T = p.frame / 30, { pos, look, fov } = p.e.cam, l = useMemo(() => lueurs(d, T, { pos: pos as V3, look: look as V3, fov: fov ?? 45 }), [d, T, pos, look, fov]);
  return (
    <>
      <M.Monde {...p} />
      <Lueurs l={l} />
    </>
  );
};
export const ARCADE = { ...M, Monde };
