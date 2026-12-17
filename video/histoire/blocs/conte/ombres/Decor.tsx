/**
 * « Règle n°12 » (ombres) — le monde, en mode cinéma. Une ville de canaux, éclairage motivé selon l'heure :
 *   soleil rasant doré (S1) puis orange (S2-S3) au bout du canal (ouest) : les vraies ombres portées des maisons sont longues, celles des
 *   personnages n'existent pas (seules leurs ombres VIVANTES, tenues en laisse) ; dernier rayon rouge (S4) ; crépuscule bleu (S5-S6),
 *   réverbères à globe, vitrine chaude de la mercerie ; nuit étoilée et lune (S7-S9), fenêtres allumées, lanterne de la famille ;
 *   le souvenir (S7) : la chambre dorée sous la lampe suspendue.
 * Jeu de lumières FIXE (seules positions et intensités varient) : hémisphère, soleil/lune avec ombres, lampes ponctuelles les plus proches.
 */
import React, { useMemo } from "react";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { AMPOULES, GLOBES, anime, decor } from "./decors";
import { ambiance, guirlande, lampes, phase, scene, type Act, type DonneesO, type Scene } from "./histoire";
import { CH, LAMPE_CH, LANTERNE, VITRINE, type V3 } from "./monde";
import { Ciel, Dessin, EnvCiel, liste, repereEcran, type ListeO } from "./objets";
import { etincelle, figure, laisse, ombre } from "./persos";
import { RATIO_ACCROCHE, texAccroche } from "./toile";

/** État d'un plan : `texte` = apparition du texte d'accroche ; `fb` = le souvenir (la chambre, scène 7). */
export type EtatO = EtatConte & { texte?: number; fb?: boolean };

const proche = (l: V3[], f: V3) => l.map((p) => ({ p, dd: Math.hypot(p[0] - f[0], p[2] - f[2]) })).sort((x, y) => x.dd - y.dd);

const Lumieres: React.FC<{ d: DonneesO; T: number; cam: V3; look: V3; fb: boolean }> = ({ d, T, cam, look, fb }) => {
  const a = ambiance(d, T, fb);
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 24 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, cam[1] + (look[1] - cam[1]) * kf - 1), cam[2] + (look[2] - cam[2]) * kf];
  const sol: V3 = [foyer[0] + a.sol[0] * 140, foyer[1] + a.sol[1] * 140, foyer[2] + a.sol[2] * 140];
  const ph = phase(d, T);
  const lk = fb ? 0 : lampes(d, T);
  const gl = proche(GLOBES, foyer);
  const g1 = gl[0].p;
  const g2 = gl[1].p;
  const gk = fb ? 0 : guirlande(d, T);
  const amp = gk > 0 ? proche(AMPOULES, foyer)[0].p : foyer;
  // appoint doux depuis le côté de la caméra (crépuscule et nuit) : jamais de visage en contre-jour noir
  const kA = fb ? 0.35 : Math.max(0, Math.min(1, (ph - 1.4) / 0.6));
  const appoint: V3 = [cam[0] + (foyer[0] - cam[0]) * 0.25, cam[1] + (foyer[1] - cam[1]) * 0.25 + 2.2, cam[2] + (foyer[2] - cam[2]) * 0.25];
  const da = Math.hypot(appoint[0] - foyer[0], appoint[1] - foyer[1], appoint[2] - foyer[2]);
  const vit = !fb && Math.hypot(foyer[0] - VITRINE.x, foyer[2] - VITRINE.z) < 26 ? 1 : 0;
  const lan = !fb && Math.hypot(foyer[0] - LANTERNE[0], foyer[2] - LANTERNE[2]) < 22 ? lk : 0;
  return (
    <>
      <AmbianceCine ciel={a.hemiC} sol={a.hemiS} i={a.hemiI + 0.12 * gk} />
      <SoleilCine pos={sol} cible={foyer} couleur={a.solC} i={a.solI} zone={34} portee={340} rayon={2.4} ombre={ph > 2.5 ? 0.55 : 0.8} sansOmbre={fb} />
      <pointLight position={[g1[0], g1[1] - 0.2, g1[2]]} color="#FFC878" intensity={34 * lk} distance={16} decay={2} />
      <pointLight position={[g2[0], g2[1] - 0.2, g2[2]]} color="#FFC878" intensity={26 * lk} distance={14} decay={2} />
      <pointLight position={[amp[0], amp[1] - 0.4, amp[2]]} color="#FFC27A" intensity={40 * gk} distance={16} decay={2} />
      <pointLight position={[17, 8.5, 0]} color="#FFB070" intensity={70 * gk} distance={36} decay={2} />
      {/* la vitrine éclaire le quai devant elle */}
      <pointLight position={[VITRINE.x, 3.2, VITRINE.z + 0.6]} color="#FFD8A0" intensity={vit * (ph < 1.6 ? 3 : 6)} distance={8} decay={2} />
      <pointLight position={[LANTERNE[0], LANTERNE[1] - 0.2, LANTERNE[2] + 1.0]} color="#FFC87A" intensity={6 * lan} distance={10} decay={2} />
      {/* la chambre du souvenir : la lampe suspendue */}
      <pointLight position={fb ? [LAMPE_CH[0], LAMPE_CH[1] - 0.2, LAMPE_CH[2]] : [CH[0], -50, CH[2]]} color="#FFC27A" intensity={fb ? 30 : 0} distance={14} decay={2} castShadow={false} />
      <pointLight position={appoint} color={fb ? "#FFD2A0" : ph > 2.5 ? "#B8C6FF" : "#FFC8DC"} intensity={kA * Math.min(1.5 * da * da, 1.8 * appoint[1] * appoint[1])} distance={0} decay={2} />
    </>
  );
};

