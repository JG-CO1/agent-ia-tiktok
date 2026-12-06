/**
 * Lieu « maison » (règle n°9) — décor dynamique : ciel de nuit (lune voilée, étoiles), brume de rue, halos des fenêtres de la maison familiale (cuisine, étage), lampes éteintes,
 * silhouettes qui dînent derrière les rideaux, silhouette de l'étage, porte qui s'ouvre, cuisine éclairée par la lampe (halos, faisceau, poussière, vapeur de la tasse),
 * lettre sur la table (enveloppe puis lettre dépliée), calendrier, horloge, dessins sur le réfrigérateur, narrateur et gardien (veste, trousseau de clés, lanterne).
 * La lumière devient plus chaude à mesure que la scène avance (ev.chaud) ; aucune lumière réelle : teintes de zones, sprites et plans additifs.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, Bloc, melPose, poseDebout, type Pose, type Teinte } from "../../../../avatar";
import { cadran, halo, type Emotion } from "../../../../textures";
import { Ciel, Faisceau, Lueur, OBJETS, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Nuage } from "../../../faimmemoire/objets";
import { Carnet } from "../../objets-communs";
import { poseLanterne } from "../../../poses";
import { entre, lisse, mel } from "../../../../maths";
import { construireMaison, alea } from "./monde";
import { CALENDRIER, CHAISES, FEN_CUI, FEN_ETAGE, HORLOGE, LAMPE, LETTRE, PORTE, TABLE, TASSE, ASSIETTE_A, ASSIETTE_B, CUI } from "./repere";
import { texCalendrier, texDessin, texEnveloppe, texLettre } from "./toile";
import { SC } from "./persos";

const PI = Math.PI;
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });
const dans = (T: number, a: number, b: number) => T >= a && T < b;
const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));

/** Teinte des avatars selon l'endroit : rue de nuit (bleutée), cuisine (miel). */
function teinteAvatar(p: V3, chaud: number): Teinte {
  if (p[0] < -12.9) return [mel(1.12, 1.3, chaud), mel(0.98, 1.06, chaud), mel(0.82, 0.78, chaud)];
  const k = lisse(entre(p[0], -10, -13)); // seuil : bascule vers la chaleur
  return [mel(0.66, 1.1, k), mel(0.7, 0.98, k), mel(1.0, 0.82, k)];
}

// ------------------------------------------------------------------ Objets locaux
const Trousseau: React.FC<{ T: number }> = ({ T }) => {
  const sw = Math.sin(T * 5) * 0.12;
  return (
    <group rotation={[sw, 0, sw * 0.6]}>
      <Bloc p={[0, -0.1, 0]} s={[0.3, 0.06, 0.3]} c="#8A8F9C" />
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[Math.cos(i * 1.6) * 0.14, -0.2, Math.sin(i * 1.6) * 0.14]} rotation={[0, i, Math.sin(T * 6 + i) * 0.12]}>
          <Bloc p={[0, -0.18, 0]} s={[0.05, 0.4, 0.04]} c="#C9B27A" />
          <Bloc p={[0, -0.4, 0.04]} s={[0.05, 0.1, 0.1]} c="#C9B27A" />
        </group>
      ))}
    </group>
  );
};

const Assiette: React.FC<{ p: V3; t: Teinte; rot?: number }> = ({ p, t, rot = 0 }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.03, 0]}>
      <cylinderGeometry args={[0.78, 0.55, 0.07, 18]} />
      <meshBasicMaterial color={new THREE.Color(0.92 * t[0], 0.88 * t[1], 0.78 * t[2])} />
    </mesh>
    <mesh position={[0, 0.075, 0]}>
      <cylinderGeometry args={[0.52, 0.5, 0.02, 18]} />
      <meshBasicMaterial color={new THREE.Color(1.0 * t[0], 0.96 * t[1], 0.86 * t[2])} />
    </mesh>
    <mesh position={[0, 0.088, 0]}>
      <ringGeometry args={[0.53, 0.58, 24]} />
      <meshBasicMaterial color={new THREE.Color(0.55 * t[0], 0.62 * t[1], 0.8 * t[2])} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

