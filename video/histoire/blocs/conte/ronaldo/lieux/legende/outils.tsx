/**
 * Outils React du lieu « legende » (introduction de la vidéo Ronaldo ; copie adaptée des outils du lieu « epoques » de la vidéo Messi) : textures canevas, ciel en dégradé, particules, pluie, personnages
 * avec retouches, cartons typographiques collés à la caméra, chiffres lumineux dans le décor, sphères dorées et coupes génériques
 * (AUCUNE inscription, aucun trophée officiel). Rien n'est importé d'un autre lieu (copie adaptée des outils LeBron).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, Bloc, type Pose, type Teinte } from "../../../../avatar";
import { halo, type Emotion } from "../../../../textures";
import { Lueur, Ombre, type DonneesConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { visiblesDe } from "../../../longue/contrat";
import type { Cam } from "../../../../maths";
import { alea, PI } from "./pure";

// ------------------------------------------------------------------ Textures canevas
const memo = new Map<string, THREE.CanvasTexture>();
export function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    dessin(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    memo.set(cle, t);
  }
  return t;
}
export const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
export function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}
/** Dégradé vertical de ciel : zénith, milieu, bas, horizon. */
export function texCielDeg(cle: string, cols: [string, string, string, string]): THREE.CanvasTexture {
  return texture(`rlg-ciel-${cle}`, 8, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, cols[0]);
    g.addColorStop(0.5, cols[1]);
    g.addColorStop(0.86, cols[2]);
    g.addColorStop(1, cols[3]);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
}
/** Cylindre de ciel centré sur la caméra. */
export const CielDeg: React.FC<{ cam: V3; tex: THREE.Texture; y?: number; o?: number }> = ({ cam, tex, y = 120, o = 1 }) => (
  <group position={cam}>
    <mesh position={[0, y, 0]} renderOrder={-30}>
      <cylinderGeometry args={[420, 420, 520, 24, 1, true]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} transparent={o < 1} opacity={o} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ Particules (fonction du temps)
type Fn = (i: number, T: number, out: V3) => boolean;
export const PointsFn: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; additif?: boolean; fn: Fn; fog?: boolean }> = ({ n, T, taille, couleur, opacite, additif = true, fn, fog = false }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const att = geo.getAttribute("position") as THREE.BufferAttribute;
    const out: V3 = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      if (fn(i, T, out)) att.setXYZ(i, out[0], out[1], out[2]);
      else att.setXYZ(i, 0, -500, 0);
    }
    att.needsUpdate = true;
  });
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={7}>
      <pointsMaterial map={halo()} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} fog={fog} />
    </points>
  );
};

/** Pluie : traits fins autour de la caméra (o = intensité 0..1). */
export const Pluie: React.FC<{ T: number; cam: V3; o: number; couleur?: string }> = ({ T, cam, o, couleur = "#B4C6E6" }) => {
  const n = 420;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    return g;
  }, []);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) {
    const x = cam[0] + (alea(i * 3 + 1) - 0.5) * 44;
    const z = cam[2] + (alea(i * 3 + 2) - 0.5) * 44;
    const h = 20;
    const y = cam[1] - 8 + ((((alea(i * 3 + 3) * h - T * (24 + 8 * alea(i + 9))) % h) + h) % h);
    pos.setXYZ(i * 2, x, y, z);
    pos.setXYZ(i * 2 + 1, x - 0.1, y + 1.4, z);
  }
  pos.needsUpdate = true;
  if (o < 0.01) return null;
  return (
    <lineSegments geometry={geo} frustumCulled={false} renderOrder={8}>
      <lineBasicMaterial color={couleur} transparent opacity={0.55 * o} depthWrite={false} fog={false} />
    </lineSegments>
  );
};