/**
 * Les figurants qui boucheraient l'objectif (entre la caméra et le sujet, près de l'axe de visée, ou sur la caméra) ne sont pas dessinés,
 * ni leur ombre ni leur laisse. Les deux héros et tout ce qui est à moins de 1,6 u du point visé restent toujours.
 */
const SUJETS = new Set(["perdu", "v1", "v2", "b1", "b2", "efface", "fl", "acc", "tam"]);
function degages(as: Act[], cam: V3, look: V3): Set<string> {
  const out = new Set<string>();
  const dir: V3 = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]];
  const dl = Math.hypot(...dir);
  if (dl < 1e-3) return out;
  const u: V3 = [dir[0] / dl, dir[1] / dl, dir[2] / dl];
  for (const a of as) {
    if (a.id === "mere" || a.id === "fils" || a.id === "bebe") continue;
    const c: V3 = [a.p[0], a.p[1] + 1.3 * (a.ech ?? 1), a.p[2]];
    if (Math.hypot(c[0] - look[0], c[2] - look[2]) < 1.6) continue;
    const v: V3 = [c[0] - cam[0], c[1] - cam[1], c[2] - cam[2]];
    const t = v[0] * u[0] + v[1] * u[1] + v[2] * u[2];
    if (Math.hypot(v[0], v[2]) < 1.4) {
      out.add(a.id);
      continue;
    }
    // figurants « du récit » (sujet du plan) : jamais retirés au titre de l'axe de visée
    if (SUJETS.has(a.id) || a.id.startsWith("kt")) continue;
    if (t > 0 && Math.hypot(v[0], v[2]) < (cam[1] < 6 ? Math.max(5.5, 0.4 * dl) : 4.0)) {
      out.add(a.id);
      continue;
    }
    if (t <= 0 || t > 0.8 * dl) continue;
    const lat = Math.hypot(v[0] - t * u[0], v[1] - t * u[1], v[2] - t * u[2]);
    if (lat < 1.3 + 0.05 * t) out.add(a.id);
  }
  return out;
}

export const MondeOmbres: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesO;
  const T = frame / 30;
  const en = e as EtatO;
  const fb = !!en.fb;
  const fixe = decor();
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const { mobile, pales } = useMemo(() => {
    const L: ListeO = anime(d, T, fb, cam);
    const sc: Scene = scene(d, T, fb);
    const sans = degages(sc.acts, cam, look);
    const pales = new Map<number, ListeO>();
    for (const a of sc.acts) {
      if (sans.has(a.id)) continue;
      const op = a.opac ?? 1;
      if (op < 0.98) {
        const k = Math.round(op * 20) / 20;
        if (k < 0.04) continue;
        let l = pales.get(k);
        if (!l) pales.set(k, (l = liste()));
        figure(l, a);
      } else figure(L, a);
    }
    for (const o of sc.ombres) if (!sans.has(o.id.slice(2))) ombre(L, o, T, cam);
    for (const l of sc.laisses) if (!l.id || !sans.has(l.id)) laisse(L, l);
    for (const [i, g] of sc.lueurs.entries()) etincelle(L, g.p, 0.4 + 0.15 * Math.sin(T * 7 + i), Math.min(1.6, 1.6 * g.k), cam);
    return { mobile: L, pales: [...pales.entries()] };
  }, [d, T, fb, cam, look]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: ListeO = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.17 + 0.02 * (1 - k), 0.8 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  const a = ambiance(d, T, fb);
  const spec = { zen: a.zen, mil: a.mil, hor: a.hor, sol: a.sol, solC: a.solC, halo: a.halo, disque: a.disque, nuages: a.nuages, eclair: 0, nuit: a.nuit };
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} fb={fb} />
      <EnvCiel s={spec} i={a.envI} />
      {!fb && <Ciel s={spec} cam={cam} />}
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
      {pales.map(([op, l]) => (
        <Dessin key={`pale-${op}`} l={l} opac={op} />
      ))}
      <Dessin l={accroche} />
    </>
  );
};
export const cielOmbres = (e?: EtatConte) => e?.ciel ?? "#8CC2EE";
