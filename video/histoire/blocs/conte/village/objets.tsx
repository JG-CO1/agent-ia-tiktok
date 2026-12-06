/**
 * « Dans ce village… » — objets animés : cloche du clocher (balancier), drapeau de la mairie, chat qui saute, oiseau, carafe de lait et son filet, cuillère de
 * soupe, panier, papier, eau de la fontaine, feuilles et lucioles, larmes, pluie fine, onde de gel / de dégel. Tout ce qui est animé par le MONDE utilise
 * l'horloge « vivante » `tv` (elle s'arrête dans les fenêtres de gel) : feuilles, eau, vent et oiseaux restent suspendus en l'air.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { Tige } from "../faimmemoire/objets";
import { texAnneau } from "./toile";

export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const PI = Math.PI;

// ------------------------------------------------------------------ Cloche (pivot en haut ; hauteur ≈ 4,6)
export const Cloche: React.FC<{ angle: number; t?: Teinte }> = ({ angle, t }) => {
  // profil de la cloche : octogones superposés (deux carrés décalés de 45°), plus larges vers la lèvre
  const prof: Array<[number, number, number, string]> = [
    [-1.2, 1.3, 0.7, "#C9A24A"],
    [-1.8, 1.8, 0.6, "#D6AE52"],
    [-2.4, 2.3, 0.6, "#E0B85A"],
    [-3.0, 2.8, 0.6, "#D6AE52"],
    [-3.55, 3.3, 0.55, "#C9A24A"],
    [-4.05, 3.9, 0.5, "#B8903E"],
    [-4.4, 4.2, 0.22, "#7A5A28"],
  ];
  return (
    <group rotation={[angle, 0, 0]}>
      <Bloc p={[0, -0.25, 0]} s={[0.5, 0.5, 4.4]} c="#4E3326" t={t} />
      <Bloc p={[0, -0.7, 0]} s={[0.9, 0.5, 0.9]} c="#2A2A30" t={t} />
      {prof.map(([y, w, h, c], i) => (
        <group key={i}>
          <Bloc p={[0, y, 0]} s={[w, h, w]} c={c} t={t} />
          <Bloc p={[0, y, 0]} s={[w, h, w]} c={c} t={t} r={[0, PI / 4, 0]} />
        </group>
      ))}
      <Bloc p={[0, -3.9, 0.0]} s={[0.4, 1.2, 0.4]} c="#2A2A30" t={t} />
      <Bloc p={[0, -3.4, 0.0]} s={[1.0, 0.18, 0.18]} c="#E8C46A" t={t} brut />
    </group>
  );
};

// ------------------------------------------------------------------ Drapeau (tricolore à bandes qui ondulent, tv = horloge vivante)
export const Drapeau: React.FC<{ tv: number; t?: Teinte }> = ({ tv, t }) => (
  <>
    {Array.from({ length: 9 }, (_, k) => {
      const c = k < 3 ? "#2F4FA0" : k < 6 ? "#F5F1E6" : "#C93A32";
      const u = k / 8;
      return <Bloc key={k} p={[0.7 + k * 0.7, -0.1 + Math.sin(tv * 2.6 + k * 0.8) * 0.09 * u, Math.sin(tv * 3.1 + k * 0.9) * 0.32 * u]} s={[0.74, 3.2 - u * 0.3, 0.06]} c={c} t={t} />;
    })}
  </>
);

// ------------------------------------------------------------------ Chat : bondit d'un point à un autre (tv) ; figé en l'air quand le temps s'arrête
export function posChat(tv: number, depart: V3, arrivee: V3, sauts: number[], haut = 2.4): { p: V3; ry: number; saute: number } {
  let p: V3 = depart;
  let saute = 0;
  let lastEnd = depart;
  for (const t0 of sauts) {
    if (tv < t0) break;
    const u = Math.min(1, (tv - t0) / 0.95);
    const a = lastEnd === depart ? depart : lastEnd;
    p = [a[0] + (arrivee[0] - a[0]) * u, a[1] + (arrivee[1] - a[1]) * u + Math.sin(u * PI) * haut, a[2] + (arrivee[2] - a[2]) * u];
    saute = u > 0 && u < 1 ? 1 : 0;
    if (u >= 1) lastEnd = arrivee;
  }
  return { p, ry: Math.atan2(arrivee[0] - depart[0], arrivee[2] - depart[2]), saute };
}
export const Chat: React.FC<{ p: V3; ry: number; saute: number; t?: Teinte; c?: string }> = ({ p, ry, saute, t, c = "#3A3A44" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bloc p={[0, 0.55, 0]} s={[0.55, 0.5, 1.15]} c={c} t={t} r={[saute * -0.3, 0, 0]} />
    <Bloc p={[0, 0.88, 0.62]} s={[0.5, 0.46, 0.46]} c={c} t={t} />
    {[-1, 1].map((s) => (
      <Bloc key={s} p={[s * 0.16, 1.18, 0.62]} s={[0.12, 0.2, 0.1]} c={c} t={t} />
    ))}
    <Bloc p={[0, 0.88, 0.87]} s={[0.3, 0.14, 0.04]} c="#E8D0B0" t={t} />
    <Bloc p={[-0.1, 0.92, 0.88]} s={[0.07, 0.07, 0.03]} c="#FFE27A" t={t} brut />
    <Bloc p={[0.1, 0.92, 0.88]} s={[0.07, 0.07, 0.03]} c="#FFE27A" t={t} brut />
    <Bloc p={[0, 0.82, -0.78]} s={[0.12, 0.12, 0.9]} c={c} t={t} r={[0.9 + saute * 0.4, 0, 0]} />
    {[[-0.18, 0.5], [0.18, 0.5], [-0.18, -0.5], [0.18, -0.5]].map(([x, z], i) => (
      <Bloc key={i} p={[x, saute ? 0.15 : 0.12, z]} s={[0.16, 0.34, 0.16]} c={c} t={t} r={[saute * (z > 0 ? -0.9 : 0.9), 0, 0]} />
    ))}
  </group>
);

// ------------------------------------------------------------------ Oiseau : vole en cercle (tv)
export const Oiseau: React.FC<{ centre: V3; r: number; tv: number; k?: number; t?: Teinte; c?: string }> = ({ centre, r, tv, k = 0, t, c = "#2E3550" }) => {
  const a = tv * 0.9 + k * 2.1;
  const p: V3 = [centre[0] + Math.sin(a) * r, centre[1] + Math.sin(tv * 1.7 + k) * 0.7, centre[2] + Math.cos(a) * r];
  const bat = Math.sin(tv * 15 + k) * 0.7;
  return (
    <group position={p} rotation={[0, a + PI / 2, 0]}>
      <Bloc p={[0, 0, 0]} s={[0.22, 0.2, 0.62]} c={c} t={t} />
      <Bloc p={[0, 0.06, 0.38]} s={[0.16, 0.16, 0.2]} c={c} t={t} />
      <Bloc p={[0, 0.04, 0.5]} s={[0.07, 0.06, 0.12]} c="#E8A317" t={t} />
      {[-1, 1].map((s) => (
        <Bloc key={s} p={[s * 0.42, 0.04, 0]} s={[0.7, 0.04, 0.34]} c={c} t={t} r={[0, 0, s * bat]} />
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Objets tenus (origine = bout de la main, y vers le bas)
export const Carafe: React.FC<{ t?: Teinte; incline?: number }> = ({ t, incline = 0.9 }) => (
  <group rotation={[incline, 0, 0]} position={[0, -0.05, 0.2]} scale={0.55}>
    <Bloc p={[0, -0.34, 0]} s={[0.46, 0.72, 0.46]} c="#E8F2F8" t={t} opacite={0.9} />
    <Bloc p={[0, -0.42, 0]} s={[0.4, 0.5, 0.4]} c="#FFFFFF" t={t} brut />
    <Bloc p={[0, -0.78, 0]} s={[0.26, 0.2, 0.26]} c="#E8F2F8" t={t} />
    <Bloc p={[0, -0.9, 0.08]} s={[0.22, 0.08, 0.3]} c="#E8F2F8" t={t} />
    <Bloc p={[0.24, -0.38, 0]} s={[0.1, 0.5, 0.18]} c="#C9A24A" t={t} />
  </group>
);
export const Cuillere: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group rotation={[-0.5, 0, 0]} position={[0, -0.05, 0.25]}>
    <Bloc p={[0, -0.3, 0]} s={[0.07, 0.6, 0.05]} c="#B8BCC4" t={t} />
    <Bloc p={[0, -0.64, 0]} s={[0.24, 0.12, 0.3]} c="#C9CDD6" t={t} />
    <Bloc p={[0, -0.6, 0]} s={[0.2, 0.06, 0.26]} c="#E3913A" t={t} brut />
    <Bloc p={[0, -0.82, 0.05]} s={[0.08, 0.2, 0.08]} c="#E3913A" t={t} brut />
  </group>
);
export const Panier: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group position={[0, -0.25, 0.1]}>
    <Bloc p={[0, -0.28, 0]} s={[0.9, 0.5, 0.6]} c="#B98A55" t={t} />
    <Bloc p={[0, 0.04, 0]} s={[0.94, 0.08, 0.64]} c="#8A5A36" t={t} />
    <Bloc p={[0, 0.2, 0]} s={[0.06, 0.4, 0.06]} c="#8A5A36" t={t} />
    <Bloc p={[-0.18, -0.02, 0]} s={[0.3, 0.16, 0.3]} c="#C98A3E" t={t} />
    <Bloc p={[0.2, 0.0, 0.05]} s={[0.2, 0.14, 0.4]} c="#6E8A44" t={t} />
  </group>
);
export const Papier: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group position={[0, -0.05, 0.3]} rotation={[-0.4, 0, 0]}>
    <Bloc p={[0, 0, 0]} s={[0.6, 0.04, 0.85]} c="#F4EEDC" t={t} />
    <Bloc p={[0, 0.03, 0.1]} s={[0.4, 0.02, 0.05]} c="#4A4A55" t={t} />
    <Bloc p={[0, 0.03, -0.05]} s={[0.4, 0.02, 0.05]} c="#4A4A55" t={t} />
  </group>
);
export const Pelote: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group position={[0, -0.2, 0.45]}>
    <Bloc p={[0, 0, 0]} s={[0.4, 0.4, 0.4]} c="#C93A32" t={t} />
    <Bloc p={[0.1, 0.05, 0.1]} s={[0.4, 0.04, 0.04]} c="#B8BCC4" t={t} r={[0, 0.5, 0.6]} />
    <Bloc p={[-0.1, 0.05, 0.1]} s={[0.4, 0.04, 0.04]} c="#B8BCC4" t={t} r={[0, -0.5, -0.6]} />
  </group>
);

/** Filet de lait de la carafe au bol (statique : un filet régulier ne change pas ; il reste suspendu quand le temps s'arrête). */
export const FiletLait: React.FC<{ de: V3; vers: V3; t?: Teinte }> = ({ de, vers, t }) => (
  <>
    {Array.from({ length: 9 }, (_, k) => {
      const u0 = k / 9;
      const u1 = (k + 1) / 9;
      const f = (u: number): V3 => [de[0] + (vers[0] - de[0]) * u, de[1] + (vers[1] - de[1]) * (u * u * 0.8 + u * 0.2), de[2] + (vers[2] - de[2]) * u];
      return <Tige key={k} a={f(u0)} b={f(u1)} w={0.15} c="#FFFFFF" t={t} />;
    })}
  </>
);
export const Bol: React.FC<{ t?: Teinte; lait?: number }> = ({ t, lait = 0.6 }) => (
  <>
    <Bloc p={[0, 0.2, 0]} s={[0.9, 0.4, 0.9]} c="#E8DCC4" t={t} />
    <Bloc p={[0, 0.42, 0]} s={[1.0, 0.08, 1.0]} c="#C9B48E" t={t} />
    <Bloc p={[0, 0.36 * lait + 0.1, 0]} s={[0.76, 0.1, 0.76]} c="#FFFFFF" t={t} brut />
  </>
);

