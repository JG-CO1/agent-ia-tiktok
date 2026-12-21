/**
 * Lieu « portugal » (vidéo Ronaldo, agent D ; scène 4 mots 166 → 275, scène 6 mots 0 → 90) — décor dynamique, palette ROUGE SOMBRE + VERT SOMBRE + OR :
 * stade GÉNÉRIQUE (tribunes rouge sombre / vert sombre, rampe de projecteurs dorée, deux écrans géants dont le score suit la narration), vestiaire
 * de 2014 (glace au genou gauche, bandage à la cuisse gauche, kiné-silhouette), brancard générique, confettis rouge/vert/or, feux d'artifice,
 * coupes dorées GÉNÉRIQUES (jamais un vrai trophée), six globes de lumière, bandeau posé sur un socle, deux trophées « RECORD », incrustations.
 * Ambiances : nuit (finale 2016), couchant (2019), été (2026), crépuscule (six globes), nuit vide (adieux), nuit pleine (ovation).
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Ballon } from "../../commun/ballon";
import { ECRAN, ECRAN_H, ECRAN_L, H_TOIT, LX, NR, bord, construireCoupe, construireFoule, construireSphere, construireStade, type EtatFoule, type Palette, type ZonesStade } from "./stade";
import { construireVestiaire, type ZonesVest } from "./vestiaire";
import { BH, BW, EH, EW, NH, NW, dessinerBandeau, dessinerEcran, dessinerNombre, rapportLegende, texDynamique, texLegende, type EtatEcran } from "./toile";
import { Figures, Incrust, PI, PointsFn, alea, type Fig } from "./outils";
import { etatJeu, type EtatJeu, type Mode } from "./jeu";
import { BANC_Y, SOCLE_A, SOCLE_B, SOCLE_BANDEAU, globe, type Ev } from "./pos";
import { E_CR } from "../../cast";

export const PAL_PT: Palette = {
  herbeA: "#2C6E36",
  herbeB: "#347C3E",
  bord: "#24402A",
  ligne: "#F4F1E6",
  siegesA: "#5A1620",
  siegesB: "#173A26",
  beton: "#5E5A54",
  toit: "#1E1A1C",
  dessousToit: "#2C2628",
  structure: "#241E20",
  led: ["#9E1B2B", "#1E5B3A", "#E8B83A", "#FFFFFF"],
  lumiere: "#FFE6B0",
  foule: ["#9E1B2B", "#7E1622", "#1E5B3A", "#9E1B2B", "#E8B83A", "#F4F4F4", "#9E1B2B", "#1E5B3A", "#2A2A30", "#C8202B"],
  peaux: ["#8A5A3C", "#C9966C", "#EDBE98", "#6B4630", "#F0C4A0", "#A8714A"],
};

let cStade: ZonesStade | null = null;
const stade = () => (cStade ??= construireStade(PAL_PT, true));
let cVest: ZonesVest | null = null;
const vest = () => (cVest ??= construireVestiaire());
const cFoule = new Map<EtatFoule, THREE.BufferGeometry[]>();
const foule = (e: EtatFoule) => {
  let g = cFoule.get(e);
  if (!g) {
    g = construireFoule(PAL_PT, e);
    cFoule.set(e, g);
  }
  return g;
};
let cCoupe: THREE.BufferGeometry | null = null;
const coupe = () => (cCoupe ??= construireCoupe());
let cCoupeL: THREE.BufferGeometry | null = null;
const coupeLdn = () => (cCoupeL ??= construireCoupe("#C9CDD4", "#F2E2A0"));
let cSphere: THREE.BufferGeometry | null = null;
const sphere = () => (cSphere ??= construireSphere());
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];

const TEINTE: Record<Mode, Teinte> = {
  nuit: [1.02, 0.96, 0.9],
  vest: [0.92, 0.96, 1.04],
  couchant: [1.12, 0.92, 0.8],
  ete: [1.14, 1.12, 1.08],
  crepuscule: [0.82, 0.8, 0.98],
  vide: [0.42, 0.42, 0.52],
};

// ------------------------------------------------------------------ écrans géants (même état sur les deux)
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
  const plein = texDynamique("cr-portugal-ecran", EW, EH, e.ecran, dessinerEcran);
  const veille = texDynamique("cr-portugal-ecran-veille", EW, EH, { ca: e.ecran.ca, cb: e.ecran.cb }, dessinerEcran);
  const lum = e.mode === "vide" ? 0.35 : 1;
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
const Bandeau: React.FC<{ c: EtatConte; b: EtatEcran }> = ({ c, b }) => {
  const tex = texDynamique("cr-portugal-bandeau", BW, BH, b, dessinerBandeau);
  const w = 0.24;
  const h = (w * 16) / 9 / (BW / BH);
  return <Incrust e={c} tex={tex} x={-0.5 + 0.035 + w / 2} y={0.5 - 0.05 - h / 2} w={w} h={h} o={1} />;
};
const Filet: React.FC<{ g: THREE.BufferGeometry; sg: number; b: number; t: Teinte }> = ({ g, sg, b, t }) => (
  <group position={[sg * LX, 0, 0]} scale={[1 + b, 1 + b * 0.15, 1 + b * 0.08]}>
    <group position={[-sg * LX, 0, 0]}>
      <Zone g={g} t={t} />
    </group>
  </group>
);

// ------------------------------------------------------------------ confettis rouge sombre / vert / or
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
  return <>{couleurs.map((c, i) => couche(c, 0.1 + i * 3.3, 750))}</>;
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

// ------------------------------------------------------------------ objets portés (repère de l'avatar : sol, +x = sa GAUCHE, +z devant)
const hB = BANC_Y / E_CR;
const Boite: React.FC<{ p: V3; s: V3; c: string }> = ({ p, s, c }) => (
  <mesh position={p}>
    <boxGeometry args={s} />
    <meshBasicMaterial color={c} />
  </mesh>
);
/** poche de glace sur le genou GAUCHE (assis) */
const Glace = () => (
  <>
    <Boite p={[0.25, hB + 0.31, 0.42]} s={[0.54, 0.15, 0.4]} c="#BFE6F4" />
    <Boite p={[0.25, hB + 0.08, 0.42]} s={[0.58, 0.5, 0.1]} c="#F4F4F2" />
  </>
);
/** bandage blanc autour de la cuisse GAUCHE (assis) */
const Bandage = () => (
  <>
    <Boite p={[0.25, hB - 0.03, 0.18]} s={[0.56, 0.56, 0.2]} c="#F4F4F2" />
    <Boite p={[0.25, hB - 0.03, 0.02]} s={[0.55, 0.55, 0.06]} c="#E4E4E0" />
  </>
);
const OBJETS = (): Record<string, React.ReactNode> => ({
  glace: <Glace />,
  glaceBandage: (
    <>
      <Glace />
      <Bandage />
    </>
  ),
  /** genouillère blanche (debout), genou GAUCHE */
  genouillere: <Boite p={[0.29, 0.47, 0.03]} s={[0.56, 0.24, 0.56]} c="#F4F4F2" />,
  coupeEuro: (
    <>
      <Zone g={coupe()} t={[1.3, 1.18, 0.92]} />
      <Lueur p={[0, 1.6, 0]} s={4.2} c="#FFD36A" o={0.45} />
    </>
  ),
  coupeLdn: (
    <>
      <Zone g={coupeLdn()} t={[1.25, 1.22, 1.15]} />
      <Lueur p={[0, 1.6, 0]} s={4.2} c="#FFF0C0" o={0.4} />
    </>
  ),
});
/** objets tenus dans la main droite (origine = bout de la main, y vers le bas) */
const MAIN: Record<string, React.ReactNode> = {
  bandeauMain: <Boite p={[0, -0.12, 0.05]} s={[0.12, 0.34, 0.5]} c="#F4F4F4" />,
  pochette: <Boite p={[0, -0.18, 0.05]} s={[0.36, 0.14, 0.3]} c="#BFE6F4" />,
};
const versMain = (f: Fig): Fig => (f.objet && MAIN[f.objet] ? { ...f, objet: undefined, mainD: MAIN[f.objet] } : f);

