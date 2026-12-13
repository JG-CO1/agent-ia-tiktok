/**
 * Lieu « epreuves » (vidéo Messi, scène 4) — décor dynamique : stade générique la nuit sous la PLUIE (palette grise, lumière froide),
 * écran géant (scores, tirs au but), ballon partagé (commun/ballon.tsx), filets qui gonflent, trophée de meilleur joueur (sphère dorée générique),
 * coupe dorée générique derrière une vitre, ville de tours en blocs (New York, stylisée), brassard sur le banc, gros titres ILLISIBLES et flashs,
 * horloge de stade, incrustations (dates, lieux, libellés de la régie).
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Ballon } from "../../commun/ballon";
import {
  ECRAN, ECRAN_H, ECRAN_L, H_TOIT, LX, NR, bord, construireCoupe, construireFoule, construireSphere, construireStade, construireVille,
  type EtatFoule, type Palette, type ZonesStade,
} from "./stade";
import { EH, EW, dessinerEcran, rapportLegende, texCadran, texDynamique, texJournal, texLegende } from "./toile";
import { Figures, Incrust, PI, PointsFn, TraitsFn, alea } from "./outils";
import { etatJeu, type EtatJeu } from "./jeu";
import { BANC, COUPE04, HORLOGE, M12, R_HORLOGE, VITRE_Z, type Ev } from "./pos";

export const PAL_GRIS: Palette = {
  herbeA: "#3B5744",
  herbeB: "#45634E",
  bord: "#27322C",
  ligne: "#E4E9EE",
  siegesA: "#363E4C",
  siegesB: "#2F3643",
  beton: "#535A65",
  toit: "#1A1E26",
  dessousToit: "#262B35",
  structure: "#1E222A",
  led: ["#4F6F98", "#8FA6C2", "#33496A", "#B9C7D8"],
  lumiere: "#DCE6F4",
  foule: ["#5E6A7A", "#7A8494", "#4A5363", "#86C3EC", "#9AA3B0", "#3B4250", "#B8C0CA", "#86C3EC", "#6B7585", "#E8E8E8"],
  peaux: ["#8A5A3C", "#C9966C", "#EDBE98", "#6B4630", "#F0C4A0", "#A8714A"],
};

let cStade: ZonesStade | null = null;
const stade = () => (cStade ??= construireStade(PAL_GRIS));
const cFoule = new Map<EtatFoule, THREE.BufferGeometry[]>();
const foule = (e: EtatFoule) => {
  let g = cFoule.get(e);
  if (!g) {
    g = construireFoule(PAL_GRIS, e);
    cFoule.set(e, g);
  }
  return g;
};
let cVille: { tours: THREE.BufferGeometry; fenetres: THREE.BufferGeometry } | null = null;
const ville = () => (cVille ??= construireVille(3));
let cCoupe: THREE.BufferGeometry | null = null;
const coupe = () => (cCoupe ??= construireCoupe());
let cSphere: THREE.BufferGeometry | null = null;
const sphere = () => (cSphere ??= construireSphere());
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];

/** Zone insensible au brouillard (silhouette lointaine de la ville). */
const ZoneNette: React.FC<{ g: THREE.BufferGeometry; t: Teinte }> = ({ g, t }) => (
  <mesh geometry={g}>
    <meshBasicMaterial vertexColors color={new THREE.Color(t[0], t[1], t[2])} fog={false} />
  </mesh>
);

