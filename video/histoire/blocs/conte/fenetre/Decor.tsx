/** « Règle n°22 » (fenetre) — composant 3D : le monde de l'atelier (def.ts), la statue sculptée (Statue.tsx) et la neige creusée de l'aube. */
import React, { useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { alea, lisse, mel } from "../fleurs/poses";
import type { EtatConte } from "../lib";
import { DEF } from "./def";
import { FOND_TRACE } from "./decors";
import { Statue } from "./Statue";
import { statueA } from "./statueA";

/** Traces de l'aube : (x, z, côté), orteils vers nous ; Nino est dans la première. */
const TRACES: Array<[number, number, 1 | -1]> = Array.from({ length: 12 }, (_, i) => [(i % 2 ? -1.5 : 0.1) - 0.05 * i, 1.9 - i * 3.0, i % 2 ? -1 : 1]);
const bruitS = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = lisse(x - i), v = lisse(z - j), h = (a: number, b: number) => alea(a * 57 + b * 131 + 7); return mel(mel(h(i, j), h(i + 1, j), u), mel(h(i, j + 1), h(i + 1, j + 1), u), v); };
/** Distance signée au contour d'un pied nu (repère du pied, orteils vers +z). */
function pied(x: number, z: number): number {
  const e = (cx: number, cz: number, a: number, b: number) => (Math.hypot((x - cx) / a, (z - cz) / b) - 1) * Math.min(a, b);
  let d = Math.min(e(0, -0.95, 0.52, 0.62), e(-0.04, -0.1, 0.5, 1.05), e(0.02, 0.5, 0.7, 0.62));
  for (let i = 0; i < 5; i++) d = Math.min(d, e(0.52 - i * 0.26, 1.28 - 0.06 * i * i * 0.5, 0.19 - 0.018 * i, 0.27 - 0.02 * i));
  return d;
}
let relief: THREE.BufferGeometry | undefined;
function geoRelief(): THREE.BufferGeometry {
  if (relief) return relief;
  const g = new THREE.PlaneGeometry(26, 46, 260, 460); g.rotateX(-Math.PI / 2); g.translate(0, 0, -13);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); let y = 0.1 * (bruitS(x * 0.35, z * 0.35) - 0.5) + 0.035 * bruitS(x * 1.6, z * 1.6);
    for (const [a, b, c] of TRACES) { if (Math.abs(z - b) > 2.4 || Math.abs(x - a) > 1.6) continue; const q = pied((x - a) * c, z - b), k = lisse(Math.min(1, Math.max(0, 0.5 - q / 0.2))); y = mel(y + 0.17 * Math.exp(-(((q - 0.2) / 0.16) ** 2)), FOND_TRACE + 0.02 + 0.05 * bruitS(x * 3, z * 3), k); }
    p.setY(i, y);
  }
  g.computeVertexNormals();
  return (relief = g);
}
const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => {
  const d = p.data as Donnees, T = p.frame / 30, q = useMemo(() => statueA(d, T), [d, T]), ou = DEF.lieu(d, T);
  const lune = useMemo(() => { const l = new THREE.DirectionalLight("#9FBCFF", 1); l.target.position.set(0, 0, 0); return l; }, []);
  const jour = ou === "place-jour" || ou === "matin", dedans = ou === "manger" || ou === "rene";
  lune.intensity = jour || dedans ? 0 : ou === "chambre" ? 0.9 : 1.5; // contre-jour de lune : le contour de la pierre et des toits
  lune.position.set(-9, 11, -12);
  return (
    <>
      <M.Monde {...p} />
      <primitive object={lune} />
      {q && <Statue q={q} T={T} />}
      {ou === "matin" && <mesh geometry={geoRelief()} receiveShadow castShadow><meshStandardMaterial color="#EAF0FF" roughness={0.88} /></mesh>}
    </>
  );
};
export const FENETRE = { ...M, Monde };
