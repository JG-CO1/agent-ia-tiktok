/**
 * « École / Diapason » — objets dynamiques : le DIAPASON (armoire de laiton, grand pavillon, double dent qui vibre, écran à diodes),
 * la CLOCHE de bronze (balancier, battant), les pigeons, anneaux d'ondes dorées, notes de musique, micro, canne-diapason, verres qui tremblent,
 * éclats de plâtre, planches et porte condamnée, corde coupée, étiquettes de chiffre, nuages de particules.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, teinter, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { entre, lisse, mel } from "../../maths";
import { couleurChiffre, texAnneau, texCadran, texNombre, texNote, COUL_ETAGE } from "./toile";

const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const UN: Teinte = [1, 1, 1];

// ------------------------------------------------------------------ Solides de révolution à facettes (ombrage cuit par face)
const revol = new Map<string, THREE.BufferGeometry>();
export function geoRevol(cle: string, profil: Array<[number, number]>, seg = 12): THREE.BufferGeometry {
  let g = revol.get(cle);
  if (!g) {
    const l = new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), seg).toNonIndexed();
    const p = l.getAttribute("position");
    const col = new Float32Array(p.count * 3);
    const L = new THREE.Vector3(-0.3, 0.7, 0.65).normalize();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i);
      b.fromBufferAttribute(p, i + 1);
      c.fromBufferAttribute(p, i + 2);
      n.crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize();
      const k = 0.42 + 0.7 * Math.max(0, Math.abs(n.dot(L)) * (n.dot(L) < 0 ? 0.55 : 1)) + ((i / 3) % 2 === 0 ? 0.04 : -0.04);
      for (let j = 0; j < 3; j++) col.set([k, k, k], (i + j) * 3);
    }
    l.setAttribute("color", new THREE.BufferAttribute(col, 3));
    l.computeBoundingSphere();
    g = l;
    revol.set(cle, g);
  }
  return g;
}
export const Revol: React.FC<{ g: THREE.BufferGeometry; c: string; t?: Teinte; p?: V3; r?: V3; s?: V3 | number; brut?: boolean; double?: boolean }> = ({ g, c, t = UN, p, r, s, brut, double }) => (
  <mesh geometry={g} position={p} rotation={r} scale={typeof s === "number" ? [s, s, s] : s}>
    <meshBasicMaterial vertexColors={!brut} color={teinter(c, t)} side={double ? THREE.DoubleSide : THREE.FrontSide} />
  </mesh>
);
/** Plan texturé (affiche, plaque, écran). */
export const Image: React.FC<{ p: V3; s: [number, number]; map: THREE.Texture; r?: V3; o?: number; c?: string; add?: boolean; ordre?: number }> = ({ p, s, map, r, o = 1, c = "#FFFFFF", add, ordre = 2 }) => (
  <mesh position={p} rotation={r} renderOrder={ordre}>
    <planeGeometry args={s} />
    <meshBasicMaterial map={map} transparent={o < 1 || !!add} opacity={o} toneMapped={false} color={c} depthWrite={!add && o >= 1} blending={add ? THREE.AdditiveBlending : THREE.NormalBlending} fog={false} />
  </mesh>
);

