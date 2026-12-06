/**
 * Lieu « atelier » — décor dynamique : ciel du soir (ambre → turquoise), lampadaires et vitrines (halos, flaques de lumière), atelier chaud (lampes, chalumeau,
 * poêle, faisceaux de lune, poussière d'or, souvenirs qui montent des verres fêlés), verre qui éclate au ralenti, portrait du père qui s'efface, cuisine du
 * morceau de verre, fissures et reflet. Ambiance (e.ambiance) : « place » (défaut), « atelier », « verre » (dans le verre), « reflet@k » (retour, reflet).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Tache, Zone, Ciel, type DonneesConte, type EtatConte } from "../../../lib";
import { construireAtelier, KX, LAMP_I, type ZonesAtelier } from "./monde";
import { CielDeg, Incrust, PI, PointsFn, Persos, alea, k01, sm, texCielDeg } from "./outils";
import { VerreEclats, texEnseigne, texFissures, texPortrait, texReflet } from "./objets";
import { eclats1, eclats2 } from "./histoire";
import { halo } from "../../../../textures";
import { retoucheAtelier } from "./persos";

type Ev = Record<string, number>;

const T_EXT: Teinte = [0.6, 0.82, 1.06];
const T_EXTL: Teinte = [1.35, 1.1, 0.8];
const T_INT: Teinte = [1.3, 1.02, 0.78];
const T_INTL: Teinte = [1.7, 1.4, 1.0];
const T_CUIS: Teinte = [1.28, 1.05, 0.84];
const T_CUISL: Teinte = [1.6, 1.4, 1.1];

export const CIEL_SOIR = texCielDeg("atelier-soir", ["#0A2A38", "#16616C", "#D88A4C", "#F6BE70"]);

const dedansAtelier = (p: V3) => p[0] < 100 && p[2] < -0.4;
const dedansCuisine = (p: V3) => p[0] > 300;

export const MondeAtelier: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo<ZonesAtelier>(() => construireAtelier(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const cuis = dedansCuisine(cam);
  const amb = e.ambiance ?? "place";
  const fl = 1 + 0.06 * Math.sin(T * 17) + 0.04 * Math.sin(T * 7.3 + 1) + 0.03 * Math.sin(T * 29);
  const souvenirs = k01(T, ev.atelier_objets - 0.2, ev.atelier_objets + 1.2) * (1 - k01(T, ev.atelier_folle + 0.6, ev.atelier_tende));
  const tVerre: Teinte = [0.95 + 0.1 * souvenirs, 1.12 + 0.12 * souvenirs, 1.12 + 0.12 * souvenirs].map((x) => x * (1 + 0.05 * Math.sin(T * 2.2))) as Teinte;
  const stage = T < ev.atelier_visage ? 0 : T < ev.atelier_voix ? 1 : T < ev.atelier_existence ? 2 : 3;
  const kPort = stage === 0 ? 0 : stage === 1 ? k01(T, ev.atelier_visage, ev.atelier_visage + 1.2) : stage === 2 ? k01(T, ev.atelier_voix, ev.atelier_voix + 1.2) : k01(T, ev.atelier_existence, ev.atelier_existence + 1.4);
  const ref = /^reflet@([0-9.]+)$/.exec(amb);
  const tRef = ref ? Number(ref[1]) : 0;
  const e1 = eclats1(ev);
  const e2 = eclats2(ev);
  const teinteP = (p: V3): Teinte => (dedansCuisine(p) ? T_CUIS : dedansAtelier(p) ? ([1.3, 1.02, 0.78] as Teinte) : ([0.66, 0.86, 1.08] as Teinte));
  const lampes = z.lampes;

  return (
    <>
      <CielDeg cam={cam} tex={CIEL_SOIR} />
      <sprite position={[cam[0] - 30, cam[1] + 20, cam[2] - 250]} scale={[300, 150, 1]} renderOrder={-26}>
        <spriteMaterial map={halo()} color="#FFB45C" transparent opacity={0.6} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={[cam[0] - 30, cam[1] + 14, cam[2] - 249]} scale={[110, 70, 1]} renderOrder={-25}>
        <spriteMaterial map={halo()} color="#FFE2A0" transparent opacity={0.7} depthWrite={false} fog={false} />
      </sprite>
      <Ciel etoiles lune={[cam[0] + 170, cam[1] + 150, cam[2] - 330]} rayonLune={13} couleurLune="#E8FFF8" />

      <Zone g={z.ext} t={T_EXT} />
      <Zone g={z.extL} t={[T_EXTL[0] * fl, T_EXTL[1] * fl, T_EXTL[2] * fl]} />
      <Zone g={z.int} t={T_INT} />
      <Zone g={z.intL} t={[T_INTL[0] * fl, T_INTL[1] * fl, T_INTL[2] * fl]} />
      <Zone g={z.verre} t={tVerre} />
      <Zone g={z.cuis} t={T_CUIS} />
      <Zone g={z.cuisL} t={T_CUISL} />
      <Zone g={z.cuisV} t={tVerre} />

      {/* vitres de la façade : voile turquoise + reflets en biais */}
      {[[-9.8, 10.4], [9.6, 9.2]].map(([x, w], i) => (
        <group key={i} position={[x, 4.0, -0.1]}>
          <mesh renderOrder={3}>
            <planeGeometry args={[w, 5.2]} />
            <meshBasicMaterial color="#6FE0DA" transparent opacity={0.11} depthWrite={false} />
          </mesh>
          {[-0.28, 0.12, 0.42].map((k, j) => (
            <mesh key={j} position={[k * w, 0, 0.01]} rotation={[0, 0, -0.5]} renderOrder={3}>
              <planeGeometry args={[0.35 + j * 0.2, 6.4]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.07 + j * 0.02} depthWrite={false} />
            </mesh>
          ))}
        </group>
      ))}
      {/* enseigne */}
      <group position={[0, 8.0, 0.62]}>
        <mesh>
          <planeGeometry args={[9.6, 2.06]} />
          <meshBasicMaterial map={texEnseigne()} color={[1.1, 1.0, 0.9] as unknown as THREE.ColorRepresentation} toneMapped={false} />
        </mesh>
      </group>

      {/* ---------- lumières de la place */}
      {lampes.map((p, i) => (
        <group key={i}>
          <Lueur p={p} s={9 * (0.96 + 0.05 * Math.sin(T * 5 + i * 2))} c="#FFC766" o={0.7} />
          <Lueur p={p} s={3} c="#FFF1C4" o={0.9} />
          <Tache p={[p[0], 0.1, p[2]]} s={[17, 17]} c="#FFB95C" o={0.34} />
        </group>
      ))}
      <Tache p={[-9.8, 0.1, 7]} s={[17, 11]} c="#FFB95C" o={0.34} />
      <Tache p={[9.6, 0.1, 7]} s={[14, 11]} c="#FFB95C" o={0.3} />
      <Tache p={[0, 0.12, 4.6]} s={[10, 12]} c="#FFC878" o={0.42} />
      <Lueur p={[-9.8, 4, 1.0]} s={16} c="#FFB45C" o={0.22} />
      <Lueur p={[9.6, 4, 1.0]} s={14} c="#FFB45C" o={0.2} />
      <Lueur p={[0, 3, 1.6]} s={11} c="#FFC878" o={0.3} />
      <Tache p={[22, 1.4, 28]} s={[12, 12]} c="#8FF0E6" o={0.3} />
      <Lueur p={[22, 4.5, 28]} s={12} c="#BFFFF6" o={0.14} />
      {/* eau de la fontaine */}
      <PointsFn n={46} T={T} taille={0.34} couleur="#CFFBF4" opacite={0.85} fn={(i, t, o) => {
        const u = (((t * 0.8 + alea(i) * 3) % 1) + 1) % 1;
        const a = (i / 46) * PI * 2 * 3;
        const r = 2.6 * u;
        o[0] = 22 + Math.sin(a) * r;
        o[1] = 4.6 + 2.2 * (1 - (2 * u - 1) * (2 * u - 1)) - (u > 0.5 ? 0 : 0);
        o[2] = 28 + Math.cos(a) * r;
        return true;
      }} />

      {/* ---------- lumières de l'atelier */}
      {LAMP_I.map((p, i) => (
        <group key={i}>
          <Lueur p={[p[0], p[1] - 0.2, p[2]]} s={12 * fl} c="#FFB95C" o={0.5} />
          <Lueur p={[p[0], p[1] - 0.2, p[2]]} s={3.4} c="#FFEAB5" o={0.9} />
          <Faisceau p={[p[0], p[1] - 0.45, p[2]]} dir={[0, -1, 0]} long={p[1] - 0.2} rayon={3.8} c="#FFC878" o={0.055} />
          <Tache p={[p[0], 0.1, p[2]]} s={[15, 15]} c="#FFB95C" o={0.3} />
        </group>
      ))}
      {/* chalumeau : flamme bleue-blanche et halo orange */}
      <group>
        <Lueur p={[-4.02, 2.35, -12.55]} s={(1.2 + 0.2 * Math.sin(T * 31)) * (0.9 + 0.1 * fl)} c="#BFE4FF" o={0.95} />
        <Lueur p={[-4.02, 2.35, -12.55]} s={5.5 * fl} c="#FF9A3E" o={0.5} />
        <Tache p={[-4.0, 1.64, -13.0]} s={[7, 4]} c="#FFB35C" o={0.5} />
        <Faisceau p={[-4.02, 2.3, -13.3]} dir={[0, -0.05, 1]} long={1.1} rayon={0.22} c="#9FD8FF" o={0.35} />
      </group>
      <Lueur p={[1.9, 3.5, -13.9]} s={6} c="#FFD488" o={0.5} />
      <Tache p={[0, 1.64, -13]} s={[10, 5]} c="#FFD488" o={0.34} />
      {/* poêle */}
      <Lueur p={[-13.4, 1.4, -8.2]} s={9 * fl} c="#FF7A2A" o={0.5} />
      <Tache p={[-11.5, 0.1, -8.2]} s={[9, 8]} c="#FF8A3A" o={0.4} />
      {/* clair de lune par les fenêtres de droite */}
      {[-19.5, -7].map((zz, i) => (
        <group key={i}>
          <Faisceau p={[17.6, 6.4, zz]} dir={[-0.78, -0.5, 0.06]} long={26} rayon={3.0} c="#6FE0D8" o={0.075} />
          <Lueur p={[17.4, 4.6, zz]} s={9} c="#6FE0D8" o={0.28} />
          <Tache p={[9.5, 0.1, zz + 1]} s={[12, 6]} c="#6FE0D8" o={0.2} />
        </group>
      ))}
      {/* lustre de tessons */}
      <Lueur p={[0, 5.4, -6.5]} s={6.5} c="#9FF0E8" o={0.38} />
      <Lueur p={[0, 5.4, -6.5]} s={2.2} c="#FFFFFF" o={0.6} />
      {/* portrait et bougies de la console */}
      <Lueur p={[-1.6, 2.7, -25.4]} s={3.4 * fl} c="#FFC24A" o={0.7} />
      <Lueur p={[1.6, 2.7, -25.4]} s={3.4 * fl} c="#FFC24A" o={0.7} />
      <Lueur p={[0, 5.0, -25]} s={14} c="#FFC878" o={0.25 + 0.15 * souvenirs} />
      <Lueur p={[-3.7, 6.1, -26.0]} s={5} c="#FFD488" o={0.6} />
      <Lueur p={[3.7, 6.1, -26.0]} s={5} c="#FFD488" o={0.6} />
      {/* portrait : l'image se vide en quatre temps */}
      <group position={[0, 4.9, -26.22]}>
        <mesh>
          <planeGeometry args={[3.6, 4.5]} />
          <meshBasicMaterial map={texPortrait(Math.min(3, stage))} color={[1.25, 1.12, 0.95] as unknown as THREE.ColorRepresentation} toneMapped={false} />
        </mesh>
        {stage < 3 && (
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[3.6, 4.5]} />
            <meshBasicMaterial map={texPortrait(Math.min(3, stage + 1))} color={[1.25, 1.12, 0.95] as unknown as THREE.ColorRepresentation} transparent opacity={sm(kPort)} depthWrite={false} toneMapped={false} />
          </mesh>
        )}
      </group>

      {/* ---------- poussière d'or dans la salle */}
      <PointsFn n={90} T={T} taille={0.2} couleur="#FFE2A0" opacite={0.55} fn={(i, t, o) => {
        const a = alea(i * 3) * 34 - 17;
        const zz = -24 + alea(i * 7) * 22;
        o[0] = a + Math.sin(t * 0.3 + i) * 0.7;
        o[1] = 1 + (((alea(i * 5) * 7 + t * (0.1 + alea(i) * 0.1)) % 7) + 7) % 7;
        o[2] = zz + Math.cos(t * 0.25 + i * 1.3) * 0.7;
        return true;
      }} />
      {/* étincelles sur les verres (fonds d'étagères) */}
      <PointsFn n={110} T={T} taille={0.24} couleur="#E4FFFB" opacite={0.7} fn={(i, t, o) => {
        const side = i % 3;
        if (side === 0) {
          o[0] = -17 + alea(i * 3) * 34;
          o[1] = 1.7 + alea(i * 5) * 6.2;
          o[2] = -24.4;
        } else {
          o[0] = (side === 1 ? -1 : 1) * 17;
          o[1] = 1.8 + alea(i * 5) * 6.2;
          o[2] = -23 + alea(i * 7) * 19;
        }
        return Math.sin(t * (2 + alea(i) * 3) + i * 4.1) > 0.78;
      }} />
      {/* souvenirs : points turquoise qui montent des verres quand la réparatrice les évoque */}
      {souvenirs > 0.01 && (
        <PointsFn n={100} T={T} taille={0.34} couleur="#9FF0E8" opacite={0.9 * souvenirs} fn={(i, t, o) => {
          const u = (((t * (0.12 + alea(i) * 0.1) + alea(i * 9)) % 1) + 1) % 1;
          const side = i % 3;
          if (side === 0) {
            o[0] = -17 + alea(i * 3) * 34;
            o[2] = -24.2 + Math.sin(t + i) * 0.3;
          } else {
            o[0] = (side === 1 ? -1 : 1) * (16.6 - u * 1.5);
            o[2] = -23 + alea(i * 7) * 19;
          }
          o[1] = 2 + u * 6 + Math.sin(t * 1.3 + i) * 0.2;
          return true;
        }} />
      )}

      {/* ---------- verres qui tombent / éclatent */}
      <VerreEclats T={T} p={e1} />
      {T >= ev.atelier_jete && <VerreEclats T={T} p={e2} />}

      {/* ---------- cuisine du verre */}
      {cuis && (
        <>
          <Lueur p={[KX, 4.8, -11.2]} s={20} c="#FFE6A8" o={0.7} />
          <Lueur p={[KX, 4.8, -11.2]} s={9} c="#FFFFFF" o={0.45} />
          <Faisceau p={[KX, 6.0, -11.6]} dir={[0, -0.45, 1]} long={13} rayon={4.4} c="#FFE9B0" o={0.07} />
          <Lueur p={[KX, 5.6, -3.5]} s={11} c="#FFD488" o={0.4} />
          <Lueur p={[KX - 7.2, 1.7, -9.6]} s={5} c="#FF8A2A" o={0.5} />
          <Tache p={[KX, 0.1, -4]} s={[14, 10]} c="#FFD488" o={0.3} />
          <PointsFn n={60} T={T} taille={0.16} couleur="#FFF0C0" opacite={0.65} fn={(i, t, o) => {
            o[0] = KX - 8 + alea(i * 3) * 16 + Math.sin(t * 0.4 + i) * 0.5;
            o[1] = 0.8 + (((alea(i * 5) * 6 + t * 0.15) % 6) + 6) % 6;
            o[2] = -11 + alea(i * 7) * 14 + Math.cos(t * 0.3 + i) * 0.5;
            return true;
          }} />
          <PointsFn n={14} T={T} taille={0.5} couleur="#FFFFFF" opacite={0.3} fn={(i, t, o) => {
            const u = (((t * 0.35 + i / 14) % 1) + 1) % 1;
            o[0] = KX - 1.6 + Math.sin(u * 5 + i) * 0.3;
            o[1] = 3.1 + u * 2.4;
            o[2] = -3.9 + Math.cos(u * 4 + i) * 0.2;
            return true;
          }} />
        </>
      )}

      {/* ---------- personnages */}
      <Persos lieu="atelier" data={data} T={T} frame={frame} cam={cam} teinte={(p) => teinteP(p)} retouche={(id, a, tt) => retoucheAtelier(data, id, a, tt)} />

      {/* ---------- incrustations : vue de l'intérieur du verre (fissures) et reflet */}
      <Incrust e={e} tex={texFissures()} w={1} h={1} o={amb === "verre" ? 0.62 : 0} additif />
      {ref && <ReflEclat e={e} k={tRef} />}
    </>
  );
};


/** Reflet de la cuisine dans l'éclat : image-souvenir découpée en éclat, au centre de l'écran. */
const ReflEclat: React.FC<{ e: EtatConte; k: number }> = ({ e, k }) => (
  <>
    <Incrust e={e} tex={texReflet()} x={0.0} y={0.02} w={0.5} h={0.62} o={Math.min(1, k * 1.2)} />
  </>
);

export const cielAtelier = (e?: EtatConte) => e?.ciel ?? "#0A2A38";