// ------------------------------------------------------------------ Personnages
export type Retouche = {
  ry?: number;
  p?: V3;
  pose?: Pose;
  emotion?: Emotion;
  mainD?: React.ReactNode;
  mainG?: React.ReactNode;
  opacite?: number;
  cache?: boolean;
  ombre?: boolean;
  halo?: [string, number, number];
  teinte?: Teinte;
};
export const Persos: React.FC<{
  lieu: string;
  data: DonneesConte;
  T: number;
  frame: number;
  cam: V3;
  teinte: (p: V3, id: string) => Teinte;
  retouche?: (id: string, a: Acteur, T: number) => Retouche;
  portee?: number;
  ombre?: { o: number; etire: number; angle: number };
}> = ({ lieu, data, T, frame, cam, teinte, retouche, portee = 200, ombre }) => (
  <>
    {visiblesDe(lieu, data, T, cam, portee).map(({ id, a, d }) => {
      const r = retouche?.(id, a, T) ?? {};
      if (r.cache) return null;
      const p = r.p ?? a.p;
      const op = r.opacite ?? 1;
      return (
        <group key={id}>
          <Avatar p={p} ry={r.ry ?? a.ry} pose={r.pose ?? a.pose} tenue={a.tenue} emotion={r.emotion ?? a.emotion} frame={frame} graine={a.graine} teinte={r.teinte ?? teinte(p, id)} echelle={a.echelle} sansClin={a.sansClin} opacite={op} rx={a.rx} mainD={r.mainD} mainG={r.mainG} />
          {r.ombre !== false && d < 90 && op > 0.6 && <Ombre x={p[0]} z={p[2]} y={p[1] + 0.075} r={0.85 * a.echelle} o={ombre?.o ?? 0.42} etire={ombre?.etire ?? 1.3} angle={ombre?.angle ?? 0} />}
          {r.halo && <Lueur p={[p[0], p[1] + 1.7 * a.echelle, p[2]]} s={r.halo[1]} c={r.halo[0]} o={r.halo[2]} />}
        </group>
      );
    })}
  </>
);