// ------------------------------------------------------------------ brancard générique
const Brancard: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Boite p={[0, 1.3, 0]} s={[1.25, 0.1, 3.8]} c="#E8E8E2" />
    {[-0.7, 0.7].map((x) => (
      <Boite key={x} p={[x, 1.3, 0]} s={[0.12, 0.12, 4.6]} c="#2A2E36" />
    ))}
    <Ombre x={0} z={0} r={1.6} o={0.3} y={0.06} etire={2.4} />
  </group>
);

// ------------------------------------------------------------------ six globes (2006 → 2026)
const Globes: React.FC<{ k: number[]; T: number }> = ({ k, T }) => (
  <>
    {k.map((on, i) => {
      const p = globe(i);
      const c = new THREE.Color("#4A3A24").lerp(new THREE.Color("#FFE08A"), on);
      return (
        <group key={i} position={p}>
          <mesh position={[0, 0.7, 0]}>
            <boxGeometry args={[1.8, 1.4, 1.8]} />
            <meshBasicMaterial color="#1E1A1A" />
          </mesh>
          <mesh position={[0, 1.42, 0]}>
            <boxGeometry args={[1.9, 0.08, 1.9]} />
            <meshBasicMaterial color={on > 0.5 ? "#F2C14A" : "#6A5430"} toneMapped={false} />
          </mesh>
          <group position={[0, 1.4, 0]} scale={1.45} rotation={[0, T * 0.4 + i, 0]}>
            <mesh geometry={sphere()}>
              <meshBasicMaterial vertexColors color={c} toneMapped={false} />
            </mesh>
          </group>
          {on > 0.02 && (
            <>
              <Lueur p={[0, 3.2, 0]} s={6 + Math.sin(T * 3 + i) * 0.6} c="#FFD36A" o={0.5 * on} />
              <Faisceau p={[0, 46, 0]} dir={[0, -1, 0]} long={44} rayon={3.2} c="#FFE6B0" o={0.09 * on} />
              <Tache p={[0, 0.06, 0]} s={[7, 7]} c="#FFE2A8" o={0.25 * on} />
            </>
          )}
        </group>
      );
    })}
  </>
);

