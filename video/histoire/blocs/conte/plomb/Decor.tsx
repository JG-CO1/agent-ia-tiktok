/**
 * « Règle n°11 » (plomb) — le monde, en mode cinéma. Un seul lieu (la ville), éclairage motivé selon l'heure :
 *   après-midi doré = soleil du sud-ouest (ombres portées), ciel bleu et nuages blancs ;
 *   fête au crépuscule = soleil rasant rose-orangé à l'ouest, guirlandes d'ampoules, lanternes de papier et lampadaires (lampes ponctuelles
 *   les plus proches du sujet) ; l'envol = ciel violet, nuages roses éclairés par-dessous ; la fin = nuit étoilée, lune, fenêtres allumées.
 * Jeu de lumières FIXE (seules positions et intensités varient) : hémisphère, soleil/lune avec ombres, trois lampes ponctuelles.
 */
import React, { useMemo } from "react";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { AMPOULES, TETES_LAMPA, anime, decor } from "./decors";
import { acteurs, ambiance, guirlande, phase, type DonneesP } from "./histoire";
import { Ciel, Dessin, EnvCiel, liste, repereEcran, type ListeP } from "./objets";
import { figure } from "./persos";
import { RATIO_ACCROCHE, texAccroche } from "./toile";
import type { V3 } from "./monde";

/** État d'un plan : `texte` = apparition du texte d'accroche ; `fb` = le souvenir des anniversaires (scène 3). */
export type EtatP = EtatConte & { texte?: number; fb?: boolean };

const Lumieres: React.FC<{ d: DonneesP; T: number; cam: V3; look: V3; fb: boolean }> = ({ d, T, cam, look, fb }) => {
  const a = ambiance(d, T, fb);
  // foyer des ombres : vers où regarde la caméra, à 24 u au plus
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 24 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, cam[1] + (look[1] - cam[1]) * kf - 1), cam[2] + (look[2] - cam[2]) * kf];
  const sol: V3 = [foyer[0] + a.sol[0] * 140, foyer[1] + a.sol[1] * 140, foyer[2] + a.sol[2] * 140];
  const ph = phase(d, T);
  const gk = guirlande(d, T, fb);
  const lk = fb || ph < 0.8 ? 0 : 1;
  // la lampe de lampadaire et l'ampoule de guirlande les plus proches du foyer
  const proche = (l: V3[]) => l.map((p) => ({ p, dd: Math.hypot(p[0] - foyer[0], p[1] - foyer[1], p[2] - foyer[2]) })).sort((x, y) => x.dd - y.dd)[0];
  const l1 = proche(TETES_LAMPA);
  const g1 = proche(AMPOULES);
  return (
    <>
      <AmbianceCine ciel={a.hemiC} sol={a.hemiS} i={a.hemiI + 0.15 * gk} />
      <SoleilCine pos={sol} cible={foyer} couleur={a.solC} i={a.solI} zone={34} portee={340} rayon={2.4} ombre={ph > 2.5 ? 0.6 : 0.78} />
      <pointLight position={[l1.p[0], l1.p[1] - 0.3, l1.p[2]]} color="#FFC878" intensity={30 * lk} distance={14} decay={2} />
      <pointLight position={[g1.p[0], g1.p[1] - 0.4, g1.p[2]]} color="#FFC27A" intensity={40 * gk} distance={16} decay={2} />
      {/* lumière chaude d'ensemble de la fête (au-dessus de la place) */}
      <pointLight position={[0, 9, 1]} color="#FFB070" intensity={90 * gk * (ph < 2.5 ? 1 : 0.7)} distance={40} decay={2} />
    </>
  );
};

export const MondePlomb: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesP;
  const T = frame / 30;
  const en = e as EtatP;
  const fb = !!en.fb;
  const fixe = decor();
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const mobile = useMemo(() => {
    const L: ListeP = anime(d, T, fb, cam);
    for (const a of acteurs(d, T, fb)) figure(L, a, T, cam);
    return L;
  }, [d, T, fb, cam]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: ListeP = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.19 + 0.02 * (1 - k), 0.84 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  const a = ambiance(d, T, fb);
  const spec = { zen: a.zen, mil: a.mil, hor: a.hor, sol: a.sol, solC: a.solC, halo: a.halo, disque: a.disque, nuages: a.nuages, eclair: 0, nuit: a.nuit };
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} fb={fb} />
      <EnvCiel s={spec} i={a.envI} />
      <Ciel s={spec} cam={cam} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
      <Dessin l={accroche} />
    </>
  );
};
export const cielPlomb = (e?: EtatConte) => e?.ciel ?? "#8CC2EE";
