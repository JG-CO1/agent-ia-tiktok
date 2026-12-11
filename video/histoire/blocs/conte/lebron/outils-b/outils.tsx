/**
 * Outils React communs aux lieux « lycee », « draft » et « paris » de la vidéo LeBron (agent B ; repris et adaptés des outils du lieu « terrain » de la vidéo Jordan) :
 * textures canevas, textes typographiques, cartons collés à la caméra, ciel en dégradé, particules, personnages avec retouches, ballon, anneau + filet, trophée stylisé.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../geo";
import type { Cam } from "../../../maths";
import { Avatar, Bloc, type Pose, type Teinte } from "../../../avatar";
import { halo, type Emotion } from "../../../textures";
import { Ombre, Lueur, type DonneesConte } from "../../lib";
import type { Acteur } from "../../../ville/foule";
import { visiblesDe } from "../../longue/contrat";
import { H_PANIER, PI, R_ANNEAU, R_BALLE } from "./pure";

export { PI };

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

// ------------------------------------------------------------------ Personnages
export type Retouche = {
  ry?: number;
  p?: V3;
  pose?: Pose;
  emotion?: Emotion;
  mainD?: React.ReactNode;
  mainG?: React.ReactNode;
  opacite?: number;
  dy?: number;
  cache?: boolean;
  ombre?: boolean;
  halo?: [string, number, number];
  echelle?: number;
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
}> = ({ lieu, data, T, frame, cam, teinte, retouche, portee = 200 }) => (
  <>
    {visiblesDe(lieu, data, T, cam, portee).map(({ id, a, d }) => {
      const r = retouche?.(id, a, T) ?? {};
      if (r.cache) return null;
      const q = r.p ?? a.p;
      const p: V3 = [q[0], q[1] + (r.dy ?? 0), q[2]];
      const e = r.echelle ?? a.echelle;
      const op = r.opacite ?? 1;
      return (
        <group key={id}>
          <Avatar p={p} ry={r.ry ?? a.ry} pose={r.pose ?? a.pose} tenue={a.tenue} emotion={r.emotion ?? a.emotion} frame={frame} graine={a.graine} teinte={teinte(q, id)} echelle={e} sansClin={a.sansClin} opacite={op} rx={a.rx} mainD={r.mainD} mainG={r.mainG} />
          {r.ombre !== false && d < 90 && <Ombre x={q[0]} z={q[2]} y={q[1] + 0.075} r={0.85 * e} o={0.4} etire={1.3} />}
          {r.halo && <Lueur p={[p[0], p[1] + 1.7 * e, p[2]]} s={r.halo[1]} c={r.halo[0]} o={r.halo[2]} />}
        </group>
      );
    })}
  </>
);

// ------------------------------------------------------------------ Ballon
export const Balle: React.FC<{ p: V3; T: number; r?: number }> = ({ p, T, r = R_BALLE }) => (
  <group position={p} rotation={[T * 5.1, T * 3.3, 0]}>
    <mesh>
      <icosahedronGeometry args={[r, 1]} />
      <meshBasicMaterial color="#F08A28" />
    </mesh>
    {[[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]].map((q, i) => (
      <mesh key={i} rotation={q as [number, number, number]}>
        <torusGeometry args={[r * 1.012, 0.014, 4, 20]} />
        <meshBasicMaterial color="#14110E" />
      </mesh>
    ))}
  </group>
);
/** Balle de baseball (blanche, deux coutures rouges). */
export const BalleBase: React.FC<{ p: V3; T: number }> = ({ p, T }) => (
  <group position={p} rotation={[T * 9, T * 4, 0]}>
    <mesh>
      <icosahedronGeometry args={[0.16, 1]} />
      <meshBasicMaterial color="#F6F2E6" />
    </mesh>
    <mesh rotation={[0, 0, PI / 2]}>
      <torusGeometry args={[0.162, 0.012, 4, 14]} />
      <meshBasicMaterial color="#C8352B" />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ Anneau + filet (animé par `swish`)
export const Anneau: React.FC<{ p: V3; swish: number; ry?: number; couleur?: string }> = ({ p, swish, ry = 0, couleur = "#F2601B" }) => {
  const s = swish > 0 && swish < 1.4 ? Math.exp(-swish * 4.5) * Math.cos(swish * 22) : 0;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh rotation={[PI / 2, 0, 0]}>
        <torusGeometry args={[R_ANNEAU, 0.055, 6, 18]} />
        <meshBasicMaterial color={couleur} />
      </mesh>
      <group scale={[1 + 0.3 * s, 1 + 0.18 * s, 1 + 0.3 * s]}>
        {Array.from({ length: 10 }, (_, i) => (
          <group key={i} rotation={[0, (i / 10) * PI * 2, 0]}>
            <mesh position={[0.47, -0.5, 0]} rotation={[0, 0, 0.31]} scale={[0.04, 1.0, 0.04]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial color="#F4F4F4" />
            </mesh>
          </group>
        ))}
        {[-0.3, -0.7].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} rotation={[PI / 2, 0, 0]}>
            <torusGeometry args={[R_ANNEAU - 0.2 - i * 0.17, 0.018, 4, 14]} />
            <meshBasicMaterial color="#F4F4F4" />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ Trophée stylisé (coupe dorée générique, aucune inscription)
const OR = "#F5C542";
const OR2 = "#C9962A";
export const Trophee: React.FC<{ p: V3; allume: number; t?: Teinte; echelle?: number }> = ({ p, allume, t = [1, 1, 1], echelle = 1 }) => {
  const c1 = allume > 0.5 ? OR : "#3A4254";
  const c2 = allume > 0.5 ? OR2 : "#2A3140";
  return (
    <group position={p} scale={echelle}>
      <Bloc p={[0, 0.5, 0]} s={[1.9, 1.0, 1.9]} c={allume > 0.5 ? "#8A6E3A" : "#2D3340"} t={t} />
      <Bloc p={[0, 1.08, 0]} s={[1.5, 0.16, 1.5]} c={c2} t={t} />
      <Bloc p={[0, 1.55, 0]} s={[0.42, 0.9, 0.42]} c={c1} t={t} brut={allume > 0.5} />
      <Bloc p={[0, 2.1, 0]} s={[1.15, 0.28, 1.15]} c={c2} t={t} />
      <Bloc p={[0, 2.62, 0]} s={[1.3, 0.78, 1.3]} c={c1} t={t} brut={allume > 0.5} />
      <Bloc p={[0, 3.12, 0]} s={[1.55, 0.3, 1.55]} c={c1} t={t} brut={allume > 0.5} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bloc p={[s * 0.95, 2.78, 0]} s={[0.22, 0.72, 0.22]} c={c2} t={t} />
          <Bloc p={[s * 0.82, 3.1, 0]} s={[0.4, 0.2, 0.22]} c={c2} t={t} />
        </group>
      ))}
      {allume > 0.02 && (
        <>
          <Lueur p={[0, 2.9, 0.4]} s={7.5 * allume} c="#FFD777" o={0.75 * allume} />
          <Lueur p={[0, 2.9, 0.4]} s={2.6 * allume} c="#FFF4D0" o={0.9 * allume} />
        </>
      )}
    </group>
  );
};

