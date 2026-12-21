/**
 * « Règle n°17 » (parapluie) — le monde, en mode cinéma. Une rue étroite sous la pluie ; éclairage motivé :
 *   matin gris et doux ; souvenir pâle ; cour d'école grise ; TEMPÊTE bleu nuit (lune voilée, lampadaires orange, fenêtres chaudes,
 *   éclairs qui blanchissent tout) ; éclaircie qui devient dorée ; final doré sous une pluie fine.
 * Jeu de lumières FIXE (seules positions et intensités varient) : hémisphère, soleil/lune avec ombres, deux lampadaires ponctuels, une
 * lumière d'éclair, un appoint doux depuis le côté de la caméra (jamais de visage noir à contre-jour).
 */
import React, { useMemo } from "react";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { anime, decor } from "./decors";
import { ambiance, eclair, periode, scene, type Act, type DonneesP } from "./histoire";
export { ambiance };
import { FOV_MINI, H_LAMP, LAMPADAIRES, type V3 } from "./monde";
import { Ciel, Dessin, EnvCiel, liste, repereEcran, type ListeO, type SpecCiel } from "../maisons/objets";
import { figure } from "./persos";
import { RATIO_ACCROCHE, texAccroche } from "./toile";

/** Miniature : un éclair figé dans le ciel. */
const ECLAIR_MINI = 0.6;

/** État d'un plan : `texte` = apparition du texte d'accroche. */
export type EtatP = EtatConte & { texte?: number };

const Lumieres: React.FC<{ d: DonneesP; T: number; cam: V3; look: V3; mini?: boolean }> = ({ d, T, cam, look, mini }) => {
  const a = ambiance(d, T);
  const per = periode(d, T);
  const ec = mini ? 0.08 : per === "tempete" ? eclair(d, T) : 0;
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 20 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, cam[1] + (look[1] - cam[1]) * kf - Math.min(1, dl / 8), cam[2] + (look[2] - cam[2]) * kf];
  const astre: V3 = [foyer[0] + a.dir[0] * 140, foyer[1] + a.dir[1] * 140, foyer[2] + a.dir[2] * 140];
  type Lp = { p: V3; c: string; i: number; dd: number };
  const OFF: Lp = { p: [0, -80, 0], c: "#000000", i: 0, dd: 1 };
  let l1 = OFF;
  let l2 = OFF;
  if (a.lampes > 0.6) {
    const tri = LAMPADAIRES.map((p) => ({ p, dd: Math.hypot(p[0] - foyer[0], p[2] - foyer[2]) })).sort((x, y) => x.dd - y.dd);
    const k = a.nuit > 0.5 ? 1 : 0.45;
    if (tri[0].dd < 26) l1 = { p: [tri[0].p[0], H_LAMP + 0.3, tri[0].p[2]], c: "#FFA850", i: 13 * k, dd: 15 };
    if (tri[1].dd < 26) l2 = { p: [tri[1].p[0], H_LAMP + 0.3, tri[1].p[2]], c: "#FFA850", i: 9 * k, dd: 13 };
  }
  // l'éclair : une lumière blanc bleuté, haute, derrière la caméra par rapport au sujet (tout blanchit d'un coup)
  const pe: V3 = [foyer[0] - (look[0] - cam[0]) * 0.2 + 6, 30, foyer[2] - (look[2] - cam[2]) * 0.2 - 8];
  // miniature : lumière chaude de face, en hauteur, côté gauche de l'image (le visage de Lila sous le parapluie jaune)
  const lm: Lp = mini ? { p: [cam[0] - 1.2, cam[1] + 0.6, cam[2] - 0.6], c: "#FFC890", i: 5, dd: 6 } : OFF;
  // appoint doux depuis le côté de la caméra
  const appoint: V3 = [cam[0] + (foyer[0] - cam[0]) * 0.25, cam[1] + (foyer[1] - cam[1]) * 0.25 + (dl < 6 ? 0.5 : 1.6), cam[2] + (foyer[2] - cam[2]) * 0.25];
  const da = Math.hypot(appoint[0] - foyer[0], appoint[1] - foyer[1], appoint[2] - foyer[2]);
  const kA = mini ? 0.2 : a.nuit > 0.5 ? (dl < 6 ? 0.6 : 0.45) : a.nuit > 0.2 ? 0.36 : 0.22;
  const cA = a.nuit > 0.5 ? "#B8C6FF" : per === "eclaircie" || per === "final" ? "#FFE6CC" : "#F4F0EA";
  return (
    <>
      <AmbianceCine ciel={ec > 0.05 ? "#DDE6FF" : a.hemiC} sol={a.hemiS} i={a.hemiI + 1.6 * ec} />
      <SoleilCine pos={astre} cible={foyer} couleur={a.solC} i={a.solI} zone={34} portee={320} rayon={a.nuit > 0.5 ? 2.6 : 1.8} ombre={a.nuit > 0.5 ? 0.45 : 0.55} />
      {[l1, l2, lm].map((l, i) => (
        <pointLight key={i} position={l.p} color={l.c} intensity={l.i} distance={l.dd} decay={2} />
      ))}
      <pointLight position={pe} color="#D8E4FF" intensity={ec * 2600} distance={0} decay={2} />
      <pointLight position={appoint} color={cA} intensity={kA * Math.min(1.5 * da * da, 30)} distance={0} decay={2} />
    </>
  );
};

