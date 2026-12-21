/**
 * Lieu « manchester » (vidéo Ronaldo, agent C) — rendu du décor actif (voir jeu.ts : `decor`) :
 *   stade de briques rouges + ville de briques et cheminées (jour gris, soir, nuit, été, crépuscule) ; finale de MOSCOU (même cuvette, palette
 *   de nuit bleu-gris, tours au loin, pluie fine) ; rue de briques sous la pluie (parapluies, bus à impériale générique) ; terrain d'entraînement
 *   trempé (banc, veste verte du père) ; vestiaire (néons, pluie sur les fenêtres hautes, porte) ; salle de la sphère dorée ; aéroport au crépuscule.
 * Incrustations : uniquement les dates, lieux, scores et libellés de la régie. Aucun logo, aucune inscription, aucun numéro.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Ballon } from "../../commun/ballon";
import { ECRAN, ECRAN_H, ECRAN_L, H_TOIT, LX, NR, bord, construireFoule, construireStade, construireVille as construireTours, type EtatFoule, type Palette, type ZonesStade } from "./stade";
import { EH, EW, dessinerEcran, rapportLegende, texDynamique, texLegende, texLegendeDyn } from "./toile";
import { Figures, Incrust, PI, PointsFn, TraitsFn, alea } from "./outils";
import { Trophee } from "./trophees";
import { etatJeu, type EtatJeu } from "./jeu";
import {
  FEUX_AVION, PHARES_BUS, construireAeroport, construireAvion, construireBus, construireCheminees, construireEntrainement, construireRue, construireSalle,
  construireVestiaire, construireVille,
} from "./monde";
import { AE, BANC, BUS_X, PORTE, SA, TR, TR_BUT_X, VE, VESTE, type Ev } from "./pos";

// ------------------------------------------------------------------ palettes
export const PAL_MAN: Palette = {
  herbeA: "#3F6E44",
  herbeB: "#4A7C4E",
  bord: "#2E3B31",
  ligne: "#E8ECEE",
  siegesA: "#8E1E26",
  siegesB: "#7C1A22",
  beton: "#6A6E76",
  toit: "#3A3E46",
  dessousToit: "#2A2E36",
  structure: "#3A3E48",
  led: ["#B8202A", "#E4E4E4", "#7A1A22", "#B8202A"],
  lumiere: "#F2F0E6",
  foule: ["#B8202A", "#E8E8E8", "#2A2E38", "#8E1E26", "#4A4E58", "#C8C8C8", "#B8202A", "#1E2230", "#7A1A22", "#D8D2C8"],
  peaux: ["#8A5A3C", "#C9966C", "#EDBE98", "#6B4630", "#F0C4A0", "#A8714A"],
  mur: "#8E3B2C",
  bande: "#C9B9A0",
};
export const PAL_MOS: Palette = {
  herbeA: "#36603F",
  herbeB: "#3F6C48",
  bord: "#27322C",
  ligne: "#E4E9EE",
  siegesA: "#33466E",
  siegesB: "#2B3C60",
  beton: "#565C68",
  toit: "#1A1E26",
  dessousToit: "#262B35",
  structure: "#22262E",
  led: ["#C3222C", "#2448AE", "#DCDCDC", "#2448AE"],
  lumiere: "#DCE6F4",
  foule: ["#C3222C", "#2448AE", "#5E6A7A", "#C3222C", "#2448AE", "#E8E8E8", "#3B4250", "#B8202A", "#24357E", "#9AA3B0"],
  peaux: ["#8A5A3C", "#C9966C", "#EDBE98", "#6B4630", "#F0C4A0", "#A8714A"],
};

// ------------------------------------------------------------------ caches de géométrie
const cache = new Map<string, unknown>();
function memo<T>(cle: string, f: () => T): T {
  let v = cache.get(cle) as T | undefined;
  if (v === undefined) {
    v = f();
    cache.set(cle, v);
  }
  return v;
}
const stade = (m: boolean) => memo<ZonesStade>(m ? "stade-mos" : "stade-man", () => construireStade(m ? PAL_MOS : PAL_MAN));
const foule = (m: boolean, e: EtatFoule) => memo<THREE.BufferGeometry[]>(`foule-${m}-${e}`, () => construireFoule(m ? PAL_MOS : PAL_MAN, e));
const ville = () => memo("ville", construireVille);
const cheminees = () => memo("cheminees", construireCheminees);
const rue = () => memo("rue", construireRue);
const bus = () => memo("bus", construireBus);
const entr = () => memo("entr", construireEntrainement);
const vest = () => memo("vest", construireVestiaire);
const salle = () => memo("salle", construireSalle);
const aero = () => memo("aero", construireAeroport);
const avionG = () => memo("avion", construireAvion);
const tours = () => memo("tours", () => construireTours(5, "#161B26", "#F2D79A"));
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];

/** Zone insensible au brouillard (silhouettes lointaines). */
const ZoneNette: React.FC<{ g: THREE.BufferGeometry; t: Teinte }> = ({ g, t }) => (
  <mesh geometry={g}>
    <meshBasicMaterial vertexColors color={new THREE.Color(t[0], t[1], t[2])} fog={false} />
  </mesh>
);

