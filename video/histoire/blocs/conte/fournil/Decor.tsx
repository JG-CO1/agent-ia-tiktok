/**
 * « Au pain d'hier » (fournil-souvenirs) — composant 3D : le monde de l'atelier (def.ts) et, à part, deux familles de gens :
 *  - les gens DES SOUVENIRS (`or`) : une matière de mie éclairée, qui rayonne un peu et s'efface sur les bords (transparence rasante) ; une passe de profondeur d'abord, on ne voit jamais l'intérieur ;
 *  - Romane d'un soir à l'autre (`soir`) : le fondu se fait grain par grain, l'un prend exactement la place que l'autre laisse (jamais de transparence, jamais de clignotement).
 */
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { liste, type Bt } from "../atelier/dessin";
import { personnage } from "../atelier/persos";
import { creerMonde } from "../atelier/Scene";
import type { EtatConte } from "../lib";
import { hier, type ActF } from "./acteurs";
import { DEF } from "./def";
import type { Donnees } from "./histoire";

const GEO = { b: new THREE.BoxGeometry(1, 1, 1), c: new THREE.CylinderGeometry(0.5, 0.5, 1, 20), s: new THREE.SphereGeometry(0.5, 18, 12), p: new THREE.PlaneGeometry(1, 1) };
/** Matière dorée : pleine de face, transparente quand la surface fuit le regard ; un liseré chaud. */
function matiereOr(map?: THREE.Texture): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ map: map ?? null, transparent: true, opacity: 1, depthWrite: false, roughness: 0.7 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "float bord = abs(dot(normalize(normal), normalize(vViewPosition)));\n diffuseColor.a *= mix(0.3, 0.96, smoothstep(0.05, 0.72, bord));\n outgoingLight = outgoingLight * 0.92 + diffuseColor.rgb * vec3(0.34, 0.25, 0.12) + vec3(1.0, 0.66, 0.22) * pow(1.0 - bord, 2.5) * 0.55;\n#include <opaque_fragment>"); };
  m.customProgramCacheKey = () => `fournil-or-${map ? 1 : 0}`;
  return m;
}
/** Fondu par grains : `k` = part visible ; `envers` = complément exact. */
function matiereGrain(u: { value: number }, envers: boolean, map?: THREE.Texture): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ map: map ?? null, roughness: 0.8 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uK = u;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n uniform float uK; float grain(vec2 p){ p = floor(p / 2.0); return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }").replace("void main() {", `void main() {\n if (${envers ? "grain(gl_FragCoord.xy) < uK" : "grain(gl_FragCoord.xy) >= uK"}) discard;`);
  };
  m.customProgramCacheKey = () => `fournil-grain-${envers ? 1 : 0}-${map ? 1 : 0}`;
  return m;
}
const lot = (l: Bt[], g: THREE.BufferGeometry, m: THREE.Material, ordre: number, teinte: boolean, hors: boolean): THREE.InstancedMesh => {
  const q = new THREE.InstancedMesh(g, m, Math.max(1, l.length)), c = new THREE.Color();
  l.forEach((x, i) => { q.setMatrixAt(i, x.m); if (teinte) { c.set(x.c); if (x.k === "lum") c.multiplyScalar(x.lum ?? 1.4); q.setColorAt(i, c); } });
  q.count = l.length; q.frustumCulled = false; q.renderOrder = ordre; if (hors) q.userData.horsProfondeur = true; else { q.castShadow = true; q.receiveShadow = true; }
  return q;
};
const Gens: React.FC<{ l: ActF[]; T: number }> = ({ l, T }) => {
  const objets = useMemo(() => {
    const R: THREE.Object3D[] = [], mats: THREE.Material[] = [], garde = <M extends THREE.Material>(m: M): M => { mats.push(m); return m; };
    const plan = (m: THREE.Material, M: THREE.Matrix4, ordre: number, hors: boolean): void => { const q = new THREE.Mesh(GEO.p, m); q.matrixAutoUpdate = false; q.matrix.copy(M); q.renderOrder = ordre; q.frustumCulled = false; if (hors) q.userData.horsProfondeur = true; R.push(q); };
    const or = l.filter((a) => a.or);
    if (or.length) {
      const L = liste(); for (const a of or) personnage(L, a, T);
      const prof = garde(new THREE.MeshBasicMaterial({ colorWrite: false })), mat = garde(matiereOr());
      for (const n of ["b", "c", "s"] as const) if (L[n].length) R.push(lot(L[n], GEO[n], prof, 40, false, true), lot(L[n], GEO[n], mat, 41, true, true));
      for (const q of L.p) plan(garde(matiereOr(q.tex)), q.m, 42, true);
    }
    for (const a of l) if (a.soir !== undefined) {
      const L = liste(), u = { value: a.soir }, env = !!a.envers; personnage(L, a, T); const mat = garde(matiereGrain(u, env));
      for (const n of ["b", "c", "s"] as const) if (L[n].length) R.push(lot(L[n], GEO[n], mat, 0, true, false));
      for (const q of L.p) plan(garde(matiereGrain(u, env, q.tex)), q.m, 1, false);
    }
    return { R, mats };
  }, [l, T]);
  useEffect(() => () => { for (const o of objets.R) if (o instanceof THREE.InstancedMesh) o.dispose(); for (const m of objets.mats) m.dispose(); }, [objets]);
  return <>{objets.R.map((o, i) => <primitive key={i} object={o} />)}</>;
};
const special = (a: ActF): boolean => !!a.or || a.soir !== undefined;
/** Le monde de l'atelier, sans ces gens-là : ils sont dessinés à part. */
const M = creerMonde({ ...DEF, acteurs: (d: Donnees, T: number) => (DEF.acteurs(d, T) as ActF[]).filter((a) => !special(a)) });
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => {
  const d = p.data as Donnees, T = p.frame / 30, l = useMemo(() => [...(DEF.acteurs(d, T) as ActF[]).filter(special), ...hier(d, T)], [d, T]);
  return <><M.Monde {...p} />{l.length > 0 && <Gens l={l} T={T} />}</>;
};
export const FOURNIL = { Monde, ciel: M.ciel };
