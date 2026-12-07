/**
 * « Règle n°4 de la ville » — décor dynamique : ciel (crépuscule → nuit bleue → or, souvenir sépia), eau du canal animée (reflets ocre / turquoise, rides qui défilent),
 * lanternes (halos, faisceaux, reflets), panneau « RÈGLE N°4 » du portique, barrières qui s'abaissent et se relèvent, murs du choix et tampons, porte bicolore qui s'ouvre,
 * barque (rames, sillage, lanterne), enveloppes qui volent, pièce de maman, grenier (poussière dorée, photo qui se retourne), souvenir, lumière d'or finale.
 * Ambiance : chaîne « a » ou « a>b@k » (crep, nuit, or, souvenir, piece, grenier).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { Faisceau, Lueur, Tache, Zone, Ciel, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import { BARRIERES, DEMI, EAU_Y, PONT_Y, PORTE_Z, SALLE, GRENIER, construireGrenier, construireRives, construireSalle, lieuDe, salle, gren, X_MUR, Z_VANNE, type Lieu } from "./monde";
import { Foule, acteursDe, acteurAff, type ActeurAff } from "./persos";
import { Barque, Enveloppe, LanterneEau, OndeMur, SacToile, Sillage, alea } from "./objets";
import { BATEAU_X, STATIONS, Y_STATION, Z_BOITE } from "./histoire";
import { CIELS, texCiel, texEnseigne, texPhoto, texRides, texStation, texTampon, texVerso, type Ambiance } from "./toile";
import { PointsFn } from "../village/objets";

const PI = Math.PI;
export type Amb6 = Ambiance | "piece" | "grenier";
type Amb = { a: Amb6; b: Amb6; k: number };
const AMBS: Amb6[] = ["crep", "nuit", "or", "souvenir", "piece", "grenier"];
export function parseAmb(s?: string): Amb {
  const m = /^([a-z]+)(?:>([a-z]+)@([0-9.]+))?$/.exec(s ?? "crep");
  const a = (AMBS.includes(m?.[1] as Amb6) ? m![1] : "crep") as Amb6;
  if (!m || !m[2]) return { a, b: a, k: 0 };
  return { a, b: (AMBS.includes(m[2] as Amb6) ? m[2] : a) as Amb6, k: Math.min(1, Math.max(0, Number(m[3]))) };
}
/** [brume d'horizon (fog), fond au zénith] */
export const FOND: Record<Amb6, [string, string]> = {
  crep: ["#C97A86", "#2A2478"],
  nuit: ["#2A3A86", "#050A38"],
  or: ["#F2CF98", "#7C92CE"],
  souvenir: ["#DDB27A", "#6E5030"],
  piece: ["#2A1F18", "#2A1F18"],
  grenier: ["#2C2118", "#2C2118"],
};
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export function hexMix(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return `#${ca.lerp(cb, k).getHexString()}`;
}
export const fondDe = (amb?: string): { brouillard: string; ciel: string } => {
  const m = parseAmb(amb);
  return { brouillard: hexMix(FOND[m.a][0], FOND[m.b][0], m.k), ciel: hexMix(FOND[m.a][1], FOND[m.b][1], m.k) };
};
/** Ambiance à l'instant T selon le lieu de la caméra. */
export function ambianceDe(T: number, ev: Record<string, number>, lieu: Lieu): string {
  if (lieu === "salle") return `piece>nuit@${lisse(entre(T, ev.nuit - 0.3, ev.nuit + 1.8)).toFixed(3)}`;
  if (lieu === "grenier") return "grenier";
  // souvenir (scène 8) : de « La petite fille » à « Depuis trente ans »
  if (T >= ev.fb0 && T < ev.retour) {
    const e = lisse(entre(T, ev.fb0, ev.fb0 + 0.3));
    const s = 1 - lisse(entre(T, ev.retour - 0.35, ev.retour));
    const k = Math.min(e, s);
    return k >= 0.999 ? "souvenir" : k <= 0.001 ? "nuit" : `nuit>souvenir@${k.toFixed(3)}`;
  }
  const dusk = lisse(entre(T, ev.s5 + 1.2, ev.nuit + 1.8));
  const or = lisse(entre(T, ev.prends, ev.et));
  if (T >= ev.s9) {
    if (or <= 0.001) return "nuit";
    return or >= 0.999 ? "or" : `nuit>or@${or.toFixed(3)}`;
  }
  if (dusk <= 0.001) return "crep";
  if (dusk >= 0.999) return "nuit";
  return `crep>nuit@${dusk.toFixed(3)}`;
}