// ------------------------------------------------------------------ pluie (gouttes ancrées dans le monde, enroulées autour de la caméra)
const Pluie: React.FC<{ e: EtatConte; Tp: number; k: number }> = ({ e, Tp, k }) => {
  if (k < 0.01) return null;
  const pos = e.cam.pos;
  const f = [e.cam.look[0] - pos[0], e.cam.look[1] - pos[1], e.cam.look[2] - pos[2]];
  const n = Math.hypot(f[0], f[1], f[2]) || 1;
  const couche = (D: number, S: [number, number, number], len: number, v: number, nb: number, graine: number, op: number) => {
    const C: V3 = [pos[0] + (f[0] / n) * D, pos[1] + (f[1] / n) * D * 0.4, pos[2] + (f[2] / n) * D];
    const wrap = (val: number, c: number, s: number) => c - s + ((((val - (c - s)) % (2 * s)) + 2 * s) % (2 * s));
    return (
      <TraitsFn n={nb} T={Tp} couleur="#C6D4E8" opacite={op * k} fn={(i, t, o) => {
        if (i > nb * k + 2) return false;
        const x = wrap(alea(i * 1.37 + graine) * 400 + t * v * 0.12, C[0], S[0]);
        const z = wrap(alea(i * 2.71 + graine) * 400 + t * v * 0.05, C[2], S[2]);
        const y = wrap(alea(i * 3.19 + graine) * 400 - t * v, C[1], S[1]);
        if (y < -0.5) return false;
        o[0] = x;
        o[1] = y;
        o[2] = z;
        o[3] = x - 0.12 * len;
        o[4] = y + len;
        o[5] = z - 0.05 * len;
        return true;
      }} />
    );
  };
  return (
    <>
      {couche(18, [22, 15, 22], 1.0, 30, 1500, 0.3, 0.3)}
      {couche(6, [5, 4, 5], 1.5, 30, 160, 7.7, 0.2)}
      <PointsFn n={260} T={Tp} taille={0.45} couleur="#DDE6F4" opacite={0.4 * k} fn={(i, t, o) => {
        const ph = (t * 2.6 + alea(i * 5.3)) % 1;
        if (ph > 0.22) return false;
        const C: V3 = [pos[0] + (f[0] / n) * 16, 0, pos[2] + (f[2] / n) * 16];
        const cyc = Math.floor(t * 2.6 + alea(i * 5.3));
        o[0] = C[0] + (alea(i * 1.7 + cyc * 0.31) - 0.5) * 36;
        o[1] = 0.08;
        o[2] = C[2] + (alea(i * 2.9 + cyc * 0.53) - 0.5) * 36;
        return true;
      }} />
    </>
  );
};

