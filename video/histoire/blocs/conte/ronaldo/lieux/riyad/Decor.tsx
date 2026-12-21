/**
 * Lieu « riyad » (vidéo Ronaldo, agent D ; scène 5 mots 154 → 206, scène 6 mots 91 → 150) — décor dynamique, palette SABLE + OR + BLEU NUIT :
 * le désert (dunes), une ville moderne de tours en blocs (fenêtres dorées), un stade GÉNÉRIQUE à façade dorée ajourée (tribunes sable et bleu nuit,
 * foule jaune et bleue, deux écrans géants dont le score n'apparaît qu'à « 4 – 2 »), un avion de ligne générique (dérive sable unie), ballons lumineux
 * symboliques (900 buts), confettis or et bleus, feux d'artifice, incrustations. Ambiances : couchant (R01), heure bleue (R02), nuit, nuit symbolique.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Ballon } from "../../commun/ballon";
import { ECRAN, ECRAN_H, ECRAN_L, H_TOIT, LX, NR, bord, construireDesert, construireFoule, construireStade, construireVille, type EtatFoule, type Palette, type ZonesStade } from "./stade";
import { EH, EW, NH, NW, dessinerEcran, dessinerNombre, rapportLegende, texDynamique, texLegende } from "./toile";
import { Figures, Incrust, PI, PointsFn, alea, texture, type Fig } from "./outils";
import { construireAvion } from "./avion";
import { etatJeu, type EtatJeu, type Mode } from "./jeu";
import { type Ev } from "./pos";

export const PAL_SA: Palette = {
  herbeA: "#2E7034",
  herbeB: "#377E3C",
  bord: "#3A4A2E",
  ligne: "#F6F2E4",
  siegesA: "#1B2A55",
  siegesB: "#C9A25A",
  beton: "#8A7A62",
  toit: "#D8CCB2",
  dessousToit: "#2A2A36",
  structure: "#3A342C",
  led: ["#F2C230", "#1E3D8F", "#E8B83A", "#FFFFFF"],
  lumiere: "#FFE6B0",
  foule: ["#F2C230", "#E8B020", "#1E3D8F", "#F2C230", "#F4F4F4", "#2A4AA8", "#F2C230", "#1E3D8F", "#D8D2C4", "#F7D24A"],
  peaux: ["#8A5A3C", "#C9966C", "#A8714A", "#6B4630", "#E3B38C", "#B07A52"],
};

let cStade: ZonesStade | null = null;
const stade = () => (cStade ??= construireStade(PAL_SA, true));
let cDesert: ReturnType<typeof construireDesert> | null = null;
const desert = () => (cDesert ??= construireDesert());
let cVille: ReturnType<typeof construireVille> | null = null;
const ville = () => (cVille ??= construireVille(7, "#2A3552", "#F2D08A"));
let cAvion: THREE.BufferGeometry | null = null;
const avionG = () => (cAvion ??= construireAvion());
const cFoule = new Map<EtatFoule, THREE.BufferGeometry[]>();
const foule = (e: EtatFoule) => {
  let g = cFoule.get(e);
  if (!g) {
    g = construireFoule(PAL_SA, e);
    cFoule.set(e, g);
  }
  return g;
};
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];

/** Teinte des zones selon l'ambiance */
const TEINTE: Record<Mode, Teinte> = {
  couchant: [1.25, 0.95, 0.75],
  bleue: [0.78, 0.84, 1.08],
  nuit: [1.0, 0.97, 0.92],
  symbole: [0.5, 0.52, 0.66],
};
const DUNES: Record<Mode, Teinte> = {
  couchant: [1.45, 1.05, 0.78],
  bleue: [0.62, 0.62, 0.82],
  nuit: [0.5, 0.44, 0.42],
  symbole: [0.3, 0.3, 0.38],
};
const CIELS: Record<"couchant" | "bleue", [string, string, string, string]> = {
  couchant: ["#2A2E5E", "#8A5A7A", "#F08A4A", "#FFD08A"],
  bleue: ["#0C1640", "#233A78", "#5A6AA8", "#E8A070"],
};

/** Dégradé vertical de ciel (zénith → horizon) et cylindre de ciel centré sur la caméra. */
const texCiel = (cle: string, cols: [string, string, string, string]) =>
  texture(`cr-riyad-ciel-${cle}`, 8, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, cols[0]);
    g.addColorStop(0.5, cols[1]);
    g.addColorStop(0.86, cols[2]);
    g.addColorStop(1, cols[3]);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
