/**
 * SOUPLE — LE MODE BD (Gabriel, 29 déc. 2026 : « plus incrusté dans l'image : à l'impact, ça fait boum et ça se transforme en mode manga »).
 * Plus jamais de page blanche posée par-dessus : c'est l'image elle-même qui bascule. L'encre part du point de contact, gagne l'écran, tient le temps du choc, puis se retire vers le même point.
 *   passeManga()     la passe de rendu : noirs pleins, trames de points, traits d'encre, une seule couleur gardée
 *   onoma(L, …)      le mot du coup, DANS le décor : planté derrière les corps, face à la caméra
 */
import * as THREE from "three";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { pq, type ListeO } from "../atelier/dessin";
import type { V3 } from "../fleurs/poses";
import type { Cam3 } from "../prenom/neon";

const FRAG = `uniform sampler2D tDiffuse; uniform vec2 uC, uP; uniform float uR, uG; uniform vec3 uA; varying vec2 vUv;
float h1(float x) { return fract(sin(x * 91.7 + uG) * 43758.5453); }
float n1(float x) { float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.0), f * f * (3.0 - 2.0 * f)); }
vec3 ton(vec2 u) { return 1.0 - exp(-texture2D(tDiffuse, u).rgb * 1.7); }
float lu(vec2 u) { return dot(ton(u), vec3(0.30, 0.52, 0.18)); }
void main() { vec4 o = texture2D(tDiffuse, vUv); gl_FragColor = o; if (uR <= 0.0) return;
  vec2 d = (vUv - uC) * vec2(uP.x / uP.y, 1.0); float r = length(d), a = atan(d.y, d.x), dents = 0.10 * abs(fract(a * 3.5 + uG) - 0.5) + 0.05 * n1(a * 9.0), bord = uR * (1.0 + dents * 1.6) - r; if (bord < 0.0) return;
  float k = uP.y / 1920.0; vec2 e = 1.7 * k / uP; vec3 c = ton(vUv); float l = lu(vUv);
  float gx = lu(vUv + vec2(e.x, 0.0)) - lu(vUv - vec2(e.x, 0.0)), gy = lu(vUv + vec2(0.0, e.y)) - lu(vUv - vec2(0.0, e.y)), trait = smoothstep(0.10, 0.20, length(vec2(gx, gy)));
  vec2 q = gl_FragCoord.xy / k; float pas = 13.0; vec2 g = mat2(0.7071, 0.7071, -0.7071, 0.7071) * q / pas; float pt = length(fract(g) - 0.5);
  float ton1 = clamp((l - 0.13) / 0.36, 0.0, 1.0), blanc = smoothstep(-0.05, 0.05, sqrt(ton1) * 0.74 - pt); if (l > 0.47) blanc = 1.0; if (l < 0.13) blanc = 0.0;
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = (mx - mn) / max(mx, 1e-3); vec3 t = normalize(c + 1e-4); float pres = smoothstep(uA.b > 0.5 ? 0.945 : 0.88, uA.b > 0.5 ? 0.975 : 0.95, dot(t, normalize(uA))) * step(0.42, sat) * smoothstep(0.07, 0.14, l);
  vec3 papier = vec3(1.0, 0.97, 0.90), m = mix(vec3(0.0), papier, blanc); m = mix(m, uA * (blanc > 0.5 ? 1.0 : 0.28), pres); m *= 1.0 - trait * step(0.16, l);
  // les traits de vitesse, au bord du cadre, qui filent vers le coup
  float s = floor(a * 38.0), w = h1(s), loin = smoothstep(0.20 + 0.16 * w, 0.42 + 0.22 * w, r), f = abs(fract(a * 38.0) - 0.5); if (w > 0.45) m = mix(m, w > 0.74 ? papier : vec3(0.0), loin * step(f, 0.10 + 0.32 * h1(s + 7.0) * smoothstep(0.3, 1.0, r)));
  if (bord < 0.012) m = vec3(0.0); else if (bord < 0.022) m = papier;
  gl_FragColor = vec4(m * m * 1.25, o.a); }`;
export const passeManga = (): ShaderPass => new ShaderPass({ uniforms: { tDiffuse: { value: null }, uC: { value: new THREE.Vector2(0.5, 0.5) }, uP: { value: new THREE.Vector2(1, 1) }, uR: { value: 0 }, uG: { value: 1 }, uA: { value: new THREE.Vector3(1, 0.5, 0.1) } }, vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: FRAG });
export type EtatManga = { /** point de contact (monde) */ p: V3; /** 0 : rien ; 1 : la hauteur de l'écran */ r: number; c: V3; g: number };
/** Où tombe un point du monde à l'écran (0..1, y vers le haut). */
export function ecran(p: V3, cam: Cam3, aspect: number): [number, number] { const c = new THREE.PerspectiveCamera(cam.fov, aspect, 0.1, 950); c.position.set(...cam.pos); c.lookAt(...cam.look); c.updateMatrixWorld(); c.updateProjectionMatrix(); const v = new THREE.Vector3(...p).project(c); return [(v.x + 1) / 2, (v.y + 1) / 2]; }

const mots = new Map<string, THREE.CanvasTexture>();
function texMot(mot: string, coul: string): THREE.CanvasTexture {
  const cle = mot + coul, vu = mots.get(cle); if (vu) return vu; const cv = document.createElement("canvas"); cv.width = 1536; cv.height = 768; const c = cv.getContext("2d")!; c.translate(768, 384); c.lineJoin = "round"; const al = (i: number): number => { const v = Math.sin(i * 78.2 + mot.length) * 43758.5; return v - Math.floor(v); };
  const etoile = (R: number, r: number, col: string): void => { c.beginPath(); for (let i = 0; i < 44; i++) { const a = (i / 44) * 2 * Math.PI, q = i % 2 ? r * (0.85 + 0.3 * al(i)) : R * (0.72 + 0.5 * al(i * 3)); c.lineTo(q * 2.0 * Math.cos(a), q * Math.sin(a)); } c.closePath(); c.fillStyle = col; c.fill(); }; etoile(362, 240, "#050308"); etoile(330, 218, coul); etoile(262, 168, "#0C0814");
  c.rotate(-0.1); c.transform(1, 0, -0.16, 1, 0, 0); c.font = "900 300px Inter, Arial Black, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; const l = c.measureText(mot).width, s = Math.min(1.25, 1020 / l); c.scale(s, s); c.lineWidth = 58; c.strokeStyle = "#050308"; c.strokeText(mot, 0, 14); c.fillStyle = coul; c.fillText(mot, 10, 22); c.fillStyle = "#FFFFFF"; c.fillText(mot, 0, 10);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mots.set(cle, t); return t;
}
/** Le mot, planté dans la scène : `u` secondes depuis le coup, `D` sa durée. Il claque, il vibre, il se retire avec l'encre. */
export function onoma(L: ListeO, mot: string, p: V3, cam: Cam3, h: number, coul: string, u: number, D: number): void {
  if (u < 0 || u > D) return; const e = (u < 0.05 ? 0.4 + 14 * u : 1 + 0.12 * Math.exp(-(u - 0.05) * 20)) * Math.min(1, (D - u) / 0.07 + 0.02), c = new THREE.PerspectiveCamera(); c.position.set(...cam.pos); c.lookAt(...cam.look); const M = new THREE.Matrix4().compose(new THREE.Vector3(...p), c.quaternion, new THREE.Vector3(h * e, h * e, h * e)); pq(L, [0, 0, 0], [2, 1], texMot(mot, coul), { M: M as never, brut: 0.55, alpha: true });
}
