/**
 * « Règle n°3 » — la statue, entièrement GRÉÉE : jupe en lathe déformée (genoux, plis), buste, cou, tête (crâne, mâchoire, nez, voile, chignon, plaque de visage
 * à bouche changeante), épaules, bras en deux segments (cinématique inverse, voir rig.ts), mains à quatre doigts articulés et pouce, lueur dorée dans la poitrine.
 * Matériau : pierre vert-de-gris éclairée (Lambert, facettes) avec un nombre CONSTANT de lumières (ambiante, directionnelle, point doré au cœur).
 * Repère : celui de rig.ts (origine = pieds, sur le socle ; +z = devant elle).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { halo } from "../../textures";
import { mel } from "../../maths";
import { texPierre, texVisage } from "./toile";
import { P_STATUE } from "./monde";
import { HAUT_BASSIN_DEBOUT, PIVOT_TETE, EPAULE, decalZ, hautBassin, type Bras, type RigStatue } from "./rig";

const PI = Math.PI;

// ------------------------------------------------------------------ Géométries mémoïsées
const geoCache = new Map<string, THREE.BufferGeometry>();
function memo<T extends THREE.BufferGeometry>(cle: string, f: () => T): T {
  let g = geoCache.get(cle) as T | undefined;
  if (!g) {
    g = f();
    geoCache.set(cle, g);
  }
  return g;
}

/** Jupe : anneau de plis, évasée au sol, genoux en avant quand elle est agenouillée, sommet décalé vers l'avant (bassin). */
function geoJupe(genou: number): THREE.BufferGeometry {
  return memo(`jupe-${Math.round(genou * 60)}`, () => {
    const hb = hautBassin(genou);
    const dz = decalZ(genou);
    const NY = 16;
    const NA = 36;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= NY; j++) {
      const u = j / NY;
      const y = u * hb;
      const evase = 1.05 + (1.15 + 0.7 * genou) * Math.pow(1 - u, 2.3);
      for (let i = 0; i <= NA; i++) {
        const a = (i / NA) * 2 * PI;
        const plis = 1 + 0.05 * Math.sin(8 * a + 2 * u) * (1 - 0.4 * u) + 0.03 * Math.sin(13 * a - 3 * u);
        const r = evase * plis;
        const sx = Math.sin(a);
        const cz = Math.cos(a);
        const ellipse = mel(1.0, 0.76, u);
        let z = r * cz * ellipse + dz * Math.pow(u, 1.1);
        // genoux : le devant de la jupe gonfle vers l'avant
        z += genou * 1.25 * Math.pow(Math.sin(PI * Math.min(1, u * 1.05)), 0.9) * Math.max(0, cz) ** 1.4;
        pos.push(r * sx, y, z);
        uv.push((i / NA) * 3, u * 1.6);
      }
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) {
      const a = j * (NA + 1) + i;
      const b = a + NA + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}

/** Buste (repère buste : origine au bassin) : hanches, taille, poitrine, épaules, base du cou. Section ovale (plus large que profonde). */
function geoBuste(): THREE.BufferGeometry {
  return memo("buste", () => {
    const pts = [[0.98, 0], [0.94, 0.3], [0.84, 0.78], [0.9, 1.2], [1.02, 1.62], [1.14, 2.0], [1.27, 2.34], [1.0, 2.62], [0.5, 2.86], [0.3, 3.05]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 20);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.74);
    g.computeVertexNormals();
    return g;
  });
}
/** Châle / drapé sur les épaules. */
function geoChale(): THREE.BufferGeometry {
  return memo("chale", () => {
    const pts = [[1.36, 2.12], [1.4, 2.34], [1.18, 2.6], [0.62, 2.84], [0.42, 2.78], [0.8, 2.52], [1.14, 2.3], [1.22, 2.1]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 20);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.8);
    g.computeVertexNormals();
    return g;
  });
}
const sphere = (cle: string, w = 14, h = 10) => memo(cle, () => new THREE.SphereGeometry(1, w, h));
const tige = (r0: number, r1: number) => memo(`tige-${r0.toFixed(3)}-${r1.toFixed(3)}`, () => new THREE.CylinderGeometry(r1, r0, 1, 9, 1));
const boite = () => memo("boite", () => new THREE.BoxGeometry(1, 1, 1));
const platSphere = () => memo("plaque", () => new THREE.SphereGeometry(1, 28, 22, PI / 2 - 1.0, 2.0, 0.59, 1.88));
const coiffe = () => memo("coiffe", () => new THREE.SphereGeometry(1, 20, 14, PI / 2 + 1.05, 2 * PI - 2.1, 0, 2.15));
const front = () => memo("front", () => new THREE.SphereGeometry(1, 20, 8, 0, 2 * PI, 0, 0.72));