// ------------------------------------------------------------------ Eau de la fontaine : jets (tv)
export const EauFontaine: React.FC<{ tv: number; gel: number; haut: number }> = ({ tv, gel, haut }) => {
  const fn = (i: number, _T: number, o: V3) => {
    const jet = i % 14;
    const phase = Math.floor(i / 14);
    const u = (((tv * 0.9 + (phase / 8) + alea(jet) * 0.1) % 1) + 1) % 1;
    const a = (jet / 14) * PI * 2;
    if (jet < 6) {
      // jets de la vasque haute : de la colonne (y 5,4) vers le bord de la vasque moyenne
      const r = 0.2 + 1.9 * u;
      o[0] = Math.sin(a) * r;
      o[1] = haut + 2.4 + 1.2 * Math.sin(u * PI) - 2.5 * u * u;
      o[2] = Math.cos(a) * r;
    } else {
      // retombées du rebord de la vasque vers le bassin
      const r = 1.9 + 1.7 * u;
      o[0] = Math.sin(a + 0.2) * r;
      o[1] = haut + 0.3 + 0.35 * Math.sin(u * PI) - 1.9 * u * u;
      o[2] = Math.cos(a + 0.2) * r;
    }
    return true;
  };
  return (
    <>
      <PointsFn n={112} T={tv} taille={0.34} couleur={gel > 0.5 ? "#E6F6FF" : "#BFE0FF"} opacite={0.9} fn={fn} />
    </>
  );
};