// ------------------------------------------------------------------ écran géant
function ecranEntier(c: EtatConte): boolean {
  const cam = new THREE.PerspectiveCamera(c.cam.fov, 16 / 9, 0.1, 3000);
  cam.position.set(...c.cam.pos);
  cam.lookAt(...c.cam.look);
  cam.updateMatrixWorld();
  for (const [dy, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const v = new THREE.Vector3(ECRAN[0] - 0.5, ECRAN[1] + (dy * ECRAN_H) / 2, ECRAN[2] + (dz * ECRAN_L) / 2).project(cam);
    if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 0.985 || Math.abs(v.y) > 0.985) return false;
  }
  return true;
}
const Ecran: React.FC<{ j: EtatJeu; c: EtatConte }> = ({ j, c }) => {
  const tex = ecranEntier(c)
    ? texDynamique("rm-ecran", EW, EH, j.ecran, dessinerEcran)
    : texDynamique("rm-ecran-veille", EW, EH, { ca: j.ecran.ca, cb: j.ecran.cb, k: j.ecran.k }, dessinerEcran);
  const k = j.ecran.k ?? 1;
  return (
    <mesh position={[ECRAN[0] - 0.5, ECRAN[1], ECRAN[2]]} rotation={[0, -PI / 2, 0]}>
      <planeGeometry args={[ECRAN_L, ECRAN_H]} />
      <meshBasicMaterial map={tex} color={new THREE.Color(k, k, k)} toneMapped={false} fog={false} />
    </mesh>
  );
};
const Filet: React.FC<{ g: THREE.BufferGeometry; sg: number; b: number; t: Teinte; x?: number }> = ({ g, sg, b, t, x = LX }) => (
  <group position={[sg * x, 0, 0]} scale={[1 + b, 1 + b * 0.15, 1 + b * 0.08]}>
    <group position={[-sg * x, 0, 0]}>
      <Zone g={g} t={t} />
    </group>
  </group>
);