// ------------------------------------------------------------------ deux trophées « RECORD » (coupes dorées génériques sur socles)
const Records: React.FC<{ k: number; T: number }> = ({ k, T }) => (
  <>
    {[SOCLE_A, SOCLE_B].map((p, i) => (
      <group key={i} position={p}>
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[1.9, 1.5, 1.9]} />
          <meshBasicMaterial color="#2A1E18" />
        </mesh>
        <mesh position={[0, 1.52, 0]}>
          <boxGeometry args={[2.0, 0.08, 2.0]} />
          <meshBasicMaterial color="#F2C14A" toneMapped={false} />
        </mesh>
        <group position={[0, 1.5 + (1 - k) * 1.2, 0]} scale={0.9 * (0.3 + 0.7 * k)} rotation={[0, T * 0.35 + i * 1.3, 0]}>
          <Zone g={coupe()} t={[1.3, 1.18, 0.92]} />
        </group>
        <Lueur p={[0, 3.6, 0]} s={6} c="#FFD36A" o={0.45 * k} />
      </group>
    ))}
  </>
);

// ------------------------------------------------------------------ socle du bandeau (adieux)
const SocleBandeau: React.FC<{ pose: boolean }> = ({ pose }) => (
  <group position={SOCLE_BANDEAU}>
    <Boite p={[0, 0.6, 0]} s={[1.1, 1.2, 1.1]} c="#1C1618" />
    <mesh position={[0, 1.22, 0]}>
      <boxGeometry args={[1.18, 0.05, 1.18]} />
      <meshBasicMaterial color="#C9A042" toneMapped={false} />
    </mesh>
    {pose && <Boite p={[0, 1.3, 0]} s={[0.62, 0.1, 0.36]} c="#F6F6F6" />}
    {pose && <Lueur p={[0, 1.5, 0]} s={2.2} c="#FFFFFF" o={0.25} />}
  </group>
);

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
      const tex = texDynamique(`cr-portugal-n-${n.id}`, NW, NH, n.e, dessinerNombre);
      return <Incrust key={n.id} e={e} tex={tex} x={n.x} y={n.y} w={n.w} h={(n.w * 16) / 9 / (NW / NH)} o={n.o} />;
    })}
  </>
);

