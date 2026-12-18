/**
 * « Règle n°13 » (bougies) — le monde, en mode cinéma. Une petite ville de montagne sous la neige ; éclairage motivé :
 *   crépuscule bleu (S1-S2) puis nuit bleu profond (S3 et suivantes) ; la lune (lumière froide, ombres douces) ; la lumière chaude des
 *   bougies sur la neige (lampes ponctuelles des grappes de bougies les plus proches) ; réverbères ; porte ouverte de la maison n°12 ;
 *   le souvenir (S7) : la chambre de maternité dorée sous la lampe de chevet.
 * Jeu de lumières FIXE (seules positions et intensités varient) : hémisphère, lune avec ombres, lampes ponctuelles les plus proches.
 */
import React, { useMemo } from "react";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { LANTERNES, anime, baseFlamme, decor } from "./decors";
import { B2, BOUGIES, E, FAMILLE, LUNE, PORTE, ambiance, densiteNeige, flamme, mainD, mainG, scene, souvenir, type Act, type DonneesB } from "./histoire";
export { ambiance };
import { LANTERNE, LIT, MAINS, MAT, PANNEAU13, AFFICHE14, REGISTRE_GP, type V3 } from "./monde";
import { Ciel, Dessin, EnvCiel, liste, neige, repereEcran, type ListeO, type SpecCiel } from "./objets";
import { etincelle, figure } from "./persos";
import { RATIO_ACCROCHE, texAccroche } from "./toile";

/** État d'un plan : `texte` = apparition du texte d'accroche ; `fb` = le souvenir (scène 7). */
export type EtatB = EtatConte & { texte?: number; fb?: boolean };

/** Grappes de bougies (une par maison) : position moyenne et somme des hauteurs de flamme. */
function grappes(d: DonneesB, T: number): Array<{ p: V3; n: number }> {
  const g = new Map<number, { p: V3; n: number; c: number }>();
  for (const b of BOUGIES) {
    const s = flamme(d, T, b);
    if (s.h <= 0.05) continue;
    const q = g.get(b.m) ?? { p: [0, 0, 0] as V3, n: 0, c: 0 };
    q.p = [q.p[0] + b.p[0], q.p[1] + b.p[1], q.p[2] + b.p[2]];
    q.n += s.h;
    q.c += 1;
    g.set(b.m, q);
  }
  return [...g.values()].map((q) => ({ p: [q.p[0] / q.c, q.p[1] / q.c, q.p[2] / q.c] as V3, n: q.n }));
}
const proche = (l: V3[], f: V3) => l.map((p) => ({ p, dd: Math.hypot(p[0] - f[0], p[2] - f[2]) })).sort((x, y) => x.dd - y.dd);

