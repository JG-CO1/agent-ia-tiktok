/**
 * « Règle n°16 » (maisons) — le monde, en mode cinéma. Une petite ville d'hiver ; éclairage motivé :
 *   matin froid et clair (soleil d'est bas, ombres longues bleutées) ; crépuscule rose ; nuits bleues (lune, réverbères orange, fenêtres
 *   chaudes, l'ampoule de la mansarde, la fenêtre jaune de la cabane) ; souvenir doré ; intérieur de la cabane (le feu, la lampe) ;
 *   matin doux de la fin.
 * Jeu de lumières FIXE (seules positions et intensités varient) : hémisphère, soleil/lune avec ombres, trois lampes ponctuelles à rôle,
 * un appoint doux depuis le côté de la caméra (jamais de visage noir à contre-jour).
 */
import React, { useMemo } from "react";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { FEN_MANS, anime, decor, solEte, solHiver } from "./decors";
import { E, ambiance, etatCab, etatNarr, lieu, periode, scene, souvenir, surMaison, type Act, type DonneesM } from "./histoire";
export { ambiance };
import { FOV_MINI, FOYER, H_JAMBE, H_REV, H_TABLE, REVERBERES, SPEC_NARR, TABLE, type V3 } from "./monde";
import { Champ, Ciel, Dessin, EnvCiel, axe, liste, repereEcran, type ListeO, type SpecCiel } from "./objets";
import { figure } from "./persos";
import { RATIO_ACCROCHE, texAccroche } from "./toile";

/** État d'un plan : `texte` = apparition du texte d'accroche. */
export type EtatM = EtatConte & { texte?: number };

const XS = axe([[-200, -90, 10], [-90, 130, 3], [130, 220, 10]]);
const ZS = axe([[-160, -40, 10], [-40, 40, 2.5], [40, 160, 10]]);

const Lumieres: React.FC<{ d: DonneesM; T: number; cam: V3; look: V3; mini?: boolean }> = ({ d, T, cam, look, mini }) => {
  const a = ambiance(d, T);
  const e = E(d);
  const per = periode(d, T);
  const dedans = lieu(d, T) === "dedans";
  const nuit = per === "nuit";
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, (dedans ? 5 : 22) / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, cam[1] + (look[1] - cam[1]) * kf - 1, cam[2] + (look[2] - cam[2]) * kf];
  const astre: V3 = [foyer[0] + a.dir[0] * 140, foyer[1] + a.dir[1] * 140, foyer[2] + a.dir[2] * 140];
  type Lp = { p: V3; c: string; i: number; dd: number };
  const OFF: Lp = { p: [0, -80, 0], c: "#000000", i: 0, dd: 1 };
  let l1 = OFF;
  let l2 = OFF;
  let l3 = OFF;
  if (dedans) {
    // le feu (orange, vacillant) ; la lampe de la table (chaude) ; la fenêtre (nuit bleue, faible)
    const fl = 0.85 + 0.15 * Math.sin(T * 11) * Math.sin(T * 7.3);
    l1 = { p: [FOYER[0], 0.9, FOYER[2] + 1.2], c: "#FF9A4A", i: 7 * fl, dd: 9 };
    // plan des cartes vu d'au-dessus (s6p7) : la lampe toute proche brûlait les cartes de gauche ;
    // on éclaire alors la table de haut et au centre, plus doucement, pour que les 4 cartes soient égales
    l2 = surTable(cam)
      ? { p: [TABLE[0], H_TABLE + 2.5, TABLE[2] + 0.35], c: "#FFE4BC", i: 2.4, dd: 7 }
      : { p: [TABLE[0] - 0.7, H_TABLE + 0.45, TABLE[2] - 0.1], c: "#FFD8A0", i: 4.5, dd: 7 };
    l3 = { p: [FOYER[0] - 5.2, 1.9, 0.4], c: "#8AA0E8", i: 1.6, dd: 6 };
  } else if (nuit || per === "crepuscule") {
    // les deux réverbères les plus proches du sujet
    const tri = REVERBERES.map((p) => ({ p, dd: Math.hypot(p[0] - foyer[0], p[2] - foyer[2]) })).sort((x, y) => x.dd - y.dd);
    if (tri[0].dd < 28) l1 = { p: [tri[0].p[0], H_REV + 0.1, tri[0].p[2]], c: "#FFA850", i: nuit ? 14 : 6, dd: 16 };
    if (tri[1].dd < 28) l2 = { p: [tri[1].p[0], H_REV + 0.1, tri[1].p[2]], c: "#FFA850", i: nuit ? 10 : 4, dd: 14 };
    // l'ampoule de la mansarde (si la caméra regarde la maison du narrateur)
    const em = etatNarr(d, T);
    const base = H_JAMBE * em.lift + em.bob + SPEC_NARR.h;
    const pm = surMaison(em.p, em.ry, [0.3, base + 2.6, SPEC_NARR.p / 2 - 0.3]);
    const dm = Math.hypot(pm[0] - foyer[0], pm[1] - foyer[1], pm[2] - foyer[2]);
    if (dm < 16 && T < e.partiP) l3 = { p: pm, c: "#FFD090", i: 5, dd: 6 };
    // miniature : pas d'ampoule au plafond (éblouissement), mais une lumière chaude de face, en hauteur, côté gauche de l'image
    if (mini) {
      l3 = { p: [cam[0] - 1.6, cam[1] + 0.9, cam[2] - 1.2], c: "#FFB46E", i: 9, dd: 7 };
    }
    // la fenêtre jaune et la porte de la cabane
    const ec = etatCab(d, T);
    const pc = surMaison(ec.p, ec.ry, [-1.8, 2.8, 3.4]); // (à côté du perron, pas sur l'oncle : sinon il est brûlé)
    const dc = Math.hypot(pc[0] - foyer[0], pc[2] - foyer[2]);
    if (dc < 18 && l3 === OFF) l3 = { p: pc, c: "#FFC060", i: T >= e.eclairee ? 4.5 : 3, dd: 11 };
    else if (dc < 18) l2 = { p: pc, c: "#FFC060", i: T >= e.eclairee ? 4.5 : 3, dd: 11 };
  }
  // appoint doux depuis le côté de la caméra
  const appoint: V3 = [cam[0] + (foyer[0] - cam[0]) * 0.25, cam[1] + (foyer[1] - cam[1]) * 0.25 + (dedans ? 0.8 : 3.0), cam[2] + (foyer[2] - cam[2]) * 0.25];
  const da = Math.hypot(appoint[0] - foyer[0], appoint[1] - foyer[1], appoint[2] - foyer[2]);
  const kA = mini ? 0.16 : dedans ? 0.35 : nuit ? 0.34 : per === "crepuscule" ? 0.3 : 0.2;
  const cA = mini ? "#FFD6B0" : nuit ? "#B8C6FF" : per === "crepuscule" ? "#F0D0E8" : dedans ? "#FFE0C0" : "#FFF4E8";
  return (
    <>
      <AmbianceCine ciel={dedans ? "#E8B888" : a.hemiC} sol={dedans ? "#5A3A28" : a.hemiS} i={dedans ? 0.5 : a.hemiI} />
      <SoleilCine pos={astre} cible={foyer} couleur={a.solC} i={dedans ? 0.25 : a.solI} zone={dedans ? 12 : 40} portee={320} rayon={nuit ? 2.6 : 1.3} ombre={nuit ? 0.5 : 0.7} sansOmbre={dedans} />
      {[l1, l2, l3].map((l, i) => (
        <pointLight key={i} position={l.p} color={l.c} intensity={l.i} distance={l.dd} decay={2} />
      ))}
      <pointLight position={appoint} color={cA} intensity={kA * Math.min(1.5 * da * da, 30)} distance={0} decay={2} />
    </>
  );
};

