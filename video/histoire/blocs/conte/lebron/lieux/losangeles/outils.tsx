/**
 * Outils React du lieu « losangeles » (copie adaptée des outils du lieu « epoques », même auteur) (vidéo LeBron) : textures canevas, ciel en dégradé, particules, personnages avec retouches,
 * balle CUBIQUE orange (rebonds déterministes), anneau + filet, coupes et trophées dorés génériques (aucune inscription),
 * incrustation collée à la caméra (16:9). Rien n'est importé d'un autre lieu.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, Bloc, type Pose, type Teinte } from "../../../../avatar";
import { halo, type Emotion } from "../../../../textures";
import { Lueur, Ombre, type DonneesConte, type EtatConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { visiblesDe } from "../../../longue/contrat";
import { entre, lisse, mel } from "../../../../maths";

export const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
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
export const Incrust: React.FC<{ e: EtatConte; tex: THREE.Texture; x?: number; y?: number; w: number; h: number; o: number; couleur?: string; additif?: boolean }> = ({ e, tex, x = 0, y = 0, w, h, o, couleur = "#FFFFFF", additif = false }) => {
  const b = useBase(e);
  if (o < 0.005) return null;
  const d = 1.0;
  const Hs = b.H * d;
  const Ws = Hs * (16 / 9);
  const p = b.pos.clone().add(b.f.clone().multiplyScalar(d)).add(b.r.clone().multiplyScalar(x * Ws)).add(b.u.clone().multiplyScalar(y * Hs));
  return (
    <group position={p} quaternion={b.q}>
      <mesh renderOrder={40}>
        <planeGeometry args={[w * Ws, h * Hs]} />
        <meshBasicMaterial map={tex} color={couleur} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} />
      </mesh>
    </group>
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
}> = ({ lieu, data, T, frame, cam, teinte, retouche, portee = 160 }) => (
  <>
    {visiblesDe(lieu, data, T, cam, portee).map(({ id, a, d }) => {
      const r = retouche?.(id, a, T) ?? {};
      if (r.cache) return null;
      const p = r.p ?? a.p;
      const op = r.opacite ?? 1;
      return (
        <group key={id}>
          <Avatar p={p} ry={r.ry ?? a.ry} pose={r.pose ?? a.pose} tenue={a.tenue} emotion={r.emotion ?? a.emotion} frame={frame} graine={a.graine} teinte={r.teinte ?? teinte(p, id)} echelle={a.echelle} sansClin={a.sansClin} opacite={op} rx={a.rx} mainD={r.mainD} mainG={r.mainG} />
          {r.ombre !== false && d < 80 && op > 0.6 && <Ombre x={p[0]} z={p[2]} y={0.075} r={0.85 * a.echelle} o={0.42} etire={1.3} />}
          {r.halo && <Lueur p={[p[0], p[1] + 1.7 * a.echelle, p[2]]} s={r.halo[1]} c={r.halo[0]} o={r.halo[2]} />}
        </group>
      );
    })}
  </>
);
/** Lacet pour regarder de `a` vers `b`. */
export const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Point du repère local d'un avatar (pieds en `p`, lacet `ry`, taille `e`) exprimé dans le monde. */
export function loc(p: V3, ry: number, e: number, l: V3): V3 {
  return [p[0] + (l[0] * Math.cos(ry) + l[2] * Math.sin(ry)) * e, p[1] + l[1] * e, p[2] + (-l[0] * Math.sin(ry) + l[2] * Math.cos(ry)) * e];
}

// ------------------------------------------------------------------ Balle cubique (rebonds déterministes)
export const R_CUBE = 0.34;
/** Balle de basket CUBIQUE orange (façon jeu de blocs), coutures noires, rotation de roulis. */
export const BalleCube: React.FC<{ p: V3; rot: V3; s?: number; lueur?: number }> = ({ p, rot, s = 1, lueur = 0 }) => {
  const c = R_CUBE * 2;
  const n = "#1A120C";
  return (
    <group position={p} rotation={rot} scale={s}>
      <Bloc s={[c, c, c]} c="#F07A1E" />
      <Bloc s={[c * 1.004, c * 0.86, c * 0.86]} c="#F58A2C" />
      <Bloc s={[c * 0.86, c * 1.004, c * 0.86]} c="#E8701A" />
      <Bloc s={[c * 0.86, c * 0.86, c * 1.004]} c="#F2822A" />
      {/* coutures : trois bandes qui ceinturent le cube */}
      <Bloc s={[c * 1.012, 0.04, c * 1.012]} c={n} />
      <Bloc s={[0.04, c * 1.012, c * 1.012]} c={n} />
      <Bloc s={[c * 1.012, c * 1.012, 0.04]} c={n} />
      {lueur > 0.01 && <Lueur p={[0, 0, 0]} s={2.6 * lueur} c="#FFB25A" o={0.55 * lueur} />}
    </group>
  );
};
export type Rebonds = { t0: number; p0: V3; v: V3; periode: number; haut: number; amorti?: number; tourne?: number };
/** Balle qui rebondit en ligne droite : position, rotation et indice du rebond courant (T < t0 : immobile au départ). */
export function rebondir(T: number, r: Rebonds): { p: V3; rot: V3; k: number } {
  const dt = Math.max(0, T - r.t0);
  const k = Math.floor(dt / r.periode);
  const u = dt / r.periode - k;
  const h = r.haut * Math.pow(r.amorti ?? 1, k);
  const y = r.p0[1] + R_CUBE + h * 4 * u * (1 - u);
  const tr = r.tourne ?? 3.2;
  return { p: [r.p0[0] + r.v[0] * dt, y, r.p0[2] + r.v[2] * dt], rot: [dt * tr, dt * tr * 0.35, dt * tr * 0.2], k };
}
/** Instants d'impact au sol entre `a` et `b` (pour les sons). */
export function impacts(r: Rebonds, a: number, b: number): number[] {
  const out: number[] = [];
  for (let k = 0; k < 400; k++) {
    const t = r.t0 + k * r.periode;
    if (t > b) break;
    if (t >= a) out.push(t);
  }
  return out;
}

