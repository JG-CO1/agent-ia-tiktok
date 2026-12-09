/**
 * Lieu « baseball » — textures canevas (tableau de score du petit stade, grillage pare-balles) et objets tenus (batte, gant, balle).
 * Aucun logo ni nom de club : le tableau porte seulement le nom de la ville et l'année du récit.
 */
import React from "react";
import * as THREE from "three";
import { Bloc } from "../../../../avatar";
import { POLICE, rr, texture } from "./outils";

/** Face du tableau de score central (19,2 × 8,4 unités). */
export function texTableau(): THREE.CanvasTexture {
  return texture("base-tableau", 1536, 672, (c) => {
    c.fillStyle = "#24392F";
    c.fillRect(0, 0, 1536, 672);
    c.strokeStyle = "#E9E3CC";
    c.lineWidth = 12;
    c.strokeRect(14, 14, 1508, 644);
    // bandeau du haut : nom de la ville
    c.fillStyle = "#EFE8CE";
    c.font = `900 150px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("BIRMINGHAM", 768, 138);
    c.fillStyle = "#F2C94C";
    c.fillRect(70, 232, 1396, 8);
    // grille de manches vide (carrés sombres) et année
    c.fillStyle = "#18271F";
    for (let i = 0; i < 9; i++) rr(c, 90 + i * 118, 290, 98, 120, 10), c.fill();
    for (let i = 0; i < 9; i++) rr(c, 90 + i * 118, 430, 98, 120, 10), c.fill();
    c.fillStyle = "#E9E3CC";
    c.font = `800 74px ${POLICE}`;
    c.textAlign = "left";
    c.fillText("1994", 1190, 604);
    c.fillStyle = "#D6483C";
    c.fillRect(90, 580, 220, 38);
    c.fillStyle = "#4FA3D1";
    c.fillRect(330, 580, 220, 38);
  });
}

/** Grillage du pare-balles (maille carrée, fond transparent) ; répétition réglée une fois pour toutes. */
export function texGrillage(): THREE.CanvasTexture {
  const t = texture("base-grillage", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    c.strokeStyle = "rgba(24,28,32,0.5)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(128, 0);
    c.moveTo(0, 0);
    c.lineTo(0, 128);
    c.stroke();
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(60, 24);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/** Batte en main : l'origine est le bout de la main, la batte se prolonge dans l'axe de l'avant-bras (−y). `a`, `b` = inclinaison (rx, rz). */
export const Batte: React.FC<{ a?: number; b?: number }> = ({ a = 0, b = 0 }) => (
  <group rotation={[a, 0, b]}>
    <Bloc p={[0, 0.1, 0]} s={[0.24, 0.16, 0.24]} c="#2A2A2E" />
    <Bloc p={[0, -0.42, 0]} s={[0.15, 1.1, 0.15]} c="#D9B27A" />
    <Bloc p={[0, -1.45, 0]} s={[0.26, 1.15, 0.26]} c="#B98A4C" />
    <Bloc p={[0, -2.05, 0]} s={[0.28, 0.1, 0.28]} c="#8A5F2C" />
  </group>
);
/** Gant de joueur de champ : dans le repère de la main gauche. */
export const Gant: React.FC<{ gros?: boolean }> = ({ gros }) => (
  <>
    <Bloc p={[0, -0.28, 0.12]} s={gros ? [0.7, 0.7, 0.66] : [0.52, 0.56, 0.5]} c="#8A5A2E" />
    <Bloc p={[0, -0.28, 0.4]} s={gros ? [0.5, 0.5, 0.1] : [0.38, 0.4, 0.08]} c="#6E4521" />
  </>
);
/** Batte posée au sol (après la frappe). */
export const BatteSol: React.FC<{ p: [number, number, number]; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bloc p={[0.9, 0.14, 0]} s={[1.5, 0.26, 0.26]} c="#B98A4C" />
    <Bloc p={[-0.3, 0.1, 0]} s={[1.1, 0.16, 0.16]} c="#D9B27A" />
  </group>
);
