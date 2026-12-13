/**
 * Lieu « qatar » (vidéo Messi, scène 5 mots 108 → 265) — décor dynamique : stade moderne GÉNÉRIQUE dans le désert, la nuit, palette OR
 * (façade ajourée dorée, rampe de projecteurs chauds), deux écrans géants (un au-dessus de chaque but : le score suit la narration au mot près),
 * ballon partagé (commun/ballon.tsx), filets qui gonflent, escalier doré symbolique des victoires, confettis ciel/blanc/or, feux d'artifice,
 * coupe dorée GÉNÉRIQUE soulevée (jamais la vraie), deux sphères dorées génériques de meilleur joueur, incrustations de la régie.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Ballon } from "../../commun/ballon";
import {
  ECRAN, ECRAN_H, ECRAN_L, H_TOIT, LX, NR, bord, construireCoupe, construireDesert, construireFoule, construireSphere, construireStade,
  type EtatFoule, type Palette, type ZonesStade,
} from "./stade";
import { BH, BW, EH, EW, dessinerBandeau, dessinerEcran, rapportLegende, texDynamique, texLegende, type EtatEcran } from "./toile";
import { Figures, Incrust, PI, PointsFn, alea } from "./outils";
import { etatJeu, type EtatJeu } from "./jeu";
import { ESC_X0, MARCHES, MARCHE_H, MARCHE_L, SOCLE_A, SOCLE_B, type Ev } from "./pos";

export const PAL_OR: Palette = {
  herbeA: "#2F7A3C",
  herbeB: "#378A45",
  bord: "#2A4A2C",
  ligne: "#F4F1E6",
  siegesA: "#4A3A26",
  siegesB: "#56432A",
  beton: "#6B5A44",
  toit: "#2A2018",
  dessousToit: "#3A2C1E",
  structure: "#2E241A",
  led: ["#F2C14A", "#FFE6A8", "#86C3EC", "#FFFFFF"],
  lumiere: "#FFE6B0",
  foule: ["#86C3EC", "#F4F4F4", "#86C3EC", "#E8D9B8", "#86C3EC", "#F4F4F4", "#7A6A58", "#1D2C5A", "#86C3EC", "#C9A86A"],
  peaux: ["#8A5A3C", "#C9966C", "#EDBE98", "#6B4630", "#F0C4A0", "#A8714A"],
};

let cStade: ZonesStade | null = null;
const stade = () => (cStade ??= construireStade(PAL_OR, true));
let cDesert: ReturnType<typeof construireDesert> | null = null;
const desert = () => (cDesert ??= construireDesert());
const cFoule = new Map<EtatFoule, THREE.BufferGeometry[]>();
const foule = (e: EtatFoule) => {
  let g = cFoule.get(e);
  if (!g) {
    g = construireFoule(PAL_OR, e);
    cFoule.set(e, g);
  }
  return g;
};
let cCoupe: THREE.BufferGeometry | null = null;
const coupe = () => (cCoupe ??= construireCoupe());
let cSphere: THREE.BufferGeometry | null = null;
const sphere = () => (cSphere ??= construireSphere());
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];

/** Zone insensible au brouillard (lumières lointaines). */
const ZoneNette: React.FC<{ g: THREE.BufferGeometry; t: Teinte }> = ({ g, t }) => (
  <mesh geometry={g}>
    <meshBasicMaterial vertexColors color={new THREE.Color(t[0], t[1], t[2])} fog={false} />
  </mesh>
);

