/**
 * Lieu « gare » — décor dynamique : ciel de nuit bleu acier, lampadaires froids, horloge de la tour (23:59, trotteuse), train à vapeur qui arrive et repart
 * (fenêtres jaunes, silhouettes figées, vapeur, fumée, phare), le voyageur assis dans la voiture, le vieux théâtre à l'est, incrustations du billet,
 * du papier jauni et de la carte postale. Ambiance (e.ambiance) : « quai » (défaut), « billet@o@flip@jauni@dim@plein », « carte@k ».
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Tache, Zone, Ciel, type DonneesConte, type EtatConte } from "../../../lib";
import { construireGare, LAMPES_QUAI, LOCO, PORTE_Z, TH_X, VOITURES, Y_P, TENDER } from "./monde";
import { CielDeg, Incrust, PI, Persos, PointsFn, alea, texCielDeg, texture } from "./outils";
import { texAfficheRegle, texBilletDos, texBilletFace, texCadran, texCarte, texEnseigneGare, texEnseigneTheatre, texHoraires, texPapierJauni } from "./objets";
import { dzTrain } from "./histoire";
import { halo } from "../../../../textures";
import { retoucheGare } from "./persos";

type Ev = Record<string, number>;

const T_SOL: Teinte = [0.7, 0.93, 1.22];
const T_BAT: Teinte = [0.78, 1.0, 1.25];
const T_BATL: Teinte = [1.8, 1.6, 1.1];
const T_TRAIN: Teinte = [0.9, 1.04, 1.3];
const T_TRAINL: Teinte = [2.1, 1.75, 1.0];
const T_LOIN: Teinte = [0.7, 0.92, 1.25];
const T_LOINL: Teinte = [1.6, 1.4, 1.0];
const T_TH: Teinte = [0.9, 1.05, 1.35];
const T_THL: Teinte = [2.0, 1.55, 0.9];

export const CIEL_NUIT = texCielDeg("gare-nuit", ["#040B18", "#0A1D38", "#183B62", "#3A6A90"]);
const noir = () => texture("gare-noir", 4, 4, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 4, 4); });
const BLANC = [1.1, 1.1, 1.1] as unknown as THREE.ColorRepresentation;

const Silhouette: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.65, 0]}><boxGeometry args={[0.55, 1.3, 0.9]} /><meshBasicMaterial color="#080C12" /></mesh>
    <mesh position={[0, 1.6, 0]}><boxGeometry args={[0.55, 0.58, 0.56]} /><meshBasicMaterial color="#080C12" /></mesh>
    <mesh position={[0, 1.95, 0]}><boxGeometry args={[0.82, 0.12, 0.82]} /><meshBasicMaterial color="#080C12" /></mesh>
    <mesh position={[-0.45, 0.15, 0]}><boxGeometry args={[0.9, 0.3, 0.7]} /><meshBasicMaterial color="#080C12" /></mesh>
  </group>
);

export const MondeGare: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireGare(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const amb = e.ambiance ?? "quai";
  const dz = dzTrain(ev, T);
  const present = T >= ev.gare_arrive0 - 0.2 && dz < 330;
  const fl = 1 + 0.04 * Math.sin(T * 11) + 0.03 * Math.sin(T * 4.1 + 1);
  const bil = /^billet@([\d.]+)@([\d.]+)@([\d.]+)@([\d.]+)@([\d.]+)$/.exec(amb);
  const car = /^carte@([\d.]+)$/.exec(amb);
  const vitesse = T > ev.gare_depart ? Math.min(1, (T - ev.gare_depart) / 3) : 0;
  const sec = Math.floor(T) % 60;

  return (
    <>
      <CielDeg cam={cam} tex={CIEL_NUIT} />
      <sprite position={[cam[0] + 140, cam[1] + 60, cam[2] - 250]} scale={[260, 130, 1]} renderOrder={-26}>
        <spriteMaterial map={halo()} color="#4F86B8" transparent opacity={0.35} depthWrite={false} fog={false} />
      </sprite>
      <Ciel etoiles lune={[cam[0] + 150, cam[1] + 170, cam[2] - 340]} rayonLune={14} couleurLune="#DCEBFF" />

      <Zone g={z.sol} t={T_SOL} />
      <Zone g={z.bat} t={T_BAT} />
      <Zone g={z.batL} t={[T_BATL[0] * fl, T_BATL[1] * fl, T_BATL[2] * fl]} />
      <Zone g={z.loin} t={T_LOIN} />
      <Zone g={z.loinL} t={T_LOINL} />
      <Zone g={z.theatre} t={T_TH} />
      <Zone g={z.theatreL} t={T_THL} />

      {/* ---------- façade : enseigne, affiche de la règle, horaires, cadran */}
      <mesh position={[-16.14, 9.9, -3.5]} rotation={[0, PI / 2, 0]}>
        <planeGeometry args={[9.8, 1.84]} />
        <meshBasicMaterial map={texEnseigneGare()} color={BLANC} toneMapped={false} />
      </mesh>
      <mesh position={[-15.97, 4.7, -9.0]} rotation={[0, PI / 2, 0]}>
        <planeGeometry args={[5.4, 3.6]} />
        <meshBasicMaterial map={texAfficheRegle()} color={BLANC} toneMapped={false} />
      </mesh>
      <mesh position={[-15.97, 5.0, -3.4]} rotation={[0, PI / 2, 0]}>
        <planeGeometry args={[3.6, 4.5]} />
        <meshBasicMaterial map={texHoraires()} color={BLANC} toneMapped={false} />
      </mesh>
      <group position={[-15.5, 18.1, 6]} rotation={[0, PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[6.9, 6.9]} />
          <meshBasicMaterial map={texCadran()} transparent toneMapped={false} color={[1.15, 1.1, 1.0] as unknown as THREE.ColorRepresentation} />
        </mesh>
        <mesh position={[0, 0, 0.03]} rotation={[0, 0, (-sec / 60) * PI * 2]}>
          <mesh position={[0, 1.4, 0]}><planeGeometry args={[0.07, 2.9]} /><meshBasicMaterial color="#C4503A" toneMapped={false} /></mesh>
        </mesh>
      </group>
      <Lueur p={[-14.2, 18.1, 6]} s={16} c="#BFD8FF" o={0.28} />
      <Lueur p={[-14.6, 7.6, -3.5]} s={11} c="#FFE2A0" o={0.18} />

      {/* ---------- lampadaires froids du quai */}
      {LAMPES_QUAI.map((p, i) => (
        <group key={i}>
          <Lueur p={[p[0], p[1] - 0.6, p[2]]} s={9 * (0.97 + 0.04 * Math.sin(T * 6 + i * 2))} c="#C8E2FF" o={0.42} />
          <Lueur p={[p[0], p[1] - 0.5, p[2]]} s={2.4} c="#F4FBFF" o={0.9} />
          <Tache p={[p[0], Y_P + 0.03, p[2]]} s={[12, 12]} c="#9FC8FF" o={0.22} />
        </group>
      ))}
      {/* portes éclairées du bâtiment */}
      {[-14.5, 22].map((zz) => (
        <group key={zz}>
          <Lueur p={[-15.0, Y_P + 3.0, zz]} s={8} c="#FFD27A" o={0.4} />
          <Tache p={[-12, Y_P + 0.03, zz]} s={[7, 6]} c="#FFD27A" o={0.28} />
        </group>
      ))}
      {[14, 17.5, 26.5].map((zz) => (
        <Lueur key={zz} p={[-15.0, 7, zz]} s={5} c="#FFD27A" o={0.18} />
      ))}
      {/* lueur froide sur la voie et les rails */}
      <Tache p={[5.0, 0.52, 0]} s={[12, 150]} c="#6FA8E0" o={0.06} />

      {/* ---------- le billet sous le banc */}
      <mesh position={[-14.55, Y_P + 0.03, 9.4]} rotation={[-PI / 2, 0, 0.5]}>
        <planeGeometry args={[0.7, 0.4]} />
        <meshBasicMaterial map={texBilletFace()} />
      </mesh>
      <Lueur p={[-14.5, Y_P + 0.3, 9.4]} s={2.0} c="#FFE9B0" o={0.45 + 0.15 * Math.sin(T * 3)} />

      {/* ---------- le train (arrive, repart) */}
      {present && (
        <group position={[0, 0, dz]}>
          <Zone g={z.train} t={T_TRAIN} />
          <Zone g={z.trainL} t={[T_TRAINL[0] * fl, T_TRAINL[1] * fl, T_TRAINL[2] * fl]} />
          <Zone g={z.sil} t={[1, 1, 1]} />
          {T >= ev.gare_monte && <Silhouette p={[-1.55, 2.16, PORTE_Z(1) + 2.4]} />}
          {/* lumière des fenêtres sur le quai et la voie */}
          {VOITURES.map(([a, b], i) => (
            <group key={i}>
              <Tache p={[-5.4, Y_P + 0.03, (a + b) / 2]} s={[6, b - a + 4]} c="#FFD27A" o={0.34} />
              <Tache p={[5.2, 0.55, (a + b) / 2]} s={[6, b - a + 4]} c="#FFD27A" o={0.2} />
              {[-6, 0, 6].map((o) => (
                <Lueur key={o} p={[-4.2, 4.6, (a + b) / 2 + o]} s={6.5} c="#FFC866" o={0.3} />
              ))}
            </group>
          ))}
          <Lueur p={[-4.2, 4.6, (TENDER[0] + TENDER[1]) / 2]} s={5} c="#FF8A3A" o={0.18} />
          {/* locomotive : phare, braise, fumée et vapeur */}
          <Lueur p={[0, 4.3, LOCO[1] + 0.8]} s={7 * fl} c="#FFF2C8" o={0.95} />
          <Lueur p={[0, 4.3, LOCO[1] + 0.8]} s={22} c="#FFE2A0" o={0.3} />
          <Faisceau p={[0, 4.2, LOCO[1] + 0.6]} dir={[0, -0.02, 1]} long={70} rayon={7} c="#FFEBB5" o={0.05} />
          <Lueur p={[0, 3.0, LOCO[0] + 1.5]} s={6 * fl} c="#FF6A2A" o={0.55} />
          <PointsFn n={36} T={T} taille={2.6} couleur="#7C8DA6" opacite={0.34} additif={false} fog fn={(i, t, o) => {
            const u = (((t * (0.16 + 0.12 * vitesse) + i / 36) % 1) + 1) % 1;
            o[0] = Math.sin(i * 2.7) * (0.4 + u * 1.6);
            o[1] = 9.0 + u * 8.0;
            o[2] = LOCO[1] - 2 - u * (10 + 22 * vitesse);
            return true;
          }} />
          <PointsFn n={26} T={T} taille={1.7} couleur="#E8F0FF" opacite={0.26} additif={false} fog fn={(i, t, o) => {
            const u = (((t * 0.3 + i / 26) % 1) + 1) % 1;
            const lado = i % 2 ? 1 : -1;
            o[0] = lado * (2.8 + u * 2.4);
            o[1] = Y_P + 0.6 + u * 1.4;
            o[2] = LOCO[0] + 3 + alea(i * 5) * 8;
            return true;
          }} />
        </group>
      )}

      {/* ---------- vieux théâtre à l'est : enseigne, lumières */}
      <mesh position={[TH_X + 0.19, 13.4, 5.5]} rotation={[0, -PI / 2, 0]}>
        <planeGeometry args={[9.2, 1.44]} />
        <meshBasicMaterial map={texEnseigneTheatre()} color={BLANC} toneMapped={false} />
      </mesh>
      {[-7, 5, 17].map((zz) => (
        <group key={zz}>
          <Lueur p={[TH_X + 2.8, 4.8, zz]} s={9} c="#FFB24A" o={0.5} />
          <Lueur p={[TH_X + 2.8, 4.8, zz]} s={3} c="#FFE2A8" o={0.7} />
          <Tache p={[TH_X - 4, 0.05, zz]} s={[14, 9]} c="#FFB24A" o={0.28} />
        </group>
      ))}
      <Lueur p={[TH_X - 6, 12, 6]} s={46} c="#7FA8D8" o={0.14} />
      <Lueur p={[TH_X + 1.5, 13.4, 5.5]} s={14} c="#E8C070" o={0.3} />

      {/* ---------- poussière froide dans l'air du quai */}
      <PointsFn n={70} T={T} taille={0.18} couleur="#CFE4FF" opacite={0.4} fn={(i, t, o) => {
        o[0] = -15 + alea(i * 3) * 12 + Math.sin(t * 0.3 + i) * 0.5;
        o[1] = 2.2 + (((alea(i * 5) * 7 + t * 0.1) % 7) + 7) % 7;
        o[2] = -40 + alea(i * 7) * 80 + Math.cos(t * 0.25 + i) * 0.5;
        return true;
      }} />

      {/* ---------- personnages */}
      <Persos lieu="gare" data={data} T={T} frame={frame} cam={cam} teinte={() => [0.92, 1.02, 1.18] as Teinte} retouche={(id, a, tt) => retoucheGare(data, id, a, tt)} />

      {/* ---------- incrustations : billet, papier jauni, carte postale */}
      {bil && (() => {
        const [o, flip, jauni, dim, plein] = bil.slice(1).map(Number);
        const face = flip < 0.5;
        const w = 0.62 * Math.max(0.03, Math.abs(Math.cos(flip * PI)));
        return (
          <>
            <Incrust e={e} tex={noir()} w={1.2} h={1.2} o={dim * 0.7} />
            {face ? <Incrust e={e} tex={texBilletFace()} w={w} h={0.603} o={o * (1 - jauni)} rot={-0.04} /> : <Incrust e={e} tex={texBilletDos()} w={w} h={0.603} o={o} rot={-0.04} />}
            {jauni > 0.01 && <Incrust e={e} tex={texPapierJauni()} w={0.62} h={0.603} o={o * jauni} rot={-0.04} />}
            {plein > 0.01 && <Incrust e={e} tex={texPapierJauni()} w={1.3} h={1.3} o={plein} />}
          </>
        );
      })()}
      {car && (() => {
        const k = Number(car[1]);
        return (
          <>
            <Incrust e={e} tex={noir()} w={1.2} h={1.2} o={0.45 * k} />
            <Incrust e={e} tex={texCarte()} x={(1 - k) * 0.12} y={0.03} w={0.56} h={0.56 * (680 / 1024) * (16 / 9)} o={k} rot={-0.05 + (1 - k) * 0.08} />
          </>
        );
      })()}
    </>
  );
};

export const cielGare = (e?: EtatConte) => e?.ciel ?? "#081426";
