/**
 * « La voix du télésiège n°9 » (telesiege, lot 32 A) — le monde, en mode cinéma.
 * La montagne (grille colorée : neige, piste damée, rochers ; la combe sous la ligne), les sommets lointains (cônes facettés enneigés), la
 * ligne du 9 et ses sièges, les gares, la cabane de contrôle, le village, les sapins, le ciel (dôme qui suit la caméra), le soleil couchant
 * et la lune.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, le soleil ou la lune à ombres, quatre ponctuelles — appoint visage, ampoule de la
 * cabane, voyant rouge, lampe de gare —, un liseré) ; seules positions, couleurs et intensités changent selon l'ambiance.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { AMPOULE, LAMPE_ROUGE, MONTAGNES, SOLEIL, decorFixe, decorVivant, foretFiltree, nuitee } from "./decors";
import { C_, acteurs, ambiance, microAllume, type Amb, type DonneesT } from "./histoire";
import { CAB, PISTE, T_COMBE, XL, ZB, masquePiste, solY, tLigne, type V3 } from "./monde";
import { Dessin, liste } from "./objets";
import { figure } from "./persos";
import { texCiel, texLune, texSoleil } from "./toile";

const LOIN: V3 = [0, -300, 0];
type Lum = { coul: string; i: number; hemi: [string, string, number]; env: number; app: [string, number]; lis: [string, number] };
const LUM: Record<Amb, Lum> = {
  couchant: { coul: "#FFA060", i: 2.5, hemi: ["#A898C8", "#4A4058", 0.75], env: 0.18, app: ["#FFD8B8", 1.4], lis: ["#FFB070", 1.2] },
  souvenir: { coul: "#D8E0EA", i: 1.0, hemi: ["#A8B4C4", "#5A6070", 1.05], env: 0.2, app: ["#E8ECF2", 1.2], lis: ["#C8D4E0", 0.5] },
  rose: { coul: "#FFB4A0", i: 2.0, hemi: ["#B8A8D0", "#504860", 0.8], env: 0.18, app: ["#FFE0D8", 1.3], lis: ["#FFC0B0", 1.0] },
  brume: { coul: "#B8C4D8", i: 0.6, hemi: ["#7A88A0", "#343E52", 0.95], env: 0.14, app: ["#DDE6F2", 1.5], lis: ["#AAC0DA", 0.6] },
  cabane: { coul: "#8AA8E8", i: 0.5, hemi: ["#2E3E66", "#0C1220", 0.5], env: 0.08, app: ["#FFE2C0", 1.1], lis: ["#8AB0FF", 0.7] },
  nuit: { coul: "#9AB4F0", i: 0.75, hemi: ["#33497F", "#0A0E1C", 0.55], env: 0.07, app: ["#C8D6FF", 1.5], lis: ["#8AB0FF", 1.0] },
};

// ================================================================== Lumières
const Lumieres: React.FC<{ d: DonneesT; T: number; cam: V3; look: V3 }> = ({ d, T, cam, look }) => {
  const amb = ambiance(d, T);
  const L = LUM[amb];
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 16 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, cam[1] + (look[1] - cam[1]) * kf, cam[2] + (look[2] - cam[2]) * kf];
  const dir = SOLEIL[amb];
  const pos: V3 = [foyer[0] + dir[0] * 70, foyer[1] + dir[1] * 70, foyer[2] + dir[2] * 70];
  const kA = Math.min(0.45, 2.6 / Math.max(1e-3, dl));
  const app: V3 = [cam[0] + (look[0] - cam[0]) * kA, cam[1] + (look[1] - cam[1]) * kA + 0.9, cam[2] + (look[2] - cam[2]) * kA];
  const fw = [look[0] - cam[0], look[2] - cam[2]];
  const nf = Math.hypot(fw[0], fw[1]) || 1;
  const lisP: V3 = [look[0] + (fw[0] / nf) * 9, look[1] + 14, look[2] + (fw[1] / nf) * 9];
  const presCab = Math.hypot(cam[0] - CAB[0], cam[2] - CAB[2]) < 40 && cam[1] > 40;
  const nuit = nuitee(amb);
  const bulbe = presCab && (nuit || amb === "brume") ? 4.5 : 0;
  const rouge = presCab && microAllume(d, T) ? 2.4 : 0;
  // la lampe de la gare du bas (la nuit, quand on est en bas)
  const gare = (nuit || amb === "brume") && cam[1] < 25 && Math.hypot(cam[0], cam[2] - ZB) < 60 ? 6 : 0;
  const rim = useMemo(() => {
    const r = new THREE.DirectionalLight();
    r.castShadow = false;
    return r;
  }, []);
  useLayoutEffect(() => {
    rim.position.set(...lisP);
    rim.target.position.set(look[0], look[1], look[2]);
    rim.target.updateMatrixWorld();
    rim.color.set(L.lis[0]);
    rim.intensity = dl < 60 ? L.lis[1] : 0;
  });
  return (
    <>
      <AmbianceCine ciel={L.hemi[0]} sol={L.hemi[1]} i={L.hemi[2]} />
      <EnvCine i={L.env} />
      <SoleilCine pos={pos} cible={foyer} couleur={L.coul} i={L.i} zone={28} portee={190} rayon={2.4} />
      <pointLight position={app} color={L.app[0]} intensity={L.app[1]} distance={8} decay={2} />
      <pointLight position={bulbe ? AMPOULE : LOIN} color="#FFC478" intensity={bulbe} distance={10} decay={1.6} />
      <pointLight position={rouge ? [LAMPE_ROUGE[0] + 0.5, LAMPE_ROUGE[1], LAMPE_ROUGE[2]] : LOIN} color="#FF3A2A" intensity={rouge} distance={3.2} decay={2} />
      <pointLight position={gare ? [0, 6.2, ZB - 1] : LOIN} color="#FFE0B0" intensity={gare} distance={16} decay={1.6} />
      <primitive object={rim} />
      <primitive object={rim.target} />
    </>
  );
};

// ================================================================== Le sol (grille colorée, calculée une fois)
const X0 = -220;
const X1 = 220;
const Z0 = -340;
const Z1 = 170;
const PAS = 2;
const TMP = new THREE.Color();
const COLS = {
  neige: new THREE.Color("#EEF2F8"),
  neigeB: new THREE.Color("#D8E2F0"),
  piste: new THREE.Color("#F6F8FA"),
  roc: new THREE.Color("#6A6E76"),
  rocF: new THREE.Color("#4A4E56"),
  chemin: new THREE.Color("#C8CCD4"),
};
function couleurSol(x: number, z: number, out: THREE.Color): void {
  const n = 0.5 + 0.25 * Math.sin(x * 0.21 + Math.sin(z * 0.13) * 2) + 0.25 * Math.sin(z * 0.17 + Math.sin(x * 0.09) * 2);
  out.copy(COLS.neige).lerp(COLS.neigeB, n * 0.7);
  // la piste damée (stries)
  const t = tLigne(z);
  if (t > 0.02 && t < 0.92) {
    const mp = masquePiste(x);
    if (mp > 0) out.lerp(Math.sin(z * 2.2) > 0.6 ? COLS.neigeB : COLS.piste, mp * 0.8);
  }
  // pentes raides : rocher
  const e = 1.2;
  const gx = (solY(x + e, z) - solY(x - e, z)) / (2 * e);
  const gz = (solY(x, z + e) - solY(x, z - e)) / (2 * e);
  const pente = Math.hypot(gx, gz);
  if (pente > 0.75) out.lerp(n > 0.5 ? COLS.roc : COLS.rocF, Math.min(0.85, (pente - 0.75) * 2.2));
  // la combe : parois rocheuses
  if (Math.abs(t - T_COMBE) < 0.06 && Math.abs(x) < 30 && pente > 0.45) out.lerp(COLS.rocF, Math.min(0.7, (pente - 0.45) * 2));
  // le chemin de la gare
  if (z > ZB + 3 && z < 40 && Math.abs(x + 0.5 * Math.sin(z * 0.1)) < 2.2) out.lerp(COLS.chemin, 0.6);
}
let GEO_SOL: THREE.BufferGeometry | null = null;
function geoSol(): THREE.BufferGeometry {
  if (GEO_SOL) return GEO_SOL;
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
      couleurSol(x, z, TMP);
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
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  GEO_SOL = g;
  return g;
}
let MAT_SOL: THREE.MeshStandardMaterial | null = null;
const Sol: React.FC = () => {
  const mat = (MAT_SOL ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 }));
  return <mesh geometry={geoSol()} material={mat} receiveShadow frustumCulled={false} />;
};
const Plaine: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -12, 0]} receiveShadow>
    <planeGeometry args={[2400, 2400]} />
    <meshStandardMaterial color="#DCE4EE" roughness={1} />
  </mesh>
);

// ================================================================== Sommets lointains
const GEO_MONT = new THREE.ConeGeometry(1, 1, 7, 1);
let MAT_ROC: THREE.MeshStandardMaterial | null = null;
let MAT_CIME: THREE.MeshStandardMaterial | null = null;
const Montagnes: React.FC = () => {
  const roc = (MAT_ROC ??= new THREE.MeshStandardMaterial({ color: "#5A6070", roughness: 0.95, flatShading: true }));
  const cime = (MAT_CIME ??= new THREE.MeshStandardMaterial({ color: "#F2F5FA", roughness: 0.85, flatShading: true }));
  return (
    <>
      {MONTAGNES.map((m, i) => {
        const hs = m.h * m.neige;
        return (
          <group key={i} position={m.p} rotation={[0, m.ry, 0]}>
            <mesh geometry={GEO_MONT} material={roc} position={[0, m.h / 2, 0]} scale={[m.r, m.h, m.r]} />
            <mesh geometry={GEO_MONT} material={cime} position={[0, m.h - hs / 2 + 0.6, 0]} scale={[m.r * m.neige * 1.04, hs, m.r * m.neige * 1.04]} />
          </group>
        );
      })}
    </>
  );
};

// ================================================================== Ciel, soleil, lune
const Dome: React.FC<{ q: Amb; cam: V3 }> = ({ q, cam }) => (
  <group position={cam}>
    <mesh renderOrder={-10}>
      <sphereGeometry args={[900, 48, 24]} />
      <meshBasicMaterial map={texCiel(q)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);
const Astre: React.FC<{ cam: V3; u: V3; tex: THREE.Texture; taille: number; force: number }> = ({ cam, u, tex, taille, force }) => {
  const D = 620;
  const p: V3 = [cam[0] + u[0] * D, cam[1] + u[1] * D, cam[2] + u[2] * D];
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...p), new THREE.Vector3(...cam), new THREE.Vector3(0, 1, 0)));
  return (
    <mesh position={p} quaternion={q} renderOrder={-9}>
      <planeGeometry args={[taille, taille]} />
      <meshBasicMaterial map={tex} transparent opacity={force} fog={false} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
  );
};

// ================================================================== Le monde
export const MondeTelesiege: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = C_({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const amb = ambiance(d, T);
  const nuit = nuitee(amb);
  const fixe = decorFixe(nuit);
  const bois = useMemo(() => foretFiltree(cam, look), [cam, look]);
  const viv = useMemo(() => decorVivant(d, T, cam, look), [d, T, cam, look]);
  const gens = useMemo(() => {
    const P = liste();
    for (const a of acteurs(d, T)) {
      const dc = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
      if (dc > 160) continue;
      figure(P, a, dc < 45);
    }
    return P;
  }, [d, T, cam]);
  return (
    <>
      <Dome q={amb} cam={cam} />
      {(amb === "couchant" || amb === "rose") && <Astre cam={cam} u={SOLEIL[amb]} tex={texSoleil()} taille={amb === "couchant" ? 90 : 70} force={1} />}
      {nuit && <Astre cam={cam} u={SOLEIL[amb]} tex={texLune()} taille={40} force={1} />}
      <Lumieres d={d} T={T} cam={cam} look={look} />
      <Plaine />
      <Montagnes />
      <Sol />
      <Dessin l={fixe} />
      <Dessin l={bois} />
      <Dessin l={viv} />
      <Dessin l={gens} />
    </>
  );
};

export const cielTelesiege = (e?: EtatConte) => e?.ciel ?? "#808890";
void PISTE;
void XL;