// ------------------------------------------------------------------ écrans géants (même état sur les deux)
/** L'écran (centre en x = sx · (ECRAN − 0,5)) est-il ENTIÈREMENT dans l'image 16:9 ? Sinon il passe en veille (aucun texte coupé au bord du cadre). */
function ecranEntier(c: EtatConte, sx: number): boolean {
  const cam = new THREE.PerspectiveCamera(c.cam.fov, 16 / 9, 0.1, 3000);
  cam.position.set(...c.cam.pos);
  cam.lookAt(...c.cam.look);
  cam.updateMatrixWorld();
  const x = sx * (ECRAN[0] - 0.5);
  for (const [dy, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const v = new THREE.Vector3(x, ECRAN[1] + (dy * ECRAN_H) / 2, ECRAN[2] + (dz * ECRAN_L) / 2).project(cam);
    if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 0.985 || Math.abs(v.y) > 0.985) return false;
  }
  return true;
}
const Ecrans: React.FC<{ e: EtatJeu; c: EtatConte }> = ({ e, c }) => {
  const plein = texDynamique("messi-dq-ecran", EW, EH, e.ecran, dessinerEcran);
  const veille = texDynamique("messi-dq-ecran-veille", EW, EH, { ca: e.ecran.ca, cb: e.ecran.cb }, dessinerEcran);
  return (
    <>
      <mesh position={[ECRAN[0] - 0.5, ECRAN[1], ECRAN[2]]} rotation={[0, -PI / 2, 0]}>
        <planeGeometry args={[ECRAN_L, ECRAN_H]} />
        <meshBasicMaterial map={ecranEntier(c, 1) ? plein : veille} toneMapped={false} fog={false} />
      </mesh>
      <mesh position={[-ECRAN[0] + 0.5, ECRAN[1], ECRAN[2]]} rotation={[0, PI / 2, 0]}>
        <planeGeometry args={[ECRAN_L, ECRAN_H]} />
        <meshBasicMaterial map={ecranEntier(c, -1) ? plein : veille} toneMapped={false} fog={false} />
      </mesh>
    </>
  );
};
/** Bandeau de score fixé à la caméra, coin supérieur gauche (au-dessus des sous-titres, loin des légendes centrées). */
const Bandeau: React.FC<{ c: EtatConte; b: EtatEcran }> = ({ c, b }) => {
  const tex = texDynamique("messi-dq-bandeau", BW, BH, b, dessinerBandeau);
  const w = 0.24;
  const h = (w * 16) / 9 / (BW / BH);
  return <Incrust e={c} tex={tex} x={-0.5 + 0.035 + w / 2} y={0.5 - 0.05 - h / 2} w={w} h={h} o={1} />;
};

// ------------------------------------------------------------------ filets (gonflement vers l'extérieur)
const Filet: React.FC<{ g: THREE.BufferGeometry; sg: number; b: number; t: Teinte }> = ({ g, sg, b, t }) => (
  <group position={[sg * LX, 0, 0]} scale={[1 + b, 1 + b * 0.15, 1 + b * 0.08]}>
    <group position={[-sg * LX, 0, 0]}>
      <Zone g={g} t={t} />
    </group>
  </group>
);

// ------------------------------------------------------------------ Q04 : escalier doré symbolique des victoires
const Escalier: React.FC<{ n: number; T: number }> = ({ n, T }) => (
  <>
    {Array.from({ length: MARCHES }, (_, i) => {
      const h = (i + 1) * MARCHE_H;
      const on = Math.max(0, Math.min(1, n - i));
      const c = new THREE.Color("#5A4426").lerp(new THREE.Color("#FFD27A"), on);
      return (
        <group key={i}>
          <mesh position={[ESC_X0 + (i + 0.5) * MARCHE_L, h / 2, 0]}>
            <boxGeometry args={[MARCHE_L, h, 9]} />
            <meshBasicMaterial color={c.clone().multiplyScalar(0.62)} />
          </mesh>
          {/* dessus clair, contremarche moyenne : lecture du volume */}
          <mesh position={[ESC_X0 + (i + 0.5) * MARCHE_L, h + 0.02, 0]} rotation={[-PI / 2, 0, 0]}>
            <planeGeometry args={[MARCHE_L, 9]} />
            <meshBasicMaterial color={c.clone().multiplyScalar(1.08)} toneMapped={false} />
          </mesh>
          <mesh position={[ESC_X0 + i * MARCHE_L - 0.01, h / 2, 0]} rotation={[0, -PI / 2, 0]}>
            <planeGeometry args={[9, h]} />
            <meshBasicMaterial color={c.clone().multiplyScalar(0.85)} />
          </mesh>
          {/* nez de marche lumineux */}
          <mesh position={[ESC_X0 + i * MARCHE_L + 0.08, h - 0.08, 0]}>
            <boxGeometry args={[0.18, 0.18, 9.05]} />
            <meshBasicMaterial color={on > 0.5 ? "#FFF4CC" : "#8A6A3A"} toneMapped={false} />
          </mesh>
          {on > 0.05 && <Lueur p={[ESC_X0 + (i + 0.5) * MARCHE_L, h + 0.3, 0]} s={6 + 1.5 * Math.sin(T * 3 + i)} c="#FFD27A" o={0.35 * on} />}
        </group>
      );
    })}
  </>
);

