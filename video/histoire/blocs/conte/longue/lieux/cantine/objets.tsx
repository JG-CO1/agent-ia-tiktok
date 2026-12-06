/**
 * Lieu « cantine » — textures canevas (panneau de la règle, tableau du menu, horloge, nuit derrière les vitres) et petits objets dynamiques
 * (assiette qui se remplit, vapeur).
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { PointsFn, POLICE, alea, k01, rr, sm, texture } from "./outils";

// ------------------------------------------------------------------ Textures
export const texPanneauRegle = () =>
  texture("cantine-regle", 1024, 384, (c) => {
    c.fillStyle = "#16403F";
    c.fillRect(0, 0, 1024, 384);
    c.strokeStyle = "#EBD9A8";
    c.lineWidth = 10;
    rr(c, 14, 14, 996, 356, 26);
    c.stroke();
    c.strokeStyle = "#C98A3E";
    c.lineWidth = 3;
    rr(c, 30, 30, 964, 324, 18);
    c.stroke();
    c.textAlign = "center";
    c.fillStyle = "#E8A44A";
    c.font = `700 40px ${POLICE}`;
    c.fillText("RÈGLE N°4", 512, 98);
    c.fillStyle = "#F4EBD0";
    c.font = `800 62px ${POLICE}`;
    c.fillText("NE JAMAIS S'ASSEOIR À UNE TABLE", 512, 202);
    c.fillText("AVEC UNE PLACE VIDE.", 512, 282);
    c.fillStyle = "#E8A44A";
    c.fillRect(412, 316, 200, 6);
  });

export const texMenu = () =>
  texture("cantine-menu", 512, 640, (c) => {
    c.fillStyle = "#1F3A33";
    c.fillRect(0, 0, 512, 640);
    c.strokeStyle = "#8A5A32";
    c.lineWidth = 22;
    c.strokeRect(11, 11, 490, 618);
    c.textAlign = "center";
    c.fillStyle = "#F1EAD0";
    c.font = `700 52px ${POLICE}`;
    c.fillText("MENU DU JOUR", 256, 92);
    c.fillRect(96, 112, 320, 4);
    c.font = `500 36px ${POLICE}`;
    const l = ["Soupe de légumes", "Poulet rôti", "Haricots verts", "Fromage ou fruit", "Tarte aux pommes"];
    l.forEach((t, i) => c.fillText(t, 256, 200 + i * 80));
    c.fillStyle = "#E8A44A";
    c.font = `500 28px ${POLICE}`;
    c.fillText("Pain à volonté", 256, 600);
  });

export const texHorloge = () =>
  texture("cantine-horloge", 256, 256, (c) => {
    c.fillStyle = "#2A2A2E";
    c.beginPath();
    c.arc(128, 128, 124, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#F1EBDA";
    c.beginPath();
    c.arc(128, 128, 112, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#2A2A2E";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.fillRect(128 + Math.sin(a) * 94 - 3, 128 - Math.cos(a) * 94 - 3, 6, 6);
    }
    c.strokeStyle = "#2A2A2E";
    c.lineCap = "round";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(128, 128);
    c.lineTo(128 + Math.sin(-2.62) * 52, 128 - Math.cos(-2.62) * 52);
    c.stroke();
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(128, 128);
    c.lineTo(128 + Math.sin(1.9) * 80, 128 - Math.cos(1.9) * 80);
    c.stroke();
  });

/** La nuit vue des hautes fenêtres : ciel bleu nuit, immeubles, fenêtres allumées, lampadaires. */
export const texNuit = () =>
  texture("cantine-nuit", 1024, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#071624");
    g.addColorStop(0.55, "#10405A");
    g.addColorStop(0.78, "#1E6A78");
    g.addColorStop(1, "#0E2B35");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 40; i++) {
      const w = 40 + alea(i * 3) * 70;
      const x = alea(i * 7) * 1024;
      const h = 60 + alea(i * 5) * 100;
      c.fillStyle = `rgb(${10 + alea(i) * 14},${34 + alea(i * 2) * 20},${46 + alea(i * 4) * 22})`;
      c.fillRect(x, 200 - h, w, h + 60);
      for (let j = 0; j < 14; j++) {
        if (alea(i * 31 + j) > 0.55) {
          c.fillStyle = alea(i * 11 + j) > 0.3 ? "#F2C06A" : "#9FE8E0";
          c.fillRect(x + 6 + (j % 4) * (w / 4.4), 200 - h + 10 + Math.floor(j / 4) * 22, 8, 11);
        }
      }
    }
    c.fillStyle = "#0A1D25";
    c.fillRect(0, 214, 1024, 42);
    for (let i = 0; i < 7; i++) {
      const x = 80 + i * 150;
      c.fillStyle = "#1A2E36";
      c.fillRect(x - 2, 150, 4, 70);
      const r = c.createRadialGradient(x, 148, 2, x, 148, 46);
      r.addColorStop(0, "rgba(255,214,140,0.95)");
      r.addColorStop(1, "rgba(255,170,80,0)");
      c.fillStyle = r;
      c.beginPath();
      c.arc(x, 148, 46, 0, Math.PI * 2);
      c.fill();
    }
  });

