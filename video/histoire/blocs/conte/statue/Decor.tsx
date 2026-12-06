/**
 * « Règle n°3 » — décor dynamique : la petite place d'automne (ciel lavande du crépuscule à la nuit profonde, lune qui monte, premières étoiles, réverbères dorés qui
 * s'allument, fenêtres chaudes, feuilles de platane qui tombent et s'accumulent), le panneau de la règle, l'horloge de la mairie, la STATUE grée (statue.tsx), la salle du
 * conseil du souvenir (parchemin, sceau, conseillers), la poussière de pierre, les grains d'or de la voix de maman et tous les personnages.
 * L'ambiance est une chaîne « a », ou « a>b@k » (mélange) : crep, creplate, nuit, profonde, souvenir.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { Faisceau, Lueur, Tache, Zone, Ombre, type EtatConte } from "../lib";
import { mel } from "../../maths";
import { HORLOGE, ENSEIGNE_CAFE, ENSEIGNE_MAIRIE, MA, PANNEAU, PAN_HAUT, P_STATUE, construireStatue, ma, type ZonesStatue } from "./monde";
import { BUREAU_MAIRIE, MERE_MAIRIE } from "./histoire";
import { Foule, acteurAff, acteursDe, k01, type DonneesStatueConte } from "./persos";
import { Statue } from "./statue";
import { rigDe } from "./scene";
import { Etoiles, FeuillesChute, FeuillesSol, FeuillesSpirale, Grains, GrainsOr, Parchemin, Poussiere } from "./objets";
import { texCiel, texEnseigne, texHorloge, texLune, texPanneau, type Ambiance } from "./toile";

// ------------------------------------------------------------------ Ambiances
type Amb = { a: Ambiance; b: Ambiance; k: number };
const AMBS: Ambiance[] = ["crep", "creplate", "nuit", "profonde", "souvenir"];
export function parseAmb(s?: string): Amb {
  const m = /^([a-z]+)(?:>([a-z]+)@([0-9.]+))?$/.exec(s ?? "crep");
  const a = (AMBS.includes(m?.[1] as Ambiance) ? m![1] : "crep") as Ambiance;
  if (!m || !m[2]) return { a, b: a, k: 0 };
  return { a, b: (AMBS.includes(m[2] as Ambiance) ? m[2] : a) as Ambiance, k: Math.min(1, Math.max(0, Number(m[3]))) };
}
const EXT: Record<Ambiance, Teinte> = {
  crep: [0.94, 0.82, 1.08], creplate: [0.8, 0.7, 1.0], nuit: [0.5, 0.55, 0.92], profonde: [0.38, 0.42, 0.78], souvenir: [1.2, 1.02, 0.8],
};
const EXTL: Record<Ambiance, Teinte> = {
  crep: [1.5, 1.28, 0.98], creplate: [1.6, 1.34, 0.98], nuit: [1.9, 1.55, 1.05], profonde: [2.0, 1.6, 1.05], souvenir: [1.3, 1.15, 0.95],
};
const INT: Record<Ambiance, Teinte> = {
  crep: [1.0, 0.9, 0.9], creplate: [0.9, 0.82, 0.88], nuit: [0.8, 0.72, 0.84], profonde: [0.7, 0.64, 0.8], souvenir: [1.18, 1.02, 0.82],
};
const INTL: Record<Ambiance, Teinte> = {
  crep: [1.4, 1.25, 1.05], creplate: [1.4, 1.25, 1.05], nuit: [1.6, 1.4, 1.1], profonde: [1.6, 1.4, 1.1], souvenir: [1.3, 1.18, 0.95],
};
/** Part de lumière artificielle (réverbères allumés). */
const LAMPE: Record<Ambiance, number> = { crep: 0.8, creplate: 0.95, nuit: 1, profonde: 1, souvenir: 0.15 };
const NUITW: Record<Ambiance, number> = { crep: 0.0, creplate: 0.25, nuit: 0.8, profonde: 1, souvenir: 0 };
/** Étoiles visibles (nombre) : les premières au crépuscule, toutes la nuit. */
const ETOILES: Record<Ambiance, number> = { crep: 26, creplate: 70, nuit: 160, profonde: 220, souvenir: 0 };
export const FOND: Record<Ambiance, [string, string]> = {
  crep: ["#B488B6", "#8A66AE"], creplate: ["#8C69A8", "#5E4A96"], nuit: ["#4A3C80", "#2A2468"], profonde: ["#2E2764", "#161441"], souvenir: ["#FFDDA6", "#FFD39A"],
};
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const tmix = (T: Record<Ambiance, Teinte>, m: Amb) => mixT(T[m.a], T[m.b], m.k);
const nmix = (T: Record<Ambiance, number>, m: Amb) => mel(T[m.a], T[m.b], m.k);
export function hexMix(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return `#${ca.lerp(cb, k).getHexString()}`;
}
export const fondDe = (amb?: string): { brouillard: string; ciel: string } => {
  const m = parseAmb(amb);
  return { brouillard: hexMix(FOND[m.a][0], FOND[m.b][0], m.k), ciel: hexMix(FOND[m.a][1], FOND[m.b][1], m.k) };
};
/** Ambiance à l'instant T (chaîne « a » ou « a>b@k »), pilotée par les mots. */
export function ambianceDe(T: number, ev: Record<string, number>): string {
  const K: Array<[number, Ambiance, number]> = [
    [-10, "crep", 0.01],
    [ev.s2 + 3.2, "creplate", 2.2],
    [ev.s3 - 0.05, "crep", 0.5],
    // montage de soirs : chaque coupe est un autre soir
    [ev.chaque - 0.06, "crep", 0.12],
    [ev.assois - 0.06, "nuit", 0.12],
    [ev.raconte - 0.06, "creplate", 0.12],
    [ev.maison - 0.06, "profonde", 0.12],
    [ev.s4 - 0.05, "nuit", 0.3],
    [ev.s6 - 0.05, "profonde", 0.6],
    // le souvenir : or très doux
    [ev.maman7 - 0.1, "souvenir", 0.3],
    [ev.s8 - 0.12, "profonde", 0.25],
    [ev.agenA, "nuit", 1.6],
    [ev.s10 - 0.15, "profonde", 1.0],
  ];
  let i = 0;
  for (let j = 0; j < K.length; j++) if (T >= K[j][0]) i = j;
  const cur = K[i];
  const prev = K[Math.max(0, i - 1)][1];
  const k = Math.min(1, Math.max(0, (T - cur[0]) / cur[2]));
  const kk = k * k * (3 - 2 * k);
  return k >= 1 || prev === cur[1] ? cur[1] : `${prev}>${cur[1]}@${kk.toFixed(3)}`;
}
export const cielStatue = (e?: EtatConte) => e?.ciel ?? "#8A66AE";
/** Nombre de feuilles mortes au sol : de plus en plus, soir après soir. */
export const nbTas = (T: number, ev: Record<string, number>, total: number) => total * Math.min(1, 0.22 + 0.78 * k01(T, 6, ev.s5 + 4));