// ------------------------------------------------------------------ Particules
type Fn = (i: number, T: number, out: V3) => boolean;
export const Nuage: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; additif?: boolean; fn: Fn; fog?: boolean }> = ({ n, T, taille, couleur, opacite, additif = true, fn, fog = false }) => {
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
/** Poussière en suspension dans une boîte (grains clairs). */
export const Poussiere: React.FC<{ T: number; centre: V3; demi: V3; n?: number; opacite?: number; couleur?: string; taille?: number; chute?: number }> = ({ T, centre, demi, n = 120, opacite = 0.45, couleur = "#FFF1D2", taille = 0.07, chute = 0.07 }) => (
  <Nuage
    n={n}
    T={T}
    taille={taille}
    couleur={couleur}
    opacite={opacite}
    fn={(i, t, o) => {
      const h = 2 * demi[1];
      const y = (((alea(i * 3 + 1) * h - t * (chute + alea(i) * 0.09)) % h) + h) % h;
      o[0] = centre[0] + (alea(i * 7 + 2) - 0.5) * 2 * demi[0] + Math.sin(t * 0.25 + i) * 0.3;
      o[1] = centre[1] - demi[1] + y;
      o[2] = centre[2] + (alea(i * 11 + 3) - 0.5) * 2 * demi[2] + Math.cos(t * 0.2 + i * 1.3) * 0.3;
      return true;
    }}
  />
);
/** Étincelles qui jaillissent d'un point à t0 et montent / retombent (durée `dur`). */
export const Etincelles: React.FC<{ T: number; t0: number; p: V3; n?: number; r?: number; dur?: number; couleur?: string; taille?: number; g?: number }> = ({ T, t0, p, n = 28, r = 1, dur = 1.4, couleur = "#FFD86A", taille = 0.2, g = -0.5 }) => {
  if (T < t0 || T > t0 + dur) return null;
  const u = (T - t0) / dur;
  return (
    <Nuage
      n={n}
      T={T}
      taille={taille}
      couleur={couleur}
      opacite={Math.min(1, 1.6 * (1 - u))}
      fn={(i, t, o) => {
        const a = alea(i * 7) * Math.PI * 2;
        const b = (alea(i * 11) - 0.5) * 2;
        const v = 0.5 + alea(i * 13) * 1.6;
        const k = t - t0;
        o[0] = p[0] + Math.sin(a) * Math.sqrt(1 - b * b) * v * k * r;
        o[1] = p[1] + b * v * k * r + 0.5 * k + 0.5 * g * k * k;
        o[2] = p[2] + Math.cos(a) * Math.sqrt(1 - b * b) * v * k * r;
        return true;
      }}
    />
  );
};

// ------------------------------------------------------------------ Anneaux d'ondes dorées et notes de musique
/** Anneaux d'onde émis depuis `p` entre t0 et t1, toutes les `pas` secondes ; chaque anneau grandit à `vit` unités/s et vit `vie` s. */
export const Anneaux: React.FC<{ T: number; p: V3; t0: number; t1: number; pas?: number; vit?: number; vie?: number; taille0?: number; couleur?: string; o?: number }> = ({ T, p, t0, t1, pas = 0.55, vit = 5, vie = 1.9, taille0 = 1.2, couleur = "#FFD060", o = 0.9 }) => {
  if (T < t0 || T > t1 + vie) return null;
  const i0 = Math.max(0, Math.ceil((T - vie - t0) / pas));
  const i1 = Math.min(Math.floor((t1 - t0) / pas), Math.floor((T - t0) / pas));
  const out: React.ReactNode[] = [];
  for (let i = i0; i <= i1; i++) {
    const age = T - (t0 + i * pas);
    if (age < 0 || age > vie) continue;
    const u = age / vie;
    const d = taille0 + age * vit;
    out.push(
      <sprite key={i} position={p} scale={[d, d, 1]} renderOrder={6}>
        <spriteMaterial map={texAnneau()} color={couleur} transparent opacity={o * (1 - u) * Math.min(1, age * 8)} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>,
    );
  }
  return <>{out}</>;
};
/** Notes de musique qui montent en ondulant (n notes, étalées dans le temps) entre t0 et t1. */
export const Notes: React.FC<{ T: number; p: V3; t0: number; t1: number; n?: number; vie?: number; taille?: number; couleur?: string; ecart?: number; hauteur?: number }> = ({ T, p, t0, t1, n = 6, vie = 2.2, taille = 0.8, couleur = "#FFD870", ecart = 1.6, hauteur = 3.2 }) => {
  if (T < t0 || T > t1 + vie) return null;
  const out: React.ReactNode[] = [];
  const pas = Math.max(0.12, (t1 - t0) / Math.max(1, n * ((t1 - t0) / vie || 1)));
  const total = Math.floor((t1 - t0) / pas);
  for (let i = Math.max(0, Math.ceil((T - vie - t0) / pas)); i <= Math.min(total, Math.floor((T - t0) / pas)); i++) {
    const age = T - (t0 + i * pas);
    if (age < 0 || age > vie) continue;
    const u = age / vie;
    const a = alea(i * 5 + 1) * 6.28;
    const x = p[0] + Math.sin(a) * ecart * (0.3 + u) + Math.sin(age * 3 + i) * 0.15;
    const y = p[1] + u * hauteur;
    const z = p[2] + Math.cos(a) * ecart * (0.3 + u) * 0.6;
    out.push(
      <sprite key={i} position={[x, y, z]} scale={[taille, taille, 1]} renderOrder={7}>
        <spriteMaterial map={texNote(i % 3 === 0)} color={couleur} transparent opacity={Math.min(1, u * 6) * (1 - u * u)} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>,
    );
  }
  return <>{out}</>;
};

// ------------------------------------------------------------------ Étiquette de chiffre au-dessus d'un élève
export const Etiquette: React.FC<{ p: V3; v: number; o?: number; s?: number }> = ({ p, v, o = 1, s = 1 }) => (
  <group position={p}>
    <sprite scale={[2.6 * s, 1.3 * s, 1]} renderOrder={9}>
      <spriteMaterial map={texNombre(v)} transparent opacity={o} depthWrite={false} fog={false} />
    </sprite>
    <sprite scale={[5 * s, 3 * s, 1]} renderOrder={8}>
      <spriteMaterial map={halo()} color={couleurChiffre(v)} transparent opacity={0.35 * o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </sprite>
  </group>
);

// ------------------------------------------------------------------ LE DIAPASON : armoire de laiton, pavillon, fourche qui vibre, écran
const PROFIL_PAVILLON: Array<[number, number]> = Array.from({ length: 11 }, (_, i) => {
  const t = i / 10;
  return [0.38 + 1.7 * Math.pow(t, 2.1), t * 3.9] as [number, number];
});
const PROFIL_PAVILLON_INT: Array<[number, number]> = PROFIL_PAVILLON.map(([r, y]) => [Math.max(0.05, r - 0.16), y]);
export type EtatDiapason = {
  texte: string;
  couleur: string;
  secousse: number; // amplitude de vibration des dents
  chaleur: number; // 0..1 : rouge d'emballement
  niveau: number; // 0..9 : diodes d'étage
  lueur: number; // 0..1 : bouche du pavillon éclairée d'or
  fond?: string;
};
export const Diapason: React.FC<{ p: V3; T: number; e: EtatDiapason; t?: Teinte }> = ({ p, T, e, t = UN }) => {
  const sx = e.secousse > 0 ? Math.sin(T * 61) * e.secousse : 0;
  const sy = e.secousse > 0 ? Math.sin(T * 47 + 1) * e.secousse * 0.5 : 0;
  const rouge = e.chaleur;
  const lait = (k: number) => (rouge > 0.01 ? `#${new THREE.Color("#B88A3C").lerp(new THREE.Color("#E0502A"), Math.min(1, rouge * 0.5)).multiplyScalar(k).getHexString()}` : `#${new THREE.Color("#B88A3C").multiplyScalar(k).getHexString()}`);
  return (
    <group position={p} rotation={[0, 0, e.secousse > 0 ? sx * 0.05 : 0]} scale={1}>
      <group position={[sx * 0.25, sy * 0.2, 0]}>
        <Bloc p={[0, 0.2, 0]} s={[4.0, 0.4, 3.2]} c="#4C555C" t={t} />
        <Bloc p={[0, 0.5, 0]} s={[3.5, 0.2, 2.8]} c="#6B747A" t={t} />
        <Bloc p={[0, 2.2, 0]} s={[3.0, 3.4, 2.4]} c={lait(1)} t={t} />
        <Bloc p={[0, 4.0, 0]} s={[3.3, 0.24, 2.7]} c="#E3BE6A" t={t} />
        {[-1, 1].map((s) => (
          <Bloc key={s} p={[s * 1.58, 2.2, 1.0]} s={[0.2, 3.4, 0.5]} c="#8E6A2C" t={t} />
        ))}
        {/* panneau bas : cadrans, manettes */}
        <Bloc p={[0, 1.0, 1.22]} s={[2.5, 0.7, 0.06]} c="#8E6A2C" t={t} />
        {[-0.8, 0, 0.8].map((x, i) => (
          <group key={i}>
            <Bloc p={[x, 1.0, 1.28]} s={[0.46, 0.46, 0.08]} c="#E8E2D0" t={t} />
            <Bloc p={[x, 1.0, 1.33]} s={[0.04, 0.34, 0.04]} c="#3A2A1C" t={t} r={[0, 0, Math.sin(T * (2 + i)) * (0.4 + e.secousse * 2) + i - 1]} />
          </group>
        ))}
        {/* rangée de diodes d'étage (9) */}
        {Array.from({ length: 9 }, (_, i) => {
          const allume = e.niveau > i + 0.5;
          return <Bloc key={i} p={[-1.12 + i * 0.28, 1.65, 1.24]} s={[0.2, 0.2, 0.08]} c={allume ? COUL_ETAGE[i] : "#2A2218"} brut t={allume ? [1.15, 1.15, 1.15] : t} />;
        })}
        {/* écran */}
        <Bloc p={[0, 2.75, 1.2]} s={[2.6, 1.4, 0.12]} c="#3A2A18" t={t} />
        <mesh position={[0, 2.75, 1.27]} renderOrder={3}>
          <planeGeometry args={[2.4, 1.2]} />
          <meshBasicMaterial map={texCadran(e.texte, e.couleur, e.fond)} toneMapped={false} fog={false} />
        </mesh>
        {/* pavillon : lathe tourné vers l'avant et vers le haut */}
        <group position={[0, 4.15, 0.2]} rotation={[0.98, 0, 0]}>
          <Revol g={geoRevol("pav", PROFIL_PAVILLON, 12)} c={lait(1.1)} t={t} double />
          <Revol g={geoRevol("pavI", PROFIL_PAVILLON_INT, 12)} c="#3A2410" t={t} double />
          <Revol g={geoRevol("pavL", [[1.9, 3.78], [2.12, 3.9], [2.06, 4.0], [1.84, 3.9]], 12)} c="#EBC46C" t={t} double />
          <mesh position={[0, 3.95, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4}>
            <circleGeometry args={[1.86, 12]} />
            <meshBasicMaterial color={e.lueur > 0.02 ? "#FFE9A0" : "#2A1A0C"} transparent opacity={0.28 + 0.65 * e.lueur} depthWrite={false} fog={false} />
          </mesh>
        </group>
        {/* fourche : manche et deux dents qui vibrent */}
        <Bloc p={[0, 4.9, -0.6]} s={[0.5, 1.6, 0.5]} c="#C9A04A" t={t} />
        <Bloc p={[0, 5.8, -0.6]} s={[1.9, 0.4, 0.5]} c="#C9A04A" t={t} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.8 + s * sx * 0.9, 0, -0.6]}>
            <Bloc p={[0, 7.6, 0]} s={[0.46, 3.6, 0.5]} c="#E3BE6A" t={t} />
            <Bloc p={[0, 9.45, 0]} s={[0.46, 0.2, 0.5]} c="#F7DD94" t={t} />
          </group>
        ))}
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ LA CLOCHE : bronze, balancier, battant
const PROFIL_CLOCHE: Array<[number, number]> = [[0.05, 0.1], [0.55, 0.05], [0.7, -0.45], [0.95, -1.2], [1.25, -2.0], [1.55, -2.8], [1.9, -3.5], [2.3, -4.15], [2.62, -4.5], [2.78, -4.7], [2.5, -4.78]];
const PROFIL_CLOCHE_INT: Array<[number, number]> = PROFIL_CLOCHE.map(([r, y]) => [Math.max(0.05, r - 0.28), y + 0.2] as [number, number]);
export const Cloche: React.FC<{ p: V3; angle: number; glow: number; T: number; t?: Teinte }> = ({ p, angle, glow, T, t = UN }) => {
  const bronze = glow > 0.02 ? `#${new THREE.Color("#8A5A2A").lerp(new THREE.Color("#E0A84A"), Math.min(1, glow * 0.7)).getHexString()}` : "#8A5A2A";
  return (
    <group position={p}>
      {/* pivot axe z : la cloche pend et oscille en x */}
      <group rotation={[0, 0, angle]}>
        <Bloc p={[0, 0.3, 0]} s={[0.6, 0.7, 2.2]} c="#2B2A28" t={t} />
        <Revol g={geoRevol("cloche", PROFIL_CLOCHE, 14)} c={bronze} t={t} double />
        <Revol g={geoRevol("clocheI", PROFIL_CLOCHE_INT, 14)} c="#3A2410" t={t} double />
        <Revol g={geoRevol("clocheL", [[2.6, -4.45], [2.9, -4.62], [2.84, -4.78], [2.56, -4.62]], 14)} c="#D9A850" t={t} double />
        {glow > 0.02 && <sprite position={[0, -2.4, 3]} scale={[9 + glow * 5, 9 + glow * 5, 1]} renderOrder={5}><spriteMaterial map={halo()} color="#FFC84A" transparent opacity={0.6 * glow} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>}
        {/* battant (retardé) */}
        <group position={[0, -0.4, 0]} rotation={[0, 0, angle * 0.7 + Math.sin(T * 6) * 0.04 * glow]}>
          <Bloc p={[0, -2.2, 0]} s={[0.16, 3.6, 0.16]} c="#3A2A1C" t={t} />
          <Bloc p={[0, -4.1, 0]} s={[0.55, 0.55, 0.55]} c="#C9A04A" t={t} />
        </group>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ Pigeon (ailes qui battent)
export const Pigeon: React.FC<{ p: V3; ry: number; vol: number; T: number; seed: number; t?: Teinte; e?: number }> = ({ p, ry, vol, T, seed, t = UN, e = 1 }) => {
  const claque = vol > 0 ? Math.sin(T * 26 + seed * 3) * 0.95 : 0;
  const ailes = vol > 0 ? 0.25 + claque : 1.25;
  const gris = ["#8E98A2", "#7C8892", "#A2ACB4", "#6F7A84"][seed % 4];
  return (
    <group position={p} rotation={[vol > 0 ? -0.15 : 0, ry, 0]} scale={e}>
      <Bloc p={[0, 0.3, 0]} s={[0.55, 0.42, 0.9]} c={gris} t={t} />
      <Bloc p={[0, 0.34, 0.1]} s={[0.4, 0.2, 0.5]} c="#C2CAD0" t={t} />
      <Bloc p={[0, 0.62, 0.5]} s={[0.3, 0.3, 0.3]} c={gris} t={t} />
      <Bloc p={[0, 0.58, 0.7]} s={[0.1, 0.07, 0.22]} c="#E8B84A" t={t} />
      <Bloc p={[0, 0.32, -0.6]} s={[0.3, 0.06, 0.45]} c="#5C6670" t={t} />
      <Bloc p={[0.14, 0.7, 0.62]} s={[0.05, 0.06, 0.05]} c="#101418" t={t} brut />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.26, 0.5, 0.05]} rotation={[0, 0, s * ailes]}>
          <Bloc p={[s * 0.45, 0, 0]} s={[0.9, 0.06, 0.62]} c={s > 0 ? "#6F7A84" : "#7A858F"} t={t} />
        </group>
      ))}
      {vol <= 0 && [-1, 1].map((s) => <Bloc key={s} p={[s * 0.12, 0.04, 0.1]} s={[0.05, 0.14, 0.05]} c="#C87A6A" t={t} />)}
    </group>
  );
};

