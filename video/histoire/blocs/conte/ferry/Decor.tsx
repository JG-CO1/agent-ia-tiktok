/**
 * « Dans ce ferry de nuit, personne n'a le droit de toucher le chien noir » (ferry, lot 30 A) — le monde, en mode cinéma.
 * Le ferry « LE PASSEUR DES ÎLES » (repère du bateau, qui roule et tangue dans un groupe), la mer (grille animée centrée sur le regard :
 * houle, écume le long de la coque, sillage qui défile, crêtes, la grande vague de S6, anneaux du flash-back), le quai la nuit, l'île au
 * phare, le ciel (dôme qui suit la caméra) et la lune (disque hors brouillard, chemin de lune sur l'eau).
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, la lune à ombres, quatre ponctuelles, un projecteur) — seules positions, couleurs et
 * intensités changent : la lanterne (ou le lampadaire) la plus proche, un appoint chaud près de la caméra pour lire les visages, un liseré
 * froid derrière le sujet (le chien noir se détache du fond), un accent (passerelle verte, plage) ; le grand projecteur.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { ferryFixe, ferryVivant, loinFixe, mondeVivant, quaiFixe } from "./decors";
import { C_, E, acteurs, chiens, cut, houle, lieu, parcours, plongeons, projecteur, roulis, vague, vitesse, type DonneesF, type Lieu } from "./histoire";
import { COQUE, EAU, LAMPADAIRES, LANTERNES, LUNE_DIR, LUNE_DIST, PLAGE, PROJ, VITESSE, type V3 } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { chien, figure } from "./persos";
import { texCiel, texLune, type Ciel } from "./toile";

const LOIN: V3 = [0, -200, 0];
/** Pivot du roulis (près de la flottaison). */
const PIV = -4;
const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
function cielDe(l: Lieu): Ciel {
  if (l === "passe") return "passe";
  if (l === "ile") return "aube";
  return "nuit";
}
/** Matrice bateau → monde (roulis, tangage, pilonnement). */
function matBateau(d: DonneesF, T: number): THREE.Matrix4 {
  const r = roulis(d, T);
  return new THREE.Matrix4()
    .makeTranslation(0, PIV + r.dy, 0)
    .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r.p, 0, r.r)))
    .multiply(new THREE.Matrix4().makeTranslation(0, -PIV, 0));
}
const appl = (M: THREE.Matrix4, v: V3): V3 => {
  const w = new THREE.Vector3(v[0], v[1], v[2]).applyMatrix4(M);
  return [w.x, w.y, w.z];
};
/** Médaille lisible : seulement pendant son gros plan (S6, « Si tu me trouves… ») ; partout ailleurs, l'étiquette est un gribouillis
 * illisible (jamais de texte révélé avant le gros plan, ni sur la miniature). */
export const medailleLisible = (d: DonneesF, T: number) => T >= cut(d, 5, 29) - 0.1 && T < cut(d, 5, 38) + 0.02;

