/**
 * « Au pain d'hier » (fournil-souvenirs) — composant 3D : le monde de l'atelier (def.ts) et, à part, deux familles de gens :
 *  - les gens DES SOUVENIRS (`or`) : une matière de mie éclairée, qui rayonne un peu et s'efface sur les bords (transparence rasante) ; une passe de profondeur d'abord, on ne voit jamais l'intérieur ;
 *  - Romane d'un soir à l'autre (`soir`) : le fondu se fait grain par grain, l'un prend exactement la place que l'autre laisse (jamais de transparence, jamais de clignotement).
 */
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Dessin, liste, type Bt } from "../atelier/dessin";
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
/** Fondu par grains : la matière de l'atelier elle-même (même maille, mêmes bords ronds), trouée grain par grain. `envers` = complément exact de l'autre. */
const UK = { value: 1 }, GRAINS = new WeakMap<THREE.Material, [THREE.Material?, THREE.Material?]>();
function enGrains(m: THREE.Material, envers: boolean): THREE.Material {
  if (m.userData.grain === envers) return m;
  const deja = GRAINS.get(m) ?? []; GRAINS.set(m, deja as [THREE.Material?, THREE.Material?]); const n = envers ? 1 : 0; if (deja[n]) return deja[n]!;
  const c = m.clone(), avant = m.onBeforeCompile, cle = m.customProgramCacheKey.bind(m)(); c.userData = { ...m.userData, grain: envers }; if (m.defines) c.defines = { ...m.defines };
  c.onBeforeCompile = (s, r) => { avant.call(m, s, r); s.uniforms.uK = UK; s.fragmentShader = s.fragmentShader.replace("void main() {", `uniform float uK;\nfloat grain(vec2 p){ p = floor(p / 2.0); return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }\nvoid main() {\n if (${envers ? "grain(gl_FragCoord.xy) < uK" : "grain(gl_FragCoord.xy) >= uK"}) discard;`); };
  c.customProgramCacheKey = () => `${cle}|grain-${n}`; deja[n] = c; return c;
}
/** Une Romane d'un soir : `soir` = part visible. Celle qui domine porte l'ombre, l'autre n'en reçoit pas (elles sont au même endroit). */
const Soir: React.FC<{ a: ActF; T: number }> = ({ a, T }) => {
  const g = useRef<THREE.Group>(null), l = useMemo(() => { const L = liste(); personnage(L, a, T); return L; }, [a, T]), k = a.soir ?? 1, forte = a.envers ? k < 0.5 : k >= 0.5;
  useLayoutEffect(() => {
    UK.value = k;
    g.current?.traverse((o) => { const q = o as THREE.Mesh; if (!q.isMesh) return; const m = q.material as THREE.Material; if (m.userData.grain === undefined) q.userData.ombre = q.castShadow; if (m.userData.grain !== !!a.envers) q.material = enGrains(m, !!a.envers); q.castShadow = forte && !!q.userData.ombre; q.receiveShadow = forte; });
  });
  return <group ref={g}><Dessin l={l} /></group>;
};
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
  return <><M.Monde {...p} />{l.some((a) => a.or) && <Gens l={l} T={T} />}{l.filter((a) => a.soir !== undefined).map((a) => <Soir key={a.envers ? "hier" : "soir"} a={a} T={T} />)}</>;
};
export const FOURNIL = { Monde, ciel: M.ciel };