// ------------------------------------------------------------------ Aides
const dep = (a: V3, b: V3) => new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const Y = new THREE.Vector3(0, 1, 0);
/** Tronc de cône entre deux points. */
const Seg: React.FC<{ a: V3; b: V3; r0: number; r1: number; m: THREE.Material }> = ({ a, b, r0, r1, m }) => {
  const d = dep(a, b);
  const L = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize());
  return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[1, L, 1]} geometry={tige(r0, r1)} material={m} />;
};

const FINGERS: Array<{ x: number; l: [number, number, number]; r: number }> = [
  { x: 0.22, l: [0.27, 0.2, 0.16], r: 0.085 },
  { x: 0.075, l: [0.3, 0.23, 0.17], r: 0.088 },
  { x: -0.075, l: [0.27, 0.21, 0.16], r: 0.082 },
  { x: -0.22, l: [0.21, 0.16, 0.12], r: 0.074 },
];
const ANG = [1.25, 1.35, 1.05];

const Doigt: React.FC<{ x: number; l: [number, number, number]; r: number; c: number; m: THREE.Material }> = ({ x, l, r, c, m }) => (
  <group position={[x, -0.58, 0]} rotation={[-c * ANG[0], 0, 0]}>
    <mesh position={[0, -l[0] / 2, 0]} scale={[r, l[0], r]} geometry={tige(1, 0.88)} material={m} />
    <group position={[0, -l[0], 0]} rotation={[-c * ANG[1], 0, 0]}>
      <mesh position={[0, -l[1] / 2, 0]} scale={[r * 0.9, l[1], r * 0.9]} geometry={tige(1, 0.88)} material={m} />
      <group position={[0, -l[1], 0]} rotation={[-c * ANG[2], 0, 0]}>
        <mesh position={[0, -l[2] / 2, 0]} scale={[r * 0.8, l[2], r * 0.8]} geometry={tige(1, 0.8)} material={m} />
        <mesh position={[0, -l[2], 0]} scale={r * 0.7} geometry={sphere("bout", 8, 6)} material={m} />
      </group>
    </group>
  </group>
);

/** Main : repère du poignet (doigts vers -y, paume vers +z, pouce du côté `cote`). */
const Main: React.FC<{ cote: 1 | -1; doigts: [number, number, number, number, number]; m: THREE.Material }> = ({ cote, doigts, m }) => (
  <group>
    {/* poignet et paume */}
    <mesh position={[0, -0.04, 0]} scale={[0.46, 0.2, 0.34]} geometry={sphere("poignet", 10, 8)} material={m} />
    <mesh position={[0, -0.32, 0.0]} scale={[0.64, 0.6, 0.23]} geometry={boite()} material={m} />
    <mesh position={[0, -0.32, 0.0]} scale={[0.6, 0.64, 0.19]} geometry={boite()} rotation={[0, 0, 0.0]} material={m} />
    {/* doigts : index (du côté du pouce), majeur, annulaire, auriculaire */}
    {FINGERS.map((f, i) => (
      <Doigt key={i} x={cote * f.x} l={f.l} r={f.r} c={doigts[i + 1]} m={m} />
    ))}
    {/* pouce */}
    <group position={[cote * 0.34, -0.14, 0.03]} rotation={[0, 0, cote * 0.55]}>
      <group rotation={[-doigts[0] * 0.7, 0, 0]}>
        <mesh position={[0, -0.14, 0]} scale={[0.1, 0.28, 0.1]} geometry={tige(1, 0.9)} material={m} />
        <group position={[0, -0.28, 0]} rotation={[-doigts[0] * 1.0, 0, 0]}>
          <mesh position={[0, -0.1, 0]} scale={[0.085, 0.2, 0.085]} geometry={tige(1, 0.8)} material={m} />
          <mesh position={[0, -0.2, 0]} scale={0.07} geometry={sphere("bout", 8, 6)} material={m} />
        </group>
      </group>
    </group>
  </group>
);

