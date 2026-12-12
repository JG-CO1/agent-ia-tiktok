/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — briques de dessin : celles du monde « projection » (listes de boîtes, cylindres
 * et plaques instanciés), plus trois pièces propres à la plage :
 * - `Champ` : une grille de hauteurs à couleurs par sommet, recalculée à chaque image (la MER, avec houle, rouleaux, écume, tempête et vagues géantes
 *   suspendues ; le SABLE et la DUNE, fixes) ;
 * - `Ciel` : un dôme dessiné par un petit shader (dégradé zénith → horizon, halo et disque HDR du soleil, bancs de nuages, éclair), qui suit la caméra ;
 * - `EnvCiel` : l'éclairage d'environnement (reflets de la mer, du verre, des métaux) calculé À PARTIR DE CE CIEL (PMREM), mis en cache par ambiance.
 * Aucune horloge : tout dépend de l'image courante.
 */
import { useThree } from "@react-three/fiber";
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./poses";

export { Boites, Dessin, Plaques, bx, cy, fondre, liste, pq, repereEcran, type Bt, type Fam, type Liste, type Pq } from "../projection/objets";

// ================================================================== Grilles de hauteurs
/** Axe d'une grille : segments [début, fin, pas]. */
export function axe(segs: Array<[number, number, number]>): number[] {
  const v: number[] = [];
  for (const [a, b, p] of segs) for (let x = a; x < b - 1e-6; x += p) v.push(x);
  v.push(segs[segs.length - 1][1]);
  return v;
}
export type FnChamp = (x: number, z: number, out: { y: number; c: THREE.Color }) => void;
function grille(xs: number[], zs: number[]): THREE.BufferGeometry {
  const nx = xs.length;
  const nz = zs.length;
  const pos = new Float32Array(nx * nz * 3);
  const col = new Float32Array(nx * nz * 3);
  const idx: number[] = [];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const k = (j * nx + i) * 3;
      pos[k] = xs[i];
      pos[k + 2] = zs[j];
    }
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      const b = a + 1;
      const c = a + nx;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
const TMPC = { y: 0, c: new THREE.Color() };
function remplir(g: THREE.BufferGeometry, fn: FnChamp): void {
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  const c = g.getAttribute("color") as THREE.BufferAttribute;
  const P = p.array as Float32Array;
  const C = c.array as Float32Array;
  for (let i = 0; i < p.count; i++) {
    fn(P[i * 3], P[i * 3 + 2], TMPC);
    P[i * 3 + 1] = TMPC.y;
    C[i * 3] = TMPC.c.r;
    C[i * 3 + 1] = TMPC.c.g;
    C[i * 3 + 2] = TMPC.c.b;
  }
  p.needsUpdate = true;
  c.needsUpdate = true;
  g.computeVertexNormals();
  g.computeBoundingSphere();
}
/** Grille de hauteurs ; `cle` change quand le contenu change (chaque image pour la mer, jamais pour le sable). */
export const Champ: React.FC<{ xs: number[]; zs: number[]; fn: FnChamp; cle: string; rug: number; metal?: number; ombre?: boolean; recoit?: boolean; env?: number }> = ({ xs, zs, fn, cle, rug, metal = 0, ombre = false, recoit = true, env = 1 }) => {
  const geo = useMemo(() => grille(xs, zs), [xs, zs]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rug, metalness: metal, envMapIntensity: env }), [rug, metal, env]);
  useLayoutEffect(() => remplir(geo, fn), [geo, cle]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  return <mesh geometry={geo} material={mat} castShadow={ombre} receiveShadow={recoit} frustumCulled={false} />;
};