// ------------------------------------------------------------------ Anneau + filet (animé par `swish`, secondes depuis le passage)
export const Anneau: React.FC<{ p: V3; swish?: number; ry?: number; couleur?: string; t?: Teinte }> = ({ p, swish = -1, ry = 0, couleur = "#F2601B", t }) => {
  const s = swish > 0 && swish < 1.4 ? Math.exp(-swish * 4.5) * Math.cos(swish * 22) : 0;
  const blanc = t ? new THREE.Color("#F4F4F4").multiply(new THREE.Color(t[0], t[1], t[2])) : new THREE.Color("#F4F4F4");
  const anneau = t ? new THREE.Color(couleur).multiply(new THREE.Color(t[0], t[1], t[2])) : new THREE.Color(couleur);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh rotation={[PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.055, 6, 18]} />
        <meshBasicMaterial color={anneau} />
      </mesh>
      <group scale={[1 + 0.3 * s, 1 + 0.18 * s, 1 + 0.3 * s]}>
        {Array.from({ length: 10 }, (_, i) => (
          <group key={i} rotation={[0, (i / 10) * PI * 2, 0]}>
            <mesh position={[0.47, -0.5, 0]} rotation={[0, 0, 0.31]} scale={[0.04, 1.0, 0.04]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial color={blanc} />
            </mesh>
          </group>
        ))}
        {[-0.3, -0.7].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} rotation={[PI / 2, 0, 0]}>
            <torusGeometry args={[0.42 - i * 0.17, 0.018, 4, 14]} />
            <meshBasicMaterial color={blanc} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ Coupe et trophée dorés génériques (aucune inscription)
const OR = "#F5C542";
const OR2 = "#C9962A";
const ETEINT = "#2A3246";
const ETEINT2 = "#1E2536";
/** Grande coupe dorée générique sur socle : `allume` 0 (éteinte, bleu nuit) → 1 (or, halo). */
export const Coupe: React.FC<{ p: V3; allume: number; t?: Teinte; echelle?: number; ry?: number }> = ({ p, allume, t = [1, 1, 1], echelle = 1, ry = 0 }) => {
  const on = allume > 0.5;
  const c1 = on ? OR : ETEINT;
  const c2 = on ? OR2 : ETEINT2;
  return (
    <group position={p} scale={echelle} rotation={[0, ry, 0]}>
      <Bloc p={[0, 0.7, 0]} s={[1.7, 1.4, 1.7]} c={on ? "#3B2A18" : "#151A26"} t={t} />
      <Bloc p={[0, 1.45, 0]} s={[1.9, 0.1, 1.9]} c={on ? "#A9802F" : "#232B3C"} t={t} />
      <Bloc p={[0, 1.66, 0]} s={[1.0, 0.32, 1.0]} c={c2} t={t} brut={on} />
      <Bloc p={[0, 2.2, 0]} s={[0.34, 0.8, 0.34]} c={c1} t={t} brut={on} />
      <Bloc p={[0, 2.68, 0]} s={[0.8, 0.2, 0.8]} c={c2} t={t} brut={on} />
      <Bloc p={[0, 3.2, 0]} s={[1.15, 0.85, 1.15]} c={c1} t={t} brut={on} />
      <Bloc p={[0, 3.72, 0]} s={[1.45, 0.24, 1.45]} c={c1} t={t} brut={on} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bloc p={[s * 0.86, 3.32, 0]} s={[0.2, 0.62, 0.2]} c={c2} t={t} brut={on} />
          <Bloc p={[s * 0.72, 3.62, 0]} s={[0.36, 0.16, 0.2]} c={c2} t={t} brut={on} />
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
/** Trophée de meilleur joueur générique : colonne fine surmontée d'une balle dorée (aucune inscription). */
export const TropheeBalle: React.FC<{ p: V3; allume: number; t?: Teinte; echelle?: number }> = ({ p, allume, t = [1, 1, 1], echelle = 1 }) => {
  const on = allume > 0.5;
  const c1 = on ? OR : ETEINT;
  const c2 = on ? OR2 : ETEINT2;
  return (
    <group position={p} scale={echelle}>
      <Bloc p={[0, 0.7, 0]} s={[1.5, 1.4, 1.5]} c={on ? "#3B2A18" : "#151A26"} t={t} />
      <Bloc p={[0, 1.5, 0]} s={[1.1, 0.2, 1.1]} c={c2} t={t} brut={on} />
      <Bloc p={[0, 2.3, 0]} s={[0.36, 1.4, 0.36]} c={c1} t={t} brut={on} />
      <Bloc p={[0, 3.05, 0]} s={[0.7, 0.14, 0.7]} c={c2} t={t} brut={on} />
      <Bloc p={[0, 3.55, 0]} s={[0.86, 0.86, 0.86]} c={c1} t={t} brut={on} r={[0.3, 0.6, 0.1]} />
      {allume > 0.02 && (
        <>
          <Lueur p={[0, 3.5, 0.3]} s={6.4 * allume} c="#FFD777" o={0.7 * allume} />
          <Lueur p={[0, 3.5, 0.3]} s={2.2 * allume} c="#FFF4D0" o={0.85 * allume} />
        </>
      )}
    </group>
  );
};
export { mel };
