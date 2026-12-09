/**
 * « Je reviens » (humour) — objets et effets de dessin animé : chiffres du décompte, chronomètre géant, mégaphone rouge et blanc, baguette, clé de 12 (18 unités), globe cubique,
 * chaise volante, cadenas « 5 s » et sa chaîne, gyrophare, drapeaux, porte vitrée, battant de porte, onomatopées (BONK…), étoiles d'étourdissement, gouttes de sueur,
 * nuages de poussière, vapeur de colère, traits de vitesse.
 */
import React from "react";
import * as THREE from "three";
import { Bloc, type Teinte } from "../../avatar";
import type { V3 } from "../../geo";
import { alea } from "../../maths";
import { texAlarme, texCadenas, texChiffre, texChrono, texCle12, texDrapeau, texEtoile, texGoutte, texOnoma, texPensee, texPouf, texTrait, texVitre } from "./toile";

const PI = Math.PI;
const BLANC: Teinte = [1, 1, 1];

/** Sprite face caméra (échelle en unités de monde). */
export const Sp: React.FC<{ p: V3; s: number | [number, number]; map: THREE.Texture; o?: number; rot?: number; c?: string; ordre?: number; test?: boolean; add?: boolean }> = ({ p, s, map, o = 1, rot = 0, c = "#FFFFFF", ordre = 20, test = true, add }) => (
  <sprite position={p} scale={typeof s === "number" ? [s, s, 1] : [s[0], s[1], 1]} renderOrder={ordre}>
    <spriteMaterial map={map} color={c} transparent opacity={o} rotation={rot} depthWrite={false} depthTest={test} fog={false} toneMapped={false} blending={add ? THREE.AdditiveBlending : THREE.NormalBlending} />
  </sprite>
);

