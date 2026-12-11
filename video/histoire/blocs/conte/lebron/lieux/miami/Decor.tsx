/**
 * Lieu « miami » (vidéo LeBron, 2010-2013) — décor dynamique. Un seul ensemble est dessiné à la fois, selon l'instant :
 *   STUDIO (mur d'écran « 8 JUILLET 2010 » → « THE DECISION » → panneau bordeaux qui bascule en noir et rouge), RUE de Cleveland la nuit
 *   (vitrine de télévisions, maillot bordeaux générique qui brûle dans un baril : flammes stylisées, étincelles, fumée),
 *   VILLE de Miami la nuit (océan, palmiers, hôtels Art déco aux néons roses / turquoise, arène du front de mer, chaussée ; extinction finale),
 *   ARÈNE noir et rouge (tunnel et fumée, tableau, foule, ballon, journaux illisibles, banc dans la salle vide, confettis, coupes, statuettes).
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import {
  ARENE_V, BARIL, TZ, CHAUSSEE_X0, CHAUSSEE_Z, ECRAN, OR, OS, OV, PIEDESTAUX, PX, PY, TABLEAU, VITRINE_X, CAMERAS,
  construireArene, construireCoupe, construireFoule, construirePiedestaux, construirePodium, construireRue, construireStatuette, construireStudio, construireTropheeFinales, construireVille,
  type EtatFoule,
} from "./monde";
import { dessinerMur, dessinerTableau, texEcranTV, texEtat, texFeu, texJournal, texPlaque } from "./toile";
import { CielDeg, PointsFn, Persos, alea, k01, texCielDeg, type Retouche } from "./outils";
import { balle, choix, etatMur, etatTableau, RB } from "./jeu";

type Ev = Record<string, number>;
const PI = Math.PI;
const memo = new Map<string, unknown>();
function une<T>(cle: string, f: () => T): T {
  if (!memo.has(cle)) memo.set(cle, f());
  return memo.get(cle) as T;
}
const cFoule = new Map<EtatFoule, THREE.BufferGeometry[]>();
const foule = (e: EtatFoule) => {
  let g = cFoule.get(e);
  if (!g) cFoule.set(e, (g = construireFoule(e)));
  return g;
};
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];
const mix = (a: Teinte, b: Teinte, k: number): Teinte => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** Ensemble dessiné à l'instant T. */
export function ensemble(T: number, ev: Ev): "studio" | "rue" | "ville" | "arene" {
  if (T < ev.miami_rue) return "studio";
  if (T < ev.miami_ville) return "rue";
  if (T < ev.miami_trio || T >= ev.miami_nuit) return "ville";
  return "arene";
}

// ------------------------------------------------------------------ ballon, filet, confettis
const texBalle = () =>
  une("balle-m", () => {
    const cv = document.createElement("canvas");
    cv.width = 128;
    cv.height = 64;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#E9701C";
    c.fillRect(0, 0, 128, 64);
    c.strokeStyle = "#1A0E08";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 32);
    c.lineTo(128, 32);
    c.moveTo(32, 0);
    c.lineTo(32, 64);
    c.moveTo(96, 0);
    c.lineTo(96, 64);
    c.stroke();
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
const Ballon: React.FC<{ p: V3; spin: number }> = ({ p, spin }) => (
  <mesh position={p} rotation={[spin * 0.7, spin * 0.3, spin]}>
    <sphereGeometry args={[RB * 1.08, 14, 10]} />
    <meshBasicMaterial map={texBalle()} />
  </mesh>
);
const Filet: React.FC<{ x: number; T: number; tf: number }> = ({ x, T, tf }) => {
  const tau = T - tf;
  const sw = tau > 0 && tau < 1.0 ? Math.sin(tau * 16) * Math.exp(-tau * 3.4) * 0.3 : 0;
  return (
    <group position={[x, PY - 0.55, 0]} scale={[1 + sw * 0.5, 1 + sw * 0.9, 1 + sw * 0.5]}>
      <mesh>
        <cylinderGeometry args={[0.52, 0.3, 1.1, 10, 3, true]} />
        <meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.8} />
      </mesh>
    </group>
  );
};
const COUL_CONF = ["#E2262E", "#1A1A1E", "#F2C230", "#FFFFFF", "#B01C24"];
const Confettis: React.FC<{ T: number; t0: number; n: number; coul: string; idx: number; c?: V3; L?: number }> = ({ T, t0, n, coul, idx, c = [0, 0, 0], L = 1 }) => (
  <PointsFn n={n} T={T} taille={0.75} couleur={coul} opacite={0.95} additif={false} fn={(i, t, o) => {
    const s = i + idx * 997;
    const dt = t - t0 - alea(s * 3.3) * 0.8;
    if (dt < 0) return false;
    const y = 15 + alea(s * 2.7) * 18 - dt * (2.4 + alea(s * 1.9) * 2.4);
    if (y < -1) return false;
    o[0] = c[0] + (-22 + alea(s * 7.1) * 44) * L + Math.sin(dt * (1.2 + alea(s) * 1.5) + s) * 1.3;
    o[2] = c[2] + (-13 + alea(s * 5.3) * 26) * L + Math.cos(dt * 1.1 + s * 1.7) * 1.1;
    o[1] = Math.max(0.08, y);
    return true;
  }} />
);
const Objet: React.FC<{ g: THREE.BufferGeometry; t?: Teinte }> = ({ g, t = [1.15, 1.08, 0.92] }) => <Zone g={g} t={t} />;
/** objet tenu bras levé : construit vers +y, retourné pour pointer vers le ciel (repère de la main : y vers le bas) */
const EnMainLevee: React.FC<{ g: THREE.BufferGeometry; dy: number; s?: number }> = ({ g, dy, s = 1 }) => (
  <group position={[0, dy, 0]} rotation={[PI, 0, 0]} scale={s}>
    <Objet g={g} />
  </group>
);

