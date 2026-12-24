/**
 * « J'ai vendu mon dimanche » (horlogerie-heures) — composant 3D : le monde de l'atelier (def.ts), les LUEURS (halos additifs doux, une seule géométrie instanciée)
 * et le FRÈRE DE LUMIÈRE : le même personnage articulé, en matière dorée et transparente (liseré clair, corps qui laisse voir la chambre).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import { liste } from "../atelier/dessin";
import { personnage } from "../atelier/persos";
import type { Donnees } from "../atelier/temps";
import type { EtatConte } from "../lib";
import type { V3 } from "../fleurs/poses";
import { fantomes, type Fantome } from "./acteurs";
import { DEF } from "./def";
import { lueurs, type Lueur } from "./effets";

// ------------------------------------------------------------------ Halos
const VL = /* glsl */ `
attribute vec4 aP; attribute vec4 aC; varying vec2 vU; varying vec4 vC;
void main() { vU = uv * 2.0 - 1.0; vC = aC; vec4 p = modelViewMatrix * vec4(aP.xyz, 1.0); p.xy += position.xy * aP.w; gl_Position = projectionMatrix * p; }`;
const FL = /* glsl */ `
varying vec2 vU; varying vec4 vC;
void main() {
  float r = length(vU); if (r > 1.0) discard; float bord = 1.0 - smoothstep(0.55, 1.0, r);
  float g = exp(-r * r * 9.0) * 0.6 + exp(-r * 4.2) * 0.32;
  float x = exp(-abs(vU.y) * 42.0) * exp(-abs(vU.x) * 4.6) + exp(-abs(vU.x) * 42.0) * exp(-abs(vU.y) * 4.6);
  gl_FragColor = vec4(vC.rgb * (g + 0.4 * vC.a * x) * bord, 1.0);
}`;
const MAX = 512, TMP = new THREE.Color();
const Lueurs: React.FC<{ l: Lueur[] }> = ({ l }) => {
  const o = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.setIndex(b.getIndex()); g.setAttribute("position", b.getAttribute("position")); g.setAttribute("uv", b.getAttribute("uv"));
    const p = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), c = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); g.setAttribute("aP", p); g.setAttribute("aC", c);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VL, fragmentShader: FL, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.frustumCulled = false; m.renderOrder = 25; m.userData.horsProfondeur = true; return { m, g, p, c };
  }, []);
  useLayoutEffect(() => {
    const n = Math.min(MAX, l.length);
    for (let i = 0; i < n; i++) { const q = l[i]; o.p.setXYZW(i, q.p[0], q.p[1], q.p[2], q.t); TMP.set(q.c); o.c.setXYZW(i, TMP.r * q.k, TMP.g * q.k, TMP.b * q.k, q.b ?? 0); }
    o.g.instanceCount = n; o.p.needsUpdate = true; o.c.needsUpdate = true;
  }, [o, l]);
  return <primitive object={o.m} />;
};

// ------------------------------------------------------------------ Le frère de lumière
const VF = /* glsl */ `
varying vec3 vN; varying vec3 vW; varying vec3 vC; varying vec2 vU;
void main() {
  vU = uv;
  #ifdef USE_INSTANCING
  mat3 q = mat3(instanceMatrix); vec3 n = normal / vec3(dot(q[0], q[0]), dot(q[1], q[1]), dot(q[2], q[2]));
  vN = normalize(mat3(modelMatrix) * (q * n)); vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  #else
  vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0);
  #endif
  #ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
  #else
  vC = vec3(1.0);
  #endif
  vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FF = /* glsl */ `
