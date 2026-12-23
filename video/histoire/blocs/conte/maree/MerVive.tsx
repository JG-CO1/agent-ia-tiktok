/** LA MER dessinée : le corps de vague (mer.ts), l'océan, le ruban et les murs (flots.ts), recalculés à chaque image, avec un vrai matériau d'eau. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { Eclairage } from "../atelier/Scene";
import { indices, remplir, SOMMETS, type Corps, OEIL } from "./mer";
import { indicesGrille, remplirGrille, type Grille } from "./flots";

const VS = /* glsl */ `
attribute vec3 aL; attribute vec2 aSE; varying vec3 vL; varying vec2 vSE; varying vec3 vN; varying vec3 vP;
void main() { vL = aL; vSE = aSE; vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
const FS = (corps: boolean) => /* glsl */ `
varying vec3 vL; varying vec2 vSE; varying vec3 vN; varying vec3 vP;
uniform float uT; uniform vec3 uSolD; uniform vec3 uSolC; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uBas; uniform vec3 uAmb; uniform float uOpac; uniform float uDos; uniform float uEch;
uniform vec4 uClairs[3]; uniform vec4 uYeux; uniform vec4 uYeux2; uniform vec2 uReg; uniform float uVus; uniform vec3 uNuit; uniform vec3 uTurq; uniform vec3 uAqua; uniform vec3 uEcume;
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float f2(vec2 p) { return 0.55 * n2(p) + 0.29 * n2(p * 2.1 + 7.3) + 0.16 * n2(p * 4.3 + 1.7); }
float crete(vec2 p) { return 1.0 - abs(2.0 * n2(p) - 1.0); }
float veines(vec2 p) { vec2 w = 0.45 * vec2(n2(p * 0.9 + uT * 0.35), n2(p * 0.9 - uT * 0.3 + 5.0)); return pow(crete(p + w + vec2(0.0, uT * 0.22)) * crete(p * 1.13 - w + vec2(uT * 0.17, 3.0)), 5.0); }
vec3 dehors(vec3 d) { vec3 c = mix(uHor, uZen, smoothstep(0.02, 0.6, d.y)); c = mix(c, uBas, smoothstep(0.03, -0.08, d.y)); return c + uSolC * 0.5 * pow(max(dot(d, uSolD), 0.0), 24.0); }
void main() {
  vec3 N = normalize(vN), V = normalize(vP - cameraPosition); if (dot(N, V) > 0.0) N = -N;
  vec2 q = vL.xy * uEch; float s = vSE.x;
  // rides fines : la lumière accroche partout
  float e = 0.08; vec2 g = vec2(f2(q * 2.6 + vec2(e, -uT * 0.9)) , f2(q * 2.6 + vec2(0.0, e - uT * 0.9))) - f2(q * 2.6 + vec2(0.0, -uT * 0.9)); N = normalize(N + 1.5 * vec3(g.x, g.y * 0.7, g.x * 0.6));
  float cx = max(dot(N, -V), 0.0), fr = 0.03 + 0.97 * pow(1.0 - cx, 4.5);
  vec3 eau = mix(uNuit, uTurq, smoothstep(0.02, 0.52, s + 0.12 * (f2(q * 0.9 + uT * 0.12) - 0.5))); eau = mix(eau, uAqua, 0.85 * smoothstep(0.52, 0.92, s));
  float enroule = 0.5 + 0.5 * dot(N, uSolD), contre = pow(max(dot(V, uSolD), 0.0), 2.0);
  vec3 c = eau * (uAmb + uSolC * (0.42 * enroule + 0.55 * contre * smoothstep(0.2, 0.9, s)));
  // courants qui montent, veines de lumière, bulles
  float cour = f2(vec2(q.x * 3.2 + 0.5 * sin(q.y * 1.3 + uT), q.y * 0.8 - uT * 0.75)); c *= 0.8 + 0.42 * cour;
  c += uAqua * (0.26 * uAmb + 0.2 * uSolC) * veines(q * 1.5) * (0.4 + 0.9 * smoothstep(0.15, 0.7, s));
  vec2 b = vec2(q.x * 6.0, q.y * 6.0 - uT * 1.7), ib = floor(b), fb = fract(b) - 0.5; float rb = 0.05 + 0.16 * h2(ib + 3.0); vec2 db = fb - 0.25 * (vec2(h2(ib), h2(ib + 9.0)) - 0.5); float bu = step(0.72, h2(ib + 17.0)) * smoothstep(rb, rb * 0.72, length(db));
  c += uAqua * 0.35 * bu * smoothstep(rb * 0.35, rb, length(db)) + vec3(0.5) * bu * smoothstep(0.05, 0.0, length(db + rb * 0.35));
  vec3 re = dehors(reflect(V, N)); c = mix(c, re, min(0.62, fr * 0.8 + 0.05)); c += uSolC * 0.55 * pow(max(dot(reflect(V, N), uSolD), 0.0), 90.0);
  float a = mix(uOpac, 0.93, clamp(fr * 1.1 + 0.18 * (1.0 - smoothstep(0.0, 0.35, s)), 0.0, 1.0));
  for (int i = 0; i < 3; i++) if (uClairs[i].w > 0.0) { vec3 o = uClairs[i].xyz - cameraPosition; float t = dot(o, V); float dd = length(o - V * t) / uClairs[i].w; float k = 1.0 - smoothstep(0.45, 1.25, dd); a = mix(a, 0.16, k); c = mix(c, c * 1.12, k); }
  // écume : dentelle, jamais une plaque blanche
  float br = f2(q * 4.2 + vec2(0.0, -uT * 0.35)) * 0.65 + 0.35 * crete(q * 7.5 + uT * 0.2), ec = smoothstep(0.52, 0.86, vSE.y * 0.95 + (br - 0.5) * 1.15 * step(0.02, vSE.y));
  vec3 mousse = uEcume * (uAmb * 0.84 + uSolC * 0.42 * (0.35 + 0.65 * enroule)) * (0.8 + 0.3 * br); mousse = min(mousse, vec3(0.92, 0.96, 0.98));
  ${corps ? /* glsl */ `// les deux remous : l'eau tourne, un creux sombre, un éclat ; ils s'ouvrent, se plissent, regardent
  if (uVus > 0.01 && dot(vN, vN) > 0.0 && vL.z > 0.0) for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? 1.0 : -1.0; vec2 p = (vL.xy - vec2(uYeux.x * sg, uYeux.y)) / uYeux.z; if (uYeux2.z > 0.5 && i == 1) break;
    float ti = uYeux2.y * sg; p = vec2(p.x * cos(ti) - p.y * sin(ti), p.x * sin(ti) + p.y * cos(ti)); vec2 pe = vec2(p.x, p.y / max(0.1, uYeux2.x)); float r = length(pe), an = atan(pe.y, pe.x);
    float dans = smoothstep(1.12, 0.86, r) * uVus; vec2 pu = p - uReg * vec2(0.3, 0.26 * uYeux2.x); float rp = length(vec2(pu.x, pu.y / max(0.25, uYeux2.x)));
    vec3 cr = mix(uNuit * 0.32, uTurq * 0.75, smoothstep(0.35, 1.0, r)) * (uAmb + 0.35 * uSolC); cr = mix(cr, uNuit * 0.05, smoothstep(0.6, 0.42, rp));
    float sp = sin(2.0 * an * sg + 6.5 * log(r + 0.12) + uT * 3.6), br2 = smoothstep(0.35, 0.85, sp + 0.5 * (n2(p * 6.0) - 0.5)) * smoothstep(0.5, 0.66, r) * smoothstep(1.2, 0.95, r);
    float ann = smoothstep(0.14, 0.03, abs(r - 1.0 - 0.05 * sin(an * 5.0 + uT * 2.0)));
    c = mix(c, cr, dans * 0.96); a = max(a, dans * 0.96); ec *= 1.0 - dans; c = mix(c, mousse, max(br2 * 0.62, ann * 0.8) * uVus); a = max(a, ann * uVus * 0.9);
    vec2 pg = pu - vec2(-0.15, 0.17 * uYeux2.x); float gl = smoothstep(0.15, 0.1, length(pg)) + 0.7 * smoothstep(0.075, 0.045, length(pu - vec2(0.17, -0.15 * uYeux2.x))); c = mix(c, vec3(1.0, 1.02, 1.05), min(1.0, gl) * dans);
  }` : ""}
  c = mix(c, mousse, ec); a = max(a, ec * 0.96);
  ${corps ? "if (uDos > 0.5) { c *= 0.62; a = 0.34 + 0.55 * ec; }" : ""}
  gl_FragColor = vec4(min(c, vec3(1.25)), a);
}`;
const lin = (c: string) => new THREE.Color(c);
function materiau(corps: boolean, dos: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS(corps), transparent: true, depthWrite: !dos, side: corps ? (dos ? THREE.BackSide : THREE.FrontSide) : THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uSolD: { value: new THREE.Vector3(0, 1, 0) }, uSolC: { value: lin("#FFFFFF") }, uZen: { value: lin("#5E9FE0") }, uHor: { value: lin("#DCEEFA") }, uBas: { value: lin("#6C7C88") }, uAmb: { value: lin("#FFFFFF") }, uOpac: { value: 0.6 }, uDos: { value: dos ? 1 : 0 }, uEch: { value: 1 },
      uClairs: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uYeux: { value: new THREE.Vector4() }, uYeux2: { value: new THREE.Vector4() }, uReg: { value: new THREE.Vector2() }, uVus: { value: 0 },
      uNuit: { value: lin("#0C3F86") }, uTurq: { value: lin("#12A3BC") }, uAqua: { value: lin("#7FE8DA") }, uEcume: { value: lin("#F2FAFC") } } });
}
/** Lumière du lieu → matériau. */
function eclairer(m: THREE.ShaderMaterial, lu: Eclairage, T: number): void {
  const u = m.uniforms, s = lu.soleil; u.uT.value = T; u.uSolD.value.set(...s.dir).normalize(); u.uSolC.value.set(s.c).multiplyScalar(Math.min(1.05, 0.34 * s.i));
  u.uZen.value.set(lu.ciel.zen); u.uHor.value.set(lu.ciel.hor); u.uBas.value.set(lu.ciel.sol); const k = Math.min(1, 0.3 + 0.34 * lu.hemi[2]); u.uAmb.value.set(lu.hemi[0]).lerp(new THREE.Color("#FFFFFF"), 0.35).multiplyScalar(k);
}
const geometrie = (n: number, I: Uint32Array): THREE.BufferGeometry => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("aL", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("aSE", new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; };
const maj = (g: THREE.BufferGeometry): void => { for (const k of ["position", "aL", "aSE"]) g.attributes[k].needsUpdate = true; g.computeVertexNormals(); };
const tab = (g: THREE.BufferGeometry, k: string): Float32Array => g.attributes[k].array as Float32Array;
const poser = (g: THREE.BufferGeometry, m: THREE.Material, ordre: number): THREE.Mesh => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = ordre; x.userData.horsProfondeur = true; return x; };

export const MerVive: React.FC<{ C: Corps; T: number; lu: Eclairage; ordre?: number }> = ({ C, T, lu, ordre = 30 }) => {
  const o = useMemo(() => { const g = geometrie(SOMMETS, indices()), dos = materiau(true, true), face = materiau(true, false), G = new THREE.Group(); G.add(poser(g, dos, ordre), poser(g, face, ordre + 1)); return { g, dos, face, G }; }, [ordre]);
  useLayoutEffect(() => {
    remplir(C, T, tab(o.g, "position"), tab(o.g, "aL"), tab(o.g, "aSE")); maj(o.g);
    const Y = C.yeux, r = OEIL.r * (Y?.taille ?? 1) * Math.min(1.1, C.l);
    for (const m of [o.dos, o.face]) {
      eclairer(m, lu, T); const u = m.uniforms; u.uOpac.value = C.opac ?? 0.7; u.uVus.value = Y && m === o.face ? Y.vus ?? 1 : 0;
      u.uYeux.value.set(Y?.seul ? 0 : (Y?.ec ?? OEIL.ec) * C.l, (Y?.s ?? OEIL.s) * C.h, r, 0); u.uYeux2.value.set(Y?.ouv ?? 1, Y?.tilt ?? 0, Y?.seul ? 1 : 0, 0); u.uReg.value.set(...(Y?.reg ?? [0, 0]));
      for (let i = 0; i < 3; i++) { const k = C.clairs?.[i]; u.uClairs.value[i].set(...(k ? k[0] : [0, 0, 0]), k ? k[1] : 0); }
    }
  }, [o, C, T, lu]);
  return <primitive object={o.G} />;
};
export const Flot: React.FC<{ G: Grille; T: number; lu: Eclairage; ordre?: number; ech?: number; opac?: number }> = ({ G, T, lu, ordre = 20, ech = 1, opac = 0.86 }) => {
  const o = useMemo(() => { const g = geometrie((G.nu + 1) * (G.nv + 1), indicesGrille(G.nu, G.nv)), m = materiau(false, false), x = poser(g, m, ordre); return { g, m, x }; }, [G.nu, G.nv, ordre]);
  useLayoutEffect(() => { remplirGrille(G, tab(o.g, "position"), tab(o.g, "aL"), tab(o.g, "aSE")); maj(o.g); eclairer(o.m, lu, T); o.m.uniforms.uEch.value = ech; o.m.uniforms.uOpac.value = opac; }, [o, G, T, lu, ech, opac]);
  return <primitive object={o.x} />;
};