const BrasStatue: React.FC<{ b: Bras; cote: 1 | -1; doigts: [number, number, number, number, number]; m: THREE.Material }> = ({ b, cote, doigts, m }) => {
  const mt = useMemo(() => b.M.clone(), [b.M]);
  return (
    <group>
      <mesh position={b.epaule} scale={0.46} geometry={sphere("epaule", 12, 9)} material={m} />
      <Seg a={b.epaule} b={b.coude} r0={0.4} r1={0.33} m={m} />
      <mesh position={b.coude} scale={0.35} geometry={sphere("coude", 10, 8)} material={m} />
      <Seg a={b.coude} b={b.poignet} r0={0.34} r1={0.27} m={m} />
      {/* manchette de la robe */}
      <Seg a={[b.coude[0] + (b.poignet[0] - b.coude[0]) * 0.72, b.coude[1] + (b.poignet[1] - b.coude[1]) * 0.72, b.coude[2] + (b.poignet[2] - b.coude[2]) * 0.72]} b={b.poignet} r0={0.36} r1={0.33} m={m} />
      <group matrix={mt} matrixAutoUpdate={false}>
        <Main cote={cote} doigts={doigts} m={m} />
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ Tête
const TeteStatue: React.FC<{ rig: RigStatue; m: THREE.Material; mVoile: THREE.Material; tex: THREE.Texture; or: boolean }> = ({ rig, m, mVoile, tex, or }) => {
  const mt = useMemo(() => rig.Mtete.clone(), [rig.Mtete]);
  const mPlaque = useMemo(() => new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), [tex]);
  return (
    <group matrix={mt} matrixAutoUpdate={false}>
      {/* cou */}
      <mesh position={[0, 0.0, 0]} scale={[0.27, 0.62, 0.27]} geometry={tige(1, 0.92)} material={m} />
      {/* crâne et mâchoire */}
      <mesh position={[0, 0.64, 0]} scale={[0.5, 0.62, 0.56]} geometry={sphere("crane", 22, 16)} material={m} />
      <mesh position={[0, 0.22, 0.12]} scale={[0.37, 0.34, 0.4]} geometry={sphere("machoire", 16, 12)} material={m} />
      {/* nez */}
      <mesh position={[0, 0.52, 0.58]} rotation={[0.28, 0, 0]} scale={[0.1, 0.27, 0.13]} geometry={boite()} material={m} />
      <mesh position={[0, 0.4, 0.62]} scale={[0.13, 0.08, 0.1]} geometry={sphere("narines", 8, 6)} material={m} />
      {/* arcades, pommettes (volumes) */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.22, 0.86, 0.46]} rotation={[0.2, 0, -s * 0.15]} scale={[0.26, 0.07, 0.12]} geometry={boite()} material={m} />
          <mesh position={[s * 0.32, 0.5, 0.42]} scale={[0.17, 0.12, 0.13]} geometry={sphere("pommette", 8, 6)} material={m} />
        </group>
      ))}
      {/* voile / cheveux : coiffe sur le dessus et l'arrière, bandeaux le long du front, chignon */}
      <mesh position={[0, 0.66, -0.04]} scale={[0.545, 0.665, 0.605]} geometry={coiffe()} material={mVoile} />
      <mesh position={[0, 0.66, -0.02]} scale={[0.53, 0.665, 0.59]} geometry={front()} material={mVoile} rotation={[0.28, 0, 0]} />
      <mesh position={[0, 0.5, -0.66]} scale={[0.3, 0.3, 0.26]} geometry={sphere("chignon", 12, 9)} material={mVoile} />
      {/* plaque de visage (yeux, sourcils, bouche) */}
      <mesh position={[0, 0.64, 0]} scale={[0.506, 0.628, 0.567]} geometry={platSphere()} material={mPlaque} renderOrder={6} />
      {or && null}
    </group>
  );
};

