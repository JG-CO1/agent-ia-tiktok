/**
 * « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) — le monde, en mode cinéma.
 * Un supermarché de quartier sans marque (« MARCHÉ DU PONT ») : parking, rayons, chambre froide, rangée de caisses et la caisse 7 au bout ;
 * la colline au-dessus de la ville ; la rue du voisin.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, une lumière à ombres, cinq ponctuelles) — seules positions, couleurs et intensités changent :
 * - la lumière à ombres est le soleil dehors (jour, crépuscule orangé, lune bleue, matin doré, souvenir chaud), et le « plafond de néons » dedans
 *   (presque verticale, blanche le jour, faible et bleutée le soir) ;
 * - la lampe chaude de la caisse 7, la lueur bleue de la chambre froide, un néon d'appoint au-dessus de l'action, la porte et le réverbère du voisin.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { decorFixe, decorVivant } from "./decors";
import { C_, acteurs, caddies, fenetreVoisin, lieu, porteVoisin, type DonneesS, type Lieu } from "./histoire";
import { FROIDE, K, LAMPE7, MAG, PORTE_V, RUE } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { caddie, figure } from "./persos";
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

function cielDe(l: Lieu): Ciel {
  if (l === "rueSoir") return "crepuscule";
  if (l === "rueNuit" || l === "magSoir") return "nuit";
  if (l === "matin") return "matin";
  if (l === "flash") return "flash";
  if (l === "annees") return "crepuscule";
  return "jour";
}

// ================================================================== Lumières
const Lumieres: React.FC<{ d: DonneesS; T: number; cam: V3; look: V3 }> = ({ d, T, cam, look }) => {
  const l = lieu(d, T);
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 12 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, 0, cam[2] + (look[2] - cam[2]) * kf];
  // dedans : la caméra (ou ce qu'elle regarde) est sous le toit du magasin
  const sousToit = foyer[2] < MAG.z1 - 0.3 && foyer[2] > MAG.z0 - 12 && foyer[0] > MAG.x0 && foyer[0] < MAG.x1;
  let dir: V3;
  let coulS: string;
  let iS: number;
  let hemi: { c: string; s: string; i: number };
  let env: number;
  let zone = 22;
  if (l === "magJour" || (l === "parking" && sousToit)) {
    dir = nrm([0.18, 1, 0.3]);
    coulS = "#F4F6FF";
    iS = 1.35;
    hemi = { c: "#F2F2EE", s: "#A8A296", i: 0.85 };
    env = 0.3;
    zone = 16;
  } else if (l === "magSoir") {
    dir = nrm([0.2, 1, 0.25]);
    coulS = "#B8C8E8";
    iS = 0.42;
    hemi = { c: "#6A7496", s: "#2A2830", i: 0.38 };
    env = 0.12;
    zone = 16;
  } else if (l === "annees") {
    dir = nrm([0.2, 1, 0.25]);
    coulS = "#E8ECF6";
    iS = 0.75;
    hemi = { c: "#C8C4BC", s: "#4A4440", i: 0.55 };
    env = 0.18;
    zone = 14;
  } else if (l === "rueSoir") {
    dir = nrm([0.85, 0.16, 0.3]);
    coulS = "#FF9A60";
    iS = 1.15;
    hemi = { c: "#7A6A9A", s: "#3A2E30", i: 0.5 };
    env = 0.12;
  } else if (l === "rueNuit") {
    dir = nrm([-0.4, 0.8, 0.5]);
    coulS = "#8AA4E0";
    iS = 0.4;
    hemi = { c: "#3A4A80", s: "#101218", i: 0.3 };
    env = 0.06;
  } else if (l === "matin") {
    dir = nrm([0.75, 0.3, 0.55]);
    coulS = "#FFD6A0";
    iS = 1.7;
    hemi = { c: "#B8C0D8", s: "#5A4A3C", i: 0.6 };
    env = 0.2;
  } else if (l === "flash") {
    dir = nrm([-0.6, 0.6, 0.6]);
    coulS = "#FFE2B0";
    iS = 1.8;
    hemi = { c: "#DCD2C0", s: "#6A5A48", i: 0.7 };
    env = 0.22;
  } else {
    // parking, colline : plein jour, soleil oblique
    dir = nrm([-0.55, 0.62, 0.55]);
    coulS = "#FFF0D8";
    iS = 2.0;
    hemi = { c: "#C8DAF0", s: "#5A5448", i: 0.65 };
    env = 0.24;
  }
  const pos: V3 = [foyer[0] + dir[0] * 50, foyer[1] + dir[1] * 50, foyer[2] + dir[2] * 50];
  // ponctuelles
  const lampe = l === "magSoir" ? 26 : l === "annees" ? 16 : l === "magJour" ? 4 : 0;
  const froide = l === "magJour" ? 10 : 0;
  const appoint = sousToit || l === "magJour" ? (l === "magSoir" ? 3 : l === "annees" ? 5 : 9) : 0;
  const pv = porteVoisin(d, T);
  const fv = fenetreVoisin(d, T);
  const rue = l === "rueSoir" || l === "rueNuit";
  // réverbère de la rue le plus proche du foyer
  const xr = RUE.x - 24 + Math.max(0, Math.min(4, Math.round((foyer[0] - (RUE.x - 24)) / 12))) * 12;
  return (
    <>
      <AmbianceCine ciel={hemi.c} sol={hemi.s} i={hemi.i} />
      <EnvCine i={env} />
      <SoleilCine pos={xK(pos)} cible={xK(foyer)} couleur={coulS} i={iS} zone={zone * K} portee={120 * K} rayon={2.2} />
      <pointLight position={xK([LAMPE7[0], LAMPE7[1] - 0.4, LAMPE7[2]])} color="#FFC27A" intensity={lampe * K2} distance={9 * K} decay={2} />
      <pointLight position={xK([FROIDE.x, 2.9, -42])} color="#9CCBFF" intensity={froide * K2} distance={12 * K} decay={2} />
      <pointLight position={xK([foyer[0], 5.6, foyer[2]])} color={l === "magSoir" ? "#B8C8E8" : "#F4F6FF"} intensity={appoint * K2} distance={14 * K} decay={2} />
      <pointLight position={xK(rue ? [PORTE_V[0], 2.2, PORTE_V[2] + 0.9] : LOIN)} color="#FFC884" intensity={rue ? (10 * pv + 3 * fv) * K2 : 0} distance={9 * K} decay={2} />
      <pointLight position={xK(rue ? [xr, 4.8, 4.0] : LOIN)} color="#FFD49A" intensity={rue ? (l === "rueNuit" ? 16 : 6) * K2 : 0} distance={14 * K} decay={2} />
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
export const MondeSupermarche: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = C_({ data });
  const T = frame / 30;
  const cam = sK(e.cam.pos as V3);
  const look = sK(e.cam.look as V3);
  const fixe = useMemo(() => decorFixe(), []);
  const vivant = useMemo(() => decorVivant(d, T, cam), [d, T, cam]);
  const figures = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T)) figure(L, a);
    for (const c of caddies(d, T)) caddie(L, c);
    return L;
  }, [d, T]);
  return (
    <>
      <Dome q={cielDe(lieu(d, T))} cam={e.cam.pos as V3} />
      <Lumieres d={d} T={T} cam={cam} look={look} />
      <group scale={K}>
        <Dessin l={fixe} />
        <Dessin l={vivant} />
        <Dessin l={figures} />
      </group>
    </>
  );
};

export const cielSupermarche = (e?: EtatConte) => e?.ciel ?? "#808890";