/** La caméra est-elle au-dessus de la table de la cabane (plan des cartes) ? */
export function surTable(cam: V3): boolean {
  return cam[1] > H_TABLE + 1.4 && Math.hypot(cam[0] - TABLE[0], cam[2] - TABLE[2]) < 1.3;
}

/** Les figurants qui boucheraient l'objectif (sur la caméra, ou entre elle et le sujet près de l'axe) ne sont pas dessinés. */
function degages(as: Act[], cam: V3, look: V3): Set<string> {
  const out = new Set<string>();
  const dir: V3 = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]];
  const dl = Math.hypot(...dir);
  if (dl < 1e-3) return out;
  const u: V3 = [dir[0] / dl, dir[1] / dl, dir[2] / dl];
  for (const a of as) {
    if (["narr", "petit", "papa", "oncle", "insp", "joseph", "boul", "facteur", "maire", "patiss"].includes(a.id)) continue;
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

export const MondeMaisons: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesM;
  const T = frame / 30;
  const en = e as EtatM;
  const fixe = decor();
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const sv = souvenir(d, T);
  const mini = Math.abs((e.cam.fov ?? 0) - FOV_MINI) < 1e-6;
  const { mobile, verres, fumee } = useMemo(() => {
    const A = anime(d, T, cam, look, mini);
    const sc = scene(d, T);
    const sans = degages(sc.acts, cam, look);
    for (const a of sc.acts) if (!sans.has(a.id)) figure(A.L, a, T);
    return { mobile: A.L, verres: A.V, fumee: A.F };
  }, [d, T, cam, look, mini]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: ListeO = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.17 + 0.02 * (1 - k), 0.8 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  const a = ambiance(d, T);
  const spec: SpecCiel = { zen: a.zen, mil: a.mil, hor: a.hor, sol: a.dir, solC: a.nuit ? "#E8EEFF" : "#FFF4E0", halo: a.halo, disque: a.disque, nuages: a.nuit ? 0.1 : 0.22, eclair: 0, nuit: a.etoiles };
  void FEN_MANS;
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} mini={mini} />
      <EnvCiel s={spec} i={a.envI} />
      <Ciel s={spec} cam={cam} />
      {sv ? <Champ key="ete" xs={XS} zs={ZS} fn={solEte} cle="ete" rug={0.95} /> : <Champ key="hiver" xs={XS} zs={ZS} fn={solHiver} cle="hiver" rug={0.9} />}
      <Dessin key="fixe" l={fixe.fixe} />
      <Dessin key={sv ? "ete" : "hiver"} l={sv ? fixe.ete : fixe.hiver} />
      <Dessin l={mobile} />
      <Dessin l={verres} opac={0.16} />
      <Dessin l={fumee} opac={0.45} />
      <Dessin l={accroche} />
    </>
  );
};
export const cielMaisons = (e?: EtatConte) => e?.ciel ?? "#0C1C4E";
