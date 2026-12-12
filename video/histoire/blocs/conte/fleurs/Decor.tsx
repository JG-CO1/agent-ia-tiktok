/**
 * « Règle n°9 » (fleurs) — le monde, en mode cinéma. Cinq lieux : la ville de printemps (0), la cuisine au soleil du matin (1), la chambre du narrateur
 * la nuit (2), la chambre de la mère à l'aube (3), le cabinet du dentiste (4).
 * Lumières : ville = soleil de printemps haut et chaud, ciel bleu tendre (ombres nettes mais douces) ; au final (`matin`), soleil bas et doré, ombres longues.
 * Cuisine = soleil du matin par la fenêtre + suspension chaude. Chambre = lune bleue par la fenêtre, lumière chaude du couloir quand la porte s'ouvre,
 * le réveil vert. Chambre de la mère = aube bleutée + lampe chaude sur la commode (le vase). Cabinet = blanc froid + scialytique.
 * Le jeu de lumières est FIXE dans un lieu (seules positions et intensités varient : aucune recompilation des matériaux).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { accessoires, decor } from "./decors";
import { E, acteurs, type DonneesF } from "./histoire";
import { CABINET, CHAMBRE, CHAMBRE_MERE, CHEVET, COMMODE, CUISINE, PORTE_CH, type V3 } from "./monde";
import { Dessin, liste, repereEcran, type Liste } from "./objets";
import { figure } from "./persos";
import { k01 } from "./poses";
import { texAccroche, texCiel } from "./toile";

/** État d'un plan : `lieu` ; `texte` = apparition du texte d'accroche ; `matin` = 0 plein jour → 1 soleil bas du matin (final). */
export type EtatF = EtatConte & { lieu: number; texte?: number; matin?: number };

const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString();
const mix3 = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));

const Ville: React.FC<{ e: EtatF }> = ({ e }) => {
  const k = e.matin ?? 0;
  const look = e.cam.look;
  const cible: V3 = [look[0], Math.max(0, look[1] - 1.5), look[2]];
  // soleil de printemps (haut, derrière l'épaule gauche de la caméra) → soleil du matin (bas, doré, dans le dos de la caméra qui monte la rue)
  const sol: V3 = [cible[0] + mix3(-16, -10, k), cible[1] + mix3(30, 12, k), cible[2] + mix3(14, -20, k)];
  return (
    <>
      <AmbianceCine ciel={mix("#CFE2FF", "#FFE2BC", k)} sol={mix("#6E7A4A", "#7A6248", k)} i={mix3(0.9, 0.75, k)} />
      <EnvCine i={0.34} />
      <SoleilCine pos={sol} cible={cible} couleur={mix("#FFF0D8", "#FFC98A", k)} i={mix3(3.0, 3.3, k)} zone={24} portee={110} rayon={2.4} ombre={0.78} />
    </>
  );
};

const Cuisine: React.FC = () => (
  <>
    <AmbianceCine ciel="#FFF1DC" sol="#6A4A30" i={0.75} />
    <EnvCine i={0.38} />
    {/* soleil du matin par la fenêtre du fond : un rai chaud sur la table */}
    <SoleilCine pos={[1.2, 9, -CUISINE.z - 9]} cible={[0.2, 0.6, 0.6]} couleur="#FFE2B0" i={2.3} zone={7} portee={40} rayon={1.6} ombre={0.7} />
    <pointLight position={[1.6, CUISINE.h - 0.5, 1.6]} color="#FFC982" intensity={8} distance={12} decay={2} />
    <pointLight position={[-3.6, 3.2, 3.0]} color="#FFE9C8" intensity={8} distance={10} decay={2} />
  </>
);

const Chambre: React.FC<{ porte: number }> = ({ porte }) => (
  <>
    <AmbianceCine ciel="#5A6E9E" sol="#1E1A2A" i={0.7} />
    <EnvCine i={0.16} />
    {/* la lune par la fenêtre du fond */}
    <SoleilCine pos={[2.6, 8, -CHAMBRE.z - 8]} cible={[-2.0, 0.8, -2.8]} couleur="#A9BEFF" i={1.5} zone={7} portee={40} rayon={2.2} ombre={0.6} />
    {/* le couloir (porte ouverte) : un rai chaud qui entre */}
    <pointLight position={[CHAMBRE.x + 1.0, 2.3, (PORTE_CH.z0 + PORTE_CH.z1) / 2]} color="#FFC98A" intensity={2 + 38 * porte} distance={11} decay={2} />
    {/* le réveil */}
    <pointLight position={[CHEVET[0] - 0.05, 0.95, CHEVET[2] + 0.35]} color="#7DFFB0" intensity={0.9} distance={2.2} decay={2} />
    <pointLight position={[-1.2, 2.9, 1.6]} color="#8EA2D8" intensity={4} distance={8} decay={2} />
    {/* la veilleuse du chevet (chaude) et un rai de lune sur l'oreiller : la tête de l'enfant et ses petites fleurs se lisent */}
    <pointLight position={[CHEVET[0] + 0.2, 1.2, CHEVET[2] + 0.1]} color="#FFC27A" intensity={3.5} distance={4.5} decay={2} />
    <pointLight position={[-2.6, 2.7, -4.0]} color="#BFD0FF" intensity={2.2} distance={3.2} decay={2} />
  </>
);

