/**
 * SOUPLE — L'AURA (version 3). Trois choses, toutes additives, sans horloge :
 *  coqueAura()   la coque d'énergie qui colle au corps : des flammes montent des épaules, et le membre qui frappe s'embrase avant le contact
 *  Souffle       le souffle du coup : un front d'énergie qui s'ouvre dans le sens de la frappe (face caméra), ou une couronne au sol (`sol`)
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../fleurs/poses";
import type { Cam3 } from "../prenom/neon";

/** `k` : le corps ; `m`, `km`, `r` : le membre qui frappe, sa force et le rayon qui s'embrase ; `c` : la couleur. */
export type EtatAura = { k: number; c: V3; m: V3; km: number; r: number; t: number };
const BRUIT = `float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float bruit(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
const VA = `uniform float uK, uT, uKm, uR, uE; uniform vec3 uM; varying vec3 vN, vV; varying float vF, vB; ${BRUIT}
void main() { float m = uKm * exp(-dot(position - uM, position - uM) / (uR * uR)); float b = bruit(vec3(position.xz * 7.0, position.y * 4.0 - uT * 5.5)); float haut = max(0.0, normal.y * 0.5 + 0.5);
  float a = uK * (0.022 + 0.05 * b * b) + m * (0.035 + 0.085 * b); vec3 p = position + normal * a * uE + vec3(0.0, 1.0, 0.0) * (uK * 0.10 * haut * b * b + m * 0.11 * b * b) * uE;
  vec4 w = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-w.xyz); vF = uK * 0.7 + m * 0.95; vB = b; gl_Position = projectionMatrix * w; }`;
const FA = `uniform vec3 uC; uniform float uI; varying vec3 vN, vV; varying float vF, vB;
void main() { float f = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 1.35); float a = f * vF * (0.45 + 0.75 * vB) * uI; vec3 c = mix(uC, vec3(1.0, 0.98, 0.92), clamp((vF - 1.1) * 0.5 * f, 0.0, 0.4)); gl_FragColor = vec4(c * a, a); }`;
/** Deux coques : une serrée et vive, une large et douce. */
export const matiereAura = (e: number, i: number): THREE.ShaderMaterial => new THREE.ShaderMaterial({ vertexShader: VA, fragmentShader: FA, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uT: { value: 0 }, uKm: { value: 0 }, uR: { value: 0.3 }, uE: { value: e }, uI: { value: i }, uM: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3(1, 1, 1) } } });
export const regleAura = (m: THREE.ShaderMaterial, a: EtatAura): void => { const u = m.uniforms; u.uK.value = a.k; u.uT.value = a.t; u.uKm.value = a.km; u.uR.value = a.r; u.uM.value.set(...a.m); u.uC.value.set(...a.c); };

/** `u` 0..1 : la vie du souffle ; `f` : la force ; `d` : le sens du coup (monde). */
export type EtatSouffle = { p: V3; d: V3; u: number; f: number; c: V3; g: number; sol?: boolean; taille: number };
const FS = `uniform float uU, uF, uG, uSol; uniform vec2 uD; uniform vec3 uC; varying vec2 vU; ${BRUIT}
void main() { vec2 p = vU * 2.0 - 1.0; float r = length(p); if (r > 1.0) discard; vec2 n = r > 1e-4 ? p / r : vec2(1.0, 0.0); float o = 1.0 - pow(1.0 - uU, 3.2), av = dot(n, uD), sens = uSol > 0.5 ? 1.0 : 0.38 + 0.95 * smoothstep(-0.35, 1.0, av);
  float b = bruit(vec3(n * 2.6 + uG, r * 2.2 - uU * 4.0)), b2 = bruit(vec3(n * 7.5 + uG * 1.7, r * 1.6 - uU * 6.0)); float R = mix(0.10, 0.80, o) * (uSol > 0.5 ? 1.0 : 0.66 + 0.40 * smoothstep(-0.6, 1.0, av)) + 0.10 * (b - 0.5);
  float e = mix(0.13, 0.035, uU), front = smoothstep(e, 0.0, abs(r - R)) , dedans = smoothstep(R, R * 0.25, r);
  float langue = smoothstep(0.52, 0.92, b2) * smoothstep(R + 0.16, R - 0.05, r) * smoothstep(0.04, 0.30, r); float coeur = exp(-r * r * mix(70.0, 26.0, uU)) * pow(1.0 - uU, 3.0);
  float a = (front * (0.75 + 0.6 * b) + (uSol > 0.5 ? 0.10 : 0.55) * langue * (1.0 - uU) + 0.12 * dedans * (1.0 - uU)) * sens * pow(1.0 - uU, 1.25) + (uSol > 0.5 ? 0.0 : 0.9) * coeur; a *= smoothstep(1.0, 0.82, r) * uF;
  vec3 c = mix(uC, vec3(1.0, 0.97, 0.9), clamp(front * (1.0 - uU) * 0.55 + coeur, 0.0, 0.85)); gl_FragColor = vec4(c * a, a); }`;
export const Souffle: React.FC<{ e: EtatSouffle; cam: Cam3 }> = ({ e, cam }) => {
  const [g, m] = useMemo(() => [new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: FS, uniforms: { uU: { value: 0 }, uF: { value: 1 }, uG: { value: 0 }, uSol: { value: 0 }, uD: { value: new THREE.Vector2(1, 0) }, uC: { value: new THREE.Vector3() } } })], []);
  const { pos, q, d } = useMemo(() => {
    const p = new THREE.Vector3(...e.p); if (e.sol) return { pos: p.setY(0.045), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), d: [1, 0] as [number, number] };
    const M = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.look), new THREE.Vector3(0, 1, 0)), Q = new THREE.Quaternion().setFromRotationMatrix(M), v = new THREE.Vector3(...e.d).applyQuaternion(Q.clone().invert()), l = Math.hypot(v.x, v.y) || 1; return { pos: p.addScaledVector(new THREE.Vector3(...cam.pos).sub(p).normalize(), -0.16) /* derrière le corps touché : son visage reste lisible */, q: Q, d: [v.x / l, v.y / l] as [number, number] };
  }, [e, cam]);
  useLayoutEffect(() => { const u = m.uniforms; u.uU.value = e.u; u.uF.value = e.f; u.uG.value = e.g; u.uSol.value = e.sol ? 1 : 0; u.uD.value.set(...d); u.uC.value.set(...e.c); });
  return <mesh geometry={g} material={m} position={pos} quaternion={q} scale={e.taille} renderOrder={6} frustumCulled={false} />;
};
