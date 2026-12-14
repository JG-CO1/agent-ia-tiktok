/**
 * « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) — le monde, en mode cinéma.
 * Un vieux cimetière de colline au-dessus d'un village, à l'automne : portail et arche de fer, allées de gravier, tombes à cloches, chapelle au centre.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, une lumière à ombres, une lampe torche, cinq ponctuelles) — seules positions et intensités changent :
 * - la lumière à ombres est le soleil bas d'automne (S1–S3), qui baisse et rougit dans le montage de S4, devient la lune (S4 nuit → S7), puis le soleil
 *   rose de l'aube (S8) ;
 * - la lampe torche du narrateur (S4 nuit → S7) et son cône de lumière dans la brume ;
 * - les deux vitraux de la chapelle, la lanterne du fossoyeur, la lueur de la cloche qui sonne, la lanterne de tombe la plus proche.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import { Faisceau, type EtatConte } from "../lib";
import { decorFixe, decorVivant } from "./decors";
import { C_, SON, acteurs, aube, cloche, lampeTorche, lanterneFos, periode, pivotCloche, porteChapelle, soir, type DonneesC } from "./histoire";
import { CHAP, K, LANTERNES, LUNE } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure } from "./persos";
import { mel, type V3 } from "./poses";
import { texCiel, texHaloOr, type Ciel } from "./toile";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const K2 = K * K;
/** unités du monde → rendu, et retour */
const xK = (v: V3): V3 => [v[0] * K, v[1] * K, v[2] * K];
const sK = (v: V3): V3 => [v[0] / K, v[1] / K, v[2] / K];
const melC = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString();

/** Quel ciel peindre. */
function cielDe(d: DonneesC, T: number): Ciel {
  const p = periode(d, T);
  if (p === "jour") return "jour";
  if (p === "nuit") return "nuit";
  if (p === "aube") return "aube";
  const s = soir(d, T);
  return s < 0.5 ? "soir1" : s < 0.8 ? "soir2" : "soir3";
}

// ================================================================== Lampe torche (projecteur sans ombres)
const Torche: React.FC<{ p: V3; dir: V3; i: number }> = ({ p, dir, i }) => {
  const l = useMemo(() => new THREE.SpotLight(), []);
  useLayoutEffect(() => {
    l.position.set(...p);
    l.target.position.set(p[0] + dir[0] * 10, p[1] + dir[1] * 10, p[2] + dir[2] * 10);
    l.target.updateMatrixWorld();
    l.color.set("#FFE9C4");
    l.intensity = i;
    l.angle = 0.36;
    l.penumbra = 0.65;
    l.distance = 26;
    l.decay = 1.4;
    l.castShadow = false;
  }, [l, p[0], p[1], p[2], dir[0], dir[1], dir[2], i]);
  return (
    <>
      <primitive object={l} />
      <primitive object={l.target} />
    </>
  );
};

