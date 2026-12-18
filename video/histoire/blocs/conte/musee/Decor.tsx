/**
 * « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) — le monde, en mode cinéma.
 * Un musée sans marque (« MUSÉE DES BATTEMENTS ») : le hall (verrière, damier, la borne), la grande salle des cœurs (des milliers de vitrines sur
 * trois niveaux, la 214 sur son socle), la galerie de nuit (tapis rouge, porte de service), le parvis et le couloir d'hôpital (souvenir sépia).
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, une lumière à ombres, cinq ponctuelles) — seules positions, couleurs et intensités changent :
 * - la lumière à ombres : le soleil par la verrière du hall, le jour gris-bleu par la verrière de la salle, la lune la nuit, le soleil doré du souvenir ;
 * - le projecteur de la 214, la lueur rouge des cœurs autour de l'action, la torche du narrateur, celle de la gardienne, un accent
 *   (alarme rouge, borne cyan, fenêtre de l'hôpital, poitrine qui bat).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { decorFixe, decorVivant } from "./decors";
import { C_, acteur, acteurs, alarme, annee, borneOn, faisceaux, gyro, intensite, lieu, lueurPoitrine, poitrine, pouls214, spot214, type DonneesM, type Lieu } from "./histoire";
import { BORNE, COUVEUSE, K, V214 } from "./monde";
import { DessinV, liste, type Liste } from "./objets";
import { figure } from "./persos";
import type { V3 } from "./poses";
import { texCiel, type Ciel } from "./toile";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const K2 = K * K;
const xK = (v: V3): V3 => [v[0] * K, v[1] * K, v[2] * K];
const sK = (v: V3): V3 => [v[0] / K, v[1] / K, v[2] / K];
const LOIN: V3 = [0, -60, 0];

function cielDe(d: DonneesM, l: Lieu, T: number): Ciel {
  if (l === "hall" || l === "salleJour") return "jour";
  if (l === "facade" || l === "hopital") return "flash";
  if (l === "annees") {
    const a = annee(d, T);
    return a === 0 ? "neige" : a === 1 ? "pluie" : "nuit";
  }
  return "nuit";
}

// ================================================================== Lumières
const Lumieres: React.FC<{ d: DonneesM; T: number; cam: V3; look: V3 }> = ({ d, T, cam, look }) => {
  const l = lieu(d, T);
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 12 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, 0, cam[2] + (look[2] - cam[2]) * kf];
  let dir: V3;
  let coulS: string;
  let iS: number;
  let hemi: { c: string; s: string; i: number };
  let env: number;
  let zone = 22;
  if (l === "hall") {
    dir = nrm([0.35, 1, 0.45]);
    coulS = "#FFF2DC";
    iS = 1.9;
    hemi = { c: "#E8ECF2", s: "#8A8070", i: 0.6 };
    env = 0.26;
    zone = 20;
  } else if (l === "salleJour") {
    dir = nrm([0.12, 1, 0.1]);
    coulS = "#DCE6FF";
    iS = 0.55;
    hemi = { c: "#B0A8B8", s: "#4A2A30", i: 0.62 };
    env = 0.2;
    zone = 26;
  } else if (l === "galerie") {
    dir = nrm([-0.75, 0.6, 0.15]);
    coulS = "#9AB4F0";
    iS = 0.5;
    hemi = { c: "#3A4878", s: "#1A1018", i: 0.55 };
    env = 0.12;
    zone = 16;
  } else if (l === "salleNuit" || l === "annees") {
    dir = nrm([-0.32, 1, 0.12]);
    coulS = l === "annees" && annee(d, T) === 0 ? "#DCE8FF" : "#9AB0F0";
    iS = l === "annees" ? 0.45 : 0.38;
    hemi = { c: "#3A4680", s: "#2A1018", i: 0.4 };
    env = 0.1;
    zone = 26;
  } else if (l === "facade") {
    dir = nrm([-0.7, 0.45, 0.6]);
    coulS = "#FFE2B0";
    iS = 2.0;
    hemi = { c: "#DCD2C0", s: "#6A5A48", i: 0.7 };
    env = 0.24;
  } else {
    // hôpital (souvenir) : lumière des fenêtres, douce
    dir = nrm([0.25, 0.5, 0.85]);
    coulS = "#FFE6C0";
    iS = 1.1;
    hemi = { c: "#E8E0D0", s: "#8A7A68", i: 0.7 };
    env = 0.22;
    zone = 16;
  }
  const pos: V3 = [foyer[0] + dir[0] * 50, foyer[1] + dir[1] * 50, foyer[2] + dir[2] * 50];
  const salle = l === "salleJour" || l === "salleNuit" || l === "annees";
  // 1. le projecteur de la 214
  const sp = salle ? spot214(d, T) : 0;
  // 2. la lueur rouge des cœurs autour de l'action
  const rouge = salle ? (l === "salleJour" ? 9 : 11) * intensite(d, T) : 0;
  // 3–4. les torches
  const fs = faisceaux(d, T);
  const torche = (i: number): { p: V3; i: number } => {
    const f = fs[i];
    if (!f) return { p: LOIN, i: 0 };
    // à 1,4 u devant la torche, jamais au ras du sol (sinon tache brûlée sur le dallage)
    return { p: [f.o[0] + f.dir[0] * 1.0, Math.max(1.2, f.o[1] + f.dir[1] * 1.0 + 0.6), f.o[2] + f.dir[2] * 1.0], i: 0.7 };
  };
  const tA = torche(0);
  const tB = torche(1);
  // 5. l'accent
  let acc: { p: V3; c: string; i: number; dd: number } = { p: LOIN, c: "#FFFFFF", i: 0, dd: 10 };
  if (l === "hall") {
    const a = alarme(d, T);
    const b = borneOn(d, T);
    if (a > 0.05) acc = { p: [BORNE[0] + 1.5, 5.5, BORNE[2] - 2], c: "#FF2A20", i: 26 * a * (0.25 + 0.75 * gyro(T)), dd: 22 };
    else if (b > 0.05) acc = { p: [BORNE[0], 1.9, BORNE[2] + 0.6], c: "#7AE8FF", i: 4 * b, dd: 6 };
  } else if (l === "hopital") acc = { p: [COUVEUSE[0] - 1.5, 2.4, 0], c: "#FFD9A0", i: 8, dd: 10 };
  else if (l === "salleNuit") {
    const k = lueurPoitrine(d, T);
    const n = k > 0 ? acteur(d, T, "nar") : undefined;
    if (n) {
      const p = poitrine(n);
      acc = { p: [p[0], p[1], p[2] + 0.5], c: "#FF4050", i: k * (1.2 + 2.6 * pouls214(T)), dd: 4 };
    }
  }
  return (
    <>
      <AmbianceCine ciel={hemi.c} sol={hemi.s} i={hemi.i} />
      <EnvCine i={env} />
      <SoleilCine pos={xK(pos)} cible={xK(foyer)} couleur={coulS} i={iS} zone={zone * K} portee={120 * K} rayon={2.2} />
      <pointLight position={xK(sp > 0 ? [V214[0], 6.6, V214[2] + 0.4] : LOIN)} color="#FFF0DA" intensity={sp * (l === "salleJour" ? 22 : 30) * K2} distance={12 * K} decay={2} />
      <pointLight position={xK(salle ? [foyer[0] * 0.6, 4.5, foyer[2]] : LOIN)} color="#FF3A50" intensity={rouge * K2} distance={24 * K} decay={2} />
      <pointLight position={xK(tA.p)} color="#FFF2D8" intensity={tA.i * K2} distance={8 * K} decay={2} />
      <pointLight position={xK(tB.p)} color="#FFF2D8" intensity={tB.i * K2} distance={8 * K} decay={2} />
      <pointLight position={xK(acc.p)} color={acc.c} intensity={acc.i * K2} distance={acc.dd * K} decay={2} />
    </>
  );
};

// ================================================================== Ciel (dôme qui suit la caméra)
const Dome: React.FC<{ q: Ciel; cam: V3 }> = ({ q, cam }) => (
  <group position={cam}>
    <mesh renderOrder={-10}>
      <sphereGeometry args={[600, 48, 24]} />
      <meshBasicMaterial map={texCiel(q)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);

// ================================================================== Le monde
export const MondeMusee: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = C_({ data });
  const T = frame / 30;
  const cam = sK(e.cam.pos as V3);
  const look = sK(e.cam.look as V3);
  const fixe = useMemo(() => decorFixe(), []);
  const vivant = useMemo(() => decorVivant(d, T, cam), [d, T, cam]);
  const figures = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T)) figure(L, a);
    return L;
  }, [d, T]);
  return (
    <>
      <Dome q={cielDe(d, lieu(d, T), T)} cam={e.cam.pos as V3} />
      <Lumieres d={d} T={T} cam={cam} look={look} />
      <group scale={K}>
        <DessinV l={fixe} />
        <DessinV l={vivant} />
        <DessinV l={{ ...figures, v: [] }} />
      </group>
    </>
  );
};

export const cielMusee = (e?: EtatConte) => e?.ciel ?? "#808890";
