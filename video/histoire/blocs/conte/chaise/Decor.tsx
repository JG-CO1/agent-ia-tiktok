/**
 * « Règle n°18 : la chaise vide » (chaise) — le monde, en mode cinéma. Éclairage motivé, par période :
 *   matin doré (soleil bas du sud qui entre dans les baies) ; dix Noëls (lampe chaude, nuit) ; cuisine ambrée ; cour d'école claire ; soir de
 *   la dispute (bleu dehors, lampe DURE au-dessus de la table, qui se balance après le choc) ; souvenir enneigé (nuit, porte ouverte, lumière
 *   chaude sur la neige) ; matin clair ; place et rue illuminées au crépuscule.
 * Jeu de lumières FIXE (seules positions et intensités varient) : hémisphère, soleil/lune avec ombres, quatre lampes ponctuelles à rôle (atelier,
 * poêle, deux salles à manger proches), un appoint doux depuis le côté de la caméra (jamais de visage noir à contre-jour).
 */
import React, { useMemo } from "react";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { AMBIANCE_CIEL as AMB } from "./ciel";
import { LUMIERES, anime, decor, lampeAtelier } from "./decors";
import { MINI, interieur, periode, scene, type Act, type DonneesC } from "./histoire";
import { BAS, FAC_N, FOV_MINI, MAISONS, POELE, TABLE_L, type V3 } from "./monde";
import { Ciel, Dessin, EnvCiel, liste, repereEcran, type ListeO, type SpecCiel } from "./objets";
import { figure } from "./persos";
import { RATIO_ACCROCHE, texAccroche } from "./toile";

/** État d'un plan : `texte` = apparition de l'accroche ; `ouvert` = façade basse de Basile retirée (caméra dehors qui regarde dedans). */
export type EtatC = EtatConte & { texte?: number; ouvert?: boolean };


const Lumieres: React.FC<{ d: DonneesC; T: number; cam: V3; look: V3; mini: boolean }> = ({ d, T, cam, look, mini }) => {
  const per = mini ? "soir" : periode(d, T);
  const a = AMB[per];
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const dedans = mini || (interieur(d, T) && look[2] < FAC_N) || per === "noel";
  const kf = Math.min(1, (dedans ? 12 : 20) / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0.5, cam[1] + (look[1] - cam[1]) * kf - 0.5), cam[2] + (look[2] - cam[2]) * kf];
  const astre: V3 = [foyer[0] + a.dir[0] * 120, foyer[1] + a.dir[1] * 120, foyer[2] + a.dir[2] * 120];
  type Lp = { p: V3; c: string; i: number; dd: number };
  const OFF: Lp = { p: [0, -80, 0], c: "#000000", i: 0, dd: 1 };
  const lu = LUMIERES[per].lampe;
  const nuit = a.nuit > 0.2;
  // l'atelier : la lampe au-dessus de la table (dure le soir), et le poêle
  const pl = lampeAtelier(d, T);
  const dB = Math.abs(foyer[0] - BAS.cx);
  const fort = per === "soir" ? 6 : per === "souvenir" ? 6.5 : per === "cuisine" ? 4 : nuit ? 5.5 : 3;
  const l1: Lp = dB < 22 ? { p: [pl[0], pl[1] - 0.45, pl[2]], c: per === "soir" ? "#FFDFA8" : "#FFC988", i: mini ? 12 : fort, dd: 13 } : OFF;
  const fl = 0.85 + 0.15 * Math.sin(T * 11) * Math.sin(T * 7.3);
  const l2: Lp = dB < 22 ? { p: [POELE[0] - 0.4, 0.9, POELE[2] + 1.3], c: "#FF8A3E", i: (nuit || mini ? 6 : 3) * fl, dd: 7 } : OFF;
  // les deux salles à manger les plus proches du sujet
  const tri = MAISONS.map((m) => ({ m, dd: Math.abs(m.cx + 0.7 - foyer[0]) })).sort((x, y) => x.dd - y.dd);
  const salle = (k: number): Lp => (tri[k].dd < 26 && !mini ? { p: [tri[k].m.cx + 0.4, 2.5, TABLE_L[2] + 0.9], c: "#FFC988", i: lu * (nuit ? 3.6 : 3.6), dd: 9 } : OFF);
  // miniature : lumière chaude de face, en hauteur, à gauche de l'image ; contre-jour bleuté derrière
  const lm: Lp = mini ? { p: [MINI.p[0] - 1.3, 3.3, MINI.p[2] + 2.4], c: "#FFDDB0", i: 24, dd: 8 } : per === "souvenir" ? { p: [BAS.cx + 3.6, 2.3, FAC_N + 1.0], c: "#FFB868", i: 8, dd: 9 } : OFF;
  // appoint doux, du côté de la caméra
  // (depuis la rue vers l'intérieur : à la caméra même, pour ne pas brûler le linteau et la neige de la façade)
  const q = look[2] < FAC_N ? 0 : 0.3;
  const appoint: V3 = [cam[0] + (foyer[0] - cam[0]) * q + 0.8, cam[1] + (foyer[1] - cam[1]) * q + (dl < 6 ? 0.8 : q ? 1.5 : 0.4), cam[2] + (foyer[2] - cam[2]) * q];
  const da = Math.hypot(appoint[0] - foyer[0], appoint[1] - foyer[1], appoint[2] - foyer[2]);
  const kA = mini ? 0.35 : per === "souvenir" ? 0.8 : per === "soir" ? 0.62 : per === "noel" ? 0.75 : per === "crepuscule" ? 0.55 : dedans ? 0.7 : 0.25;
  const cA = per === "soir" ? "#FFE8CC" : per === "souvenir" ? "#FFE0BC" : "#FFF0DC";
  return (
    <>
      <AmbianceCine ciel={a.hemiC} sol={a.hemiS} i={a.hemiI} />
      <SoleilCine pos={astre} cible={foyer} couleur={a.solC} i={a.solI} zone={dedans ? 15 : 30} portee={260} rayon={nuit ? 2.6 : 1.5} ombre={nuit ? 0.55 : 0.72} />
      {[l1, l2, salle(0), salle(1), lm].map((l, i) => (
        <pointLight key={i} position={l.p} color={l.c} intensity={l.i} distance={l.dd} decay={2} />
      ))}
      <pointLight position={appoint} color={cA} intensity={kA * Math.min(1.5 * da * da, q ? 45 : 130)} distance={0} decay={2} />
    </>
  );
};