// ------------------------------------------------------------------ Particules (version locale : fonction de position par point)
type Fn = (i: number, T: number, out: V3) => boolean;
export const PointsFn: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; additif?: boolean; fn: Fn; fog?: boolean; tex?: THREE.Texture }> = ({ n, T, taille, couleur, opacite, additif = true, fn, fog = false, tex }) => {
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
      <pointsMaterial map={tex ?? halo()} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} fog={fog} />
    </points>
  );
};

// ------------------------------------------------------------------ Larmes : gouttes qui coulent des yeux (repère de l'avatar : pieds, +z devant)
export const Larmes: React.FC<{ T: number; p: V3; ry: number; echelle: number; haut?: number; debit?: number; opacite?: number }> = ({ T, p, ry, echelle, haut = 2.39, debit = 1, opacite = 1 }) => {
  const n = Math.round(14 * debit);
  const fn = (i: number, _t: number, o: V3) => {
    const oeil = i % 2 ? 1 : -1;
    const per = 0.7 / Math.max(0.5, debit);
    const u = (((T / per + alea(i * 3) * 4 + i * 0.37) % 1) + 1) % 1;
    const lx = oeil * (0.14 + 0.05 * u) + (alea(i) - 0.5) * 0.05;
    const ly = haut - 0.08 - u * u * 1.0 - u * 0.1;
    const lz = 0.43 + 0.1 * u;
    o[0] = p[0] + (lx * Math.cos(ry) + lz * Math.sin(ry)) * echelle;
    o[1] = p[1] + ly * echelle;
    o[2] = p[2] + (-lx * Math.sin(ry) + lz * Math.cos(ry)) * echelle;
    return u < 0.92;
  };
  return <PointsFn n={n} T={T} taille={0.17 * echelle} couleur="#CFEFFF" opacite={0.95 * opacite} fn={fn} additif={false} />;
};