// ================================================================== Lumières
/** Lumières : tout est calculé dans les unités du monde (cam, look en unités du monde), puis placé ×K (positions, portées ; intensités ×K²). */
const Lumieres: React.FC<{ d: DonneesC; T: number; cam: V3; look: V3 }> = ({ d, T, cam, look }) => {
  const per = periode(d, T);
  const s = soir(d, T);
  const ab = aube(d, T);
  // foyer des ombres : vers où regarde la caméra, à 16 u au plus
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 16 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, 0, cam[2] + (look[2] - cam[2]) * kf];
  let dir: V3;
  let coulS: string;
  let iS: number;
  let hemi: { c: string; s: string; i: number };
  let env: number;
  if (per === "nuit") {
    dir = nrm([-0.45, 0.75, -0.55]);
    coulS = "#9AB2EE";
    iS = 0.62;
    hemi = { c: "#4C62A0", s: "#12141C", i: 0.34 };
    env = 0.07;
  } else if (per === "aube") {
    dir = nrm([0.85, mel(0.18, 0.4, ab), 0.25]);
    coulS = melC("#FFA88A", "#FFE0B8", ab);
    iS = mel(0.7, 1.6, ab);
    hemi = { c: melC("#8A86B8", "#F2D2C4", ab), s: "#4A3E3A", i: mel(0.32, 0.55, ab) };
    env = mel(0.1, 0.2, ab);
  } else {
    // jour d'automne : soleil bas à l'ouest ; le soir le couche et le rougit
    dir = nrm([-0.75, mel(0.5, 0.12, s), mel(0.35, 0.5, s)]);
    coulS = melC("#FFE0B0", "#FF8A52", s / 0.9);
    iS = mel(1.75, 0.55, s);
    hemi = { c: melC("#C6CEDA", "#6A6290", s), s: melC("#5A4A38", "#241C20", s), i: mel(0.55, 0.32, s) };
    env = mel(0.22, 0.1, s);
  }
  const pos: V3 = [foyer[0] + dir[0] * 50, dir[1] * 50, foyer[2] + dir[2] * 50];
  const nuit = per === "nuit";
  const vit = nuit ? 1 : per === "soir" ? 0.35 * s : 0;
  // torche
  const lt = lampeTorche(d, T);
  // lanterne du fossoyeur
  const lf = lanterneFos(d, T);
  // la cloche qui sonne le plus fort
  let cl: { p: V3; v: number } = { p: [0, -50, 0], v: 0 };
  for (const id of new Set(SON(d).map((u) => u.id))) {
    const c = cloche(d, T, id);
    if (c.vive > cl.v) cl = { p: pivotCloche(id), v: c.vive };
  }
  // lanterne de tombe la plus proche du foyer
  let ln = LANTERNES[0];
  for (const q of LANTERNES) if (Math.hypot(q[0] - foyer[0], q[2] - foyer[2]) < Math.hypot(ln[0] - foyer[0], ln[2] - foyer[2])) ln = q;
  const porte = porteChapelle(d, T);
  return (
    <>
      <AmbianceCine ciel={hemi.c} sol={hemi.s} i={hemi.i} />
      <EnvCine i={env} />
      <SoleilCine pos={xK(pos)} cible={xK(foyer)} couleur={coulS} i={iS} zone={24 * K} portee={120 * K} rayon={nuit ? 3.2 : 2.4} />
      <Torche p={xK(lt.p)} dir={lt.dir} i={lt.on * 70 * K2} />
      <pointLight position={xK([0, 3.6, CHAP.z1 + 1.4])} color="#FFB870" intensity={22 * vit * K2} distance={12 * K} decay={2} />
      <pointLight position={xK([1.6, 2.2, CHAP.z0 - 1.6])} color="#FFB870" intensity={(14 * vit + 36 * porte * (nuit ? 1 : 0.4)) * K2} distance={12 * K} decay={2} />
      <pointLight position={xK(lf ?? [0, -50, 0])} color="#FFC47A" intensity={lf ? 16 * K2 : 0} distance={10 * K} decay={2} />
      <pointLight position={xK([cl.p[0], cl.p[1] + 0.4, cl.p[2] + 0.6])} color="#FFD27A" intensity={(nuit ? 14 : 5) * cl.v * K2} distance={7 * K} decay={2} />
      <pointLight position={xK([ln[0], ln[1] + 0.2, ln[2] + 0.4])} color="#FFC870" intensity={(nuit ? 7 : per === "soir" ? 3 * s : 0) * K2} distance={7 * K} decay={2} />
    </>
  );
};

// ================================================================== Ciel (dôme qui suit la caméra) et lune
const Dome: React.FC<{ q: Ciel; cam: V3; nuit: boolean }> = ({ q, cam, nuit }) => {
  const tex = texCiel(q);
  const dl = nrm([LUNE[0], LUNE[1], LUNE[2]]);
  return (
    <group position={cam}>
      <mesh renderOrder={-10}>
        <sphereGeometry args={[600, 48, 24]} />
        <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
      </mesh>
      {nuit && (
        <>
          <mesh position={[dl[0] * 520, dl[1] * 520, dl[2] * 520]} renderOrder={-9} onUpdate={(m) => m.lookAt(0, 0, 0)}>
            <circleGeometry args={[16, 40]} />
            <meshBasicMaterial color="#F2F4FF" fog={false} depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh position={[dl[0] * 530, dl[1] * 530, dl[2] * 530]} renderOrder={-9} onUpdate={(m) => m.lookAt(0, 0, 0)}>
            <planeGeometry args={[120, 120]} />
            <meshBasicMaterial map={texHaloOr()} color="#9AB0FF" transparent opacity={0.35} blending={THREE.AdditiveBlending} fog={false} depthWrite={false} toneMapped={false} />
          </mesh>
        </>
      )}
    </group>
  );
};

// ================================================================== Le monde
export const MondeCimetiere: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = C_({ data });
  const T = frame / 30;
  // la caméra des plans est en unités du rendu ; le monde est écrit en unités du monde (÷K)
  const cam = sK(e.cam.pos as V3);
  const look = sK(e.cam.look as V3);
  const fixe = useMemo(() => decorFixe(), []);
  const vivant = useMemo(() => decorVivant(d, T, cam), [d, T, cam]);
  const figures = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T)) figure(L, a);
    return L;
  }, [d, T]);
  const lt = lampeTorche(d, T);
  return (
    <>
      <Dome q={cielDe(d, T)} cam={e.cam.pos as V3} nuit={periode(d, T) === "nuit"} />
      <Lumieres d={d} T={T} cam={cam} look={look} />
      <group scale={K}>
        <Dessin l={fixe} />
        <Dessin l={vivant} />
        <Dessin l={figures} />
        {lt.on > 0.05 && <Faisceau p={lt.p} dir={lt.dir} long={7} rayon={1.9} c="#FFE6B8" o={0.05 * lt.on} />}
      </group>
    </>
  );
};

export const cielCimetiere = (e?: EtatConte) => e?.ciel ?? "#8C94A4";