/** Chiffre géant du décompte (flotte, rebondit à l'apparition). `u` = temps depuis l'apparition. */
export const Chiffre: React.FC<{ p: V3; n: string; u: number; s?: number; c?: string }> = ({ p, n, u, s = 3.4, c }) => {
  const k = u < 0 ? 0 : u < 0.18 ? 0.4 + (u / 0.18) * 0.9 : u < 0.32 ? 1.3 - ((u - 0.18) / 0.14) * 0.3 : 1;
  const h = Math.sin(u * 5) * 0.12;
  return u < 0 ? null : <Sp p={[p[0], p[1] + h, p[2]]} s={s * k} map={texChiffre(n, c)} rot={Math.sin(u * 9) * 0.06} ordre={40} />;
};
/** Onomatopée (BONK !) : jaillit, tremble et se dissipe. */
export const Onoma: React.FC<{ p: V3; texte: string; u: number; dur?: number; s?: number; fond?: string; rot?: number }> = ({ p, texte, u, dur = 1.0, s = 4.6, fond = "#FFD23F", rot = -0.1 }) => {
  if (u < 0 || u > dur) return null;
  const { tex, ratio } = texOnoma(texte, fond);
  const k = u < 0.12 ? 0.3 + (u / 0.12) * 1.0 : u < 0.22 ? 1.3 - ((u - 0.12) / 0.1) * 0.3 : 1 + 0.03 * Math.sin(u * 40);
  const o = u > dur - 0.2 ? (dur - u) / 0.2 : 1;
  return <Sp p={p} s={[s * ratio * k, s * k]} map={tex} o={o} rot={rot + Math.sin(u * 30) * 0.03} ordre={50} />;
};
/** Étoiles qui tournent autour d'une tête. */
export const Etoiles: React.FC<{ p: V3; T: number; r?: number; n?: number; s?: number }> = ({ p, T, r = 1.0, n = 4, s = 0.7 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const a = T * 5 + (i / n) * PI * 2;
      return <Sp key={i} p={[p[0] + Math.cos(a) * r, p[1] + Math.sin(a * 2) * 0.12, p[2] + Math.sin(a) * r * 0.6]} s={s} map={texEtoile()} rot={a} ordre={45} />;
    })}
  </>
);
/** Gouttes de sueur qui giclent de la tête. `k` = intensité (0..1). */
export const Gouttes: React.FC<{ p: V3; T: number; k?: number; s?: number; g?: number }> = ({ p, T, k = 1, s = 0.5, g = 0 }) => (
  <>
    {Array.from({ length: Math.max(1, Math.round(4 * k)) }, (_, i) => {
      const u = (((T * 1.6 + alea(i + g) * 3 + i * 0.37) % 1) + 1) % 1;
      const side = i % 2 ? 1 : -1;
      return <Sp key={i} p={[p[0] + side * (0.5 + u * 1.1) * s * 2.2, p[1] + (0.45 - Math.pow(u, 1.6) * 1.6 + Math.sin(u * PI) * 0.7) * s * 2.2, p[2] + 0.2]} s={s} map={texGoutte()} o={1 - u * 0.5} ordre={44} />;
    })}
  </>
);
/** Nuage de poussière (apparaît, grossit, se dissipe). `u` = temps depuis l'impact (s). */
export const Pouf: React.FC<{ p: V3; u: number; dur?: number; s?: number; c?: string }> = ({ p, u, dur = 0.8, s = 2.6, c = "#FFFFFF" }) => {
  if (u < 0 || u > dur) return null;
  const k = u / dur;
  return <Sp p={[p[0], p[1] + k * 0.8, p[2]]} s={s * (0.4 + k * 1.2)} map={texPouf()} o={0.85 * (1 - k)} c={c} ordre={30} />;
};
/** Vapeur de colère : nuages blancs qui montent de la tête. */
export const Vapeur: React.FC<{ p: V3; T: number; k?: number; s?: number }> = ({ p, T, k = 1, s = 1 }) => (
  <>
    {Array.from({ length: 6 }, (_, i) => {
      const u = (((T * 1.9 + i / 6) % 1) + 1) % 1;
      const side = i % 2 ? 1 : -1;
      return <Sp key={i} p={[p[0] + side * (0.7 + u * 0.6) * s, p[1] + u * 1.8 * s, p[2] + 0.1]} s={(0.5 + u * 1.1) * s} map={texPouf()} o={0.8 * k * (1 - u)} ordre={31} />;
    })}
  </>
);
/** Traits de vitesse horizontaux derrière un coureur (dir = -1/1 vers où il file en x). */
export const Traits: React.FC<{ p: V3; T: number; dir: number; k?: number }> = ({ p, T, dir, k = 1 }) => (
  <>
    {Array.from({ length: 6 }, (_, i) => {
      const u = (((T * 6 + i * 0.37) % 1) + 1) % 1;
      return <Sp key={i} p={[p[0] - dir * (1.6 + u * 1.6), p[1] + 0.5 + (i % 3) * 0.7 + Math.sin(i * 7) * 0.2, p[2] + 0.4]} s={[3.0 * (0.6 + 0.4 * u), 0.34]} map={texTrait()} o={0.85 * k * (1 - u * 0.5)} rot={dir > 0 ? PI : 0} ordre={29} />;
    })}
  </>
);
/** Bulle de pensée (suspect). */
export const Pensee: React.FC<{ p: V3; k: number }> = ({ p, k }) => (k <= 0.01 ? null : <Sp p={p} s={[7.2 * k, 5.4 * k]} map={texPensee()} ordre={46} />);