const fini = (v: V3) => Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
const TETES = new Set(["sacha", "basile", "petit", "boul", "facteur", "voy"]);
/** Les figurants qui boucheraient l'objectif ne sont pas dessinés. */
function degages(as: Act[], cam: V3, look: V3): Set<string> {
  const out = new Set<string>();
  const dir: V3 = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]];
  const dl = Math.hypot(...dir);
  if (dl < 1e-3) return out;
  const u: V3 = [dir[0] / dl, dir[1] / dl, dir[2] / dl];
  for (const a of as) {
    if (TETES.has(a.role) || /^(f\d|e\d|w\d|peint|distrait)/.test(a.id)) continue;
    const v: V3 = [a.p[0] - cam[0], a.p[1] + 1.3 - cam[1], a.p[2] - cam[2]];
    if (Math.hypot(v[0], v[2]) < 3.5) {
      out.add(a.id);
      continue;
    }
    const t = v[0] * u[0] + v[1] * u[1] + v[2] * u[2];
    if (t <= 0 || t > 0.8 * dl) continue;
    if (Math.hypot(v[0] - t * u[0], v[1] - t * u[1], v[2] - t * u[2]) < 1.1 + 0.04 * t) out.add(a.id);
  }
  return out;
}

export const MondeChaise: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesC;
  const T = frame / 30;
  const en = e as EtatC;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const mini = Math.abs((e.cam.fov ?? 0) - FOV_MINI) < 1e-6;
  const dec = decor();
  const mobile = useMemo(() => {
    const sc = scene(d, T, mini);
    const sans = degages(sc.acts, cam, look);
    const L = anime(d, T, cam, look, sc, mini, en.ouvert);
    for (const a of sc.acts) if (!sans.has(a.id) && fini(a.p) && Number.isFinite(a.ry)) figure(L, a, T);
    return L;
  }, [d, T, cam, look, mini, en.ouvert]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: ListeO = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.19 + 0.02 * (1 - k), 0.84 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  const a = mini ? AMB.soir : AMB[periode(d, T)];
  const spec: SpecCiel = { zen: a.zen, mil: a.mil, hor: a.hor, sol: a.dir, solC: a.nuit > 0.5 ? "#C8D4F0" : "#FFE8C8", halo: a.nuit > 0.5 ? 0.12 : 0.3, disque: a.disque, nuages: a.nuages, eclair: 0, nuit: a.nuit > 0.5 ? 1 : 0 };
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} mini={mini} />
      <EnvCiel s={spec} i={a.envI} />
      <Ciel s={spec} cam={cam} />
      <Dessin key="fixe" l={dec.fixe} />
      {!en.ouvert && !mini && <Dessin key="facade" l={dec.facade} />}
      {!mini && periode(d, T) === "souvenir" && <Dessin key="neige" l={dec.neigeRue} />}
      <Dessin l={mobile} />
      <Dessin l={accroche} />
    </>
  );
};
export const cielChaise = (e?: EtatConte) => e?.ciel ?? "#8CB8E4";