// ------------------------------------------------------------------ confettis ciel / blanc / or (tombent sur la pelouse)
const Confettis: React.FC<{ T: number; t0: number; k: number; cam: V3 }> = ({ T, t0, k, cam }) => {
  if (k < 0.01) return null;
  const couche = (couleur: string, graine: number, n: number) => (
    <PointsFn key={couleur} n={n} T={T} taille={0.42} couleur={couleur} opacite={0.95} additif={false} carre fn={(i, t, o) => {
      if (i > n * k) return false;
      const ta = t - t0 + alea(i * 1.9 + graine) * 9; // chaque confetti a sa propre « naissance »
      const cyc = Math.floor(ta / 6);
      const ph = (ta / 6) % 1;
      const x0 = (alea(i * 2.3 + graine + cyc * 0.7) - 0.5) * 70;
      const z0 = (alea(i * 3.7 + graine + cyc * 0.9) - 0.5) * 50;
      o[0] = x0 + Math.sin(t * 1.7 + i) * 1.4;
      o[1] = 26 - ph * 27;
      o[2] = z0 + Math.cos(t * 1.3 + i * 0.7) * 1.4;
      // pas de confetti géant collé à l'objectif
      if (Math.hypot(o[0] - cam[0], o[1] - cam[1], o[2] - cam[2]) < 7) return false;
      return o[1] > 0.05;
    }} />
  );
  return (
    <>
      {couche("#86C3EC", 0.1, 900)}
      {couche("#FFFFFF", 3.3, 700)}
      {couche("#F2C14A", 7.1, 700)}
    </>
  );
};

// ------------------------------------------------------------------ feux d'artifice au-dessus du toit
const Feux: React.FC<{ T: number; k: number }> = ({ T, k }) => {
  if (k < 0.01) return null;
  const NB = 7;
  const PAR = 90;
  const couche = (couleur: string, decal: number) => (
    <PointsFn key={couleur} n={NB * PAR} T={T} taille={2.6} couleur={couleur} opacite={0.9 * k} fn={(i, t, o) => {
      const b = Math.floor(i / PAR);
      if ((b + decal) % 3 !== 0 && couleur !== "#FFD27A") return false;
      const per = 2.4 + alea(b * 3.1) * 1.4;
      const u = t / per + alea(b * 5.7 + decal);
      const cyc = Math.floor(u);
      const ph = u - cyc;
      if (ph > 0.75) return false;
      const a = alea(b * 7.3 + cyc * 1.7) * 2 * PI;
      const r0 = 110 + alea(b * 2.2 + cyc) * 70;
      const C: V3 = [Math.cos(a) * r0 * 1.15, 55 + alea(b * 4.4 + cyc * 3.1) * 40, Math.sin(a) * r0];
      const j = i % PAR;
      const th = alea(j * 1.31 + cyc) * 2 * PI;
      const ph2 = Math.acos(2 * alea(j * 2.77 + cyc + b) - 1);
      const R = 22 * (1 - (1 - ph / 0.75) ** 3);
      if (alea(j * 9.1 + cyc) > 1.15 - ph * 1.3) return false;
      o[0] = C[0] + Math.sin(ph2) * Math.cos(th) * R;
      o[1] = C[1] + Math.cos(ph2) * R - ph * ph * 14;
      o[2] = C[2] + Math.sin(ph2) * Math.sin(th) * R;
      return true;
    }} />
  );
  return (
    <>
      {couche("#FFD27A", 0)}
      {couche("#86C3EC", 1)}
      {couche("#FFFFFF", 2)}
    </>
  );
};

