/**
 * « Règle n°22 » (fenetre) — LA STATUE à l'écran : pierre gris-vert à grain, fissures ramifiées, mousse dans les plis, neige sur la tête et les épaules, yeux
 * d'ambre qui bougent sous de vraies paupières de pierre, mains à cinq doigts articulés. La matière est collée à la position de REPOS : elle ne glisse jamais.
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { tr, type M4, type V3 } from "../fleurs/poses";
import { AVANT, BRAS, OEIL, R_OEIL, rig, type BrasR, type PoseS } from "./rig";
import { PHAL, geoAvant, geoChale, geoChignon, geoCorsage, geoManche, geoOeil, geoPaume, geoPaupiere, geoPhalange, geoPied, geoRobe, geoTete, texIris, texPierre } from "./sculpture";

type Reg = { /** neige 0..1 */ neige: number; /** inclinaison minimale (normale vers le haut) */ seuil: number; /** la neige ne tient qu'au-dessus de cette hauteur de repos */ bas: number; mousse: number; clair?: string; sombre?: string; ech?: number };
type MatS = THREE.MeshStandardMaterial & { reg: Record<string, { value: unknown }> };
function pierre(r: Reg, dbl = false): MatS {
  const m = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.84, metalness: 0, side: dbl ? THREE.DoubleSide : THREE.FrontSide }) as MatS;
  m.reg = { uT: { value: texPierre() }, uNeige: { value: r.neige }, uSeuil: { value: r.seuil }, uBas: { value: r.bas }, uMousse: { value: r.mousse }, uClair: { value: new THREE.Color(r.clair ?? "#C6CFC6") }, uSombre: { value: new THREE.Color(r.sombre ?? "#7E8F8A") }, uEch: { value: r.ech ?? 0.17 }, uOr: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.reg);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aP; attribute vec3 aN; attribute float aC; varying vec3 vRP; varying vec3 vRN; varying float vCr; varying vec3 vMN;")
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvRP = aP; vRN = aN; vCr = aC; vMN = normalize(mat3(modelMatrix) * objectNormal);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D uT; uniform float uNeige, uSeuil, uBas, uMousse, uEch, uOr; uniform vec3 uClair, uSombre; varying vec3 vRP; varying vec3 vRN; varying float vCr; varying vec3 vMN;
vec3 triP(vec3 p, vec3 b) { return texture2D(uT, p.zy).rgb * b.x + texture2D(uT, p.xz + 0.37).rgb * b.y + texture2D(uT, p.xy + 0.71).rgb * b.z; }
vec3 bosseP(vec3 sp, vec3 sn, vec2 dh) { vec3 X = dFdx(sp), Y = dFdy(sp), A = cross(Y, sn), B = cross(sn, X); float det = dot(X, A); return normalize(abs(det) * sn - sign(det) * (dh.x * A + dh.y * B)); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
vec3 bl = pow(abs(normalize(vRN)), vec3(5.0)); bl /= (bl.x + bl.y + bl.z);
vec3 tG = triP(vRP * uEch, bl), tF = triP(vRP * uEch * 4.3 + 0.19, bl);
float ton = clamp(tG.r * 0.55 + tF.r * 0.45, 0.0, 1.0), fente = tG.g, creuxP = clamp(vCr, 0.0, 1.0);
vec3 roche = mix(uSombre, uClair, smoothstep(0.22, 0.78, ton));
roche = mix(roche, uSombre * 0.42, creuxP * 0.72);
float vert = smoothstep(0.62, 0.95, tG.b * 0.75 + creuxP * 0.3 + uMousse) * (0.55 + 0.45 * tF.b);
roche = mix(roche, vec3(0.16, 0.235, 0.075), vert * 0.62);
roche = mix(roche, vec3(0.035, 0.05, 0.05), clamp(fente, 0.0, 1.0) * 0.82);
float blanc = smoothstep(uSeuil, uSeuil + 0.16, vMN.y + (tG.r - 0.5) * 0.42 + (tF.r - 0.5) * 0.1) * uNeige * smoothstep(uBas - 0.12, uBas + 0.12, vRP.y + (tG.r - 0.5) * 0.5);
diffuseColor.rgb = mix(roche, vec3(0.86, 0.91, 1.0), blanc);
float hautP = (ton * 0.055 - fente * 0.06) * (1.0 - blanc) + tF.r * 0.02;`)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = bosseP(-vViewPosition, normal, vec2(dFdx(hautP), dFdy(hautP)));")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.62, 0.2) * uOr * (0.5 + 0.8 * fente);");
  };
  m.customProgramCacheKey = () => "pierre-fenetre";
  return m;
}
const mats = new Map<string, THREE.Material>();
const M = (c: string, f: () => THREE.Material) => { let m = mats.get(c); if (!m) mats.set(c, (m = f())); return m; };
const TETE = () => M("tete", () => pierre({ neige: 1, seuil: 0.42, bas: 1.08, mousse: -0.12, ech: 0.2 }));
const CORPS = () => M("corps", () => pierre({ neige: 1, seuil: 0.62, bas: 2.4, mousse: 0.02 }, true));
const CHALE = () => M("chale", () => pierre({ neige: 1, seuil: 0.55, bas: -9, mousse: 0.02, clair: "#CFD6CC", sombre: "#869690" }, true));
const ROBE = () => M("robe", () => pierre({ neige: 0.6, seuil: 0.8, bas: -9, mousse: 0.1 }, true));
const BRASM = () => M("bras", () => pierre({ neige: 0.8, seuil: 0.72, bas: -9, mousse: -0.02 }, true));
const MAIN = () => M("main", () => pierre({ neige: 0, seuil: 2, bas: 9, mousse: -0.1, ech: 0.24 }));
const PAUP = () => M("paup", () => pierre({ neige: 0, seuil: 2, bas: 9, mousse: -0.25, ech: 0.26 }, true));

const Piece: React.FC<{ g: THREE.BufferGeometry; m: M4; mat: THREE.Material; ombre?: boolean }> = ({ g, m, mat, ombre = true }) => {
  const r = useRef<THREE.Mesh>(null);
  useLayoutEffect(() => { const o = r.current; if (o) { o.matrixAutoUpdate = false; o.matrix.copy(m); o.matrixWorldNeedsUpdate = true; } });
  return <mesh ref={r} geometry={g} material={mat} castShadow={ombre} receiveShadow frustumCulled={false} />;
};
const DISQUE = new THREE.CylinderGeometry(0.36, 0.4, 0.14, 40);
const LUEUR = new THREE.SphereGeometry(1, 16, 12);
function Main({ b, c, plis, mat }: { b: BrasR; c: 1 | -1; plis: number[]; mat: THREE.Material }) {
  const L: Array<{ g: THREE.BufferGeometry; m: M4 }> = [{ g: geoPaume(), m: c > 0 ? b.main : b.main.clone().multiply(new THREE.Matrix4().makeRotationY(0)) }];
  PHAL.forEach((f, i) => {
    const q = plis[i + 1] ?? 0.2;
    let N = tr(b.main, [c * f.x, f.y, 0], [-q * 1.25, 0, c * f.ec * (1 - q)]);
    f.l.forEach((l, k) => { L.push({ g: geoPhalange(l, f.r * (1 - 0.07 * k), k === 2), m: N }); N = tr(N, [0, -l, 0], [-q * (k ? 1.0 : 1.5), 0, 0]); });
  });
  const q = plis[0] ?? 0.2;
  let N = tr(b.main, [c * 0.36, -0.24, 0.08], [-0.35 - q * 0.75, c * -0.5, c * (0.95 - 0.75 * q)]);
  [0.42, 0.4, 0.3].forEach((l, k) => { L.push({ g: geoPhalange(l, 0.185 - 0.014 * k, k === 2), m: N }); N = tr(N, [0, -l, 0], [-0.12 - q * 0.6, 0, c * -0.12]); });
  return <>{L.map((p, i) => <Piece key={i} g={p.g} m={p.m} mat={mat} />)}</>;
}
/** La statue entière (ou son buste) dans la pose donnée. */
export const Statue: React.FC<{ q: PoseS; T: number }> = ({ q, T }) => {
  const r = useMemo(() => rig(q), [q]);
  const robe = useRef<THREE.BufferGeometry>(undefined), pau = useRef<Array<THREE.BufferGeometry | undefined>>([]);
  const gR = useMemo(() => { if (q.buste) return null; robe.current = geoRobe(r, T, robe.current); return robe.current; }, [r, T, q.buste]);
  const f = q.paup ?? 0.12, gr = q.grand ?? 0, so = q.sourire ?? 0;
  const P = useMemo(() => [[1, true], [1, false], [-1, true], [-1, false]].map(([c, h], i) => (pau.current[i] = geoPaupiere(h as boolean, f, gr, so, c as 1 | -1, pau.current[i]))), [f, gr, so]);
  const iris = M("iris", () => new THREE.MeshStandardMaterial({ map: texIris(), roughness: 0.32, metalness: 0, emissive: "#FFFFFF", emissiveMap: texIris(), emissiveIntensity: 0.3 })) as THREE.MeshStandardMaterial;
  const eclat = M("eclat", () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.6, 1.8) }));
  const or = M("or", () => new THREE.MeshStandardMaterial({ color: "#C9A35A", roughness: 0.4, metalness: 0.6, emissive: "#FFB040", emissiveIntensity: 0 })) as THREE.MeshStandardMaterial;
  iris.emissiveIntensity = 0.22 + 0.35 * (q.lueur ?? 0);
  or.emissiveIntensity = 0.12 + 0.75 * (q.lueur ?? 0);
  (MAIN() as MatS).reg.uOr.value = 0.32 * (q.lueur ?? 0);
  const orbite = (c: 1 | -1) => tr(r.tete, [c * OEIL[0], OEIL[1], OEIL[2]]);
  const reflet = (c: 1 | -1): M4 => { const d: V3 = [-0.3, 0.32, 0.9], l = Math.hypot(...d); return tr(orbite(c), [(d[0] / l) * R_OEIL, (d[1] / l) * R_OEIL, (d[2] / l) * R_OEIL], [0, 0, 0], 0.052); };
  const reflet2 = (c: 1 | -1): M4 => tr(orbite(c), [0.12 * R_OEIL * 2, -0.26 * R_OEIL, 0.94 * R_OEIL], [0, 0, 0], 0.024);
  return (
    <>
      <Piece g={geoTete(so, q.moue ?? 0)} m={r.tete} mat={TETE()} />
      <Piece g={geoChignon()} m={tr(r.tete, [0, 0.62, -1.42], [-0.35, 0, 0], 1.12)} mat={TETE()} />
      {([1, -1] as const).map((c, i) => (
        <React.Fragment key={c}>
          <Piece g={geoOeil()} m={c > 0 ? r.oeilG : r.oeilD} mat={iris} ombre={false} />
          <Piece g={P[i * 2]} m={orbite(c)} mat={PAUP()} />
          <Piece g={P[i * 2 + 1]} m={orbite(c)} mat={PAUP()} />
          {f < 0.55 && <Piece g={LUEUR} m={reflet(c)} mat={eclat} ombre={false} />}
          {f < 0.45 && <Piece g={LUEUR} m={reflet2(c)} mat={eclat} ombre={false} />}
        </React.Fragment>
      ))}
      <Piece g={geoCorsage()} m={r.torse} mat={CORPS()} />
      <Piece g={geoChale()} m={r.torse} mat={CHALE()} />
      <Piece g={DISQUE} m={tr(r.torse, [0, 2.86, 1.34], [Math.PI / 2 - 0.12, 0, 0])} mat={or} />
      {([[1, r.g], [-1, r.d]] as Array<[1 | -1, BrasR]>).map(([c, b]) => (
        <React.Fragment key={c}>
          <Piece g={geoManche(BRAS)} m={b.epaule} mat={BRASM()} />
          <Piece g={geoAvant(AVANT)} m={b.coude} mat={BRASM()} />
          <Main b={b} c={c} plis={(c > 0 ? q.mg : q.md)?.doigts ?? [0.12, 0.16, 0.2, 0.24, 0.3]} mat={MAIN()} />
        </React.Fragment>
      ))}
      {gR && <Piece g={gR} m={r.racine} mat={ROBE()} />}
      {!q.buste && <><Piece g={geoPied()} m={r.pg} mat={BRASM()} /><Piece g={geoPied()} m={tr(r.pd, [0, 0, 0], [0, 0, 0])} mat={BRASM()} /></>}
    </>
  );
};
