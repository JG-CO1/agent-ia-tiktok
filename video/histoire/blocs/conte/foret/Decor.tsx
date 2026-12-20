/**
 * « Dans cette forêt, il est interdit de parler à voix haute » (foret, lot 31 A) — le monde, en mode cinéma.
 * La forêt (arbres fixes + arbres proches qui ondulent), le sol (grille colorée : sentiers de terre, clairière herbue, sous-bois moussu,
 * feuilles mortes en automne), le ruisseau, le hameau, la clairière du grand chêne (tronc à ÉCORCE noueuse, la CROIX ROUGE peinte qui épouse
 * le tronc), le ciel (dôme qui suit la caméra) et la lune la nuit.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, le soleil ou la lune à ombres, trois ponctuelles, un liseré, un projecteur) — seules
 * positions, couleurs et intensités changent selon l'ambiance (matin doré, jour, soir orangé, gris, nuit bleue, passé d'automne, aube rose).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { NOMMES, SOLEIL, foretFiltree, foretFixe, foretVivante, torcheBout } from "./decors";
import { C_, acteurs, ambiance, croix, lampeSol, type Amb, type DonneesF } from "./histoire";
import { C, R_CLAIR, dClairiere, dSentier, lisiere, solY, xS, type V3 } from "./monde";
import { Dessin, Fantomes, liste, type Bt } from "./objets";
import { figure } from "./persos";
import { texCiel, texCroix, texEcorce, texLune, type Ecorce } from "./toile";

const LOIN: V3 = [0, -200, 0];
const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
type Lum = { coul: string; i: number; hemi: [string, string, number]; env: number; app: [string, number]; lis: [string, number] };
const LUM: Record<Amb, Lum> = {
  matin: { coul: "#FFD090", i: 2.3, hemi: ["#9AB8D8", "#3A4428", 0.8], env: 0.18, app: ["#FFE4C8", 1.3], lis: ["#FFE0A8", 0.9] },
  jour: { coul: "#FFF0D8", i: 2.4, hemi: ["#A8C8E8", "#3A4A2A", 0.85], env: 0.2, app: ["#FFF0E0", 1.1], lis: ["#FFF4E0", 0.7] },
  soir: { coul: "#FF9A50", i: 1.9, hemi: ["#B89AA8", "#2A2630", 0.62], env: 0.14, app: ["#FFD0A8", 1.3], lis: ["#FFB070", 1.0] },
  gris: { coul: "#C2CAD2", i: 0.75, hemi: ["#A2ACB6", "#3A4038", 1.05], env: 0.2, app: ["#E8ECF2", 1.2], lis: ["#C8D4E0", 0.5] },
  nuit: { coul: "#9AB4F0", i: 0.9, hemi: ["#3A5290", "#0C1020", 0.9], env: 0.08, app: ["#C8D6FF", 2.4], lis: ["#8AB0FF", 1.0] },
  passe: { coul: "#FFC070", i: 2.2, hemi: ["#C8A880", "#4A3A22", 0.78], env: 0.18, app: ["#FFE0B8", 1.3], lis: ["#FFC890", 0.9] },
  aube: { coul: "#FFB8A0", i: 1.7, hemi: ["#C8A8C8", "#3A3638", 0.75], env: 0.16, app: ["#FFE0D8", 1.3], lis: ["#FFC8B8", 0.9] },
};

// ================================================================== Lumières
const Lumieres: React.FC<{ d: DonneesF; T: number; cam: V3; look: V3 }> = ({ d, T, cam, look }) => {
  const amb = ambiance(d, T);
  const L = LUM[amb];
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 14 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, look[1] * kf + cam[1] * (1 - kf), cam[2] + (look[2] - cam[2]) * kf];
  const dir = SOLEIL[amb];
  const pos: V3 = [foyer[0] + dir[0] * 60, foyer[1] + dir[1] * 60, foyer[2] + dir[2] * 60];
  // appoint (près de la caméra, un peu au-dessus) pour lire les visages
  const kA = Math.min(0.45, 2.6 / Math.max(1e-3, dl));
  const app: V3 = [cam[0] + (look[0] - cam[0]) * kA, cam[1] + (look[1] - cam[1]) * kA + 0.9, cam[2] + (look[2] - cam[2]) * kA];
  const fw = nrm([look[0] - cam[0], 0, look[2] - cam[2]]);
  const lisP: V3 = [look[0] + fw[0] * 9, look[1] + 14, look[2] + fw[2] * 9];
  // la lampe torche (S6) : projecteur depuis le bout de la lampe ; la lampe posée par terre
  const torche = acteurs(d, T).find((a) => a.allumee && (a.tient ?? []).includes("torche"));
  const tb = torche ? torcheBout(torche) : null;
  const ls = lampeSol(d, T);
  const spot = useMemo(() => {
    const s = new THREE.SpotLight();
    s.castShadow = false;
    s.decay = 1.2;
    s.distance = 22;
    s.angle = 0.42;
    s.penumbra = 0.6;
    s.color.set("#FFF2D8");
    return s;
  }, []);
  const rim = useMemo(() => {
    const r = new THREE.DirectionalLight();
    r.castShadow = false;
    return r;
  }, []);
  // la fenêtre de la maison (soir, gris) : lueur chaude intérieure ; la lampe par terre la nuit
  let acc = { p: LOIN, c: "#FFC070", i: 0, dd: 10 };
  if (ls) acc = { p: [ls.p[0] + ls.dir[0] * 0.8, ls.p[1] + 0.6, ls.p[2] + ls.dir[2] * 0.8], c: "#FFF0D0", i: 5, dd: 7 };
  else if ((amb === "soir" || amb === "gris") && foyer[2] > 40) acc = { p: [8.4, 2.0, 53.2], c: "#FFC070", i: 9, dd: 9 };
  useLayoutEffect(() => {
    if (tb) {
      spot.position.set(...tb.p);
      spot.target.position.set(tb.p[0] + tb.dir[0] * 6, tb.p[1] + tb.dir[1] * 6, tb.p[2] + tb.dir[2] * 6);
      spot.intensity = 9;
    } else spot.intensity = 0;
    spot.target.updateMatrixWorld();
    rim.position.set(...lisP);
    rim.target.position.set(look[0], look[1], look[2]);
    rim.target.updateMatrixWorld();
    rim.color.set(L.lis[0]);
    rim.intensity = dl < 40 ? L.lis[1] : 0;
  });
  return (
    <>
      <AmbianceCine ciel={L.hemi[0]} sol={L.hemi[1]} i={L.hemi[2]} />
      <EnvCine i={L.env} />
      <SoleilCine pos={pos} cible={foyer} couleur={L.coul} i={L.i} zone={24} portee={160} rayon={2.4} />
      <pointLight position={app} color={L.app[0]} intensity={L.app[1]} distance={7} decay={2} />
      <pointLight position={acc.p} color={acc.c} intensity={acc.i} distance={acc.dd} decay={2} />
      <primitive object={rim} />
      <primitive object={rim.target} />
      <primitive object={spot} />
      <primitive object={spot.target} />
    </>
  );
};

// ================================================================== Le sol (grille colorée, calculée une fois par saison)
const X0 = -110;
const X1 = 110;
const Z0 = -170;
const Z1 = 120;
const PAS = 1;
const TMP = new THREE.Color();
const COLS = {
  mousse: new THREE.Color("#3A4A24"),
  litiere: new THREE.Color("#5A4A30"),
  litiereA: new THREE.Color("#9A5A24"),
  terre: new THREE.Color("#9A7E58"),
  herbe: new THREE.Color("#5E8E3A"),
  herbeA: new THREE.Color("#9A8A3E"),
  pre: new THREE.Color("#6E9E44"),
  lit: new THREE.Color("#4A4A40"),
};
function couleurSol(x: number, z: number, aut: boolean, out: THREE.Color): void {
  const n = 0.5 + 0.25 * Math.sin(x * 0.7 + Math.sin(z * 0.31) * 2) + 0.25 * Math.sin(z * 0.9 + Math.sin(x * 0.43) * 2);
  out.copy(COLS.mousse).lerp(aut ? COLS.litiereA : COLS.litiere, n * (aut ? 0.9 : 0.7));
  const dc = dClairiere(x, z);
  if (dc < R_CLAIR + 4) out.lerp(aut ? COLS.herbeA : COLS.herbe, Math.min(1, (R_CLAIR + 4 - dc) / 4) * (0.75 + 0.25 * n));
  const zl = lisiere(x);
  if (z > zl - 3) out.lerp(COLS.pre, Math.min(1, (z - zl + 3) / 5) * (0.8 + 0.2 * n));
  const ds = dSentier(x, z);
  if (ds < 1.9) out.lerp(COLS.terre, Math.min(1, (1.9 - ds) / 0.7) * (0.85 + 0.15 * n));
  const dr = Math.abs(x - xS(z));
  if (dr < 1.5) out.lerp(COLS.lit, Math.min(1, (1.5 - dr) / 0.5));
}
const memoSol = new Map<boolean, THREE.BufferGeometry>();
function geoSol(aut: boolean): THREE.BufferGeometry {
  let g = memoSol.get(aut);
  if (g) return g;
  const nx = Math.round((X1 - X0) / PAS);
  const nz = Math.round((Z1 - Z0) / PAS);
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3);
  const col = new Float32Array((nx + 1) * (nz + 1) * 3);
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = X0 + i * PAS;
      const z = Z0 + j * PAS;
      const n = j * (nx + 1) + i;
      pos[n * 3] = x;
      pos[n * 3 + 1] = solY(x, z);
      pos[n * 3 + 2] = z;
      couleurSol(x, z, aut, TMP);
      col[n * 3] = TMP.r;
      col[n * 3 + 1] = TMP.g;
      col[n * 3 + 2] = TMP.b;
    }
  const idx: number[] = [];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
    }
  g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  memoSol.set(aut, g);
  return g;
}
let MAT_SOL: THREE.MeshStandardMaterial | null = null;
const Sol: React.FC<{ aut: boolean }> = ({ aut }) => {
  const mat = (MAT_SOL ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }));
  return <mesh geometry={geoSol(aut)} material={mat} receiveShadow frustumCulled={false} />;
};
/** Plaine lointaine (au-delà de la grille). */
const Plaine: React.FC<{ c: string }> = ({ c }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} receiveShadow>
    <planeGeometry args={[1600, 1600]} />
    <meshStandardMaterial color={c} roughness={1} />
  </mesh>
);

