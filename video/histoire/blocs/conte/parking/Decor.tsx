/**
 * « Le parking des derniers voyages » (parking-voiture) — composant 3D : le monde de l'atelier (def.ts) et L'EAU DE LUMIÈRE des vitres : un seul maillage instancié,
 * un seul petit shader qui dessine dix saisons qui défilent (tournesols, neige, pluie, couchant, tunnel, mer, nuit, automne, printemps, Noël). Aucune image, aucune horloge.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import type { EtatConte } from "../lib";
import { DEF } from "./def";
import { mobile } from "./effets";
import { fixe } from "./lieux";
import type { Lv, Vitre } from "./voiture";

const VS = /* glsl */ `
attribute vec4 aA; attribute vec4 aB; attribute vec2 aC; varying vec2 vP; varying vec4 vS; varying vec2 vQ; varying vec2 vU;
void main() { vU = uv; vP = vec2(aA.y + position.x * aB.x, aA.z + position.y * aB.y); vS = vec4(aA.x, aA.w, aB.z, aB.w); vQ = aC; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`;
const FS = /* glsl */ `
uniform float T; varying vec2 vP; varying vec4 vS; varying vec2 vQ; varying vec2 vU;
float h(float n) { return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5453); }
float bosse(float x, float a, float g) { return a * (0.55 * sin(x * 0.9 + g) + 0.3 * sin(x * 2.3 + g * 2.0) + 0.15 * sin(x * 5.1 + g)); }
/** tournesol de rayon R centré en q */
vec4 fleur(vec2 q, float R, float g) { float r = length(q) / R, a = atan(q.y, q.x) + g; float b = 0.78 + 0.22 * cos(a * 13.0); if (r < 0.44) return vec4(mix(vec3(0.30, 0.12, 0.03), vec3(0.14, 0.05, 0.015), smoothstep(0.1, 0.4, r)), 1.0); if (r < b) return vec4(mix(vec3(1.0, 0.50, 0.02), vec3(1.0, 0.74, 0.06), smoothstep(0.42, 0.9, r)), 1.0); return vec4(0.0); }
/** arbre : tronc et boule */
float arbre(vec2 q, float H, float R) { float t = step(abs(q.x), 0.035) * step(q.y, H); return max(t, step(length((q - vec2(0.0, H)) * vec2(1.0, 0.86)), R)); }
void main() {
  float s = vS.x, t = T + vS.y, sens = vS.z, ech = vS.w; vec2 p = vP / ech; float x = p.x, y = p.y / 1.4, d;
  float X = sens > 1.5 ? abs(x) - t * 1.9 : x - sens * t * 1.9; // le paysage recule
  float X1 = sens > 1.5 ? abs(x) - t * 1.0 : x - sens * t * 1.0, X2 = sens > 1.5 ? abs(x) - t * 0.35 : x - sens * t * 0.35;
  vec3 c;
  if (s < 0.5) { // ÉTÉ
    c = mix(vec3(1.0, 0.62, 0.20), vec3(0.16, 0.52, 0.92), smoothstep(0.34, 1.05, y)); d = length(vec2(x - 0.35, (y - 0.74) * 1.4)); c += vec3(1.0, 0.62, 0.18) * (0.75 * exp(-d * 3.2)); c = mix(c, vec3(1.7, 1.42, 0.72), smoothstep(0.215, 0.19, d));
    if (y < 0.42 + bosse(X2, 0.07, 1.0)) c = vec3(0.50, 0.56, 0.10);
    if (y < 0.30 + bosse(X1 * 0.7, 0.03, 4.0)) c = vec3(0.86, 0.60, 0.06) * (0.8 + 0.35 * h2(floor(vec2(X1 * 14.0, y * 26.0))));
    for (int k = 0; k < 2; k++) { float K = float(k), w = mix(0.46, 0.66, K), XX = (k == 0 ? X1 * 1.35 : X), i = floor(XX / w), fx = (fract(XX / w) - 0.5) * w, cy = mix(0.42, 0.40, K) + mix(0.07, 0.12, K) * (h(i + K * 40.0) - 0.4); float yy = y * 1.4 - cy * 1.4 + mix(0.12, 0.0, K); if (y * 1.4 < cy * 1.4 - 0.10 * (1.0 + K) + 0.05 * sin(XX * 17.0)) c = mix(vec3(0.13, 0.34, 0.05), vec3(0.24, 0.50, 0.08), h2(floor(vec2(XX * 9.0, y * 11.0)))); if (abs(fx) < 0.022 && yy < 0.0) c = vec3(0.20, 0.42, 0.06); vec4 f = fleur(vec2(fx, yy), mix(0.17, 0.285, K), i); c = mix(c, f.rgb * (k == 0 ? 0.92 : 1.12), f.a); }
  } else if (s < 1.5 || s > 8.5 && s < 9.5) { // NEIGE, NOËL
    float n = step(5.0, s); c = mix(mix(vec3(0.66, 0.78, 0.95), vec3(0.34, 0.52, 0.86), y), mix(vec3(0.16, 0.20, 0.52), vec3(0.03, 0.05, 0.22), y), n);
    if (y < 0.44 + bosse(X2, 0.10, 2.0)) c = mix(vec3(0.80, 0.88, 1.0), vec3(0.24, 0.32, 0.62), n);
    float w = 0.62, i = floor(X1 / w), fx = (fract(X1 / w) - 0.5) * w, H = 0.52 + 0.22 * h(i), q = y * 1.4 - 0.16; if (q > 0.0 && q < H && abs(fx) < 0.24 * (1.0 - q / H) * (0.7 + 0.3 * fract(q * 7.0))) { c = mix(vec3(0.06, 0.26, 0.20), vec3(0.92, 0.96, 1.0), smoothstep(0.35, 0.0, fract(q * 7.0)) * 0.9); if (n > 0.5) { vec2 g = vec2(fx * 14.0, q * 12.0); float o = h2(floor(g) + i); if (o > 0.72 && length(fract(g) - 0.5) < 0.34) c = o > 0.9 ? vec3(1.6, 0.3, 0.2) : o > 0.8 ? vec3(1.6, 1.1, 0.2) : vec3(0.3, 1.2, 0.5); } }
    if (y < 0.16 + bosse(X, 0.02, 5.0)) c = mix(vec3(0.95, 0.98, 1.05), vec3(0.52, 0.60, 0.92), n);
    for (int k = 0; k < 2; k++) { float K = float(k); vec2 g = vec2(X * (2.6 - K) + 0.2 * sin(t + p.y * 3.0), p.y * (3.4 - K) + t * (1.4 + K * 0.6)); vec2 j = floor(g); vec2 o = fract(g) - vec2(0.3 + 0.4 * h2(j), 0.3 + 0.4 * h2(j + 7.0)); if (length(o) < 0.13 + 0.04 * K) c = vec3(1.15); }
  } else if (s < 2.5) { // PLUIE
    c = mix(vec3(0.42, 0.52, 0.62), vec3(0.16, 0.24, 0.36), y); float w = 1.1, i = floor(X1 / w), fx = (fract(X1 / w) - 0.5) * w, H = 0.4 + 0.45 * h(i); if (abs(fx) < 0.43 && y < H) { c = vec3(0.10, 0.15, 0.25); vec2 g = vec2(fx * 7.0, y * 9.0); if (h2(floor(g) + i * 3.0) > 0.62 && abs(fract(g.x) - 0.5) < 0.3 && abs(fract(g.y) - 0.5) < 0.32) c = vec3(1.15, 0.80, 0.34); }
    if (y < 0.13) c = vec3(0.12, 0.17, 0.26) + 0.25 * vec3(1.0, 0.7, 0.3) * step(0.86, h(floor(X * 6.0))); float g = X * 9.0 + y * 1.6, k = floor(g); if (abs(fract(g) - 0.5) < 0.12 && fract(y * 1.3 + t * 2.4 + h(k) * 5.0) < 0.36) c += vec3(0.42, 0.52, 0.62);
  } else if (s < 3.5) { // COUCHANT
    c = mix(vec3(1.25, 0.46, 0.10), vec3(0.72, 0.16, 0.36), smoothstep(0.2, 0.72, y)); c = mix(c, vec3(0.20, 0.10, 0.40), smoothstep(0.7, 1.1, y)); d = length(vec2(x + 0.2, (y - 0.42) * 1.4)); c += vec3(1.0, 0.5, 0.12) * 0.5 * exp(-d * 3.0); c = mix(c, vec3(1.7, 1.1, 0.42), smoothstep(0.29, 0.265, d));
    if (abs(y - 0.72 - 0.03 * sin(X2 * 3.0)) < 0.018 || abs(y - 0.86 - 0.02 * sin(X2 * 4.0)) < 0.012) c = vec3(1.25, 0.42, 0.24); if (y < 0.27 + bosse(X2, 0.08, 0.0)) c = vec3(0.30, 0.07, 0.17); float w = 1.5, i = floor(X1 / w), fx = (fract(X1 / w) - 0.5) * w; if (arbre(vec2(fx, y * 1.4 - 0.12), 0.42 + 0.2 * h(i), 0.2) > 0.5) c = vec3(0.12, 0.03, 0.10); if (y < 0.15) c = vec3(0.12, 0.03, 0.10);
  } else if (s < 4.5) { // TUNNEL
    c = mix(vec3(0.34, 0.16, 0.05), vec3(0.14, 0.07, 0.04), y); if (y < 0.2) c = vec3(0.10, 0.08, 0.08); if (abs(y - 0.3) < 0.03) c = vec3(0.80, 0.70, 0.50); float w = 1.5, fx = (fract(X / w) - 0.5) * w; vec2 q = vec2(fx, (y - 0.76) * 1.4); c += vec3(1.3, 0.62, 0.14) * 0.75 * exp(-length(q * vec2(0.8, 1.2)) * 3.2); if (abs(q.x) < 0.27 && abs(q.y) < 0.065) c = vec3(1.7, 1.15, 0.42);
  } else if (s < 5.5) { // MER
    c = mix(vec3(0.80, 0.94, 0.98), vec3(0.14, 0.52, 0.92), smoothstep(0.5, 1.1, y)); d = length(vec2(x - 0.4, (y - 0.9) * 1.4)); c = mix(c, vec3(1.6, 1.4, 0.9), smoothstep(0.15, 0.13, d)); if (y < 0.54) { c = mix(vec3(0.10, 0.62, 0.70), vec3(0.02, 0.32, 0.68), smoothstep(0.15, 0.54, y)); vec2 g = vec2(X1 * 5.0, y * 34.0); if (h2(floor(g)) > 0.86) c += vec3(0.55); }
    float w = 1.9, i = floor(X2 / w), fx = (fract(X2 / w) - 0.5) * w; vec2 q = vec2(fx, y * 1.4 - 0.72); if (q.y > 0.0 && q.y < 0.46 && q.x > -0.02 && q.x < 0.26 * (1.0 - q.y / 0.46)) c = h(i) > 0.5 ? vec3(1.2) : vec3(1.2, 0.32, 0.20); if (abs(q.y + 0.03) < 0.035 && abs(q.x) < 0.24) c = vec3(0.55, 0.20, 0.10); if (y < 0.17 + 0.02 * sin(X * 3.0)) c = vec3(1.05, 0.80, 0.42); else if (y < 0.20 + 0.02 * sin(X * 3.0)) c = vec3(1.2);
  } else if (s < 6.5) { // NUIT
    c = mix(vec3(0.16, 0.20, 0.56), vec3(0.02, 0.03, 0.18), smoothstep(0.2, 1.0, y)); vec2 g = vec2(x * 7.0 + 20.0, y * 9.0); float o = h2(floor(g)); if (o > 0.80 && length(fract(g) - 0.5) < 0.05 + 0.12 * fract(o * 9.0)) c = vec3(1.2, 1.15, 0.9); d = length(vec2(x - 0.42, (y - 0.78) * 1.4)); c += vec3(0.4, 0.45, 0.7) * exp(-d * 5.0); if (d < 0.2) c = mix(vec3(1.35, 1.25, 0.95), vec3(1.1, 1.0, 0.75), step(length(vec2(x - 0.36, (y - 0.80) * 1.4)), 0.05));
    if (y < 0.33 + bosse(X2, 0.10, 3.0)) c = vec3(0.05, 0.07, 0.24); float w = 0.9, i = floor(X1 / w), fx = (fract(X1 / w) - 0.5) * w, q = y * 1.4 - 0.12; if (h(i) > 0.35 && abs(fx) < 0.26 && q < 0.26 + max(0.0, 0.22 - abs(fx) * 0.8)) { c = vec3(0.03, 0.03, 0.12); if (abs(abs(fx) - 0.12) < 0.05 && abs(q - 0.15) < 0.055) c = vec3(1.5, 1.0, 0.35); } if (y < 0.1) c = vec3(0.03, 0.03, 0.12);
  } else if (s < 7.5) { // AUTOMNE
    c = mix(vec3(0.98, 0.82, 0.52), vec3(0.52, 0.68, 0.82), y); if (y < 0.4 + bosse(X2, 0.08, 1.0)) c = vec3(0.70, 0.36, 0.12); float w = 0.62, i = floor(X1 / w), fx = (fract(X1 / w) - 0.5) * w; if (arbre(vec2(fx, y * 1.4 - 0.12), 0.60 + 0.2 * h(i), 0.29) > 0.5) c = abs(fx) < 0.035 && y * 1.4 < 0.55 ? vec3(0.24, 0.12, 0.07) : h(i + 9.0) > 0.6 ? vec3(0.95, 0.20, 0.05) : h(i + 9.0) > 0.3 ? vec3(1.0, 0.48, 0.05) : vec3(0.95, 0.70, 0.10); if (y < 0.14) c = vec3(0.55, 0.22, 0.06); vec2 g = vec2(X * 2.2, p.y * 2.4 + t * 0.9); vec2 j = floor(g); if (length((fract(g) - 0.5 - 0.2 * (h2(j) - 0.5)) * vec2(1.0, 1.9)) < 0.15 && h2(j + 3.0) > 0.4) c = vec3(1.1, 0.40, 0.05);
  } else if (s < 8.5) { // PRINTEMPS
    c = mix(vec3(0.92, 0.97, 1.0), vec3(0.34, 0.68, 0.96), y); if (y < 0.4 + bosse(X2, 0.09, 6.0)) c = vec3(0.34, 0.68, 0.18); float w = 0.86, i = floor(X1 / w), fx = (fract(X1 / w) - 0.5) * w; if (arbre(vec2(fx, y * 1.4 - 0.12), 0.58 + 0.16 * h(i), 0.31) > 0.5) c = abs(fx) < 0.035 && y * 1.4 < 0.50 ? vec3(0.30, 0.16, 0.10) : mix(vec3(1.05, 0.52, 0.72), vec3(1.15, 0.82, 0.92), step(0.5, h2(floor(vec2(fx * 13.0, y * 15.0))))); if (y < 0.14) c = vec3(0.24, 0.58, 0.12);
  } else { // STATION-SERVICE, le soir : un auvent blanc, des pompes, des lampes
    c = mix(vec3(1.0, 0.56, 0.36), vec3(0.24, 0.30, 0.66), smoothstep(0.3, 1.0, y)); float w = 2.6, fx = (fract(X2 / w) - 0.5) * w; if (abs(y - 0.86) < 0.085) { c = vec3(1.15, 1.12, 1.0); if (abs(y - 0.80) < 0.02) c = vec3(1.0, 0.24, 0.16); } if (abs(abs(fx) - 0.9) < 0.05 && y < 0.8 && y > 0.12) c = vec3(0.92, 0.92, 0.88); if (abs(abs(fx) - 0.42) < 0.13 && y < 0.46 && y > 0.12) c = y > 0.30 && y < 0.41 && abs(abs(fx) - 0.42) < 0.09 ? vec3(0.7, 1.2, 1.2) : vec3(0.98, 0.20, 0.14); if (y < 0.13) c = vec3(0.42, 0.40, 0.46);
  }
  // le verre : un reflet en biais, un bord un peu plus sombre
  if (vQ.y > 0.5) { float b = min(min(vU.x, 1.0 - vU.x) * 3.0, min(vU.y, 1.0 - vU.y) * 2.0); c *= 0.80 + 0.20 * smoothstep(0.0, 0.22, b); float r = vU.x * 0.9 + vU.y * 0.55; c += vec3(0.10) * (smoothstep(0.50, 0.53, r) - smoothstep(0.63, 0.66, r)); }
  gl_FragColor = vec4(c * vQ.x, 1.0);
}`;
const MAX = 256;
/** Toutes les vitres du lieu, en un appel de dessin. */
const Vitres: React.FC<{ v: Vitre[]; T: number; verre: boolean }> = ({ v, T, verre }) => {
  const o = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1), at = (n: number) => new THREE.InstancedBufferAttribute(new Float32Array(MAX * n), n), a = at(4), b = at(4), c = at(2); g.setAttribute("aA", a); g.setAttribute("aB", b); g.setAttribute("aC", c);
    const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, fog: false, uniforms: { T: { value: 0 } } }), MAX); m.frustumCulled = false; return { m, a, b, c };
  }, []);
  useLayoutEffect(() => {
    const n = Math.min(MAX, v.length); for (let i = 0; i < n; i++) { const q = v[i]; o.m.setMatrixAt(i, q.m); o.a.setXYZW(i, q.s, q.u0, q.v0, q.dec); o.b.setXYZW(i, q.l, q.h, q.sens, q.ech); o.c.setXY(i, q.lum, verre ? 1 : 0); }
    o.m.count = n; o.m.instanceMatrix.needsUpdate = o.a.needsUpdate = o.b.needsUpdate = o.c.needsUpdate = true; (o.m.material as THREE.ShaderMaterial).uniforms.T.value = T;
  }, [o, v, T, verre]);
  return <primitive object={o.m} />;
};
const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => {
  const d = p.data as Donnees, T = p.frame / 30, ou = DEF.lieu(d, T);
  const v = useMemo(() => [...((fixe(ou) as Lv).v ?? []), ...(mobile(d, T, ou).v ?? [])], [d, T, ou]);
  return (
    <>
      <M.Monde {...p} />
      <Vitres v={v} T={T % 60} verre={ou !== "retro"} />
    </>
  );
};
export const PARKING = { ...M, Monde };
