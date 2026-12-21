/**
 * Outils du lieu « portugal » (vidéo Ronaldo, agent D) — copie adaptée des outils du lieu Messi « qatar » (un lieu n'importe rien d'un autre lieu) :
 * hasard stable, textures canevas, particules, incrustation collée à la caméra (16:9), rendu des figurants chorégraphiés (sans `Habitant`).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, type Pose, type Teinte, type Tenue } from "../../../../avatar";
import { halo, type Emotion } from "../../../../textures";
import { Ombre, type EtatConte } from "../../../lib";
import { entre, lisse } from "../../../../maths";

export const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Rampe douce 0 → 1 entre deux instants. */
export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export const dans = (T: number, a: number, b: number) => T >= a && T < b;
/** Apparition (a → a + f) puis disparition (b − f → b). */
export const fenetre = (T: number, a: number, b: number, f = 0.35) => k01(T, a, a + f) * (1 - k01(T, b - f, b));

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

// ------------------------------------------------------------------ Particules (points)
type Fn = (i: number, T: number, out: V3) => boolean;
export const PointsFn: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; additif?: boolean; fn: Fn; fog?: boolean; carre?: boolean }> = ({ n, T, taille, couleur, opacite, additif = true, fn, fog = false, carre = false }) => {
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
      <pointsMaterial map={carre ? null : halo()} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} fog={fog} />
    </points>
  );
};

/** Traits (pluie) : chaque goutte = un segment [a, b]. `fn` remplit 6 nombres (a puis b). */
type FnT = (i: number, T: number, out: number[]) => boolean;
export const TraitsFn: React.FC<{ n: number; T: number; couleur: string; opacite: number; fn: FnT }> = ({ n, T, couleur, opacite, fn }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const att = geo.getAttribute("position") as THREE.BufferAttribute;
    const out = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      if (fn(i, T, out)) {
        att.setXYZ(2 * i, out[0], out[1], out[2]);
        att.setXYZ(2 * i + 1, out[3], out[4], out[5]);
      } else {
        att.setXYZ(2 * i, 0, -500, 0);
        att.setXYZ(2 * i + 1, 0, -500, 0);
      }
    }
    att.needsUpdate = true;
  });
  return (
    <lineSegments geometry={geo} frustumCulled={false} renderOrder={8}>
      <lineBasicMaterial color={couleur} transparent opacity={opacite} depthWrite={false} fog={false} />
    </lineSegments>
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
/** x, y : centre en fraction de l'écran (0 = centre, ±0,5 = bords ; y > 0 = haut) ; w, h : taille en fractions de la LARGEUR et de la HAUTEUR de l'écran. */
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

// ------------------------------------------------------------------ Figurants chorégraphiés
/** Un personnage à l'instant T (calculé par jeu.ts, fonction pure du temps). */
export type Fig = {
  id: string;
  tenue: Tenue;
  p: V3;
  ry: number;
  pose: Pose;
  echelle: number;
  emotion?: Emotion;
  graine?: number;
  /** roulis du corps entier (plongeon du gardien) autour de l'axe du regard, pivot aux pieds */
  roulis?: number;
  /** objets dans la main droite / gauche (origine = bout de la main, y vers le bas) */
  mainD?: React.ReactNode;
  mainG?: React.ReactNode;
  /** gants de gardien (couleur) */
  gants?: string;
  ombre?: number;
  /** objet porté (clé du dictionnaire `objets` de <Figures>), placé dans le repère de l'avatar (sol, +z devant) */
  objet?: string;
  objetPos?: V3;
  objetEchelle?: number;
  /** second objet porté (même dictionnaire), placé dans le repère de l'avatar */
  objet2?: string;
  objet2Pos?: V3;
  /** fondu (0..1) */
  opacite?: number;
  /** tangage du corps entier (pivot aux pieds) : −π/2 = allongé sur le dos, tête vers l'arrière */
  rx?: number;
};
const Gant: React.FC<{ c: string }> = ({ c }) => (
  <mesh position={[0, 0.02, 0]}>
    <boxGeometry args={[0.5, 0.3, 0.5]} />
    <meshBasicMaterial color={c} />
  </mesh>
);
export const Figures: React.FC<{ figs: Fig[]; frame: number; teinte: Teinte; ombre?: number; objets?: Record<string, React.ReactNode> }> = ({ figs, frame, teinte, ombre = 0.4, objets = {} }) => (
  <>
    {figs.map((f) => {
      const mD = f.mainD ?? (f.gants ? <Gant c={f.gants} /> : undefined);
      const mG = f.mainG ?? (f.gants ? <Gant c={f.gants} /> : undefined);
      const av = (
        <Avatar p={f.roulis ? [0, 0, 0] : f.p} ry={f.ry} pose={f.pose} tenue={f.tenue} emotion={f.emotion ?? "neutre"} frame={frame} graine={f.graine ?? 0.3} teinte={teinte} echelle={f.echelle} mainD={mD} mainG={mG} opacite={f.opacite ?? 1} rx={f.rx ?? 0}>
          {f.objet && objets[f.objet] ? (
            <group position={f.objetPos ?? [0, 1.75, 0.8]} scale={f.objetEchelle ?? 1}>
              {objets[f.objet]}
            </group>
          ) : null}
          {f.objet2 && objets[f.objet2] ? <group position={f.objet2Pos ?? [0, 0, 0]}>{objets[f.objet2]}</group> : null}
        </Avatar>
      );
      // plongeon : le corps pivote autour de l'axe du regard (repère : avant = (sin ry, 0, cos ry))
      const roul = f.roulis ? (
        <group position={f.p} rotation={[0, f.ry, 0]}>
          <group rotation={[0, 0, f.roulis]}>
            <group rotation={[0, -f.ry, 0]}>{av}</group>
          </group>
        </group>
      ) : (
        av
      );
      return (
        <group key={f.id}>
          {roul}
          {(f.ombre ?? ombre) > 0 && <Ombre x={f.p[0]} z={f.p[2]} y={0.06} r={0.85 * f.echelle} o={f.ombre ?? ombre} etire={1.3} />}
        </group>
      );
    })}
  </>
);

/** Lacet pour regarder de a vers b. */
export const ryVers = (a: V3 | [number, number, number], b: V3 | [number, number, number]) => Math.atan2(b[0] - a[0], b[2] - a[2]);