// ------------------------------------------------------------------ Accessoires tenus (repère du torse : origine = bassin, +z devant)
/** Mégaphone rouge et blanc, pavillon vers +z. */
export const Megaphone: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    <Bloc p={[0, 0, -0.18]} s={[0.22, 0.22, 0.24]} c="#3A3A44" t={t} />
    <Bloc p={[0, 0, 0.1]} s={[0.36, 0.36, 0.36]} c="#E8433A" t={t} />
    <Bloc p={[0, 0, 0.42]} s={[0.56, 0.56, 0.3]} c="#FFFFFF" t={t} />
    <Bloc p={[0, 0, 0.7]} s={[0.8, 0.8, 0.28]} c="#E8433A" t={t} />
    <Bloc p={[0, 0, 0.9]} s={[0.98, 0.98, 0.14]} c="#FFFFFF" t={t} />
    <Bloc p={[0, -0.3, -0.1]} s={[0.12, 0.3, 0.12]} c="#3A3A44" t={t} />
  </group>
);
/** Gros chronomètre : cadran tourné vers +z, chiffre rouge. */
export const Chrono: React.FC<{ n: string; t?: Teinte }> = ({ n, t = BLANC }) => (
  <group>
    <Bloc p={[0, 0, 0]} s={[1.1, 1.1, 0.3]} c="#16213E" t={t} />
    <Bloc p={[0, 0.65, 0]} s={[0.22, 0.22, 0.22]} c="#F4C20D" t={t} />
    <mesh position={[0, 0, 0.16]}>
      <planeGeometry args={[1.0, 1.0]} />
      <meshBasicMaterial map={texChrono(n)} transparent toneMapped={false} />
    </mesh>
  </group>
);
/** Baguette (le long de +z). */
export const Baguette: React.FC<{ t?: Teinte; casse?: boolean }> = ({ t = BLANC, casse }) => (
  <group>
    <Bloc p={[0, 0, 0.3]} s={[0.26, 0.26, casse ? 0.9 : 1.7]} c="#E0A04A" t={t} />
    <Bloc p={[0, 0.07, 0.3]} s={[0.2, 0.14, casse ? 0.7 : 1.5]} c="#C9822E" t={t} />
    {!casse && [-0.5, 0.0, 0.5].map((z) => <Bloc key={z} p={[0, 0.14, 0.3 + z]} s={[0.08, 0.06, 0.2]} c="#F3CF8A" t={t} />)}
  </group>
);
export const Portefeuille: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    <Bloc s={[0.5, 0.36, 0.1]} c="#7A4B2B" t={t} />
    <Bloc p={[0, 0, 0.06]} s={[0.36, 0.2, 0.04]} c="#F4C20D" t={t} />
  </group>
);
export const Carnet: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    <Bloc s={[0.5, 0.62, 0.08]} c="#FFFFFF" t={t} />
    <Bloc p={[0, 0.34, 0]} s={[0.5, 0.08, 0.1]} c="#2F7BE8" t={t} />
  </group>
);

/** Clé de 12 (mètres) : manche gravé « 12 », tête à mâchoire. Origine = la main ; s'étend vers -z sur `L` unités ; hauteur y du centre. */
export const Cle12: React.FC<{ L?: number; t?: Teinte }> = ({ L = 18, t = BLANC }) => (
  <group>
    <mesh position={[0, 0, -L / 2 + 1.2]} rotation={[0, 0, 0]}>
      <boxGeometry args={[0.62, 0.34, L]} />
      <meshBasicMaterial color="#9AA3B2" />
    </mesh>
    {/* face supérieure gravée */}
    <mesh position={[0, 0.18, -L / 2 + 1.2]} rotation={[-PI / 2, 0, PI / 2]}>
      <planeGeometry args={[L - 1, 0.6]} />
      <meshBasicMaterial map={texCle12()} toneMapped={false} />
    </mesh>
    {/* tête (mâchoire ouverte) */}
    <Bloc p={[0, 0, -L + 0.4]} s={[1.9, 0.5, 1.6]} c="#8892A4" t={t} />
    <Bloc p={[0.8, 0, -L - 0.6]} s={[0.45, 0.5, 1.6]} c="#8892A4" t={t} />
    <Bloc p={[-0.8, 0, -L - 0.6]} s={[0.45, 0.5, 1.6]} c="#8892A4" t={t} />
    <Bloc p={[0, 0, 0.9]} s={[0.76, 0.42, 1.0]} c="#E8433A" t={t} />
    <Bloc p={[0, 0, 1.45]} s={[0.9, 0.5, 0.18]} c="#3A3A44" t={t} />
  </group>
);