// ------------------------------------------------------------------ le vestiaire
const Vestiaire: React.FC<{ j: EtatJeu; frame: number }> = ({ j, frame }) => {
  const z = vest();
  const t: Teinte = TEINTE.vest;
  return (
    <>
      <Zone g={z.piece} t={t} />
      <Zone g={z.mobilier} t={t} />
      <Zone g={z.lum} t={[1.1, 1.1, 1.15]} />
      {[-12, 0, 12].map((x) => (
        <Lueur key={x} p={[x, 7.1, -1.4]} s={5} c="#EAF2FF" o={0.35} />
      ))}
      <Faisceau p={[0, 7.4, -0.2]} dir={[0, -1, 0.15]} long={7.4} rayon={3.5} c="#EAF2FF" o={0.03} />
      <Tache p={[0.4, 0.06, 0.6]} s={[9, 6]} c="#EAF2FF" o={0.08} />
      <Figures figs={j.figs.map(versMain)} frame={frame} teinte={[0.96, 0.98, 1.04]} ombre={0.32} objets={OBJETS()} />
    </>
  );
};

// ------------------------------------------------------------------ le monde
export const MondePortugal: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const j = etatJeu(T, ev);
  if (j.mode === "vest") return <Vestiaire j={j} frame={frame} />;
  const z = stade();
  const tz = TEINTE[j.mode];
  const vide = j.mode === "vide";
  const jour = j.mode === "ete";
  const lum = j.ralenti ? 0.8 : 1;
  const anneau = Array.from({ length: 32 }, (_, i) => {
    const p = bord(NR - 13, (i / 32) * 2 * PI, 0.3);
    return [p[0], H_TOIT - 2.3, p[2]] as V3;
  });
  const coins: V3[] = [[-88, H_TOIT, -62], [88, H_TOIT, -62], [-88, H_TOIT, 62], [88, H_TOIT, 62]];
  const confettis = j.mode === "couchant" ? ["#9E1B2B", "#2E8A52", "#F2C14A", "#F4F4F4"] : ["#B01E30", "#2E8A52", "#F2C14A"];
  return (
    <>
      <Zone g={z.pelouse} t={mul(tz, 0.95 * lum)} />
      <Zone g={z.lignes} t={mul(tz, lum)} />
      <Zone g={z.tribunes} t={mul(tz, 0.9 * lum)} />
      <Zone g={z.toit} t={mul(tz, 0.95)} />
      <Zone g={z.structure} t={mul(tz, lum)} />
      <Zone g={z.lumineux} t={vide ? [0.5, 0.5, 0.55] : [1.05, 1.0, 0.92]} />
      <Filet g={z.filetM} sg={-1} b={j.filet[0]} t={mul(tz, 1.05)} />
      <Filet g={z.filetP} sg={1} b={j.filet[1]} t={mul(tz, 1.05)} />
      {j.foule !== "vide" &&
        foule(j.foule).map((g, i) => {
          const y = j.foule === "bras" ? 0.3 * Math.abs(Math.sin(T * (3 + 0.5 * i) + i * 1.7)) : j.foule === "debout" ? 0.05 * Math.sin(T * 2.2 + i * 1.7) : 0.015 * Math.sin(T * 1.2 + i);
          return (
            <group key={i} position={[0, y, 0]}>
              <Zone g={g} t={mul(tz, 0.85 * lum)} />
            </group>
          );
        })}
      <Ecrans e={j} c={e} />
      {!vide &&
        !jour &&
        anneau.map((p, i) => <Lueur key={i} p={p} s={7} c={j.mode === "crepuscule" ? "#E8E0FF" : "#FFE2A0"} o={0.55 * lum} />)}
      {!vide &&
        coins.map((p, i) => <Faisceau key={i} p={p} dir={[-p[0] * 0.8, -p[1], -p[2] * 0.8]} long={95} rayon={24} c={jour ? "#FFF6E0" : "#FFD9A0"} o={(jour ? 0.02 : 0.035) * lum} />)}
      {jour && <Lueur p={[-260, 170, -320]} s={120} c="#FFF4D0" o={0.5} />}
      {j.mode === "couchant" && <Lueur p={[-300, 60, -260]} s={160} c="#FF9A60" o={0.55} />}
      {!vide &&
        [[-40, -18], [-10, 14], [22, -6], [48, 16], [-55, 20], [8, -28], [55, -22]].map(([x, zz], i) => <Tache key={i} p={[x, 0.05, zz]} s={[34, 22]} c="#FFE2A8" o={jour ? 0.03 : 0.05} />)}
      {vide && (
        <>
          <Faisceau p={[0, 44, 2]} dir={[0, -1, -0.04]} long={44} rayon={7} c="#F4F0E6" o={0.1} />
          <Tache p={[0, 0.06, 0.6]} s={[14, 14]} c="#F4EEDC" o={0.22} />
          <Lueur p={[0, 30, 2]} s={10} c="#FFFFFF" o={0.4} />
        </>
      )}
      {j.balles.map((b, i) => (
        <React.Fragment key={i}>
          <Ballon p={b.p} T={b.T} roule={b.roule} lueur={b.lueur ?? 0} />
          {b.p[1] < 6 && <Ombre x={b.p[0]} z={b.p[2]} r={0.42} o={0.4} y={0.07} />}
        </React.Fragment>
      ))}
      {j.trainee?.map((p, i) => <Ballon key={`t${i}`} p={p} T={T} roule={2} opacite={0.32 - i * 0.07} />)}
      {j.brancard && <Brancard p={j.brancard.p} ry={j.brancard.ry} />}
      {j.globes && <Globes k={j.globes} T={T} />}
      {(j.tab === 16 || j.tab === 17) && <SocleBandeau pose={!!j.bandeauSocle} />}
      {j.records !== undefined && <Records k={j.records} T={T} />}
      <Figures figs={j.figs.map(versMain)} frame={frame} teinte={vide ? [0.82, 0.82, 0.88] : jour ? [1.05, 1.03, 1.0] : [1.02, 0.98, 0.92]} ombre={0.36} objets={OBJETS()} />
      {j.ralenti && <Faisceau p={[40, 34, -6]} dir={[0.15, -1, 0.02]} long={34} rayon={6} c="#FFF2D0" o={0.06} />}
      <Feux T={T} k={j.feux ? 1 : 0} couleurs={["#F2C14A", "#C8202B", "#3BAA6A"]} />
      <Confettis T={T} t0={j.t0Fete} k={j.fete} cam={e.cam.pos as V3} couleurs={confettis} />
      <Titres e={e} j={j} />
      {j.bandeau && <Bandeau c={e} b={j.bandeau} />}
    </>
  );
};

export const cielPortugal = (e?: EtatConte) => e?.ciel ?? "#0E0A10";