// ------------------------------------------------------------------ Teintes par ambiance
type Jeu = { O: Teinte; T: Teinte; N: Teinte; LO: Teinte; LT: Teinte; LN: Teinte; ch: Teinte };
const TEINTES: Record<Amb6, Jeu> = {
  crep: { O: [1.14, 0.9, 0.74], T: [0.66, 0.92, 0.96], N: [1.0, 0.86, 0.94], LO: [1.9, 1.5, 0.95], LT: [1.5, 1.95, 1.5], LN: [1.9, 1.5, 1.0], ch: [1.02, 0.94, 0.96] },
  nuit: { O: [0.8, 0.66, 0.74], T: [0.42, 0.7, 0.86], N: [0.58, 0.64, 0.95], LO: [2.3, 1.65, 1.0], LT: [1.6, 2.3, 1.95], LN: [2.3, 1.75, 1.1], ch: [0.7, 0.76, 1.0] },
  or: { O: [1.22, 1.0, 0.78], T: [0.98, 1.15, 1.02], N: [1.2, 1.08, 0.92], LO: [1.7, 1.4, 1.0], LT: [1.4, 1.7, 1.4], LN: [1.7, 1.5, 1.1], ch: [1.14, 1.04, 0.92] },
  souvenir: { O: [1.14, 0.94, 0.72], T: [1.02, 0.9, 0.72], N: [1.1, 0.95, 0.78], LO: [1.7, 1.35, 0.9], LT: [1.6, 1.4, 1.0], LN: [1.7, 1.4, 0.95], ch: [1.1, 0.95, 0.8] },
  piece: { O: [1, 1, 1], T: [1, 1, 1], N: [1, 1, 1], LO: [1.7, 1.4, 1.0], LT: [1.7, 1.4, 1.0], LN: [1.7, 1.4, 1.0], ch: [1.0, 0.92, 0.84] },
  grenier: { O: [1, 1, 1], T: [1, 1, 1], N: [1, 1, 1], LO: [1.9, 1.6, 1.1], LT: [1.9, 1.6, 1.1], LN: [1.9, 1.6, 1.1], ch: [1.1, 0.98, 0.82] },
};
const tint = (m: Amb, f: keyof Jeu): Teinte => mixT(TEINTES[m.a][f], TEINTES[m.b][f], m.k);
const nuitDe = (m: Amb) => mel(m.a === "nuit" ? 1 : m.a === "crep" ? 0.1 : 0, m.b === "nuit" ? 1 : m.b === "crep" ? 0.1 : 0, m.k);

const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));

// ------------------------------------------------------------------ États dépendant du temps (exportés pour les plans)
/** 0 = barrière relevée, 1 = abaissée. */
export function barriereK(T: number, ev: Record<string, number>): number {
  if (T >= ev.fb0 && T < ev.retour) return sm(T, ev.batit0 + 0.3, ev.batit0 + 1.5) * 1;
  const bas = sm(T, ev.traverse + 0.05, ev.traverse + 0.75);
  const haut = sm(T, ev.prends + 0.3, ev.prends + 1.5);
  return bas * (1 - haut);
}
/** Ouverture de la porte de l'écluse (0 → 1) : entrée de maman puis sa sortie avec le sac. */
export function porteK(T: number, ev: Record<string, number>): number {
  const a = sm(T, ev.vit - 0.1, ev.vit + 0.35) * (1 - sm(T, ev.vit + 1.5, ev.vit + 2.0));
  const b = sm(T, ev.sort - 0.5, ev.sort - 0.1) * (1 - sm(T, ev.sort + 1.7, ev.sort + 2.2));
  return Math.max(a, b);
}
/** Lacet et position de la photo tenue par le narrateur au grenier. */
export function photoPos(T: number, ev: Record<string, number>, data: DonneesConte): { p: V3; ry: number; flip: number } {
  const a = data.acteur("garG", T);
  if (!a) return { p: gren(0, 1.6, 0), ry: 0, flip: 0 };
  const e = a.echelle;
  const lev = sm(T, ev.photo - 0.3, ev.photo + 0.5);
  const l: V3 = [0, mel(1.35, 1.95, lev), mel(0.35, 0.78, lev)];
  const p: V3 = [a.p[0] + (l[0] * Math.cos(a.ry) + l[2] * Math.sin(a.ry)) * e, a.p[1] + l[1] * e, a.p[2] + (-l[0] * Math.sin(a.ry) + l[2] * Math.cos(a.ry)) * e];
  return { p, ry: a.ry, flip: sm(T, ev.dos - 0.05, ev.dos + 0.55) };
}
/** Position de la main d'un acteur au bout du bras (approximation : devant le torse). */
export const posRel = (a: { p: V3; ry: number; echelle: number }, v: V3): V3 => [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * a.echelle, a.p[1] + v[1] * a.echelle, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * a.echelle];