// ------------------------------------------------------------------ STUDIO
const Studio: React.FC<{ T: number; ev: Ev }> = ({ T, ev }) => {
  const z = une("studio", construireStudio);
  const mur = etatMur(T, ev);
  const tex = texEtat("mur-studio", 1024, 460, `${mur.mode}-${Math.round(mur.k * 20)}`, (c, w, h) => dessinerMur(c, w, h, mur));
  const rouge = mur.mode === "rouge" ? mur.k : 0;
  return (
    <group position={OS}>
      <Zone g={z.sol} t={[0.9, 0.95, 1.1]} />
      <Zone g={z.decor} t={[1, 1, 1.05]} />
      <Zone g={z.lumineux} t={[1.15, 1.15, 1.15]} />
      <mesh position={[0, ECRAN.y, ECRAN.z]}>
        <planeGeometry args={[ECRAN.w, ECRAN.h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <Lueur p={[0, ECRAN.y, ECRAN.z + 0.5]} s={22} c={rouge > 0.5 ? "#E2262E" : mur.mode === "bordeaux" ? "#7A2434" : "#3D7BE0"} o={0.16} />
      {/* rampe : projecteurs et faisceaux chauds sur l'estrade */}
      {[-5.2, 0, 5.2].map((x, i) => (
        <group key={i}>
          <Lueur p={[x, 10.4, 6]} s={2.6} c="#FFF2D8" o={0.85} />
          <Faisceau p={[x, 10.4, 6]} dir={[-x * 0.05, -1, -0.55]} long={13} rayon={3.2} c="#FFE6C0" o={0.05} />
        </group>
      ))}
      <Tache p={[0, 0.34, 0.4]} s={[11, 9]} c="#FFE2B8" o={0.3} />
      <Tache p={[0, 0.02, 7]} s={[26, 14]} c="#2A5AB8" o={0.14} />
      {CAMERAS.map(([x, zz], i) => <Lueur key={i} p={[x, 1.38, zz + 0.7]} s={0.7} c="#6FB2FF" o={0.45} />)}
      {/* lumière rouge du plateau quand le panneau bascule */}
      {rouge > 0.01 && <Tache p={[0, 0.34, -2]} s={[16, 8]} c="#E2262E" o={0.18 * rouge} />}
    </group>
  );
};

// ------------------------------------------------------------------ RUE (Cleveland, nuit) : vitrine, feu
const Feu: React.FC<{ T: number; k: number }> = ({ T, k }) => {
  const tf = texFeu();
  const n = 7;
  return (
    <group position={[BARIL[0], 1.38, BARIL[2]]}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 2 * PI + T * 0.6;
        const r = 0.22 + 0.12 * alea(i);
        const h = (0.9 + 0.8 * alea(i * 3.1) + 0.25 * Math.sin(T * (9 + i) + i)) * (0.45 + 0.75 * k);
        return (
          <sprite key={i} position={[Math.cos(a) * r, h / 2, Math.sin(a) * r]} scale={[0.6 + 0.35 * k, h, 1]}>
            <spriteMaterial map={tf} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
      <Lueur p={[0, 0.6, 0]} s={4 + 3 * k} c="#FF8A2A" o={0.55} />
      {/* étincelles */}
      <PointsFn n={40} T={T} taille={0.12} couleur="#FFC46A" opacite={0.95} fn={(i, t, o) => {
        const per = 1.2 + alea(i) * 0.9;
        const u = ((t + alea(i * 7) * 5) % per) / per;
        o[0] = Math.sin(i * 2.1 + u * 3) * (0.3 + u * 0.9);
        o[2] = Math.cos(i * 1.3 + u * 2) * (0.3 + u * 0.9);
        o[1] = 0.3 + u * (2.5 + alea(i * 3) * 2);
        return u < 0.9 && i < 14 + 26 * k;
      }} />
      {/* fumée */}
      <PointsFn n={18} T={T} taille={1.8} couleur="#4A4446" opacite={0.32} additif={false} fn={(i, t, o) => {
        const per = 3.2;
        const u = ((t + i * 0.37) % per) / per;
        o[0] = Math.sin(i * 1.7 + u * 2) * (0.3 + u * 1.4) + u * 1.2;
        o[2] = Math.cos(i * 2.3) * (0.2 + u);
        o[1] = 1.6 + u * 6;
        return true;
      }} />
    </group>
  );
};
/** maillot générique bordeaux (débardeur sans numéro ni inscription), accroché au bord du baril, qui noircit en brûlant */
const Maillot: React.FC<{ k: number }> = ({ k }) => {
  const c = new THREE.Color("#7A2434").lerp(new THREE.Color("#1A0C0C"), Math.min(1, k * 0.9));
  const bord = new THREE.Color("#E8B84A").lerp(new THREE.Color("#2A1A10"), Math.min(1, k));
  return (
    <group position={[BARIL[0] + 0.15, 1.42, BARIL[2] + 0.5]} rotation={[0.5, 0.25, 0.08]}>
      <mesh position={[0, -0.45, 0]}>
        <boxGeometry args={[0.95, 0.95, 0.05]} />
        <meshBasicMaterial color={c} />
      </mesh>
      {[-0.32, 0.32].map((x) => (
        <mesh key={x} position={[x, 0.12, 0]}>
          <boxGeometry args={[0.22, 0.22, 0.05]} />
          <meshBasicMaterial color={c} />
        </mesh>
      ))}
      <mesh position={[0, -0.93, 0.03]}>
        <boxGeometry args={[0.95, 0.06, 0.02]} />
        <meshBasicMaterial color={bord} />
      </mesh>
      <mesh position={[0, 0.0, 0.03]}>
        <boxGeometry args={[0.36, 0.06, 0.02]} />
        <meshBasicMaterial color={bord} />
      </mesh>
    </group>
  );
};
const Rue: React.FC<{ T: number; ev: Ev }> = ({ T, ev }) => {
  const z = une("rue", construireRue);
  const tv = texEcranTV();
  const feu = T >= ev.miami_feu;
  const kf = k01(T, ev.miami_brule - 0.2, ev.miami_brule + 1.4);
  const scint = 0.85 + 0.15 * Math.sin(T * 13) * Math.sin(T * 5.3);
  return (
    <group position={OR}>
      <Zone g={z.sol} t={[0.62, 0.64, 0.78]} />
      <Zone g={z.facades} t={[0.6, 0.6, 0.74]} />
      <Zone g={z.lumineux} t={[1.1, 1.1, 1.1]} />
      {/* écrans de la vitrine (silhouettes génériques) */}
      {[[-2.2, 1.0], [0, 1.0], [2.2, 1.0], [-1.1, 2.2], [1.1, 2.2]].map(([x, y], i) => (
        <mesh key={i} position={[VITRINE_X + x, y + 0.55, -6.18]}>
          <planeGeometry args={[1.7, 0.95]} />
          <meshBasicMaterial map={tv} color={new THREE.Color(scint, scint, scint)} toneMapped={false} />
        </mesh>
      ))}
      <Lueur p={[VITRINE_X, 1.9, -5.4]} s={9} c="#4A8AFF" o={0.32 * scint} />
      <Tache p={[VITRINE_X, 0.2, -4.6]} s={[8, 4.5]} c="#4A8AFF" o={0.3} />
      {Array.from({ length: 10 }, (_, i) => -67.5 + i * 15).flatMap((x) =>
        [-4.0, 7.6].map((zz) => (
          <group key={`${x}${zz}`}>
            <Lueur p={[x, 6.15, zz < 0 ? zz + 0.9 : zz - 1.2]} s={2.4} c="#FFC060" o={0.8} />
            <Tache p={[x, 0.2, zz < 0 ? zz + 0.9 : zz - 1.2]} s={[9, 9]} c="#FFB050" o={0.2} />
          </group>
        )),
      )}
      {/* sol mouillé : reflets */}
      <Tache p={[0, 0.02, 1.4]} s={[60, 5]} c="#FFB050" o={0.06} />
      {feu && (
        <>
          <Maillot k={kf} />
          <Feu T={T} k={kf} />
          <Tache p={[BARIL[0], 0.2, BARIL[2]]} s={[10, 10]} c="#FF7A20" o={0.3 + 0.15 * kf} />
        </>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ VILLE (Miami, nuit)
const Ville: React.FC<{ T: number; ev: Ev; cam: V3 }> = ({ T, ev, cam }) => {
  const z = une("ville", construireVille);
  const fin = T >= ev.miami_nuit;
  const offA = fin ? k01(T, ev.miami_eteint, ev.miami_eteint + 0.5) : 0;
  const offN = fin ? k01(T, ev.miami_neons, ev.miami_neons + 1.0) : 0;
  const flick = 0.92 + 0.08 * Math.sin(T * 17) * Math.sin(T * 7.7);
  const neon = (1 - offN) * flick;
  const tc = ev.miami_nuit + 0.8;
  const xv = CHAUSSEE_X0 - 4 + Math.max(0, T - tc) * 12;
  const ciel = texCielDeg("miami-nuit", ["#0A0820", "#1E1040", "#5A1E5E", "#B4407A"]);
  return (
    <>
      <CielDeg cam={cam} tex={ciel} />
      <group position={OV}>
        {/* étoiles et lune */}
        <PointsFn n={160} T={T} taille={1.6} couleur="#FFFFFF" opacite={0.85} fn={(i, _t, o) => {
          const u = alea(i * 1.3) * PI * 2;
          const v = 0.12 + alea(i * 2.9) * 0.8;
          o[0] = Math.cos(u) * 380 * Math.cos(v) + 50;
          o[2] = Math.sin(u) * 380 * Math.cos(v);
          o[1] = 380 * Math.sin(v);
          return true;
        }} />
        <Lueur p={[140, 120, 300]} s={36} c="#FFF4E0" o={0.9} />
        <Lueur p={[140, 120, 300]} s={110} c="#FFB0D0" o={0.12} />
        <Tache p={[90, -0.15, 160]} s={[30, 260]} c="#FFE6C8" o={0.12} />
        <Zone g={z.sol} t={[0.7, 0.72, 0.9]} />
        <Zone g={z.batiments} t={[0.72, 0.66, 0.86]} />
        <Zone g={z.fenetres} t={mul([1.05, 1.0, 1.0], 1 - 0.75 * offN)} />
        <Zone g={z.neons} t={[1.25 * neon + 0.15 * (1 - neon), 1.25 * neon + 0.15 * (1 - neon), 1.25 * neon + 0.15 * (1 - neon)]} />
        <Zone g={z.arene} t={[0.75, 0.72, 0.85]} />
        <Zone g={z.areneLum} t={mul([1.2, 1.15, 1.15], 1 - 0.9 * offA)} />
        <Zone g={z.chaussee} t={[0.8, 0.8, 0.9]} />
        {/* lueurs des néons sur la promenade, couronne de l'arène */}
        {neon > 0.05 && Array.from({ length: 16 }, (_, i) => <Tache key={i} p={[-140 + i * 14, 0.1, 5]} s={[12, 8]} c={i % 2 ? "#FF4FB8" : "#2EE6D6"} o={0.22 * neon} />)}
        {Array.from({ length: 12 }, (_, i) => {
          const u = (i / 12) * 2 * PI;
          return <Lueur key={i} p={[ARENE_V[0] + Math.cos(u) * 22.6, 12.7, ARENE_V[2] + Math.sin(u) * 22.6]} s={5} c="#FF3040" o={0.5 * (1 - offA)} />;
        })}
        <Lueur p={[ARENE_V[0], 8, ARENE_V[2]]} s={70} c="#E2262E" o={0.14 * (1 - offA)} />
        {[0, 1, 2].map((i) => (
          <Faisceau key={i} p={[ARENE_V[0] + (i - 1) * 9, 15, ARENE_V[2]]} dir={[Math.sin(T * 0.4 + i * 2) * 0.35, 1, Math.cos(T * 0.3 + i) * 0.3]} long={120} rayon={8} c="#FF7AB0" o={0.05 * (1 - offA)} />
        ))}
        {/* lampadaires de la chaussée */}
        {Array.from({ length: 24 }, (_, i) => <Lueur key={i} p={[CHAUSSEE_X0 - 4 + i * 12, 6, CHAUSSEE_Z + 2.6]} s={3} c="#FFB060" o={0.75} />)}
        {/* la voiture qui part vers le nord (feux arrière rouges, phares) */}
        {fin && T > tc - 0.5 && (
          <group position={[xv, 2.2, CHAUSSEE_Z - 1.4]}>
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[3.6, 0.9, 1.7]} />
              <meshBasicMaterial color="#1A1A22" />
            </mesh>
            <mesh position={[0.2, 1.15, 0]}>
              <boxGeometry args={[2.0, 0.6, 1.5]} />
              <meshBasicMaterial color="#22222C" />
            </mesh>
            <Lueur p={[-1.85, 0.55, 0.55]} s={3.4} c="#FF2020" o={0.95} />
            <Lueur p={[-1.85, 0.55, -0.55]} s={3.4} c="#FF2020" o={0.95} />
            <Lueur p={[-3.5, 0.5, 0]} s={7} c="#FF3030" o={0.25} />
            <Lueur p={[1.9, 0.55, 0]} s={5} c="#FFF2D0" o={0.5} />
          </group>
        )}
        {/* reflets des néons dans l'eau */}
        {neon > 0.05 && <Tache p={[-30, -0.15, 30]} s={[220, 18]} c="#FF4FB8" o={0.06 * neon} />}
      </group>
    </>
  );
};

// ------------------------------------------------------------------ ARÈNE
type Humeur = { clair: number; foule: EtatFoule | null; teinte: Teinte; spots: number; chaud: number };
function humeur(T: number, ev: Ev): Humeur {
  const B: Teinte = [1.08, 0.98, 0.96];
  const FROID: Teinte = [0.86, 0.92, 1.12];
  const CHAUD: Teinte = [1.16, 1.0, 0.86];
  if (T < ev.miami_saison) {
    const k = k01(T, ev.miami_lumiere - 0.2, ev.miami_lumiere + 0.6);
    return { clair: 0.14 + 0.86 * k, foule: k > 0.5 ? "bras" : "debout", teinte: B, spots: k, chaud: 0 };
  }
  if (T < ev.miami_2011) {
    const k = k01(T, ev.miami_tir1 + 0.5, ev.miami_tir1 + 1.6);
    return { clair: 1 - 0.15 * k, foule: "debout", teinte: mix(B, FROID, k), spots: 1, chaud: 0 };
  }
  if (T < ev.miami_critiques) return { clair: 0.62, foule: "assis", teinte: FROID, spots: 0.6, chaud: 0 };
  if (T < ev.miami_vide) return { clair: 0.07, foule: "assis", teinte: [0.8, 0.84, 1.0], spots: 0, chaud: 0 };
  if (T < ev.miami_entr) return { clair: 0.13, foule: null, teinte: [0.86, 0.9, 1.05], spots: 0, chaud: 0 };
  if (T < ev.miami_2012) return { clair: 0.34, foule: null, teinte: [0.96, 0.96, 1.0], spots: 0.3, chaud: 0 };
  if (T < ev.miami_2013) return { clair: 1, foule: T < ev.miami_champion ? "debout" : "bras", teinte: T < ev.miami_champion ? B : CHAUD, spots: 1, chaud: k01(T, ev.miami_champion, ev.miami_champion + 0.6) };
  if (T < ev.miami_coupes) return { clair: 1, foule: T < ev.miami_43 ? "debout" : "bras", teinte: T < ev.miami_43 ? B : CHAUD, spots: 1, chaud: k01(T, ev.miami_43, ev.miami_43 + 0.6) };
  if (T < ev.miami_mvp) return { clair: 1, foule: "bras", teinte: CHAUD, spots: 1, chaud: 1 };
  if (T < ev.miami_seul) return { clair: 0.06, foule: null, teinte: [1.0, 0.95, 0.9], spots: 0, chaud: 0 };
  return { clair: 0.1, foule: "assis", teinte: [1.05, 0.95, 0.85], spots: 0, chaud: 0 };
}
const Foule: React.FC<{ etat: EtatFoule; T: number; t: Teinte }> = ({ etat, T, t }) => (
  <>
    {foule(etat).map((geo, i) => {
      const y = etat === "bras" ? 0.32 * Math.abs(Math.sin(T * (3.1 + 0.55 * i) + i * 1.7)) : etat === "debout" ? 0.06 * Math.sin(T * 2.4 + i * 1.7) : 0.02 * Math.sin(T * 1.3 + i);
      return (
        <group key={i} position={[0, y, 0]}>
          <Zone g={geo} t={t} />
        </group>
      );
    })}
  </>
);
const Tableau: React.FC<{ tex: THREE.Texture; k: number }> = ({ tex, k }) => (
  <group position={TABLEAU}>
    {[0, 1, 2, 3].map((i) => (
      <group key={i} rotation={[0, (i * PI) / 2, 0]}>
        <mesh position={[0, 0, 6.03]}>
          <planeGeometry args={[11.8, 5.9]} />
          <meshBasicMaterial map={tex} color={new THREE.Color(k, k, k)} toneMapped={false} fog={false} />
        </mesh>
      </group>
    ))}
  </group>
);
const Plaque: React.FC<{ t: string; p: V3; w?: number }> = ({ t, p, w = 1.0 }) => (
  <mesh position={p}>
    <planeGeometry args={[w, w * 0.375]} />
    <meshBasicMaterial map={texPlaque(t)} toneMapped={false} />
  </mesh>
);
const Journaux: React.FC<{ T: number; t0: number }> = ({ T, t0 }) => (
  <>
    {Array.from({ length: 10 }, (_, i) => {
      const u = (i / 10) * 2 * PI + (T - t0) * (0.35 + alea(i) * 0.2);
      const r = 2.2 + alea(i * 3.1) * 1.2;
      const y = 1.0 + alea(i * 5.3) * 3.8 + 0.25 * Math.sin(T * 1.3 + i);
      const k = k01(T, t0 + i * 0.08, t0 + 0.5 + i * 0.08);
      return (
        <mesh key={i} position={[Math.cos(u) * r, y, Math.sin(u) * r]} rotation={[0.2 * Math.sin(T + i), -u + PI / 2 + 0.3 * Math.sin(i), 0.25 * Math.sin(T * 0.7 + i)]} scale={k}>
          <planeGeometry args={[1.0, 1.32]} />
          <meshBasicMaterial map={texJournal(i)} color="#B8B4AC" side={THREE.DoubleSide} />
        </mesh>
      );
    })}
  </>
);
const Arene: React.FC<{ T: number; ev: Ev; data: DonneesConte }> = ({ T, ev, data }) => {
  const z = une("arene", construireArene);
  const h = humeur(T, ev);
  const tab = etatTableau(T, ev);
  const tex = texEtat("tab-miami", 1024, 512, JSON.stringify(tab, (_k, v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v)), (c, w, hh) => dessinerTableau(c, w, hh, tab));
  const t = mul(h.teinte, h.clair);
  const b = balle(T, ev, data.acteur);
  const trio = T < ev.miami_saison;
  const crit = T >= ev.miami_critiques && T < ev.miami_vide;
  const vide = T >= ev.miami_vide && T < ev.miami_entr;
  const mvp = T >= ev.miami_mvp && T < ev.miami_seul;
  const seul = T >= ev.miami_seul;
  const coupes = T >= ev.miami_coupes && T < ev.miami_mvp;
  const conf = T >= ev.miami_champion && T < ev.miami_2013 ? ev.miami_champion : T >= ev.miami_43 && T < ev.miami_mvp ? ev.miami_43 : null;
  const spots: V3[] = [[-18, 34, -7], [0, 34, 8], [18, 34, -7], [-18, 34, 8], [18, 34, 8], [0, 34, -8]];
  return (
    <>
      <Zone g={z.parquet} t={t} />
      <Zone g={z.lignes} t={t} />
      <Zone g={z.tribunes} t={mul(t, 0.95)} />
      <Zone g={z.coque} t={t} />
      <Zone g={z.structure} t={t} />
      <Zone g={z.lumineux} t={mul([1.15, 1.1, 1.1], 0.3 + 0.7 * Math.max(h.clair, 0.15))} />
      {h.foule && <Foule etat={h.foule} T={T} t={mul(t, 0.92)} />}
      <Tableau tex={tex} k={0.5 + 0.5 * Math.max(h.clair, 0.4)} />
      <Filet x={PX} T={T} tf={b.filet ?? 9999} />
      <Filet x={-PX} T={T} tf={9999} />
      {/* éclairage général */}
      {[-14, 0, 14].flatMap((x) => [-6, 6].map((zz) => <Tache key={`${x}${zz}`} p={[x, 0.05, zz]} s={[19, 15]} c={h.chaud > 0.5 ? "#FFE2B0" : "#FFF0E6"} o={0.1 * h.clair} />))}
      <Tache p={[0, 0.06, 0]} s={[12, 12]} c="#E2262E" o={0.1 * h.clair} />
      {h.spots > 0.01 &&
        spots.map((p, i) => {
          const bal = h.chaud > 0.01 ? Math.sin(T * (0.9 + i * 0.13) + i * 1.7) * 0.35 * h.chaud : 0;
          return (
            <group key={i}>
              <Lueur p={p} s={6} c="#FFF0E0" o={0.75 * h.spots} />
              <Faisceau p={p} dir={[(i % 3 - 1) * 0.06 + bal, -1, bal * 0.6]} long={34} rayon={6} c={h.chaud > 0.5 ? (i % 2 ? "#FFD27A" : "#E2262E") : "#FFE8E0"} o={(0.03 + 0.03 * h.chaud) * h.spots} />
            </group>
          );
        })}
      <Lueur p={TABLEAU} s={30} c="#E2262E" o={0.16 * Math.max(h.clair, 0.3)} />
      {/* tunnel : lumière blanche au fond, fumée, faisceau vers la salle */}
      {trio && (
        <>
          <Lueur p={[-46.5, 2.6, TZ]} s={14} c="#F4F4FF" o={0.9} />
          <Faisceau p={[-46, 2.8, TZ]} dir={[1, -0.06, 0]} long={30} rayon={3.6} c="#F0F0FF" o={0.12} />
          <PointsFn n={60} T={T} taille={3.2} couleur="#C8C4CC" opacite={0.16} additif={false} fn={(i, tt, o) => {
            const per = 5;
            const u = ((tt + alea(i) * per) % per) / per;
            o[0] = -34 + u * 12 + Math.sin(i) * 2;
            o[1] = 0.4 + alea(i * 2.3) * 2.6 + u * 0.8;
            o[2] = TZ + (alea(i * 4.1) - 0.5) * (5 + u * 8);
            return true;
          }} />
          {T > ev.miami_lumiere - 0.1 && <Lueur p={[-24, 4, TZ]} s={30} c="#FFFFFF" o={0.5 * (1 - k01(T, ev.miami_lumiere, ev.miami_lumiere + 0.6))} />}
        </>
      )}
      {/* critiques : journaux illisibles et flashs autour de LeBron, dans le noir */}
      {crit && (
        <>
          <Faisceau p={[0, 30, 0]} dir={[0, -1, 0]} long={30} rayon={4} c="#C8D4FF" o={0.08} />
          <Tache p={[0, 0.07, 0]} s={[7, 7]} c="#C8D4FF" o={0.35} />
          <Journaux T={T} t0={ev.miami_critiques} />
          <PointsFn n={24} T={T} taille={2.2} couleur="#FFFFFF" opacite={1} fn={(i, tt, o) => {
            if (Math.sin(tt * (6 + alea(i) * 6) + alea(i * 3.3) * 40) < 0.9) return false;
            const u = alea(i * 1.7) * PI * 2;
            o[0] = Math.cos(u) * (5 + alea(i) * 4);
            o[2] = Math.sin(u) * (5 + alea(i) * 4);
            o[1] = 1.5 + alea(i * 9.1) * 3;
            return true;
          }} />
        </>
      )}
      {/* salle vide : un seul faisceau sur le banc */}
      {vide && (
        <>
          <Faisceau p={[-9.5, 30, -13]} dir={[0, -1, -0.03]} long={31} rayon={3.4} c="#DDE6FF" o={0.1} />
          <Tache p={[-9.5, 0.06, -13.6]} s={[6, 5]} c="#DDE6FF" o={0.35} />
        </>
      )}
      {/* les deux coupes sur un podium (plaques 2012 et 2013) */}
      {coupes && (
        <>
          <Objet g={une("podium", construirePodium)} t={[1, 1, 1]} />
          {[-1.15, 1.15].map((x) => (
            <group key={x} position={[x, 0.66, 0]} scale={0.85}>
              <Objet g={une("coupe", construireCoupe)} />
            </group>
          ))}
          <Plaque t="2012" p={[-1.15, 0.86, 0.8]} w={0.9} />
          <Plaque t="2013" p={[1.15, 0.86, 0.8]} w={0.9} />
          <Lueur p={[0, 2.4, 0.5]} s={7} c="#FFD27A" o={0.25} />
        </>
      )}
      {/* quatre trophées de la saison : piédestaux rouges, plaques ; le quatrième s'allume */}
      {mvp && (
        <>
          <Objet g={une("piedestaux", construirePiedestaux)} t={[1, 1, 1]} />
          {PIEDESTAUX.map((x, i) => {
            const on = i < 3 ? 1 : k01(T, ev.miami_mvp4, ev.miami_mvp4 + 0.4);
            const k = 0.35 + 0.75 * on;
            return (
              <group key={i}>
                <group position={[x, 1.24, 0]}>
                  <Objet g={une("statuette", construireStatuette)} t={[1.15 * k, 1.08 * k, 0.92 * k]} />
                </group>
                <Plaque t={["2009", "2010", "2012", "2013"][i]} p={[x, 0.66, 0.61]} w={0.95} />
                <Faisceau p={[x, 26, 0.5]} dir={[0, -1, -0.02]} long={26} rayon={1.6} c="#FFE6B0" o={0.1 * on} />
                <Lueur p={[x, 2.1, 0]} s={2.8 + 2 * on} c="#FFD27A" o={0.35 * on} />
                <Tache p={[x, 0.07, 0]} s={[3.5, 3.5]} c="#FFE6B0" o={0.4 * on} />
              </group>
            );
          })}
          {T > ev.miami_mvp4 && T < ev.miami_mvp4 + 0.6 && <Lueur p={[PIEDESTAUX[3], 2.0, 0]} s={8} c="#FFFFFF" o={0.7 * (1 - k01(T, ev.miami_mvp4, ev.miami_mvp4 + 0.6))} />}
        </>
      )}
      {/* seul avec la coupe : faisceau doré, poussière d'or */}
      {seul && (
        <>
          <Faisceau p={[0, 30, 0]} dir={[0, -1, 0]} long={30} rayon={4.5} c="#FFD27A" o={0.12} />
          <Tache p={[0, 0.07, 0]} s={[8, 8]} c="#FFD27A" o={0.4} />
          <PointsFn n={70} T={T} taille={0.16} couleur="#FFE6A0" opacite={0.9} fn={(i, tt, o) => {
            const u = alea(i) * PI * 2 + tt * 0.1;
            const r = alea(i * 3.7) * 3.5;
            o[0] = Math.cos(u) * r;
            o[2] = Math.sin(u) * r;
            o[1] = (alea(i * 5.1) * 9 + tt * 0.25) % 9;
            return true;
          }} />
        </>
      )}
      {(T >= ev.miami_2012 && T < ev.miami_mvp) && (
        <PointsFn n={90} T={T} taille={1.4} couleur="#FFFFFF" opacite={0.95} fn={(i, tt, o) => {
          if (Math.sin(tt * (5 + alea(i) * 7) + alea(i * 3.3) * 40) < 0.94) return false;
          const cote = Math.floor(alea(i * 2.2) * 4);
          const d = 6 + alea(i * 9.1) * 16;
          const s = (alea(i * 1.7) - 0.5) * 2;
          o[0] = cote < 2 ? s * 34 : (cote === 2 ? 1 : -1) * (CXF + d);
          o[2] = cote < 2 ? (cote === 0 ? 1 : -1) * (CZF + d) : s * 22;
          o[1] = 2 + d * 0.65;
          return true;
        }} />
      )}
      {conf !== null && COUL_CONF.map((c, k) => <Confettis key={k} T={T} t0={conf} n={240} coul={c} idx={k} />)}
      {b.visible && (
        <>
          <Ballon p={b.p} spin={b.spin} />
          {b.p[1] < 12 && <Ombre x={b.p[0]} z={b.p[2]} r={0.4} o={0.4} y={0.08} />}
        </>
      )}
    </>
  );
};
const CXF = 22;
const CZF = 11.5;

// ------------------------------------------------------------------ le monde
export const MondeMiami: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const ens = ensemble(T, ev);
  const h = ens === "arene" ? humeur(T, ev) : null;
  const retouche = (id: string, a: Acteur, tt: number): Retouche => {
    const r: Retouche = {};
    const av = data.acteur(id, tt - 0.05);
    const mv = !!av && Math.hypot(av.p[0] - a.p[0], av.p[2] - a.p[2]) > 0.03;
    const c = choix(id, a, tt, ev, mv);
    if (c) {
      if (c.pose) r.pose = c.pose;
      if (c.emotion) r.emotion = c.emotion;
      if (c.dy) r.dy = c.dy;
    }
    if (id === "miami.lbj" && tt >= ev.miami_mvpf && tt < ev.miami_2013) r.mainD = <EnMainLevee g={une("trophee", construireTropheeFinales)} dy={0.32} />;
    if (id === "miami.lbj" && tt >= ev.miami_seul) {
      r.mainD = <EnMainLevee g={une("coupe", construireCoupe)} dy={0.4} s={0.85} />;
      r.halo = ["#FFD27A", 6, 0.2];
    }
    return r;
  };
  const teinte = (p: V3): Teinte => {
    if (ens === "studio") return [1.04, 1.0, 0.98];
    if (ens === "rue") {
      // près du baril : lumière orangée ; ailleurs : réverbères et vitrine bleutée
      const d = Math.hypot(p[0] - (OR[0] + BARIL[0]), p[2] - (OR[2] + BARIL[2]));
      return T >= ev.miami_feu && d < 8 ? [0.95 + 0.2 * (1 - d / 8), 0.72, 0.6] : [0.66, 0.7, 0.88];
    }
    if (!h) return [1, 1, 1];
    // silhouettes à contre-jour dans le tunnel
    const tun = T < ev.miami_saison ? 0.22 + 0.78 * Math.max(0, Math.min(1, (p[0] + 30) / 6)) : 1;
    const base = T >= ev.miami_critiques && T < ev.miami_entr ? 0.72 : T >= ev.miami_seul ? 0.95 : Math.max(0.55, h.clair);
    return mul(h.teinte, base * tun);
  };
  return (
    <>
      {ens === "studio" && <Studio T={T} ev={ev} />}
      {ens === "rue" && <Rue T={T} ev={ev} />}
      {ens === "ville" && <Ville T={T} ev={ev} cam={e.cam.pos} />}
      {ens === "arene" && <Arene T={T} ev={ev} data={data} />}
      {ens !== "ville" && <Persos lieu="miami" data={data} T={T} frame={frame} cam={e.cam.pos} teinte={teinte} retouche={retouche} />}
    </>
  );
};
export const cielMiami = (e?: EtatConte) => e?.ciel ?? "#0A0820";
