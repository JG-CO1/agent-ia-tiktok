/**
 * Outils du lieu « lisbonne » (vidéo Ronaldo) — copie adaptée des outils des lieux football de la vidéo Messi (un lieu n'importe rien d'un autre
 * lieu) : hasard stable, textures canevas, ciel en dégradé, étoiles, particules, incrustations collées à la caméra (cartons de dates et de
 * chiffres), rendu des personnages avec retouches (poses, émotions, objets, bascule, visibilité) filtrés par décor (`prefixe`).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, type Pose, type Teinte } from "../../../../avatar";
import { halo, type Emotion } from "../../../../textures";
import { Ombre, Lueur, Silhouette, type DonneesConte, type EtatConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { entre, lisse } from "../../../../maths";
import { visiblesDe } from "../../../longue/contrat";

export const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Rampe douce 0 → 1 entre deux instants. */
export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export const dans = (T: number, a: number, b: number) => T >= a && T < b;
/** Apparition « pop » (0 → 1 en `d` secondes à partir de t0). */
export const pop = (T: number, t0: number, d = 0.45) => (T < t0 ? 0 : Math.min(1, (T - t0) / d));
/** Impulsion qui décroît après t0 (éclat). */
export const pulse = (T: number, t0: number, tau = 0.45) => (T < t0 ? 0 : Math.exp(-(T - t0) / tau));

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

/** Dégradé vertical de ciel (zénith → horizon). */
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

/** Étoiles (petits carrés lumineux sur une voûte centrée sur la caméra). */
let geoEt: THREE.BufferGeometry | null = null;
function etoiles(): THREE.BufferGeometry {
  if (geoEt) return geoEt;
  const pos: number[] = [];
  const R = 400;
  for (let i = 0; i < 260; i++) {
    const az = alea(i) * PI * 2;
    const el = 0.12 + alea(i + 500) * 1.2;
    const c = new THREE.Vector3(R * Math.cos(el) * Math.sin(az), R * Math.sin(el), -R * Math.cos(el) * Math.cos(az));
    const s = 0.9 + alea(i + 900) * 1.3;
    const n = c.clone().normalize();
    const u = new THREE.Vector3(0, 1, 0).cross(n).normalize().multiplyScalar(s);
    const v = n.clone().cross(u).normalize().multiplyScalar(s);
    const p = [c.clone().sub(u).sub(v), c.clone().add(u).sub(v), c.clone().add(u).add(v), c.clone().sub(u).add(v)];
    for (const k of [0, 2, 1, 0, 3, 2]) pos.push(p[k].x, p[k].y, p[k].z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geoEt = g;
  return g;
}
export const Etoiles: React.FC<{ cam: V3; o?: number }> = ({ cam, o = 0.8 }) => (
  <group position={cam}>
    <mesh geometry={etoiles()} renderOrder={-29}>
      <meshBasicMaterial color="#FFFFFF" transparent opacity={o} depthWrite={false} fog={false} side={THREE.DoubleSide} />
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
/**
 * Carton collé à l'écran. x, y : centre en fraction de l'écran (0 = centre, ±0,5 = bords ; y > 0 = haut) ; h : hauteur en fraction de la hauteur
 * de l'écran ; `aspect` = largeur / hauteur de la texture. La zone des sous-titres commence à y ≈ -0,22 : garder y - h/2 > -0,2.
 */
export const Carton: React.FC<{ e: EtatConte; tex: THREE.Texture; x?: number; y?: number; h: number; aspect: number; o: number; echelle?: number }> = ({ e, tex, x = 0, y = 0, h, aspect, o, echelle = 1 }) => {
  const b = useBase(e);
  if (o < 0.005) return null;
  const d = 1.0;
  const Hs = b.H * d;
  const Ws = Hs * (16 / 9);
  const p = b.pos.clone().add(b.f.clone().multiplyScalar(d)).add(b.r.clone().multiplyScalar(x * Ws)).add(b.u.clone().multiplyScalar(y * Hs));
  const hh = h * Hs * echelle;
  return (
    <group position={p} quaternion={b.q}>
      <mesh renderOrder={40}>
        <planeGeometry args={[hh * aspect, hh]} />
        <meshBasicMaterial map={tex} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ Personnages
export type Retouche = {
  ry?: number;
  rx?: number;
  pose?: Pose;
  emotion?: Emotion;
  mainD?: React.ReactNode;
  mainG?: React.ReactNode;
  /** objets dans le repère de l'avatar (sol, +z devant) */
  enfant?: React.ReactNode;
  opacite?: number;
  dy?: number;
  /** décalage horizontal (monde) */
  dp?: V3;
  cache?: boolean;
  halo?: [string, number, number];
};
export const Persos: React.FC<{
  lieu: string;
  prefixe: string;
  data: DonneesConte;
  T: number;
  frame: number;
  cam: V3;
  teinte: (p: V3, id: string) => Teinte;
  retouche?: (id: string, a: Acteur, T: number) => Retouche;
  ombres?: boolean;
  portee?: number;
  nbDetail?: number;
}> = ({ lieu, prefixe, data, T, frame, cam, teinte, retouche, ombres = true, portee = 140, nbDetail = 18 }) => (
  <>
    {visiblesDe(lieu, data, T, cam, portee)
      .filter((v) => v.id.startsWith(prefixe))
      .map(({ id, a, d }, i) => {
        const r = retouche?.(id, a, T) ?? {};
        if (r.cache) return null;
        const p: V3 = [a.p[0] + (r.dp?.[0] ?? 0), a.p[1] + (r.dy ?? 0) + (r.dp?.[1] ?? 0), a.p[2] + (r.dp?.[2] ?? 0)];
        const op = r.opacite ?? (a.fantome ? 0.5 : 1);
        const rx = r.rx ?? a.rx;
        if (i >= nbDetail) return <Silhouette key={id} a={{ ...a, p, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose }} t={teinte(a.p, id)} />;
        return (
          <group key={id}>
            <Avatar p={p} ry={r.ry ?? a.ry} pose={r.pose ?? a.pose} tenue={a.tenue} emotion={r.emotion ?? a.emotion} frame={frame} graine={a.graine} teinte={teinte(a.p, id)} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={op} rx={rx} mainD={r.mainD} mainG={r.mainG}>
              {r.enfant}
            </Avatar>
            {ombres && d < 70 && op > 0.6 && <Ombre x={p[0]} z={p[2]} y={a.p[1] + 0.075} r={0.85 * a.echelle} o={0.38} etire={1.3} />}
            {r.halo && <Lueur p={[p[0], p[1] + 1.7 * a.echelle, p[2]]} s={r.halo[1]} c={r.halo[0]} o={r.halo[2]} />}
          </group>
        );
      })}
  </>
);

/** Lacet pour regarder de a vers b. */
export const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Point dans le repère d'un acteur (+z devant lui). */
export function devant(a: Acteur, v: V3): V3 {
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
}