// ================================================================== Le ruisseau
let GEO_EAU: THREE.BufferGeometry | null = null;
function geoEau(): THREE.BufferGeometry {
  if (GEO_EAU) return GEO_EAU;
  const pos: number[] = [];
  const idx: number[] = [];
  let n = 0;
  for (let z = Z0; z <= Z1; z += 0.8) {
    const x = xS(z);
    pos.push(x - 1.15, -0.32, z, x + 1.15, -0.32, z);
    if (n > 0) {
      const a = (n - 1) * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    n++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  GEO_EAU = g;
  return g;
}
const Ruisseau: React.FC<{ amb: Amb }> = ({ amb }) => (
  <mesh geometry={geoEau()} receiveShadow>
    <meshStandardMaterial color={amb === "nuit" ? "#1A2A44" : amb === "gris" ? "#5A6A72" : "#4A7A8A"} roughness={0.12} metalness={0.2} side={THREE.DoubleSide} />
  </mesh>
);

// ================================================================== Troncs à écorce (le chêne, les arbres nommés) ; la croix rouge
const texRep = new Map<string, THREE.Texture>();
function ecorce(q: Ecorce, ru: number, rv: number): THREE.Texture {
  const cle = `${q}|${ru}|${rv}`;
  let t = texRep.get(cle);
  if (!t) {
    t = texEcorce(q).clone();
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(ru, rv);
    t.anisotropy = 8;
    t.needsUpdate = true;
    texRep.set(cle, t);
  }
  return t;
}
/** Le rayon du tronc du chêne à la hauteur y (évasé au pied). */
export const rChene = (y: number) => (y < 1.0 ? 2.35 - 0.6 * y : 1.75 - 0.075 * (y - 1.0));
const H_CHENE = 9.0;
const Tronc: React.FC<{ p: V3; r0: number; r1: number; h: number; q: Ecorce; y0?: number; ru: number; rv: number; teinte?: string }> = ({ p, r0, r1, h, q, y0 = 0, ru, rv, teinte = "#FFFFFF" }) => (
  <mesh position={[p[0], p[1] + y0 + h / 2, p[2]]} castShadow receiveShadow>
    <cylinderGeometry args={[r1, r0, h, 40, 1, true]} />
    <meshStandardMaterial map={ecorce(q, ru, rv)} color={teinte} roughness={0.92} metalness={0} />
  </mesh>
);
const Chene: React.FC<{ d: DonneesF; T: number; amb: Amb }> = ({ d, T, amb }) => {
  const cx = croix(d, T);
  const y0 = 2.3;
  const y1 = 3.85;
  const ra = rChene(y0) + 0.035;
  const rb = rChene(y1) + 0.035;
  const larg = 1.6;
  const th = larg / ((ra + rb) / 2);
  const teinte = amb === "passe" ? "#FFE8D0" : "#FFFFFF";
  // nervures de l'écorce (relief), placées une fois
  const nerv = useMemo(() => {
    const out: Array<{ a: number; y: number; h: number; w: number }> = [];
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * 2 * Math.PI + 0.05 * Math.sin(i * 7.3);
      out.push({ a, y: 0.6 + 1.2 * Math.abs(Math.sin(i * 3.1)), h: 3 + 4 * Math.abs(Math.sin(i * 1.7)), w: 0.1 + 0.08 * Math.abs(Math.sin(i * 5.3)) });
    }
    return out;
  }, []);
  return (
    <group>
      <Tronc p={C} r0={2.35} r1={1.75} h={1.0} q="chene" ru={5} rv={0.25} teinte={teinte} />
      <Tronc p={C} r0={1.75} r1={rChene(H_CHENE)} h={H_CHENE - 1.0} y0={1.0} q="chene" ru={4} rv={2.2} teinte={teinte} />
      {nerv.map((n, i) => {
        // ne pas couvrir la croix (devant, entre y0 et y1)
        const devant = Math.abs(Math.atan2(Math.sin(n.a), Math.cos(n.a))) < th / 2 + 0.06 && n.y < y1 && n.y + n.h > y0;
        const h = devant ? Math.max(0.2, y0 - 0.05 - n.y) : n.h;
        const yc = n.y + h / 2;
        const r = rChene(yc) + 0.02;
        return (
          <mesh key={i} position={[C[0] + Math.sin(n.a) * r, yc, C[2] + Math.cos(n.a) * r]} rotation={[0, n.a, 0]} castShadow>
            <boxGeometry args={[n.w * 2.2, h, n.w]} />
            <meshStandardMaterial color={i % 3 ? "#3E3022" : "#5A4836"} roughness={0.95} />
          </mesh>
        );
      })}
      {cx.k > 0 && (
        <mesh position={[C[0], y0 + (y1 - y0) / 2, C[2]]}>
          <cylinderGeometry args={[rb, ra, y1 - y0, 24, 1, true, -th / 2, th]} />
          <meshStandardMaterial map={texCroix(cx.k, cx.e)} transparent alphaTest={0.02} depthWrite={false} roughness={0.7} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      )}
    </group>
  );
};

// ================================================================== Ciel (dôme qui suit la caméra) et lune
const Dome: React.FC<{ q: Amb; cam: V3 }> = ({ q, cam }) => (
  <group position={cam}>
    <mesh renderOrder={-10}>
      <sphereGeometry args={[900, 48, 24]} />
      <meshBasicMaterial map={texCiel(q)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);
const Lune: React.FC<{ cam: V3 }> = ({ cam }) => {
  const u = SOLEIL.nuit;
  const D = 600;
  const p: V3 = [cam[0] + u[0] * D, cam[1] + u[1] * D, cam[2] + u[2] * D];
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...p), new THREE.Vector3(...cam), new THREE.Vector3(0, 1, 0)));
  return (
    <mesh position={p} quaternion={q} renderOrder={-9}>
      <planeGeometry args={[46, 46]} />
      <meshBasicMaterial map={texLune()} transparent fog={false} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
  );
};