const Ciel: React.FC<{ cam: V3; tex: THREE.Texture }> = ({ cam, tex }) => (
  <group position={cam}>
    <mesh position={[0, 120, 0]} renderOrder={-30}>
      <cylinderGeometry args={[420, 420, 520, 24, 1, true]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);
/** Zone insensible au brouillard (fenêtres et lumières lointaines). */
const ZoneNette: React.FC<{ g: THREE.BufferGeometry; t: Teinte }> = ({ g, t }) => (
  <mesh geometry={g}>
    <meshBasicMaterial vertexColors color={new THREE.Color(t[0], t[1], t[2])} fog={false} />
  </mesh>
);

// ------------------------------------------------------------------ écrans géants (aucun texte coupé : veille si l'écran sort du cadre)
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
  const plein = texDynamique("cr-riyad-ecran", EW, EH, e.ecran, dessinerEcran);
  const veille = texDynamique("cr-riyad-ecran-veille", EW, EH, { ca: e.ecran.ca, cb: e.ecran.cb }, dessinerEcran);
  const lum = e.mode === "symbole" ? 0.35 : 1;
  return (
    <>
      <mesh position={[ECRAN[0] - 0.5, ECRAN[1], ECRAN[2]]} rotation={[0, -PI / 2, 0]}>
        <planeGeometry args={[ECRAN_L, ECRAN_H]} />
        <meshBasicMaterial map={ecranEntier(c, 1) ? plein : veille} color={new THREE.Color(lum, lum, lum)} toneMapped={false} fog={false} />
      </mesh>
      <mesh position={[-ECRAN[0] + 0.5, ECRAN[1], ECRAN[2]]} rotation={[0, PI / 2, 0]}>
        <planeGeometry args={[ECRAN_L, ECRAN_H]} />
        <meshBasicMaterial map={ecranEntier(c, -1) ? plein : veille} color={new THREE.Color(lum, lum, lum)} toneMapped={false} fog={false} />
      </mesh>
    </>
  );
};
const Filet: React.FC<{ g: THREE.BufferGeometry; sg: number; b: number; t: Teinte }> = ({ g, sg, b, t }) => (
  <group position={[sg * LX, 0, 0]} scale={[1 + b, 1 + b * 0.15, 1 + b * 0.08]}>
    <group position={[-sg * LX, 0, 0]}>
      <Zone g={g} t={t} />
    </group>
  </group>
);

// ------------------------------------------------------------------ confettis or / bleu / blanc
const Confettis: React.FC<{ T: number; t0: number; k: number; cam: V3; couleurs: string[] }> = ({ T, t0, k, cam, couleurs }) => {
  if (k < 0.01) return null;
  const couche = (couleur: string, graine: number, n: number) => (
    <PointsFn key={couleur + graine} n={n} T={T} taille={0.42} couleur={couleur} opacite={0.95} additif={false} carre fn={(i, t, o) => {
      if (i > n * k) return false;
      const ta = t - t0 + alea(i * 1.9 + graine) * 9;
      const cyc = Math.floor(ta / 6);
      const ph = (ta / 6) % 1;
      o[0] = (alea(i * 2.3 + graine + cyc * 0.7) - 0.5) * 70 + Math.sin(t * 1.7 + i) * 1.4;
      o[1] = 26 - ph * 27;
      o[2] = (alea(i * 3.7 + graine + cyc * 0.9) - 0.5) * 50 + Math.cos(t * 1.3 + i * 0.7) * 1.4;
      if (Math.hypot(o[0] - cam[0], o[1] - cam[1], o[2] - cam[2]) < 7) return false;
      return o[1] > 0.05;
    }} />
  );
  return <>{couleurs.map((c, i) => couche(c, 0.1 + i * 3.3, 700))}</>;
};

