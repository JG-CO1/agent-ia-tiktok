/** L'eau dessinée : les nappes d'eaux.ts, recalculées à chaque image, avec un vrai matériau (reflets du ciel, veines de lumière, écume en dentelle, transparence au bord, brume au loin). */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { Eclairage } from "../atelier/Scene";
import type { Grille } from "./eaux";

const VS = /* glsl */ `
attribute vec3 aL; attribute vec3 aSE; varying vec3 vL; varying vec3 vSE; varying vec3 vN; varying vec3 vP;
void main() { vL = aL; vSE = aSE; vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
const FS = /* glsl */ `
varying vec3 vL; varying vec3 vSE; varying vec3 vN; varying vec3 vP;
uniform float uT; uniform vec3 uSolD; uniform vec3 uSolC; uniform vec3 uZen; uniform vec3 uMil; uniform vec3 uHor; uniform vec3 uAmb; uniform float uEch; uniform vec3 uNuit; uniform vec3 uTurq; uniform vec3 uAqua; uniform vec3 uEcume; uniform vec3 uBrume; uniform vec2 uBr;
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float f2(vec2 p) { return 0.55 * n2(p) + 0.29 * n2(p * 2.1 + 7.3) + 0.16 * n2(p * 4.3 + 1.7); }
float crete(vec2 p) { return 1.0 - abs(2.0 * n2(p) - 1.0); }
float veines(vec2 p) { vec2 w = 0.45 * vec2(n2(p * 0.9 + uT * 0.35), n2(p * 0.9 - uT * 0.3 + 5.0)); return pow(crete(p + w + vec2(0.0, uT * 0.22)) * crete(p * 1.13 - w + vec2(uT * 0.17, 3.0)), 5.0); }
vec3 dehors(vec3 d) { vec3 c = mix(uHor, uMil, smoothstep(0.0, 0.24, d.y)); c = mix(c, uZen, smoothstep(0.18, 0.72, d.y)); return c + uSolC * 0.45 * pow(max(dot(d, uSolD), 0.0), 24.0); }
void main() {
  float dist = length(vP - cameraPosition);
  vec3 N = normalize(vN), V = (vP - cameraPosition) / dist; if (N.y < 0.0) N = -N;
  vec2 q = vL.xy * uEch; float s = vSE.x, loin = smoothstep(16.0, 70.0, dist);
  float e = 0.08; vec2 g = vec2(f2(q * 2.4 + vec2(e, -uT * 0.6)), f2(q * 2.4 + vec2(0.0, e - uT * 0.6))) - f2(q * 2.4 + vec2(0.0, -uT * 0.6)); N = normalize(N + mix(1.25, 0.35, loin) * vec3(g.x, 0.0, g.y));
  float cx = max(dot(N, -V), 0.0), fr = 0.03 + 0.97 * pow(1.0 - cx, 4.2);
  vec3 eau = mix(uNuit, uTurq, smoothstep(0.08, 0.55, s + 0.12 * (f2(q * 0.7 + uT * 0.1) - 0.5))); eau = mix(eau, uAqua, 0.8 * smoothstep(0.55, 0.95, s));
  float eclaire = 0.5 + 0.5 * dot(N, uSolD);
  vec3 c = eau * (uAmb + uSolC * 0.5 * eclaire); c *= 0.86 + 0.28 * f2(q * 1.3 + vec2(uT * 0.2, -uT * 0.15));
  c += uAqua * 0.34 * veines(q * 1.35) * (1.0 - loin) * smoothstep(0.2, 0.7, s);
  vec3 R = reflect(V, N); R.y = abs(R.y); c = mix(c, dehors(R), min(0.7, fr * 0.85 + 0.06)); c += uSolC * 0.5 * pow(max(dot(R, uSolD), 0.0), 110.0) * (1.0 - 0.6 * loin);
  float a = mix(vSE.z, min(1.0, vSE.z + 0.35), clamp(fr * 1.2, 0.0, 1.0));
  float br = f2(q * 4.0 + vec2(0.0, -uT * 0.3)) * 0.65 + 0.35 * crete(q * 7.0 + uT * 0.2), ec = smoothstep(0.5, 0.84, vSE.y * 0.95 + (br - 0.5) * 1.15 * step(0.02, vSE.y));
  vec3 mousse = uEcume * (uAmb * 0.84 + uSolC * 0.4 * (0.35 + 0.65 * eclaire)) * (0.82 + 0.28 * br); mousse = min(mousse, vec3(0.94, 0.95, 0.95));
  c = mix(c, mousse, ec); a = max(a, ec * 0.96 * smoothstep(0.05, 0.3, vSE.z));
  c = mix(c, uBrume, smoothstep(uBr.x, uBr.y, dist) * 0.92); a = mix(a, 1.0, loin);
  gl_FragColor = vec4(min(c, vec3(1.2)), a);
}`;
const lin = (c: string) => new THREE.Color(c);
const materiau = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: true, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uEch: { value: 1 }, uSolD: { value: new THREE.Vector3(0, 1, 0) }, uSolC: { value: lin("#FFFFFF") }, uZen: { value: lin("#6FA8E0") }, uMil: { value: lin("#F2C6C8") }, uHor: { value: lin("#FFE3C4") }, uAmb: { value: lin("#FFFFFF") }, uNuit: { value: lin("#0E4E8C") }, uTurq: { value: lin("#1497B0") }, uAqua: { value: lin("#86E2D6") }, uEcume: { value: lin("#FBFAF8") }, uBrume: { value: lin("#F2D8D0") }, uBr: { value: new THREE.Vector2(60, 170) } } });
function indices(nu: number, nv: number): Uint32Array { const I: number[] = [], w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } return Uint32Array.from(I); }
export type Brume = [string, number, number];
export const Nappe: React.FC<{ G: Grille; T: number; lu: Eclairage; ordre?: number; ech?: number; brume?: Brume }> = ({ G, T, lu, ordre = 20, ech = 1, brume }) => {
  const o = useMemo(() => { const n = (G.nu + 1) * (G.nv + 1), g = new THREE.BufferGeometry(); for (const k of ["position", "aL", "aSE"]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex(new THREE.BufferAttribute(indices(G.nu, G.nv), 1)); const m = materiau(), x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = ordre; x.userData.horsProfondeur = true; return { g, m, x }; }, [G.nu, G.nv, ordre]);
  useLayoutEffect(() => {
    const P = o.g.attributes.position.array as Float32Array, L = o.g.attributes.aL.array as Float32Array, S = o.g.attributes.aSE.array as Float32Array; let n = 0;
    for (let j = 0; j <= G.nv; j++) for (let i = 0; i <= G.nu; i++, n += 3) { const q = G.f(i / G.nu, j / G.nv); P.set(q.p, n); L.set(q.l, n); S[n] = q.s; S[n + 1] = q.e; S[n + 2] = q.o; }
    for (const k of ["position", "aL", "aSE"]) o.g.attributes[k].needsUpdate = true; o.g.computeVertexNormals();
    const u = o.m.uniforms, s = lu.soleil; u.uT.value = T; u.uEch.value = ech; u.uSolD.value.set(...s.dir).normalize(); u.uSolC.value.set(s.c).multiplyScalar(Math.min(1.0, 0.34 * s.i)); u.uZen.value.set(lu.ciel.zen); u.uMil.value.set(lu.ciel.mil); u.uHor.value.set(lu.ciel.hor);
    u.uAmb.value.set(lu.hemi[0]).lerp(lin("#FFFFFF"), 0.35).multiplyScalar(Math.min(1, 0.28 + 0.34 * lu.hemi[2])); if (brume) { u.uBrume.value.set(brume[0]); u.uBr.value.set(brume[1], brume[2]); }
  }, [o, G, T, lu, ech, brume]);
  return <primitive object={o.x} />;
};