uniform float uK; uniform float uT; uniform float uVisage; uniform sampler2D uMap;
varying vec3 vN; varying vec3 vW; varying vec3 vC; varying vec2 vU;
void main() {
  vec3 c = vC; if (uVisage > 0.5) c = texture2D(uMap, vU).rgb;
  float l = pow(clamp(dot(c, vec3(0.30, 0.59, 0.11)), 0.0, 1.0), 0.55);
  vec3 v = normalize(cameraPosition - vW); float f = 1.0 - abs(dot(normalize(vN), v)); float bord = pow(f, 2.2);
  // or clair, ambre dans les creux : on reconnaît ses boucles, sa veste, son sourire
  vec3 o = mix(vec3(0.62, 0.22, 0.020), vec3(1.16, 0.74, 0.20), smoothstep(0.10, 0.85, l));
  o *= 0.60 + 0.52 * max(0.0, dot(normalize(vN), normalize(vec3(0.35, 0.62, 0.70)))) + 0.07 * sin(vW.y * 9.0 - uT * 4.0 + vW.x * 3.0);
  o += vec3(0.95, 0.66, 0.26) * bord * 0.75;
  float a = uK * (uVisage > 0.5 ? 0.96 : mix(0.84, 0.98, bord));
  gl_FragColor = vec4(o, a);
}`;
const BOITE = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 22), SPH = new THREE.IcosahedronGeometry(0.5, 3), PLAN = new THREE.PlaneGeometry(1, 1);
const CAP = 160;
const faire = () => {
  const uK = { value: 0 }, uT = { value: 0 }, uMap = { value: null as THREE.Texture | null };
  const mat = (visage: boolean, fond: boolean) => new THREE.ShaderMaterial({ vertexShader: VF, fragmentShader: FF, uniforms: { uK, uT, uMap, uVisage: { value: visage ? 1 : 0 } }, transparent: true, depthWrite: fond, colorWrite: !fond, fog: false });
  const groupe = new THREE.Group(), corps = mat(false, false), fond = mat(false, true);
  const lots = [BOITE, CYL, SPH].map((g) => { const m = new THREE.InstancedMesh(g, corps, CAP), z = new THREE.InstancedMesh(g, fond, CAP); m.setColorAt(0, TMP.set("#FFFFFF")); z.instanceMatrix = m.instanceMatrix; z.instanceColor = m.instanceColor; z.renderOrder = 8; m.renderOrder = 9; for (const q of [m, z]) { q.frustumCulled = false; q.castShadow = false; q.receiveShadow = false; q.userData.horsProfondeur = true; groupe.add(q); } return { m, z }; });
  const visage = new THREE.Mesh(PLAN, mat(true, false)); visage.matrixAutoUpdate = false; visage.renderOrder = 10; visage.frustumCulled = false; visage.userData.horsProfondeur = true; groupe.add(visage);
  return { uK, uT, uMap, groupe, lots, visage };
};
const Lumiere: React.FC<{ q: Fantome; T: number }> = ({ q, T }) => {
  const o = useMemo(faire, []);
  useLayoutEffect(() => {
    const L = liste(); personnage(L, q.a, T); o.uK.value = q.k; o.uT.value = T; for (const x of o.lots) x.z.userData.horsProfondeur = q.k < 0.5; // présent dans la passe d'occlusion : ses creux à lui, pas ceux du radiateur derrière
    [L.b, L.c, L.s].forEach((l, i) => { const { m, z } = o.lots[i], n = Math.min(CAP, l.length); for (let k = 0; k < n; k++) { m.setMatrixAt(k, l[k].m); m.setColorAt(k, TMP.set(l[k].c)); } m.count = z.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    const f = L.p[0]; o.visage.visible = !!f; if (f) { o.uMap.value = f.tex; o.visage.matrix.copy(f.m); o.visage.matrixWorldNeedsUpdate = true; }
  }, [o, q, T]);
  return <primitive object={o.groupe} />;
};

const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => {
  const d = p.data as Donnees, T = p.frame / 30, cam = p.e.cam.pos as V3, fov = p.e.cam.fov, l = useMemo(() => lueurs(d, T, cam, fov), [d, T, cam, fov]), fr = useMemo(() => fantomes(d, T), [d, T]);
  return (
    <>
      <M.Monde {...p} />
      {fr.map((q) => (q.k > 0.02 ? <Lumiere key={q.a.id} q={q} T={T} /> : null))}
      <Lueurs l={l} />
    </>
  );
};
export const HORLOGERIE = { ...M, Monde };