/** Batte de baseball tenue dans la main droite : le bout de la main est la poignée, la batte prolonge l'avant-bras. */
export const Batte: React.FC = () => (
  <>
    <Bloc p={[0, -0.05, 0]} s={[0.18, 0.2, 0.18]} c="#2A1D12" />
    <Bloc p={[0, -0.7, 0]} s={[0.22, 1.1, 0.22]} c="#D9B27A" />
    <Bloc p={[0, -1.4, 0]} s={[0.3, 0.5, 0.3]} c="#C9A064" />
  </>
);
/** Gant de baseball (main gauche). */
export const Gant: React.FC = () => (
  <>
    <Bloc p={[0, -0.05, 0.1]} s={[0.5, 0.42, 0.52]} c="#8A5A3A" />
    <Bloc p={[0, 0.0, 0.34]} s={[0.4, 0.3, 0.12]} c="#6E4630" />
  </>
);

/** Halo d'une lampe qui scintille (nuit). */
export const clignote = (T: number, i: number, a = 0.04) => 1 + a * Math.sin(T * 11 + i * 3.7) + a * 0.7 * Math.sin(T * 4.3 + i);
export { H_PANIER };

// ------------------------------------------------------------------ Textes typographiques (canevas) et cartons
export type Ligne = { t: string; taille: number; couleur: string; y: number; espace?: number; poids?: number; contour?: string };
/** Texture de texte centré (police Inter Display), fond transparent ou plaque sombre à liseré. */
export function texTexte(cle: string, lignes: Ligne[], w: number, h: number, fond?: { couleur: string; bord?: string; rayon?: number; marge?: number }): THREE.CanvasTexture {
  return texture(`txt-${cle}`, w, h, (c) => {
    c.clearRect(0, 0, w, h);
    if (fond) {
      const m = fond.marge ?? 6;
      c.fillStyle = fond.couleur;
      rr(c, m, m, w - 2 * m, h - 2 * m, fond.rayon ?? 18);
      c.fill();
      if (fond.bord) {
        c.strokeStyle = fond.bord;
        c.lineWidth = 6;
        rr(c, m + 8, m + 8, w - 2 * m - 16, h - 2 * m - 16, Math.max(4, (fond.rayon ?? 18) - 6));
        c.stroke();
      }
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    for (const l of lignes) {
      c.font = `${l.poids ?? 900} ${l.taille}px ${POLICE}`;
      (c as unknown as { letterSpacing: string }).letterSpacing = `${l.espace ?? 0}px`;
      c.lineWidth = Math.max(4, l.taille * 0.1);
      c.strokeStyle = l.contour ?? "rgba(0,0,0,0.7)";
      c.strokeText(l.t, w / 2, l.y);
      c.fillStyle = l.couleur;
      c.fillText(l.t, w / 2, l.y);
      (c as unknown as { letterSpacing: string }).letterSpacing = "0px";
    }
  });
}
const UP = new THREE.Vector3(0, 1, 0);
/**
 * Carton collé à la caméra (texte d'écran net, jamais caché par le décor) : `h` = hauteur en fraction de la hauteur d'image, (`x`, `y`) = centre en fractions de l'image
 * (0,0 = coin haut gauche). Garder y < 0,7 (les sous-titres occupent le bas).
 */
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
/** Opacité d'un texte qui apparaît à `t0` (fondu `f`) et disparaît à `t1`. */
export const apparait = (T: number, t0: number, t1 = Infinity, f = 0.3) => Math.min(Math.max(0, Math.min(1, (T - t0) / f)), Math.max(0, Math.min(1, (t1 - T) / f)));
