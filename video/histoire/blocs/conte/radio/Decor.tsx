/** « La radio » (radio) — composant 3D : le monde de l'atelier, plus TOUTES les bandes de papier en un seul maillage (texte de l'atlas, lisible des deux côtés, bords déchirés). */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import type { EtatConte } from "../lib";
import type { V3 } from "../fleurs/poses";
import { rubans } from "./bandes";
import { VIF } from "./def";
import type { Ruban } from "./objets";
import { HA, LA, LIGNES, texBandes } from "./toile";

const VS = /* glsl */ `
attribute vec4 aU; attribute vec2 aR; varying vec4 vU; varying vec2 vR; varying vec3 vN; varying vec3 vP;
void main() { vU = aU; vR = aR; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * p; }`;
// aU = (u du texte, v, distance au bout le plus proche / hauteur, rang + 0,5) ; aR = (éclat, part utile de la ligne)
const FS = /* glsl */ `
uniform sampler2D uT; varying vec4 vU; varying vec2 vR; varying vec3 vN; varying vec3 vP;
void main() {
  float dent = 0.10 * abs(fract(vU.y * 5.0) - 0.5) + 0.03 * abs(fract(vU.y * 13.0 + 0.3) - 0.5);
  if (vU.z < dent) discard;
  float u = vU.x; bool dedans = u > 0.0 && u < 1.0;
  float encre = 0.0;
  if (dedans) { vec2 q = vec2(u * vR.y, 1.0 - (vU.w - 0.5 + (1.0 - vU.y)) / 8.0); encre = 1.0 - texture2D(uT, q).r; }
  float face = abs(dot(normalize(vN), normalize(vP)));
  vec3 papier = mix(vec3(1.0, 0.72, 0.36), vec3(1.0, 0.87, 0.60), smoothstep(0.05, 0.85, face));
  float bord = smoothstep(0.0, 0.07, vU.y) * smoothstep(0.0, 0.07, 1.0 - vU.y);
  papier *= mix(0.80, 1.0, bord);
  gl_FragColor = vec4(mix(papier * vR.x, vec3(0.10, 0.035, 0.05), encre * 0.96), 1.0);
}`;
/** Écrit toutes les bandes dans un seul tampon (réservé une fois, agrandi si besoin). */
function remplir(g: THREE.BufferGeometry, R: Ruban[]): void {
  let nv = 0, ni = 0; for (const r of R) { nv += r.P.length * 4; ni += (r.P.length - 1) * 12; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), u = new Float32Array(nv * 4), q = new Float32Array(nv * 2), ix = new Uint32Array(ni); let a = 0, b = 0;
  for (const r of R) {
    const n = r.P.length, tot = r.S[n - 1], w = LIGNES[r.rang].w / LA;
    for (let i = 0; i < n; i++) {
      const p = r.P[i], W = r.W[i], A = r.P[Math.max(0, i - 1)], B = r.P[Math.min(n - 1, i + 1)], t: V3 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], N: V3 = [t[1] * W[2] - t[2] * W[1], t[2] * W[0] - t[0] * W[2], t[0] * W[1] - t[1] * W[0]], l = Math.hypot(...N) || 1;
      const s = (r.S[i] - r.t0) / r.lt;
      // deux faces distinctes (endroit, envers) : chacune a sa normale vers l'œil (sinon l'ombre de contact du décor se dessine sur le papier) et son texte à l'endroit
      for (let f = 0; f < 2; f++) for (let k = 0; k < 2; k++) { const j = a + i * 4 + f * 2 + k, h = (k - 0.5) * r.h; for (let c = 0; c < 3; c++) { pos[j * 3 + c] = p[c] + W[c] * h; nor[j * 3 + c] = ((f ? -1 : 1) * N[c]) / l; } u.set([f ? 1 - s : s, k, Math.min(r.S[i], tot - r.S[i]) / r.h, r.rang + 0.5], j * 4); q.set([r.lum, w], j * 2); }
      if (i < n - 1) { const j = a + i * 4, z = j + 2; ix.set([j, j + 4, j + 1, j + 1, j + 4, j + 5, z, z + 1, z + 4, z + 1, z + 5, z + 4], b); b += 12; }
    }
    a += n * 4;
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("aU", new THREE.BufferAttribute(u, 4)); g.setAttribute("aR", new THREE.BufferAttribute(q, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1)); void HA;
}
/** Un texte répété doit rester dans sa ligne : on coupe la bande en tronçons d'un message. */
const deplier = (R: Ruban[]): Ruban[] => R.flatMap((r) => {
  if (!r.rep) return [r]; const l = r.lt * 1.08, n = r.S.length, fin = r.S[n - 1], out: Ruban[] = []; for (let k = 0; k * l < fin - 0.05; k++) {
    const a = k * l, b = Math.min(fin, a + l), S: number[] = [a, ...r.S.filter((s) => s > a + 1e-4 && s < b - 1e-4), b], at = (s: number): [V3, V3] => { let i = 1; while (i < n - 1 && r.S[i] < s) i++; const z = (s - r.S[i - 1]) / Math.max(1e-6, r.S[i] - r.S[i - 1]), m = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * z, x[1] + (y[1] - x[1]) * z, x[2] + (y[2] - x[2]) * z]; return [m(r.P[i - 1], r.P[i]), m(r.W[i - 1], r.W[i])]; }, Q = S.map(at);
    out.push({ ...r, rep: false, P: Q.map((x) => x[0]), W: Q.map((x) => x[1]), S: S.map((s) => s - a), t0: r.lt * 0.04 });
  } return out;
});
const Bandes: React.FC<{ d: Donnees; T: number; cam: V3 }> = ({ d, T, cam }) => {
  const m = useMemo(() => { const x = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: THREE.FrontSide, fog: false, uniforms: { uT: { value: texBandes() } } })); x.frustumCulled = false; x.castShadow = false; return x; }, []);
  const R = useMemo(() => deplier(rubans(d, T, cam)).filter((r) => r.P.length > 1), [d, T, cam]);
  useLayoutEffect(() => { remplir(m.geometry, R); m.visible = R.length > 0; }, [m, R]);
  useEffect(() => () => { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }, [m]);
  return <primitive object={m} />;
};
const BASE = creerMonde(VIF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (x) => <><BASE.Monde {...x} /><Bandes d={x.data as Donnees} T={x.frame / 30} cam={x.e.cam.pos as V3} /></>;
export const RADIO = { ...BASE, Monde };