// ------------------------------------------------------------------ feux d'artifice au-dessus du toit
const Feux: React.FC<{ T: number; k: number; couleurs: string[] }> = ({ T, k, couleurs }) => {
  if (k < 0.01) return null;
  const NB = 7;
  const PAR = 90;
  const couche = (couleur: string, decal: number) => (
    <PointsFn key={couleur} n={NB * PAR} T={T} taille={2.6} couleur={couleur} opacite={0.9 * k} fn={(i, t, o) => {
      const b = Math.floor(i / PAR);
      if ((b + decal) % 3 !== 0 && decal !== 0) return false;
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
  return <>{couleurs.map((c, i) => couche(c, i))}</>;
};

// ------------------------------------------------------------------ objets tenus (bandeau blanc de capitaine, main droite)
const MAIN: Record<string, React.ReactNode> = {
  bandeauMain: (
    <mesh position={[0, -0.12, 0.05]}>
      <boxGeometry args={[0.12, 0.34, 0.5]} />
      <meshBasicMaterial color="#F4F4F4" />
    </mesh>
  ),
};
const versMain = (f: Fig): Fig => (f.objet && MAIN[f.objet] ? { ...f, objet: undefined, mainD: MAIN[f.objet] } : f);

// ------------------------------------------------------------------ l'avion de ligne (feux de navigation, traînées)
const Avion: React.FC<{ a: { p: V3; ry: number; rz: number }; T: number; t: Teinte }> = ({ a, T, t }) => {
  const cl = Math.sin(T * 9) > 0 ? 1 : 0;
  return (
    <group position={a.p} rotation={[0, a.ry, a.rz]}>
      <Zone g={avionG()} t={t} />
      <Lueur p={[-1.5, -0.6, 17]} s={3.4} c="#58FF8A" o={0.45 + 0.4 * cl} />
      <Lueur p={[-1.5, -0.6, -17]} s={3.4} c="#FF4A4A" o={0.45 + 0.4 * cl} />
      <Lueur p={[-17, 7, 0]} s={2.6} c="#FFFFFF" o={0.3 + 0.6 * (Math.sin(T * 6 + 1) > 0.6 ? 1 : 0)} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-26, -2.0, s * 6.5]} rotation={[0, 0, PI / 2]}>
          <cylinderGeometry args={[0.35, 0.9, 30, 6, 1, true]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.16} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ incrustations
const Titres: React.FC<{ e: EtatConte; j: EtatJeu }> = ({ e, j }) => (
  <>
    {j.titres.map((t, i) => {
      if (t.o < 0.01) return null;
      const w = t.w ?? 0.42;
      return <Incrust key={i} e={e} tex={texLegende(t.t, t.sous, "#FFD27A")} x={0} y={t.y ?? 0.3} w={w} h={(w * 16) / 9 / rapportLegende(!!t.sous)} o={t.o} />;
    })}
    {j.nombres.map((n) => {
      if (n.o < 0.01) return null;
      const tex = texDynamique(`cr-riyad-n-${n.id}`, NW, NH, n.e, dessinerNombre);
      return <Incrust key={n.id} e={e} tex={tex} x={n.x} y={n.y} w={n.w} h={(n.w * 16) / 9 / (NW / NH)} o={n.o} />;
    })}
  </>
);

// ------------------------------------------------------------------ le monde
export const MondeRiyad: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const j = etatJeu(T, ev);
  const z = stade();
  const d = desert();
  const v = ville();
  const tz = TEINTE[j.mode];
  const sym = j.mode === "symbole";
  const ciel = j.mode === "couchant" || j.mode === "bleue" ? j.mode : null;
  const cam = e.cam.pos as V3;
  const anneau = Array.from({ length: 32 }, (_, i) => {
    const p = bord(NR - 13, (i / 32) * 2 * PI, 0.3);
    return [p[0], H_TOIT - 2.3, p[2]] as V3;
  });
  const coins: V3[] = [[-88, H_TOIT, -62], [88, H_TOIT, -62], [-88, H_TOIT, 62], [88, H_TOIT, 62]];
  // soleil couchant : direction fixe (à l'infini), posé à 380 de la caméra
  const ds = [-0.5, 0.06, -0.86];
  const soleil: V3 = [cam[0] + ds[0] * 380, cam[1] + ds[1] * 380, cam[2] + ds[2] * 380];
  const lumStade = j.mode === "couchant" ? 0.45 : sym ? 0.35 : 1;
  const facade: Teinte = j.mode === "couchant" ? [1.2, 0.95, 0.75] : sym ? [0.5, 0.45, 0.4] : [1.15 + j.facade * 0.4, 1.05 + j.facade * 0.35, 0.85 + j.facade * 0.2];
  return (
    <>
      {ciel && <Ciel cam={cam} tex={texCiel(ciel, CIELS[ciel])} />}
      {j.mode === "couchant" && (
        <>
          <Lueur p={soleil} s={95} c="#FFB060" o={0.75} />
          <Lueur p={soleil} s={34} c="#FFF0C0" o={0.9} />
        </>
      )}
      {/* le désert, la ville moderne, la façade dorée */}
      <Zone g={d.dunes} t={DUNES[j.mode]} />
      <ZoneNette g={d.lointain} t={j.mode === "couchant" ? [0.5, 0.45, 0.4] : [1.1, 1.0, 0.85]} />
      <Zone g={v.tours} t={j.mode === "couchant" ? [1.6, 1.15, 0.95] : j.mode === "bleue" ? [1.0, 1.05, 1.3] : [0.8, 0.82, 0.95]} />
      <ZoneNette g={v.fenetres} t={j.mode === "couchant" ? [0.55, 0.45, 0.35] : [1.2, 1.1, 0.95]} />
      <Zone g={d.facade} t={facade} />
      {j.facade > 0.02 && <Lueur p={[0, H_TOIT + 6, 0]} s={260} c="#FFD27A" o={0.18 * j.facade} />}
      <Zone g={z.pelouse} t={mul(tz, 0.95)} />
      <Zone g={z.lignes} t={tz} />
      <Zone g={z.tribunes} t={mul(tz, 0.9)} />
      <Zone g={z.toit} t={mul(tz, 0.95)} />
      <Zone g={z.structure} t={tz} />
      <Zone g={z.lumineux} t={sym ? [0.45, 0.45, 0.55] : [1.05, 1.0, 0.92]} />
      <Filet g={z.filetM} sg={-1} b={j.filet[0]} t={mul(tz, 1.05)} />
      <Filet g={z.filetP} sg={1} b={j.filet[1]} t={mul(tz, 1.05)} />
      {foule(j.foule).map((g, i) => {
        const y = j.foule === "bras" ? 0.3 * Math.abs(Math.sin(T * (3 + 0.5 * i) + i * 1.7)) : j.foule === "debout" ? 0.05 * Math.sin(T * 2.2 + i * 1.7) : 0.015 * Math.sin(T * 1.2 + i);
        return (
          <group key={i} position={[0, y, 0]}>
            <Zone g={g} t={mul(tz, 0.85)} />
          </group>
        );
      })}
      <Ecrans e={j} c={e} />
      {anneau.map((p, i) => (
        <Lueur key={i} p={p} s={7} c="#FFE2A0" o={0.55 * lumStade} />
      ))}
      {!sym && coins.map((p, i) => <Faisceau key={i} p={p} dir={[-p[0] * 0.8, -p[1], -p[2] * 0.8]} long={95} rayon={24} c="#FFD9A0" o={0.035 * lumStade} />)}
      {!sym && [[-40, -18], [-10, 14], [22, -6], [48, 16], [-55, 20], [8, -28], [55, -22]].map(([x, zz], i) => <Tache key={i} p={[x, 0.05, zz]} s={[34, 22]} c="#FFE2A8" o={0.05 * lumStade} />)}
      {sym && (
        <>
          <Faisceau p={[66, 40, 0]} dir={[0.1, -1, 0]} long={40} rayon={10} c="#FFE6B0" o={0.12} />
          <Tache p={[64, 0.06, 0]} s={[22, 18]} c="#FFE2A8" o={0.2} />
          <Lueur p={[71, 3, 0]} s={14} c="#FFD27A" o={0.3} />
        </>
      )}
      {j.avion && <Avion a={j.avion} T={T} t={j.mode === "couchant" ? [1.2, 0.9, 0.8] : [0.9, 0.95, 1.1]} />}
      {j.balles.map((b, i) => (
        <React.Fragment key={i}>
          <Ballon p={b.p} T={b.T} roule={b.roule} lueur={b.lueur ?? 0} />
          {b.p[1] < 6 && <Ombre x={b.p[0]} z={b.p[2]} r={0.42} o={0.4} y={0.07} />}
        </React.Fragment>
      ))}
      {j.trainee?.map((p, i) => <Ballon key={`t${i}`} p={p} T={T} roule={2} opacite={0.32 - i * 0.07} />)}
      <Figures figs={j.figs.map(versMain)} frame={frame} teinte={[1.02, 0.99, 0.94]} ombre={0.36} />
      <Feux T={T} k={j.feux ? 1 : 0} couleurs={["#F2C14A", "#3A6AE8", "#FFFFFF"]} />
      <Confettis T={T} t0={j.t0Fete} k={j.fete} cam={cam} couleurs={["#F2C230", "#2A4AA8", "#F4F4F4"]} />
      <Titres e={e} j={j} />
    </>
  );
};

export const cielRiyad = (e?: EtatConte) => e?.ciel ?? "#0A1230";