// ------------------------------------------------------------------ objets portés
const OBJETS = (): Record<string, React.ReactNode> => ({
  coupe: (
    <>
      <Zone g={coupe()} t={[1.3, 1.18, 0.92]} />
      <Lueur p={[0, 1.6, 0]} s={4.2} c="#FFD36A" o={0.45} />
    </>
  ),
});

// ------------------------------------------------------------------ Q13-Q14 : les deux sphères (2014 à gauche, 2022 qui apparaît à droite)
const Spheres: React.FC<{ k: number; T: number }> = ({ k, T }) => (
  <>
    {[SOCLE_A, SOCLE_B].map((p, i) => {
      const s = i === 0 ? 1 : 0.2 + 0.8 * k;
      const op = i === 0 ? 1 : k;
      if (op < 0.02) return null;
      return (
        <group key={i} position={p}>
          <mesh position={[0, 0.7, 0]}>
            <boxGeometry args={[1.8, 1.4, 1.8]} />
            <meshBasicMaterial color="#2A2016" />
          </mesh>
          <mesh position={[0, 1.42, 0]}>
            <boxGeometry args={[1.9, 0.08, 1.9]} />
            <meshBasicMaterial color="#F2C14A" toneMapped={false} />
          </mesh>
          <group position={[0, 1.4 + (i === 1 ? (1 - k) * 1.5 : 0), 0]} scale={1.45 * s} rotation={[0, T * 0.4, 0]}>
            <Zone g={sphere()} t={[1.3, 1.18, 0.92]} />
          </group>
          <Lueur p={[0, 3.3, 0]} s={5.5} c="#FFD36A" o={0.45 * op} />
        </group>
      );
    })}
  </>
);

// ------------------------------------------------------------------ incrustations
const Titres: React.FC<{ e: EtatConte; j: EtatJeu }> = ({ e, j }) => (
  <>
    {j.titres.map((t, i) => {
      if (t.o < 0.01) return null;
      const w = t.w ?? 0.42;
      return <Incrust key={i} e={e} tex={texLegende(t.t, t.sous, "#FFD27A")} x={0} y={t.y ?? 0.3} w={w} h={(w * 16) / 9 / rapportLegende(!!t.sous)} o={t.o} />;
    })}
  </>
);

