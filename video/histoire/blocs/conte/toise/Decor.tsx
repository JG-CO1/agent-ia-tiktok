/**
 * « Règle n°1 » — décor dynamique : place de la Toise (jour ambré puis crépuscule froid), cuisine familiale (papier peint qu'on arrache, cadre de porte,
 * time-lapse), chambre du fils et chambre de la mère. Seul le lieu où se trouve la caméra est dessiné (dioramas éloignés de plus de 400 unités).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../lib";
import { mel } from "../../maths";
import {
  CADRE, COLONNE_X, FONTAINE, KC, LIT_MERE, PLAQUE_Y, STAGE_Y, TABLE, TOUR, Z_POINTEUR, Z_RAIL, alea, construireToise, cu, fi, me, pl, type ZonesToise,
} from "./monde";
import { E_FILS, E_MERE, SEMELLE, STALLE_D, STALLE_G, T_FILS, T_MERE_NUE, SUD, K_VIS_MERE } from "./histoire";
import { Escarpin, Foule, Jupe, acteursDe, acteurAff, k01, semelle } from "./persos";
import { poseGarcon, poseGeante, poseMere } from "./poses";
import { Etincelles, Nuage, Poussiere } from "./objets";
import {
  AGES, H_FILS, H_MERE, repete, texAuvent, texBanniere, texCadran, texCadreFils, texCadreMere, texDessins, texEtiquette, texGraduation, texNappe, texNombre, texPapier, texPaves, texPiedsNus, texPlaque,
  texPlanches, texRideau, texTapis, tex257,
} from "./toile";

export const cielToise = (e?: EtatConte) => e?.ciel ?? "#EFC088";

export type Lieu = "place" | "cuisine" | "fils" | "mere";
export const lieuDe = (p: V3): Lieu => (p[2] > 300 ? "mere" : p[0] > 300 ? "cuisine" : p[0] < -300 ? "fils" : "place");
const tc = (t: Teinte, k = 1) => new THREE.Color(Math.min(1.15, t[0] * k), Math.min(1.15, t[1] * k), Math.min(1.15, t[2] * k));
const mix3 = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
type Props = { zones: ZonesToise; T: number; frame: number; e: EtatConte; data: DonneesConte };
const PIX = Math.PI;

// ------------------------------------------------------------------ Repères de la toise : graduation magnifiée (1 cm = 0,1 unité)
const GAUGE = { x: 0, yBas: 2.0, h: 5.0 };
/** Hauteur monde (y) d'une cote en centimètres sur la colonne graduée (même calcul que le canevas de texGraduation). */
export const gaugeY = (cm: number) => GAUGE.yBas + (1 - (1012 - (cm - 130) * 20) / 1024) * GAUGE.h;
const sm01 = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};

// ------------------------------------------------------------------ PLACE
const Fanion: React.FC = () => null;
void Fanion;

const Souliers: React.FC<{ t: Teinte }> = ({ t }) => (
  <>
    {Array.from({ length: 16 }, (_, i) => {
      const cote = i % 2 ? 1 : -1;
      const k = Math.floor(i / 2);
      const x = cote * (3.6 + (k % 4) * 0.9 + alea(i) * 0.4);
      const z = -1.3 + Math.floor(k / 4) * 0.8 - alea(i + 5) * 0.3;
      const gr = 0.7 + alea(i + 9) * 0.5;
      return (
        <group key={i} position={pl(x, 0, z)} rotation={[0, alea(i + 2) * 3, 0]}>
          <Bloc p={[0, 0.17 * gr, 0]} s={[0.46 * gr, 0.34 * gr, 0.9 * gr]} c={["#2E1C12", "#5C3A24", "#7A4A2C", "#3E3A36"][i % 4]} t={t} />
          <Bloc p={[0, 0.03, -0.1 * gr]} s={[0.48 * gr, 0.08, 0.5 * gr]} c="#1E1410" t={t} />
        </group>
      );
    })}
  </>
);

