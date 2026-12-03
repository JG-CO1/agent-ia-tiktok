/**
 * « Danse miroir » — le Reflet (silhouette géante : blocs noirs mats, liseré de lumière blanche sur tout le contour, deux fentes
 * blanches à la place du visage), les fils invisibles de Lina, les fissures du ciel et le miroir qui apparaît entre la foule et lui.
 * Mêmes proportions et mêmes articulations que l'avatar : la pose du maître se transmet telle quelle (en miroir).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { HANCHE, type Membre, type Pose } from "../../avatar";
import { halo } from "../../textures";
import { Lueur } from "../lib";

const NOIR = "#06040C";
const LISERE = "#F4F0FF";
const boite = new THREE.BoxGeometry(1, 1, 1);

/** Bloc noir mat dont le contour est cerné d'un liseré blanc lumineux (coque inversée un peu plus grande, derrière). */
const BlocN: React.FC<{ p?: V3; s: V3; r?: V3; lis?: number }> = ({ p, s, r, lis = 1 }) => (
  <group position={p} rotation={r}>
    <mesh geometry={boite} scale={s}>
      <meshBasicMaterial color={NOIR} />
    </mesh>
    <mesh geometry={boite} scale={[s[0] * (1 + 0.08 * lis) + 0.07 * lis, s[1] * (1 + 0.05 * lis) + 0.07 * lis, s[2] * (1 + 0.08 * lis) + 0.07 * lis]}>
      <meshBasicMaterial color={LISERE} side={THREE.BackSide} fog={false} />
    </mesh>
  </group>
);

const BrasN: React.FC<{ cote: 1 | -1; m: Membre }> = ({ cote, m }) => (
  <group position={[cote * 0.68, 0.9, 0]} rotation={[m.x, 0, cote * (m.z ?? 0)]}>
    <BlocN p={[0, -0.15, 0]} s={[0.44, 0.5, 0.44]} />
    <group position={[0, -0.4, 0]} rotation={[m.pli ?? 0, 0, 0]}>
      <BlocN p={[0, -0.17, 0]} s={[0.44, 0.34, 0.44]} />
      <BlocN p={[0, -0.4, 0]} s={[0.44, 0.22, 0.44]} />
    </group>
  </group>
);
const JambeN: React.FC<{ cote: 1 | -1; m: Membre }> = ({ cote, m }) => (
  <group position={[cote * 0.23, 0, 0]} rotation={[m.x, 0, cote * (m.z ?? 0)]}>
    <BlocN p={[0, -0.2375, 0]} s={[0.46, 0.475, 0.46]} />
    <group position={[0, -0.475, 0]} rotation={[m.pli ?? 0, 0, 0]}>
      <BlocN p={[0, -0.1675, 0]} s={[0.46, 0.335, 0.46]} />
      <BlocN p={[0, -0.405, 0.04]} s={[0.47, 0.14, 0.56]} />
    </group>
  </group>
);

/** Le Reflet : `p` = pieds, `e` = échelle, `pose` = pose de l'avatar (déjà en miroir). */
export const Reflet: React.FC<{ p: V3; ry?: number; e: number; pose: Pose; T: number; lueur?: number; yeux?: number }> = ({ p, ry = 0, e, pose, T, lueur = 1, yeux = 1 }) => {
  const [lacet, tang] = pose.tete ?? [0, 0];
  const pulse = 0.85 + 0.15 * Math.sin(T * 6);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={e}>
      <group position={[0, HANCHE + (pose.y ?? 0), 0]}>
        <JambeN cote={1} m={pose.jambeG} />
        <JambeN cote={-1} m={pose.jambeD} />
        <group rotation={[pose.torse ?? 0, 0, 0]}>
          <BlocN p={[0, 0.5, 0]} s={[0.92, 1.0, 0.46]} />
          <BrasN cote={1} m={pose.brasG} />
          <BrasN cote={-1} m={pose.brasD} />
          <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
            <BlocN p={[0, 0.4, 0]} s={[0.8, 0.8, 0.8]} />
            {/* deux fentes blanches à la place du visage */}
            {[-1, 1].map((c) => (
              <mesh key={c} position={[c * 0.2, 0.46, 0.405]} renderOrder={6}>
                <planeGeometry args={[0.17, 0.34]} />
                <meshBasicMaterial color="#FFFFFF" toneMapped={false} fog={false} opacity={yeux} transparent />
              </mesh>
            ))}
            <Lueur p={[0, 0.46, 0.7]} s={1.5} c="#FFFFFF" o={0.5 * pulse * yeux} />
          </group>
        </group>
      </group>
      {/* halo diffus autour de la silhouette */}
      <Lueur p={[0, 3.3, -0.6]} s={9 * lueur} c="#C9A6FF" o={0.35 * lueur} />
    </group>
  );
};

