/**
 * « Règle n°15 » (meches) — le monde, en mode cinéma. Une petite ville au bord d'un lac, fin d'automne ; éclairage motivé :
 *   après-midi doré (soleil bas d'ouest, ombres longues) ; soir dans la chambre de Sacha (la lampe de bureau, chaude ; la fenêtre
 *   violette ; la lumière du couloir quand la porte s'ouvre) ; nuit (la lune, la lampe de chevet, les fenêtres blanches de la Maison du
 *   Calme au loin) ; petit matin (soleil rasant d'est, la fenêtre de la salle de bains ; les phares du bus).
 * Jeu de lumières FIXE (seules positions et intensités varient) : hémisphère, soleil/lune avec ombres, trois lampes ponctuelles à rôle,
 * un appoint doux depuis le côté de la caméra (jamais de visage noir à contre-jour).
 */
import React, { useMemo } from "react";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { anime, decor, solColline } from "./decors";
import { E, ambiance, etatBus, lieu, periode, porteSacha, scene, surBus, type Act, type DonneesM } from "./histoire";
export { ambiance };
import { CHAMBRE_N, ETAGE_Y, FEN_CHAMBRE, FEN_SDB, LAMPE, MIROIR, NARR, PORTE_S, SACHA, type V3 } from "./monde";
import { Champ, Ciel, Dessin, EnvCiel, axe, liste, repereEcran, type ListeO, type SpecCiel } from "./objets";
import { figure } from "./persos";
import { RATIO_ACCROCHE, texAccroche } from "./toile";

/** État d'un plan : `texte` = apparition du texte d'accroche. */
export type EtatM = EtatConte & { texte?: number };

const XS = axe([[-170, -40, 10], [-40, 40, 4], [40, 170, 10]]);
const ZS = axe([[-150, -100, 10], [-100, -14, 3], [-14, 14.4, 4.8]]);