// ------------------------------------------------------------------ La statue
export type StatueProps = { rig: RigStatue; T: number; teinte: [number, number, number]; cle: [number, number, number] };

export const Statue: React.FC<StatueProps> = ({ rig, T, teinte, cle }) => {
  const e = rig.etat;
  const pierre = useMemo(() => texPierre(), []);
  const m = useMemo(() => new THREE.MeshLambertMaterial({ map: pierre, flatShading: true }), [pierre]);
  const mVoile = useMemo(() => new THREE.MeshLambertMaterial({ map: pierre, color: "#B7C4BC", flatShading: true }), [pierre]);
  const ouv = Math.max(0, Math.min(5, Math.round(e.bouche)));
  const or = e.yeux > 0.45;
  const tex = texVisage(ouv, or);
  const M = useMemo(() => rig.M.clone(), [rig.M]);
  const jupe = geoJupe(e.genou);
  const tr = e.tremble;
  const dx = Math.sin(T * 43) * 0.018 * tr;
  const dz = Math.sin(T * 37 + 1) * 0.015 * tr;
  const glow = e.lueur;
  const fl = 0.94 + 0.06 * Math.sin(T * 7.3);
  return (
    <group position={[P_STATUE[0] + dx, P_STATUE[1], P_STATUE[2] + dz]}>
      <ambientLight color={new THREE.Color(teinte[0], teinte[1], teinte[2])} intensity={1.0} />
      <directionalLight color={new THREE.Color(cle[0], cle[1], cle[2])} intensity={2.3} position={[-6, 9, 8]} />
      {/* jupe */}
      <mesh geometry={jupe} material={m} />
      {/* buste et ce qui y est accroché */}
      <group matrix={M} matrixAutoUpdate={false}>
        <pointLight color="#FFC24A" intensity={glow * 120} distance={16} decay={1.6} position={[0, 1.55, 1.3]} />
        <mesh geometry={geoBuste()} material={m} />
        <mesh geometry={geoChale()} material={mVoile} />
        <mesh position={[0, 0.92, 0]} scale={[1.0, 0.1, 0.74]} geometry={sphere("ceinture", 18, 6)} material={mVoile} />
        <mesh position={[0, 1.55, 0.7]} scale={[0.38, 0.38, 0.12]} geometry={sphere("cœur", 12, 9)} material={m} />
        {/* lueur dorée dans la poitrine */}
        {glow > 0.01 && (
          <>
            <sprite position={[0, 1.55, 0.95]} scale={[6.2 * glow * fl, 6.2 * glow * fl, 1]} renderOrder={9}>
              <spriteMaterial map={halo()} color="#FFB93A" transparent opacity={0.55 * glow} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
            </sprite>
            <sprite position={[0, 1.55, 1.0]} scale={[2.5 * glow, 2.5 * glow, 1]} renderOrder={10}>
              <spriteMaterial map={halo()} color="#FFF0B8" transparent opacity={0.85 * glow} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
            </sprite>
          </>
        )}
      </group>
      <group matrix={M} matrixAutoUpdate={false}>
        <BrasStatue b={rig.G} cote={1} doigts={e.G.doigts} m={m} />
        <BrasStatue b={rig.D} cote={-1} doigts={e.D.doigts} m={m} />
      </group>
      <TeteStatue rig={rig} m={m} mVoile={mVoile} tex={tex} or={or} />
      {/* yeux dorés : petits halos sur les paupières */}
      {e.yeux > 0.02 &&
        (["paupiereG", "paupiereD"] as const).map((k) => {
          const p = rig.pts[k];
          return (
            <sprite key={k} position={[p[0] - P_STATUE[0], p[1] - P_STATUE[1], p[2] - P_STATUE[2]]} scale={[0.9 * e.yeux, 0.9 * e.yeux, 1]} renderOrder={11}>
              <spriteMaterial map={halo()} color="#FFD25A" transparent opacity={0.95 * e.yeux} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
            </sprite>
          );
        })}
    </group>
  );
};

void [HAUT_BASSIN_DEBOUT, PIVOT_TETE, EPAULE];
