/**
 * « Règle n°8 » (nuages) — le monde, en mode cinéma. Deux lieux : la ville sous la pluie (rue, quai, pont, colline, maison de la mère) et l'intérieur aux bocaux.
 * Lumière de la rue : un jour gris de pluie (lumière principale douce venue du haut, ombres légères), les réverbères et les vitrines chaudes comme points de
 * couleur, un éclair muet bleuté dans le nuage du narrateur. Au final (`dore` → 1), le ciel s'ouvre : soleil bas et doré, ombres longues, ciel dégradé or et bleu.
 * Le jeu de lumières est FIXE dans un lieu (seules positions et intensités varient d'une image à l'autre : aucune recompilation des matériaux).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { accessoires, decor } from "./decors";
import { E, acteurs, eclair, nuageNarr, type DonneesN } from "./histoire";
import { LANTERNE, MAISON, PLATEAU, REVERBERES, SALLE, type V3 } from "./monde";
import { Dessin, liste, repereEcran, type Liste } from "./objets";
import { figure } from "./persos";
import { texAccroche, texCiel } from "./toile";

/** État d'un plan de ce monde : `lieu` 0 (dehors) / 1 (intérieur) ; `texte` = apparition du texte d'accroche ; `dore` = 0 pluie grise → 1 ciel doré du final. */
export type EtatN = EtatConte & { lieu: number; texte?: number; dore?: number };

const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString();
const d2 = (a: V3, b: V3) => (a[0] - b[0]) ** 2 + (a[2] - b[2]) ** 2;

const Dehors: React.FC<{ e: EtatN; T: number; d: DonneesN }> = ({ e, T, d }) => {
  const k = e.dore ?? 0;
  const look = e.cam.look;
  // réverbères les plus proches du point visé (4 lampes, toujours 4 lumières)
  const lampes = useMemo(() => {
    const l = REVERBERES.map((p) => ({ p: [p[0], p[1] + 4.75, p[2]] as V3, d: d2(p, look) }));
    l.push({ p: [LANTERNE[0], LANTERNE[1] + 2.75, LANTERNE[2]], d: d2(LANTERNE, look) - 40 });
    l.push({ p: [-2.5, PLATEAU + 1.9, MAISON.z + 0.6], d: d2([-2.5, 0, MAISON.z], look) - 30 });
    return l.sort((a, b) => a.d - b.d).slice(0, 4);
  }, [look]);
  const nn = nuageNarr(d, T);
  const ev = E(d);
  const fl = T < ev.s6 ? eclair(T, 3) : 0;
  // soleil : jour gris (haut, diffus) → soleil couchant doré (bas, derrière la caméra côté gauche)
  const cible: V3 = [look[0], Math.max(0, look[1] - 1.5), look[2]];
  const sol: V3 = [cible[0] + mix3(-10, -22, k), cible[1] + mix3(34, 13, k), cible[2] + mix3(10, 24, k)];
  return (
    <>
      <AmbianceCine ciel={mix("#B9C3D3", "#FFE6BE", k)} sol={mix("#454A50", "#7A6248", k)} i={mix3(1.05, 0.8, k)} />
      <EnvCine i={mix3(0.26, 0.42, k)} />
      <SoleilCine pos={sol} cible={cible} couleur={mix("#DDE4F0", "#FFC27A", k)} i={mix3(1.2, 3.6, k)} zone={mix3(22, 26, k)} portee={110} rayon={mix3(4, 2.2, k)} ombre={mix3(0.55, 0.85, k)} />
      {lampes.map((l, i) => (
        <pointLight key={i} position={l.p} color="#FFC77E" intensity={mix3(10, 6, k)} distance={14} decay={2} />
      ))}
      <pointLight position={[nn.c[0], nn.c[1] - 0.5, nn.c[2] + 2.5]} color="#B8C6FF" intensity={fl * 260} distance={26} decay={2} />
    </>
  );
};
const mix3 = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));

const Dedans: React.FC = () => (
  <>
    <AmbianceCine ciel="#F2E6D2" sol="#5A3E2A" i={0.7} />
    <EnvCine i={0.4} />
    {/* jour gris de pluie par la fenêtre de droite : lumière principale à ombres douces */}
    <SoleilCine pos={[SALLE.x + 12, 13, 0.4]} cible={[-0.5, 0, 0.2]} couleur="#DCE6F5" i={1.6} zone={7} portee={40} rayon={3} ombre={0.75} />
    {/* la suspension : flaque chaude au-dessus de la table */}
    <pointLight position={[0, SALLE.h - 1.45, 0.3]} color="#FFC982" intensity={30} distance={14} decay={2} />
    <pointLight position={[-1.2, 2.9, 2.2]} color="#FFD9A8" intensity={7} distance={9} decay={2} />
  </>
);

/** Dôme de ciel (gris, ou doré au final) : suit la caméra, hors brouillard. */
const Ciel: React.FC<{ pos: V3; dore: number }> = ({ pos, dore }) => {
  const gris = texCiel(false);
  const or = texCiel(true);
  return (
    <group position={pos}>
      <mesh renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[600, 24, 16]} />
        <meshBasicMaterial map={gris} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>
      {dore > 0.01 ? (
        <mesh renderOrder={-9} frustumCulled={false}>
          <sphereGeometry args={[590, 24, 16]} />
          <meshBasicMaterial map={or} side={THREE.BackSide} fog={false} depthWrite={false} transparent opacity={Math.round(dore * 20) / 20} />
        </mesh>
      ) : null}
    </group>
  );
};

export const MondeNuages: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesN;
  const T = frame / 30;
  const en = e as EtatN;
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
  return (
    <>
      {lieu === 1 ? <Dedans /> : <Dehors e={en} T={T} d={d} />}
      {lieu === 0 ? <Ciel pos={cam.pos} dore={en.dore ?? 0} /> : null}
      <Dessin key={`fixe${lieu}`} l={fixe} />
      <Dessin l={mobile} />
      <Dessin l={accroche} />
    </>
  );
};

export const cielNuages = (e?: EtatConte) => e?.ciel ?? "#7D8796";
