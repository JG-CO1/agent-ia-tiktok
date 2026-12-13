/**
 * « Règle n°10 » (prenommere) — le monde, en mode cinéma. Trois lieux : la ville sur sa colline (0), la vieille bibliothèque (1), la maison (2).
 * Lumières (jeu FIXE par lieu ; seules positions et intensités varient) :
 *   ville = ciel dessiné (shader) et son environnement, soleil couchant au nord derrière la colline puis la lune ; quatre lampes ponctuelles :
 *           la guirlande du café, les deux lanternes/réverbères les plus proches du sujet, l'applique et la porte de la maison ; après la cascade
 *           de fenêtres, l'ambiance se réchauffe (l'or des fenêtres) ;
 *   bibliothèque = clair de lune bleu par les hautes fenêtres, lampe verte de la table, applique chaude ;
 *   maison = soleil du matin par la fenêtre (le soir : bleu sombre), suspension, petite lampe de la commode.
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { TETES_LANT, TETES_REV, anime, decor } from "./decors";
import { E, acteurs, ambiance, estSoir4, guirlande, lanterne, porte, reverbere, type DonneesP } from "./histoire";
import { BIBLIO, COMMODE, MAISON_I, PERRON, PORTE, TABLE_B, type V3 } from "./monde";
import { Ciel, Dessin, EnvCiel, liste, repereEcran, type Liste } from "./objets";
import { figure } from "./persos";
import { k01 } from "./poses";
import { RATIO_ACCROCHE, texAccroche } from "./toile";

/** État d'un plan : `lieu` ; `texte` = apparition du texte d'accroche ; `fb` = le souvenir (scène 7). */
export type EtatP = EtatConte & { lieu: number; texte?: number; fb?: boolean };

const Ville: React.FC<{ d: DonneesP; T: number; cam: V3; look: V3; fb: boolean }> = ({ d, T, cam, look, fb }) => {
  const a = ambiance(d, T);
  const e = E(d);
  // foyer des ombres : vers où regarde la caméra, à 22 u au plus
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 22 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, cam[1] + (look[1] - cam[1]) * kf - 1), cam[2] + (look[2] - cam[2]) * kf];
  const sol: V3 = [foyer[0] + a.sol[0] * 120, foyer[1] + a.sol[1] * 120, foyer[2] + a.sol[2] * 120];
  // l'or des fenêtres : après la cascade (et chaque soir de la scène 9), l'ambiance se réchauffe
  const or = fb ? 0.3 : T >= e.s9 ? 0.8 : k01(T, e.toutes + 0.2, e.toutes + 1.8) * (T < e.s9 ? 1 : 0);
  // les deux lanternes / réverbères les plus proches du foyer
  const sources = [...TETES_LANT.map((p, i) => ({ p, k: lanterne(d, T, i) })), ...TETES_REV.map((p, i) => ({ p, k: reverbere(d, T, i) }))]
    .map((s) => ({ ...s, dd: Math.hypot(s.p[0] - foyer[0], s.p[2] - foyer[2]) }))
    .sort((x, y) => x.dd - y.dd);
  const l1 = sources[0];
  const l2 = sources[1];
  const gk = guirlande(d, T, fb);
  const po = porte(d, T, fb);
  const nuit = T > e.soleil + 0.6 || fb;
  return (
    <>
      <AmbianceCine ciel={a.hemiC} sol={or > 0 ? "#6A4A2E" : a.hemiS} i={a.hemiI + 0.25 * or} />
      <SoleilCine pos={sol} cible={foyer} couleur={fb ? "#C8B0E0" : a.solC} i={fb ? 0.9 : a.solI} zone={30} portee={300} rayon={2.4} ombre={0.75} />
      <pointLight position={[10, 3.4, 7.8]} color="#FFC27A" intensity={34 * gk} distance={15} decay={2} />
      <pointLight position={[l1.p[0], l1.p[1] - 0.3, l1.p[2]]} color="#FFC878" intensity={22 * Math.min(1, l1.k)} distance={12} decay={2} />
      <pointLight position={[l2.p[0], l2.p[1] - 0.3, l2.p[2]]} color="#FFC878" intensity={22 * Math.min(1, l2.k)} distance={12} decay={2} />
      <pointLight position={[PORTE[0], 3.4, PERRON.z + 0.2]} color="#FFC888" intensity={fb ? 2 + 3 * po : (nuit ? 6 : 0) + 4 * po} distance={9} decay={2} />
      {T >= e.s5 && T < e.s9 && !fb ? <pointLight position={[1.6, 3.4, 22.6]} color="#FFD7A0" intensity={7} distance={8} decay={2} /> : null}
    </>
  );
};