// ================================================================== Le ciel
export type SpecCiel = { zen: string; mil: string; hor: string; sol: V3; solC: string; halo: number; disque: number; nuages: number; eclair: number; nuit?: number };
const VS = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p;
}`;
const FS = /* glsl */ `
uniform vec3 zen; uniform vec3 mil; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol;
uniform float halo; uniform float disque; uniform float nuages; uniform float eclair; uniform float etoiles;
varying vec3 vDir;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float bruit(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0; float a = 0.5; for (int k = 0; k < 5; k++) { s += a * bruit(p); p *= 2.03; a *= 0.5; } return s; }
void main() {
  vec3 d = normalize(vDir);
  float y = d.y;
  vec3 c = mix(hor, mil, smoothstep(0.0, 0.22, y));
  c = mix(c, zen, smoothstep(0.16, 0.75, y));
  if (y < 0.0) c = mix(hor, hor * 0.55, smoothstep(0.0, -0.25, y));
  float s = max(dot(d, normalize(sunDir)), 0.0);
  c += sunCol * halo * (0.55 * pow(s, 6.0) + 0.9 * pow(s, 48.0));
  // bancs de nuages étirés (stratus du soir), éclairés par le soleil
  if (nuages > 0.01 && y > -0.02) {
    vec2 uv = d.xz / (y + 0.12);
    float n = fbm(uv * vec2(0.55, 1.6) + vec2(3.1, 0.7));
    float dens = smoothstep(0.52 - 0.18 * nuages, 0.8, n) * nuages * smoothstep(-0.02, 0.06, y) * (1.0 - smoothstep(0.35, 0.8, y));
    vec3 cn = mix(mil * 0.55 + hor * 0.25, sunCol * 1.25, 0.35 + 0.65 * pow(s, 3.0));
    c = mix(c, cn, dens * 0.85);
  }
  // disque du soleil (HDR : rayonne dans le bloom)
  c += sunCol * disque * smoothstep(0.99955, 0.99975, s);
  // étoiles (nuit)
  if (etoiles > 0.01 && y > 0.05) {
    vec2 g = floor(d.xz / (y + 0.3) * 160.0);
    float e = step(0.9975, h21(g));
    c += vec3(e * etoiles * 1.6);
  }
  c += vec3(0.75, 0.8, 1.0) * eclair * (0.6 + 0.6 * smoothstep(0.0, 0.5, y));
  gl_FragColor = vec4(c, 1.0);
}`;
const lin = (h: string) => new THREE.Color(h);
function matCiel(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: FS,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      zen: { value: new THREE.Color() },
      mil: { value: new THREE.Color() },
      hor: { value: new THREE.Color() },
      sunDir: { value: new THREE.Vector3(0, 1, 0) },
      sunCol: { value: new THREE.Color() },
      halo: { value: 0 },
      disque: { value: 0 },
      nuages: { value: 0 },
      eclair: { value: 0 },
      etoiles: { value: 0 },
    },
  });
}
function regler(m: THREE.ShaderMaterial, s: SpecCiel): void {
  const u = m.uniforms;
  (u.zen.value as THREE.Color).copy(lin(s.zen));
  (u.mil.value as THREE.Color).copy(lin(s.mil));
  (u.hor.value as THREE.Color).copy(lin(s.hor));
  (u.sunDir.value as THREE.Vector3).set(...s.sol);
  (u.sunCol.value as THREE.Color).copy(lin(s.solC));
  u.halo.value = s.halo;
  u.disque.value = s.disque;
  u.nuages.value = s.nuages;
  u.eclair.value = s.eclair;
  u.etoiles.value = s.nuit ?? 0;
}
const SPHERE = new THREE.SphereGeometry(1, 48, 32);
/** Dôme du ciel centré sur la caméra (rayon 880, sous le plan lointain 950). */
export const Ciel: React.FC<{ s: SpecCiel; cam: V3 }> = ({ s, cam }) => {
  const mat = useMemo(() => matCiel(), []);
  useLayoutEffect(() => regler(mat, s));
  useEffect(() => () => mat.dispose(), [mat]);
  return <mesh geometry={SPHERE} material={mat} position={cam} scale={880} renderOrder={-10} frustumCulled={false} />;
};

/** Environnement tiré du ciel : une scène qui ne contient que le dôme, filtrée par PMREM ; mise en cache par clé (ambiance quantifiée). */
const caches = new WeakMap<THREE.WebGLRenderer, Map<string, THREE.Texture>>();
export const EnvCiel: React.FC<{ s: SpecCiel; i: number }> = ({ s, i }) => {
  const gl = useThree((x) => x.gl);
  const scene = useThree((x) => x.scene);
  const q = (v: number) => Math.round(v * 10) / 10;
  const cle = `${s.zen}|${s.mil}|${s.hor}|${s.solC}|${s.sol.map(q).join(",")}|${q(s.halo)}|${q(s.disque)}|${q(s.nuages)}|${q(s.eclair)}`;
  useLayoutEffect(() => {
    let m = caches.get(gl);
    if (!m) {
      m = new Map();
      caches.set(gl, m);
    }
    let env = m.get(cle);
    if (!env) {
      const sc = new THREE.Scene();
      const mat = matCiel();
      regler(mat, { ...s, disque: Math.min(s.disque, 3) });
      const mesh = new THREE.Mesh(SPHERE, mat);
      mesh.scale.setScalar(50);
      sc.add(mesh);
      const pm = new THREE.PMREMGenerator(gl);
      env = pm.fromScene(sc, 0.02, 0.1, 100).texture;
      pm.dispose();
      mat.dispose();
      if (m.size > 48) {
        const k = m.keys().next().value as string;
        m.get(k)?.dispose();
        m.delete(k);
      }
      m.set(cle, env);
    }
    scene.environment = env;
    scene.environmentIntensity = i;
    return () => {
      scene.environment = null;
    };
  }, [gl, scene, cle, i]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
};
