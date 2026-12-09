/**
 * « Dans cette ville, TOUT existait déjà » (humour) — objets et effets de dessin animé : gros bouton rouge lumineux, canapé cubique, pluie de gouttes cubiques, nuages d'orage, éclair,
 * parapluies, porte battante, sandwich en couches (pain, fromage, jambon) et sa morsure, téléphone, cœurs, sac à main, banc volant, soleil cubique, manette, panneau du twist,
 * rafales de cubes (explosion du bouton, miettes, éclats de banc), fumée, étincelles. Onomatopées, étoiles, sueur, vapeur, poussière et traits de vitesse viennent de « Je reviens ».
 * Aucun logo, aucune marque : tout est inventé.
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Bloc, type Teinte } from "../../avatar";
import type { V3 } from "../../geo";
import { alea } from "../../maths";
import { Sp, Onoma, Pouf, Etoiles, Gouttes, Vapeur, Traits } from "../jereviens/objets";
import { texCoeur, texEclair, texEtincelle, texFumee, texPanneauPNJ, texTelephone, texVitreAuto } from "./toile";

export { Sp, Onoma, Pouf, Etoiles, Gouttes, Vapeur, Traits };
const PI = Math.PI;
const BLANC: Teinte = [1, 1, 1];

// ------------------------------------------------------------------ Le gros bouton rouge (piédestal dans monde.ts)
/** `k` = enfoncement (0 : relevé, 1 : écrasé), `lueur` = intensité du halo (0..1.5), `chaud` = blanc incandescent (0..1). */
export const BoutonRouge: React.FC<{ k: number; lueur: number; chaud?: number; T: number }> = ({ k, lueur, chaud = 0, T }) => {
  const c = new THREE.Color("#F0261B").lerp(new THREE.Color("#FFF1D0"), chaud);
  const dy = -0.42 * k;
  return (
    <group>
      <mesh position={[0, 0.0, 0]}>
        <cylinderGeometry args={[1.95, 2.1, 0.5, 24]} />
        <meshBasicMaterial color="#9AA3B2" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.34 + dy, 0]}>
        <cylinderGeometry args={[1.55, 1.7, 0.8, 24]} />
        <meshBasicMaterial color={c} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.76 + dy, 0]}>
        <cylinderGeometry args={[1.35, 1.55, 0.14, 24]} />
        <meshBasicMaterial color={new THREE.Color("#FF6A5A").lerp(new THREE.Color("#FFFFFF"), chaud)} toneMapped={false} />
      </mesh>
      <mesh position={[0.45, 0.88 + dy, 0.5]} rotation={[-PI / 2, 0, 0.4]}>
        <planeGeometry args={[0.7, 0.28]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.65} toneMapped={false} />
      </mesh>
      {lueur > 0.02 && <Sp p={[0, 1.0, 0]} s={7.5 * (0.8 + 0.2 * Math.sin(T * 9))} map={texEtincelle()} o={Math.min(1, lueur)} c="#FF4A3A" ordre={30} add />}
    </group>
  );
};

// ------------------------------------------------------------------ Le canapé cubique
export const Canape: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    {[-2.6, 2.6].flatMap((x) => [-1.0, 1.0].map((z) => <Bloc key={`${x}${z}`} p={[x, 0.3, z * 1.1]} s={[0.5, 0.6, 0.5]} c="#6B4A2B" t={t} />))}
    <Bloc p={[0, 1.15, 0]} s={[6.6, 1.1, 3.0]} c="#2FB4A8" t={t} />
    <Bloc p={[0, 2.6, -1.2]} s={[6.6, 2.2, 0.7]} c="#2FB4A8" t={t} />
    <Bloc p={[-3.3, 1.8, 0]} s={[0.9, 1.8, 3.0]} c="#27A094" t={t} />
    <Bloc p={[3.3, 1.8, 0]} s={[0.9, 1.8, 3.0]} c="#27A094" t={t} />
    {[-1.9, 0, 1.9].map((x) => (
      <Bloc key={x} p={[x, 1.85, 0.2]} s={[1.8, 0.5, 2.2]} c="#3CC9BA" t={t} />
    ))}
    <Bloc p={[-2.2, 2.7, -0.3]} s={[1.1, 1.1, 0.4]} c="#FFD23F" t={t} r={[0.2, 0, 0.4]} />
    <Bloc p={[2.2, 2.6, -0.3]} s={[1.0, 1.0, 0.4]} c="#FF6B8A" t={t} r={[0.2, 0, -0.35]} />
  </group>
);