const Tasse: React.FC<{ p: V3; T: number; t: Teinte; vapeur: boolean }> = ({ p, T, t, vapeur }) => (
  <group position={p}>
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.36, 0.28, 0.6, 14]} />
      <meshBasicMaterial color={new THREE.Color(0.55 * t[0], 0.7 * t[1], 0.92 * t[2])} />
    </mesh>
    <mesh position={[0, 0.58, 0]}>
      <cylinderGeometry args={[0.3, 0.3, 0.04, 14]} />
      <meshBasicMaterial color={new THREE.Color(0.35 * t[0], 0.2 * t[1], 0.12 * t[2])} />
    </mesh>
    <Bloc p={[0.42, 0.3, 0]} s={[0.1, 0.34, 0.1]} c="#8DB0E8" t={t} />
    <Bloc p={[0.36, 0.44, 0]} s={[0.16, 0.08, 0.1]} c="#8DB0E8" t={t} />
    {vapeur && (
      <Nuage
        n={9}
        T={T}
        taille={0.34}
        couleur="#FFF2D8"
        opacite={0.38}
        additif={false}
        fn={(i, tt, o) => {
          const f = (tt * 0.32 + alea(i * 3)) % 1;
          o[0] = p[0] + Math.sin(f * 5 + i) * 0.14;
          o[1] = p[1] + 0.7 + f * 1.5;
          o[2] = p[2] + Math.cos(f * 4 + i) * 0.12;
          return true;
        }}
      />
    )}
  </group>
);

/** Silhouette sombre assise à la table (aplats presque noirs, pas de visage) : bras qui bougent à peine. */
const SilDiner: React.FC<{ p: V3; ry: number; T: number; phase: number; o: number; taille?: number }> = ({ p, ry, T, phase, o, taille = 0.9 }) => {
  if (o < 0.02) return null;
  const bob = Math.sin(T * 1.7 + phase) * 0.04;
  const fourchette = Math.max(0, Math.sin(T * 1.3 + phase * 2)) * 0.5;
  const c = "#06070C";
  return (
    <group position={p} rotation={[0, ry, 0]} scale={taille}>
      <Bloc p={[0, 0.9, 0]} s={[0.9, 0.5, 0.95]} c={c} brut opacite={o} />
      <Bloc p={[0, 1.65 + bob, 0]} s={[0.95, 1.2, 0.5]} c={c} brut opacite={o} />
      <Bloc p={[0, 2.55 + bob, 0]} s={[0.78, 0.78, 0.78]} c={c} brut opacite={o} />
      <group position={[0.58, 2.1 + bob, 0.1]} rotation={[-0.9 - fourchette, 0, 0]}>
        <Bloc p={[0, -0.3, 0.2]} s={[0.36, 0.9, 0.36]} c={c} brut opacite={o} />
      </group>
      <group position={[-0.58, 2.1 + bob, 0.1]} rotation={[-0.7, 0, 0]}>
        <Bloc p={[0, -0.3, 0.2]} s={[0.36, 0.9, 0.36]} c={c} brut opacite={o} />
      </group>
    </group>
  );
};

/** Porte d'entrée : battant rouge sombre à panneaux, poignée en laiton ; charnière côté +z, s'ouvre vers l'intérieur. */
const Porte: React.FC<{ ang: number; t: Teinte }> = ({ ang, t }) => {
  const w = PORTE.demi * 2 + 0.1;
  const h = PORTE.h - 0.05;
  return (
    <group position={[-12.62, 0.02, PORTE.charniere]} rotation={[0, ang, 0]}>
      <Bloc p={[0, h / 2, -w / 2]} s={[0.28, h, w]} c="#6E2F2A" t={t} />
      <Bloc p={[0.16, h * 0.7, -w / 2]} s={[0.06, h * 0.34, w * 0.62]} c="#5A2420" t={t} />
      <Bloc p={[0.16, h * 0.3, -w / 2]} s={[0.06, h * 0.34, w * 0.62]} c="#5A2420" t={t} />
      <Bloc p={[0.22, h * 0.52, -w + 0.35]} s={[0.1, 0.16, 0.34]} c="#C9A24A" t={t} />
      <Bloc p={[-0.16, h * 0.52, -w + 0.35]} s={[0.1, 0.16, 0.34]} c="#C9A24A" t={t} />
    </group>
  );
};