const Bibliotheque: React.FC = () => (
  <>
    <AmbianceCine ciel="#5A6488" sol="#2A1E18" i={0.6} />
    <EnvCine i={0.16} />
    <SoleilCine pos={[BIBLIO.x + 30, 22, -1.0]} cible={[-1, 1, -1]} couleur="#A9BEFF" i={1.3} zone={10} portee={60} rayon={2.0} ombre={0.6} />
    <pointLight position={[TABLE_B[0] - 0.8, 1.62, TABLE_B[2] - 0.26]} color="#FFE2A0" intensity={7} distance={7} decay={2} />
    <pointLight position={[-0.6, 3.4, 3.6]} color="#FFC890" intensity={7} distance={12} decay={2} />
  </>
);

const Maison: React.FC<{ soir: boolean }> = ({ soir }) => (
  <>
    <AmbianceCine ciel={soir ? "#4A5478" : "#FFF0DC"} sol={soir ? "#1E1A20" : "#6A4A30"} i={soir ? 0.5 : 0.75} />
    <EnvCine i={soir ? 0.14 : 0.34} />
    <SoleilCine pos={soir ? [3, 10, -MAISON_I.z - 16] : [2, 9, -MAISON_I.z - 9]} cible={[0, 0.8, 0]} couleur={soir ? "#8E9CD8" : "#FFE2B0"} i={soir ? 0.5 : 2.4} zone={8} portee={40} rayon={1.8} ombre={0.7} />
    <pointLight position={[0, MAISON_I.h - 0.5, 0]} color="#FFC982" intensity={soir ? 9 : 5} distance={11} decay={2} />
    <pointLight position={[COMMODE[0] + 0.75, 2.2, COMMODE[2] + 0.3]} color="#FFC27A" intensity={soir ? 6 : 1.5} distance={6} decay={2} />
  </>
);

export const MondePrenommere: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesP;
  const T = frame / 30;
  const en = e as EtatP;
  const lieu = en.lieu ?? 0;
  const fb = !!en.fb;
  const fixe = decor(lieu);
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const mobile = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T, lieu, fb)) figure(L, a, T, cam);
    const A = anime(d, T, lieu, fb, cam);
    for (const b of A.b) L.b.push(b);
    for (const p of A.p) L.p.push(p);
    for (const c of A.c) L.c.push(c);
    return L;
  }, [d, T, lieu, fb, cam]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: Liste = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.2 + 0.02 * (1 - k), 0.86 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  const a = lieu === 0 ? ambiance(d, T) : null;
  const spec = a ? { zen: fb ? "#1A1630" : a.zen, mil: fb ? "#3A2A48" : a.mil, hor: fb ? "#7A4A50" : a.hor, sol: a.sol, solC: a.solC, halo: a.halo, disque: a.disque, nuages: a.nuages, eclair: 0, nuit: fb ? 0.6 : a.nuit } : null;
  return (
    <>
      {lieu === 1 ? <Bibliotheque /> : lieu === 2 ? <Maison soir={estSoir4(d, T)} /> : <Ville d={d} T={T} cam={cam} look={look} fb={fb} />}
      {spec && a ? (
        <>
          <EnvCiel s={spec} i={a.envI} />
          <Ciel s={spec} cam={cam} />
        </>
      ) : null}
      <Dessin key={`fixe${lieu}`} l={fixe} />
      <Dessin l={mobile} />
      <Dessin l={accroche} />
    </>
  );
};
export const cielPrenommere = (e?: EtatConte) => e?.ciel ?? "#1A2040";
