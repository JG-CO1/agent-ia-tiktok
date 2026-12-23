/**
 * L'EAU au ralenti : une vraie bille d'eau montre le monde À L'ENVERS (ciel en bas, rue en haut) avec le soleil bas dedans. On calcule la réfraction d'une
 * sphère pleine dans un petit décor inventé (ciel, soleil, façades, pavés), plus le reflet sur le bord. Aucune lecture de l'image : tout est stable.
 */
import * as THREE from "three";
import { SOLEIL } from "./histoire";

const MONDE_GLSL = /* glsl */ `
uniform vec3 uZen; uniform vec3 uMil; uniform vec3 uHor; uniform vec3 uSol; uniform vec3 uSolC; uniform float uGris;
float hh(float n) { return fract(sin(n * 91.7) * 43758.5); }
vec3 dehors(vec3 d) {
  float y = d.y;
  vec3 c = mix(uHor, uMil, smoothstep(0.02, 0.3, y)); c = mix(c, uZen, smoothstep(0.25, 0.85, y));
  // façades de couleur de part et d'autre, ciel au bout de la rue
  float az = atan(d.x, -d.z), bord = smoothstep(0.24, 0.34, abs(az)); float h = 0.62 - 0.22 * hh(floor(az * 3.2)); float n = floor(az * 3.2);
  vec3 f = mix(vec3(0.80, 0.30, 0.13), mix(vec3(0.85, 0.52, 0.16), mix(vec3(0.16, 0.42, 0.48), vec3(0.78, 0.36, 0.34), step(0.66, hh(n + 2.0))), step(0.33, hh(n + 2.0))), step(0.5, hh(n + 7.0)));
  c = mix(c, f * 0.62, bord * smoothstep(h, h - 0.05, y) * step(0.0, y));
  vec3 sol = mix(vec3(0.42, 0.33, 0.29), vec3(0.17, 0.14, 0.15), smoothstep(0.0, -0.7, y)); c = mix(c, sol, smoothstep(0.03, -0.03, y));
  float s = max(dot(d, uSol), 0.0); c += uSolC * (0.3 * pow(s, 7.0) + 0.9 * pow(s, 60.0) + 2.6 * smoothstep(0.985, 0.994, s));
  return mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.50, 0.78, 1.22), uGris);
}`;
const lin = (c: string) => new THREE.Color(c);
export const uniformesEau = () => ({ uZen: { value: lin("#3F78CC") }, uMil: { value: lin("#A9CDEE") }, uHor: { value: lin("#FFD9A0") }, uSol: { value: new THREE.Vector3(...SOLEIL).normalize() }, uSolC: { value: lin("#FFC983") }, uGris: { value: 0 }, uForce: { value: 1 } });

const VS = /* glsl */ `
varying vec3 vN; varying vec3 vP;
void main() {
  vec4 p = vec4(position, 1.0); vec3 n = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; mat3 im = mat3(instanceMatrix); n = im * (n / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
  #endif
  vec4 w = modelMatrix * p; vP = w.xyz; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * w;
}`;
/** `bille` : boule pleine (monde renversé) ; sinon film d'eau (éclaboussures, flaques) : surtout le reflet et le soleil qui traverse. */
export function matEau(bille: boolean, o: { transparent?: boolean; opac?: number } = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...uniformesEau(), uOpac: { value: o.opac ?? 1 } }, vertexShader: VS, side: bille ? THREE.FrontSide : THREE.DoubleSide, transparent: !!o.transparent, depthWrite: !o.transparent,
    fragmentShader: /* glsl */ `varying vec3 vN; varying vec3 vP; uniform float uForce; uniform float uOpac; ${MONDE_GLSL}
void main() {
  vec3 N = normalize(vN), V = normalize(vP - cameraPosition); if (dot(N, V) > 0.0) N = -N;
  float cx = max(dot(N, -V), 0.0), fr = 0.03 + 0.97 * pow(1.0 - cx, 5.0); vec3 refl = dehors(reflect(V, N));
  ${bille ? `vec3 a = refract(V, N, 0.752); vec3 q = N - 2.0 * dot(a, N) * a; vec3 b = refract(a, -q, 1.33); if (dot(b, b) < 0.1) b = reflect(a, -q);
  vec3 c = dehors(normalize(b)); c *= mix(vec3(0.22, 0.46, 0.82), vec3(0.66, 0.86, 1.02), smoothstep(0.0, 0.6, cx)); c = mix(c, refl, min(1.0, fr * 1.1));
  vec3 S = normalize(vec3(-0.45, 0.72, 0.52)); c += vec3(1.0, 0.97, 0.9) * 1.7 * smoothstep(0.972, 0.984, dot(N, S)); c += vec3(0.75, 0.9, 1.0) * 0.28 * pow(max(dot(N, -S), 0.0), 3.0);
  gl_FragColor = vec4(c * uForce, 1.0);`
      : `vec3 c = mix(dehors(normalize(V + 0.35 * N)) * vec3(0.8, 0.95, 1.08), refl, min(1.0, 0.25 + fr)); c += uSolC * 0.12 * pow(max(dot(V, uSol), 0.0), 4.0);
  gl_FragColor = vec4(c * uForce, uOpac * min(1.0, 0.55 + fr));`}
}` });
}