// ------------------------------------------------------------------ Fil lumineux (segment d'un point à un autre)
const cyl = new THREE.CylinderGeometry(1, 1, 1, 6);
export const Fil: React.FC<{ a: V3; b: V3; r?: number; c?: string; o?: number }> = ({ a, b, r = 0.035, c = "#E8FBFF", o = 0.9 }) => {
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = Math.max(0.001, dir.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh geometry={cyl} position={mid} quaternion={q} scale={[r, len, r]} renderOrder={5}>
      <meshBasicMaterial color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Fissures du ciel : ruban lumineux par segment, révélé du centre vers le bord
export type Segment = { a: [number, number]; b: [number, number]; d: number; w: number };
export const Fissures: React.FC<{ segs: Segment[]; centre: V3; rayon: number; o?: number; face?: number }> = ({ segs, centre, rayon, o = 1, face = 1 }) => {
  const geo = useMemo(() => {
    const mk = (k: number) => {
      const pos: number[] = [];
      for (const s of segs) {
        const dx = s.b[0] - s.a[0];
        const dy = s.b[1] - s.a[1];
        const l = Math.hypot(dx, dy) || 1;
        const nx = (-dy / l) * s.w * k * 0.5;
        const ny = (dx / l) * s.w * k * 0.5;
        const A: V3 = [centre[0] + s.a[0] - nx, centre[1] + s.a[1] - ny, centre[2]];
        const B: V3 = [centre[0] + s.a[0] + nx, centre[1] + s.a[1] + ny, centre[2]];
        const C: V3 = [centre[0] + s.b[0] + nx, centre[1] + s.b[1] + ny, centre[2]];
        const D: V3 = [centre[0] + s.b[0] - nx, centre[1] + s.b[1] - ny, centre[2]];
        pos.push(...A, ...B, ...C, ...A, ...C, ...D);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      return g;
    };
    return { coeur: mk(2.4), lueur: mk(7) };
  }, [segs, centre[0], centre[1], centre[2]]);
  const n = segs.reduce((acc, s) => acc + (s.d <= rayon ? 1 : 0), 0);
  geo.coeur.setDrawRange(0, n * 6);
  geo.lueur.setDrawRange(0, n * 6);
  if (o < 0.01 || n === 0) return null;
  return (
    <group scale={[1, 1, face]}>
      <mesh geometry={geo.lueur} renderOrder={5}>
        <meshBasicMaterial color="#8FEFFF" transparent opacity={0.12 * o} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
      </mesh>
      <mesh geometry={geo.coeur} renderOrder={6}>
        <meshBasicMaterial color="#FFFFFF" transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ Confettis (points colorés qui tombent ; l'horloge peut être figée)
export const Confettis: React.FC<{ n?: number; T: number; centre: V3; demi: V3; haut: number; taille?: number; o?: number; chute?: number }> = ({ n = 260, T, centre, demi, haut, taille = 0.4, o = 0.95, chute = 1.1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const col = new Float32Array(n * 3);
    const pal = ["#FF5CB8", "#6CF2E6", "#FFE93B", "#B79BFF", "#FFFFFF", "#FF8A3D"];
    for (let i = 0; i < n; i++) {
      const c = new THREE.Color(pal[i % pal.length]);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, [n]);
  const att = geo.getAttribute("position") as THREE.BufferAttribute;
  const al = (i: number) => {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  for (let i = 0; i < n; i++) {
    const v = chute * (0.6 + al(i * 3) * 0.8);
    const y = (((al(i * 5 + 1) * haut - T * v) % haut) + haut) % haut;
    att.setXYZ(i, centre[0] + (al(i * 7 + 2) - 0.5) * 2 * demi[0] + Math.sin(T * 0.9 + i) * 0.6, centre[1] + y, centre[2] + (al(i * 11 + 3) - 0.5) * 2 * demi[2] + Math.cos(T * 0.7 + i * 1.3) * 0.6);
  }
  att.needsUpdate = true;
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={5}>
      <pointsMaterial map={halo()} size={taille} sizeAttenuation transparent opacity={o} vertexColors depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};