// ------------------------------------------------------------------ Ciel
const Cylindre: React.FC<{ a: Ambiance; o: number; ordre: number }> = ({ a, o, ordre }) => (
  <mesh position={[0, 120, 0]} renderOrder={ordre}>
    <cylinderGeometry args={[400, 400, 520, 24, 1, true]} />
    <meshBasicMaterial map={texCiel(a)} side={THREE.BackSide} fog={false} depthWrite={false} transparent={o < 0.999} opacity={o} toneMapped={false} />
  </mesh>
);
const vraiCiel = (a: Amb6): Ambiance => (a === "piece" || a === "grenier" ? "nuit" : a);
const CielMonde: React.FC<{ m: Amb; cam: V3 }> = ({ m, cam }) => {
  const nuit = nuitDe(m);
  const crep = mel(m.a === "crep" ? 1 : 0, m.b === "crep" ? 1 : 0, m.k);
  const or = mel(m.a === "or" ? 1 : 0, m.b === "or" ? 1 : 0, m.k);
  return (
    <group position={cam}>
      <Cylindre a={vraiCiel(m.a)} o={1} ordre={-30} />
      {m.k > 0.001 && vraiCiel(m.b) !== vraiCiel(m.a) && <Cylindre a={vraiCiel(m.b)} o={m.k} ordre={-29} />}
      {nuit > 0.2 && <Ciel etoiles lune={[-70, 150, -330]} rayonLune={30} couleurLune="#EEF2FF" />}
      {nuit > 0.2 && (
        <sprite position={[-70, 150, -329]} scale={[170, 170, 1]} renderOrder={-22}>
          <spriteMaterial map={halo()} color="#B8CCFF" transparent opacity={0.5 * nuit} depthWrite={false} fog={false} />
        </sprite>
      )}
      {crep > 0.05 && (
        <>
          <mesh position={[30, 52, -340]} renderOrder={-24}>
            <circleGeometry args={[34, 40]} />
            <meshBasicMaterial color="#FFD28A" transparent opacity={crep} depthWrite={false} fog={false} />
          </mesh>
          <sprite position={[30, 52, -339]} scale={[280, 280, 1]} renderOrder={-25}>
            <spriteMaterial map={halo()} color="#FFA860" transparent opacity={0.7 * crep} depthWrite={false} fog={false} />
          </sprite>
        </>
      )}
      {or > 0.05 && (
        <sprite position={[0, 70, -330]} scale={[420, 300, 1]} renderOrder={-25}>
          <spriteMaterial map={halo()} color="#FFE2A0" transparent opacity={0.8 * or} depthWrite={false} fog={false} />
        </sprite>
      )}
      {Array.from({ length: 7 }, (_, i) => (
        <sprite key={i} position={[Math.sin(i * 1.3 + 0.5) * 300, 70 + alea(i) * 80, -260 - alea(i + 3) * 100]} scale={[150 + alea(i + 5) * 120, 24 + alea(i + 7) * 18, 1]} renderOrder={-26}>
          <spriteMaterial map={halo()} color={nuit > 0.5 ? "#36408E" : crep > 0.3 ? "#E07A6E" : or > 0.3 ? "#FFF0D0" : "#C89A66"} transparent opacity={0.4} depthWrite={false} fog={false} />
        </sprite>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Eau du canal (grille animée par sommets + rides qui défilent)
const EAU_COULEURS: Record<Amb6, [string, string, string]> = {
  // [côté ocre, centre, côté turquoise]
  crep: ["#D98C5A", "#7C6A98", "#2FA3A6"],
  nuit: ["#6A5468", "#1B2870", "#16707C"],
  or: ["#EBB068", "#E6CE96", "#6FD8BE"],
  souvenir: ["#C99058", "#B8946A", "#9AA27A"],
  piece: ["#333", "#333", "#333"],
  grenier: ["#333", "#333", "#333"],
};
const NX = 24;
const NZ = 140;
const LONG_EAU = 280;
const Eau: React.FC<{ T: number; m: Amb }> = ({ T, m }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2 * DEMI + 0.4, LONG_EAU, NX, NZ);
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.getAttribute("position").count * 3), 3));
    return g;
  }, []);
  const ca = useMemo(() => EAU_COULEURS[m.a].map((c) => new THREE.Color(c)), [m.a]);
  const cb = useMemo(() => EAU_COULEURS[m.b].map((c) => new THREE.Color(c)), [m.b]);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  const col = geo.getAttribute("color") as THREE.BufferAttribute;
  const c = new THREE.Color();
  const c2 = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const zw = -pos.getY(i);
    const h = Math.sin(x * 0.9 + T * 1.3 + zw * 0.1) * 0.05 + Math.sin(zw * 0.55 - T * 1.1) * 0.05;
    pos.setZ(i, h);
    const u = Math.max(-1, Math.min(1, x / DEMI));
    const pick = (arr: THREE.Color[], out: THREE.Color) => (u < 0 ? out.copy(arr[1]).lerp(arr[0], -u) : out.copy(arr[1]).lerp(arr[2], u));
    pick(ca, c);
    if (m.k > 0.001) {
      pick(cb, c2);
      c.lerp(c2, m.k);
    }
    const sh = 1 + 0.2 * Math.sin(x * 1.7 + T * 1.9) * Math.sin(zw * 0.5 - T * 1.2) + 0.1 * Math.sin(zw * 1.3 + T * 2.6);
    col.setXYZ(i, c.r * sh, c.g * sh, c.b * sh);
  }
  pos.needsUpdate = true;
  col.needsUpdate = true;
  const rA = texRides(1);
  const rB = texRides(2);
  rA.repeat.set(3, 46);
  rA.offset.set(T * 0.012, -T * 0.05);
  rB.repeat.set(4, 60);
  rB.offset.set(-T * 0.02, T * 0.035);
  const nuit = nuitDe(m);
  return (
    <>
      <mesh geometry={geo} position={[0, EAU_Y, 0]} rotation={[-PI / 2, 0, 0]}>
        <meshBasicMaterial vertexColors />
      </mesh>
      <mesh position={[0, EAU_Y + 0.03, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[2 * DEMI, LONG_EAU]} />
        <meshBasicMaterial map={rA} transparent opacity={0.3 + 0.1 * (1 - nuit)} depthWrite={false} blending={THREE.AdditiveBlending} color="#FFFFFF" />
      </mesh>
      <mesh position={[0, EAU_Y + 0.04, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[2 * DEMI, LONG_EAU]} />
        <meshBasicMaterial map={rB} transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} color="#CFE8FF" />
      </mesh>
      {/* ombre du pont sur l'eau */}
      <mesh position={[0, EAU_Y + 0.05, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={3}>
        <planeGeometry args={[2 * DEMI, 5.6]} />
        <meshBasicMaterial color="#0B0E1A" transparent opacity={0.5} depthWrite={false} />
      </mesh>
    </>
  );
};

// ------------------------------------------------------------------ Panneau, barrières, murs, porte
const Enseigne: React.FC<{ k: number; nuit: number }> = ({ k, nuit }) => {
  if (k < 0.01) return null;
  const y = mel(8.6, 4.35, k);
  const c = new THREE.Color().setRGB(1.0 + 0.3 * nuit, 0.95 + 0.25 * nuit, 0.9 + 0.1 * nuit);
  return (
    <>
      {[1, -1].map((s) => (
        <group key={s} position={[0, y, s * 2.62]} rotation={[0, s > 0 ? 0 : PI, 0]}>
          <mesh>
            <planeGeometry args={[5.9, 2.2]} />
            <meshBasicMaterial map={texEnseigne()} color={c} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {[-2.9, 2.9].map((x) => (
        <Bloc key={x} p={[x, 5.9, 0]} s={[0.07, 1.6, 5.3]} c="#2A2018" />
      ))}
      <Lueur p={[0, 4.4, 3.4]} s={7} c="#FFE2B0" o={0.28 * k} />
      <Lueur p={[0, 4.4, -3.4]} s={7} c="#FFE2B0" o={0.28 * k} />
    </>
  );
};

/** Une barrière : bras rayé articulé sur le poteau du nord, appui au sud. k = 1 abaissée, 0 relevée. */
const Barriere: React.FC<{ x: number; turquoise: boolean; k: number }> = ({ x, turquoise, k }) => {
  const alpha = -(1 - k) * (PI / 2) * 0.98;
  const col = turquoise ? "#17B7AE" : "#E0903E";
  return (
    <>
      <group position={[x, 1.75, -2.45]} rotation={[alpha, 0, 0]}>
        {Array.from({ length: 8 }, (_, i) => (
          <Bloc key={i} p={[0, 0, 0.3 + i * 0.62]} s={[0.28, 0.3, 0.62]} c={i % 2 ? "#EFEAE0" : col} />
        ))}
        <Bloc p={[0, 0.0, 5.3]} s={[0.22, 0.24, 0.2]} c="#2A2018" />
      </group>
      <Bloc p={[x, 0.9, 2.5]} s={[0.4, 1.8, 0.4]} c={turquoise ? "#0A8F90" : "#B8601C"} />
      <Bloc p={[x, 1.85, 2.5]} s={[0.5, 0.12, 0.5]} c="#2A2018" />
    </>
  );
};

/** Mur du choix : disques de stations, stamp permanent, onde de choc. */
const MurChoix: React.FC<{ s: 1 | -1; T: number; ev: Record<string, number> }> = ({ s, T, ev }) => {
  const x = s * (X_MUR - 0.03);
  const ry = s < 0 ? PI / 2 : -PI / 2;
  const turq = s > 0;
  const station = turq ? STATIONS[2] : STATIONS[0];
  const tFrappe = turq ? ev.turquoise : ev.tamponne;
  const aMarque = T >= tFrappe;
  const onde = (T - tFrappe) / 0.8;
  const flash = Math.max(0, 1 - Math.abs(T - tFrappe) / 0.3);
  return (
    <>
      {STATIONS.map((z) => (
        <mesh key={z} position={[x, Y_STATION, z]} rotation={[0, ry, 0]}>
          <planeGeometry args={[1.9, 1.9]} />
          <meshBasicMaterial map={texStation(turq)} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {aMarque && (
        <mesh position={[x - s * 0.01, Y_STATION, station]} rotation={[0, ry, 0]} renderOrder={3}>
          <planeGeometry args={[1.5, 1.5]} />
          <meshBasicMaterial map={texTampon(turq)} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      <OndeMur p={[x - s * 0.04, Y_STATION, station]} ry={ry} k={aMarque ? onde : -1} turquoise={turq} />
      {flash > 0.02 && <Lueur p={[x - s * 0.5, Y_STATION, station]} s={4.5} c={turq ? "#7DFFF0" : "#FFC070"} o={0.8 * flash} />}
    </>
  );
};

/** Porte de l'écluse : battant bicolore qui pivote, ouverture chaude derrière. */
const PorteMaison: React.FC<{ k: number; t: Teinte }> = ({ k, t }) => {
  if (k < 0.01) return null;
  const pz = PORTE_Z + 0.05 + 0.13;
  const ang = k * 1.25;
  return (
    <>
      <mesh position={[0, 1.85, pz - 0.02]} renderOrder={4}>
        <planeGeometry args={[2.35, 3.6]} />
        <meshBasicMaterial color="#6E4A22" />
      </mesh>
      <mesh position={[0, 1.85, pz - 0.015]} renderOrder={5}>
        <planeGeometry args={[2.3, 3.55]} />
        <meshBasicMaterial map={halo()} color="#FFD890" transparent opacity={0.9 * k} depthWrite={false} />
      </mesh>
      <group position={[-1.18, 1.85, pz]} rotation={[0, ang, 0]}>
        <Bloc p={[0.6, 0, 0.0]} s={[1.2, 3.55, 0.1]} c="#E0903E" t={t} />
        <Bloc p={[1.8, 0, 0.0]} s={[1.2, 3.55, 0.1]} c="#17B7AE" t={t} />
        <Bloc p={[1.2, 0, 0.08]} s={[0.04, 3.55, 0.04]} c="#1A1A1E" />
      </group>
      <Lueur p={[0, 1.9, pz + 0.7]} s={6} c="#FFC770" o={0.55 * k} />
    </>
  );
};

// ------------------------------------------------------------------ Lettres volantes
const ARCS_G = [0, 1, 2, 3];
function trajEnveloppe(T: number, t0: number, de: V3, vers: V3, haut: number, dur = 0.7): { p: V3; u: number } | null {
  const u = (T - t0) / dur;
  if (u < 0 || u > 1) return null;
  return { p: [mel(de[0], vers[0], u), mel(de[1], vers[1], u) + Math.sin(PI * u) * haut, mel(de[2], vers[2], u)], u };
}

// ------------------------------------------------------------------ Le monde
type Zones = { r: ReturnType<typeof construireRives>; sa: ReturnType<typeof construireSalle>; gr: ReturnType<typeof construireGrenier> };
export const MondeRives: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo<Zones>(() => ({ r: construireRives(), sa: construireSalle(), gr: construireGrenier() }), []);
  return <Scene zones={zones} T={frame / 30} frame={frame} e={e} data={data} />;
};

const Scene: React.FC<{ zones: Zones; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const lieu = lieuDe(cam);
  const m = parseAmb(e.ambiance ?? ambianceDe(T, ev, lieu));
  const nuit = nuitDe(m);
  const rives = lieu === "rives";
  const tO = tint(m, "O");
  const tT = tint(m, "T");
  const tN = tint(m, "N");
  const liste = acteursDe(data, T, cam, rives ? 150 : 45);
  const souvenir = T >= ev.fb0 && T < ev.retour;
  const bk = barriereK(T, ev);
  const pk = porteK(T, ev);
  const flick = (i: number) => 0.9 + 0.1 * Math.sin(T * 9 + i * 2.3) * Math.sin(T * 5.3 + i);
  const lampes = rives ? zones.r.lampes.filter((l) => Math.hypot(l.p[0] - cam[0], l.p[2] - cam[2]) < 120) : [];
  const ch = tint(m, "ch");
  const teinteChar = (p: V3, _a: ActeurAff, id: string): Teinte => {
    if (lieu !== "rives") return [1.05, 0.95, 0.88];
    // les personnages restent lisibles : léger voile de la couleur de leur rive, neutre au milieu du pont
    const side = Math.max(-1, Math.min(1, p[0] / 9));
    const base = side < 0 ? mixT(ch, tO, -side * 0.45) : mixT(ch, tT, side * 0.45);
    return /^(gar|mere|pf)/.test(id) ? mixT(ch, [1.05, 1.05, 1.1], 0.4) : base;
  };

  // ---- barque
  const barque = acteurAff(data, "barque", T);
  const mere = acteurAff(data, "mere", T);
  const vitB = (() => {
    const a = data.acteur("barque", T - 0.1);
    const b = data.acteur("barque", T + 0.1);
    return a && b ? Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]) / 0.2 : 0;
  })();
  const barqueVisible = barque && T >= ev.s6 - 3 && T < ev.s7 + 0.2 && barque.p[2] > -300;

  // ---- lettres volantes (dépôt gauche, traversée, dépôt droit)
  const lettres: Array<{ p: V3; ry: number; rot: number; turq: boolean; u: number }> = [];
  if (rives && barque && barqueVisible) {
    const bx = barque.p;
    const boitesG = zones.r.boites.filter((b) => !b.turquoise);
    const boitesD = zones.r.boites.filter((b) => b.turquoise);
    // les lettres partent de la barque là où elle se trouve à cet instant
    const bAt = (t: number): V3 => {
      const a = data.acteur("barque", t);
      return a ? [a.p[0], EAU_Y + 1.8, a.p[2]] : [bx[0], EAU_Y + 1.8, bx[2]];
    };
    ARCS_G.forEach((i) => {
      const t0 = ev.barque + 0.3 + i * 0.16;
      const r = trajEnveloppe(T, t0, bAt(t0), [boitesG[1 + (i % 2)].p[0] + 0.2, boitesG[1 + (i % 2)].p[1] + 0.15, boitesG[1 + (i % 2)].p[2]], 1.1, 0.7);
      if (r) lettres.push({ p: r.p, ry: PI / 2, rot: T * 9 + i, turq: false, u: r.u });
    });
    for (let i = 0; i < 12; i++) {
      const t0 = ev.glisse + 0.5 + i * 0.16;
      const droite = i % 2 === 1;
      const cible = (droite ? boitesD : boitesG)[(i >> 1) % 4];
      const r = trajEnveloppe(T, t0, bAt(t0), [cible.p[0] + (droite ? -0.1 : 0.1), cible.p[1] + 0.15, cible.p[2]], 2.2 + (i % 3) * 0.5, 1.0);
      if (r) lettres.push({ p: r.p, ry: droite ? -PI / 2 : PI / 2, rot: T * 7 + i * 1.7, turq: droite, u: r.u });
    }
    ARCS_G.forEach((i) => {
      const t0 = ev.familles + 0.4 + i * 0.13;
      const r = trajEnveloppe(T, t0, bAt(t0), [boitesD[2].p[0] - 0.2, boitesD[2].p[1] + 0.15, boitesD[2].p[2]], 1.1, 0.55);
      if (r) lettres.push({ p: r.p, ry: -PI / 2, rot: T * 9 + i, turq: true, u: r.u });
    });
    void bx;
  }

  // ---- souvenir, photo, scène 9
  const sigK = T < ev.fb0 ? 1 : T < ev.regle8 ? 0 : T < ev.retour ? sm(T, ev.regle8, ev.regle8 + 0.8) : 1;
  const photo = lieu === "grenier" ? photoPos(T, ev, data) : null;
  const finK = sm(T, ev.prends, ev.et);
  const mereMilieuK = T >= ev.retour - 0.5 ? 1 : 0;
  const nuitPiece = sm(T, ev.nuit - 0.3, ev.nuit + 1.8);

  return (
    <>
      <CielMonde m={m} cam={cam} />

      {rives && (
        <>
          <Zone g={zones.r.ocre} t={tO} />
          <Zone g={zones.r.turq} t={tT} />
          <Zone g={zones.r.neutre} t={tN} />
          <Zone g={zones.r.lumO} t={tint(m, "LO")} />
          <Zone g={zones.r.lumT} t={tint(m, "LT")} />
          <Zone g={zones.r.lumN} t={tint(m, "LN")} />
          <Eau T={T} m={m} />
        </>
      )}
      {lieu === "salle" && (
        <>
          <Zone g={zones.sa.sol} t={mixT([1.1, 0.95, 0.82], [0.62, 0.58, 0.72], nuitPiece)} />
          <Zone g={zones.sa.lum} t={[1.7, 1.4, 1.0]} />
        </>
      )}
      {lieu === "grenier" && (
        <>
          <Zone g={zones.gr.sol} t={[1.02, 0.9, 0.78]} />
          <Zone g={zones.gr.lum} t={[1.9, 1.6, 1.1]} />
        </>
      )}

      {/* ---------- lanternes : halos, faisceaux, flaques de lumière, reflets */}
      {lampes.map((l, i) => {
        const f = flick(i);
        const warm = l.cote === "T" ? "#CFFFE0" : l.cote === "O" ? "#FFC670" : "#FFD890";
        const lum = 0.55 + 0.45 * Math.max(nuit, 0.35);
        return (
          <group key={i}>
            <Lueur p={[l.p[0], l.p[1] + 0.2, l.p[2]]} s={7} c={warm} o={0.5 * f * lum} />
            <Lueur p={[l.p[0], l.p[1] + 0.2, l.p[2]]} s={3.6} c="#FFF2C8" o={0.9 * lum} />
            <Faisceau p={[l.p[0], l.p[1], l.p[2]]} dir={[0, -1, 0]} long={5.2} rayon={3.1} c={warm} o={0.05 * f} />
            <Tache p={[l.p[0], 0.16, l.p[2]]} s={[17, 17]} c={warm} o={0.3 * f * lum} />
            {Math.abs(l.p[0]) > 5 && Math.abs(l.p[0]) < 14 && (
              <Tache p={[Math.sign(l.p[0]) * 6.6, EAU_Y + 0.07, l.p[2]]} s={[2.6, 9 + Math.sin(T * 2 + i) * 1.2]} c={warm} o={0.5 * f * lum} />
            )}
          </group>
        );
      })}
      {rives && [-8.8, -4.4, 4.4, 8.8].map((x, i) => [-2.55, 2.55].map((z) => <Lueur key={`${i}${z}`} p={[x, 2.9, z]} s={4.2} c="#FFD890" o={0.7} />))}
      {rives && (
        <>
          <Lueur p={[0, 4.5, PORTE_Z + 1.0]} s={5} c="#FFD890" o={0.3} />
          <Lueur p={[0, 6.1, PORTE_Z + 0.6]} s={2.6} c="#FFE2A0" o={0.5} />
          <Tache p={[0, PONT_Y + 0.05, -8.2]} s={[10, 16]} c="#FFD890" o={0.22} />
          <Tache p={[0, PONT_Y + 0.05, 0]} s={[22, 12]} c={nuit > 0.5 ? "#FFD890" : "#FFC080"} o={0.2} />
        </>
      )}

      {/* ---------- portique : panneau RÈGLE N°4 ; barrières ; porte */}
      {rives && <Enseigne k={sigK} nuit={nuit} />}
      {rives && BARRIERES.map((b) => <Barriere key={b.x} x={b.x} turquoise={b.turquoise} k={bk} />)}
      {rives && <MurChoix s={-1} T={T} ev={ev} />}
      {rives && <MurChoix s={1} T={T} ev={ev} />}
      {rives && <PorteMaison k={pk} t={tN} />}
      {/* bollard derrière lequel le narrateur guette, et pieux d'amarrage */}
      {rives && (
        <>
          <Bloc p={[-3.7, 0.9, -12.0]} s={[0.7, 1.8, 0.7]} c="#4A3E44" t={tN} />
          <Bloc p={[-3.7, 1.85, -12.0]} s={[0.9, 0.2, 0.9]} c="#5A4E54" t={tN} />
          <Bloc p={[-6.9, EAU_Y + 0.6, -14.6]} s={[0.22, 1.7, 0.22]} c="#3E2D20" />
          <Bloc p={[-6.9, EAU_Y + 0.6, -13.0]} s={[0.22, 1.7, 0.22]} c="#3E2D20" />
        </>
      )}

      {/* ---------- barque, sillage, lanterne sur l'eau */}
      {rives && barqueVisible && barque && (
        <>
          <Barque p={[barque.p[0], EAU_Y + 0.02, barque.p[2]]} ry={barque.ry} T={T} rame={Math.min(1, vitB / 2)} t={tN} />
          <Sillage p={[barque.p[0], EAU_Y, barque.p[2]]} ry={barque.ry} vitesse={vitB} T={T} />
          <Tache p={[barque.p[0], EAU_Y + 0.07, barque.p[2] + Math.cos(barque.ry) * 1.5]} s={[7, 7]} c="#FFC766" o={0.4} />
        </>
      )}
      {rives && T >= ev.s6 - 1 && T < ev.s7 + 0.3 && (
        <LanterneEau p={[-2.6 + Math.sin(T * 0.45) * 0.9 + (T - ev.s6) * 0.12, EAU_Y + 0.08, -15.8 - (T - ev.s6) * 0.55]} T={T} o={sm(T, ev.s6 - 1, ev.s6 + 0.2) * (1 - sm(T, ev.s7 - 0.3, ev.s7 + 0.2))} />
      )}
      {lettres.map((l, i) => (
        <group key={i}>
          <Enveloppe p={l.p} ry={l.ry} rot={l.rot} turquoise={l.turq} s={1.5} />
          <Lueur p={l.p} s={1.2} c={l.turq ? "#9FFFF0" : "#FFD08A"} o={0.5 * (1 - Math.abs(l.u - 0.5) * 1.2)} />
        </group>
      ))}
      {/* éclat dans la boîte quand la lettre tombe */}
      {rives && barque && T >= ev.barque + 1.0 && T < ev.barque + 1.5 && <Lueur p={[-7.4, EAU_Y + 0.45, -16.0]} s={2.2} c="#FFD08A" o={0.8 * (1 - (T - ev.barque - 1.0) / 0.5)} />}

      {/* ---------- pièce de maman */}
      {lieu === "salle" && (
        <>
          <mesh position={salle(-7.22, 4.05, 1.6)} rotation={[0, PI / 2, 0]}>
            <planeGeometry args={[2.9, 2.7]} />
            <meshBasicMaterial map={texCiel("crep")} toneMapped={false} />
          </mesh>
          <mesh position={salle(-7.21, 4.05, 1.6)} rotation={[0, PI / 2, 0]} renderOrder={2}>
            <planeGeometry args={[2.9, 2.7]} />
            <meshBasicMaterial map={texCiel("nuit")} transparent opacity={nuitPiece} toneMapped={false} depthWrite={false} />
          </mesh>
          <Lueur p={salle(0.5, 5.0, 0.4)} s={12} c="#FFD08A" o={0.55} />
          <Lueur p={salle(5.0, 1.4, -3.0)} s={5} c="#FF9A3A" o={0.5} />
          <Tache p={salle(-1.0, 0.1, 1.8)} s={[16, 12]} c="#FFC070" o={0.32} />
          <Tache p={salle(-4.6, 0.1, 1.6)} s={[6, 6]} c="#9AB0FF" o={0.3 * nuitPiece} />
          {T < ev.sort - 0.2 && <SacToile p={salle(-1.2, 1.68, 0.5)} ry={0.4} t={[1.1, 0.95, 0.82]} />}
          <Lueur p={salle(0, 2.1, 5.3)} s={5} c="#FFE2A0" o={0.2 + 0.4 * sm(T, ev.sort - 0.5, ev.sort - 0.1)} />
          <PointsFn n={30} T={T} taille={0.12} couleur="#FFE9B8" opacite={0.5} fn={(i, t, o) => {
            o[0] = SALLE[0] + (alea(i * 3) - 0.5) * 11 + Math.sin(t * 0.3 + i) * 0.4;
            o[1] = 1.2 + ((alea(i * 5) * 5 + t * 0.12) % 5);
            o[2] = SALLE[2] + (alea(i * 7) - 0.5) * 8;
            return true;
          }} />
        </>
      )}

      {/* ---------- grenier : faisceau doré, poussière, photo */}
      {lieu === "grenier" && (
        <>
          <Faisceau p={gren(6.9, 3.9, 0)} dir={[-1, -0.38, 0.0]} long={13} rayon={3.0} c="#FFD890" o={0.085} />
          <Lueur p={gren(6.6, 3.9, 0)} s={8} c="#FFE2A0" o={0.65} />
          <Tache p={gren(-1.5, 0.08, 0)} s={[18, 10]} c="#FFD890" o={0.3} />
          <Lueur p={gren(0.0, 3.2, 0.0)} s={14} c="#FFD08A" o={0.22} />
          <PointsFn n={110} T={T} taille={0.13} couleur="#FFE6A0" opacite={0.85} fn={(i, t, o) => {
            const u = alea(i * 3 + 1);
            o[0] = GRENIER[0] + 6 - u * 12 + Math.sin(t * 0.5 + i) * 0.3;
            o[1] = 3.9 - (6 - (o[0] - GRENIER[0])) * 0.1 + (alea(i * 5) - 0.5) * 2.4 + Math.sin(t * 0.7 + i * 2.1) * 0.15 - (((t * 0.06 + alea(i)) % 1) * 0.6);
            o[2] = GRENIER[2] + (alea(i * 7) - 0.5) * 4.6 + Math.cos(t * 0.4 + i) * 0.3;
            return o[1] > 0.4;
          }} />
          {/* les lettres qui jaillissent de la caisse à l'ouverture */}
          <PointsFn n={50} T={T} taille={0.34} couleur="#F5EEDD" opacite={0.95} additif={false} fn={(i, t, o) => {
            const u = (t - (ev.s7 + 0.6 + alea(i) * 0.8)) / 1.6;
            if (u < 0 || u > 1) return false;
            o[0] = GRENIER[0] + (alea(i * 3) - 0.5) * 3.2 * (0.4 + u);
            o[1] = 1.9 + Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1.2 + alea(i * 5) * 1.4);
            o[2] = GRENIER[2] - 0.8 + (alea(i * 7) - 0.5) * 2.0 * (0.4 + u);
            return true;
          }} />
          {photo && (
            <group position={photo.p} rotation={[0, photo.ry + photo.flip * PI, 0]}>
              <mesh position={[0, 0, 0.012]}>
                <planeGeometry args={[0.82, 1.025]} />
                <meshBasicMaterial map={texPhoto()} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0, -0.012]} rotation={[0, PI, 0]}>
                <planeGeometry args={[0.82, 1.025]} />
                <meshBasicMaterial map={texVerso()} toneMapped={false} />
              </mesh>
              <Bloc p={[0, 0, 0]} s={[0.84, 1.05, 0.016]} c="#F2EBDA" brut />
            </group>
          )}
          {photo && T >= ev.dos && <Lueur p={photo.p} s={2.6} c="#FFE2A0" o={0.35} />}
        </>
      )}

      {/* ---------- rives : ambiances (lucioles, poussière d'or, pétales dorés à la fin) */}
      {rives && (
        <>
          <PointsFn n={60} T={T} taille={0.28} couleur={nuit > 0.5 ? "#FFE9A0" : "#FFD08A"} opacite={0.35 + 0.5 * nuit} fn={(i, t, o) => {
            o[0] = cam[0] + (alea(i * 3) - 0.5) * 50 + Math.sin(t * 0.5 + i * 1.7) * 2;
            o[1] = 0.8 + alea(i * 5) * 6 + Math.sin(t * 0.9 + i) * 0.6;
            o[2] = cam[2] + (alea(i * 7) - 0.5) * 50 + Math.cos(t * 0.45 + i * 1.3) * 2;
            return true;
          }} />
          {finK > 0.01 && (
            <PointsFn n={90} T={T} taille={0.3} couleur="#FFE29A" opacite={0.85 * finK} fn={(i, t, o) => {
              const f = (t * (0.25 + alea(i) * 0.3) + alea(i * 5) * 9) % 9;
              o[0] = (alea(i * 3) - 0.5) * 30 + Math.sin(t * 0.7 + i) * 1.2;
              o[1] = 9 - f * 0.9 + Math.sin(t * 1.3 + i) * 0.3;
              o[2] = (alea(i * 7) - 0.5) * 14 + Math.cos(t * 0.6 + i) * 1.2;
              return o[1] > 0.6;
            }} />
          )}
          {/* lumière d'or sur le pont au final */}
          {finK > 0.01 && (
            <>
              <Faisceau p={[0, 24, 0]} dir={[0, -1, 0]} long={24} rayon={8} c="#FFE2A0" o={0.1 * finK} />
              <Tache p={[0, PONT_Y + 0.08, 0]} s={[34, 18]} c="#FFE2A0" o={0.5 * finK} />
              <Lueur p={[0, 3.5, 0]} s={22} c="#FFE2A0" o={0.3 * finK} />
            </>
          )}
          {/* le souvenir : poussière chaude et grain */}
          {souvenir && (
            <PointsFn n={90} T={T} taille={0.2} couleur="#FFE9C0" opacite={0.55} fn={(i, t, o) => {
              o[0] = cam[0] + (alea(i * 3) - 0.5) * 24 + Math.sin(t * 0.4 + i) * 0.6;
              o[1] = 0.4 + alea(i * 5) * 7 + ((t * 0.15 + alea(i)) % 1) * 0.8;
              o[2] = cam[2] + (alea(i * 7) - 0.5) * 24 + Math.cos(t * 0.3 + i) * 0.6;
              return true;
            }} />
          )}
          <Lueur p={[0, 0.9, Z_VANNE + 1]} s={14} c="#FFC770" o={0.2} />
        </>
      )}

      {/* ---------- tout le monde */}
      <Foule liste={liste} frame={frame} teinte={teinteChar} nbDetail={rives ? 22 : 6} />
      {rives && mere && T >= ev.retour - 0.5 && mereMilieuK > 0 && T < ev.prends + 0.3 && (
        <Lueur p={[mere.p[0], mere.p[1] + 2.4, mere.p[2]]} s={3} c="#C8CCD8" o={0.25} />
      )}
    </>
  );
};

export const cielRives = (e?: EtatConte) => e?.ciel ?? "#2A2478";
void [CIELS, Z_BOITE, PI, lieuDe, GRENIER, salle];
