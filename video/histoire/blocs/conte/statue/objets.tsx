/**
 * « Règle n°3 » — objets du récit : feuilles de platane (qui tombent, qui s'accumulent au sol), grains de poussière de pierre (œil, doigt, lèvres), étoiles
 * discrètes, parchemin de la règle et son sceau, grains d'or qui montent de la statue. Particules : copies légères des briques de faimmemoire.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { halo } from "../../textures";
import type { Teinte } from "../../avatar";
import { texFeuille, texParchemin, texSceau } from "./toile";
import { COUL } from "./monde";

export { Etincelles, Nuage, Poussiere } from "../faimmemoire/objets";
import { Nuage } from "../faimmemoire/objets";

export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const sm = (k: number) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};

// ------------------------------------------------------------------ Points avec carte (feuilles)
type Fn = (i: number, t: number, out: V3) => boolean;
const Points: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; carte: THREE.Texture; fn: Fn; ordre?: number }> = ({ n, T, taille, couleur, opacite, carte, fn, ordre = 6 }) => {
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
    <points geometry={geo} frustumCulled={false} renderOrder={ordre}>
      <pointsMaterial map={carte} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} alphaTest={0.12} />
    </points>
  );
};

/** Feuilles de platane qui tombent en tournoyant dans une boîte autour de `centre`. */
export const FeuillesChute: React.FC<{ T: number; centre: V3; demi: V3; n?: number; couleur?: string; taille?: number; opacite?: number; vent?: number; vitesse?: number }> = ({ T, centre, demi, n = 70, couleur = "#E8A236", taille = 0.75, opacite = 0.95, vent = 1.2, vitesse = 1.4 }) => {
  const carte = texFeuille();
  return (
    <Points
      n={n}
      T={T}
      taille={taille}
      couleur={couleur}
      opacite={opacite}
      carte={carte}
      fn={(i, t, o) => {
        const h = 2 * demi[1];
        const v = (0.6 + alea(i * 3 + 1) * 0.8) * vitesse;
        const u = (((alea(i) * h + t * v) % h) + h) % h;
        o[0] = centre[0] + (alea(i * 7 + 2) - 0.5) * 2 * demi[0] + Math.sin(t * 0.9 + i * 1.7) * 1.2 + u * 0.12 * vent;
        o[1] = centre[1] + demi[1] - u;
        o[2] = centre[2] + (alea(i * 11 + 3) - 0.5) * 2 * demi[2] + Math.cos(t * 0.7 + i * 1.3) * 1.0;
        return true;
      }}
    />
  );
};

/** Feuilles dorées qui tournent autour d'un centre (étreinte) : spirale ascendante. */
export const FeuillesSpirale: React.FC<{ T: number; t0: number; centre: V3; rayon?: number; n?: number; taille?: number; couleur?: string; opacite?: number }> = ({ T, t0, centre, rayon = 3.2, n = 46, taille = 0.55, couleur = "#FFD36A", opacite = 1 }) => {
  if (T < t0 - 0.1 || opacite < 0.01) return null;
  const carte = texFeuille();
  return (
    <Points
      n={n}
      T={T}
      taille={taille}
      couleur={couleur}
      opacite={opacite}
      carte={carte}
      ordre={8}
      fn={(i, t, o) => {
        const k = Math.max(0, t - t0);
        const vie = (((k * 0.32 + alea(i * 5)) % 1) + 1) % 1;
        const a = alea(i * 3) * 6.283 + k * (0.9 + alea(i) * 0.7);
        const r = rayon * (0.35 + 0.65 * Math.sin(vie * Math.PI)) * (0.6 + alea(i + 9) * 0.6);
        o[0] = centre[0] + Math.cos(a) * r;
        o[1] = centre[1] - 1.4 + vie * 6.2 + alea(i + 4);
        o[2] = centre[2] + Math.sin(a) * r;
        return true;
      }}
    />
  );
};

