/**
 * « Faim-mémoire » — objets locaux : la pomme (entière, croquée), la cloche de cantine, le détecteur des agents, la gélule, le pain,
 * le verre d'eau, la tige (manche de serpillière), la bulle de souvenir (sphère dorée translucide avec un visage dedans) et des nuages
 * de particules (étincelles, poussière dorée).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, geometrieBloc, teinter, type Teinte } from "../../avatar";
import { halo } from "../../textures";

const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Sphère à facettes (ombrage cuit par face)
let sph: THREE.BufferGeometry | null = null;
export function sphereOmbree(): THREE.BufferGeometry {
  if (!sph) {
    const g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed();
    const p = g.getAttribute("position");
    const col = new Float32Array(p.count * 3);
    const L = new THREE.Vector3(-0.3, 0.75, 0.6).normalize();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i);
      b.fromBufferAttribute(p, i + 1);
      c.fromBufferAttribute(p, i + 2);
      n.crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize();
      const k = 0.6 + 0.5 * Math.max(0, n.dot(L));
      for (let j = 0; j < 3; j++) col.set([k, k, k], (i + j) * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    sph = g;
  }
  return sph;
}
const Boule: React.FC<{ p: V3; s: V3; c: string; t?: Teinte; brut?: boolean }> = ({ p, s, c, t, brut }) => (
  <mesh position={p} scale={s} geometry={sphereOmbree()}>
    <meshBasicMaterial vertexColors={!brut} color={teinter(c, t)} />
  </mesh>
);

// ------------------------------------------------------------------ La pomme (rayon 1 × s)
export const Pomme: React.FC<{ s?: number; mordue?: number; t?: Teinte; brille?: boolean }> = ({ s = 1, mordue = 0, t, brille = false }) => (
  <group scale={s}>
    <Boule p={[0, 0, 0]} s={[1, 0.92, 1]} c="#D3201A" t={t} />
    <Boule p={[0.18, 0.12, 0.1]} s={[0.8, 0.75, 0.8]} c="#E13A2A" t={t} />
    <Bloc p={[0.02, 0.98, 0]} s={[0.1, 0.34, 0.1]} c="#5A3A22" t={t} r={[0, 0, 0.18]} />
    <Bloc p={[0.28, 1.0, 0]} s={[0.46, 0.06, 0.22]} c="#4E9A34" t={t} r={[0, 0.3, 0.35]} />
    <Bloc p={[-0.5, 0.38, 0.78]} s={[0.18, 0.3, 0.06]} c="#FFC4B4" t={t} r={[0.1, 0, 0.3]} brut />
    {brille && <Bloc p={[-0.3, 0.62, 0.72]} s={[0.08, 0.12, 0.05]} c="#FFFFFF" t={t} r={[0.1, 0, 0.3]} brut />}
    {mordue > 0 && (
      <group scale={mordue}>
        <Boule p={[0.52, 0.18, 0.62]} s={[0.56, 0.5, 0.5]} c="#F4E8C6" t={t} />
        <Boule p={[0.62, 0.34, 0.8]} s={[0.4, 0.34, 0.3]} c="#FFF4D8" t={t} />
        {[[0.1, 0.62, 0.7], [0.3, 0.74, 0.58], [0.9, 0.5, 0.42], [0.98, 0.1, 0.4], [0.7, -0.22, 0.74]].map((p, i) => (
          <Boule key={i} p={p as V3} s={[0.14, 0.14, 0.14]} c={i % 2 ? "#F4E8C6" : "#B8231C"} t={t} />
        ))}
      </group>
    )}
  </group>
);

// ------------------------------------------------------------------ Cloche de cantine (dôme en gradins, poignée au sommet ; origine = centre de la base)
export const Cloche: React.FC<{ s?: number; t?: Teinte }> = ({ s = 1, t }) => (
  <group scale={s}>
    <Bloc p={[0, 0.07, 0]} s={[2.1, 0.14, 2.1]} c="#B8BEC4" t={t} />
    <Bloc p={[0, 0.3, 0]} s={[1.85, 0.34, 1.85]} c="#CDD2D6" t={t} />
    <Bloc p={[0, 0.62, 0]} s={[1.4, 0.3, 1.4]} c="#D7DBDE" t={t} />
    <Bloc p={[0, 0.88, 0]} s={[0.84, 0.24, 0.84]} c="#C4CACE" t={t} />
    <Bloc p={[0, 1.1, 0]} s={[0.34, 0.2, 0.34]} c="#8E949A" t={t} />
    <Bloc p={[-0.52, 0.5, 0.74]} s={[0.12, 0.5, 0.05]} c="#F4F6F8" t={t} brut />
  </group>
);

/** Assiette vide (disque blanc cassé à bord gris). Origine = dessus de la table. */
export const Assiette: React.FC<{ r?: number; t?: Teinte }> = ({ r = 0.6, t }) => (
  <group>
    <Bloc p={[0, 0.03, 0]} s={[r * 2, 0.06, r * 2]} c="#BDBCB4" t={t} />
    <Bloc p={[0, 0.07, 0]} s={[r * 1.5, 0.05, r * 1.5]} c="#E6E3DA" t={t} />
  </group>
);