// ------------------------------------------------------------------ Pluie fine (segments) autour d'un point
export const Pluie: React.FC<{ T: number; centre: V3; demi: V3; n?: number; opacite?: number }> = ({ T, centre, demi, n = 700, opacite = 0.55 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const att = geo.getAttribute("position") as THREE.BufferAttribute;
    const h = demi[1] * 2;
    for (let i = 0; i < n; i++) {
      const y = (((alea(i * 3 + 1) * h - T * (22 + alea(i) * 8)) % h) + h) % h;
      const x = centre[0] + (alea(i * 7 + 2) - 0.5) * 2 * demi[0] - y * 0.06;
      const z = centre[2] + (alea(i * 11 + 3) - 0.5) * 2 * demi[2];
      const Y = centre[1] - demi[1] + y;
      att.setXYZ(2 * i, x, Y, z);
      att.setXYZ(2 * i + 1, x - 0.06, Y + 1.2, z);
    }
    att.needsUpdate = true;
  });
  return (
    <lineSegments geometry={geo} frustumCulled={false} renderOrder={7}>
      <lineBasicMaterial color="#CDD6E6" transparent opacity={opacite} depthWrite={false} fog={false} />
    </lineSegments>
  );
};

// ------------------------------------------------------------------ Onde : anneau au sol qui s'étend depuis une source
export const Onde: React.FC<{ centre: V3; rayon: number; couleur: string; o: number; y?: number }> = ({ centre, rayon, couleur, o, y = 0.25 }) => {
  if (o < 0.01 || rayon < 0.3) return null;
  return (
    <>
      <mesh position={[centre[0], y, centre[2]]} rotation={[-PI / 2, 0, 0]} renderOrder={5}>
        <planeGeometry args={[rayon * 2, rayon * 2]} />
        <meshBasicMaterial map={texAnneau()} color={couleur} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </mesh>
      <mesh position={[centre[0], y + 6, centre[2]]} rotation={[-PI / 2, 0, 0]} renderOrder={5}>
        <planeGeometry args={[rayon * 2, rayon * 2]} />
        <meshBasicMaterial map={texAnneau()} color={couleur} transparent opacity={o * 0.4} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </mesh>
    </>
  );
};