// ------------------------------------------------------------------ Rafale de cubes (explosion, miettes, éclats)
/** `u` = temps depuis le début de la rafale ; les cubes partent en gerbe, retombent (gravité) et rétrécissent à la fin. */
export const Rafale: React.FC<{ p: V3; u: number; dur?: number; n?: number; seed?: number; vit?: number; grav?: number; taille?: number; couleurs?: string[]; vers?: V3; ouverture?: number }> = ({ p, u, dur = 1.4, n = 70, seed = 1, vit = 9, grav = 22, taille = 0.5, couleurs = ["#FFD23F", "#FF5A4A", "#7FD0FF", "#FFFFFF", "#9BE3A0", "#FF8A2B"], vers = [0, 1, 0], ouverture = 1.0 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const cols = useMemo(() => couleurs.map((c) => new THREE.Color(c)), [couleurs.join(",")]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const fade = u > dur - 0.25 ? Math.max(0, (dur - u) / 0.25) : 1;
    const vl = Math.hypot(vers[0], vers[1], vers[2]) || 1;
    for (let i = 0; i < n; i++) {
      const a = alea(i * 3.1 + seed) * PI * 2;
      const b = Math.acos(1 - 2 * alea(i * 5.7 + seed * 2));
      const v = vit * (0.45 + 0.75 * alea(i * 7.3 + seed * 3));
      const dx = Math.sin(b) * Math.cos(a) * ouverture + (vers[0] / vl) * 0.7;
      const dy = Math.cos(b) * ouverture + (vers[1] / vl) * 0.9;
      const dz = Math.sin(b) * Math.sin(a) * ouverture + (vers[2] / vl) * 0.7;
      const uu = Math.max(0, u);
      o.position.set(p[0] + dx * v * uu, p[1] + dy * v * uu - 0.5 * grav * uu * uu * (0.5 + alea(i + seed)), p[2] + dz * v * uu);
      const s = taille * (0.5 + alea(i * 11.3 + seed)) * fade;
      o.scale.set(s, s, s);
      o.rotation.set(uu * (3 + alea(i) * 6), uu * (2 + alea(i + 9) * 6), 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, cols[i % cols.length]);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  if (u < 0 || u > dur) return null;
  return (
    <instancedMesh ref={ref} args={[geo, undefined as unknown as THREE.Material, n]} frustumCulled={false}>
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
};

// ------------------------------------------------------------------ Pluie torrentielle : gouttes cubiques qui tombent dans un volume devant la caméra
export const Pluie: React.FC<{ T: number; cam: { pos: V3; look: V3 }; k: number; n?: number }> = ({ T, cam, k, n = 340 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const nb = Math.round(n * Math.min(1, k));
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const fx = cam.look[0] - cam.pos[0];
    const fz = cam.look[2] - cam.pos[2];
    const fl = Math.hypot(fx, fz) || 1;
    const f: [number, number] = [fx / fl, fz / fl];
    const r: [number, number] = [-f[1], f[0]];
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const a = alea(i * 1.7);
      const b = alea(i * 3.3 + 5);
      const c = alea(i * 5.9 + 11);
      const vit = 34 + 14 * alea(i * 9.1);
      const y = (((b * 26 - T * vit) % 26) + 26) % 26;
      const dist = 3 + c * 40;
      const ox = (a - 0.5) * (6 + dist * 0.9);
      o.position.set(cam.pos[0] + r[0] * ox + f[0] * dist - 0.0 * y, cam.pos[1] - 4 + y, cam.pos[2] + r[1] * ox + f[1] * dist);
      const vis = i < nb ? 1 : 0;
      o.scale.set(0.11 * vis, 1.5 * vis, 0.11 * vis);
      o.rotation.set(0, 0, 0.08);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  if (k <= 0.01) return null;
  return (
    <instancedMesh ref={ref} args={[geo, undefined as unknown as THREE.Material, n]} frustumCulled={false}>
      <meshBasicMaterial color="#CFEAFF" transparent opacity={0.8} toneMapped={false} depthWrite={false} fog={false} />
    </instancedMesh>
  );
};

// ------------------------------------------------------------------ Nuages d'orage (cubes gris très hauts) et soleil cubique
export const NuagesOrage: React.FC<{ x: number; z: number; k: number; T: number }> = ({ x, z, k, T }) => {
  if (k <= 0.01) return null;
  const cubes: Array<[number, number, number, number, number, number]> = [];
  for (let i = 0; i < 26; i++) {
    const a = alea(i * 2.9) * 160 - 80;
    const c = alea(i * 4.1 + 3) * 110 - 80;
    cubes.push([a + Math.sin(T * 0.1 + i) * 2, 46 + alea(i * 7) * 14 - k * 6, c, 22 + alea(i * 3) * 20, 7 + alea(i * 5) * 4, 16 + alea(i * 8) * 14]);
  }
  return (
    <group position={[x, 0, z]}>
      {cubes.map(([cx, cy, cz, sx, sy, sz], i) => (
        <mesh key={i} position={[cx, cy, cz]} scale={[sx, sy, sz]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color={i % 3 === 0 ? "#4A566B" : i % 3 === 1 ? "#5C6A82" : "#3D485C"} transparent opacity={Math.min(1, k * 1.2)} fog={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};
/** Soleil cubique : cube jaune, rayons en cubes, halo. Placé à `dist` de la caméra dans la direction `dir` (angle fixe dans le ciel). */
export const Soleil: React.FC<{ cam: V3; T: number; o?: number }> = ({ cam, T, o = 1 }) => {
  if (o <= 0.02) return null;
  const dir: V3 = [0.34, 0.5, -0.8];
  const l = Math.hypot(...dir);
  const D = 330;
  const p: V3 = [cam[0] + (dir[0] / l) * D, cam[1] + (dir[1] / l) * D, cam[2] + (dir[2] / l) * D];
  return (
    <group position={p} scale={1.9 * o}>
      <Sp p={[0, 0, 12]} s={150} map={texEtincelle()} o={0.45 * o} c="#FFE27A" ordre={-20} test={false} add />
      <group rotation={[0.35, T * 0.12, 0.2]}>
        <mesh>
          <boxGeometry args={[34, 34, 34]} />
          <meshBasicMaterial color="#FFD23F" fog={false} toneMapped={false} />
        </mesh>
        <mesh>
          <boxGeometry args={[27, 27, 36]} />
          <meshBasicMaterial color="#FFE98A" fog={false} toneMapped={false} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 34, Math.sin(a) * 34, 0]} rotation={[0, 0, a]}>
              <boxGeometry args={[14, 5, 5]} />
              <meshBasicMaterial color="#FFB02E" fog={false} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

/** Éclair : zigzag blanc de `h` unités de haut, pointe en `p`. */
export const Eclair: React.FC<{ p: V3; h?: number; o: number }> = ({ p, h = 40, o }) => (o <= 0.02 ? null : <Sp p={[p[0], p[1] + h / 2, p[2]]} s={[h * 0.25, h]} map={texEclair()} o={o} ordre={60} test={false} />);

// ------------------------------------------------------------------ Parapluie ouvert (origine = la main, hampe vers le haut)
/** `k` = ouverture (0 : fermé, 1 : ouvert, > 1 : sursaut de l'ouverture). */
export const Parapluie: React.FC<{ k: number; c?: string; t?: Teinte }> = ({ k, c = "#FFC21E", t = BLANC }) => {
  const o = Math.max(0.08, Math.min(1.25, k));
  return (
    <group>
      <Bloc p={[0, 1.0, 0]} s={[0.12, 2.0, 0.12]} c="#2B2B33" t={t} />
      <Bloc p={[0, 0.05, 0]} s={[0.22, 0.18, 0.4]} c="#6B4A2B" t={t} />
      <group position={[0, 2.0, 0]} scale={[o, 1, o]}>
        <Bloc p={[0, 0, 0]} s={[4.2, 0.22, 4.2]} c={c} t={t} />
        <Bloc p={[0, 0, 0]} s={[4.2, 0.22, 4.2]} c={c} t={t} r={[0, PI / 4, 0]} />
        <Bloc p={[0, 0.24, 0]} s={[2.9, 0.22, 2.9]} c="#FFFFFF" t={t} r={[0, PI / 8, 0]} />
        <Bloc p={[0, 0.42, 0]} s={[1.5, 0.2, 1.5]} c={c} t={t} />
        <Bloc p={[0, 0.62, 0]} s={[0.22, 0.3, 0.22]} c="#2B2B33" t={t} />
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ Porte battante (charnière au bord gauche, s'ouvre vers +z quand `ang` > 0)
export const PorteBattante: React.FC<{ w: number; h: number; ang: number }> = ({ w, h, ang }) => (
  <group rotation={[0, -ang, 0]}>
    <Bloc p={[w / 2, h / 2, 0]} s={[w, h, 0.28]} c="#EDEFF4" />
    <mesh position={[w / 2, h / 2 + 0.1, 0.16]}>
      <planeGeometry args={[w - 0.7, h - 0.9]} />
      <meshBasicMaterial map={texVitreAuto()} toneMapped={false} />
    </mesh>
    <Bloc p={[w * 0.86, h * 0.45, 0.28]} s={[0.16, 1.8, 0.16]} c="#C9CED8" />
    <Bloc p={[w / 2, 0.55, 0.16]} s={[w - 0.5, 0.6, 0.06]} c="#2F6FB5" />
  </group>
);

// ------------------------------------------------------------------ Sandwich en couches
/** `couches` : apparition (0..1) du pain du dessous, du fromage, du jambon, du pain du dessus ; `mord` : 0..1 (partie mangée, côté +x). Origine = le dessus de l'assiette. */
export const Sandwich: React.FC<{ couches: [number, number, number, number]; mord?: number; t?: Teinte }> = ({ couches, mord = 0, t = BLANC }) => {
  const recul = (n: number) => 1 + (1 - Math.min(1, n)) * 3.2;
  const apparu = (n: number) => n > 0.001;
  const w = 1 - 0.4 * mord;
  const dx = -0.5 * (1 - w) * 3.6;
  const L = (n: number, y: number, h: number, ww: number, d: number, col: string, extra?: React.ReactNode) =>
    apparu(n) ? (
      <group position={[dx, y * recul(n) + (n < 1 ? 0 : 0), 0]} scale={[w, Math.min(1.35, 0.5 + n * 0.5 + (n < 1 ? 0.0 : 0)), 1]}>
        <Bloc p={[0, 0, 0]} s={[ww, h, d]} c={col} t={t} />
        {extra}
      </group>
    ) : null;
  return (
    <group>
      <Bloc p={[0, -0.12, 0]} s={[4.6, 0.16, 3.4]} c="#FFFFFF" t={t} />
      {L(couches[0], 0.3, 0.55, 3.8, 2.7, "#E0A04A", <Bloc p={[0, 0.0, 1.36]} s={[3.8, 0.4, 0.06]} c="#C9822E" t={t} />)}
      {L(couches[1], 0.72, 0.18, 4.0, 2.9, "#FFD23F", <Bloc p={[1.6, -0.35, 1.2]} s={[0.8, 0.5, 0.2]} c="#FFD23F" t={t} />)}
      {L(couches[2], 0.98, 0.3, 3.7, 2.6, "#F2788A", <Bloc p={[-0.6, 0.0, 1.35]} s={[1.6, 0.34, 0.14]} c="#E2566C" t={t} />)}
      {L(couches[3], 1.55, 0.7, 3.8, 2.7, "#E8AE55", <Bloc p={[0, 0.2, 0]} s={[3.2, 0.34, 2.2]} c="#F3C47A" t={t} />)}
    </group>
  );
};

// ------------------------------------------------------------------ Téléphone, sac à main, manette, banc
export const Telephone: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    <Bloc s={[0.42, 0.78, 0.1]} c="#16213E" t={t} />
    <mesh position={[0, 0.0, 0.056]}>
      <planeGeometry args={[0.36, 0.72]} />
      <meshBasicMaterial map={texTelephone()} toneMapped={false} />
    </mesh>
  </group>
);
export const SacAMain: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    <Bloc p={[0, -0.45, 0]} s={[1.0, 0.7, 0.4]} c="#D8344F" t={t} />
    <Bloc p={[0, -0.12, 0]} s={[0.7, 0.08, 0.1]} c="#7A1E34" t={t} />
    <Bloc p={[0, 0.0, 0]} s={[0.1, 0.5, 0.1]} c="#7A1E34" t={t} r={[0, 0, 0.0]} />
    <Bloc p={[0, -0.45, 0.21]} s={[0.22, 0.22, 0.04]} c="#F4C20D" t={t} />
  </group>
);
export const Manette: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    <Bloc s={[1.1, 0.34, 0.5]} c="#3A3F55" t={t} />
    <Bloc p={[-0.5, -0.05, 0.05]} s={[0.3, 0.36, 0.5]} c="#2B2F42" t={t} r={[0, 0, 0.3]} />
    <Bloc p={[0.5, -0.05, 0.05]} s={[0.3, 0.36, 0.5]} c="#2B2F42" t={t} r={[0, 0, -0.3]} />
    <Bloc p={[-0.3, 0.19, 0]} s={[0.3, 0.04, 0.1]} c="#FFFFFF" t={t} />
    <Bloc p={[-0.3, 0.19, 0]} s={[0.1, 0.04, 0.3]} c="#FFFFFF" t={t} />
    {(["#FF5A4A", "#FFD23F", "#7FD0FF", "#9BE3A0"] as const).map((c, i) => (
      <Bloc key={c} p={[0.28 + (i % 2) * 0.2, 0.19, (i < 2 ? -0.1 : 0.1)]} s={[0.12, 0.05, 0.12]} c={c} t={t} brut />
    ))}
  </group>
);
export const BancObjet: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    <Bloc p={[0, 1.1, 0]} s={[4.2, 0.28, 1.3]} c="#8A5A36" t={t} />
    <Bloc p={[0, 1.9, -0.55]} s={[4.2, 1.3, 0.24]} c="#8A5A36" t={t} />
    {[-1.8, 1.8].map((x) => (
      <Bloc key={x} p={[x, 0.55, 0]} s={[0.3, 1.1, 1.1]} c="#3F4B5B" t={t} />
    ))}
  </group>
);

// ------------------------------------------------------------------ Cœurs qui montent, fumée, étincelles
export const Coeurs: React.FC<{ p: V3; u: number; dur?: number; s?: number; n?: number }> = ({ p, u, dur = 1.8, s = 1.1, n = 7 }) => {
  if (u < 0 || u > dur) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const d = i * 0.1;
        const v = u - d;
        if (v < 0) return null;
        const k = v / (dur - d);
        const side = Math.sin(i * 2.4 + v * 4) * 0.9;
        return <Sp key={i} p={[p[0] + side + (i % 3 - 1) * 0.7, p[1] + v * 2.6, p[2] + 0.4]} s={s * (0.55 + 0.6 * Math.min(1, v * 4)) * (1 - 0.3 * k) * (0.8 + 0.3 * alea(i + 3))} map={texCoeur()} o={1 - Math.max(0, k - 0.6) / 0.4} rot={Math.sin(i + v * 3) * 0.3} ordre={55} />;
      })}
    </>
  );
};
export const Fumee: React.FC<{ p: V3; T: number; k?: number; s?: number }> = ({ p, T, k = 1, s = 1 }) => (
  <>
    {Array.from({ length: 5 }, (_, i) => {
      const u = (((T * 1.1 + i / 5) % 1) + 1) % 1;
      return <Sp key={i} p={[p[0] + Math.sin(u * 5 + i) * 0.4 * s, p[1] + u * 2.6 * s, p[2] + 0.1]} s={(0.7 + u * 1.5) * s} map={texFumee()} o={0.85 * k * (1 - u)} ordre={31} />;
    })}
  </>
);
export const Etincelles: React.FC<{ p: V3; T: number; k?: number; r?: number; n?: number; s?: number }> = ({ p, T, k = 1, r = 1.4, n = 6, s = 0.9 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const a = T * 17 + i * 2.1;
      const q = 0.5 + 0.5 * Math.sin(T * 31 + i * 5);
      return <Sp key={i} p={[p[0] + Math.cos(a) * r * (0.6 + 0.5 * alea(i)), p[1] + Math.sin(a * 1.3) * r * 0.9, p[2] + 0.6]} s={s * (0.5 + q)} map={texEtincelle()} o={k * (0.5 + 0.5 * q)} ordre={58} add />;
    })}
  </>
);

// ------------------------------------------------------------------ Panneau du twist : cadre en bois, poteaux, ampoules, texte dessiné dans la toile
/** `k` = apparition (0 : caché sous le sol, 1 : en place, rebond à l'arrivée). Origine = pied du panneau, face vers +z. */
export const PanneauTwist: React.FC<{ w: number; h: number; k: number; T: number }> = ({ w, h, k, T }) => {
  if (k <= 0.001) return null;
  const e = k < 1 ? 1 - Math.pow(1 - k, 3) : 1;
  const y = (e - 1) * (h + 6);
  const clign = Math.floor(T * 5) % 2;
  return (
    <group position={[0, y, 0]}>
      {[-1, 1].map((s) => (
        <Bloc key={s} p={[s * (w / 2 - 0.9), 2.4, -0.3]} s={[0.9, 5.4, 0.7]} c="#6B4A2B" />
      ))}
      <mesh position={[0, 4.8 + h / 2, 0]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texPanneauPNJ()} toneMapped={false} />
      </mesh>
      <Bloc p={[0, 4.8 + h / 2, -0.2]} s={[w + 0.5, h + 0.5, 0.3]} c="#3B2A1C" />
      {[-1, 1].map((s) => (
        <Bloc key={`l${s}`} p={[s * (w / 2 + 0.6), 4.8 + h + 0.4, 0.1]} s={[0.5, 0.5, 0.5]} c={clign ? "#FFF3B0" : "#FFD23F"} brut />
      ))}
    </group>
  );
};
export const sgn = (x: number) => (x < 0 ? -1 : 1);