const Calendrier: React.FC<{ t: Teinte }> = ({ t }) => (
  <group position={[CALENDRIER[0] + 0.06, CALENDRIER[1], CALENDRIER[2]]} rotation={[0, PI / 2, 0]}>
    <Bloc p={[0, 0, -0.04]} s={[1.98, 2.7, 0.06]} c="#EFE6D2" t={t} />
    <mesh position={[0, 0, 0.0]}>
      <planeGeometry args={[1.9, 2.62]} />
      <meshBasicMaterial map={texCalendrier()} color={new THREE.Color(t[0], t[1], t[2])} />
    </mesh>
  </group>
);

const Horloge: React.FC<{ T: number; t: Teinte }> = ({ T, t }) => {
  const sec = Math.floor(T) * (PI / 30);
  const min = (Math.floor(T / 60) + 22) * (PI / 30) + (T % 60) * 0.0005;
  const hr = -PI * 0.78 + min / 12;
  return (
    <group position={[HORLOGE[0] + 0.08, HORLOGE[1], HORLOGE[2]]} rotation={[0, PI / 2, 0]}>
      <mesh position={[0, 0, -0.03]} rotation={[PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.0, 1.0, 0.12, 22]} />
        <meshBasicMaterial color={new THREE.Color(0.35 * t[0], 0.22 * t[1], 0.14 * t[2])} />
      </mesh>
      <mesh position={[0, 0, 0.005]}>
        <circleGeometry args={[0.86, 28]} />
        <meshBasicMaterial map={cadran()} color={new THREE.Color(t[0], t[1], t[2])} />
      </mesh>
      <group position={[0, 0, 0.03]}>
        <group rotation={[0, 0, -hr]}>
          <Bloc p={[0, 0.2, 0]} s={[0.07, 0.46, 0.02]} c="#17171C" />
        </group>
        <group rotation={[0, 0, -min]}>
          <Bloc p={[0, 0.3, 0.01]} s={[0.05, 0.66, 0.02]} c="#17171C" />
        </group>
        <group rotation={[0, 0, -sec]}>
          <Bloc p={[0, 0.3, 0.02]} s={[0.025, 0.76, 0.02]} c="#B8312F" brut />
        </group>
      </group>
    </group>
  );
};