// ------------------------------------------------------------------ Micro, canne-diapason, verres, éclats
/** Micro de l'Appel : tenu au bout du bras tendu (origine = bout de la main ; le micro s'étend vers l'avant, y négatif). */
export const Micro: React.FC<{ t?: Teinte }> = ({ t = UN }) => (
  <group>
    <Bloc p={[0, -0.14, 0.02]} s={[0.1, 0.42, 0.1]} c="#1E1E22" t={t} />
    <Bloc p={[0, -0.44, 0.02]} s={[0.26, 0.26, 0.26]} c="#AEB4BA" t={t} />
    <Bloc p={[0, -0.34, 0.02]} s={[0.3, 0.06, 0.3]} c="#2A2A2E" t={t} />
    <Bloc p={[0, -0.02, 0.02]} s={[0.13, 0.1, 0.13]} c="#B8893A" t={t} />
  </group>
);
/** Canne-diapason de M. Falsetto : manche de laiton, poignée en forme de fourche (origine = main, la canne descend). */
export const Canne: React.FC<{ t?: Teinte }> = ({ t = UN }) => (
  <group position={[0, 0, 0.05]}>
    <Bloc p={[0, -0.4, 0]} s={[0.1, 1.0, 0.1]} c="#D2AC56" t={t} />
    <Bloc p={[0, 0.14, 0]} s={[0.34, 0.1, 0.1]} c="#E8C46A" t={t} />
    {[-1, 1].map((s) => (
      <Bloc key={s} p={[s * 0.15, 0.42, 0]} s={[0.09, 0.5, 0.1]} c="#F2D888" t={t} />
    ))}
    <Bloc p={[0, -0.92, 0]} s={[0.14, 0.1, 0.14]} c="#4A3A28" t={t} />
  </group>
);
export const Verre: React.FC<{ p: V3; T: number; amp: number; seed: number; haut?: number }> = ({ p, T, amp, seed, haut = 0.5 }) => {
  const dx = amp * Math.sin(T * 53 + seed) * 0.05;
  const dz = amp * Math.sin(T * 47 + seed * 2) * 0.05;
  return (
    <group position={[p[0] + dx, p[1], p[2] + dz]} rotation={[amp * Math.sin(T * 41 + seed) * 0.05, 0, amp * Math.sin(T * 37 + seed) * 0.05]}>
      <Bloc p={[0, haut / 2, 0]} s={[0.34, haut, 0.34]} c="#D6E8F2" opacite={0.42} />
      <Bloc p={[0, haut * 0.34, 0]} s={[0.29, haut * 0.62, 0.29]} c="#7FC0E6" opacite={0.7} />
      <Bloc p={[0, 0.02, 0]} s={[0.38, 0.04, 0.38]} c="#C6D8E2" />
      <Bloc p={[0, haut * 0.66, 0]} s={[0.3 + amp * 0.05 * Math.sin(T * 30 + seed), 0.02, 0.3]} c="#EAF6FF" brut />
    </group>
  );
};
/** Éclat de plâtre / plâtras qui tombe : petit bloc clair qui tourne. */
export const Eclat: React.FC<{ p: V3; T: number; seed: number; s?: number }> = ({ p, T, seed, s = 0.18 }) => (
  <Bloc p={p} s={[s * (1 + alea(seed)), s * (0.6 + alea(seed + 1)), s * (1 + alea(seed + 2))]} c="#C9CCC8" r={[T * 3 + seed, T * 2 + seed * 2, T * 4]} />
);

