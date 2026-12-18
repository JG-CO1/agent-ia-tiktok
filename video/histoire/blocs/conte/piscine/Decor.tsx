/**
 * « Dans cette piscine, le couloir 6 » (piscine) — le monde, en mode cinéma.
 * La halle de la piscine des Tilleuls (bassin de 8 couloirs, verrière à l'est, gradins à l'ouest, tableau d'affichage et horloge au nord),
 * le hall d'entrée (vitrine du champion), les vestiaires, la rue ; le chantier du bassin vide (souvenir doré).
 * L'eau : une grille animée (vagues, anneaux des plongeons, sillages des nageurs), couleurs par sommet AVEC alpha : la nuit, seul le couloir 6
 * est clair et turquoise (on voit les lettres au fond), le reste est noir d'encre ; le soir, tout le bassin est turquoise.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, une lumière à ombres, cinq ponctuelles) — seules positions, couleurs et intensités changent :
 * la lueur du couloir 6 au-dessus de l'eau, les deux projecteurs sous l'eau du couloir 6, la torche, un accent (capteur, porte, néons, réverbère).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { decorFixe, decorVivant } from "./decors";
import { C_, E, acteurs, capteur, gerbes, jourK, lieu, lumiereVest, porteHall, sillages, type DonneesP, type Lieu } from "./histoire";
import { BASSIN, EAU_Y, FOND_Y, HALL, K, PORTE_HALL, PORTE_VEST, REVERBERES, CAPTEUR, VEST, X6 } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure } from "./persos";
import { squelette, pt, type V3 } from "./poses";
import { texCiel, type Ciel } from "./toile";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const K2 = K * K;
const xK = (v: V3): V3 => [v[0] * K, v[1] * K, v[2] * K];
const sK = (v: V3): V3 => [v[0] / K, v[1] / K, v[2] / K];
const LOIN: V3 = [0, -80, 0];
const borneZ = (z: number) => Math.max(BASSIN.z0 + 1, Math.min(BASSIN.z1 - 1, z));

function cielDe(l: Lieu): Ciel {
  if (l === "chantier") return "or";
  if (l === "soir") return "soir";
  return "nuit";
}

// ================================================================== Lumières
const Lumieres: React.FC<{ d: DonneesP; T: number; cam: V3; look: V3 }> = ({ d, T, cam, look }) => {
  const l = lieu(d, T);
  const e = E(d);
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 12 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, 0, cam[2] + (look[2] - cam[2]) * kf];
  const sous = cam[1] < EAU_Y;
  let dir: V3 = nrm([1, 0.8, 0.2]);
  let coulS = "#9AB4F0";
  let iS = 0.3;
  let hemi = { c: "#20304A", s: "#081018", i: 0.32 };
  let env = 0.08;
  let zone = 24;
  // 1. lueur du couloir 6 (au-dessus de l'eau), 2–3. projecteurs sous l'eau, 4. torche, 5. accent
  let lueur = { p: LOIN, i: 0, c: "#3AE0F0", dd: 10 };
  let ddSp = 14;
  let sp1 = { p: LOIN, i: 0 };
  let sp2 = { p: LOIN, i: 0 };
  let acc: { p: V3; c: string; i: number; dd: number } = { p: LOIN, c: "#FFFFFF", i: 0, dd: 10 };
  const zc = borneZ(foyer[2]);
  const sombre = l === "nuit" || (l === "soir" && jourK(d, T) <= 0.5);
  if (sombre) {
    // la nuit : la halle est noire ; seul le couloir 6 (émissif) éclaire un peu autour de lui
    hemi = { c: "#16243C", s: "#04070C", i: 0.16 };
    env = 0.04;
    iS = 0.16;
    lueur = { p: [X6, 2.4, zc], i: sous ? 1.5 : 2.6, c: "#3ADCEC", dd: 9 };
    sp1 = { p: [X6, -1.9, BASSIN.z0 + 4.5], i: 1.6 };
    sp2 = { p: [X6, -1.9, BASSIN.z1 - 4.5], i: 1.6 };
    ddSp = 7;
    if (sous) {
      hemi = { c: "#1A6A8A", s: "#062A40", i: 0.55 };
      env = 0.06;
      dir = nrm([0.1, 1, 0.05]);
      coulS = "#7ADCF0";
      iS = 0.35;
    }
    const v = capteur(d, T);
    const ph = porteHall(d, T);
    if (v > 0.5) acc = { p: [CAPTEUR[0], 1.0, CAPTEUR[2] + 0.8], c: "#5AFF7A", i: 1.0, dd: 4 };
    else if (ph > 0.1) acc = { p: [PORTE_HALL[0], 2.6, PORTE_HALL[2] - 1.2], c: "#FFD8A0", i: 14 * ph, dd: 14 };
    else if (sous) {
      // sous l'eau : une lumière d'appoint douce entre la caméra et le sujet, pour lire les nageurs
      // (le bonnet rouge de Papi Jo, le maillot jaune et le bonnet blanc d'Inès)
      const k = Math.min(0.45, 2.2 / Math.max(1e-3, dl));
      acc = { p: [cam[0] + (look[0] - cam[0]) * k, cam[1] + 0.7, cam[2] + (look[2] - cam[2]) * k], c: "#CFF6FF", i: 2.4, dd: 7 };
    } else {
      // au-dessus de l'eau, la nuit : un appoint neutre et chaud près de la caméra, pour que les visages
      // ne virent pas au vert sous la lueur turquoise (portée courte : la halle reste noire)
      const k = Math.min(0.4, 2.0 / Math.max(1e-3, dl));
      acc = { p: [cam[0] + (look[0] - cam[0]) * k, cam[1] + 0.9, cam[2] + (look[2] - cam[2]) * k], c: "#FFE2C8", i: 1.3, dd: 6 };
    }
  } else if (l === "soir") {
    const jk = 1;
    dir = nrm([0.25, 1, 0.15]);
    coulS = "#FFF4E2";
    iS = 0.3 + 1.3 * jk;
    hemi = { c: jk > 0.5 ? "#E8F0F4" : "#2A3A50", s: jk > 0.5 ? "#6A8A94" : "#0A1420", i: 0.3 + 0.45 * jk };
    env = 0.08 + 0.18 * jk;
    lueur = { p: [X6, 1.0, zc], i: 3, c: "#3ADCEC", dd: 10 };
  } else if (l === "hall") {
    dir = nrm([0.3, 1, 0.2]);
    coulS = "#FFE8C8";
    iS = 1.0;
    hemi = { c: "#F2E6D2", s: "#7A6A58", i: 0.6 };
    env = 0.2;
    zone = 16;
    sp1 = { p: [1, HALL.h - 0.8, 27], i: 16 };
    sp2 = { p: [7, HALL.h - 0.8, 30], i: 12 };
    acc = { p: [-2.0, 2.2, 25.0], c: "#FFD890", i: 3, dd: 5 };
  } else if (l === "rue") {
    dir = nrm([-0.5, 0.9, -0.3]);
    coulS = "#8AA4E0";
    iS = 0.35;
    hemi = { c: "#2A3858", s: "#0A0E18", i: 0.4 };
    env = 0.08;
    // les deux réverbères les plus proches du foyer
    const rv = [...REVERBERES].sort((a, b) => Math.abs(a[0] - foyer[0]) - Math.abs(b[0] - foyer[0]));
    sp1 = { p: [rv[0][0], 4.3, rv[0][2] - 0.6], i: 22 };
    sp2 = { p: [rv[1][0], 4.3, rv[1][2] - 0.6], i: 22 };
    acc = { p: [9.0, 2.4, 35.2], c: "#FFD8A0", i: 8, dd: 8 };
  } else if (l === "vest") {
    const on = lumiereVest(d, T);
    dir = nrm([0.2, 1, 0.3]);
    coulS = "#EAF4FF";
    iS = 0.15 + 0.8 * on;
    hemi = { c: on > 0.5 ? "#D8E4EC" : "#0E1A24", s: on > 0.5 ? "#4A5A64" : "#04080C", i: on > 0.5 ? 0.55 : 0.22 };
    env = on > 0.5 ? 0.16 : 0.05;
    zone = 16;
    sp1 = { p: [-13.5, VEST.h - 0.5, 25], i: 10 * on };
    sp2 = { p: [-13.5, VEST.h - 0.5, 30], i: 10 * on };
    acc = { p: [PORTE_VEST[0], 2.2, PORTE_VEST[2] + 1.0], c: "#3AD8E8", i: on > 0.5 ? 1.5 : 6, dd: 9 };
  } else {
    // le chantier : soleil doré par la verrière
    dir = nrm([1, 0.7, 0.25]);
    coulS = "#FFD08A";
    iS = 2.2;
    hemi = { c: "#F2DCB0", s: "#8A6A48", i: 0.7 };
    env = 0.22;
    zone = 22;
    acc = { p: [X6, 1.0, 9], c: "#FFC870", i: 6, dd: 14 };
  }
  // la torche : le premier personnage qui tient une torche allumée
  let tor = { p: LOIN, i: 0 };
  for (const a of acteurs(d, T)) {
    if (!a.tient?.includes("torche") || !a.allumee) continue;
    const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, 0);
    const o = pt(sq.coudeG, [0, -0.62, 0.05]);
    tor = { p: [o[0] + Math.sin(a.ry) * 1.0, Math.max(1.0, o[1] - 0.2), o[2] + Math.cos(a.ry) * 1.0], i: 1.4 };
    break;
  }
  void e;
  const pos: V3 = [foyer[0] + dir[0] * 50, foyer[1] + dir[1] * 50, foyer[2] + dir[2] * 50];
  return (
    <>
      <AmbianceCine ciel={hemi.c} sol={hemi.s} i={hemi.i} />
      <EnvCine i={env} />
      <SoleilCine pos={xK(pos)} cible={xK(foyer)} couleur={coulS} i={iS} zone={zone * K} portee={120 * K} rayon={2.2} />
      <pointLight position={xK(lueur.p)} color={lueur.c} intensity={lueur.i * K2} distance={lueur.dd * K} decay={2} />
      <pointLight position={xK(sp1.p)} color={l === "nuit" || l === "soir" ? "#5AEAF8" : "#FFE2B0"} intensity={sp1.i * K2} distance={ddSp * K} decay={2} />
      <pointLight position={xK(sp2.p)} color={l === "nuit" || l === "soir" ? "#5AEAF8" : "#FFE2B0"} intensity={sp2.i * K2} distance={ddSp * K} decay={2} />
      <pointLight position={xK(tor.p)} color="#FFF2D8" intensity={tor.i * K2} distance={9 * K} decay={2} />
      <pointLight position={xK(acc.p)} color={acc.c} intensity={acc.i * K2} distance={acc.dd * K} decay={2} />
    </>
  );
};

// ================================================================== L'eau (grille animée, couleurs avec alpha)
const NX = 72;
const NZ = 150;
const TURQ = new THREE.Color("#2CD2E4");
const TURQ_SOIR = new THREE.Color("#46BCD4");
const ENCRE = new THREE.Color("#03101A");
const BLANC = new THREE.Color("#D8FAFF");
const TMP = new THREE.Color();
function hauteur(x: number, z: number, T: number, gs: Array<[number, number, number, number]>, sl: Array<[number, number, number]>): number {
  let h = 0.022 * Math.sin(0.9 * x + 1.3 * T) + 0.018 * Math.sin(1.1 * z - 1.1 * T + 0.3 * x) + 0.01 * Math.sin(2.3 * x + 1.7 * z + 2.1 * T);
  for (const [gx, gz, g0, f] of gs) {
    const u = T - g0;
    if (u < 0 || u > 4.5) continue;
    const r = Math.hypot(x - gx, z - gz);
    const front = 1.7 * u;
    const dr = r - front;
    h += 0.16 * f * Math.exp(-u * 0.7) * Math.sin(5 * dr) * Math.exp(-(dr * dr) / 1.6);
    if (u < 0.5 && r < 0.9) h += 0.25 * f * (1 - u / 0.5) * (1 - r / 0.9);
  }
  for (const [sx, sz, f] of sl) {
    const r2 = (x - sx) * (x - sx) + (z - sz) * (z - sz);
    if (r2 > 9) continue;
    const r = Math.sqrt(r2);
    h += 0.05 * f * Math.exp(-r2 / 1.2) * Math.sin(r * 7 - T * 9);
  }
  return h;
}
const Eau: React.FC<{ d: DonneesP; T: number; l: Lieu }> = ({ d, T, l }) => {
  const geo = useMemo(() => {
    const gs = gerbes(d);
    const sl = sillages(d, T);
    const pos = new Float32Array((NX + 1) * (NZ + 1) * 3);
    const col = new Float32Array((NX + 1) * (NZ + 1) * 4);
    const nuit = l === "nuit" || (l === "soir" && jourK(d, T) <= 0.5);
    for (let j = 0; j <= NZ; j++)
      for (let i = 0; i <= NX; i++) {
        const x = BASSIN.x0 + ((BASSIN.x1 - BASSIN.x0) * i) / NX;
        const z = BASSIN.z0 + ((BASSIN.z1 - BASSIN.z0) * j) / NZ;
        const h = hauteur(x, z, T, gs, sl);
        const n = j * (NX + 1) + i;
        pos[n * 3] = x;
        pos[n * 3 + 1] = EAU_Y + h;
        pos[n * 3 + 2] = z;
        let a: number;
        if (nuit) {
          const dx = Math.abs(x - X6);
          const k = Math.max(0, Math.min(1, (dx - 1.25) / 1.6));
          TMP.copy(TURQ).lerp(ENCRE, k);
          a = 0.3 + 0.62 * k;
        } else {
          TMP.copy(TURQ_SOIR);
          a = 0.5;
        }
        // crêtes plus claires (écume légère)
        const cr = Math.max(0, Math.min(1, (h - 0.06) / 0.12));
        TMP.lerp(BLANC, cr * 0.8);
        col[n * 4] = TMP.r;
        col[n * 4 + 1] = TMP.g;
        col[n * 4 + 2] = TMP.b;
        col[n * 4 + 3] = Math.min(1, a + cr * 0.4);
      }
    const idx: number[] = [];
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const a = j * (NX + 1) + i;
        idx.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [d, T, l]);
  const sombre = l === "nuit" || (l === "soir" && jourK(d, T) <= 0.5);
  const mat = useMemo(
    () =>
      sombre
        ? new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false })
        : new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.06, metalness: 0.15 }),
    [sombre],
  );
  return <mesh geometry={geo} material={mat} renderOrder={15} frustumCulled={false} />;
};

// ================================================================== Ciel (dôme qui suit la caméra)
const Dome: React.FC<{ q: Ciel; cam: V3 }> = ({ q, cam }) => (
  <group position={cam}>
    <mesh renderOrder={-10}>
      <sphereGeometry args={[600, 48, 24]} />
      <meshBasicMaterial map={texCiel(q)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);

// ================================================================== Le monde
export const MondePiscine: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = C_({ data });
  const T = frame / 30;
  const cam = sK(e.cam.pos as V3);
  const look = sK(e.cam.look as V3);
  const l = lieu(d, T);
  const sous = cam[1] < EAU_Y;
  const fixe = useMemo(() => decorFixe(), []);
  const vivant = useMemo(() => decorVivant(d, T, cam, sous), [d, T, cam, sous]);
  const figures = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T)) figure(L, a);
    return L;
  }, [d, T]);
  const eau = l === "nuit" || l === "soir";
  return (
    <>
      <Dome q={cielDe(l)} cam={e.cam.pos as V3} />
      <Lumieres d={d} T={T} cam={cam} look={look} />
      <group scale={K}>
        <Dessin l={fixe} />
        <Dessin l={vivant} />
        <Dessin l={figures} />
        {eau && <Eau d={d} T={T} l={l} />}
      </group>
    </>
  );
};
void FOND_Y;

export const cielPiscine = (e?: EtatConte) => e?.ciel ?? "#06101A";