const ChambreMere: React.FC = () => (
  <>
    <AmbianceCine ciel="#B8C4E8" sol="#3A2E34" i={0.7} />
    <EnvCine i={0.26} />
    <SoleilCine pos={[-CHAMBRE_MERE.x - 9, 6, 0.9]} cible={[0.4, 0.8, -2.2]} couleur="#C8D6FF" i={1.6} zone={7} portee={40} rayon={2.4} ombre={0.6} />
    {/* la lampe de la commode : flaque chaude sur le vase */}
    <pointLight position={[COMMODE[0] + 0.8, 1.6, COMMODE[2] + 0.35]} color="#FFC982" intensity={7} distance={7} decay={2} />
    <pointLight position={[1.6, 2.4, 2.4]} color="#FFE2C0" intensity={5} distance={9} decay={2} />
  </>
);

const Cabinet: React.FC = () => (
  <>
    <AmbianceCine ciel="#EEF6FF" sol="#8A9AA8" i={0.65} />
    <EnvCine i={0.42} />
    <SoleilCine pos={[2.4, 8, -CABINET.z - 9]} cible={[0, 0.8, 0.4]} couleur="#F2F6FF" i={1.5} zone={7} portee={40} rayon={2.4} ombre={0.6} />
    {/* le scialytique, braqué sur la bouche du patient */}
    <pointLight position={[-0.3, 2.4, 0.5]} color="#FFFBEE" intensity={2.5} distance={5} decay={2} />
    <pointLight position={[-2.6, 3.0, 3.4]} color="#E6F2FF" intensity={6} distance={9} decay={2} />
  </>
);

/** Dôme de ciel (bleu de printemps ou ciel du matin) : suit la caméra, hors brouillard. */
const Ciel: React.FC<{ pos: V3; matin: number }> = ({ pos, matin }) => (
  <group position={pos}>
    <mesh renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[600, 24, 16]} />
      <meshBasicMaterial map={texCiel("jour")} side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
    {matin > 0.01 ? (
      <mesh renderOrder={-9} frustumCulled={false}>
        <sphereGeometry args={[590, 24, 16]} />
        <meshBasicMaterial map={texCiel("matin")} side={THREE.BackSide} fog={false} depthWrite={false} transparent opacity={Math.round(matin * 20) / 20} />
      </mesh>
    ) : null}
  </group>
);

export const MondeFleurs: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesF;
  const T = frame / 30;
  const en = e as EtatF;
  const lieu = en.lieu ?? 0;
  const fixe = decor(lieu);
  const cam = e.cam;
  const mobile = useMemo(() => {
    const L: Liste = liste();
    const acts = acteurs(d, T, lieu);
    for (const a of acts) figure(L, a, T);
    const A = accessoires(d, T, lieu, acts, cam.pos);
    for (const b of A.b) L.b.push(b);
    for (const p of A.p) L.p.push(p);
    return L;
  }, [d, T, lieu, cam.pos]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: Liste = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(cam, 2, 0.5, 0.2 + 0.02 * (1 - k), 0.86 * (0.9 + 0.1 * k), 1024 / 520), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [cam, k]);
  const ev = E(d);
  const porte = lieu === 2 ? k01(T, ev.porte - 0.05, ev.grince + 0.5) : 0;
  return (
    <>
      {lieu === 1 ? <Cuisine /> : lieu === 2 ? <Chambre porte={porte} /> : lieu === 3 ? <ChambreMere /> : lieu === 4 ? <Cabinet /> : <Ville e={en} />}
      {lieu === 0 ? <Ciel pos={cam.pos} matin={en.matin ?? 0} /> : null}
      <Dessin key={`fixe${lieu}`} l={fixe} />
      <Dessin l={mobile} />
      <Dessin l={accroche} />
    </>
  );
};

export const cielFleurs = (e?: EtatConte) => e?.ciel ?? "#BFD9F2";