const Lumieres: React.FC<{ d: DonneesB; T: number; cam: V3; look: V3; fb: boolean }> = ({ d, T, cam, look, fb }) => {
  const a = ambiance(d, T, fb);
  const e = E(d);
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 22 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, cam[1] + (look[1] - cam[1]) * kf - 1, cam[2] + (look[2] - cam[2]) * kf];
  const lune: V3 = [foyer[0] + LUNE[0] * 140, foyer[1] + LUNE[1] * 140, foyer[2] + LUNE[2] * 140];
  // les trois grappes de bougies allumées les plus proches du point regardé (la maison n°12 en priorité quand elle est proche)
  const gs = fb ? [] : grappes(d, T).map((g) => ({ ...g, dd: Math.hypot(g.p[0] - foyer[0], g.p[2] - foyer[2]) })).sort((x, y) => x.dd - y.dd);
  const pt = (i: number): { p: V3; k: number } => {
    const g = gs[i];
    if (!g || g.dd > 40) return { p: [MAT[0], -60, MAT[2]], k: 0 };
    return { p: [g.p[0], g.p[1] + 0.55, g.p[2] + (g.p[2] < 0 ? 0.5 : -0.5)], k: Math.min(3, g.n) };
  };
  const c1 = pt(0);
  const c2 = pt(1);
  // la flamme dorée (troisième bougie) : un peu de lumière en plus devant la maison n°12
  const f3 = fb ? null : flamme(d, T, BOUGIES.find((b) => b.id === "f3")!);
  const dor = f3 && f3.dore && Math.hypot(B2[0] - foyer[0], B2[2] - foyer[2]) < 30 ? f3.h : 0;
  const pB = baseFlamme(B2);
  const rv = proche(LANTERNES, foyer);
  // porte ouverte de la maison n°12 (S5-S6, S9) : lumière chaude de l'intérieur
  const ouv = !fb && ((T >= e.honteP - 0.5 && T < e.souffleP + 0.4) || (T >= e.s6 - 0.35 && T < e.genouxP + 1.0) || (T >= e.rallumeP && T < e.s5) || T >= e.s9);
  const pres12 = Math.hypot(foyer[0] - PORTE[0], foyer[2] - PORTE[2]) < 24;
  // le gros plan du registre (décor à part) : une lanterne chaude au-dessus à gauche
  const ins = !fb && Math.hypot(cam[0] - REGISTRE_GP[0], cam[2] - REGISTRE_GP[2]) < 12;
  const place = !fb && !ins && (foyer[0] > 8 || Math.hypot(foyer[0] - PANNEAU13[0], foyer[2] - PANNEAU13[2]) < 7);
  // deux lampes « à rôle » (jeu fixe de 7 lampes ponctuelles) : selon le lieu, la porte ou la lanterne de la maison n°12, les lampes
  // du panneau et de l'affiche de la place, ou, dans le souvenir, la lampe de chevet et la lumière du gros plan des mains
  const mains = fb && Math.hypot(cam[0] - MAINS[0], cam[2] - MAINS[2]) < 20;
  const lampe: V3 = [LIT[0] - 1.6, 1.5, LIT[2] - 0.6];
  const r1: { p: V3; c: string; i: number; dd: number } = fb
    ? mains
      ? { p: [MAINS[0] + 1, 5, MAINS[2] + 4], c: "#FFD8A0", i: 34, dd: 20 }
      : { p: lampe, c: "#FFC27A", i: 22, dd: 14 }
    : ins
      ? { p: [REGISTRE_GP[0] - 0.9, 2.6, REGISTRE_GP[2] + 0.2], c: "#FFC27A", i: 3.2, dd: 6 }
      : place
      ? { p: [PANNEAU13[0] - 0.8, PANNEAU13[1] + 4.4, PANNEAU13[2] + 0.6], c: "#FFE2B0", i: 5, dd: 7 }
      : pres12 && ouv
        ? { p: [PORTE[0], PORTE[1] + 1.9, PORTE[2] + 0.6], c: "#FFC27A", i: 2.4, dd: 7 }
        : pres12
          ? { p: [LANTERNE[0], LANTERNE[1] - 0.2, LANTERNE[2] + 0.6], c: "#FFC87A", i: 1.6, dd: 6 }
          : { p: [rv[1].p[0], rv[1].p[1] - 0.3, rv[1].p[2]], c: "#FFC878", i: 8, dd: 11 };
  const r2: { p: V3; c: string; i: number; dd: number } = fb
    ? { p: [MAT[0] - 2.6, 3.2, MAT[2] - 3.2], c: "#FFD0A0", i: mains ? 0 : 6, dd: 9 }
    : place
      ? { p: [AFFICHE14[0] - 1.2, AFFICHE14[1] + 1.2, AFFICHE14[2]], c: "#FFE2B0", i: 5, dd: 7 }
      : { p: [pB[0] + 0.4, pB[1] + 0.5, pB[2] + 0.9], c: "#FFB848", i: 2.2 * dor, dd: 5 };
  // pas de point brûlé : une lampe trop près d'un personnage (à genoux devant les bougies, sur le seuil) est atténuée
  const acts = fb ? [] : scene(d, T).acts;
  const corps = acts.map((x) => ({ p: x.p, h: 2.3 * (x.ech ?? 1) }));
  const poignes = acts.flatMap((x) => [mainD(x), mainG(x)]);
  const att = (p: V3): number => {
    let m = 9;
    for (const c of corps) {
      const y = Math.min(c.p[1] + c.h, Math.max(c.p[1], p[1]));
      m = Math.min(m, Math.hypot(p[0] - c.p[0], p[1] - y, p[2] - c.p[2]));
    }
    let mh = 9;
    for (const h of poignes) mh = Math.min(mh, Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]));
    const x = Math.min((m - 0.45) / 1.2, (mh - 0.1) / 1.0);
    return Math.max(0.04, Math.min(1, Math.max(0, x) ** 2));
  };
  // appoint doux depuis le côté de la caméra : jamais de visage noir à contre-jour
  const appoint: V3 = [cam[0] + (foyer[0] - cam[0]) * 0.25, cam[1] + (foyer[1] - cam[1]) * 0.25 + 2.2, cam[2] + (foyer[2] - cam[2]) * 0.25];
  const da = Math.hypot(appoint[0] - foyer[0], appoint[1] - foyer[1], appoint[2] - foyer[2]);
  return (
    <>
      <AmbianceCine ciel={a.hemiC} sol={a.hemiS} i={a.hemiI} />
      <SoleilCine pos={lune} cible={foyer} couleur={a.luneC} i={a.luneI} zone={30} portee={320} rayon={2.6} ombre={0.5} sansOmbre={fb} />
      <pointLight position={c1.p} color="#FFAA58" intensity={1.5 * c1.k * att(c1.p)} distance={6} decay={2} />
      <pointLight position={c2.p} color="#FFAA58" intensity={1.2 * c2.k * att(c2.p)} distance={6} decay={2} />
      <pointLight position={[rv[0].p[0], rv[0].p[1] - 0.3, rv[0].p[2]]} color="#FFC878" intensity={fb ? 0 : 11} distance={12} decay={2} />
      <pointLight position={r1.p} color={r1.c} intensity={r1.i * att(r1.p)} distance={r1.dd} decay={2} />
      <pointLight position={r2.p} color={r2.c} intensity={r2.i * att(r2.p)} distance={r2.dd} decay={2} />
      <pointLight position={appoint} color={fb ? "#FFD2A0" : "#B8C6FF"} intensity={0.4 * Math.min(1.5 * da * da, 1.8 * appoint[1] * appoint[1] + 4)} distance={0} decay={2} />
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
    if (a.id === "mere" || a.id === "fils" || a.id === "bebe8" || a.id === "jeune" || a.role === "bebe") continue;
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

export const MondeBougies: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesB;
  const T = frame / 30;
  const en = e as EtatB;
  const fb = !!en.fb || souvenir(d, T);
  const fixe = decor();
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const { mobile, halos, verre, fumee, givre } = useMemo(() => {
    const A = anime(d, T, cam, look);
    const sc = scene(d, T);
    const sans = degages(sc.acts, cam, look);
    for (const a of sc.acts) if (!sans.has(a.id)) figure(A.L, A.H, a, cam, T);
    for (const [i, g] of sc.lueurs.entries()) etincelle(A.L, g.p, 0.3 + 0.1 * Math.sin(T * 7 + i), Math.min(1.6, 1.6 * g.k), cam);
    if (!fb) neige(A.L, cam, look, T, densiteNeige(d, T));
    return { mobile: A.L, halos: A.H, verre: fixe.V, fumee: A.fumee, givre: A.givre };
  }, [d, T, cam, look, fb, fixe]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: ListeO = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.17 + 0.02 * (1 - k), 0.8 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  const a = ambiance(d, T, fb);
  const spec: SpecCiel = { zen: a.zen, mil: a.mil, hor: a.hor, sol: LUNE, solC: "#E8EEFF", halo: a.halo, disque: a.disque, nuages: 0.18, eclair: 0, nuit: a.etoiles };
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} fb={fb} />
      <EnvCiel s={spec} i={a.envI} />
      {!fb && <Ciel s={spec} cam={cam} />}
      <Dessin key="fixe" l={fixe.L} />
      <Dessin key="verre" l={verre} opac={0.28} />
      <Dessin l={mobile} />
      <Dessin key="fumee" l={fumee} opac={0.35} />
      <Dessin l={givre} />
      <Dessin l={halos} />
      <Dessin l={accroche} />
    </>
  );
};
export const cielBougies = (e?: EtatConte) => e?.ciel ?? "#16204E";
void FAMILLE;