// ================================================================== Lumières
const Lumieres: React.FC<{ d: DonneesF; T: number; cam: V3; look: V3; M: THREE.Matrix4 }> = ({ d, T, cam, look, M }) => {
  const l = lieu(d, T);
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 14 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, look[1] * kf + cam[1] * (1 - kf), cam[2] + (look[2] - cam[2]) * kf];
  const lune = nrm(LUNE_DIR);
  // la lumière de lune vient de plus haut que la lune visible : sinon son reflet (mer, boîtes lisses) éblouit chaque plan vers la poupe
  let dir: V3 = nrm([lune[0], 1.1, lune[2]]);
  let coulS = "#A8BEF2";
  let iS = 0.85;
  let hemi = { c: "#3A5696", s: "#080C16", i: 0.62 };
  let env = 0.06;
  // 1. lanterne / lampadaire ; 2. appoint chaud caméra ; 3. liseré froid ; 4. accent
  let lan = { p: LOIN, c: "#FFC070", i: 0, dd: 14 };
  const kA = Math.min(0.42, 2.4 / Math.max(1e-3, dl));
  const app = { p: [cam[0] + (look[0] - cam[0]) * kA, cam[1] + (look[1] - cam[1]) * kA + 0.9, cam[2] + (look[2] - cam[2]) * kA] as V3, c: "#FFE4C8", i: 1.25, dd: 7 };
  // le liseré : derrière le sujet (par rapport à la caméra), un peu au-dessus
  const fw = nrm([look[0] - cam[0], 0, look[2] - cam[2]]);
  // (lumière directionnelle : aucune surface proche — rambarde, paroi — ne « brûle » comme avec un point lumineux)
  let lis = { p: [look[0] + fw[0] * 9, look[1] + 20, look[2] + fw[2] * 9] as V3, c: "#A8CCFF", i: dl < 40 ? 0.95 : 0 };
  let acc = { p: LOIN, c: "#5AFFA0", i: 0, dd: 10 };
  if (l === "quai") {
    hemi = { c: "#2A3858", s: "#0A0C12", i: 0.4 };
    const rv = [...LAMPADAIRES].sort((a, b) => Math.hypot(a[0] - foyer[0], a[2] - foyer[2]) - Math.hypot(b[0] - foyer[0], b[2] - foyer[2]));
    lan = { p: [rv[0][0] + 1.2, rv[0][1] + 6.6, rv[0][2]], c: "#FFA848", i: 60, dd: 30 };
    acc = { p: [rv[1][0] + 1.2, rv[1][1] + 6.6, rv[1][2]], c: "#FFA848", i: 45, dd: 26 };
  } else if (l === "passe") {
    // le flash-back : lumière froide et sourde, sans lune (ciel couvert)
    dir = nrm([0.3, 0.6, -0.6]);
    coulS = "#8A9AAE";
    iS = 0.45;
    hemi = { c: "#4A5A6E", s: "#0E1218", i: 0.55 };
    env = 0.05;
    lan = { p: appl(M, [Math.max(-6, Math.min(6, foyer[0])), 4.4, -29.0]), c: "#E8D8B8", i: 34, dd: 32 };
  } else if (l === "ile") {
    // l'aube grise sur la plage
    dir = nrm([0.6, 0.45, 0.4]);
    coulS = "#E8D8C8";
    iS = 1.3;
    hemi = { c: "#9AAAC0", s: "#3A3830", i: 0.75 };
    env = 0.14;
    acc = { p: [PLAGE[0] - 3, PLAGE[1] + 4, PLAGE[2] - 6], c: "#FFE2C8", i: 6, dd: 14 };
    lis = { ...lis, i: lis.i * 0.4 };
  } else {
    // en mer : la lanterne la plus proche du foyer (pont arrière), la passerelle verte si on est près d'elle
    // le plafonnier de pont sous l'auvent (lumière chaude qui tombe sur le pont arrière), au plus près du foyer
    const xl = Math.max(-6, Math.min(6, foyer[0]));
    const pres = foyer[2] < -12 && foyer[2] > -60;
    lan = { p: appl(M, [xl, 4.4, -29.0]), c: "#FFD49A", i: pres ? 34 : 0, dd: 36 };
    if (Math.hypot(foyer[0], foyer[2] - 16) < 14) {
      acc = { p: appl(M, [0, 7.6, 18.2]), c: "#5AFFA0", i: 1.6, dd: 7 };
      lis = { ...lis, i: 0.4 };
    }
    else acc = { p: appl(M, [0, 3.4, -21.0]), c: "#FFCB80", i: 5, dd: 11 };
    // S5–S6 : le faisceau allumé, tout le reste dans l'ombre (tension)
    const pr = projecteur(d, T);
    // S6 à la poupe : la lumière blanc-bleu du projecteur qui déborde sur Lina et le chien (clé froide, au-dessus, côté caméra)
    if (pr.on > 0.5 && T > E(d).choc && T < E(d).s7 && foyer[2] < -30 && dl > 2.2)
      acc = { p: [look[0] + (cam[0] - look[0]) * 0.5 + 0.4, look[1] + 1.5, look[2] + (cam[2] - look[2]) * 0.5], c: "#D2E4FF", i: 5, dd: 9 };
    if (pr.on > 0.5 && T < E(d).s7) {
      hemi = { c: "#203462", s: "#04060C", i: 0.32 };
      iS = 0.6;
    }
  }
  const pos: V3 = [foyer[0] + dir[0] * 60, foyer[1] + dir[1] * 60, foyer[2] + dir[2] * 60];
  // le grand projecteur (lumière orientée, sans ombre)
  const pr = projecteur(d, T);
  const spot = useMemo(() => {
    const s = new THREE.SpotLight();
    s.castShadow = false;
    s.decay = 0;
    s.distance = 0;
    s.angle = 0.075;
    s.penumbra = 0.55;
    s.color.set("#E6F0FF");
    return s;
  }, []);
  const rim = useMemo(() => {
    const r = new THREE.DirectionalLight();
    r.castShadow = false;
    return r;
  }, []);
  const sp = appl(M, PROJ);
  useLayoutEffect(() => {
    spot.position.set(...sp);
    spot.target.position.set(pr.cible[0], pr.cible[1], pr.cible[2]);
    spot.target.updateMatrixWorld();
    spot.intensity = pr.on * (l === "passe" ? 3.2 : 2.6);
    rim.position.set(...lis.p);
    rim.target.position.set(look[0], look[1], look[2]);
    rim.target.updateMatrixWorld();
    rim.color.set(lis.c);
    rim.intensity = lis.i;
  });
  return (
    <>
      <AmbianceCine ciel={hemi.c} sol={hemi.s} i={hemi.i} />
      <EnvCine i={env} />
      <SoleilCine pos={pos} cible={foyer} couleur={coulS} i={iS} zone={26} portee={160} rayon={2.4} />
      <pointLight position={lan.p} color={lan.c} intensity={lan.i} distance={lan.dd} decay={2} />
      <pointLight position={app.p} color={app.c} intensity={app.i} distance={app.dd} decay={2} />
      <primitive object={rim} />
      <primitive object={rim.target} />
      <pointLight position={acc.p} color={acc.c} intensity={acc.i} distance={acc.dd} decay={2} />
      <primitive object={spot} />
      <primitive object={spot.target} />
    </>
  );
};