// ================================================================== Le monde
const PLAINE: Record<Amb, string> = { matin: "#3A4A26", jour: "#3E4E28", soir: "#3A4026", gris: "#3E4636", nuit: "#10141C", passe: "#6A4A26", aube: "#3A4230" };
export const MondeForet: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = C_({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const amb = ambiance(d, T);
  const aut = amb === "passe";
  const fixe = foretFixe(aut);
  const viv = useMemo(() => foretVivante(d, T, cam, look), [d, T, cam, look]);
  const bois = useMemo(() => foretFiltree(aut, cam, look), [aut, cam, look]);
  const [gens, fant] = useMemo(() => {
    const P = liste();
    const Fa: Bt[] = [];
    for (const a of acteurs(d, T)) figure(P, a, Fa);
    return [P, Fa];
  }, [d, T]);
  return (
    <>
      <Dome q={amb} cam={cam} />
      {amb === "nuit" && <Lune cam={cam} />}
      <Lumieres d={d} T={T} cam={cam} look={look} />
      <Plaine c={PLAINE[amb]} />
      <Sol aut={aut} />
      <Ruisseau amb={amb} />
      <Chene d={d} T={T} amb={amb} />
      {NOMMES.map((n, i) => (
        <Tronc key={i} p={n.p} r0={n.r * 1.06} r1={n.r * 0.9} h={n.h * (n.q === "sapin" ? 0.4 : n.q === "bouleau" ? 0.62 : 0.55)} q={n.q} ru={Math.max(1, Math.round(n.r * 3))} rv={n.h / 5} />
      ))}
      <Dessin l={fixe} />
      <Dessin l={bois} />
      <Dessin l={viv} />
      <Dessin l={gens} />
      <Fantomes l={fant} />
    </>
  );
};

export const cielForet = (e?: EtatConte) => e?.ciel ?? "#7A8A70";
