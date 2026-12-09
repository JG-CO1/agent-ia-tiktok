/**
 * Lieu « olympique » — décor dynamique : salle de compétition (parquet, gradins et foule en blocs, drapeaux unis, bandeau de disques colorés),
 * tableau d'affichage cubique (titre « BARCELONE 1992 », huit pastilles qui s'allument, « 8 – 0 », « +44 »), podium doré à trois marches qui monte du sol,
 * médailles d'or génériques (1992 puis 1984 qui s'ajoute), confettis, flashs des photographes, ballon du match rapide et personnages.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { construireOlympique, SCORE_H, SCORE_L, SCORE_Y, Y_TOIT } from "./monde";
import { PointsFn, Persos, alea, k01 } from "./outils";
import { Ballon, positionBalle, retoucheOlympique } from "./persos";
import { texAnneeMedaille, texEcartMoyen, texFondTableau, texHuitZero, texPlus44, texTitreVille } from "./toile";
import { R_BALLE } from "../../../../ville/lieux";

type Ev = Record<string, number>;
const T_SALLE: Teinte = [1.0, 1.02, 1.12];
const T_PARQUET: Teinte = [1.16, 1.08, 0.95];
const T_FOULE: Teinte = [0.95, 0.95, 1.05];
const T_DRAP: Teinte = [1.05, 1.05, 1.1];
const T_LAMPES: Teinte = [2.2, 2.1, 1.8];
const T_PANIERS: Teinte = [1.1, 1.1, 1.15];
const T_PODIUM: Teinte = [1.25, 1.12, 0.85];
const T_TABLEAU: Teinte = [1.0, 1.0, 1.15];

const HM = 1.1;
const FLASHS: V3[] = Array.from({ length: 22 }, (_, i) => {
  const cote = i % 4;
  if (cote < 2) {
    const r = 3 + Math.floor(alea(i * 3) * 9);
    return [-40 + alea(i * 7) * 80, HM * (r + 1) + 2, (cote === 0 ? 1 : -1) * (14.2 + r * 1.7 + 0.8)] as V3;
  }
  const r = 3 + Math.floor(alea(i * 5) * 8);
  return [(cote === 2 ? 1 : -1) * (26 + r * 1.7), HM * (r + 1) + 2, -11 + alea(i * 9) * 22] as V3;
});

/** Face du tableau d'affichage : fond, titre, huit pastilles, « 8 – 0 », « +44 » et sa légende. */
const FaceTableau: React.FC<{ T: number; ev: Ev }> = ({ T, ev }) => {
  const titre = 1 - k01(T, ev.olympique_pastilles - 0.3, ev.olympique_pastilles + 0.1);
  const rang = k01(T, ev.olympique_pastilles - 0.35, ev.olympique_pastilles);
  const huit = k01(T, ev.olympique_huit, ev.olympique_huit + 0.3) * (1 - k01(T, ev.olympique_ecart - 0.2, ev.olympique_ecart + 0.15));
  const plus = k01(T, ev.olympique_ecart, ev.olympique_ecart + 0.3);
  const legende = k01(T, ev.olympique_ecart + 0.35, ev.olympique_ecart + 0.75);
  const pop8 = 1 + 0.22 * (1 - k01(T, ev.olympique_huit, ev.olympique_huit + 0.45));
  const pop44 = 1 + 0.25 * (1 - k01(T, ev.olympique_ecart, ev.olympique_ecart + 0.5));
  const W = SCORE_L - 0.5;
  const H = SCORE_H - 0.5;
  return (
    <>
      <mesh>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={texFondTableau()} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[11.4, 5.35]} />
        <meshBasicMaterial map={texTitreVille()} transparent opacity={titre} depthWrite={false} toneMapped={false} />
      </mesh>
      {Array.from({ length: 8 }, (_, k) => {
        const on = k01(T, ev.olympique_pastilles + k * 0.2, ev.olympique_pastilles + k * 0.2 + 0.12);
        return (
          <group key={k} position={[(k - 3.5) * 1.5, 1.85, 0.03]} scale={1 + 0.25 * on * (1 - k01(T, ev.olympique_pastilles + k * 0.2 + 0.1, ev.olympique_pastilles + k * 0.2 + 0.45))}>
            <mesh visible={rang > 0.01}>
              <circleGeometry args={[0.52, 22]} />
              <meshBasicMaterial color={on > 0.5 ? "#6DF08F" : "#262E5E"} transparent opacity={rang} depthWrite={false} toneMapped={false} />
            </mesh>
            {on > 0.5 && (
              <mesh position={[0, 0, -0.01]}>
                <circleGeometry args={[0.78, 22]} />
                <meshBasicMaterial color="#6DF08F" transparent opacity={0.28} depthWrite={false} toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}
      <mesh position={[0, -0.55, 0.03]} scale={[pop8, pop8, 1]} visible={huit > 0.01}>
        <planeGeometry args={[9.2, 4.6]} />
        <meshBasicMaterial map={texHuitZero()} transparent opacity={huit} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.45, 0.03]} scale={[pop44, pop44, 1]} visible={plus > 0.01}>
        <planeGeometry args={[9.2, 4.6]} />
        <meshBasicMaterial map={texPlus44()} transparent opacity={plus} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, -2.3, 0.03]} visible={legende > 0.01}>
        <planeGeometry args={[9.4, 0.94]} />
        <meshBasicMaterial map={texEcartMoyen()} transparent opacity={legende} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
};

/** Médaille d'or générique (disque + ruban court), face vers +z, année gravée. */
const Medaille: React.FC<{ g: THREE.BufferGeometry; p: V3; echelle: number; annee: string; T: number; o?: number }> = ({ g, p, echelle, annee, T, o = 1 }) => (
  <group position={p} scale={echelle * o} rotation={[0, Math.sin(T * 1.7 + p[0]) * 0.28, Math.sin(T * 1.1) * 0.05]}>
    <Zone g={g} t={[1.25, 1.2, 1.0]} />
    <mesh position={[0, 0, 0.19]}>
      <circleGeometry args={[0.86, 28]} />
      <meshBasicMaterial map={texAnneeMedaille(annee)} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);

export const MondeOlympique: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireOlympique(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;

  // podium : monte du sol
  const kPod = k01(T, ev.olympique_podium + 0.12, ev.olympique_podium + 1.2);
  const podiumVisible = T >= ev.olympique_podium - 0.07;
  // médailles
  const m1 = k01(T, ev.olympique_medaille1 - 0.1, ev.olympique_medaille1 + 0.45);
  const arrive = k01(T, ev.olympique_medaille2 - 0.35, ev.olympique_medaille2 + 0.3);
  const posM2: V3 = [2.5 + 4.0 * (1 - arrive), 4.9 + 3.6 * (1 - arrive) * (1 - arrive), 2.0];
  const etincelle = Math.max(0, 1 - Math.abs(T - (ev.olympique_medaille2 + 0.3)) / 0.5);
  // confettis (pendant la célébration)
  const c0 = ev.olympique_podium;
  const c1 = ev.olympique_medaille1;
  const confettis = (couleur: string, decal: number) => (
    <PointsFn n={80} T={T} taille={0.55} couleur={couleur} opacite={0.95} additif={false} fn={(i, t, o) => {
      if (t < c0 || t > c1 + 1) return false;
      const u = (((t - c0) * (3.2 + alea(i + decal) * 2.4) + alea(i * 3 + decal) * 34) % 34 + 34) % 34;
      o[0] = -16 + alea(i * 5 + decal) * 32 + Math.sin(t * 2 + i) * 1.2;
      o[1] = 32 - u;
      o[2] = -12 + alea(i * 7 + decal) * 24 + Math.cos(t * 1.7 + i) * 1.2;
      return true;
    }} />
  );

  const balle = positionBalle(data, T);
  const lumi = 1 + 0.015 * Math.sin(T * 9);

  return (
    <>
      <Zone g={z.salle} t={T_SALLE} />
      <Zone g={z.parquet} t={T_PARQUET} />
      <Zone g={z.foule} t={T_FOULE} />
      <Zone g={z.drapeaux} t={T_DRAP} />
      <Zone g={z.lampes} t={[T_LAMPES[0] * lumi, T_LAMPES[1] * lumi, T_LAMPES[2] * lumi]} />
      <Zone g={z.paniers} t={T_PANIERS} />
      <Zone g={z.banc} t={T_SALLE} />
      <Zone g={z.tableau} t={T_TABLEAU} />

      {/* ---------- tableau d'affichage : quatre faces identiques */}
      {([[0, 0, 1, 0], [0, 0, -1, Math.PI], [1, 0, 0, Math.PI / 2], [-1, 0, 0, -Math.PI / 2]] as Array<[number, number, number, number]>).map(([dx, , dz, ry], i) => (
        <group key={i} position={[dx * (SCORE_L / 2 + 0.03), SCORE_Y, dz * (SCORE_L / 2 + 0.03)]} rotation={[0, ry, 0]}>
          <FaceTableau T={T} ev={ev} />
        </group>
      ))}

      {/* ---------- lumières : halos sous le toit, projecteurs sur le parquet */}
      {[-30, -10, 10, 30].map((x) =>
        [-18, 0, 18].map((zz) => <Lueur key={`${x}_${zz}`} p={[x, Y_TOIT - 3, zz]} s={15} c="#FFE9BE" o={0.32} />),
      )}
      <Tache p={[0, 0.06, 0]} s={[52, 30]} c="#FFF1CC" o={0.2} />
      <Faisceau p={[0, Y_TOIT - 2, 0]} dir={[0, -1, 0]} long={30} rayon={7.5} c="#FFE6A8" o={podiumVisible ? 0.07 : 0.03} />

      {/* ---------- flashs d'appareils dans les gradins */}
      {FLASHS.map((p, i) => {
        const f = (((T * (0.55 + alea(i) * 0.6) + alea(i * 3) * 10) % 1) + 1) % 1;
        if (f > 0.05) return null;
        return <Lueur key={i} p={p} s={3.4 * (1 - f * 10)} c="#FFFFFF" o={0.9} />;
      })}

      {/* ---------- tapis d'honneur et podium doré */}
      {podiumVisible && (
        <>
          <Zone g={z.tapis} t={[1.1, 1.1, 1.2]} />
          <group position={[0, -3.8 * (1 - kPod), 0]}>
            <Zone g={z.podium} t={T_PODIUM} />
          </group>
          <Lueur p={[0, 5.5, 0]} s={14} c="#FFD36A" o={0.28 * kPod} />
          <Tache p={[0, 0.07, 0]} s={[20, 20]} c="#FFD36A" o={0.3 * kPod} />
        </>
      )}

      {/* ---------- médailles d'or génériques (1992, puis 1984 qui s'ajoute) */}
      {T >= ev.olympique_medaille1 - 0.2 && T < ev.olympique_fin + 1.5 && (
        <>
          <Medaille g={z.medaille} p={[-2.5, 4.9, 2.0]} echelle={0.95} annee="1992" T={T} o={m1} />
          {T >= ev.olympique_medaille2 - 0.4 && <Medaille g={z.medaille} p={posM2} echelle={0.95} annee="1984" T={T + 1} o={Math.max(0.01, arrive)} />}
          <Lueur p={[-2.5, 4.9, 2.4]} s={5.5} c="#FFE08A" o={0.4 * m1} />
          {T >= ev.olympique_medaille2 - 0.4 && <Lueur p={[2.5, 4.9, 2.4]} s={5 + 6 * etincelle} c="#FFF2B0" o={0.35 * arrive + 0.6 * etincelle} />}
        </>
      )}

      {confettis("#E5B53A", 1)}
      {confettis("#F4F4F4", 2)}
      {confettis("#4F7BFF", 3)}

      {/* ---------- ballon du match rapide */}
      {balle && (
        <>
          <Ballon p={balle} T={T} />
          <Ombre x={balle[0]} z={balle[2]} y={0.07} r={R_BALLE * (1.1 - Math.min(0.5, balle[1] * 0.08))} o={Math.max(0.12, 0.45 - balle[1] * 0.05)} />
        </>
      )}

      {/* ---------- personnages */}
      <Persos lieu="olympique" data={data} T={T} frame={frame} cam={cam} teinte={() => [1.02, 1.0, 1.04] as Teinte} retouche={(id, a, tt) => retoucheOlympique(data, id, a, tt)} />
    </>
  );
};

export const cielOlympique = (e?: EtatConte) => e?.ciel ?? "#0B1230";