// ================================================================== La mer (grille animée centrée sur le regard)
const N = 150;
const R = 1100;
const B = 0.075;
const off = (u: number) => R * u * (B + (1 - B) * u * u);
const MERS: Record<Lieu, [string, string]> = {
  quai: ["#0A1626", "#C8D6E6"],
  mer: ["#0A182C", "#D2E0F0"],
  veille: ["#0A182C", "#D2E0F0"],
  passe: ["#141C26", "#B8C4D0"],
  ile: ["#2A4054", "#E8EEF2"],
};
const TMP = new THREE.Color();
const ECUME = new THREE.Color();
function bruit(x: number, z: number): number {
  return 0.5 + 0.25 * Math.sin(0.9 * x + 1.7 * Math.sin(0.33 * z)) + 0.25 * Math.sin(1.3 * z + 1.1 * Math.sin(0.41 * x));
}
/** Distance horizontale d'un point à la coque (rectangle + proue effilée), 0 à l'intérieur. */
function distCoque(x: number, z: number): number {
  const ax = Math.abs(x);
  if (z >= COQUE.z0 && z <= COQUE.z1) return Math.max(0, ax - 11);
  if (z > COQUE.z1) {
    const k = Math.min(1, (z - COQUE.z1) / (COQUE.proue - COQUE.z1));
    const w = 11 * Math.pow(Math.max(0, 1 - k), 0.65);
    return z > COQUE.proue ? Math.hypot(ax, z - COQUE.proue) : Math.max(0, ax - w);
  }
  return Math.hypot(Math.max(0, ax - 11), COQUE.z0 - z);
}
const Mer: React.FC<{ d: DonneesF; T: number; cam: V3; look: V3; l: Lieu }> = ({ d, T, cam, look, l }) => {
  const geo = useMemo(() => {
    const s = parcours(d, T);
    const v = vitesse(d, T) / VITESSE;
    const A = 1.0 * houle(d, T);
    const vg = vague(d, T);
    const pl = l === "passe" ? plongeons(d) : [];
    const [cBase, cEcume] = MERS[l];
    const base = new THREE.Color(cBase);
    ECUME.set(cEcume);
    // centre : entre la caméra et ce qu'elle regarde (borné), calé sur un pas de 2
    const fw = [look[0] - cam[0], look[2] - cam[2]];
    const dl = Math.hypot(fw[0], fw[1]) || 1;
    const k = Math.min(dl, 60) / dl / 2;
    const cx = Math.round((cam[0] + fw[0] * k) / 2) * 2;
    const cz = Math.round((cam[2] + fw[1] * k) / 2) * 2;
    const pos = new Float32Array((N + 1) * (N + 1) * 3);
    const col = new Float32Array((N + 1) * (N + 1) * 3);
    const quai = l === "quai";
    const ile = l === "ile";
    for (let j = 0; j <= N; j++) {
      const z = cz + off((2 * j) / N - 1);
      for (let i = 0; i <= N; i++) {
        const x = cx + off((2 * i) / N - 1);
        const zp = z + s;
        let h =
          A *
          (0.42 * Math.sin(0.1 * x + 0.07 * zp + 0.85 * T) +
            0.3 * Math.sin(0.21 * zp - 0.12 * x + 1.25 * T) +
            0.14 * Math.sin(0.47 * x + 0.39 * zp + 2.0 * T) +
            0.07 * Math.sin(1.05 * x - 0.86 * zp + 2.9 * T));
        let ec = 0;
        // la grande vague (S6) : un front qui arrive de bâbord et se brise contre la coque
        if (vg !== null) {
          const xf = -11.8 - 15 * (vg - T);
          const g = Math.exp(-(((x - xf) / 3.2) ** 2)) * (Math.abs(z + 36) < 40 ? 1 : Math.exp(-(((Math.abs(z + 36) - 40) / 12) ** 2)));
          const amp = T < vg ? 3.4 * Math.min(1, (T - vg + 2.5) / 1.2) : 3.4 * Math.exp(-(T - vg) / 0.5);
          h += amp * g;
          ec += g * (T < vg ? 0.6 : 1) * Math.min(1, amp);
        }
        // anneaux du flash-back
        for (const [px, pz, t0, f] of pl) {
          const u = T - t0;
          if (u < 0 || u > 4) continue;
          const r = Math.hypot(x - px, z - pz);
          const dr = r - 2.2 * u;
          const a = 0.35 * f * Math.exp(-u * 0.8) * Math.exp(-(dr * dr) / 1.2);
          h += a * Math.sin(4 * dr);
          ec += 1.6 * a;
        }
        // écume : le long de la coque, le sillage qui défile, les crêtes
        if (!ile) {
          const dc = distCoque(x, z);
          if (dc < 2.4) ec += (1 - dc / 2.4) * (0.25 + 0.75 * v) * (0.4 + 0.6 * bruit(x * 1.3, zp * 0.8)) * (quai ? 0.4 : 1);
          if (z < COQUE.z0 && v > 0.02) {
            const dz = COQUE.z0 - z;
            const w = 5 + 0.16 * dz;
            const ax = Math.abs(x);
            if (ax < w) {
              const cote = Math.max(0, 1 - Math.abs(ax - w * 0.8) / (w * 0.3));
              ec += v * Math.exp(-dz / 110) * (0.55 * (1 - ax / w) + 0.6 * cote) * bruit(x * 0.9, zp * 0.6) * 1.5;
            }
          }
        } else {
          // le rivage : une ligne d'écume au pied de la plage
          const dz = z - (PLAGE[2] - 9.5);
          if (Math.abs(x - PLAGE[0]) < 26 && Math.abs(dz) < 3) ec += (1 - Math.abs(dz) / 3) * (0.5 + 0.5 * Math.sin(T * 1.3 + x * 0.3));
        }
        ec += Math.max(0, (h / Math.max(0.3, A) - 0.62) * 1.6) * 0.5;
        ec = Math.max(0, Math.min(1, ec));
        const n = j * (N + 1) + i;
        pos[n * 3] = x;
        pos[n * 3 + 1] = EAU + h;
        pos[n * 3 + 2] = z;
        TMP.copy(base).lerp(ECUME, ec * 0.85);
        col[n * 3] = TMP.r;
        col[n * 3 + 1] = TMP.g;
        col[n * 3 + 2] = TMP.b;
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i;
        idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [d, T, cam, look, l]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.05, envMapIntensity: 0.4 }), []);
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} material={mat} receiveShadow frustumCulled={false} />;
};