// ------------------------------------------------------------------ Assiette (dynamique)
/** Assiette posée en `p` (dessus de table), avec nourriture (0..1) et couverts. `echelle` anime l'apparition. */
export const Assiette: React.FC<{ p: V3; echelle?: number; nourriture?: number; dy?: number; couverts?: boolean; teinte?: string; ry?: number }> = ({ p, echelle = 1, nourriture = 0, dy = 0, couverts = true, teinte = "#F3EFE0", ry = 0 }) => {
  if (echelle < 0.01) return null;
  return (
    <group position={[p[0], p[1] + dy, p[2]]} scale={[echelle, echelle, echelle]} rotation={[0, ry, 0]}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.52, 0.4, 0.07, 18]} />
        <meshBasicMaterial color={teinte} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.02, 16]} />
        <meshBasicMaterial color="#D8D2BE" />
      </mesh>
      {nourriture > 0.02 && (
        <group scale={[nourriture, nourriture, nourriture]} position={[0, 0.04 * nourriture, 0]}>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.26, 0.3, 0.14, 10]} />
            <meshBasicMaterial color="#EAD48E" />
          </mesh>
          <mesh position={[0.2, 0.09, 0.12]}>
            <boxGeometry args={[0.18, 0.16, 0.18]} />
            <meshBasicMaterial color="#C8483A" />
          </mesh>
          <mesh position={[-0.2, 0.08, -0.1]}>
            <boxGeometry args={[0.2, 0.12, 0.16]} />
            <meshBasicMaterial color="#6FAE4E" />
          </mesh>
          <mesh position={[0.02, 0.16, -0.18]}>
            <boxGeometry args={[0.22, 0.12, 0.2]} />
            <meshBasicMaterial color="#B5793F" />
          </mesh>
        </group>
      )}
      {couverts && (
        <>
          <mesh position={[-0.75, -0.02, 0]}>
            <boxGeometry args={[0.07, 0.02, 0.55]} />
            <meshBasicMaterial color="#B9C3C6" />
          </mesh>
          <mesh position={[0.75, -0.02, 0]}>
            <boxGeometry args={[0.09, 0.02, 0.55]} />
            <meshBasicMaterial color="#B9C3C6" />
          </mesh>
          <mesh position={[0.1, -0.03, -0.72]}>
            <boxGeometry args={[0.3, 0.2, 0.3]} />
            <meshBasicMaterial color="#CFEFEA" transparent opacity={0.55} depthWrite={false} />
          </mesh>
        </>
      )}
    </group>
  );
};

/** Vapeur qui monte d'une assiette (k = intensité 0..1). */
export const Vapeur: React.FC<{ p: V3; T: number; k: number; n?: number }> = ({ p, T, k, n = 14 }) => {
  if (k < 0.02) return null;
  return (
    <PointsFn n={n} T={T} taille={0.55} couleur="#EAFFF8" opacite={0.38 * k} fn={(i, t, o) => {
      const u = (((t * 0.4 + i / n) % 1) + 1) % 1;
      o[0] = p[0] + Math.sin(u * 5 + i * 2.1) * 0.18 * (0.4 + u);
      o[1] = p[1] + 0.25 + u * 1.5;
      o[2] = p[2] + Math.cos(u * 4 + i) * 0.14 * (0.4 + u);
      return true;
    }} />
  );
};
void k01;
void sm;
void THREE;