// ------------------------------------------------------------------ Planches de la porte condamnée et corde coupée
export const Corde: React.FC<{ p: V3; T: number; long: number; sway?: number; t?: Teinte }> = ({ p, T, long, sway = 0.02, t = UN }) => {
  const a = Math.sin(T * 0.9) * sway;
  const seg = 14;
  return (
    <group position={p} rotation={[0, 0, a]}>
      {Array.from({ length: seg }, (_, i) => (
        <Bloc key={i} p={[0, -(i + 0.5) * (long / seg), 0]} s={[0.24, long / seg + 0.01, 0.24]} c={i % 2 ? "#9C8456" : "#8A7448"} t={t} r={[0, i * 0.4, 0]} />
      ))}
      {/* coupure nette, quelques brins fibreux */}
      <Bloc p={[0, -long - 0.01, 0]} s={[0.26, 0.04, 0.26]} c="#CBB78A" t={t} />
      {[[-0.07, 0.1], [0.08, 0.14], [0.0, 0.07]].map(([x, h], i) => (
        <Bloc key={i} p={[x, -long - h / 2, 0.02 * i]} s={[0.04, h, 0.04]} c="#CBB78A" t={t} r={[0, 0, x]} />
      ))}
    </group>
  );
};

export const Sparks = Etincelles;
export { teinter, entre, lisse, mel };