/** Dessin d'enfant punaisé : quad texturé + papier épais. */
const Dessin: React.FC<{ p: V3; ry: number; s: number; type: number; t: Teinte; rz?: number }> = ({ p, ry, s, type, t, rz = 0 }) => (
  <group position={p} rotation={[0, ry, rz]}>
    <mesh>
      <planeGeometry args={[s * 0.78, s]} />
      <meshBasicMaterial map={texDessin(type)} color={new THREE.Color(t[0], t[1], t[2])} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ Poses retouchées
type Ret = { pose?: Pose; emotion?: Emotion; ry?: number };
function retoucheNar(T: number, tete: V3 | null, ev: Record<string, number>, a: { pose: Pose; emotion: Emotion; ry: number }): Ret {
  void tete;
  if (T < ev["maison.saut"]) {
    // dans la rue : debout, le carnet à la main, la tête qui suit la scène
    const regardeMaison = dans(T, ev["maison.lumiere"], ev["maison.lumiere"] + 3.8) || T >= ev["maison.diners0"] - 0.2;
    const versGardien = dans(T, ev["maison.lumiere"] + 3.8, ev["maison.diners0"] - 0.2);
    const tete1: [number, number] = regardeMaison ? [0.3 + Math.sin(T * 0.7) * 0.04, 0.02] : versGardien ? [Math.sin(T * 0.5) * 0.05, 0.08] : [0.04, 0];
    return { pose: { ...poseDebout(T, 2), tete: tete1, brasG: mb(-0.55, 0.06, -0.9) } };
  }
  if (T < ev["maison.lettre"]) {
    // entre dans la maison : marche (celle d'evaluer) ; arrêté, regarde autour de lui
    const marche = a.pose.jambeG.x !== 0 || (a.pose.y ?? 0) !== 0;
    if (!marche) return { pose: { ...poseDebout(T, 2), tete: [Math.sin(T * 0.8) * 0.25, 0.02], brasG: mb(-0.1, 0.06, -0.2) } };
    return { pose: { ...a.pose, tete: [Math.sin(T * 0.9) * 0.12, 0] } };
  }
  if (T < ev["maison.ouvre"]) {
    // devant la table : la tête vers la lettre
    const k = k01(T, ev["maison.lettre"], ev["maison.lettre"] + 1.2);
    return { pose: { ...poseDebout(T, 2), tete: [0, mel(0, 0.4, k)], torse: mel(0, 0.12, k) } };
  }
  // ouvre la lettre : penché sur la table, les mains posées de chaque côté du papier
  const k = k01(T, ev["maison.ouvre"], ev["maison.ouvre"] + 0.9);
  const lente = Math.sin(T * 1.3) * 0.02;
  const p: Pose = {
    y: -0.04 * k,
    torse: mel(0.12, 0.42, k),
    tete: [0, mel(0.4, 0.5, k)],
    jambeG: mb(-0.05, 0.07),
    jambeD: mb(0.05, 0.07),
    brasG: mb(mel(-0.1, -1.0 + lente, k), 0.12, mel(-0.2, -0.45, k)),
    brasD: mb(mel(-0.1, -1.1 - lente, k), -0.12, mel(-0.2, -0.4, k)),
  };
  return { pose: p };
}
function retoucheGardien(T: number, ev: Record<string, number>, a: { pose: Pose; ry: number }, moving: boolean, mot: (k: number) => number): Ret {
  if (moving) return { pose: { ...a.pose, brasG: mb(-0.2, 0.06, -0.1) } };
  const parle = dans(T, mot(34), mot(50)) || dans(T, mot(50), mot(61));
  const g = Math.sin(T * 2.2) * 0.12;
  const base = poseLanterne(T, 7);
  const p: Pose = {
    ...base,
    tete: [Math.sin(T * 0.45) * 0.1, 0.04 + (parle ? Math.sin(T * 4) * 0.025 : 0)],
    brasG: parle ? mb(-0.7 + g, 0.12, -0.85) : mb(-0.35, 0.1, -0.7),
  };
  void ev;
  return { pose: p };
}

// ------------------------------------------------------------------ Le monde
type Zones = ReturnType<typeof construireMaison>;

export const MondeMaison: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const zones = useMemo<Zones>(() => construireMaison(), []);
  const ev = data.ev;
  const cam = e.cam.pos;
  // chaleur croissante (scène 9) : 0 à l'arrivée, 1 à la lecture de la lettre
  const chaud = k01(T, ev["maison.lumiere"], ev["maison.fin"]);
  const dedans = cam[0] < -12.9;
  const lampe = (0.82 + 0.35 * chaud) * (1 + Math.sin(T * 9.3) * 0.012 + Math.sin(T * 21) * 0.008);
  const jour = e.ambiance === "aube" ? 1 : 0;
  void jour;

  // teintes de zones
  const tExt: Teinte = [mel(0.5, 0.62, chaud * 0.5), mel(0.54, 0.56, chaud * 0.5), mel(0.96, 0.9, chaud * 0.5)];
  const tExtL: Teinte = [1.9, 1.6, 1.05];
  const tInt: Teinte = [mel(1.2, 1.42, chaud), mel(1.02, 1.12, chaud), mel(0.8, 0.8, chaud)];
  const tIntL: Teinte = [1.7, 1.5, 1.1];
  const tAv = (p: V3) => teinteAvatar(p, chaud);

  // porte (ouverture progressive) ; entrebâillée au départ
  const ang = mel(0.34, 1.38, k01(T, ev["maison.porte0"], ev["maison.porte1"]));
  const tPorte = tAv([-12.6, 0, 5]);

  // acteurs
  const nar = data.acteur("maison.nar", T);
  const gar = data.acteur("maison.gardien", T);
  const m = data.mot;
  const rNar = nar ? retoucheNar(T, null, ev, nar) : {};
  const gMoving = gar ? (() => { const a = data.acteur("maison.gardien", T - 0.05); const b = data.acteur("maison.gardien", T + 0.05); return !!a && !!b && Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) > 0.03; })() : false;
  const rGar = gar ? retoucheGardien(T, ev, gar, gMoving, (k) => m(SC, k)) : {};

  // lumières et fenêtre
  const winC: V3 = [FEN_CUI_X, (FEN_CUI.y0 + FEN_CUI.y1) / 2, FEN_CUI.z];
  const winE: V3 = [FEN_CUI_X, (FEN_ETAGE.y0 + FEN_ETAGE.y1) / 2, FEN_ETAGE.z];
  const lumInt = (0.55 + 0.45 * chaud) * lampe;
  const silhouettes = k01(T, ev["maison.diners0"], ev["maison.diners0"] + 0.7) * (1 - k01(T, ev["maison.diners1"], ev["maison.diners1"] + 1.3));
  const silEtage = k01(T, ev["maison.etage0"], ev["maison.etage0"] + 0.6) * (1 - k01(T, ev["maison.etage1"] - 0.6, ev["maison.etage1"]));
  const ouvre = T >= ev["maison.ouvre"];
  const depl = k01(T, ev["maison.ouvre"], ev["maison.ouvre"] + 0.55);
  const brumes = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ z: -60 + i * 12 + alea(i) * 6, x: (alea(i * 7) - 0.5) * 12, s: 34 + alea(i * 3) * 26, o: 0.07 + alea(i * 5) * 0.06 })), []);

  return (
    <>
      {/* ciel : étoiles et lune voilée */}
      <group position={cam}>
        <Ciel etoiles lune={[140, 150, -300]} rayonLune={34} couleurLune="#DCE4F8" />
        <sprite position={[140, 150, -299]} scale={[230, 230, 1]} renderOrder={-22}>
          <spriteMaterial map={halo()} color="#7C8CD8" transparent opacity={0.5} depthWrite={false} fog={false} />
        </sprite>
        {Array.from({ length: 6 }, (_, i) => (
          <sprite key={i} position={[Math.sin(i * 1.4 + 0.4) * 280, 80 + alea(i) * 70, -250 - alea(i + 3) * 80]} scale={[170 + alea(i + 5) * 90, 28 + alea(i + 7) * 16, 1]} renderOrder={-26}>
            <spriteMaterial map={halo()} color="#2E3A78" transparent opacity={0.5} depthWrite={false} fog={false} />
          </sprite>
        ))}
      </group>

      <Zone g={zones.ext} t={tExt} />
      <Zone g={zones.extL} t={tExtL} />
      <Zone g={zones.int} t={tInt} />
      <Zone g={zones.intL} t={tIntL} />

      {/* brume de rue au ras du sol */}
      {brumes.map((b, i) => (
        <sprite key={i} position={[b.x + Math.sin(T * 0.1 + i) * 2, 1.6, b.z]} scale={[b.s, b.s * 0.28, 1]} renderOrder={3}>
          <spriteMaterial map={halo()} color="#5668A8" transparent opacity={b.o} depthWrite={false} />
        </sprite>
      ))}

      {/* ---------------------------------------------------- Halos extérieurs de la maison familiale */}
      <Lueur p={[winC[0] + 0.4, winC[1], winC[2]]} s={mel(13, 17, chaud)} c="#FFC066" o={0.55 + 0.3 * chaud} />
      <Lueur p={[winC[0] + 1.6, winC[1] - 0.4, winC[2]]} s={26} c="#FF9E4A" o={0.16 + 0.12 * chaud} />
      <Lueur p={[winE[0] + 0.3, winE[1], winE[2]]} s={9} c="#FFC878" o={0.5} />
      <Tache p={[-8.2, 0.34, -4]} s={[17, 13]} c="#FFB75A" o={0.34 + 0.18 * chaud} />
      <Tache p={[-6.0, 0.06, -3.4]} s={[22, 15]} c="#FF9E4A" o={0.18} />
      <Faisceau p={[-12.0, 3.4, winC[2]]} dir={[1, -0.22, 0.05]} long={15} rayon={3.8} c="#FFB660" o={0.085} />
      <Lueur p={[-12.8, 1.2, PORTE.z]} s={mel(6, 9, k01(T, ev["maison.porte0"], ev["maison.porte1"]))} c="#FFC470" o={0.42} />
      {ang > 0.5 && <Tache p={[-9.5, 0.34, PORTE.z]} s={[10, 7]} c="#FFB660" o={0.4 * lisse(entre(ang, 0.4, 1.3))} />}

      {/* rideaux sur les fenêtres (voile translucide), vus de la rue */}
      <mesh position={[-12.7, winC[1], winC[2]]} rotation={[0, PI / 2, 0]} renderOrder={5}>
        <planeGeometry args={[FEN_CUI.demi * 2 - 0.2, FEN_CUI.y1 - FEN_CUI.y0]} />
        <meshBasicMaterial color={new THREE.Color(1.05, 0.9, 0.62)} transparent opacity={0.34 + 0.1 * Math.sin(T * 0.9)} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-13.0, winE[1], winE[2]]} rotation={[0, PI / 2, 0]} renderOrder={5}>
        <planeGeometry args={[FEN_ETAGE.demi * 2 - 0.2, FEN_ETAGE.y1 - FEN_ETAGE.y0]} />
        <meshBasicMaterial color={new THREE.Color(1.0, 0.82, 0.55)} transparent opacity={0.5} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* silhouette de l'étage derrière le rideau */}
      {silEtage > 0.02 && (
        <group position={[-12.78, FEN_ETAGE.y0 + 0.1, FEN_ETAGE.z + 0.6]} scale={1.1}>
          <Bloc p={[0, 0.9, 0]} s={[0.9, 1.8, 0.4]} c="#0A0A0F" brut opacite={0.92 * silEtage} />
          <Bloc p={[0, 2.1, 0]} s={[0.7, 0.7, 0.7]} c="#0A0A0F" brut opacite={0.92 * silEtage} />
          <Bloc p={[0.0, 1.5, 0.28]} s={[0.22, 1.6, 0.14]} c="#0A0A0F" brut opacite={0.9 * silEtage} r={[0, 0, 0.1]} />
        </group>
      )}

      {/* silhouettes qui dînent (histoire du gardien) : on les voit à travers la fenêtre de la cuisine */}
      <SilDiner p={[-24.7, 0.0, -1.8]} ry={PI / 2} T={T} phase={0.3} o={0.95 * silhouettes} />
      <SilDiner p={[-24.7, 0.0, 1.8]} ry={PI / 2} T={T} phase={1.7} o={0.95 * silhouettes} />
      <SilDiner p={[-17.3, 0.0, -1.8]} ry={-PI / 2} T={T} phase={2.9} o={0.95 * silhouettes} />
      <SilDiner p={[-17.3, 0.0, 1.8]} ry={-PI / 2} T={T} phase={4.1} o={0.95 * silhouettes} taille={0.62} />

      <Porte ang={ang} t={tPorte} />

      {/* ---------------------------------------------------- Intérieur de la cuisine */}
      <Lueur p={[LAMPE[0], LAMPE[1] - 0.25, LAMPE[2]]} s={mel(13, 19, chaud) * lampe} c="#FFD590" o={0.32 * lumInt + 0.05} />
      <Lueur p={[LAMPE[0], LAMPE[1] - 0.25, LAMPE[2]]} s={mel(30, 38, chaud)} c="#FFB65A" o={0.07 * lumInt} />
      <Faisceau p={[LAMPE[0], LAMPE[1] - 0.1, LAMPE[2]]} dir={[0, -1, 0]} long={LAMPE[1] + 0.2} rayon={2.7} c="#FFD28A" o={0.035 * lumInt} />
      <Tache p={[TABLE.x, TABLE.haut + 0.07, TABLE.z]} s={[10.5, 12]} c="#FFE0A0" o={0.3 * lumInt} />
      <Tache p={[TABLE.x, 0.12, TABLE.z]} s={[26, 26]} c="#FFB15A" o={0.18 * lumInt} />
      <Tache p={[-16.5, 0.12, 5.0]} s={[8, 7]} c="#FFB660" o={0.25 * lumInt} />
      {/* contre-jour du fond de la cuisine (assombrit les coins) */}
      <Lueur p={[-28.8, 3.0, 5.5]} s={10} c="#2A1608" o={0.4} />
      <Lueur p={[-28.8, 3.0, -8.2]} s={10} c="#2A1608" o={0.4} />
      <Lueur p={[-13.4, 3.0, 8.4]} s={10} c="#2A1608" o={0.35} />

      {/* poussière dorée dans la cuisine */}
      {(dedans || T > ev["maison.porte0"]) && (
        <Nuage
          n={46}
          T={T}
          taille={0.11}
          couleur="#FFE9BE"
          opacite={0.55 * lumInt}
          fn={(i, tt, o) => {
            o[0] = LAMPE[0] + (alea(i * 3) - 0.5) * 9 + Math.sin(tt * 0.3 + i) * 0.6;
            o[1] = 0.8 + ((alea(i * 5) * 4.8 + tt * (0.05 + alea(i) * 0.08)) % 4.8);
            o[2] = LAMPE[2] + (alea(i * 7) - 0.5) * 11 + Math.cos(tt * 0.26 + i) * 0.6;
            return true;
          }}
        />
      )}

      {/* objets de la table : une tasse (encore fumante), DEUX assiettes, la lettre */}
      <Tasse p={TASSE} T={T} t={tInt} vapeur />
      <Assiette p={ASSIETTE_A} t={tInt} rot={0.3} />
      <Assiette p={ASSIETTE_B} t={tInt} rot={1.2} />
      {!ouvre && (
        <group position={[LETTRE[0], LETTRE[1] + 0.03, LETTRE[2]]} rotation={[-PI / 2, 0, 0.22]}>
          <mesh>
            <planeGeometry args={[2.6, 1.73]} />
            <meshBasicMaterial map={texEnveloppe()} color={new THREE.Color(tInt[0] * 0.95, tInt[1] * 0.95, tInt[2] * 0.95)} />
          </mesh>
          <mesh position={[0.05, -0.05, -0.02]}>
            <planeGeometry args={[2.7, 1.83]} />
            <meshBasicMaterial color="#1B1008" transparent opacity={0.35} />
          </mesh>
        </group>
      )}
      {ouvre && (
        <group position={[LETTRE[0] + 0.05, LETTRE[1] + 0.035 + (1 - depl) * 0.25, LETTRE[2]]} rotation={[-PI / 2, 0, 0.1]} scale={mel(0.62, 1, depl)}>
          <mesh>
            <planeGeometry args={[2.25, 3.0]} />
            <meshBasicMaterial map={texLettre()} color={new THREE.Color(tInt[0] * 1.02, tInt[1] * 1.0, tInt[2] * 1.0)} />
          </mesh>
          <mesh position={[0.06, -0.06, -0.02]}>
            <planeGeometry args={[2.3, 3.06]} />
            <meshBasicMaterial color="#1B1008" transparent opacity={0.3} />
          </mesh>
        </group>
      )}
      <Lueur p={[LETTRE[0], LETTRE[1] + 0.3, LETTRE[2]]} s={mel(3.4, 6, chaud)} c="#FFE8B0" o={0.28 + 0.3 * chaud + (ouvre ? 0.3 * Math.max(0, 1 - (T - ev["maison.ouvre"]) / 0.8) : 0)} />

      <Calendrier t={tInt} />
      <Horloge T={T} t={tInt} />
      <Dessin p={[-26.0, 3.6, CUI.z1 - 1.6]} ry={PI / 2} s={1.25} type={0} t={tInt} rz={0.06} />
      <Dessin p={[-26.0, 2.2, CUI.z1 - 2.3]} ry={PI / 2} s={0.9} type={2} t={tInt} rz={-0.08} />
      <Dessin p={[-26.0, 2.4, CUI.z1 - 0.7]} ry={PI / 2} s={0.8} type={1} t={tInt} rz={0.05} />

      {/* ---------------------------------------------------- Personnages */}
      {nar && (
        <Avatar
          p={nar.p}
          ry={rNar.ry ?? nar.ry}
          pose={rNar.pose ?? nar.pose}
          tenue={nar.tenue}
          emotion={rNar.emotion ?? nar.emotion}
          frame={frame}
          graine={2}
          echelle={nar.echelle}
          teinte={tAv(nar.p)}
          mainG={T < ev["maison.lettre"] ? <Carnet /> : undefined}
        />
      )}
      {gar && (
        <>
          <Avatar
            p={gar.p}
            ry={rGar.ry ?? gar.ry}
            pose={rGar.pose ?? gar.pose}
            tenue={gar.tenue}
            emotion={gar.emotion}
            frame={frame}
            graine={7}
            echelle={gar.echelle}
            teinte={tAv(gar.p)}
            mainD={OBJETS.lanterne(T)}
            mainG={<Trousseau T={T} />}
          />
          <Tache p={[gar.p[0], 0.4, gar.p[2]]} s={[9, 9]} c="#FFC766" o={0.34} />
          <Faisceau p={[gar.p[0] - 0.7, 2.6, gar.p[2] + 0.5]} dir={[0, -0.6, 0.9]} long={6} rayon={2.6} c="#FFD088" o={0.06} />
        </>
      )}
      {nar && !gMoving && null}
    </>
  );
};

const FEN_CUI_X = -12.0;
void [CHAISES, melPose];