// ------------------------------------------------------------------ Feuilles posées au sol (elles s'accumulent soir après soir)
export type TasFeuilles = Array<[number, number, number]>;
export const FeuillesSol: React.FC<{ tas: TasFeuilles; n: number; t: Teinte }> = ({ tas, n, t }) => {
  const geo = useMemo(() => {
    const pos: number[] = [];
    const col: number[] = [];
    const c = new THREE.Color();
    tas.forEach(([x, z, s], i) => {
      const r = Math.hypot(x, z);
      const y = (r < 4.85 ? 0.33 : 0.17) + (i % 4) * 0.012;
      const a = alea(i * 9 + 4) * 6.283;
      const w = 0.62 + alea(i * 5 + 2) * 0.4;
      const h = 0.48 + alea(i * 3 + 7) * 0.3;
      const co = Math.cos(a);
      const si = Math.sin(a);
      const pts: Array<[number, number]> = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
      const P = pts.map(([u, v]) => [x + u * co - v * si, z + u * si + v * co]);
      c.set(COUL.feuille[Math.floor(s) % COUL.feuille.length]);
      const q = 0.85 + alea(i + 31) * 0.3;
      for (const k of [0, 1, 2, 0, 2, 3]) {
        pos.push(P[k][0], y, P[k][1]);
        col.push(c.r * q, c.g * q, c.b * q);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    return g;
  }, [tas]);
  geo.setDrawRange(0, Math.max(0, Math.min(tas.length, Math.round(n))) * 6);
  return (
    <mesh geometry={geo} renderOrder={1} frustumCulled={false}>
      <meshBasicMaterial vertexColors color={new THREE.Color(t[0], t[1], t[2])} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Grains de pierre qui tombent d'un point (œil, doigt, lèvres)
export const Grains: React.FC<{ T: number; t0: number; t1: number; p: V3; n?: number; vie?: number; etale?: number; taille?: number; couleur?: string; opacite?: number; dir?: V3 }> = ({ T, t0, t1, p, n = 22, vie = 1.3, etale = 0.25, taille = 0.1, couleur = "#DDE6DF", opacite = 0.95, dir = [0, 0, 0] }) => {
  if (T < t0 || T > t1 + vie) return null;
  return (
    <Nuage
      n={n}
      T={T}
      taille={taille}
      couleur={couleur}
      opacite={opacite}
      additif={false}
      fn={(i, t, o) => {
        const te = t0 + (i / n) * (t1 - t0) + alea(i * 3) * 0.1;
        const age = t - te;
        if (age < 0 || age > vie) return false;
        o[0] = p[0] + (alea(i * 5) - 0.5) * etale + dir[0] * age;
        o[1] = p[1] - 0.5 * 2.2 * age * age + dir[1] * age + (alea(i * 9) - 0.5) * 0.06;
        o[2] = p[2] + (alea(i * 7) - 0.5) * etale + dir[2] * age;
        return true;
      }}
    />
  );
};

/** Grains d'or qui montent d'un point (la voix de maman). */
export const GrainsOr: React.FC<{ T: number; p: V3; o: number; n?: number; r?: number; taille?: number }> = ({ T, p, o: op, n = 46, r = 2.4, taille = 0.2 }) => {
  if (op < 0.02) return null;
  return (
    <Nuage
      n={n}
      T={T}
      taille={taille}
      couleur="#FFD36A"
      opacite={Math.min(1, op)}
      fn={(i, t, o) => {
        const vie = (((t * (0.22 + alea(i) * 0.2) + alea(i * 3)) % 1) + 1) % 1;
        const a = alea(i * 5) * 6.283 + t * 0.4;
        const rr = r * (0.3 + 0.7 * alea(i * 7)) * (0.5 + vie);
        o[0] = p[0] + Math.cos(a) * rr;
        o[1] = p[1] - 1.0 + vie * 5.5;
        o[2] = p[2] + Math.sin(a) * rr * 0.8 + 0.4;
        return true;
      }}
    />
  );
};

// ------------------------------------------------------------------ Étoiles discrètes
export const Etoiles: React.FC<{ n: number; o: number }> = ({ n, o }) => {
  const g = useMemo(() => {
    const pos: number[] = [];
    for (let i = 0; i < 220; i++) {
      const a = alea(i * 3 + 1) * 6.283;
      const e = 0.12 + alea(i * 7 + 2) * 1.2;
      const R = 380;
      pos.push(Math.sin(a) * Math.cos(e) * R, Math.sin(e) * R, -Math.cos(a) * Math.cos(e) * R);
    }
    const g2 = new THREE.BufferGeometry();
    g2.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g2;
  }, []);
  g.setDrawRange(0, Math.round(n));
  if (o < 0.01) return null;
  return (
    <points geometry={g} renderOrder={-20} frustumCulled={false}>
      <pointsMaterial color="#FFFFFF" size={5.2} sizeAttenuation={false} transparent opacity={o} depthWrite={false} fog={false} map={halo()} />
    </points>
  );
};

// ------------------------------------------------------------------ Parchemin de la règle (origine = centre ; face = +z)
export const Parchemin: React.FC<{ l?: number; h?: number; t?: Teinte; sceau?: number }> = ({ l = 2.1, h = 2.8, t = [1, 1, 1], sceau = 0 }) => {
  const col = new THREE.Color(Math.min(1.25, t[0]), Math.min(1.25, t[1]), Math.min(1.25, t[2]));
  return (
    <group>
      <mesh position={[0, 0, -0.02]} renderOrder={1}>
        <planeGeometry args={[l + 0.14, h + 0.14]} />
        <meshBasicMaterial color="#B88A4C" toneMapped={false} />
      </mesh>
      <mesh renderOrder={2}>
        <planeGeometry args={[l, h]} />
        <meshBasicMaterial map={texParchemin()} color={col} toneMapped={false} />
      </mesh>
      {sceau > 0.01 && (
        <mesh position={[l * 0.22, -h * 0.34, 0.02]} scale={sceau} renderOrder={4}>
          <planeGeometry args={[0.8, 0.8]} />
          <meshBasicMaterial map={texSceau()} transparent toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {/* rouleau en haut et en bas */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, s * (h / 2 + 0.05), 0.03]} rotation={[0, 0, Math.PI / 2]} renderOrder={3}>
          <cylinderGeometry args={[0.09, 0.09, l + 0.3, 8]} />
          <meshBasicMaterial color="#8A5A2E" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};
void sm;
