/**
 * Lieu « baseball » — décor dynamique : ciel de jour, soleil, nuages, tableau de score, grillage du pare-balles, balle, poussière de course, personnages.
 * Ambiance (e.ambiance) : « jour » (défaut).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { Teinte } from "../../../../avatar";
import { Lueur, Zone, Ciel, type DonneesConte, type EtatConte } from "../../../lib";
import { construireBase, TABLEAU_Z } from "./monde";
import { CielDeg, PI, Persos, PointsFn, alea, texCielDeg } from "./outils";
import { BatteSol, texGrillage, texTableau } from "./objets";
import { halo } from "../../../../textures";
import { retoucheBase } from "./persos";
import { positionBalle } from "./balle";

type Ev = Record<string, number>;
const T_SOL: Teinte = [1.04, 1.1, 0.98];
const T_TERRE: Teinte = [1.08, 1.0, 0.92];
const T_BOIS: Teinte = [1.05, 1.0, 0.95];
const T_MUR: Teinte = [1.0, 1.05, 1.0];
const T_DECO: Teinte = [1.05, 1.05, 1.02];
const T_GENS: Teinte = [1.05, 1.05, 1.0];
const T_LOIN: Teinte = [0.92, 1.0, 1.08];
const T_NUA: Teinte = [1.3, 1.3, 1.3];
export const CIEL_JOUR = texCielDeg("base-jour", ["#2F78C9", "#5A9DDC", "#9CC8EC", "#D6E8F4"]);
const BLANC = [1.1, 1.1, 1.1] as unknown as THREE.ColorRepresentation;

export const MondeBase: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireBase(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const bal = positionBalle(ev, T);
  const apresFrappe = T > ev.baseball_contact + 0.4;
  const balleVisible = T > ev.baseball_lancer - 0.2;
  return (
    <>
      <CielDeg cam={cam} tex={CIEL_JOUR} />
      <sprite position={[cam[0] - 170, cam[1] + 150, cam[2] + 250]} scale={[150, 150, 1]} renderOrder={-26}>
        <spriteMaterial map={halo()} color="#FFF4D0" transparent opacity={0.85} depthWrite={false} fog={false} />
      </sprite>
      <Ciel etoiles={false} />
      <Zone g={z.nuages} t={T_NUA} />
      <Zone g={z.loin} t={T_LOIN} />
      <Zone g={z.sol} t={T_SOL} />
      <Zone g={z.terre} t={T_TERRE} />
      <Zone g={z.bois} t={T_BOIS} />
      <Zone g={z.mur} t={T_MUR} />
      <Zone g={z.deco} t={T_DECO} />
      <Zone g={z.gens} t={T_GENS} />

      {/* tableau de score du champ centre */}
      <mesh position={[0, 11.2, TABLEAU_Z - 0.05]} rotation={[0, PI, 0]}>
        <planeGeometry args={[19.2, 8.4]} />
        <meshBasicMaterial map={texTableau()} color={BLANC} toneMapped={false} />
      </mesh>
      {/* grillage pare-balles derrière le marbre */}
      <mesh position={[0, 5.8, -9.8]}>
        <planeGeometry args={[30, 11.6]} />
        <meshBasicMaterial map={texGrillage()} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 21.2, 5.8, -6.1]} rotation={[0, s * 0.62, 0]}>
          <planeGeometry args={[14, 11.6]} />
          <meshBasicMaterial map={texGrillage()} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}

      {/* la balle */}
      {balleVisible && (
        <mesh position={bal}>
          <icosahedronGeometry args={[0.3, 1]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      )}
      {balleVisible && T > ev.baseball_relache - 0.05 && T < ev.baseball_contact && (
        <Lueur p={bal} s={1.6} c="#FFFFFF" o={0.35} />
      )}
      {apresFrappe && <BatteSol p={[4.6, 0.0, -1.0]} ry={0.5} />}

      {/* poussière soulevée par la course de Jordan */}
      <PointsFn n={16} T={T} taille={1.9} couleur="#D9B98A" opacite={0.38} additif={false} fn={(i, t, o) => {
        const s = 0.06 + i * 0.065;
        const a = data.acteur("baseball.mj", t - s);
        if (!a || t < ev.baseball_contact + 0.45 || t > ev.baseball_arrivee1 + 2.5) return false;
        o[0] = a.p[0] + (alea(i * 3) - 0.5) * 0.9;
        o[1] = 0.25 + i * 0.07;
        o[2] = a.p[2] + (alea(i * 7) - 0.5) * 0.9;
        return true;
      }} />
      {/* particules d'air (pollen, poussière dorée) */}
      <PointsFn n={60} T={T} taille={0.2} couleur="#FFF2C4" opacite={0.5} fn={(i, t, o) => {
        o[0] = -30 + alea(i * 3) * 60 + Math.sin(t * 0.3 + i) * 0.8;
        o[1] = 1.5 + (((alea(i * 5) * 12 + t * 0.15) % 12) + 12) % 12;
        o[2] = -5 + alea(i * 7) * 45 + Math.cos(t * 0.25 + i) * 0.8;
        return true;
      }} />
      <Persos lieu="baseball" data={data} T={T} frame={frame} cam={cam} teinte={(_p, id) => (id === "baseball.mj" ? [0.76, 0.78, 0.84] : [0.94, 0.92, 0.9]) as Teinte} retouche={(id, a, tt) => retoucheBase(data, id, a, tt)} />
    </>
  );
};

export const cielBase = (e?: EtatConte) => e?.ciel ?? "#8FBDE8";