// ------------------------------------------------------------------ Détecteur de l'agent (en main : origine = bout de la main, y vers le bas)
export const Detecteur: React.FC<{ T: number; t?: Teinte }> = ({ T, t }) => (
  <group>
    <Bloc p={[0, -0.22, 0.1]} s={[0.3, 0.52, 0.16]} c="#3A3F46" t={t} />
    <Bloc p={[0, -0.12, 0.19]} s={[0.22, 0.2, 0.03]} c="#6E8F7F" t={t} brut />
    <Bloc p={[0, 0.2, 0.1]} s={[0.04, 0.4, 0.04]} c="#8A9096" t={t} />
    <Bloc p={[0, 0.42, 0.1]} s={[0.09, 0.09, 0.09]} c="#C0302A" t={t} brut />
    <sprite position={[0, 0.42, 0.12]} scale={[0.5 + 0.1 * Math.sin(T * 6), 0.5 + 0.1 * Math.sin(T * 6), 1]} renderOrder={6}>
      <spriteMaterial map={halo()} color="#FF4A3A" transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  </group>
);

// ------------------------------------------------------------------ Gélule grise (en main : origine = bout de la main)
export const Gelule: React.FC<{ s?: number; t?: Teinte }> = ({ s = 1, t }) => (
  <group scale={s} position={[0, -0.04, 0.12]} rotation={[0, 0.5, 0.4]}>
    <Bloc p={[-0.1, 0, 0]} s={[0.2, 0.1, 0.1]} c="#B4B9BE" t={t} />
    <Bloc p={[0.1, 0, 0]} s={[0.2, 0.1, 0.1]} c="#5A6068" t={t} />
    <Bloc p={[-0.12, 0.03, 0.05]} s={[0.12, 0.03, 0.02]} c="#F0F2F4" t={t} brut />
  </group>
);

// ------------------------------------------------------------------ Verre d'eau (en main)
export const Verre: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group>
    <Bloc p={[0, -0.2, 0.05]} s={[0.26, 0.4, 0.26]} c="#D6E8F2" t={t} opacite={0.5} />
    <Bloc p={[0, -0.27, 0.05]} s={[0.22, 0.24, 0.22]} c="#8FC4E2" t={t} opacite={0.7} />
    <Bloc p={[0, -0.41, 0.05]} s={[0.28, 0.03, 0.28]} c="#C6D8E2" t={t} />
  </group>
);

