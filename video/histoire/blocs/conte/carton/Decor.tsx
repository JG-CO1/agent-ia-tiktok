/** « Règle n°27 » (carton) — composant 3D : le monde de l'atelier, plus les deux cents bulles dorées (une géométrie instanciée par motif, tournée vers nous). */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import type { EtatConte } from "../lib";
import { VIF } from "./def";
import { bullesA, type Bulle } from "./effets";
import { NB_BULLES, texBulle } from "./toile";

const VS = /* glsl */ `
attribute vec4 aP; varying vec2 vU;
void main() { vU = uv; vec4 p = modelViewMatrix * vec4(aP.xyz, 1.0); p.xy += position.xy * aP.w; gl_Position = projectionMatrix * p; }`;
const FS = /* glsl */ `
uniform sampler2D uT; varying vec2 vU;
void main() { vec4 c = texture2D(uT, vU); if (c.a < 0.01) discard; gl_FragColor = vec4(c.rgb * 1.12, c.a); }`;
const MAX = 64;
const Motif: React.FC<{ k: number; l: Bulle[] }> = ({ k, l }) => {
  const o = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.setIndex(b.getIndex()); g.setAttribute("position", b.getAttribute("position")); g.setAttribute("uv", b.getAttribute("uv"));
    const p = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); g.setAttribute("aP", p);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, fog: false, uniforms: { uT: { value: texBulle(k) } } }));
    m.frustumCulled = false; m.renderOrder = 26 + k; m.userData.horsProfondeur = true;
    return { m, g, p };
  }, [k]);
  useLayoutEffect(() => { const n = Math.min(MAX, l.length); for (let i = 0; i < n; i++) o.p.setXYZW(i, l[i].p[0], l[i].p[1], l[i].p[2], l[i].t); o.g.instanceCount = n; o.p.needsUpdate = true; }, [o, l]);
  return <primitive object={o.m} />;
};
const BASE = creerMonde(VIF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (x) => {
  const d = x.data as Donnees, T = x.frame / 30, c = x.e.cam.pos;
  // de la plus lointaine à la plus proche : elles se recouvrent sans se couper
  const B = useMemo(() => { const l = bullesA(d, T).sort((a, b) => Math.hypot(b.p[0] - c[0], b.p[1] - c[1], b.p[2] - c[2]) - Math.hypot(a.p[0] - c[0], a.p[1] - c[1], a.p[2] - c[2])); return Array.from({ length: NB_BULLES }, (_, k) => l.filter((b) => b.k === k)); }, [d, T, c]);
  return <><BASE.Monde {...x} />{B.map((l, k) => (l.length ? <Motif key={k} k={k} l={l} /> : null))}</>;
};
export const CARTON = { ...BASE, Monde };