// ================================================================== Ciel (dôme qui suit la caméra) et lune
const Dome: React.FC<{ q: Ciel; cam: V3 }> = ({ q, cam }) => (
  <group position={cam}>
    <mesh renderOrder={-10}>
      <sphereGeometry args={[900, 48, 24]} />
      <meshBasicMaterial map={texCiel(q)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);
const Lune: React.FC<{ cam: V3 }> = ({ cam }) => {
  const u = nrm(LUNE_DIR);
  const p: V3 = [cam[0] + u[0] * LUNE_DIST, cam[1] + u[1] * LUNE_DIST, cam[2] + u[2] * LUNE_DIST];
  const q = useMemo(() => new THREE.Quaternion(), []);
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...p), new THREE.Vector3(...cam), new THREE.Vector3(0, 1, 0));
  q.setFromRotationMatrix(m);
  return (
    <mesh position={p} quaternion={q} renderOrder={-9}>
      <planeGeometry args={[70, 70]} />
      <meshBasicMaterial map={texLune()} transparent fog={false} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
  );
};

// ================================================================== Le monde
export const MondeFerry: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = C_({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const l = lieu(d, T);
  const r = roulis(d, T);
  const M = useMemo(() => matBateau(d, T), [d, T]);
  const Minv = useMemo(() => M.clone().invert(), [M]);
  const camB = appl(Minv, cam);
  const fixe = useMemo(() => ferryFixe(), []);
  const quai = useMemo(() => quaiFixe(), []);
  const loin = useMemo(() => loinFixe(), []);
  const vivB = useMemo(() => ferryVivant(d, T, camB), [d, T, camB[0], camB[1], camB[2]]);
  const vivM = useMemo(() => mondeVivant(d, T, cam, (v) => appl(M, v)), [d, T, cam, M]);
  const [bord, monde] = useMemo(() => {
    const A: Liste = liste();
    const W: Liste = liste();
    const lis = medailleLisible(d, T);
    for (const a of acteurs(d, T)) figure(a.monde ? W : A, a);
    for (const c of chiens(d, T)) chien(c.monde ? W : A, c, lis);
    return [A, W];
  }, [d, T]);
  return (
    <>
      <Dome q={cielDe(l)} cam={cam} />
      {(l === "mer" || l === "veille" || l === "quai") && <Lune cam={cam} />}
      <Lumieres d={d} T={T} cam={cam} look={look} M={M} />
      <group position={[0, PIV + r.dy, 0]} rotation={[r.p, 0, r.r]}>
        <group position={[0, -PIV, 0]}>
          <Dessin l={fixe} />
          <Dessin l={vivB} />
          <Dessin l={bord} />
        </group>
      </group>
      {l === "quai" && <Dessin l={quai} />}
      <Dessin l={loin} />
      <Dessin l={vivM} />
      <Dessin l={monde} />
      <Mer d={d} T={T} cam={cam} look={look} l={l} />
    </>
  );
};

export const cielFerry = (e?: EtatConte) => e?.ciel ?? "#081226";
