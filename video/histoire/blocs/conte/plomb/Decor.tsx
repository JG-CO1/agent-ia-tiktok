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
import { acteurs, ambiance, guirlande, phase, type Act, type DonneesP } from "./histoire";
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
  const kA = fb ? 0 : Math.max(0, Math.min(1, (ph - 1.45) / 0.6));
  const appoint: V3 = [cam[0] + (foyer[0] - cam[0]) * 0.25, cam[1] + (foyer[1] - cam[1]) * 0.25 + 2.2, cam[2] + (foyer[2] - cam[2]) * 0.25];
  const da = Math.hypot(appoint[0] - foyer[0], appoint[1] - foyer[1], appoint[2] - foyer[2]);
  const g1 = proche(AMPOULES);
  return (
    <>
      <AmbianceCine ciel={a.hemiC} sol={a.hemiS} i={a.hemiI + 0.15 * gk} />
      <SoleilCine pos={sol} cible={foyer} couleur={a.solC} i={a.solI} zone={34} portee={340} rayon={2.4} ombre={ph > 2.5 ? 0.6 : 0.78} />
      <pointLight position={[l1.p[0], l1.p[1] - 0.3, l1.p[2]]} color="#FFC878" intensity={30 * lk} distance={14} decay={2} />
      <pointLight position={[g1.p[0], g1.p[1] - 0.4, g1.p[2]]} color="#FFC27A" intensity={40 * gk} distance={16} decay={2} />
      {/* lumière chaude d'ensemble de la fête (au-dessus de la place) */}
      <pointLight position={[0, 9, 1]} color="#FFB070" intensity={90 * gk * (ph < 2.5 ? 1 : 0.7)} distance={40} decay={2} />
      {/* lumière d'appoint (clair de lune / ciel violet) : depuis le côté de la caméra, pour que les visages ne soient jamais en contre-jour noir */}
      {/* (plafonnée selon sa hauteur : les pavés juste en dessous ne doivent jamais virer au blanc) */}
      <pointLight position={appoint} color={ph > 2.5 ? "#B8C6FF" : "#FFC0DC"} intensity={kA * Math.min(1.6 * da * da, 2.0 * appoint[1] * appoint[1])} distance={0} decay={2} />
    </>
  );
};

/**
 * Les figurants qui boucheraient l'objectif : ceux qui sont entre la caméra et le sujet, tout près de l'axe de visée (ou sur la caméra elle-même),
 * ne sont pas dessinés. Les deux héros et tout ce qui est à moins de 3 u du point visé restent toujours.
 */
function degages(as: Act[], cam: V3, look: V3, fov = 50): Act[] {
  const dir: V3 = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]];
  const dl = Math.hypot(...dir);
  if (dl < 1e-3) return as;
  const u: V3 = [dir[0] / dl, dir[1] / dl, dir[2] / dl];
  return as.filter((a) => {
    if (a.id === "mere" || a.id === "fils") return true;
    const c: V3 = [a.p[0], a.p[1] + 1.3 * (a.ech ?? 1), a.p[2]];
    if (Math.hypot(c[0] - look[0], c[2] - look[2]) < 1.6) return true;
    const v: V3 = [c[0] - cam[0], c[1] - cam[1], c[2] - cam[2]];
    const t = v[0] * u[0] + v[1] * u[1] + v[2] * u[2];
    if (Math.hypot(v[0], v[2]) < 1.3) return false;
    // une tête ou un corps coupé au premier plan (caméra basse) : on le retire
    if (t > 0 && Math.hypot(v[0], v[2]) < (cam[1] < 6 ? Math.max(4.2, 0.36 * dl) : 4.2)) return false;
    // un figurant proche coupé par le bord gauche ou droit de l'image : on le retire aussi
    if (/^(pa|fo|d)\d/.test(a.id) && t > 0 && t < Math.min(0.8 * dl, 10)) {
      const rh = Math.hypot(u[0], u[2]) || 1;
      const xr = (v[0] * -u[2] + v[2] * u[0]) / rh;
      const nx = Math.abs(xr) / (t * Math.tan((fov * Math.PI) / 360) * (9 / 16));
      if (nx > 0.7 && nx < 1.5) return false;
    }
    if (t <= 0 || t > 0.8 * dl) return true;
    const lat = Math.hypot(v[0] - t * u[0], v[1] - t * u[1], v[2] - t * u[2]);
    return lat > 1.5 + 0.06 * t;
  });
}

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
    for (const a of degages(acteurs(d, T, fb), cam, look, e.cam.fov)) figure(L, a, T, cam);
    return L;
  }, [d, T, fb, cam, look]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: ListeP = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.17 + 0.02 * (1 - k), 0.76 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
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
