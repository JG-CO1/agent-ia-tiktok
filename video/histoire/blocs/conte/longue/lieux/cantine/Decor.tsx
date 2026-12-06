/**
 * Lieu « cantine » — décor dynamique : nuit derrière les hautes fenêtres, pendeloques chaudes et flaques de lumière sur le bois, passe-plat de la cuisine,
 * lampes chauffantes, poussière dans l'air, assiettes qui s'installent, assiette qui se remplit toute seule (halo discret, vapeur), chaise qui recule,
 * quatre assiettes préparées pour le narrateur.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { construireCantine, FAM_Z, LAMPES, ZB, ZF } from "./monde";
import { PointsFn, Persos, alea, k01, sm } from "./outils";
import { Assiette, Vapeur, texHorloge, texMenu, texNuit, texPanneauRegle } from "./objets";
import { ASSIETTES_FAM, ASSIETTES_NAR, SIEGE_VIDE } from "./histoire";
import { retoucheCantine } from "./persos";

type Ev = Record<string, number>;

const T_SALLE: Teinte = [0.62, 0.92, 0.98];
const T_BOIS: Teinte = [1.2, 1.0, 0.8];
const T_LAMPES: Teinte = [2.3, 1.75, 1.0];
const T_COMPT: Teinte = [0.95, 1.1, 1.1];
const T_CUIS: Teinte = [1.7, 1.35, 0.95];
const T_VAIS: Teinte = [1.15, 1.15, 1.05];
const FEN = [28, 20, 3, -7, -17];

const NUIT = new THREE.Color(1, 1, 1);

export const MondeCantine: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireCantine(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const fl = 1 + 0.05 * Math.sin(T * 13) + 0.03 * Math.sin(T * 5.3 + 1);
  // lampe de la table de la famille : vacille quand « quelqu'un » s'assoit
  const trouble = Math.max(0, 1 - Math.abs(T - (ev.cantine_assis + 0.4)) / 1.1);
  const flFam = fl * (1 - 0.45 * trouble * (0.5 + 0.5 * Math.sin(T * 41)));

  // ---------- chaise vide : recule quand quelqu'un s'assoit
  const out = k01(T, ev.cantine_assis, ev.cantine_assis + 0.55);
  const back = k01(T, ev.cantine_assis + 0.9, ev.cantine_assis + 1.7);
  const dzC = 0.95 * out - 0.62 * back;
  const presence = k01(T, ev.cantine_assis + 0.2, ev.cantine_assis + 1.2);

  // ---------- assiettes de la famille
  const tPlat = { pere: ev.cantine_p1, mere: ev.cantine_p2, enfant: ev.cantine_p3, vide: ev.cantine_p4 };
  const rempli = k01(T, ev.cantine_remplit, ev.cantine_plein);

  return (
    <>
      {/* ---------- nuit derrière les fenêtres et les portes */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 23.5, 6.0, 0]} rotation={[0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[110, 16]} />
            <meshBasicMaterial map={texNuit()} color={NUIT} fog={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 5.5, ZF + 8]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[60, 16]} />
        <meshBasicMaterial map={texNuit()} color={NUIT} fog={false} toneMapped={false} />
      </mesh>
      {/* voile de verre sur les fenêtres */}
      {[-1, 1].map((s) =>
        FEN.map((zz) => (
          <mesh key={`${s}${zz}`} position={[s * 19.8, 6.1, zz]} rotation={[0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} renderOrder={3}>
            <planeGeometry args={[5, 5.4]} />
            <meshBasicMaterial color="#7FE3DC" transparent opacity={0.1} depthWrite={false} />
          </mesh>
        )),
      )}

      <Zone g={z.salle} t={T_SALLE} />
      <Zone g={z.bois} t={T_BOIS} />
      <Zone g={z.lampes} t={[T_LAMPES[0] * fl, T_LAMPES[1] * fl, T_LAMPES[2] * fl]} />
      <Zone g={z.comptoir} t={T_COMPT} />
      <Zone g={z.cuisine} t={T_CUIS} />
      <Zone g={z.vaisselle} t={T_VAIS} />
      <group position={[SIEGE_VIDE[0], 0, SIEGE_VIDE[2] + dzC]}>
        <Zone g={z.chaise} t={T_BOIS} />
      </group>

      {/* ---------- panneau de la règle, menu, horloge */}
      <mesh position={[0, 8.15, ZB + 0.16]}>
        <planeGeometry args={[10.5, 3.94]} />
        <meshBasicMaterial map={texPanneauRegle()} color={[1.15, 1.1, 1.0] as unknown as THREE.ColorRepresentation} toneMapped={false} />
      </mesh>
      <mesh position={[-14.6, 5.9, ZB + 0.16]}>
        <planeGeometry args={[4.6, 5.75]} />
        <meshBasicMaterial map={texMenu()} color={[1.1, 1.1, 1.05] as unknown as THREE.ColorRepresentation} toneMapped={false} />
      </mesh>
      <mesh position={[14.4, 6.2, ZB + 0.16]}>
        <planeGeometry args={[3.2, 3.2]} />
        <meshBasicMaterial map={texHorloge()} transparent toneMapped={false} />
      </mesh>

      {/* ---------- pendeloques : halo chaud, cœur blanc, flaque sur le bois */}
      {LAMPES.map((p, i) => {
        const famille = Math.abs(p[2] - FAM_Z) < 0.1 && p[0] < 0;
        const f = famille ? flFam : fl;
        return (
          <group key={i}>
            <Lueur p={[p[0], p[1] - 0.5, p[2]]} s={9.5 * f} c="#FFB866" o={0.5} />
            <Lueur p={[p[0], p[1] - 0.4, p[2]]} s={2.6} c="#FFF0CC" o={0.9 * (famille ? Math.min(1, flFam) : 1)} />
            <Tache p={[p[0], 1.17, p[2]]} s={[11, 6.2]} c="#FFB964" o={0.34 * f} />
            <Tache p={[p[0], 0.06, p[2]]} s={[14, 12]} c="#FFB964" o={0.2 * f} />
          </group>
        );
      })}
      {/* lumière froide des fenêtres sur le carrelage */}
      {[-1, 1].map((s) =>
        FEN.map((zz) => (
          <Tache key={`f${s}${zz}`} p={[s * 16.6, 0.07, zz]} s={[8, 10]} c="#6FE0E0" o={0.14} />
        )),
      )}
      {/* allée centrale : reflet froid */}
      <Tache p={[0, 0.08, 6]} s={[8, 70]} c="#7FE8E0" o={0.07} />

      {/* ---------- comptoir et cuisine */}
      {[-11.6, -8.65, -5.7, -2.75, 0.2, 3.15, 6.1, 9.05].map((x, i) => (
        <group key={i}>
          <Lueur p={[x, 3.4, -22.7]} s={3.8 * (0.96 + 0.05 * Math.sin(T * 6 + i))} c="#FF9A3A" o={0.65} />
          <Tache p={[x, 2.8, -22.6]} s={[3.8, 2.4]} c="#FF9A3A" o={0.45} />
        </group>
      ))}
      <Lueur p={[0, 5.2, ZB - 6]} s={34} c="#FFC878" o={0.55 * fl} />
      <Lueur p={[0, 4.4, ZB - 4]} s={14} c="#FFE2A8" o={0.55} />
      <Lueur p={[-9, 3.4, ZB - 5]} s={9} c="#FF8A3A" o={0.4} />
      <Tache p={[0, 0.1, ZB + 2.4]} s={[22, 5]} c="#FFB964" o={0.14} />
      <PointsFn n={30} T={T} taille={0.9} couleur="#FFF2D6" opacite={0.22} fn={(i, t, o) => {
        const u = (((t * 0.2 + i / 30) % 1) + 1) % 1;
        o[0] = -8 + alea(i * 5) * 16 + Math.sin(t * 0.5 + i) * 0.6;
        o[1] = 3.0 + u * 5;
        o[2] = ZB - 3 - alea(i * 3) * 3;
        return true;
      }} />

      {/* ---------- poussière dans la salle */}
      <PointsFn n={90} T={T} taille={0.17} couleur="#FFE4B0" opacite={0.5} fn={(i, t, o) => {
        o[0] = -16 + alea(i * 3) * 32 + Math.sin(t * 0.3 + i) * 0.6;
        o[1] = 1.5 + (((alea(i * 5) * 8 + t * (0.08 + alea(i) * 0.08)) % 8) + 8) % 8;
        o[2] = -22 + alea(i * 7) * 52 + Math.cos(t * 0.25 + i * 1.3) * 0.6;
        return true;
      }} />

      {/* ---------- assiettes de la famille */}
      {ASSIETTES_FAM.map((a) => {
        const t0 = tPlat[a.id];
        const ap = k01(T, t0, t0 + 0.4);
        if (a.id === "vide") {
          // posée, retirée par le père, puis qui revient toute seule et se remplit
          const tr = ev.cantine_retire;
          const glisse = k01(T, tr, tr + 0.9);
          const leve = k01(T, tr + 0.8, tr + 1.4);
          const apres = k01(T, ev.cantine_reapparait, ev.cantine_reapparait + 0.7);
          if (T < tr + 1.4) {
            const p: V3 = [a.p[0] - 1.3 * glisse, a.p[1], a.p[2] - 0.2 * glisse];
            return <Assiette key={a.id} p={p} echelle={ap * (1 - leve)} dy={0.5 * leve + 0.12 * (1 - ap)} nourriture={0} />;
          }
          if (T < ev.cantine_reapparait) return null;
          return (
            <group key={a.id}>
              <Assiette p={a.p} echelle={apres} dy={0.3 * (1 - apres)} nourriture={rempli} />
              <Vapeur p={a.p} T={T} k={sm((rempli - 0.15) / 0.85)} n={20} />
            </group>
          );
        }
        const nour = k01(T, t0 + 0.4, t0 + 1.1);
        return <Assiette key={a.id} p={a.p} echelle={ap} dy={0.5 * (1 - ap)} nourriture={nour * 0.9} />;
      })}
      {/* présence invisible sur la chaise : halo froid discret et lueur sur l'assiette */}
      {presence > 0.01 && (
        <>
          <Lueur p={[SIEGE_VIDE[0], 2.3, SIEGE_VIDE[2] + dzC - 0.2]} s={4.4} c="#9FF0E8" o={0.2 * presence} />
          <Lueur p={[SIEGE_VIDE[0], 1.6, FAM_Z - 0.55]} s={3.4} c="#FFD9A0" o={0.35 * rempli} />
          <Tache p={[SIEGE_VIDE[0], 0.08, SIEGE_VIDE[2] + dzC]} s={[3.4, 3.4]} c="#9FF0E8" o={0.22 * presence} />
        </>
      )}

      {/* ---------- les quatre assiettes préparées pour le narrateur */}
      {T >= ev.cantine_quatre &&
        ASSIETTES_NAR.map((p, i) => {
          const k = k01(T, ev.cantine_quatre + i * 0.12, ev.cantine_quatre + i * 0.12 + 0.35);
          return (
            <group key={i}>
              <Assiette p={p} echelle={k} dy={0.4 * (1 - k)} nourriture={k * 0.95} />
              <Vapeur p={p} T={T} k={k} n={12} />
              <Lueur p={[p[0], p[1] + 0.9, p[2]]} s={2.0} c="#FFD9A0" o={0.3 * k} />
            </group>
          );
        })}
      {T >= ev.cantine_quatre && <Tache p={[9.4, 1.17, 21.6]} s={[11, 3.4]} c="#FFC878" o={0.3} />}

      {/* ---------- personnages */}
      <Persos lieu="cantine" data={data} T={T} frame={frame} cam={cam} teinte={() => [0.98, 1.04, 1.04] as Teinte} retouche={(id, a, tt) => retoucheCantine(data, id, a, tt)} />
    </>
  );
};

export const cielCantine = (e?: EtatConte) => e?.ciel ?? "#0F2A30";