/** Globe cubique (la Terre en blocs) sur son pied. */
export const Globe: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    <Bloc p={[0, -0.5, 0]} s={[0.8, 0.14, 0.8]} c="#6B4A2B" t={t} />
    <Bloc p={[0, -0.3, 0]} s={[0.16, 0.3, 0.16]} c="#6B4A2B" t={t} />
    <Bloc p={[0, 0.2, 0]} s={[0.9, 0.9, 0.9]} c="#2F7BE8" t={t} r={[0.4, 0.5, 0]} />
    <Bloc p={[0.2, 0.3, 0.38]} s={[0.4, 0.34, 0.1]} c="#33B35A" t={t} r={[0.4, 0.5, 0]} />
    <Bloc p={[-0.22, 0.05, 0.3]} s={[0.26, 0.4, 0.1]} c="#33B35A" t={t} r={[0.4, 0.5, 0]} />
  </group>
);

/** Chaise en blocs (assise à y = 0,65). */
export const Chaise: React.FC<{ t?: Teinte; c?: string }> = ({ t = BLANC, c = "#8A5A36" }) => (
  <group>
    <Bloc p={[0, 0.65, 0]} s={[2.4, 0.3, 2.4]} c={c} t={t} />
    <Bloc p={[0, 1.55, -1.1]} s={[2.4, 1.8, 0.3]} c={c} t={t} />
    {[-1, 1].map((x) => [-1, 1].map((z) => <Bloc key={`${x}${z}`} p={[x * 1.0, 0.25, z * 1.0]} s={[0.3, 0.5, 0.3]} c="#6B4A2B" t={t} />))}
  </group>
);

/** Cadenas géant « 5 s » (face vers +z) avec son anse. */
export const Cadenas: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    <Bloc p={[0, 0.0, 0]} s={[2.2, 1.9, 0.9]} c="#E3A917" t={t} />
    <Bloc p={[-0.75, 1.3, 0]} s={[0.34, 0.9, 0.5]} c="#9AA3B2" t={t} />
    <Bloc p={[0.75, 1.3, 0]} s={[0.34, 0.9, 0.5]} c="#9AA3B2" t={t} />
    <Bloc p={[0, 1.78, 0]} s={[1.84, 0.34, 0.5]} c="#9AA3B2" t={t} />
    <mesh position={[0, 0, 0.46]}>
      <planeGeometry args={[1.9, 1.64]} />
      <meshBasicMaterial map={texCadenas()} toneMapped={false} />
    </mesh>
  </group>
);
/** Chaîne : maillons alternés entre deux points. */
export const Chaine: React.FC<{ a: V3; b: V3; n?: number; t?: Teinte }> = ({ a, b, n = 10, t = BLANC }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const u = (i + 0.5) / n;
      const aff = Math.sin(u * PI) * 0.7;
      return <Bloc key={i} p={[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - aff, a[2] + (b[2] - a[2]) * u]} s={i % 2 ? [0.5, 0.22, 0.22] : [0.22, 0.22, 0.5]} c="#6D7686" t={t} />;
    })}
  </>
);
/** Gyrophare : lanterne rouge et deux faisceaux additifs qui tournent. */
export const Gyrophare: React.FC<{ T: number; on: number }> = ({ T, on }) => (
  <group>
    <Bloc p={[0, 0, 0]} s={[1.4, 0.8, 1.4]} c={on > 0.5 ? "#FF3B30" : "#7A2A28"} brut />
    {on > 0.05 && (
      <group rotation={[0, T * 6, 0]}>
        {[0, PI].map((a) => (
          <mesh key={a} position={[Math.sin(a) * 4.2, 0.1, Math.cos(a) * 4.2]} rotation={[0, a, 0]}>
            <planeGeometry args={[8.4, 1.8]} />
            <meshBasicMaterial map={texTrait()} color="#FF3B30" transparent opacity={0.9 * on} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
          </mesh>
        ))}
        <mesh rotation={[-PI / 2, 0, 0]}>
          <circleGeometry args={[1.6, 20]} />
          <meshBasicMaterial color="#FF6A5A" transparent opacity={0.55 * on} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
    )}
  </group>
);
/** Texte ALARME : alterne rouge / bleu. */
export const Alarme: React.FC<{ p: V3; T: number; k: number; s?: number; test?: boolean }> = ({ p, T, k, s = 12, test = false }) => {
  if (k <= 0.01) return null;
  const inv = Math.floor(T * 3.2) % 2 === 1;
  const sc = 1 + 0.06 * Math.sin(T * 20);
  return <Sp p={p} s={[s * sc, (s / 4) * sc]} map={texAlarme(inv)} o={k} rot={-0.04} ordre={52} test={test} />;
};