const Place: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const d = zones.donneesPlace;
  const dusk = T >= ev.crepuscule;
  const tn: Teinte = dusk ? [0.6, 0.7, 1.0] : [1.06, 0.96, 0.84];
  const tl: Teinte = dusk ? [1.2, 1.1, 1.0] : [1.3, 1.15, 0.95];
  const liste = acteursDe(data, T, cam, (p) => lieuDe(p) === "place", 190);
  const tp = repete(texPaves(), 55, 55);
  const planches = repete(texPlanches(), 8.86, 3.57);
  const lampes = d.lampes.filter((l) => Math.hypot(l[0] - cam[0], l[2] - cam[2]) < 130);
  const fen = d.fenetres.filter((w) => Math.hypot(w[0] - cam[0], w[2] - cam[2]) < 80).slice(0, 36);
  const banns = d.bannieres.filter((b) => Math.hypot(b.p[0] - cam[0], b.p[2] - cam[2]) < 110);
  // cotes affichées : plaque de gauche (garçon) toujours 1,59 ; plaque de droite 1,60 (avec les talons) puis 1,48 (pieds nus)
  const cmD = dusk ? 148 : 160;
  const cmG = 159;
  const talons = (T >= ev.triche - 0.5 && T < ev.s8) || T < ev.talonsRetires + 0.35;
  const topG = STAGE_Y + 2.91 * E_FILS;
  const topD = STAGE_Y + 2.91 * E_MERE + (dusk ? 0 : talons ? SEMELLE : 0);
  const haut = (tDown: number, tArrive: number) => (T >= ev.s9 - 0.2 ? 1 - k01(T, tArrive - 0.3, tArrive + 0.1) : k01(T, 6.7, 7.2) * (1 - k01(T, tDown, tDown + 0.35)));
  const upG = haut(ev.curseurG, ev.s9 + 2.6);
  const upD = haut(ev.curseurD, ev.s9 + 2.4);
  const yG = topG + 0.07 + 2.2 * upG;
  const yD = topD + 0.07 + 2.2 * upD;
  const alerte = Math.max(0, 1 - Math.abs(T - ev.toise160) * 1.6, 1 - Math.abs(T - ev.tampon) * 1.6, 1 - Math.abs(T - ev.cm1) * 2);
  const eclat = Math.max(0, 1 - Math.abs(T - ev.toise160 - 0.12) * 4) + Math.max(0, 1 - Math.abs(T - ev.cm1) * 4);
  const soleil = dusk ? 0 : 1;
  const verrou = dusk ? 0.8 : 0.45;
  return (
    <>
      <Zone g={zones.place} t={tn} />
      <Zone g={zones.placeLum} t={tl} />
      {/* pavés (texture répétée) posés sur la dalle de base */}
      <mesh position={pl(0, 0.02, 0)} rotation={[-PIX / 2, 0, 0]}>
        <planeGeometry args={[440, 440]} />
        <meshBasicMaterial map={tp} color={tc(tn, 1.0)} toneMapped={false} />
      </mesh>
      {/* soleil bas derrière l'hôtel de ville / lune froide au crépuscule */}
      <group position={cam}>
        <sprite position={dusk ? [-120, 70, -330] : [-70, 52, -360]} scale={dusk ? [120, 120, 1] : [220, 220, 1]} renderOrder={-9}>
          <spriteMaterial map={halo()} color={dusk ? "#BFC8FF" : "#FFD08A"} transparent opacity={dusk ? 0.75 : 0.95} depthWrite={false} fog={false} />
        </sprite>
        <sprite position={dusk ? [-120, 70, -330] : [-70, 52, -360]} scale={dusk ? [40, 40, 1] : [90, 90, 1]} renderOrder={-8}>
          <spriteMaterial map={halo()} color={dusk ? "#FFFFFF" : "#FFF1C8"} transparent opacity={0.9} depthWrite={false} fog={false} />
        </sprite>
        {Array.from({ length: 10 }, (_, i) => (
          <sprite key={i} position={[Math.sin(i * 0.9 + 0.4) * 300, 70 + alea(i) * 70, -250 - alea(i + 3) * 120]} scale={[170 + alea(i + 5) * 120, 36 + alea(i + 7) * 30, 1]} renderOrder={-10}>
            <spriteMaterial map={halo()} color={dusk ? "#5B6590" : "#F2A964"} transparent opacity={dusk ? 0.55 : 0.5} depthWrite={false} fog={false} />
          </sprite>
        ))}
      </group>
      {/* la Toise : panneau de planches graduées, plaque « RÈGLE N°1 », colonne graduée magnifiée, plaques de laiton, curseurs */}
      <mesh position={pl(0, 3.7, -7.585)}>
        <planeGeometry args={[16.4, 6.6]} />
        <meshBasicMaterial map={planches} color={tc(tn)} toneMapped={false} />
      </mesh>
      <mesh position={pl(0, PLAQUE_Y, Z_RAIL + 0.3)}>
        <planeGeometry args={[9.4, 3.23]} />
        <meshBasicMaterial map={texPlaque()} color={tc(tn, 1.05)} toneMapped={false} />
      </mesh>
      <Lueur p={pl(0, PLAQUE_Y, Z_RAIL + 1.4)} s={13} c={dusk ? "#FFD79A" : "#FFE2A8"} o={dusk ? 0.45 : 0.22} />
      <mesh position={pl(GAUGE.x, GAUGE.yBas + GAUGE.h / 2, Z_POINTEUR - 0.03)}>
        <planeGeometry args={[COLONNE_X * 1.9, GAUGE.h]} />
        <meshBasicMaterial map={texGraduation()} color={tc(tn, 1.05)} toneMapped={false} />
      </mesh>
      {([[-1, cmG], [1, cmD]] as Array<[number, number]>).map(([s, cm]) => (
        <group key={s}>
          <mesh position={pl(s * 2.45, gaugeY(cm), Z_POINTEUR + 0.12)}>
            <planeGeometry args={[1.7, 0.85]} />
            <meshBasicMaterial map={texNombre(`${Math.floor(cm / 100)},${cm % 100}`)} color={tc(tn, 1.05)} toneMapped={false} />
          </mesh>
          <Bloc p={pl(s * 1.5, gaugeY(cm), Z_POINTEUR + 0.1)} s={[1.15, 0.07, 0.07]} c="#D9A93C" t={tn} />
          <Bloc p={pl(s * 0.95, gaugeY(cm), Z_POINTEUR + 0.06)} s={[0.3, 0.3, 0.1]} c="#B5612F" t={tn} r={[0, 0, PIX / 4]} />
          <Lueur p={pl(s * 2.45, gaugeY(cm), Z_POINTEUR + 0.4)} s={3.2 + eclat * 3} c="#FFE2A0" o={0.22 + 0.5 * Math.min(1, eclat)} />
        </group>
      ))}
      <Bloc p={pl(0, (gaugeY(cmG) + gaugeY(cmD)) / 2, Z_POINTEUR + 0.05)} s={[0.1, Math.abs(gaugeY(cmD) - gaugeY(cmG)) + 0.16, 0.07]} c="#E23B2A" t={[1.25, 1.1, 1.0]} />
      <Lueur p={pl(0, (gaugeY(cmG) + gaugeY(cmD)) / 2, Z_POINTEUR + 0.5)} s={2.2 + 2 * Math.min(1, eclat)} c="#FF4A2A" o={0.3 + 0.5 * Math.min(1, eclat)} />
      {/* curseurs : planches qui descendent sur chaque tête (bras de laiton jusqu'aux poteaux) */}
      {([[-1, yG, "G"], [1, yD, "D"]] as Array<[number, number, string]>).map(([s, y, k]) => (
        <group key={k}>
          <Bloc p={pl(s * 4.6, y, -5.6)} s={[2.1, 0.16, 1.9]} c="#6B4527" t={tn} />
          <Bloc p={pl(s * 4.6, y + 0.09, -5.6)} s={[1.9, 0.04, 1.7]} c="#D9A93C" t={tn} />
          <Bloc p={pl(s * 6.3, y, -6.38)} s={[3.8, 0.14, 0.14]} c="#D9A93C" t={tn} />
          <Bloc p={pl(s * 3.62, y - 0.3, -5.7)} s={[0.14, 0.7, 1.2]} c="#6B4527" t={tn} />
        </group>
      ))}
      <Lueur p={pl(-8.2, 7.4, -6.0)} s={3 + 4 * alerte} c="#FF4A2A" o={0.2 + 0.7 * alerte} />
      <Lueur p={pl(8.2, 7.4, -6.0)} s={3 + 4 * alerte} c="#FF4A2A" o={0.2 + 0.7 * alerte} />
      {/* cadran de l'hôtel de ville, bannières à la règle, panneau « PIEDS NUS » et souliers déposés (crépuscule) */}
      <mesh position={pl(TOUR.x, TOUR.yCadran, TOUR.z + 2.45)}>
        <planeGeometry args={[6.4, 6.4]} />
        <meshBasicMaterial map={texCadran()} color={tc(tn, 1.05)} toneMapped={false} />
      </mesh>
      {banns.map((b, i) => (
        <mesh key={i} position={[b.p[0] + Math.sin(b.ry) * 0.9, 6.4, b.p[2] + Math.cos(b.ry) * 0.9]} rotation={[0, b.ry, 0]}>
          <planeGeometry args={[1.5, 4.5]} />
          <meshBasicMaterial map={texBanniere()} color={tc(tn)} toneMapped={false} />
        </mesh>
      ))}
      {dusk && (
        <>
          <mesh position={pl(-4.4, 2.9, -1.2)} rotation={[0, 0.18, 0]}>
            <planeGeometry args={[3.3, 2.2]} />
            <meshBasicMaterial map={texPiedsNus()} color={tc(tn, 1.1)} toneMapped={false} />
          </mesh>
          <Bloc p={pl(-5.8, 1.1, -1.25)} s={[0.2, 2.2, 0.2]} c="#4A2C1B" t={tn} />
          <Bloc p={pl(-3.0, 1.1, -1.25)} s={[0.2, 2.2, 0.2]} c="#4A2C1B" t={tn} />
          <Lueur p={pl(-4.4, 2.9, -0.3)} s={6} c="#FFD79A" o={0.3} />
          <Souliers t={tn} />
        </>
      )}
      {/* lumière : lanternes, fenêtres éclairées, rais du soleil bas, poussière, éclats sur l'estrade */}
      {lampes.map((l, i) => (
        <group key={i}>
          <Lueur p={l} s={7.5} c={dusk ? "#FFC870" : "#FFD79A"} o={dusk ? 0.8 : 0.4} />
          <Tache p={[l[0], 0.06, l[2] + 1.0]} s={[12, 12]} c="#FFC870" o={dusk ? 0.38 : 0.16} />
        </group>
      ))}
      {d.lanternesToise.map((l, i) => (
        <Lueur key={i} p={l} s={8} c="#FFD79A" o={dusk ? 0.75 : 0.4} />
      ))}
      {fen.map((w, i) => (
        <Lueur key={i} p={w} s={3.4} c="#FFC870" o={verrou} />
      ))}
      {!dusk && (
        <>
          <Faisceau p={pl(-34, 46, -70)} dir={[0.5, -1, 1.6]} long={95} rayon={11} c="#FFC870" o={0.05 * soleil} />
          <Faisceau p={pl(-6, 40, -66)} dir={[0.18, -1, 1.5]} long={85} rayon={7} c="#FFD79A" o={0.05 * soleil} />
          <Faisceau p={pl(24, 42, -70)} dir={[-0.4, -1, 1.5]} long={90} rayon={9} c="#FFC870" o={0.045 * soleil} />
          <Tache p={pl(0, STAGE_Y + 0.04, -4.4)} s={[24, 10]} c="#FFD79A" o={0.3} />
          <Tache p={pl(0, 0.05, 6)} s={[34, 22]} c="#FFC870" o={0.14} />
        </>
      )}
      {dusk && <Tache p={pl(0, STAGE_Y + 0.04, -4.4)} s={[22, 10]} c="#FFD79A" o={0.25} />}
      <Poussiere T={T} centre={[cam[0], 5, cam[2] - 10]} demi={[20, 6, 18]} n={110} opacite={dusk ? 0.35 : 0.55} couleur={dusk ? "#CFD6FF" : "#FFE2A8"} taille={0.12} />
      {/* fontaine : gouttes qui montent et retombent */}
      <Nuage
        n={44}
        T={T}
        taille={0.16}
        couleur={dusk ? "#CFE0FF" : "#FFF1D2"}
        opacite={0.8}
        fn={(i, t, o) => {
          const f = (t * 0.9 + alea(i * 3)) % 1;
          const a = alea(i * 5) * PIX * 2;
          const r = Math.sin(f * PIX) * (0.5 + alea(i * 7) * 1.7);
          o[0] = FONTAINE[0] + Math.sin(a) * r;
          o[1] = 4.3 + 4 * f * (1 - f) * (2.4 + alea(i) * 1.4);
          o[2] = FONTAINE[2] + Math.cos(a) * r;
          return true;
        }}
      />
      {/* feuilles d'automne dans l'air */}
      <Nuage
        n={26}
        T={T}
        taille={0.3}
        couleur="#D18A2B"
        opacite={0.85}
        additif={false}
        fn={(i, t, o) => {
          o[0] = cam[0] + (alea(i * 3) - 0.5) * 36 + Math.sin(t * 0.7 + i) * 1.2;
          o[1] = 8 - (((t * (0.7 + alea(i) * 0.6) + alea(i * 5) * 8) % 8) + 0);
          o[2] = cam[2] - 6 - alea(i * 7) * 24 + Math.cos(t * 0.5 + i) * 1.1;
          return true;
        }}
      />
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={dusk ? [0.8, 0.88, 1.08] : [1.12, 1.0, 0.88]} yOmbre={0.07} oOmbre={0.35} />
    </>
  );
};