type Props = { zones: ZonesStatue; T: number; frame: number; e: EtatConte; data: DonneesStatueConte };
const PIX = Math.PI;
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};
export const dansMairie = (p: V3) => p[0] > 300;
/** Position de la lune (relative à la caméra) : elle monte lentement, et accélère pendant que la mère noue son lacet. */
export function luneDe(T: number, ev: Record<string, number>): V3 {
  const u = 0.015 * T + 0.34 * sm((T - ev.lacet + 0.6) / 3.4) * (T < ev.s8 ? 1 : 0.6) + 0.1 * sm((T - ev.s8) / 20);
  return [-120 + 190 * u, 62 + 150 * u, -310];
}

// ------------------------------------------------------------------ Ciel
const Cylindre: React.FC<{ a: Ambiance; o: number; ordre: number }> = ({ a, o, ordre }) => {
  const tex = texCiel(a);
  return (
    <mesh position={[0, 120, 0]} renderOrder={ordre}>
      <cylinderGeometry args={[400, 400, 520, 24, 1, true]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} transparent={o < 0.999} opacity={o} toneMapped={false} />
    </mesh>
  );
};
const CielMonde: React.FC<{ m: Amb; cam: V3; T: number; ev: Record<string, number> }> = ({ m, cam, T, ev }) => {
  const nuit = nmix(NUITW, m);
  const lune = luneDe(T, ev);
  const souv = m.a === "souvenir" ? 1 - m.k : m.b === "souvenir" ? m.k : 0;
  const nEt = Math.round(mel(ETOILES[m.a], ETOILES[m.b], m.k));
  return (
    <group position={cam}>
      <Cylindre a={m.a} o={1} ordre={-30} />
      {m.k > 0.001 && <Cylindre a={m.b} o={m.k} ordre={-29} />}
      <Etoiles n={nEt} o={0.95} />
      {/* lune : disque pâle, halo laiteux */}
      <sprite position={lune} scale={[120, 120, 1]} renderOrder={-23}>
        <spriteMaterial map={halo()} color="#D8D2FF" transparent opacity={mel(0.35, 0.6, nuit) * (1 - 0.6 * souv)} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={lune} scale={[46, 46, 1]} renderOrder={-22}>
        <spriteMaterial map={texLune()} transparent opacity={0.96 - 0.5 * souv} depthWrite={false} fog={false} />
      </sprite>
      {/* nuages lavande */}
      {Array.from({ length: 9 }, (_, i) => (
        <sprite key={i} position={[Math.sin(i * 0.95 + 0.5) * 300, 60 + alea(i) * 80, -250 - alea(i + 3) * 100]} scale={[150 + alea(i + 5) * 120, 26 + alea(i + 7) * 20, 1]} renderOrder={-26}>
          <spriteMaterial map={halo()} color={souv > 0.5 ? "#FFE3B4" : nuit > 0.5 ? "#4A3F8C" : "#E8B4D6"} transparent opacity={0.42} depthWrite={false} fog={false} />
        </sprite>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeStatue: React.FC<{ e: EtatConte; frame: number; data: DonneesStatueConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construireStatue(), []);
  return <Scene zones={zones} T={frame / 30} frame={frame} e={e} data={data} />;
};

const Scene: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const d = zones.donnees;
  const m = parseAmb(e.ambiance ?? ambianceDe(T, ev));
  const tExt = tmix(EXT, m);
  const tExtL = tmix(EXTL, m);
  const tInt = tmix(INT, m);
  const tIntL = tmix(INTL, m);
  const lampe = nmix(LAMPE, m);
  const nuit = nmix(NUITW, m);
  const dedans = dansMairie(cam);
  const teinteDe = (p: V3): Teinte => (dansMairie(p) ? tInt : tExt);
  const liste = acteursDe(data, T, cam, 170);
  const rig = rigDe(data, T);
  const E = rig.etat;
  // éclairage de la statue : fond lavande + lumière chaude des réverbères / bleue de la lune
  const clair = (t: Teinte, p: number): Teinte => [Math.max(p, t[0]), Math.max(p, t[1]), Math.max(p, t[2])];
  const ambSt = clair(mixT([tExt[0] * 1.15, tExt[1] * 1.1, tExt[2] * 1.15], [1.0, 0.9, 0.8], 0.2 * lampe), 0.42);
  const cleSt: Teinte = mixT([0.7, 0.78, 1.15], [1.35, 1.02, 0.66], lampe * 0.8);
  const souvenir = (m.a === "souvenir" ? 1 - m.k : 0) + (m.b === "souvenir" ? m.k : 0);
  const lampes = d.lampes.filter((l) => Math.hypot(l[0] - cam[0], l[2] - cam[2]) < 110);
  const fen = d.fenetres.filter((w) => Math.hypot(w.p[0] - cam[0], w.p[2] - cam[2]) < 90);
  const arbres = d.arbres.filter((c) => Math.hypot(c[0] - cam[0], c[2] - cam[2]) < 70);
  const clignote = (T < ev.s2 + 1.4 || (T > ev.s3 - 0.5 && T < ev.s3 + 1.5)) ? (Math.sin(T * 23) * Math.sin(T * 5.3) > 0.1 ? 1 : 0.3) : 1;

  const pts = rig.pts;
  const bouche = E.bouche;
  const parle = bouche > 0.4;
  const dansPlace = !dedans;
  // lueur de la statue sur le sol et les voisins
  const lueur = E.lueur;
  const gLoc: V3 = [pts.poitrine[0], pts.poitrine[1], pts.poitrine[2]];

  // ---------------- mairie : parchemin, sceau
  const mereM = acteurAff(data, "mere", T);
  const dansConseil = T >= ev.regle7 - 0.05 && T < ev.annee - 0.3;
  const sceau = sm((T - (ev.voter + 0.25)) / 0.18) * (1 + 0.5 * Math.max(0, 1 - (T - ev.voter - 0.25) / 0.25));

  return (
    <>
      <CielMonde m={m} cam={cam} T={T} ev={ev} />
      <Zone g={zones.ext} t={tExt} />
      <Zone g={zones.extL} t={tExtL} />
      <Zone g={zones.intM} t={tInt} />
      <Zone g={zones.intML} t={tIntL} />

      {/* réverbères : globes, flaques de lumière, faisceaux ; celui du panneau grésille */}
      {lampes.map((l, i) => {
        const fl = i === 0 ? clignote : 1;
        const on = Math.min(1, Math.max(0, lampe * 1.2 - (i % 5) * 0.04)) * fl;
        return (
          <group key={i}>
            <Lueur p={l} s={11} c="#FFD088" o={0.9 * on} />
            <Tache p={[l[0] + (l[0] > 0 ? -1.4 : 1.4), 0.16, l[2]]} s={[16, 16]} c="#FFCB78" o={0.34 * on} />
            {Math.hypot(l[0] - cam[0], l[2] - cam[2]) < 60 && <Faisceau p={[l[0], l[1] - 0.3, l[2]]} dir={[0, -1, 0]} long={l[1]} rayon={3.4} c="#FFC878" o={0.05 * on} />}
          </group>
        );
      })}
      {fen.map((w, i) => (
        <Lueur key={i} p={w.p} s={8} c="#FFC870" o={Math.min(0.75, 0.1 + 0.6 * lampe * w.k) * (i % 3 === 0 ? 0.6 : 1)} />
      ))}

      {/* panneau de la règle, horloge, enseignes */}
      <group>
        <mesh position={[PANNEAU[0], PAN_HAUT + 1.85, PANNEAU[2] + 0.06]} renderOrder={2}>
          <planeGeometry args={[4.8, 3.6]} />
          <meshBasicMaterial map={texPanneau()} color={new THREE.Color(Math.min(1.3, tExtL[0] * 0.85), Math.min(1.3, tExtL[1] * 0.85), Math.min(1.3, tExtL[2] * 0.85))} toneMapped={false} />
        </mesh>
        <Lueur p={[PANNEAU[0], PAN_HAUT + 1.85, PANNEAU[2] + 1.2]} s={9} c="#FFE2A8" o={0.22 * lampe} />
        <mesh position={HORLOGE} renderOrder={2}>
          <planeGeometry args={[4.6, 4.6]} />
          <meshBasicMaterial map={texHorloge()} transparent color={new THREE.Color(tExtL[0], tExtL[1], tExtL[2])} toneMapped={false} />
        </mesh>
        <mesh position={ENSEIGNE_MAIRIE} renderOrder={2}>
          <planeGeometry args={[7, 2.2]} />
          <meshBasicMaterial map={texEnseigne("MAIRIE", "#2E3A56", "#F2E6C4")} color={new THREE.Color(Math.min(1.1, tExt[0] * 1.2), Math.min(1.1, tExt[1] * 1.2), Math.min(1.1, tExt[2] * 1.2))} toneMapped={false} />
        </mesh>
        <mesh position={ENSEIGNE_CAFE} renderOrder={2}>
          <planeGeometry args={[6, 1.9]} />
          <meshBasicMaterial map={texEnseigne("CAFÉ · FERMÉ", "#7A3E3E", "#F7E9C9", 640, 200)} color={new THREE.Color(Math.min(1.1, tExt[0] * 1.2), Math.min(1.1, tExt[1] * 1.2), Math.min(1.1, tExt[2] * 1.2))} toneMapped={false} />
        </mesh>
      </group>

      {/* feuilles mortes au sol, ombre marquée de la statue */}
      <FeuillesSol tas={d.tas} n={nbTas(T, ev, d.tas.length)} t={tExt} />
      {dansPlace && (
        <>
          <Ombre x={-2.4} z={-2.6} r={4.6} o={0.38} y={0.34} etire={1.5} angle={0.6} />
          <Ombre x={-4.2} z={-4.8} r={3.0} o={0.22} y={0.13} etire={1.9} angle={0.6} />
        </>
      )}

      {/* la STATUE */}
      {dansPlace && <Statue rig={rig} T={T} teinte={ambSt} cle={cleSt} />}

      {/* poussière de pierre : paupière (« apprend »), doigt qui se referme, lèvres qui bougent */}
      {dansPlace && (
        <>
          <Grains T={T} t0={ev.apprend - 0.25} t1={ev.apprend + 1.1} p={pts.paupiereG} n={26} vie={1.5} etale={0.06} taille={0.11} dir={[0, 0, 0.1]} />
          <Grains T={T} t0={ev.doigtA} t1={ev.doigtB + 0.5} p={pts.boutIndexG} n={34} vie={1.3} etale={0.14} taille={0.13} />
          <Grains T={T} t0={ev.teteA} t1={ev.teteA + 1.5} p={[pts.tete[0], pts.tete[1] + 0.6, pts.tete[2]]} n={22} vie={1.4} etale={0.5} taille={0.1} />
          <Grains T={T} t0={ev.levres - 0.1} t1={ev.levres + 3.5} p={pts.bouche} n={64} vie={1.0} etale={0.1} taille={0.09} dir={[0, 0, 0.35]} />
          <Grains T={T} t0={ev.mamanM - 0.1} t1={ev.mamanM + 1.4} p={pts.bouche} n={26} vie={1.0} etale={0.12} taille={0.1} dir={[0, 0, 0.4]} />
          <Grains T={T} t0={ev.agenA} t1={ev.agenB + 0.3} p={[pts.genouBas[0], 2.6, 1.6]} n={50} vie={1.2} etale={3} taille={0.14} couleur="#CFD8D2" />
        </>
      )}
      {/* voix dorée : grains d'or qui montent de la poitrine, lueur sur le sol et sur ce qui l'entoure */}
      {dansPlace && lueur > 0.02 && (
        <>
          <GrainsOr T={T} p={gLoc} o={lueur * (parle || T > ev.s10 ? 1 : 0.6)} n={50} r={2.6} />
          <Lueur p={[gLoc[0], gLoc[1], gLoc[2] + 0.6]} s={16 * lueur + 2} c="#FFC24A" o={0.32 * lueur} />
          <Tache p={[0, 0.36, 3.2]} s={[18, 18]} c="#FFC24A" o={0.28 * lueur} />
        </>
      )}

      {/* feuilles qui tombent (les platanes d'or), autour de ce qu'on regarde */}
      {dansPlace && (
        <FeuillesChute
          T={T}
          centre={[mel(cam[0], e.cam.look[0], 0.55), 7, mel(cam[2], e.cam.look[2], 0.55)]}
          demi={[15, 7, 15]}
          n={74}
          vent={souvenir > 0.5 ? 0.4 : 1.3}
          couleur={souvenir > 0.5 ? "#FFD27A" : "#E89A30"}
          opacite={0.95}
        />
      )}
      {dansPlace && <Poussiere T={T} centre={[cam[0], 5, cam[2] - 4]} demi={[16, 5, 16]} n={50} opacite={0.38 + 0.2 * nuit} couleur="#FFE9C0" taille={0.1} />}
      {arbres.map((c, i) => (
        <Lueur key={i} p={[c[0], c[1] - 1.5, c[2]]} s={13} c={souvenir > 0.5 ? "#FFD27A" : "#F2B24A"} o={0.12 + 0.05 * lampe} />
      ))}

      {/* étreinte : feuilles d'or qui tournent, lavande qui flotte */}
      {dansPlace && T >= ev.embA - 0.1 && T < ev.s10 + 4 && (
        <FeuillesSpirale T={T} t0={ev.embA - 0.1} centre={[0, 0.4, 3.9]} rayon={3.4} n={54} opacite={Math.min(1, sm((T - ev.embA) / 0.4)) * (1 - 0.7 * sm((T - ev.s10 - 0.5) / 2.5))} />
      )}
      {dansPlace && T >= ev.lavande - 0.2 && (
        <>
          <Lueur p={[0, 3.4, 3.9]} s={16} c="#B79DE8" o={0.5 * sm((T - ev.lavande + 0.2) / 0.5) * (1 - 0.5 * sm((T - ev.s10) / 1.5))} />
          <Lueur p={[0.4, 4.4, 3.4]} s={7} c="#D9C8FF" o={0.55 * sm((T - ev.lavande + 0.2) / 0.5)} />
        </>
      )}

      {/* ====== SOUVENIR : la salle du conseil, le parchemin « RÈGLE N°3 » et son sceau */}
      {(dedans || T >= ev.regle7 - 0.3) && (
        <>
          {zones.donnees.lampesM.map((l, i) => (
            <Lueur key={`lm${i}`} p={l} s={dedans ? 12 : 8} c="#FFD79A" o={0.5} />
          ))}
          <Tache p={ma(0, 0.2, -2)} s={[26, 20]} c="#FFE2B0" o={0.2} />
          {[-6.8, 6.8].map((x) => (
            <Faisceau key={x} p={ma(x, 6.4, -9.5)} dir={[x > 0 ? -0.25 : 0.25, -0.55, 1]} long={17} rayon={3.4} c="#FFDCA0" o={0.075} />
          ))}
          <Poussiere T={T} centre={ma(0, 5, -3)} demi={[11, 4, 7]} n={80} opacite={0.55} couleur="#FFE9BE" taille={0.1} />
          {dansConseil && mereM && (
            <group position={[mereM.p[0], mereM.p[1] + 3.0, mereM.p[2] + 0.95]} rotation={[-0.06, 0, 0]}>
              <Parchemin l={1.9} h={2.5} t={tInt} sceau={sceau} />
              <Lueur p={[0, 0, 0.4]} s={6} c="#FFE9B0" o={0.2 + 0.4 * Math.max(0, 1 - (T - ev.voter - 0.25) / 0.6) * (T >= ev.voter + 0.25 ? 1 : 0)} />
            </group>
          )}
        </>
      )}

      <Foule liste={liste} frame={frame} T={T} teinte={teinteDe} />
    </>
  );
};
void [PIX, P_STATUE, MA, BUREAU_MAIRIE, MERE_MAIRIE, Statue];