// ------------------------------------------------------------------ objets portés et accessoires
const PARAPLUIES = ["#1E2230", "#5A1E2A", "#2E4A6A", "#2E2E33"];
const Parapluie: React.FC<{ c: string }> = ({ c }) => (
  <group>
    <mesh position={[0, 0.95, 0]}>
      <boxGeometry args={[0.07, 1.9, 0.07]} />
      <meshBasicMaterial color="#1A1A1E" />
    </mesh>
    <mesh position={[0, 1.95, 0]}>
      <coneGeometry args={[1.25, 0.6, 8]} />
      <meshBasicMaterial color={c} />
    </mesh>
    <mesh position={[0, 2.3, 0]}>
      <boxGeometry args={[0.06, 0.25, 0.06]} />
      <meshBasicMaterial color="#1A1A1E" />
    </mesh>
  </group>
);
const OBJETS: Record<string, React.ReactNode> = {
  sac: (
    <group>
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[0.55, 0.62, 1.25]} />
        <meshBasicMaterial color="#26282E" />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[0.08, 0.5, 0.1]} />
        <meshBasicMaterial color="#14151A" />
      </mesh>
    </group>
  ),
  parapluie0: <Parapluie c={PARAPLUIES[0]} />,
  parapluie1: <Parapluie c={PARAPLUIES[1]} />,
  parapluie2: <Parapluie c={PARAPLUIES[2]} />,
  parapluie3: <Parapluie c={PARAPLUIES[3]} />,
};
/** La veste verte du père, pliée sur le banc (aplats, sobre). */
const Veste: React.FC<{ t: Teinte }> = ({ t }) => {
  const c = (h: string) => new THREE.Color(h).multiply(new THREE.Color(t[0], t[1], t[2]));
  return (
    <group position={VESTE} rotation={[0, 0.12, 0]}>
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[1.6, 0.18, 1.05]} />
        <meshBasicMaterial color={c("#2F5A3C")} />
      </mesh>
      <mesh position={[0.15, 0.2, 0.05]}>
        <boxGeometry args={[1.25, 0.08, 0.8]} />
        <meshBasicMaterial color={c("#3A6A48")} />
      </mesh>
      <mesh position={[-0.95, 0.06, -0.25]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.8, 0.12, 0.34]} />
        <meshBasicMaterial color={c("#2A5236")} />
      </mesh>
      <mesh position={[0.1, 0.25, -0.4]}>
        <boxGeometry args={[0.9, 0.06, 0.12]} />
        <meshBasicMaterial color={c("#24452E")} />
      </mesh>
    </group>
  );
};
/** Maillot rouge uni plié sur le banc du vestiaire (sans numéro). */
const MaillotPlie: React.FC = () => (
  <group position={[VE[0] - 1.2, 1.25, VE[2] - 0.85]} rotation={[0, 0.08, 0]}>
    <mesh position={[0, 0.1, 0]}>
      <boxGeometry args={[1.3, 0.2, 0.95]} />
      <meshBasicMaterial color="#B8202A" />
    </mesh>
    <mesh position={[0, 0.21, 0.36]}>
      <boxGeometry args={[0.5, 0.03, 0.14]} />
      <meshBasicMaterial color="#8E1820" />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ incrustations
const Titres: React.FC<{ e: EtatConte; j: EtatJeu }> = ({ e, j }) => (
  <>
    {j.titres.map((t, i) => {
      if (t.o < 0.01) return null;
      const w = t.w ?? 0.42;
      const tex = t.dyn ? texLegendeDyn(t.dyn, { t: t.t, sous: t.sous }) : texLegende(t.t, t.sous);
      return <Incrust key={i} e={e} tex={tex} x={0} y={t.y ?? 0.3} w={w} h={(w * 16) / 9 / rapportLegende(!!t.sous)} o={t.o} />;
    })}
  </>
);

// ------------------------------------------------------------------ stades (Manchester / Moscou)
const Stade: React.FC<{ j: EtatJeu; e: EtatConte; T: number; moscou: boolean }> = ({ j, e, T, moscou }) => {
  const z = stade(moscou);
  const t = j.teinte;
  const pr = j.projecteurs;
  const pel = mul(t, 1 + 0.35 * pr * (moscou || t[0] < 0.7 ? 1 : 0.4));
  const anneau = Array.from({ length: 28 }, (_, i) => {
    const p = bord(NR - 13, (i / 28) * 2 * PI, 0.3);
    return [p[0], H_TOIT - 2.3, p[2]] as V3;
  });
  const coins: V3[] = [[-88, H_TOIT, -62], [88, H_TOIT, -62], [-88, H_TOIT, 62], [88, H_TOIT, 62]];
  return (
    <>
      <Zone g={z.pelouse} t={pel} />
      <Zone g={z.lignes} t={pel} />
      <Zone g={z.tribunes} t={mul(t, 0.92)} />
      <Zone g={z.toit} t={mul(t, 0.95)} />
      <Zone g={z.structure} t={t} />
      <Zone g={z.lumineux} t={[0.75 + 0.35 * pr, 0.75 + 0.35 * pr, 0.78 + 0.35 * pr]} />
      <Filet g={z.filetM} sg={-1} b={j.filet[0]} t={mul(pel, 1.05)} />
      <Filet g={z.filetP} sg={1} b={j.filet[1]} t={mul(pel, 1.05)} />
      {foule(moscou, j.foule).map((g, i) => {
        const y = j.foule === "bras" ? 0.3 * Math.abs(Math.sin(T * (3 + 0.5 * i) + i * 1.7)) : j.foule === "debout" ? 0.05 * Math.sin(T * 2.2 + i * 1.7) : 0.015 * Math.sin(T * 1.2 + i);
        return (
          <group key={i} position={[0, y, 0]}>
            <Zone g={g} t={mul(t, 0.85)} />
          </group>
        );
      })}
      <Ecran j={j} c={e} />
      {pr > 0.05 &&
        anneau.map((p, i) => <Lueur key={i} p={p} s={7} c={moscou ? "#E4ECFF" : "#FFF4DC"} o={0.5 * pr} />)}
      {pr > 0.5 &&
        coins.map((p, i) => <Faisceau key={i} p={p} dir={[-p[0] * 0.8, -p[1], -p[2] * 0.8]} long={95} rayon={24} c={moscou ? "#BFD2F0" : "#F2E8D0"} o={0.03 * pr} />)}
      {j.pluie > 0.2 &&
        [[-40, -18], [-10, 14], [22, -6], [48, 16], [-55, 20], [8, -28], [55, -22]].map(([x, zz], i) => <Tache key={i} p={[x, 0.05, zz]} s={[34, 22]} c="#C8D8F0" o={0.08 * j.pluie} />)}
    </>
  );
};

// ------------------------------------------------------------------ le monde
export const MondeManchester: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const j = etatJeu(T, ev);
  const t = j.teinte;
  const dehors = j.decor === "stade" || j.decor === "rue" || j.decor === "entr";
  const nuitVille = t[0] < 0.8;
  const objets = OBJETS;
  return (
    <>
      {/* ---------------- ville de briques, cheminées, stade (tous les décors extérieurs de Manchester) */}
      {dehors && (
        <>
          <Zone g={ville().sol} t={t} />
          <Zone g={ville().murs} t={t} />
          <Zone g={ville().fenetres} t={nuitVille ? [1.1, 1.05, 0.95] : mul(t, 1.0)} />
          <Zone g={cheminees()} t={mul(t, 0.7)} />
          <Stade j={j} e={e} T={T} moscou={false} />
        </>
      )}
      {j.decor === "moscou" && (
        <>
          <Stade j={j} e={e} T={T} moscou />
          <ZoneNette g={tours().tours} t={[0.62, 0.68, 0.85]} />
          <ZoneNette g={tours().fenetres} t={[1.1, 1.05, 0.95]} />
          <mesh position={[0, -0.6, 0]} rotation={[-PI / 2, 0, 0]}>
            <planeGeometry args={[2000, 2000]} />
            <meshBasicMaterial color="#0C0F16" />
          </mesh>
        </>
      )}
      {/* ---------------- rue de briques, bus */}
      {j.decor === "rue" && (
        <>
          <Zone g={rue().sol} t={t} />
          <Zone g={rue().murs} t={t} />
          <Zone g={rue().fenetres} t={[1.05, 1.0, 0.92]} />
          {rue().lampes.map((p, i) => (
            <Lueur key={i} p={p} s={3.2} c="#FFD89A" o={0.55 * (1.1 - t[0])} />
          ))}
          {j.pluie > 0.2 &&
            rue().lampes.map((p, i) => <Tache key={`t${i}`} p={[p[0] * 0.6, 0.06, p[2]]} s={[6, 10]} c="#FFD89A" o={0.14 * j.pluie} />)}
          {j.bus !== undefined && (
            <group position={[BUS_X, 0, j.bus]}>
              <Zone g={bus()} t={t} />
              {PHARES_BUS.map((p, i) => (
                <Lueur key={i} p={p} s={2.4} c="#FFF2C8" o={0.8} />
              ))}
              <Tache p={[0, 0.07, -12]} s={[6, 9]} c="#FFF2C8" o={0.18} />
              <Ombre x={0} z={0} r={4} o={0.35} etire={4.2} />
            </group>
          )}
        </>
      )}
      {/* ---------------- terrain d'entraînement, banc, veste */}
      {j.decor === "entr" && (
        <>
          <Zone g={entr().sol} t={t} />
          <Zone g={entr().lignes} t={t} />
          <Zone g={entr().objets} t={t} />
          <Filet g={entr().filet} sg={1} b={j.filetTR} t={mul(t, 1.05)} x={TR_BUT_X} />
          {entr().lampes.map((p, i) => (
            <Lueur key={i} p={p} s={6} c="#F4F0E0" o={0.6 * j.projecteurs} />
          ))}
          {j.projecteurs > 0.3 &&
            entr().lampes.map((p, i) => <Faisceau key={`f${i}`} p={p} dir={[TR[0] - p[0], -p[1], TR[2] - p[2]]} long={40} rayon={12} c="#F2EEDC" o={0.025 * j.projecteurs} />)}
          {j.veste && <Veste t={t} />}
          {j.pluie > 0.2 && [[-10, -6], [8, 10], [18, -12], [-22, 14]].map(([x, z], i) => <Tache key={i} p={[TR[0] + x, 0.05, TR[2] + z]} s={[20, 14]} c="#C8D8F0" o={0.08 * j.pluie} />)}
          <Lueur p={[0, 34, 0]} s={160} c="#FFE2B0" o={0.12 * j.projecteurs} />
          <Lueur p={[BANC[0], 6, BANC[2] - 2]} s={14} c="#AFC3DC" o={0.08} />
        </>
      )}
      {/* ---------------- vestiaire */}
      {j.decor === "vest" && (
        <>
          <Zone g={vest().piece} t={t} />
          <Zone g={vest().mobilier} t={t} />
          <Zone g={vest().lum} t={[1.1, 1.1, 1.12]} />
          {[-11, 0, 11].map((x, i) => (
            <Lueur key={i} p={[VE[0] + x, 9.6, VE[2] - 0.4]} s={7} c="#F4F8FF" o={0.28} />
          ))}
          {/* la porte : lumière derrière, battant qui pivote autour de son gond (côté −z) */}
          <mesh position={[PORTE[0] + 0.6, 2.6, PORTE[2]]} rotation={[0, -PI / 2, 0]}>
            <planeGeometry args={[3.2, 5.2]} />
            <meshBasicMaterial color="#FFF2D8" toneMapped={false} />
          </mesh>
          <group position={[PORTE[0] - 0.1, 0, PORTE[2] - 1.6]} rotation={[0, (1 - (j.porte ?? 0)) * -1.45, 0]}>
            <mesh position={[0, 2.55, 1.6]}>
              <boxGeometry args={[0.18, 5.1, 3.2]} />
              <meshBasicMaterial color="#3A2E28" />
            </mesh>
          </group>
          <Lueur p={[PORTE[0] - 1.5, 2.6, PORTE[2]]} s={7} c="#FFF2D8" o={0.35 * (1 - (j.porte ?? 0))} />
          {j.maillot && <MaillotPlie />}
          {/* pluie sur les fenêtres hautes */}
          <TraitsFn n={90} T={T} couleur="#DCE6F2" opacite={0.5 * j.pluie} fn={(i, tt, o) => {
            const f = [-12, -4, 4, 12][i % 4];
            const x = VE[0] + f + (alea(i * 1.3) - 0.5) * 4.6;
            const y = 9.35 - (((tt * (1.4 + alea(i) * 0.8) + alea(i * 2.1)) % 1) * 1.5);
            o[0] = x;
            o[1] = y;
            o[2] = VE[2] - 6.36;
            o[3] = x + 0.02;
            o[4] = y + 0.28;
            o[5] = VE[2] - 6.36;
            return true;
          }} />
        </>
      )}
      {/* ---------------- salle de la sphère dorée */}
      {j.decor === "salle" && (
        <>
          <Zone g={salle().piece} t={[1, 1, 1]} />
          <Zone g={salle().lum} t={[1.1, 1.0, 1.0]} />
          <Faisceau p={[SA[0], 30, SA[2] + 4]} dir={[0, -1, -0.12]} long={32} rayon={8} c="#FFE9C0" o={0.07} />
          <Tache p={[SA[0], 0.62, SA[2]]} s={[12, 12]} c="#FFE2A8" o={0.3} />
          <PointsFn n={120} T={T} taille={0.35} couleur="#FFE2A8" opacite={0.5} fn={(i, tt, o) => {
            o[0] = SA[0] + (alea(i) - 0.5) * 14;
            o[1] = 0.6 + ((alea(i * 3) * 9 + tt * 0.4 * (0.5 + alea(i * 7))) % 9);
            o[2] = SA[2] + (alea(i * 5) - 0.5) * 10;
            return true;
          }} />
        </>
      )}
      {/* ---------------- aéroport au crépuscule */}
      {j.decor === "aero" && (
        <>
          <Zone g={aero().sol} t={t} />
          <Zone g={aero().bati} t={t} />
          <Zone g={aero().feux} t={[1.1, 1.05, 1.0]} />
          <Lueur p={[AE[0] + 520, 30, AE[2] - 420]} s={260} c="#FFB070" o={0.35} />
          {j.avion && (
            <group position={j.avion.p} rotation={[0, 0, j.avion.tangage]}>
              <Zone g={avionG()} t={mul(t, 1.15)} />
              {FEUX_AVION.map((f, i) => (
                <Lueur key={i} p={f.p} s={2.2} c={f.c} o={0.9 * (0.6 + 0.4 * Math.sin(T * 6 + i))} />
              ))}
              <Lueur p={[21.5, 1.2, 0]} s={3} c="#FFF6DC" o={0.8} />
            </group>
          )}
          {j.avion && j.avion.p[1] < 1 && <Ombre x={j.avion.p[0]} z={j.avion.p[2]} r={6} o={0.3} etire={4} />}
        </>
      )}
      {/* ---------------- coupes, sphère */}
      {j.coupes.map((c, i) => (
        <Trophee key={i} p={c.p} forme={c.forme} allume={c.allume} eclat={c.eclat} echelle={c.echelle ?? 1} sansSocle={c.sansSocle} />
      ))}
      {/* ---------------- ballons (et traînée) */}
      {j.balles.map((b, i) => (
        <React.Fragment key={i}>
          <Ballon p={b.p} T={b.T} roule={b.roule} lueur={b.lueur ?? 0} />
          {b.p[1] < 6 && <Ombre x={b.p[0]} z={b.p[2]} r={0.42} o={0.4} y={(j.decor === "salle" ? 0.6 : 0) + 0.07} />}
        </React.Fragment>
      ))}
      {j.trainee?.map((p, i) => <Ballon key={`tr${i}`} p={p} T={j.balles[0]?.T ?? T} roule={2} opacite={0.32 - i * 0.08} />)}
      <Figures figs={j.figs} frame={frame} teinte={j.decor === "salle" ? [1, 0.96, 0.92] : mul(t, j.decor === "vest" ? 1 : 1.05)} ombre={0.36} objets={objets} />
      {j.confettis !== undefined && j.confettis > 0 && (
        <>
          <PointsFn n={420} T={T} taille={0.5} couleur="#E8323C" opacite={0.9 * j.confettis} additif={false} carre fn={(i, tt, o) => {
            const c: V3 = [40, 0, 4];
            o[0] = c[0] + (alea(i * 1.9) - 0.5) * 40 + Math.sin(tt * 2 + i) * 0.6;
            o[1] = 22 - ((alea(i * 3.7) * 22 + tt * (2 + alea(i) * 1.5)) % 22);
            o[2] = c[2] + (alea(i * 2.3) - 0.5) * 34;
            return true;
          }} />
          <PointsFn n={180} T={T} taille={0.45} couleur="#F4F4F4" opacite={0.85 * j.confettis} additif={false} carre fn={(i, tt, o) => {
            o[0] = 40 + (alea(i * 4.1) - 0.5) * 36;
            o[1] = 22 - ((alea(i * 6.1) * 22 + tt * (1.8 + alea(i * 2) * 1.4)) % 22);
            o[2] = 4 + (alea(i * 7.3) - 0.5) * 30;
            return true;
          }} />
        </>
      )}
      {j.decor !== "vest" && j.decor !== "salle" && <Pluie e={e} Tp={j.Tp} k={j.pluie} />}
      <Titres e={e} j={j} />
    </>
  );
};

export const cielManchester = (e?: EtatConte) => e?.ciel ?? "#8A94A2";