// ------------------------------------------------------------------ pluie (gouttes ancrées dans le monde, enroulées autour de la caméra)
const Pluie: React.FC<{ e: EtatConte; Tp: number; k: number; ralenti: boolean }> = ({ e, Tp, k, ralenti }) => {
  if (k < 0.01) return null;
  const pos = e.cam.pos;
  const f = [e.cam.look[0] - pos[0], e.cam.look[1] - pos[1], e.cam.look[2] - pos[2]];
  const n = Math.hypot(f[0], f[1], f[2]) || 1;
  const couche = (D: number, S: [number, number, number], len: number, v: number, nb: number, graine: number, op: number) => {
    const C: V3 = [pos[0] + (f[0] / n) * D, pos[1] + (f[1] / n) * D * 0.4, pos[2] + (f[2] / n) * D];
    const wrap = (val: number, c: number, s: number) => c - s + ((((val - (c - s)) % (2 * s)) + 2 * s) % (2 * s));
    const L = ralenti ? len * 0.45 : len;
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
        o[3] = x - 0.12 * L;
        o[4] = y + L;
        o[5] = z - 0.05 * L;
        return true;
      }} />
    );
  };
  return (
    <>
      {couche(18, [22, 15, 22], 1.0, 30, 1500, 0.3, 0.3)}
      {couche(6, [5, 4, 5], 1.5, 30, 160, 7.7, 0.2)}
      {/* éclaboussures au sol */}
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
/** L'écran est-il ENTIÈREMENT dans l'image 16:9 ? Sinon il passe en veille (aucun texte coupé au bord du cadre). */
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
const Ecran: React.FC<{ e: EtatJeu; c: EtatConte }> = ({ e, c }) => {
  const tex = ecranEntier(c)
    ? texDynamique("messi-epreuves-ecran", EW, EH, e.ecran, dessinerEcran)
    : texDynamique("messi-epreuves-ecran-veille", EW, EH, { ca: e.ecran.ca, cb: e.ecran.cb, k: e.ecran.k }, dessinerEcran);
  const k = e.ecran.k ?? 1;
  return (
    <mesh position={[ECRAN[0] - 0.5, ECRAN[1], ECRAN[2]]} rotation={[0, -PI / 2, 0]}>
      <planeGeometry args={[ECRAN_L, ECRAN_H]} />
      <meshBasicMaterial map={tex} color={new THREE.Color(k, k, k)} toneMapped={false} fog={false} />
    </mesh>
  );
};

// ------------------------------------------------------------------ filets (gonflement vers l'extérieur)
const Filet: React.FC<{ g: THREE.BufferGeometry; sg: number; b: number; t: Teinte }> = ({ g, sg, b, t }) => (
  <group position={[sg * LX, 0, 0]} scale={[1 + b, 1 + b * 0.15, 1 + b * 0.08]}>
    <group position={[-sg * LX, 0, 0]}>
      <Zone g={g} t={t} />
    </group>
  </group>
);

// ------------------------------------------------------------------ horloge de stade (P13)
const Horloge: React.FC<{ a: number }> = ({ a }) => (
  <group position={HORLOGE} rotation={[0, PI / 2, 0]}>
    <mesh position={[0, 0, -0.4]} rotation={[PI / 2, 0, 0]}>
      <cylinderGeometry args={[R_HORLOGE + 0.7, R_HORLOGE + 0.7, 0.8, 40]} />
      <meshBasicMaterial color="#1A1D24" />
    </mesh>
    <mesh position={[0, 0, 0.05]}>
      <circleGeometry args={[R_HORLOGE, 48]} />
      <meshBasicMaterial map={texCadran()} toneMapped={false} />
    </mesh>
    {/* petite aiguille (lente) et grande aiguille (rapide) */}
    <group position={[0, 0, 0.2]} rotation={[0, 0, -a * 0.25]}>
      <mesh position={[0, R_HORLOGE * 0.28, 0]}>
        <boxGeometry args={[0.55, R_HORLOGE * 0.6, 0.12]} />
        <meshBasicMaterial color="#14161C" />
      </mesh>
    </group>
    <group position={[0, 0, 0.3]} rotation={[0, 0, -a * 3]}>
      <mesh position={[0, R_HORLOGE * 0.4, 0]}>
        <boxGeometry args={[0.35, R_HORLOGE * 0.86, 0.12]} />
        <meshBasicMaterial color="#14161C" />
      </mesh>
    </group>
    <mesh position={[0, 0, 0.4]}>
      <boxGeometry args={[0.7, 0.7, 0.1]} />
      <meshBasicMaterial color="#C8302A" />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ objets portés
const OBJETS = (): Record<string, React.ReactNode> => ({
  sphere: (
    <>
      <Zone g={sphere()} t={[1.25, 1.15, 0.9]} />
      <Lueur p={[0, 1.25, 0]} s={2.6} c="#FFD36A" o={0.35} />
    </>
  ),
});

// ------------------------------------------------------------------ incrustations
const Titres: React.FC<{ e: EtatConte; j: EtatJeu }> = ({ e, j }) => (
  <>
    {j.titres.map((t, i) => {
      if (t.o < 0.01) return null;
      const w = t.w ?? 0.42;
      return <Incrust key={i} e={e} tex={texLegende(t.t, t.sous)} x={0} y={t.y ?? 0.3} w={w} h={(w * 16) / 9 / rapportLegende(!!t.sous)} o={t.o} />;
    })}
  </>
);

// ------------------------------------------------------------------ le monde
export const MondeEpreuves: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const j = etatJeu(T, ev);
  const z = stade();
  const froid: Teinte = [0.8, 0.86, 0.98];
  const sombre = j.tab === 13 ? 0.85 : 1;
  const tz = mul(froid, sombre);
  const ralenti = j.tab === 8;
  const lum = ralenti ? 0.78 : 1;
  const anneau = Array.from({ length: 28 }, (_, i) => {
    const p = bord(NR - 13, (i / 28) * 2 * PI, 0.3);
    return [p[0], H_TOIT - 2.3, p[2]] as V3;
  });
  const coins: V3[] = [[-88, H_TOIT, -62], [88, H_TOIT, -62], [-88, H_TOIT, 62], [88, H_TOIT, 62]];
  return (
    <>
      <Zone g={z.pelouse} t={mul(tz, 0.92 * lum)} />
      <Zone g={z.lignes} t={mul(tz, 0.95 * lum)} />
      <Zone g={z.tribunes} t={mul(tz, 0.85 * lum)} />
      <Zone g={z.toit} t={mul(tz, 0.9)} />
      <Zone g={z.structure} t={mul(tz, lum)} />
      <Zone g={z.lumineux} t={[1.0 * lum, 1.0 * lum, 1.05 * lum]} />
      <Filet g={z.filetM} sg={-1} b={j.filet[0]} t={mul(tz, 1.05)} />
      <Filet g={z.filetP} sg={1} b={j.filet[1]} t={mul(tz, 1.05)} />
      {foule(j.foule).map((g, i) => {
        const y = j.foule === "bras" ? 0.3 * Math.abs(Math.sin(T * (3 + 0.5 * i) + i * 1.7)) : j.foule === "debout" ? 0.05 * Math.sin(T * 2.2 + i * 1.7) : 0.015 * Math.sin(T * 1.2 + i);
        return (
          <group key={i} position={[0, y, 0]}>
            <Zone g={g} t={mul(tz, 0.78 * lum)} />
          </group>
        );
      })}
      <Ecran e={j} c={e} />
      {j.ville && (
        <>
          <ZoneNette g={ville().tours} t={[0.62, 0.68, 0.85]} />
          <ZoneNette g={ville().fenetres} t={[1.1, 1.05, 0.95]} />
        </>
      )}
      {/* lumière froide : rampe du toit, faisceaux des coins dans la pluie, flaques luisantes */}
      {anneau.map((p, i) => (
        <Lueur key={i} p={p} s={7} c="#E4ECFF" o={0.5 * lum} />
      ))}
      {coins.map((p, i) => (
        <Faisceau key={i} p={p} dir={[-p[0] * 0.8, -p[1], -p[2] * 0.8]} long={95} rayon={24} c="#BFD2F0" o={0.03 * lum} />
      ))}
      {[[-40, -18], [-10, 14], [22, -6], [48, 16], [-55, 20], [8, -28], [55, -22]].map(([x, zz], i) => (
        <Tache key={i} p={[x, 0.05, zz]} s={[34, 22]} c="#C8D8F0" o={0.08 * lum} />
      ))}
      {/* ballon (et traînée pendant le ralenti) */}
      {j.balle && (
        <>
          <Ballon p={j.balle.p} T={j.balle.T} roule={j.balle.roule} lueur={j.balle.lueur ?? 0} />
          {j.balle.p[1] < 6 && <Ombre x={j.balle.p[0]} z={j.balle.p[2]} r={0.42} o={0.4} y={0.07} />}
        </>
      )}
      {j.trainee?.map((p, i) => <Ballon key={i} p={p} T={j.balle?.T ?? T} roule={2} opacite={0.32 - i * 0.07} />)}
      {/* P04 : la coupe derrière la vitre, qui s'éloigne */}
      {j.coupe && (
        <>
          <group position={j.coupe.p}>
            <mesh position={[0, 0.7, 0]}>
              <boxGeometry args={[1.8, 1.4, 1.8]} />
              <meshBasicMaterial color="#20242C" />
            </mesh>
            <group position={[0, 1.4, 0]} scale={1.25}>
              <Zone g={coupe()} t={[1.15, 1.08, 0.9]} />
            </group>
            <Lueur p={[0, 3.2, 0]} s={5} c="#FFD27A" o={0.3 * j.coupe.o} />
          </group>
          <mesh position={[COUPE04[0], 2.9, VITRE_Z]}>
            <planeGeometry args={[9, 5.8]} />
            <meshBasicMaterial color="#9FB8D0" transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const y = 5.6 - ((T * (0.7 + alea(i) * 0.5) + alea(i * 3)) % 1) * 5.6;
            return (
              <mesh key={i} position={[COUPE04[0] - 4 + i * 1.3 + alea(i * 7) * 0.4, y, VITRE_Z + 0.03]}>
                <planeGeometry args={[0.05, 0.9]} />
                <meshBasicMaterial color="#DDE8F6" transparent opacity={0.45} depthWrite={false} />
              </mesh>
            );
          })}
          {[[COUPE04[0] - 4.6, 0, VITRE_Z], [COUPE04[0] + 4.6, 0, VITRE_Z]].map((p, i) => (
            <mesh key={i} position={[p[0], 2.9, p[2]]}>
              <boxGeometry args={[0.2, 5.8, 0.2]} />
              <meshBasicMaterial color="#2A2F38" />
            </mesh>
          ))}
        </>
      )}
      {/* P10 : le brassard (bande blanche) posé sur l'assise du banc */}
      {j.brassard && (
        <group position={j.brassard}>
          <mesh rotation={[PI / 2, 0, 0]}>
            <torusGeometry args={[0.46, 0.13, 6, 16]} />
            <meshBasicMaterial color="#F4F4F4" />
          </mesh>
          <Lueur p={[0, 0.1, 0]} s={1.4} c="#FFFFFF" o={0.25} />
        </group>
      )}
      {j.tab === 10 && <Lueur p={[BANC[0], 3.3, BANC[2] + 1.2]} s={6} c="#DCE6F8" o={0.25} />}
      {/* P12 : gros titres illisibles qui tournent autour de lui, flashs */}
      {j.journaux !== undefined &&
        Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * 2 * PI + T * (0.22 + alea(i) * 0.1);
          const r = 3.8 + alea(i * 3.1) * 3.0;
          const y = 3.6 + alea(i * 5.7) * 3.6 + Math.sin(T * 0.8 + i) * 0.3;
          const o = (j.journaux ?? 0) * 0.92;
          return (
            <mesh key={i} position={[M12[0] + Math.cos(a) * r, y, M12[2] + Math.sin(a) * r]} rotation={[Math.sin(T + i) * 0.25, -a + PI / 2 + Math.sin(T * 0.6 + i) * 0.4, Math.cos(T * 0.7 + i) * 0.2]}>
              <planeGeometry args={[1.7, 2.1]} />
              <meshBasicMaterial map={texJournal(i % 5)} transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} color={new THREE.Color(0.82, 0.84, 0.9)} />
            </mesh>
          );
        })}
      {j.flashs !== undefined &&
        Array.from({ length: 7 }, (_, i) => {
          const a = 2.1 + i * 0.42;
          const f = Math.sin(T * (6 + alea(i) * 5) + alea(i * 3.3) * 40);
          if (f < 0.88) return null;
          return <Lueur key={i} p={[Math.sin(a) * 11.0, 2.9, Math.cos(a) * 11.0]} s={3.5} c="#FFFFFF" o={0.95} />;
        })}
      {j.horloge !== undefined && <Horloge a={j.horloge} />}
      <Figures figs={j.figs} frame={frame} teinte={mul([0.92, 0.95, 1.04], lum)} ombre={0.36} objets={OBJETS()} />
      <Pluie e={e} Tp={j.Tp} k={j.pluie} ralenti={ralenti} />
      {ralenti && <Faisceau p={[52, 34, -2]} dir={[0.1, -1, 0.02]} long={34} rayon={6} c="#F2F6FF" o={0.06} />}
      <Titres e={e} j={j} />
    </>
  );
};

export const cielEpreuves = (e?: EtatConte) => e?.ciel ?? "#0C1018";