// ------------------------------------------------------------------ CUISINE
const NUIT_CUISINE: Teinte = [0.8, 0.7, 0.64];
const JOUR_CUISINE: Teinte = [1.18, 1.0, 0.8];
const Papiers: React.FC<{ t: Teinte }> = ({ t }) => {
  const col = tc(t, 1.0);
  const P = ({ w, h, p, ry }: { w: number; h: number; p: V3; ry: number }) => (
    <mesh position={p} rotation={[0, ry, 0]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={repete(texPapier(), w / 2, h / 2)} color={col} toneMapped={false} />
    </mesh>
  );
  return (
    <>
      <P w={12.7} h={4.5} p={cu(-9.65, 4.35, -8.985)} ry={0} />
      <P w={12.7} h={4.5} p={cu(9.65, 4.35, -8.985)} ry={0} />
      <P w={32} h={4.5} p={cu(0, 4.35, 8.975)} ry={PIX} />
      <P w={5.2} h={4.5} p={cu(-15.97, 4.35, -6.4)} ry={PIX / 2} />
      <P w={5.2} h={4.5} p={cu(-15.97, 4.35, 6.4)} ry={PIX / 2} />
      <P w={6.3} h={4.5} p={cu(15.97, 4.35, -5.85)} ry={-PIX / 2} />
      <P w={4.5} h={4.5} p={cu(15.97, 4.35, 6.75)} ry={-PIX / 2} />
      <P w={6.9} h={0.7} p={cu(15.97, 6.25, 0.9)} ry={-PIX / 2} />
    </>
  );
};
/** Les trois lés de papier peint qui cachent le cadre de porte : on les arrache l'un après l'autre (charnière en haut). */
const Les: React.FC<{ T: number; ev: Record<string, number>; t: Teinte }> = ({ T, ev, t }) => {
  const lés: Array<[number, number]> = [[-2.2, ev.pan1], [0, ev.pan2], [2.2, ev.pan3]];
  const col = tc(t, 1.0);
  return (
    <>
      {lés.map(([x, t0], i) => {
        const u = T - t0;
        if (u > 2.3) return null;
        const ang = -1.35 * sm01(u / 0.75);
        const chute = u > 0.8 ? (u - 0.8) * (u - 0.8) * 9 : 0;
        return (
          <group key={i} position={cu(x, 7.0 - chute, -8.7 + (u > 0 ? 0.04 : 0))} rotation={[ang + (u > 0.8 ? -0.5 * Math.min(1, (u - 0.8) * 2) : 0), 0, (u > 0.8 ? 0.35 * (i - 1) * Math.min(1, u - 0.8) : 0)]}>
            <mesh position={[0, -3.5, 0]}>
              <planeGeometry args={[2.22, 7.0]} />
              <meshBasicMaterial map={repete(texPapier(), 1.11, 3.5)} color={col} toneMapped={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

/** Hauteur (m) à un âge donné (interpolation lissée entre deux traits). */
const hAge = (tab: number[], age: number) => {
  const i = Math.max(0, Math.min(tab.length - 2, Math.floor(age)));
  return mel(tab[i], tab[i + 1], sm01(age - i));
};
export const agePerso = (T: number, ev: Record<string, number>) => 12 * Math.pow(k01(T, ev.timelapseDebut, ev.timelapseFin), 1.15);
export const ECH_M = 1.85 / 2.93;
export const POS_BEBE: V3 = cu(-0.55, 0, -6.2);
export const POS_GEANTE: V3 = cu(0.75, 0, -7.4);

const Chrono: React.FC<{ T: number; frame: number; ev: Record<string, number>; t: Teinte }> = ({ T, frame, ev, t }) => {
  if (T < ev.timelapseDebut - 0.05 || T > ev.timelapseFin + 0.05) return null;
  const age = agePerso(T, ev);
  const sf = hAge(H_FILS, age) * ECH_M;
  const sm = hAge(H_MERE, age) * ECH_M;
  const etiquette = age < 0.35 ? "naissance" : `${Math.max(1, Math.round(age))} an${Math.round(age) > 1 ? "s" : ""}`;
  const poseM = age < 2.6 ? poseGeante(T) : poseMere(T);
  return (
    <>
      <Avatar p={POS_BEBE} ry={0} pose={poseGarcon(T)} tenue={T_FILS} emotion={age < 0.6 ? "curieux" : "sourire"} frame={frame} graine={0.5} teinte={t} echelle={sf} />
      <Avatar p={POS_GEANTE} ry={0} pose={poseM} tenue={T_MERE_NUE} emotion={age > 10.2 ? "apaise" : "sourire"} frame={frame} graine={0.8} teinte={t} echelle={sm}>
        <Jupe y0={0} t={t} />
        <group position={[0, HANCHE, 0]} rotation={[poseM.torse ?? 0, 0, 0]}>
          <group position={[0, 1.0, 0]} rotation={[poseM.tete?.[1] ?? 0, poseM.tete?.[0] ?? 0, 0, "YXZ"]}>
            <Bloc p={[0, 1.12, -0.24]} s={[0.5, 0.36, 0.42]} c="#8B5A36" t={t} />
            <Bloc p={[0, 0.76, 0.43]} s={[0.88, 0.08, 0.08]} c="#EDD8A4" t={t} />
          </group>
        </group>
      </Avatar>
      <sprite position={[POS_BEBE[0] - 0.1, 0.45 + sf * 2.95 + 1.0, POS_BEBE[2] + 0.5]} scale={[1.9, 0.83, 1]} renderOrder={9}>
        <spriteMaterial map={texEtiquette(etiquette)} transparent depthWrite={false} fog={false} />
      </sprite>
    </>
  );
};

const Cuisine: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const d = zones.donneesCuisine;
  const nuit = k01(T, ev.soir - 0.1, ev.soir);
  const tl0 = T >= ev.timelapseDebut && T <= ev.timelapseFin ? Math.sin((agePerso(T, ev) / 12) * PIX * 6.5) * 0.14 : 0;
  const base = mix3(JOUR_CUISINE, NUIT_CUISINE, nuit);
  const t: Teinte = [base[0] * (1 + tl0), base[1] * (1 + tl0 * 0.7), base[2] * (1 + tl0 * 0.4)];
  const tl: Teinte = mix3([1.3, 1.12, 0.88], [1.15, 1.0, 0.8], nuit);
  const liste = acteursDe(data, T, cam, (p) => lieuDe(p) === "cuisine", 70);
  const mere = acteurAff(data, "mere", T);
  const nue = T >= ev.talonsRetires + 0.5 && T < ev.s9 - 0.3;
  const lanterneF = acteurAff(data, "fils", T);
  const fa = nuit * (1 - k01(T, ev.s8 + 1, ev.s8 + 1.5)); // la lanterne du garçon éclaire encore la scène
  const kStrip = k01(T, ev.papierPeint, ev.pan3 + 1.0);
  const lampeO = 0.25 + 0.4 * (1 - nuit * 0.3);
  const jour = 1 - nuit;
  const sol: V3 = lanterneF ? lanterneF.p : [0, 0, 0];
  const marques = T >= ev.pan1 + 0.2;
  return (
    <>
      <Zone g={zones.cuisine} t={t} />
      <Zone g={zones.cuisineLum} t={tl} />
      <Papiers t={t} />
      {/* tapis, nappe, rideaux */}
      <mesh position={cu(TABLE.x, 0.045, TABLE.z)} rotation={[-PIX / 2, 0, 0]}>
        <circleGeometry args={[4.8, 28]} />
        <meshBasicMaterial map={texTapis()} color={tc(t, 1.05)} toneMapped={false} />
      </mesh>
      <mesh position={cu(TABLE.x, TABLE.h + 0.03, TABLE.z)} rotation={[-PIX / 2, 0, 0]}>
        <circleGeometry args={[3.38, 28]} />
        <meshBasicMaterial map={texNappe()} color={tc(t, 1.05)} toneMapped={false} />
      </mesh>
      {[-4.3, 4.3].map((z) => (
        <mesh key={z} position={cu(-15.8, 4.5, z)} rotation={[0, PIX / 2, 0]}>
          <planeGeometry args={[1.9, 4.7]} />
          <meshBasicMaterial map={texRideau()} color={tc(t, 1.05)} toneMapped={false} />
        </mesh>
      ))}
      {/* lampe à huile au-dessus de la table, poêle, vapeur, lumière de la fenêtre */}
      <group position={d.lampe}>
        <Bloc p={[0, 0.9, 0]} s={[0.05, 3.6, 0.05]} c="#2E2A28" t={t} />
        <Bloc p={[0, -0.1, 0]} s={[0.7, 0.6, 0.7]} c="#2E2A28" t={t} />
        <Bloc p={[0, -0.1, 0]} s={[0.55, 0.5, 0.55]} c="#FFD27A" brut />
      </group>
      <Lueur p={d.lampe} s={9} c="#FFC870" o={lampeO + 0.15} />
      <Tache p={cu(TABLE.x, TABLE.h + 0.07, TABLE.z)} s={[8, 8]} c="#FFD79A" o={0.34} />
      <Tache p={cu(TABLE.x, 0.08, TABLE.z)} s={[14, 14]} c="#FFC870" o={0.2} />
      <Lueur p={d.poele} s={5} c="#FF9A3C" o={0.55 + 0.1 * Math.sin(T * 9)} />
      <Tache p={cu(-12.0, 0.07, -4.2)} s={[7, 5]} c="#FF9A3C" o={0.3} />
      <Nuage n={18} T={T} taille={0.5} couleur="#F2E6D0" opacite={0.35} additif={false} fn={(i, tt, o) => {
        const f = (tt * 0.5 + alea(i)) % 1;
        o[0] = cu(-11.9, 0, 0)[0] + Math.sin(f * 6 + i) * 0.35;
        o[1] = 3.9 + f * 2.8;
        o[2] = -7.0 + Math.cos(f * 5 + i) * 0.3;
        return true;
      }} />
      <Lueur p={cu(-15, 4.4, 0)} s={15} c={nuit > 0.5 ? "#9FB4E8" : "#FFD79A"} o={nuit > 0.5 ? 0.3 : 0.6} />
      <Faisceau p={cu(-15.5, 5.2, 0)} dir={[1, -0.55, 0.12]} long={26} rayon={3.4} c={nuit > 0.5 ? "#9FB4E8" : "#FFD79A"} o={nuit > 0.5 ? 0.04 : 0.08} />
      <Faisceau p={cu(-15.5, 4.2, 1.5)} dir={[1, -0.5, -0.1]} long={22} rayon={2.4} c={nuit > 0.5 ? "#9FB4E8" : "#FFE2A8"} o={nuit > 0.5 ? 0.03 : 0.06} />
      <Tache p={cu(-9, 0.07, 0)} s={[12, 9]} c={nuit > 0.5 ? "#9FB4E8" : "#FFD79A"} o={nuit > 0.5 ? 0.12 : 0.34 * jour} />
      <Poussiere T={T} centre={cu(-4, 4, 0)} demi={[10, 3.5, 8]} n={90} opacite={0.55} couleur="#FFE2A8" taille={0.09} />
      {/* le cadre de porte : traits de crayon sur les deux jambages, « 2 m 57 », halo qui suit la lecture */}
      {marques && (
        <>
          <mesh position={cu(-2.16, CADRE.haut / 2, CADRE.z + 0.02)}>
            <planeGeometry args={[CADRE.jambe, CADRE.haut]} />
            <meshBasicMaterial map={texCadreFils()} color={tc(t, 1.05)} toneMapped={false} />
          </mesh>
          <mesh position={cu(2.16, CADRE.haut / 2, CADRE.z + 0.02)}>
            <planeGeometry args={[CADRE.jambe, CADRE.haut]} />
            <meshBasicMaterial map={texCadreMere()} color={tc(t, 1.05)} toneMapped={false} />
          </mesh>
          <mesh position={cu(2.16, 4.98, CADRE.z + 0.04)}>
            <planeGeometry args={[1.4, 0.7]} />
            <meshBasicMaterial map={tex257()} transparent depthWrite={false} color={tc(t, 1.1)} toneMapped={false} opacity={k01(T, ev.trait257 - 0.15, ev.trait257 + 0.25)} />
          </mesh>
          {/* halo de crayon sur les traits qui montent (colonne du fils), puis qui descendent (colonne de la mère) */}
          {T >= ev.traitsMontent - 0.3 && T < ev.traitsDescendent + 1.6 && (
            <Lueur p={cu(-2.16, mel(0.9, 3.0, k01(T, ev.traitsMontent, ev.traitsDescendent)), CADRE.z + 0.6)} s={3.6} c="#FFE2A8" o={0.55 * (1 - k01(T, ev.traitsDescendent - 0.3, ev.traitsDescendent))} />
          )}
          {T >= ev.traitsDescendent - 0.3 && T < ev.timelapseDebut + 0.2 && (
            <Lueur p={cu(2.16, mel(4.8, 3.0, k01(T, ev.traitsDescendent, ev.traitsDescendent + 1.4)), CADRE.z + 0.6)} s={3.6} c="#FFE2A8" o={0.55} />
          )}
          <Lueur p={cu(0, 3.6, -8.2)} s={15} c="#FFC766" o={0.32 * fa} />
          <Tache p={cu(0, 0.08, -7.2)} s={[7, 4]} c="#FFC766" o={0.34 * fa} />
        </>
      )}
      {T < ev.pan3 + 3.4 && <Les T={T} ev={ev} t={t} />}
      {kStrip > 0 && kStrip < 1 && <Etincelles T={T} t0={ev.pan1} p={cu(-1.0, 3.2, -8.0)} n={16} r={0.9} dur={1.3} couleur="#EDD8A4" taille={0.18} />}
      <Chrono T={T} frame={frame} ev={ev} t={t} />
      {/* lumière de la lanterne du garçon sur le sol */}
      {fa > 0.1 && lanterneF && <Tache p={[sol[0], 0.09, sol[2] + 0.4]} s={[10, 10]} c="#FFC766" o={0.34 * fa} />}
      {/* bol et cuillère sur la table (repas à genoux), chaussures retirées */}
      {T >= ev.genoux - 1 && T < ev.boule && (
        <group position={cu(-0.6, TABLE.h + 0.05, 5.75)}>
          <Bloc p={[0, 0.18, 0]} s={[0.9, 0.36, 0.9]} c="#C9A878" t={t} />
          <Bloc p={[0, 0.34, 0]} s={[0.7, 0.06, 0.7]} c="#8E3B1F" t={t} />
        </group>
      )}
      {nue && (
        <>
          <Escarpin p={cu(2.4, 0, -4.9)} ry={0.5} t={t} couche={false} />
          <Escarpin p={cu(2.6, 0, -6.1)} ry={-0.3} t={t} couche />
        </>
      )}
      {([["mere", "1,60 m", ev.m160 - 0.1, ev.m160 + 2.0], ["fils", "1,59 m", ev.m159 - 0.1, ev.m159 + 1.5], ["fils", "+ 4 cm", ev.grandit + 0.3, ev.grandit + 1.9], ["mere", "1,48 m", ev.mere148 - 0.2, ev.mere148 + 1.7]] as Array<[string, string, number, number]>).map(([id, txt, t0, t1], i) => {
        const a = T >= t0 && T <= t1 ? acteurAff(data, id, T) : null;
        if (!a) return null;
        const op = k01(T, t0, t0 + 0.2) * (1 - k01(T, t1 - 0.25, t1));
        return (
          <sprite key={i} position={[a.p[0], a.p[1] + 2.95 * a.echelle + 0.95, a.p[2]]} scale={[2.1, 0.92, 1]} renderOrder={9}>
            <spriteMaterial map={texEtiquette(txt)} transparent opacity={op} depthWrite={false} fog={false} />
          </sprite>
        );
      })}
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={t} yOmbre={0.07} oOmbre={0.4} />
      {mere && null}
    </>
  );
};

// ------------------------------------------------------------------ CHAMBRE DU FILS
const ChambreFils: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const t: Teinte = [0.62, 0.66, 0.98];
  const liste = acteursDe(data, T, cam, (p) => lieuDe(p) === "fils", 60);
  return (
    <>
      <Zone g={zones.fils} t={t} />
      <Zone g={zones.filsLum} t={[1.2, 1.2, 1.3]} />
      <mesh position={fi(-5.6, 3.9, -7.92)}>
        <planeGeometry args={[5.8, 2.9]} />
        <meshBasicMaterial map={texDessins()} color={tc(t, 1.25)} toneMapped={false} />
      </mesh>
      <Lueur p={fi(4.6, 3.9, -7.4)} s={12} c="#9FB4FF" o={0.5} />
      <Faisceau p={fi(4.6, 4.2, -7.8)} dir={[-0.55, -0.55, 1]} long={22} rayon={3.2} c="#9FB4FF" o={0.06} />
      <Tache p={fi(-1.0, 0.07, -3.0)} s={[12, 9]} c="#9FB4FF" o={0.14} />
      <Lueur p={fi(-4.9, 2.2, -7.0)} s={4.5} c="#FFC870" o={0.6 + 0.1 * Math.sin(T * 8)} />
      <Tache p={fi(-5.0, 0.07, -5.5)} s={[8, 6]} c="#FFC870" o={0.2} />
      <Lueur p={fi(-7.5, 3.4, -5.1)} s={6} c="#FFD79A" o={0.12} />
      <Poussiere T={T} centre={fi(0, 3.5, 0)} demi={[9, 3, 6]} n={60} opacite={0.35} couleur="#CFD8FF" taille={0.08} />
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={t} yOmbre={0.05} oOmbre={0.3} />
    </>
  );
};

// ------------------------------------------------------------------ CHAMBRE DE LA MÈRE
const ChambreMere: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const t: Teinte = [0.68, 0.64, 0.88];
  const liste = acteursDe(data, T, cam, (p) => lieuDe(p) === "mere", 60);
  const l = LIT_MERE;
  return (
    <>
      <Zone g={zones.mere} t={t} />
      <Zone g={zones.mereLum} t={[1.2, 1.15, 1.25]} />
      {/* édredon sur le corps (les talons dépassent au pied du lit) */}
      <Bloc p={me(0, 2.4, -0.28)} s={[5.5, 0.8, 1.86]} c="#8E3B1F" t={t} />
      <Bloc p={me(0, 2.46, -1.25)} s={[5.6, 0.32, 0.42]} c="#EDD8A4" t={t} />
      {[-1, 1].map((s) => (
        <Escarpin key={s} p={me(s * 0.55, 1.6, 0.85)} ry={Math.PI / 2} t={t} couche />
      ))}
      <Bloc p={me(0, 1.78, -2.7)} s={[3.4, 0.36, 1.7]} c="#F2E3BA" t={t} />
      <Lueur p={me(0, 4.6, -8.2)} s={16} c="#9FB4FF" o={0.42} />
      <Faisceau p={me(0, 5.2, -8.6)} dir={[0.05, -0.7, 1]} long={22} rayon={4.2} c="#9FB4FF" o={0.05} />
      <Tache p={me(0, l.h + 0.15, -1.5)} s={[10, 8]} c="#9FB4FF" o={0.12} />
      {[-4.8, 4.8].map((x) => (
        <group key={x}>
          <Lueur p={me(x, 2.9, -3.5)} s={4.6} c="#FFC870" o={0.6 + 0.1 * Math.sin(T * 7 + x)} />
          <Tache p={me(x, 2.1, -3.5)} s={[6, 6]} c="#FFC870" o={0.2} />
        </group>
      ))}
      <Lueur p={me(-9.8, 3.0, -8.0)} s={5} c="#9FB4FF" o={0.2} />
      <Poussiere T={T} centre={me(0, 4, -2)} demi={[9, 3, 6]} n={60} opacite={0.35} couleur="#CFD8FF" taille={0.08} />
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={t} yOmbre={0.05} oOmbre={0.3} />
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeToise: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construireToise(), []);
  const T = frame / 30;
  const lieu = lieuDe(e.cam.pos);
  return (
    <>
      {lieu === "place" && <Place zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "cuisine" && <Cuisine zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "fils" && <ChambreFils zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "mere" && <ChambreMere zones={zones} T={T} frame={frame} e={e} data={data} />}
    </>
  );
};
void [KC, STALLE_D, STALLE_G, SUD, K_VIS_MERE, AGES, texAuvent, semelle, mel, E_FILS];
