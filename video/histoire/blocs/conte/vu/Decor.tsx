/**
 * « Règle n°32 » (regle-vu) — composant 3D : le monde de l'atelier (def.ts) et le HUBLOT, l'œil vu de tout près dont la pupille est devenue une petite
 * fenêtre ronde. Trois plans s'en servent, au même endroit exactement : le globe, l'anneau de l'iris, la paupière, et le soir flou autour.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import type { EtatConte } from "../lib";
import { DEF } from "./def";
import { E, H, HB, HUBLOT, PI, borne, lisse, mel } from "./histoire";
import { texture } from "../atelier/toile";

const teinte = (g: THREE.BufferGeometry, f: (n: THREE.Vector3, p: THREE.Vector3) => [number, number, number]) => { const P = g.getAttribute("position"), c = new Float32Array(P.count * 3), p = new THREE.Vector3(), n = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); n.copy(p).normalize(); const q = f(n, p); c.set(q, i * 3); } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };
const S1 = new THREE.Vector3(-0.35, 0.75, 0.62).normalize();
let G: { globe: THREE.BufferGeometry; cap: THREE.BufferGeometry; fond: THREE.BufferGeometry } | undefined;
function geos() {
  if (G) return G;
  const a = Math.asin(HB.iris / HB.R);
  // globe : de l'anneau de l'iris jusqu'à l'équateur, axe vers la caméra ; ombres douces peintes (le même œil par tous les temps)
  const globe = new THREE.SphereGeometry(HB.R, 96, 40, 0, PI * 2, a, PI / 2 - a); globe.rotateX(PI / 2);
  teinte(globe, (n) => { const l = Math.max(0, n.dot(S1)), b = 0.5 + 0.5 * n.y, r = Math.pow(1 - Math.max(0, n.z), 2.2); return [mel(0.5, 0.98, 0.55 * l + 0.45 * b) * (1 - 0.35 * r), mel(0.52, 0.94, 0.55 * l + 0.45 * b) * (1 - 0.33 * r), mel(0.68, 0.84, 0.55 * l + 0.45 * b) * (1 - 0.2 * r)]; });
  // paupière de feutre : calotte ouverte, en haut
  const cap = new THREE.SphereGeometry(HB.R * 1.035, 96, 30, 0, PI * 2, 0, 0.92); cap.rotateX(0.16);
  teinte(cap, (n) => { const l = 0.35 + 0.65 * Math.max(0, n.dot(S1)), g = 0.93 + 0.07 * Math.sin(n.x * 190) * Math.sin(n.z * 170); return [0.03 * l * g, 0.056 * l * g, 0.23 * l * g]; });
  const fond = new THREE.RingGeometry(HB.R * 0.985, 14, 96, 1); { const P = fond.getAttribute("position"), U = fond.getAttribute("uv"); for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 + P.getX(i) / 12, 0.5 + P.getY(i) / 12); }
  return (G = { globe, cap, fond });
}
/** Le soir, flou : quelques lumières rondes, loin derrière l'œil. */
const texSoir = () => texture("vu|flou", 512, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#1B2456"); g.addColorStop(0.55, "#5A4A86"); g.addColorStop(1, "#B8705E"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 52; i++) { const x = (i * 197) % 512, y = (i * 131) % 512, r = 12 + ((i * 53) % 24); c.globalAlpha = 0.2 + 0.03 * (i % 5); c.fillStyle = ["#FFC878", "#FF9A5A", "#8FA6EE"][i % 3]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.globalAlpha = 1; });
const Hublot: React.FC<{ d: Donnees; T: number }> = ({ d, T }) => {
  const g = geos(), pl = H.seg(d, T), k = pl === "un" ? lisse(borne((T - E(d).iris) / 0.42)) : 1, r = Math.round(mel(0.5, HB.r, k) * 200) / 200;
  const m = useMemo(() => ({ globe: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), cap: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), fond: new THREE.MeshBasicMaterial({ map: texSoir(), fog: false }), iris: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }), fil: new THREE.MeshBasicMaterial({ color: "#8FA6EE", fog: false }), encre: new THREE.MeshBasicMaterial({ color: "#1B2755", fog: false }) }), []);
  // l'anneau noisette : il s'écarte comme un diaphragme (creusé vers l'intérieur : un petit tunnel)
  const iris = useMemo(() => { const n = 96, q = 5, P: number[] = [], C: number[] = [], I: number[] = []; for (let j = 0; j <= q; j++) for (let i = 0; i <= n; i++) { const a = (i / n) * PI * 2, w = j / q, R = mel(HB.iris * 1.012, r, w), z = HB.zi - 0.42 * w * w, s = 0.86 + 0.14 * Math.sin(i * 2.6) + 0.1 * Math.sin(a - 0.9), t = (1 - 0.62 * Math.pow(w, 3)) * s; P.push(Math.cos(a) * R, Math.sin(a) * R, z); C.push(0.42 * t, 0.17 * t, 0.045 * t); } for (let j = 0; j < q; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, e = c + 1; I.push(a, b, e, a, e, c); } const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); o.setIndex(I); o.computeVertexNormals(); return o; }, [r]);
  const coutures = useMemo(() => Array.from({ length: 23 }, (_, i) => { const w = mel(-1.25, 1.25, i / 22), a = 0.84, R = HB.R * 1.042, v = new THREE.Vector3(Math.sin(w) * Math.sin(a), Math.cos(a), Math.cos(w) * Math.sin(a)).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.16).multiplyScalar(R); return { p: v, w }; }), []);
  return (
    <group position={[0, HB.y, HB.z]}>
      <mesh geometry={g.globe} material={m.globe} frustumCulled={false} />
      <mesh geometry={g.cap} material={m.cap} frustumCulled={false} />
      <mesh geometry={iris} material={m.iris} frustumCulled={false} />
      <mesh geometry={g.fond} material={m.fond} position={[0, 0, 0.02]} frustumCulled={false} />
      {/* « VU » sous l'iris, et deux petites pattes */}
      <group rotation={[0.93, 0, 0]} scale={[0.92, 0.86, 1]}>
        {([[-0.2, 0, 0.27, 0.075, 0.36], [-0.1, 0, -0.27, 0.075, 0.36], [0.1, 0.02, 0, 0.075, 0.32], [0.3, 0.02, 0, 0.075, 0.32], [0.2, -0.13, 0, 0.26, 0.075]] as number[][]).map((q, i) => <mesh key={i} position={[q[0], q[1], HB.R + 0.01]} rotation={[0, 0, q[2]]} material={m.encre}><boxGeometry args={[q[3], q[4], 0.03]} /></mesh>)}
      </group>
      {[-1, 1].map((s) => <group key={s} position={[s * 0.62, -HB.R + 0.02, 0.45]}><mesh position={[0, -0.28, 0]} material={m.encre}><cylinderGeometry args={[0.13, 0.13, 0.7, 18]} /></mesh><mesh position={[0, -0.66, 0.16]} scale={[0.34, 0.2, 0.5]} material={m.encre}><sphereGeometry args={[1, 24, 16]} /></mesh></group>)}
      {coutures.map((q, i) => <mesh key={i} position={q.p} rotation={[0, q.w, 0]} material={m.fil}><boxGeometry args={[0.13, 0.03, 0.03]} /></mesh>)}
    </group>
  );
};
const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => { const d = p.data as Donnees, T = p.frame / 30; return <><M.Monde {...p} />{HUBLOT.has(H.seg(d, T)) && <Hublot d={d} T={T} />}</>; };
export const VU = { Monde, ciel: M.ciel };