// ------------------------------------------------------------------ Textes typographiques (canevas)
export type Ligne = { t: string; taille: number; couleur: string; y: number; espace?: number; poids?: number; contour?: string; ombre?: string };
/** Texture de texte centré (police Inter Display), fond transparent. */
export function texTexte(cle: string, lignes: Ligne[], w: number, h: number): THREE.CanvasTexture {
  return texture(`rlg-txt-${cle}`, w, h, (c) => {
    c.clearRect(0, 0, w, h);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    for (const l of lignes) {
      c.font = `${l.poids ?? 900} ${l.taille}px ${POLICE}`;
      (c as unknown as { letterSpacing: string }).letterSpacing = `${l.espace ?? 0}px`;
      if (l.ombre) {
        c.shadowColor = l.ombre;
        c.shadowBlur = l.taille * 0.35;
      }
      c.lineWidth = Math.max(4, l.taille * 0.08);
      c.strokeStyle = l.contour ?? "rgba(0,0,0,0.65)";
      c.strokeText(l.t, w / 2, l.y);
      c.shadowBlur = 0;
      c.fillStyle = l.couleur;
      c.fillText(l.t, w / 2, l.y);
      (c as unknown as { letterSpacing: string }).letterSpacing = "0px";
    }
  });
}
/** Chiffre doré dans le décor (toujours face caméra), avec halo. `h` = hauteur en unités du monde. */
export const Chiffre: React.FC<{ texte: string; p: V3; h: number; o: number; s?: number }> = ({ texte, p, h, o, s = 1 }) => {
  if (o <= 0.004) return null;
  const tex = texTexte(`chiffre-${texte}`, [{ t: texte, taille: 300, couleur: "#FFD45E", y: 200, contour: "rgba(90,50,0,0.85)", ombre: "rgba(255,190,60,0.9)" }], 640, 400);
  const w = h * 1.6;
  return (
    <>
      <sprite position={p} scale={[w * s, h * s, 1]} renderOrder={30}>
        <spriteMaterial map={tex} transparent opacity={o} depthWrite={false} depthTest={false} fog={false} toneMapped={false} />
      </sprite>
      <Lueur p={p} s={h * 2.2 * s} c="#FFC24A" o={0.35 * o} />
    </>
  );
};
const UP = new THREE.Vector3(0, 1, 0);
/** Carton collé à la caméra : `h` = hauteur en fraction de l'image, (`x`, `y`) = centre en fractions (0,0 = haut gauche). */
export const Carton: React.FC<{ cam: Cam; tex: THREE.Texture; aspect: number; h: number; x?: number; y?: number; o: number; s?: number }> = ({ cam, tex, aspect, h, x = 0.5, y = 0.3, o, s = 1 }) => {
  if (o <= 0.003) return null;
  const d = 4;
  const H = 2 * d * Math.tan((cam.fov * Math.PI) / 360);
  const W = (H * 16) / 9;
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.look), UP);
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  return (
    <group position={cam.pos} quaternion={q}>
      <mesh position={[(x - 0.5) * W, (0.5 - y) * H, -d]} scale={[h * H * aspect * s, h * H * s, 1]} renderOrder={60}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} transparent opacity={Math.min(1, o)} depthTest={false} depthWrite={false} fog={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ Trophées génériques (aucune inscription, aucune forme officielle)
const OR = "#F5C542";
const OR2 = "#C9962A";
const ETEINT = "#2A3246";
const ETEINT2 = "#1E2536";
/** Sphère dorée générique sur colonnette (évocation d'une récompense individuelle, aucune forme officielle). */
export const SphereOr: React.FC<{ p: V3; allume: number; t?: Teinte; echelle?: number; T: number }> = ({ p, allume, t = [1, 1, 1], echelle = 1, T }) => {
  const on = allume > 0.5;
  return (
    <group position={p} scale={echelle}>
      <Bloc p={[0, 0.75, 0]} s={[1.3, 1.5, 1.3]} c={on ? "#2C2116" : "#141926"} t={t} />
      <Bloc p={[0, 1.56, 0]} s={[1.5, 0.12, 1.5]} c={on ? "#A9802F" : "#232B3C"} t={t} />
      <Bloc p={[0, 1.8, 0]} s={[0.3, 0.4, 0.3]} c={on ? OR2 : ETEINT2} t={t} brut={on} />
      <group position={[0, 2.55, 0]} rotation={[0.2, T * 0.6, 0]}>
        <mesh>
          <icosahedronGeometry args={[0.62, 1]} />
          <meshBasicMaterial color={on ? OR : ETEINT} />
        </mesh>
        <mesh rotation={[PI / 2, 0, 0]}>
          <torusGeometry args={[0.64, 0.035, 4, 24]} />
          <meshBasicMaterial color={on ? "#FFF0B0" : "#303A52"} />
        </mesh>
      </group>
      {allume > 0.02 && (
        <>
          <Lueur p={[0, 2.55, 0.2]} s={5.5 * allume} c="#FFD777" o={0.75 * allume} />
          <Lueur p={[0, 2.55, 0.2]} s={1.8 * allume} c="#FFF6D8" o={0.9 * allume} />
        </>
      )}
    </group>
  );
};
/** Coupe dorée générique à deux anses sur socle : `allume` 0 (éteinte) → 1 (or, halo). */
export const Coupe: React.FC<{ p: V3; allume: number; t?: Teinte; echelle?: number; ry?: number }> = ({ p, allume, t = [1, 1, 1], echelle = 1, ry = 0 }) => {
  const on = allume > 0.5;
  const c1 = on ? OR : ETEINT;
  const c2 = on ? OR2 : ETEINT2;
  return (
    <group position={p} scale={echelle} rotation={[0, ry, 0]}>
      <Bloc p={[0, 0.7, 0]} s={[1.7, 1.4, 1.7]} c={on ? "#2C2116" : "#141926"} t={t} />
      <Bloc p={[0, 1.45, 0]} s={[1.9, 0.1, 1.9]} c={on ? "#A9802F" : "#232B3C"} t={t} />
      <Bloc p={[0, 1.66, 0]} s={[1.0, 0.32, 1.0]} c={c2} t={t} brut={on} />
      <Bloc p={[0, 2.2, 0]} s={[0.34, 0.8, 0.34]} c={c1} t={t} brut={on} />
      <Bloc p={[0, 2.68, 0]} s={[0.8, 0.2, 0.8]} c={c2} t={t} brut={on} />
      <Bloc p={[0, 3.2, 0]} s={[1.15, 0.85, 1.15]} c={c1} t={t} brut={on} />
      <Bloc p={[0, 3.72, 0]} s={[1.45, 0.24, 1.45]} c={c1} t={t} brut={on} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bloc p={[s * 0.95, 3.28, 0]} s={[0.2, 0.9, 0.2]} c={c2} t={t} brut={on} />
          <Bloc p={[s * 0.78, 3.72, 0]} s={[0.4, 0.18, 0.2]} c={c2} t={t} brut={on} />
          <Bloc p={[s * 0.78, 2.86, 0]} s={[0.4, 0.18, 0.2]} c={c2} t={t} brut={on} />
        </group>
      ))}
      {allume > 0.02 && (
        <>
          <Lueur p={[0, 3.3, 0.3]} s={7 * allume} c="#FFD777" o={0.7 * allume} />
          <Lueur p={[0, 3.3, 0.3]} s={2.4 * allume} c="#FFF4D0" o={0.85 * allume} />
        </>
      )}
    </group>
  );
};
/**
 * Grande coupe stylisée « coupe du monde » GÉNÉRIQUE (jamais la vraie) : socle à gradins, haute tige torsadée en blocs, coupe évasée
 * surmontée d'une étoile en blocs. Toute dorée, aucune bande verte, aucune figure.
 */