const fini = (v: V3) => Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

/** Les figurants qui boucheraient l'objectif (sur la caméra, ou entre elle et le sujet près de l'axe) ne sont pas dessinés. */
function degages(as: Act[], cam: V3, look: V3): Set<string> {
  const out = new Set<string>();
  const dir: V3 = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]];
  const dl = Math.hypot(...dir);
  if (dl < 1e-3) return out;
  const u: V3 = [dir[0] / dl, dir[1] / dl, dir[2] / dl];
  for (const a of as) {
    if (a.role === "lila" || a.role === "noe") continue;
    const c: V3 = [a.p[0], a.p[1] + 1.3 * (a.ech ?? 1), a.p[2]];
    const v: V3 = [c[0] - cam[0], c[1] - cam[1], c[2] - cam[2]];
    if (Math.hypot(v[0], v[2]) < 1.2) {
      out.add(a.id);
      continue;
    }
    if (Math.hypot(c[0] - look[0], c[2] - look[2]) < 2.0) continue;
    const t = v[0] * u[0] + v[1] * u[1] + v[2] * u[2];
    if (t <= 0 || t > 0.8 * dl) continue;
    const lat = Math.hypot(v[0] - t * u[0], v[1] - t * u[1], v[2] - t * u[2]);
    if (lat < 0.9 + 0.04 * t) out.add(a.id);
  }
  return out;
}

export const MondeParapluie: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesP;
  const T = frame / 30;
  const en = e as EtatP;
  const fixe = decor();
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const mini = Math.abs((e.cam.fov ?? 0) - FOV_MINI) < 1e-6;
  const { mobile, flaques } = useMemo(() => {
    const sc = scene(d, T);
    const sans = degages(sc.acts, cam, look);
    const A = anime(d, T, cam, look, { sansActeurs: sans, eclair: mini ? ECLAIR_MINI : undefined });
    for (const a of sc.acts) if (!sans.has(a.id) && fini(a.p) && Number.isFinite(a.ry)) figure(A.L, a, T);
    return { mobile: A.L, flaques: A.F };
  }, [d, T, cam, look, mini]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: ListeO = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.2 + 0.02 * (1 - k), 0.84 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  const a = ambiance(d, T);
  const ec = mini ? 0.3 : periode(d, T) === "tempete" ? eclair(d, T) : 0;
  const spec: SpecCiel = { zen: a.zen, mil: a.mil, hor: a.hor, sol: a.dir, solC: a.nuit > 0.5 ? "#C8D4F0" : "#FFE8C8", halo: a.nuit > 0.5 ? 0.15 : 0.35, disque: 0, nuages: a.nuages, eclair: ec, nuit: 0 };
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} mini={mini} />
      <EnvCiel s={spec} i={a.envI} />
      <Ciel s={spec} cam={cam} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
      <Dessin l={flaques} opac={0.35} />
      <Dessin l={accroche} />
    </>
  );
};
export const cielParapluie = (e?: EtatConte) => e?.ciel ?? "#24345A";