/** Drapeau qui flotte (mât à gauche du drapeau). */
export const Drapeau: React.FC<{ p: V3; T: number; w?: number; h?: number; g?: number }> = ({ p, T, w = 6, h = 4, g = 0 }) => {
  const geo = React.useMemo(() => new THREE.PlaneGeometry(w, h, 12, 4), [w, h]);
  const pos = geo.getAttribute("position");
  const base = React.useMemo(() => Float32Array.from(pos.array as Float32Array), [geo]);
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3];
    const u = (x + w / 2) / w;
    pos.setZ(i, Math.sin(u * 5 - T * 5 + g) * 0.35 * u);
    pos.setY(i, base[i * 3 + 1] + Math.sin(u * 4 - T * 4 + g) * 0.12 * u);
  }
  pos.needsUpdate = true;
  return (
    <mesh position={[p[0] + w / 2, p[1], p[2]]} geometry={geo}>
      <meshBasicMaterial map={texDrapeau()} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
};

/** Porte vitrée de la boulangerie : vitre + montants ; `ang` = oscillation après le choc (rad, autour de l'axe vertical du bord gauche). */
export const PorteVitree: React.FC<{ ang?: number; pliee?: number }> = ({ ang = 0, pliee = 0 }) => (
  <group rotation={[0, ang, 0]} scale={[1, 1, 1 - pliee * 0.0]}>
    <mesh position={[0, 0, 0]}>
      <planeGeometry args={[3.8, 6.2]} />
      <meshBasicMaterial map={texVitre()} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
    <Bloc p={[-1.95, 0, 0]} s={[0.22, 6.4, 0.22]} c="#FFFFFF" />
    <Bloc p={[1.95, 0, 0]} s={[0.22, 6.4, 0.22]} c="#FFFFFF" />
    <Bloc p={[0, 3.2, 0]} s={[4.1, 0.22, 0.22]} c="#FFFFFF" />
    <Bloc p={[0, -3.1, 0]} s={[4.1, 0.22, 0.22]} c="#FFFFFF" />
    <Bloc p={[1.4, -0.4, 0.14]} s={[0.14, 1.2, 0.14]} c="#C9CED8" />
  </group>
);
/** Battant de porte (salle de réunion) : charnière au bord gauche, s'ouvre vers +z. */
export const Battant: React.FC<{ w: number; h: number; ang: number; c?: string }> = ({ w, h, ang, c = "#7A4B2B" }) => (
  <group rotation={[0, -ang, 0]}>
    <Bloc p={[w / 2, h / 2, 0]} s={[w, h, 0.25]} c={c} />
    <Bloc p={[w * 0.82, h * 0.45, 0.2]} s={[0.2, 0.2, 0.2]} c="#F4C20D" />
  </group>
);