// ------------------------------------------------------------------ Pain : la miche, entière ou rompue en deux (coupe 0..1)
export const Pain: React.FC<{ s?: number; coupe?: number; t?: Teinte; sepia?: boolean }> = ({ s = 1, coupe = 0, t }) => {
  const g = coupe * 0.34;
  const moitie = (cote: 1 | -1) => (
    <group position={[cote * (0.38 + g), 0, 0]} rotation={[0, 0, cote * coupe * 0.18]}>
      <Bloc p={[0, 0.25, 0]} s={[0.74, 0.5, 0.86]} c="#C58A3E" t={t} />
      <Bloc p={[0, 0.54, 0]} s={[0.66, 0.2, 0.74]} c="#D6A055" t={t} />
      <Bloc p={[0, 0.02, 0]} s={[0.76, 0.1, 0.88]} c="#94601F" t={t} />
      {cote === 1 && coupe > 0.05 && <Bloc p={[-0.375, 0.27, 0]} s={[0.04, 0.46, 0.78]} c="#F2DCA6" t={t} />}
      {cote === -1 && coupe > 0.05 && <Bloc p={[0.375, 0.27, 0]} s={[0.04, 0.46, 0.78]} c="#F2DCA6" t={t} />}
    </group>
  );
  return (
    <group scale={s}>
      {moitie(-1)}
      {moitie(1)}
      {[-0.55, -0.1, 0.35].map((x, i) => (
        <Bloc key={i} p={[x, 0.66, 0]} s={[0.07, 0.04, 0.5]} c="#8A5A22" t={t} r={[0, 0.5, 0]} />
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Tige entre deux points (manche de serpillière, rais)
export const Tige: React.FC<{ a: V3; b: V3; w?: number; c: string; t?: Teinte }> = ({ a, b, w = 0.06, c, t }) => {
  const { q, L, m } = useMemo(() => {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    return { q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize()), L: Math.max(0.001, d.length()), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3 };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);
  return (
    <mesh position={m} quaternion={q} scale={[w, w, L]} geometry={geometrieBloc()}>
      <meshBasicMaterial vertexColors color={teinter(c, t)} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Bulle de souvenir : sphère dorée translucide, visage dedans
let sphUnit: THREE.BufferGeometry | null = null;
const sphereUnite = () => (sphUnit ??= new THREE.SphereGeometry(1, 28, 20));
export const Bulle: React.FC<{ p: V3; r: number; tex: THREE.Texture; o?: number; T: number; teinte?: string; faceO?: number }> = ({ p, r, tex, o = 1, T, teinte = "#FFD25A", faceO = 1 }) => {
  if (o < 0.01 || r < 0.001) return null;
  const pulse = 1 + 0.03 * Math.sin(T * 5);
  return (
    <group position={p} scale={pulse}>
      <sprite scale={[r * 4.4, r * 4.4, 1]} renderOrder={3}>
        <spriteMaterial map={halo()} color="#FFC83A" transparent opacity={0.55 * o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
      <mesh scale={r * 1.07} geometry={sphereUnite()} renderOrder={3}>
        <meshBasicMaterial color="#FFB22E" transparent opacity={0.3 * o} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
      <mesh scale={r} geometry={sphereUnite()} renderOrder={4}>
        <meshBasicMaterial color={teinte} transparent opacity={0.36 * o} depthWrite={false} fog={false} />
      </mesh>
      <sprite scale={[r * 1.9, r * 1.9, 1]} renderOrder={5}>
        <spriteMaterial map={halo()} color="#FFE9A0" transparent opacity={0.6 * o} depthWrite={false} fog={false} />
      </sprite>
      <sprite scale={[r * 1.55, r * 1.55, 1]} renderOrder={6}>
        <spriteMaterial map={tex} transparent opacity={Math.min(1, o * faceO)} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={[-r * 0.42, r * 0.5, r * 0.3]} scale={[r * 0.55, r * 0.34, 1]} renderOrder={7}>
        <spriteMaterial map={halo()} color="#FFFFFF" transparent opacity={0.85 * o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
    </group>
  );
};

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
/** Étincelles dorées qui jaillissent d'un point à t0 et montent en s'éteignant (durée `dur`). */
export const Etincelles: React.FC<{ T: number; t0: number; p: V3; n?: number; r?: number; dur?: number; couleur?: string; taille?: number }> = ({ T, t0, p, n = 28, r = 1, dur = 1.4, couleur = "#FFD86A", taille = 0.2 }) => {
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
        o[1] = p[1] + b * v * k * r + 0.5 * k;
        o[2] = p[2] + Math.cos(a) * Math.sqrt(1 - b * b) * v * k * r;
        return true;
      }}
    />
  );
};
/** Poussière en suspension dans une boîte (grains dorés ou gris). */
export const Poussiere: React.FC<{ T: number; centre: V3; demi: V3; n?: number; opacite?: number; couleur?: string; taille?: number }> = ({ T, centre, demi, n = 120, opacite = 0.45, couleur = "#FFF1D2", taille = 0.07 }) => (
  <Nuage
    n={n}
    T={T}
    taille={taille}
    couleur={couleur}
    opacite={opacite}
    fn={(i, t, o) => {
      const h = 2 * demi[1];
      const y = (((alea(i * 3 + 1) * h - t * (0.07 + alea(i) * 0.09)) % h) + h) % h;
      o[0] = centre[0] + (alea(i * 7 + 2) - 0.5) * 2 * demi[0] + Math.sin(t * 0.25 + i) * 0.3;
      o[1] = centre[1] - demi[1] + y;
      o[2] = centre[2] + (alea(i * 11 + 3) - 0.5) * 2 * demi[2] + Math.cos(t * 0.2 + i * 1.3) * 0.3;
      return true;
    }}
  />
);
