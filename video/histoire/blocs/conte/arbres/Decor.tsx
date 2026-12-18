/**
 * « Règle n°14 » (arbres) — le monde, en mode cinéma. Une petite ville de collines en hiver sec ; éclairage motivé :
 *   jour d'hiver (soleil bas et froid du sud-ouest, ombres longues, ciel bleu) ; nuit bleue (la lune, ombres douces ; la lanterne de papa ;
 *   la fenêtre allumée de la chambre ; les réverbères ; les lampes du panneau et de l'affiche sur la place ; la lueur des feuilles de
 *   l'érable quand elles s'illuminent) ; la cuisine (lampe suspendue, fenêtre) ; le souvenir (lumière dorée, chaude).
 * Jeu de lumières FIXE (seules positions et intensités varient) : hémisphère, soleil/lune avec ombres, quatre lampes ponctuelles à rôle,
 * un appoint doux depuis le côté de la caméra (jamais de visage noir à contre-jour).
 */
import React, { useMemo } from "react";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { LANTERNES, anime, decor } from "./decors";
import { E, ambiance, cuisine, etatErable, lanternePosee, mainD, nuit, scene, souvenir, type Act, type DonneesA } from "./histoire";
export { ambiance };
import { AFFICHE15, CHAMBRE, ERABLE, H_ERABLE, PANNEAU14, TABLE, solY, type V3 } from "./monde";
import { Ciel, Dessin, EnvCiel, liste, repereEcran, type ListeO, type SpecCiel } from "./objets";
import { etincelle, figure } from "./persos";
import { RATIO_ACCROCHE, texAccroche } from "./toile";

/** État d'un plan : `texte` = apparition du texte d'accroche ; `fb` = le souvenir (scène 7). */
export type EtatB = EtatConte & { texte?: number; fb?: boolean };

const proche = (l: V3[], f: V3) => l.map((p) => ({ p, dd: Math.hypot(p[0] - f[0], p[2] - f[2]) })).sort((x, y) => x.dd - y.dd);

const Lumieres: React.FC<{ d: DonneesA; T: number; cam: V3; look: V3; fb: boolean }> = ({ d, T, cam, look, fb }) => {
  const a = ambiance(d, T, fb);
  const e = E(d);
  const nk = fb ? 0 : nuit(d, T);
  const cu = !fb && cuisine(d, T);
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 22 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, cam[1] + (look[1] - cam[1]) * kf - 1, cam[2] + (look[2] - cam[2]) * kf];
  const astre: V3 = [foyer[0] + a.dir[0] * 140, foyer[1] + a.dir[1] * 140, foyer[2] + a.dir[2] * 140];
  const acts = scene(d, T).acts;
  // la lanterne : tenue (main droite) ou posée
  const porteur = acts.find((x) => x.tient?.lanterne);
  const lp: V3 | null = porteur ? ((m) => [m[0], m[1] - 0.25, m[2]] as V3)(mainD(porteur)) : lanternePosee(d, T);
  // pas de point brûlé : une lampe trop près d'un personnage est atténuée
  const att = (p: V3, mini = 0.1): number => {
    let m = 9;
    for (const c of acts) {
      const h = 2.3 * (c.ech ?? 1);
      const y = Math.min(c.p[1] + h, Math.max(c.p[1], p[1]));
      m = Math.min(m, Math.hypot(p[0] - c.p[0], p[1] - y, p[2] - c.p[2]));
    }
    return Math.max(mini, Math.min(1, Math.max(0, (m - 0.3) / 1.2) ** 2));
  };
  type Lp = { p: V3; c: string; i: number; dd: number };
  const OFF: Lp = { p: [0, -80, 0], c: "#000000", i: 0, dd: 1 };
  // 1 : lanterne (la nuit) ou lampe de la cuisine
  const l1: Lp = cu ? { p: [TABLE[0] + 0.15, 2.82, TABLE[2] + 0.3], c: "#FFD6A0", i: 9, dd: 10 } : lp && nk > 0.5 ? { p: [lp[0], lp[1] + 0.1, lp[2]], c: "#FFB862", i: 7 * att(lp, 0.35), dd: 11 } : OFF;
  // 2 : fenêtre de la chambre (nuit) ou fenêtre de la cuisine
  const pc = CHAMBRE.p;
  const l2: Lp = cu ? { p: [TABLE[0] + 1.5, 2.0, TABLE[2] - 1.6], c: "#D8E6FF", i: 4, dd: 7 } : nk > 0.5 && Math.hypot(foyer[0] - pc[0], foyer[2] - pc[2]) < 30 ? { p: [pc[0], pc[1] + 1.2, pc[2] + 2.2], c: "#FFC878", i: 3.2 * att([pc[0], pc[1] + 1.2, pc[2] + 2.2], 0.3), dd: 7 } : OFF;
  // 3 : réverbère le plus proche (nuit)
  const rv = proche(LANTERNES, foyer)[0];
  const l3: Lp = nk > 0.5 && !cu ? { p: [rv.p[0], rv.p[1] - 0.3, rv.p[2]], c: "#FFC878", i: 10, dd: 13 } : OFF;
  // 4 : lampe de l'affiche ou du panneau (place, nuit) ; lueur de l'érable quand ses feuilles s'illuminent
  const er = fb ? null : etatErable(d, T);
  const place = foyer[0] > 4;
  const l4: Lp =
    nk > 0.5 && place
      ? Math.hypot(foyer[0] - AFFICHE15[0], foyer[2] - AFFICHE15[2]) < Math.hypot(foyer[0] - PANNEAU14[0], foyer[2] - PANNEAU14[2])
        ? { p: [AFFICHE15[0] - 1.0, AFFICHE15[1] + 1.5, AFFICHE15[2]], c: "#FFE2B0", i: 6, dd: 7 }
        : { p: [PANNEAU14[0] + 0.6, PANNEAU14[1] + 4.4, PANNEAU14[2] + 0.6], c: "#FFE2B0", i: 6, dd: 8 }
      : er && er.lumiere > 0
        ? { p: [ERABLE[0] + 0.4, ERABLE[1] + H_ERABLE * 0.75, ERABLE[2] + 0.9], c: "#FF9A4A", i: 4.5 * Math.min(1, er.lumiere) * att([ERABLE[0] + 0.4, ERABLE[1] + 1.9, ERABLE[2] + 0.9], 0.4), dd: 7 }
        : OFF;
  // appoint doux depuis le côté de la caméra
  const appoint: V3 = [cam[0] + (foyer[0] - cam[0]) * 0.25, cam[1] + (foyer[1] - cam[1]) * 0.25 + 3.0, cam[2] + (foyer[2] - cam[2]) * 0.25];
  const da = Math.hypot(appoint[0] - foyer[0], appoint[1] - foyer[1], appoint[2] - foyer[2]);
  const hg = Math.max(1.5, appoint[1] - (cu ? 0 : solY(appoint[0])));
  const kA = fb ? 0.4 : nk > 0.5 ? 0.75 : cu ? 0.4 : 0.25;
  void e;
  return (
    <>
      <AmbianceCine ciel={cu ? "#FFE8C8" : a.hemiC} sol={cu ? "#8A6A4A" : a.hemiS} i={cu ? 0.75 : a.hemiI} />
      <SoleilCine pos={astre} cible={foyer} couleur={a.solC} i={cu ? 0.4 : a.solI} zone={34} portee={320} rayon={nk > 0.5 ? 2.6 : 1.4} ombre={nk > 0.5 ? 0.5 : 0.72} sansOmbre={cu} />
      {[l1, l2, l3, l4].map((l, i) => (
        <pointLight key={i} position={l.p} color={l.c} intensity={l.i} distance={l.dd} decay={2} />
      ))}
      <pointLight position={appoint} color={fb ? "#FFD2A0" : nk > 0.5 ? "#B8C6FF" : "#F2F4FF"} intensity={kA * Math.min(1.5 * da * da, 1.3 * hg * hg)} distance={0} decay={2} />
    </>
  );
};

