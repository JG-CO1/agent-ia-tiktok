/**
 * « Planétarium » — composant 3D : le monde de l'atelier (def.ts), la VOÛTE peinte (un vrai dôme, bleu nuit profond, voie lactée, nébuleuses, lueur d'horizon ;
 * éteinte elle reste bleu marine et reçoit la lumière des téléphones) et les LUEURS (halos additifs tournés vers nous, une seule géométrie instanciée).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import type { EtatConte } from "../lib";
import { DEF } from "./def";
import { lueurs, type Lueur } from "./effets";
import { H, RH, RV, Y0, allume, ambiance, maree } from "./histoire";
import type { V3 } from "../fleurs/poses";

const VS = /* glsl */ `varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = /* glsl */ `
uniform float uA; uniform float uM; uniform vec3 uTeinte; varying vec3 vD;
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float bruit(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int k = 0; k < 5; k++) { s += a * bruit(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main() {
  vec3 d = normalize(vD); float y = clamp(d.y, 0.0, 1.0);
  float n = fbm(d * 3.1 + 4.0), m = fbm(d * 6.5 - 2.0);
  // bleu nuit profond, plus clair vers la ville
  vec3 c = mix(vec3(0.040, 0.135, 0.50), vec3(0.018, 0.070, 0.385), smoothstep(0.0, 0.34, y));
  c = mix(c, vec3(0.010, 0.032, 0.235), smoothstep(0.35, 1.0, y));
  c += vec3(0.20, 0.25, 0.40) * exp(-y * 17.0) * 0.34 + vec3(0.42, 0.20, 0.10) * exp(-y * 34.0) * 0.40;
  c *= 0.82 + 0.45 * n;
  // voie lactée : une bande qui traverse le dôme, poussières sombres au milieu
  float s = 0.7317, k = 0.6816; float b = d.z * s - d.x * k; float bande = exp(-pow((b + 0.06 * (n - 0.5)) / 0.17, 2.0));
  float pous = smoothstep(0.40, 0.66, m) * exp(-pow(b / 0.07, 2.0));
  c += (vec3(0.16, 0.24, 0.60) * 0.55 + vec3(0.42, 0.22, 0.50) * 0.35 * n) * bande * smoothstep(0.25, 0.72, n + 0.25 * m) * (1.0 - 0.75 * pous);
  // nébuleuses : une prune, une turquoise
  vec3 q1 = d - normalize(vec3(-0.62, 0.55, -0.55)), q2 = d - normalize(vec3(0.72, 0.42, -0.55)), q3 = d - normalize(vec3(0.1, 0.5, 0.9));
  c += vec3(0.34, 0.07, 0.36) * exp(-dot(q1, q1) * 7.0) * smoothstep(0.35, 0.75, n) * 0.9;
  c += vec3(0.02, 0.27, 0.36) * exp(-dot(q2, q2) * 8.0) * smoothstep(0.35, 0.75, m) * 0.9;
  c += vec3(0.24, 0.10, 0.42) * exp(-dot(q3, q3) * 6.0) * smoothstep(0.35, 0.75, m) * 0.7;
  // éteint : la peinture bleu marine du dôme, à peine lisible, qui reçoit la lumière d'en bas
  vec3 off = mix(vec3(0.020, 0.036, 0.115), vec3(0.009, 0.016, 0.066), smoothstep(0.0, 0.7, y)) * (0.8 + 0.5 * n);
  off += vec3(0.030, 0.052, 0.150) * uM * (0.55 + 0.6 * n) * (0.5 + 0.5 * exp(-y * 1.5));
  gl_FragColor = vec4(mix(off, c, uA) * uTeinte, 1.0);
}`;
let dome: THREE.BufferGeometry | undefined;
const geoDome = () => { if (!dome) { dome = new THREE.SphereGeometry(1, 72, 30, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(RH + 0.12, RV + 0.12, RH + 0.12); } return dome; };
const Voute: React.FC<{ a: number; m: number; teinte: V3 }> = ({ a, m, teinte }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: THREE.BackSide, fog: false, uniforms: { uA: { value: 1 }, uM: { value: 0 }, uTeinte: { value: new THREE.Vector3(1, 1, 1) } } }), []);
  mat.uniforms.uA.value = a; mat.uniforms.uM.value = m; (mat.uniforms.uTeinte.value as THREE.Vector3).set(...teinte);
  return <mesh geometry={geoDome()} material={mat} position={[0, Y0, 0]} frustumCulled={false} renderOrder={-40} />;
};

const VL = /* glsl */ `
attribute vec4 aP; attribute vec4 aC; varying vec2 vU; varying vec4 vC;
void main() { vU = uv * 2.0 - 1.0; vC = aC; vec4 p = modelViewMatrix * vec4(aP.xyz, 1.0); p.xy += position.xy * aP.w; gl_Position = projectionMatrix * p; }`;
const FL = /* glsl */ `
varying vec2 vU; varying vec4 vC;
void main() {
  float r = length(vU); if (r > 1.0) discard; float bord = 1.0 - smoothstep(0.55, 1.0, r);
  float g = exp(-r * r * 11.0) * 0.75 + exp(-r * 4.2) * 0.32;
  float x = exp(-abs(vU.y) * 42.0) * exp(-abs(vU.x) * 4.6) + exp(-abs(vU.x) * 42.0) * exp(-abs(vU.y) * 4.6);
  gl_FragColor = vec4(vC.rgb * (g + 0.55 * vC.a * x) * bord, 1.0);
}`;
const MAX = 2048, TMP = new THREE.Color();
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
    for (let i = 0; i < n; i++) { const q = l[i]; o.p.setXYZW(i, q.p[0], q.p[1], q.p[2], q.t); TMP.set(q.c); o.c.setXYZW(i, TMP.r * q.k, TMP.g * q.k, TMP.b * q.k, q.b ?? 0); }
    o.g.instanceCount = n; o.p.needsUpdate = true; o.c.needsUpdate = true;
  }, [o, l]);
  return <primitive object={o.m} />;
};

const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => {
  const d = p.data as Donnees, T = p.frame / 30, cam = p.e.cam.pos as V3, l = useMemo(() => lueurs(d, T, cam), [d, T, cam]), amb = ambiance(d, T);
  return (
    <>
      <M.Monde {...p} />
      {amb !== "chambre" && <Voute a={Math.min(1.12, allume(d, T))} m={maree(d, T)} teinte={amb === "jadis" ? [4.6, 1.25, 0.17] : [1, 1, 1]} />}
      <Lueurs l={l} />
    </>
  );
};
export const PLANETARIUM = { ...M, Monde };
export { H };