// ------------------------------------------------------------------ le monde
export const MondeQatar: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const j = etatJeu(T, ev);
  const z = stade();
  const d = desert();
  const chaud: Teinte = [1.04, 0.96, 0.82];
  const tz = chaud;
  const ralenti = !!j.ralenti;
  const lum = ralenti ? 0.8 : 1;
  const anneau = Array.from({ length: 32 }, (_, i) => {
    const p = bord(NR - 13, (i / 32) * 2 * PI, 0.3);
    return [p[0], H_TOIT - 2.3, p[2]] as V3;
  });
  const coins: V3[] = [[-88, H_TOIT, -62], [88, H_TOIT, -62], [-88, H_TOIT, 62], [88, H_TOIT, 62]];
  return (
    <>
      {/* le désert, la façade dorée, la ville basse au loin */}
      <Zone g={d.dunes} t={[0.55, 0.45, 0.36]} />
      <Zone g={d.facade} t={[1.1, 1.0, 0.85]} />
      <ZoneNette g={d.lointain} t={[1.1, 1.0, 0.85]} />
      <Zone g={z.pelouse} t={mul(tz, 0.95 * lum)} />
      <Zone g={z.lignes} t={mul(tz, lum)} />
      <Zone g={z.tribunes} t={mul(tz, 0.9 * lum)} />
      <Zone g={z.toit} t={mul(tz, 0.95)} />
      <Zone g={z.structure} t={mul(tz, lum)} />
      <Zone g={z.lumineux} t={[1.05, 1.0, 0.92]} />
      <Filet g={z.filetM} sg={-1} b={j.filet[0]} t={mul(tz, 1.05)} />
      <Filet g={z.filetP} sg={1} b={j.filet[1]} t={mul(tz, 1.05)} />
      {foule(j.foule).map((g, i) => {
        const y = j.foule === "bras" ? 0.3 * Math.abs(Math.sin(T * (3 + 0.5 * i) + i * 1.7)) : j.foule === "debout" ? 0.05 * Math.sin(T * 2.2 + i * 1.7) : 0.015 * Math.sin(T * 1.2 + i);
        return (
          <group key={i} position={[0, y, 0]}>
            <Zone g={g} t={mul(tz, 0.85 * lum)} />
          </group>
        );
      })}
      <Ecrans e={j} c={e} />
      {/* lumière dorée : rampe du toit, faisceaux des coins, reflets sur la pelouse */}
      {anneau.map((p, i) => (
        <Lueur key={i} p={p} s={7} c="#FFE2A0" o={0.55 * lum} />
      ))}
      {coins.map((p, i) => (
        <Faisceau key={i} p={p} dir={[-p[0] * 0.8, -p[1], -p[2] * 0.8]} long={95} rayon={24} c="#FFD9A0" o={0.035 * lum} />
      ))}
      {[[-40, -18], [-10, 14], [22, -6], [48, 16], [-55, 20], [8, -28], [55, -22]].map(([x, zz], i) => (
        <Tache key={i} p={[x, 0.05, zz]} s={[34, 22]} c="#FFE2A8" o={0.05} />
      ))}
      {j.marches !== undefined && <Escalier n={j.marches} T={T} />}
      {/* ballons */}
      {j.balles.map((b, i) => (
        <React.Fragment key={i}>
          <Ballon p={b.p} T={b.T} roule={b.roule} lueur={b.lueur ?? 0} />
          {b.p[1] < 6 && <Ombre x={b.p[0]} z={b.p[2]} r={0.42} o={0.4} y={0.07} />}
        </React.Fragment>
      ))}
      {j.trainee?.map((p, i) => <Ballon key={`t${i}`} p={p} T={T} roule={2} opacite={0.32 - i * 0.07} />)}
      {j.spheres !== undefined && <Spheres k={j.spheres} T={T} />}
      <Figures figs={j.figs} frame={frame} teinte={[1.02, 0.98, 0.92]} ombre={0.36} objets={OBJETS()} />
      {ralenti && <Faisceau p={[52, 34, -2]} dir={[0.1, -1, 0.02]} long={34} rayon={6} c="#FFF2D0" o={0.06} />}
      {j.tab === 12 && <Faisceau p={[0, 40, 4]} dir={[0, -1, -0.1]} long={42} rayon={8} c="#FFE6B0" o={0.08} />}
      <Feux T={T} k={j.feux ? 1 : 0} />
      <Confettis T={T} t0={j.t0Fete} k={j.fete} cam={e.cam.pos as V3} />
      <Titres e={e} j={j} />
      {j.bandeau && <Bandeau c={e} b={j.bandeau} />}
    </>
  );
};

export const cielQatar = (e?: EtatConte) => e?.ciel ?? "#120C14";
