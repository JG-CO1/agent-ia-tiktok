/**
 * Outils communs aux lieux « atelier », « cantine » et « gare » (copie identique dans chaque dossier : un lieu n'importe rien d'un autre lieu) :
 * hasard stable, textures canevas, particules, incrustation collée à la caméra (16:9), rendu des personnages avec retouches (poses, émotions, objets,
 * opacité) et utilitaires de pose.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, type Pose, type Teinte } from "../../../../avatar";
import { halo, type Emotion } from "../../../../textures";
import { Ombre, Lueur, type DonneesConte, type EtatConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { entre, lisse } from "../../../../maths";
import { visiblesDe } from "../../../longue/contrat";

export const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};
/** Rampe douce 0 → 1 entre deux instants. */
export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export const dans = (T: number, a: number, b: number) => T >= a && T < b;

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
export const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;

/** Dégradé vertical de ciel (haut → horizon), 4 couleurs : zénith, milieu, bas, horizon. */
export function texCielDeg(cle: string, cols: [string, string, string, string]): THREE.CanvasTexture {
  return texture(`ciel-${cle}`, 8, 256, (c) => {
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
export const CielDeg: React.FC<{ cam: V3; tex: THREE.Texture; y?: number }> = ({ cam, tex, y = 120 }) => (
  <group position={cam}>
    <mesh position={[0, y, 0]} renderOrder={-30}>
      <cylinderGeometry args={[420, 420, 520, 24, 1, true]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ Particules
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

// ------------------------------------------------------------------ Incrustation collée à la caméra (16:9)
function useBase(e: EtatConte) {
  return useMemo(() => {
    const pos = new THREE.Vector3(...e.cam.pos);
    const look = new THREE.Vector3(...e.cam.look);
    const f = look.clone().sub(pos).normalize();
    const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
    const u = new THREE.Vector3().crossVectors(r, f).normalize();
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, f.clone().negate()));
    return { pos, f, r, u, q, H: 2 * Math.tan((e.cam.fov * PI) / 360) };
  }, [e.cam.pos[0], e.cam.pos[1], e.cam.pos[2], e.cam.look[0], e.cam.look[1], e.cam.look[2], e.cam.fov]);
}
/** x, y : centre en fraction de l'écran (0 = centre, ±0,5 = bords) ; w, h : taille en fractions de la LARGEUR et de la HAUTEUR de l'écran. */
export const Incrust: React.FC<{ e: EtatConte; tex: THREE.Texture; x?: number; y?: number; w: number; h: number; o: number; rot?: number; couleur?: string; additif?: boolean }> = ({ e, tex, x = 0, y = 0, w, h, o, rot = 0, couleur = "#FFFFFF", additif = false }) => {
  const b = useBase(e);
  if (o < 0.005) return null;
  const d = 1.0;
  const Hs = b.H * d;
  const Ws = Hs * (16 / 9);
  const p = b.pos.clone().add(b.f.clone().multiplyScalar(d)).add(b.r.clone().multiplyScalar(x * Ws)).add(b.u.clone().multiplyScalar(y * Hs));
  return (
    <group position={p} quaternion={b.q}>
      <mesh rotation={[0, 0, rot]} renderOrder={40}>
        <planeGeometry args={[w * Ws, h * Hs]} />
        <meshBasicMaterial map={tex} color={couleur} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ Personnages
export type Retouche = {
  ry?: number;
  pose?: Pose;
  emotion?: Emotion;
  mainD?: React.ReactNode;
  mainG?: React.ReactNode;
  /** objets dans le repère de l'avatar (sol, +z devant) */
  enfant?: React.ReactNode;
  opacite?: number;
  /** décalage vertical (monté sur un marchepied…) */
  dy?: number;
  cache?: boolean;
  /** halo autour du corps : [couleur, taille, opacité] */
  halo?: [string, number, number];
};
export const Persos: React.FC<{
  lieu: string;
  data: DonneesConte;
  T: number;
  frame: number;
  cam: V3;
  teinte: (p: V3, id: string) => Teinte;
  retouche?: (id: string, a: Acteur, T: number) => Retouche;
  ombres?: boolean;
  portee?: number;
}> = ({ lieu, data, T, frame, cam, teinte, retouche, ombres = true, portee = 140 }) => (
  <>
    {visiblesDe(lieu, data, T, cam, portee).map(({ id, a, d }) => {
      const r = retouche?.(id, a, T) ?? {};
      if (r.cache) return null;
      const p: V3 = [a.p[0], a.p[1] + (r.dy ?? 0), a.p[2]];
      const op = r.opacite ?? (a.fantome ? 0.5 : 1);
      return (
        <group key={id}>
          <Avatar p={p} ry={r.ry ?? a.ry} pose={r.pose ?? a.pose} tenue={a.tenue} emotion={r.emotion ?? a.emotion} frame={frame} graine={a.graine} teinte={teinte(a.p, id)} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={op} rx={a.rx} mainD={r.mainD} mainG={r.mainG}>
            {r.enfant}
          </Avatar>
          {ombres && d < 60 && a.rx === 0 && op > 0.6 && <Ombre x={p[0]} z={p[2]} y={p[1] + 0.075} r={0.85 * a.echelle} o={0.38} etire={1.3} />}
          {r.halo && <Lueur p={[p[0], p[1] + 1.7 * a.echelle, p[2]]} s={r.halo[1]} c={r.halo[0]} o={r.halo[2]} />}
        </group>
      );
    })}
  </>
);

/** Lacet pour que l'acteur `a` regarde vers (x, z). */
export const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Tourne la tête vers un point du monde (valeur de `pose.tete[0]`). */
export function teteVers(a: Acteur, x: number, z: number, max = 0.9): number {
  const cap = Math.atan2(x - a.p[0], z - a.p[2]);
  let d = cap - a.ry;
  while (d > PI) d -= 2 * PI;
  while (d < -PI) d += 2 * PI;
  return Math.max(-max, Math.min(max, d));
}