/** Les figurants qui boucheraient l'objectif (sur la caméra, ou entre elle et le sujet près de l'axe) ne sont pas dessinés. */
function degages(as: Act[], cam: V3, look: V3): Set<string> {
  const out = new Set<string>();
  const dir: V3 = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]];
  const dl = Math.hypot(...dir);
  if (dl < 1e-3) return out;
  const u: V3 = [dir[0] / dl, dir[1] / dl, dir[2] / dl];
  for (const a of as) {
    if (a.id === "fils" || a.id === "papa") continue;
    const c: V3 = [a.p[0], a.p[1] + 1.3 * (a.ech ?? 1), a.p[2]];
    const v: V3 = [c[0] - cam[0], c[1] - cam[1], c[2] - cam[2]];
    if (Math.hypot(v[0], v[2]) < 1.4) {
      out.add(a.id);
      continue;
    }
    if (Math.hypot(c[0] - look[0], c[2] - look[2]) < 2.0) continue;
    const t = v[0] * u[0] + v[1] * u[1] + v[2] * u[2];
    if (t <= 0 || t > 0.8 * dl) continue;
    const lat = Math.hypot(v[0] - t * u[0], v[1] - t * u[1], v[2] - t * u[2]);
    if (lat < 1.0 + 0.04 * t) out.add(a.id);
  }
  return out;
}

export const MondeArbres: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesA;
  const T = frame / 30;
  const en = e as EtatB;
  const fb = !!en.fb || souvenir(d, T);
  const fixe = decor();
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const { mobile, halos, brume } = useMemo(() => {
    const A = anime(d, T, cam, look);
    const sc = scene(d, T);
    const sans = degages(sc.acts, cam, look);
    for (const a of sc.acts) if (!sans.has(a.id)) figure(A.L, A.H, a, cam, T);
    for (const [i, g] of sc.lueurs.entries()) etincelle(A.H, g.p, 0.3 + 0.1 * Math.sin(T * 7 + i), Math.min(1.6, 1.6 * g.k), cam);
    return { mobile: A.L, halos: A.H, brume: A.brume };
  }, [d, T, cam, look]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: ListeO = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.17 + 0.02 * (1 - k), 0.8 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  const a = ambiance(d, T, fb);
  const spec: SpecCiel = { zen: a.zen, mil: a.mil, hor: a.hor, sol: a.dir, solC: a.nuit ? "#E8EEFF" : "#FFF4E0", halo: a.halo, disque: a.disque, nuages: a.nuit ? 0.12 : 0.22, eclair: 0, nuit: a.etoiles };
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} fb={fb} />
      <EnvCiel s={spec} i={a.envI} />
      <Ciel s={spec} cam={cam} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
      <Dessin key="brume" l={brume} opac={0.4} />
      <Dessin l={halos} />
      <Dessin l={accroche} />
    </>
  );
};
export const cielArbres = (e?: EtatConte) => e?.ciel ?? "#78A8E0";