export const GrandeCoupe: React.FC<{ p: V3; allume: number; T: number; echelle?: number }> = ({ p, allume, T, echelle = 1 }) => {
  const c1 = OR;
  const c2 = OR2;
  return (
    <group position={p} scale={echelle}>
      <Bloc p={[0, 0.25, 0]} s={[2.4, 0.5, 2.4]} c="#2C2116" />
      <Bloc p={[0, 0.62, 0]} s={[1.7, 0.24, 1.7]} c={c2} brut />
      <Bloc p={[0, 0.86, 0]} s={[1.2, 0.24, 1.2]} c={c1} brut />
      {Array.from({ length: 6 }, (_, i) => (
        <Bloc key={i} p={[0, 1.2 + i * 0.36, 0]} s={[0.62 - i * 0.03, 0.34, 0.62 - i * 0.03]} r={[0, i * 0.32 + T * 0.4, 0]} c={i % 2 ? c2 : c1} brut />
      ))}
      <Bloc p={[0, 3.45, 0]} s={[0.9, 0.3, 0.9]} c={c2} brut />
      <Bloc p={[0, 3.85, 0]} s={[1.35, 0.5, 1.35]} c={c1} brut />
      <Bloc p={[0, 4.25, 0]} s={[1.7, 0.3, 1.7]} c={c1} brut />
      <group position={[0, 4.95, 0]} rotation={[0, T * 0.9, 0]}>
        <Bloc s={[0.34, 1.0, 0.34]} c={c1} brut />
        <Bloc s={[1.0, 0.34, 0.34]} c={c1} brut />
        <Bloc s={[0.34, 0.34, 1.0]} c={c1} brut />
        <Bloc s={[0.5, 0.5, 0.5]} r={[0.6, 0.6, 0]} c="#FFF0B0" brut />
      </group>
      {allume > 0.02 && (
        <>
          <Lueur p={[0, 3.6, 0.3]} s={11 * allume} c="#FFD777" o={0.7 * allume} />
          <Lueur p={[0, 4.9, 0.2]} s={3 * allume} c="#FFF6D8" o={0.9 * allume} />
        </>
      )}
    </group>
  );
};
export { Bloc };
