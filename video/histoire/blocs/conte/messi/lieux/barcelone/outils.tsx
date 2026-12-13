/**
 * Outils du lieu « barcelone » (vidéo Messi) — copie adaptée des outils des lieux LeBron (un lieu n'importe rien d'un autre lieu) :
 * hasard stable, textures canevas, particules, incrustation collée à la caméra (16:9), titres typographiques propres (dates, lieux),
 * rendu des personnages avec retouches, niveau de détail et filtre par décor (`prefixe`).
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
export const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
export const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];
export const melT = (a: Teinte, b: Teinte, k: number): Teinte => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ------------------------------------------------------------------ Textures canevas
const memo = new Map<string, THREE.CanvasTexture>();
export function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void, rep = false): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    dessin(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (rep) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
    }
    t.needsUpdate = true;
    memo.set(cle, t);
  }
  return t;
}
const dyn = new Map<string, { tex: THREE.CanvasTexture; cle: string }>();
/** Texture redessinée seulement quand `cle` change. */
export function texDyn(id: string, w: number, h: number, cle: string, dessin: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let d = dyn.get(id);
  if (!d) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    d = { tex, cle: "" };
    dyn.set(id, d);
  }
  if (cle !== d.cle) {
    const c = (d.tex.image as HTMLCanvasElement).getContext("2d")!;
    dessin(c);
    d.tex.needsUpdate = true;
    d.cle = cle;
  }
  return d.tex;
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
/** Cylindre de ciel centré sur la caméra : le bas du dégradé (couleurs d'horizon) tombe à hauteur de la caméra (`dy` décale). */
export const CielDeg: React.FC<{ cam: V3; tex: THREE.Texture; dy?: number }> = ({ cam, tex, dy = 0 }) => (
  <group position={[cam[0], 0, cam[2]]}>
    <mesh position={[0, cam[1] + 190 + dy, 0]} renderOrder={-30}>
      <cylinderGeometry args={[600, 600, 760, 24, 1, true]} />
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
/** x, y : centre en fraction de l'écran (0 = centre, ±0,5 = bords, y > 0 = haut) ; w, h : taille en fractions de la LARGEUR et de la HAUTEUR de l'écran. */
export const Incrust: React.FC<{ e: EtatConte; tex: THREE.Texture; x?: number; y?: number; w: number; h: number; o: number; rot?: number; couleur?: string; additif?: boolean; ordre?: number }> = ({ e, tex, x = 0, y = 0, w, h, o, rot = 0, couleur = "#FFFFFF", additif = false, ordre = 40 }) => {
  const b = useBase(e);
  if (o < 0.005) return null;
  const d = 1.0;
  const Hs = b.H * d;
  const Ws = Hs * (16 / 9);
  const p = b.pos.clone().add(b.f.clone().multiplyScalar(d)).add(b.r.clone().multiplyScalar(x * Ws)).add(b.u.clone().multiplyScalar(y * Hs));
  return (
    <group position={p} quaternion={b.q}>
      <mesh rotation={[0, 0, rot]} renderOrder={ordre}>
        <planeGeometry args={[w * Ws, h * Hs]} />
        <meshBasicMaterial map={tex} color={couleur} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ Titres (dates, lieux, libellés factuels)
const TW = 2048;
const TH = 320;
/** Texture d'un titre : gros caractères blancs (Inter Display 900), ombre portée, filet d'accent sous le texte. */
export function texTitre(txt: string, accent = "#E3B04B", taille = 190): THREE.CanvasTexture {
  return texture(`titre|${txt}|${accent}|${taille}`, TW, TH, (c) => {
    c.clearRect(0, 0, TW, TH);
    let t = taille;
    c.font = `900 ${t}px ${POLICE}`;
    while (c.measureText(txt).width > TW - 120 && t > 40) {
      t -= 6;
      c.font = `900 ${t}px ${POLICE}`;
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    const w = c.measureText(txt).width;
    c.shadowColor = "rgba(0,0,0,0.75)";
    c.shadowBlur = 26;
    c.shadowOffsetY = 6;
    c.fillStyle = "#FFFFFF";
    c.fillText(txt, TW / 2, TH * 0.44);
    c.shadowBlur = 12;
    c.fillStyle = accent;
    c.fillRect(TW / 2 - Math.min(w, 900) * 0.32, TH * 0.86, Math.min(w, 900) * 0.64, 14);
  });
}
/**
 * Titre incrusté : apparaît à `t0` (fondu + léger zoom), disparaît à `t1`. `y` = hauteur du centre (fraction, > 0 = haut de l'écran ;
 * garder > 0,1 pour rester loin des sous-titres). `w` = largeur en fraction de l'écran.
 */
export const Titre: React.FC<{ e: EtatConte; T: number; txt: string; t0: number; t1: number; y?: number; x?: number; w?: number; accent?: string }> = ({ e, T, txt, t0, t1, y = 0.3, x = 0, w = 0.62, accent }) => {
  const o = k01(T, t0, t0 + 0.35) * (1 - k01(T, t1 - 0.35, t1));
  if (o < 0.01) return null;
  const s = 0.94 + 0.06 * lisse(entre(T, t0, t0 + 0.6));
  const h = w * (16 / 9) * (TH / TW);
  return <Incrust e={e} tex={texTitre(txt, accent)} x={x} y={y} w={w * s} h={h * s} o={o} />;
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
  /** décalage vertical (porté en triomphe, marche…) */
  dy?: number;
  /** décalage horizontal (monde) */
  dp?: V3;
  cache?: boolean;
  echelle?: number;
  rx?: number;
  /** halo autour du corps : [couleur, taille, opacité] */
  halo?: [string, number, number];
};
/**
 * Personnages du lieu dont l'identifiant commence par `prefixe` (ex. « barcelone.essai. ») : les `nbDetail` plus proches en avatar complet,
 * les autres en silhouette de blocs (foules, joueurs lointains).
 */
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
}> = ({ lieu, prefixe, data, T, frame, cam, teinte, retouche, ombres = true, portee = 170, nbDetail = 16 }) => (
  <>
    {visiblesDe(lieu, data, T, cam, portee)
      .filter((v) => v.id.startsWith(prefixe))
      .map(({ id, a, d }, i) => {
        const r = retouche?.(id, a, T) ?? {};
        if (r.cache) return null;
        const p: V3 = [a.p[0] + (r.dp?.[0] ?? 0), a.p[1] + (r.dy ?? 0) + (r.dp?.[1] ?? 0), a.p[2] + (r.dp?.[2] ?? 0)];
        const op = r.opacite ?? (a.fantome ? 0.5 : 1);
        const ech = r.echelle ?? a.echelle;
        const rx = r.rx ?? a.rx;
        if (i >= nbDetail) return <Silhouette key={id} a={{ ...a, p, echelle: ech, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose }} t={teinte(a.p, id)} />;
        return (
          <group key={id}>
            <Avatar p={p} ry={r.ry ?? a.ry} pose={r.pose ?? a.pose} tenue={a.tenue} emotion={r.emotion ?? a.emotion} frame={frame} graine={a.graine} teinte={teinte(a.p, id)} echelle={ech} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={op} rx={rx} mainD={r.mainD} mainG={r.mainG}>
              {r.enfant}
            </Avatar>
            {ombres && d < 70 && rx === 0 && op > 0.6 && <Ombre x={a.p[0] + (r.dp?.[0] ?? 0)} z={a.p[2] + (r.dp?.[2] ?? 0)} y={a.p[1] + 0.075} r={0.85 * ech} o={0.4} etire={1.3} />}
            {r.halo && <Lueur p={[p[0], p[1] + 1.7 * ech, p[2]]} s={r.halo[1]} c={r.halo[0]} o={r.halo[2]} />}
          </group>
        );
      })}
  </>
);

/** Lacet pour regarder de a vers b. */
export const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Point devant les pieds d'un acteur (repère : +z devant lui, x vers sa gauche). */
export function devant(a: Acteur, v: V3): V3 {
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
}