const Lumieres: React.FC<{ d: DonneesM; T: number; cam: V3; look: V3 }> = ({ d, T, cam, look }) => {
  const a = ambiance(d, T);
  const e = E(d);
  const per = periode(d, T);
  const li = lieu(d, T);
  const dedans = li === "chambreS" || li === "maisonN";
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, (dedans ? 5 : 22) / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, cam[1] + (look[1] - cam[1]) * kf - 1, cam[2] + (look[2] - cam[2]) * kf];
  const astre: V3 = [foyer[0] + a.dir[0] * 140, foyer[1] + a.dir[1] * 140, foyer[2] + a.dir[2] * 140];
  const acts = scene(d, T).acts;
  const att = (p: V3, mini = 0.15): number => {
    let m = 9;
    for (const c of acts) {
      const h = 2.3 * (c.ech ?? 1);
      const y = Math.min(c.p[1] + h, Math.max(c.p[1], p[1]));
      m = Math.min(m, Math.hypot(p[0] - c.p[0], p[1] - y, p[2] - c.p[2]));
    }
    return Math.max(mini, Math.min(1, Math.max(0, (m - 0.3) / 1.0) ** 2));
  };
  type Lp = { p: V3; c: string; i: number; dd: number };
  const OFF: Lp = { p: [0, -80, 0], c: "#000000", i: 0, dd: 1 };
  let l1 = OFF;
  let l2 = OFF;
  let l3 = OFF;
  if (li === "chambreS") {
    // la lampe de bureau (chaude, rôle principal) ; la fenêtre (violette) ; le couloir (quand la porte s'ouvre)
    const pl: V3 = [LAMPE[0] + 0.15, LAMPE[1] - 0.15, LAMPE[2] + 0.1];
    l1 = { p: pl, c: "#FFC07A", i: 6.5 * att(pl, 0.45), dd: 9 };
    l2 = { p: [SACHA.cx - 1.0, 2.2, SACHA.cz - SACHA.p / 2 + 0.6], c: "#9A8AE0", i: 2.2, dd: 7 };
    const po = porteSacha(d, T) / 1.35;
    l3 = { p: [PORTE_S[0], 2.2, PORTE_S[2] + 0.8], c: "#FFE2B8", i: 1.0 + 7 * po, dd: 8 };
  } else if (li === "maisonN") {
    if (per === "nuit") {
      // lampe de chevet (chaude, basse) ; clair de lune par la fenêtre (froid, devant le visage)
      l1 = { p: [CHAMBRE_N[0] + 1.6, ETAGE_Y + 1.3, NARR.cz - 1.0], c: "#FFB46A", i: 3.4, dd: 7 };
      l2 = { p: [FEN_CHAMBRE[0], FEN_CHAMBRE[1] + 0.3, FEN_CHAMBRE[2] + 0.5], c: "#A8BCFF", i: 3.2, dd: 6 };
    } else {
      // la salle de bains au petit matin : la fenêtre (claire) ; le plafonnier ; un rebond doux sur le miroir
      l1 = { p: [FEN_SDB[0], FEN_SDB[1], FEN_SDB[2] + 0.6], c: "#FFE6CC", i: 4.5, dd: 7 };
      l2 = { p: [MIROIR[0], ETAGE_Y + NARR.h2 - 0.3, MIROIR[2] - 1.4], c: "#F4F0E8", i: 3.0, dd: 6 };
      l3 = { p: [MIROIR[0] + 0.3, MIROIR[1] - 0.2, MIROIR[2] - 0.35], c: "#FFFFFF", i: 1.2, dd: 3 };
    }
  } else if (per === "matin") {
    // les phares du bus (quand il est là)
    const b = etatBus(d, T);
    if (b.la) {
      const pp = surBus(b, [0, 1.0, 5.4]);
      l1 = { p: pp, c: "#FFF0D0", i: 3.0, dd: 10 };
    }
  }
  // appoint doux depuis le côté de la caméra
  const appoint: V3 = [cam[0] + (foyer[0] - cam[0]) * 0.25, cam[1] + (foyer[1] - cam[1]) * 0.25 + (dedans ? 0.8 : 3.0), cam[2] + (foyer[2] - cam[2]) * 0.25];
  const da = Math.hypot(appoint[0] - foyer[0], appoint[1] - foyer[1], appoint[2] - foyer[2]);
  const kA = dedans ? (per === "nuit" ? 0.45 : 0.3) : per === "jour" ? 0.22 : 0.32;
  const cA = per === "nuit" ? "#B8C6FF" : per === "soir" ? "#E8D8FF" : "#FFF4E8";
  void e;
  return (
    <>
      <AmbianceCine ciel={dedans ? (per === "soir" ? "#C8B8E8" : per === "nuit" ? "#6A7AB8" : "#F2EEE8") : a.hemiC} sol={dedans ? "#6A5040" : a.hemiS} i={dedans ? (per === "nuit" ? 0.45 : 0.6) : a.hemiI} />
      <SoleilCine pos={astre} cible={foyer} couleur={a.solC} i={dedans ? a.solI * 0.5 : a.solI} zone={dedans ? 12 : 36} portee={320} rayon={per === "nuit" ? 2.6 : 1.3} ombre={per === "nuit" ? 0.5 : 0.7} sansOmbre={li === "chambreS"} />
      {[l1, l2, l3].map((l, i) => (
        <pointLight key={i} position={l.p} color={l.c} intensity={l.i} distance={l.dd} decay={2} />
      ))}
      <pointLight position={appoint} color={cA} intensity={kA * Math.min(1.5 * da * da, 30)} distance={0} decay={2} />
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
    if (["narr", "sacha", "mes", "femme", "gamin", "vieux", "chauffeur"].includes(a.id)) continue;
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

export const MondeMeches: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesM;
  const T = frame / 30;
  const en = e as EtatM;
  const fixe = decor();
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const { mobile, halos } = useMemo(() => {
    const A = anime(d, T, cam);
    const sc = scene(d, T);
    const sans = degages(sc.acts, cam, look);
    for (const a of sc.acts) if (!sans.has(a.id)) figure(A.L, A.H, a, cam, T);
    return { mobile: A.L, halos: A.H };
  }, [d, T, cam, look]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: ListeO = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.17 + 0.02 * (1 - k), 0.8 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  const a = ambiance(d, T);
  const spec: SpecCiel = { zen: a.zen, mil: a.mil, hor: a.hor, sol: a.dir, solC: a.nuit ? "#E8EEFF" : "#FFF4E0", halo: a.halo, disque: a.disque, nuages: a.nuit ? 0.12 : 0.25, eclair: 0, nuit: a.etoiles };
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} />
      <EnvCiel s={spec} i={a.envI} />
      <Ciel s={spec} cam={cam} />
      <Champ key="colline" xs={XS} zs={ZS} fn={solColline} cle="colline" rug={0.95} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
      <Dessin l={halos} />
      <Dessin l={accroche} />
    </>
  );
};
export const cielMeches = (e?: EtatConte) => e?.ciel ?? "#8EB4DA";
