/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — le monde, en mode cinéma.
 * Un seul grand lieu : la mer (grille animée), la plage, la promenade et la ville ; la dune et sa cabane n'existent à l'image qu'à partir de S6
 * (avant, derrière la ville, un simple terre-plein) ; le bateau du père dans la tempête (souvenir S3) au large.
 * Lumières : NOMBRE CONSTANT (ciel/sol, soleil à ombres, trois ponctuelles : la lampe du père, le réverbère le plus proche, l'éclair) —
 * seules leurs positions et intensités changent, rien ne se recompile. Le ciel est un shader ; l'environnement (reflets de la mer) est tiré du ciel.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { bateauListe, dune, ecumeSuspendue, pluie, TETES_REVERBERES, ville, villeSoir } from "./decors";
import { E, acteurs, ambiance, bateau, cut, duneVisible, etatMer, lampeCabane, periode, soirK, type Amb, type DonneesPl } from "./histoire";
import { BORD, Y_PROM, hMer, ySable, yDune, type EtatMer } from "./monde";
import { Champ, Ciel, Dessin, EnvCiel, axe, bx, liste, pq, repereEcran, type FnChamp, type Liste } from "./objets";
import { figure, mainDroite } from "./persos";
import { PI, k01, type V3 } from "./poses";
import { RATIO_ACCROCHE, texAccroche, texFlaque, texHalo } from "./toile";

/** État d'un plan de ce monde : `texte` = apparition (0..1) de l'accroche collée à la caméra. */
export type EtatPl = EtatConte & { texte?: number };

const C = (h: string) => new THREE.Color(h);
// ================================================================== Grilles
const XS_PLAGE = axe([[-420, -150, 18], [-150, -70, 4], [-70, 70, 0.6], [70, 150, 4], [150, 420, 18]]);
const ZS_PLAGE = axe([[-480, -200, 20], [-200, -80, 5], [-80, -36, 1.2], [-36, 6, 0.3]]);
const XS_LARGE = axe([[-420, -140, 18], [-140, -50, 3], [-50, 60, 0.9], [60, 150, 3], [150, 420, 18]]);
const ZS_LARGE = axe([[-480, -180, 12], [-180, -126, 2], [-126, -70, 0.7], [-70, 10, 3]]);
const XS_SABLE = axe([[-110, -80, 5], [-80, 90, 0.8], [90, 130, 5]]);
const ZS_SABLE = axe([[-14, -2, 0.6], [-2, 21.5, 0.5]]);
const XS_DUNE = axe([[-110, -60, 4], [-60, 60, 1.2], [60, 110, 4]]);
const ZS_DUNE = axe([[29, 110, 1], [110, 160, 5]]);

// ================================================================== Matières (couleurs par sommet, linéaires)
const PROFOND = C("#0B3346");
const MOYEN = C("#14566A");
const CLAIR = C("#3E9C9A");
const ECUME = C("#EEF4F0");
const TEMPETE = C("#1E2C30");
const TMP = new THREE.Color();
function fnMer(s: EtatMer, tempete: boolean): FnChamp {
  return (x, z, o) => {
    const m = hMer(x, z, s);
    o.y = m.h;
    if (tempete) {
      o.c.copy(TEMPETE).lerp(ECUME, m.ecume * 0.85);
      return;
    }
    const prof = ySable(Math.max(z, -14)) - m.h;
    const fond = z < -14 ? 1 : Math.min(1, Math.max(0, -prof / 0.9));
    o.c.copy(CLAIR).lerp(MOYEN, fond);
    if (z < -30) o.c.lerp(PROFOND, Math.min(1, (-30 - z) / 60));
    // la mer s'éclaircit sur le haut des vagues (lumière transmise)
    const crete = Math.max(0, Math.min(1, (m.h - 0.3) / 4));
    o.c.lerp(TMP.set("#62E0D2"), Math.min(1, crete * 1.3));
    o.c.lerp(ECUME, m.ecume);
  };
}
const SEC = C("#E4CFA2");
const MOUILLE = C("#A88C62");
const IMMERGE = C("#6E6A50");
const fnSable: FnChamp = (x, z, o) => {
  const r = Math.sin(x * 1.7 + z * 0.3) * Math.sin(z * 2.3 - x * 0.4) * 0.025 + Math.sin(x * 0.21 + z * 0.37) * 0.06;
  o.y = ySable(z) + (z > 4 ? r : r * 0.3);
  const w = Math.min(1, Math.max(0, (2.6 - z) / 2.2));
  o.c.copy(SEC).lerp(MOUILLE, w);
  if (z < 0) o.c.lerp(IMMERGE, Math.min(1, -z / 6));
  const g = 0.94 + 0.06 * Math.sin(x * 3.1) * Math.sin(z * 2.7);
  o.c.multiplyScalar(g);
};
const DUNE_C = C("#D9C394");
const HERBE = C("#8E9A5E");
const fnDune: FnChamp = (x, z, o) => {
  o.y = z < 30.5 ? Y_PROM - 0.2 : yDune(x, z) - 0.02;
  const h = Math.max(0, Math.sin(x * 0.37 + 1.1) * Math.sin(z * 0.29) + 0.2);
  o.c.copy(DUNE_C).lerp(HERBE, Math.min(0.55, h * 0.5) * Math.min(1, (z - 40) / 8));
  o.c.multiplyScalar(0.95 + 0.05 * Math.sin(x * 2.3 + z));
};
const fnPlat: FnChamp = (x, z, o) => {
  o.y = Y_PROM - 0.05;
  o.c.copy(DUNE_C).multiplyScalar(0.9);
};

// ================================================================== Lumières (nombre constant)
const Lumieres: React.FC<{ a: Amb; foyer: V3; lampe: { p: V3; i: number }; rev: { p: V3; i: number }; eclair: number; cam: V3 }> = ({ a, foyer, lampe, rev, eclair, cam }) => {
  const pos: V3 = [foyer[0] + a.sol[0] * 120, foyer[1] + a.sol[1] * 120, foyer[2] + a.sol[2] * 120];
  return (
    <>
      <AmbianceCine ciel={a.hemiC} sol={a.hemiS} i={a.hemiI} />
      <SoleilCine pos={pos} cible={foyer} couleur={a.solC} i={a.solI} zone={26} portee={260} rayon={2.4} />
      <pointLight position={lampe.p} color="#FFB868" intensity={lampe.i} distance={9} decay={2} />
      <pointLight position={rev.p} color="#FFD49A" intensity={rev.i} distance={16} decay={2} />
      <pointLight position={[cam[0] - 8, cam[1] + 25, cam[2] - 20]} color="#DDE6FF" intensity={eclair * 2200} distance={140} decay={2} />
    </>
  );
};

// ================================================================== Le monde
export const MondePlage: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesPl;
  const T = frame / 30;
  const ev = E(d);
  const per = periode(d, T);
  const a = ambiance(d, T);
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const mer = etatMer(d, T);
  const tempete = per === "tempete";
  const soir = soirK(d, T);
  const dv = duneVisible(d, T);
  const lampeK = lampeCabane(d, T);

  // foyer des ombres : vers où regarde la caméra, à 25 u au plus
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 25 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, cam[1] + (look[1] - cam[1]) * kf, cam[2] + (look[2] - cam[2]) * kf];

  const acts = useMemo(() => acteurs(d, T), [d, T]);
  const pere = acts.find((x) => x.role === "pere" && x.tient === "lampe");
  const flamme = per === "soirs" || per === "couchant" || per === "dore" ? lampeK : 0;
  const pLampe: V3 = pere ? mainDroite(pere) : [0, -50, 0];

  const mobile = useMemo(() => {
    const L: Liste = liste();
    for (const x of acts) figure(L, x, T, x.role === "pere" ? flamme : 0);
    // halo de la lampe du père (lisible de loin : grossit avec la distance)
    if (pere && flamme > 0.05) {
      const dist = Math.hypot(pLampe[0] - cam[0], pLampe[1] - cam[1], pLampe[2] - cam[2]);
      const s = 0.45 + 0.022 * dist;
      const ry = Math.atan2(cam[0] - pLampe[0], cam[2] - pLampe[2]);
      const rx = -Math.atan2(cam[1] - pLampe[1], Math.hypot(cam[0] - pLampe[0], cam[2] - pLampe[2]));
      pq(L, pLampe, [s, s], texHalo(), { r: [rx, ry, 0], brut: Math.round(0.5 * flamme * 10) / 10, additif: true });
    }
    // têtes des réverbères (s'allument au couchant)
    const kr = per === "nuit" ? 0.2 : per === "tempete" ? 0 : k01(soir, 0.5, 0.85);
    for (const p of TETES_REVERBERES) bx(L, p, [0.42, 0.42, 0.42], kr > 0.05 ? "#FFE0A8" : "#E8E4DA", kr > 0.05 ? "lum" : "lisse", undefined, null, 0.6 + 2.6 * kr);
    // le bateau (souvenir)
    if (tempete) bateauListe(L, bateau(d, T));
    // vagues suspendues : lèvre d'écume, gouttes figées puis qui retombent
    if (!tempete && mer.geant > 0.02) ecumeSuspendue(L, mer, T - ev.retombent, Math.max(-40, Math.min(60, cam[0])));
    pluie(L, cam, T, a.pluie);
    return L;
  }, [acts, T, flamme, pere, pLampe, cam, per, soir, tempete, mer, ev.retombent, a.pluie, d]);

  // la flaque (S4) : reflet du ciel et des toits ; la petite lumière s'y allume
  const flaque = useMemo(() => {
    const L: Liste = liste();
    if (per === "dore" && T > cut(d, 3, 0) - 0.5) {
      const z = BORD[2] - 1.75;
      pq(L, [BORD[0] - 0.1, ySable(z) + 0.035, z], [2.6, 2.3], texFlaque(a.zen, a.mil, a.hor, lampeK), { r: [-PI / 2, 0, 0], brut: 0.62, alpha: true });
      // la petite lumière dans le reflet : un halo additif (pour le bloom) à l'endroit du point lumineux de la texture
      const q = Math.round(lampeK * 10) / 10;
      if (q > 0) pq(L, [BORD[0] + 0.12, ySable(z) + 0.05, z + 0.43], [0.26 * q, 0.26 * q], texHalo(), { r: [-PI / 2, 0, 0], brut: 0.9 * q, additif: true });
    }
    return L;
  }, [per, T, d, a.zen, a.mil, a.hor, lampeK]);

  const k = (e as EtatPl).texte ?? 0;
  const accroche = useMemo(() => {
    const L: Liste = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.2 + 0.02 * (1 - k), 0.86 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);

  // le réverbère le plus proche de la caméra éclaire un peu la promenade le soir
  let rev: V3 = TETES_REVERBERES[0];
  for (const p of TETES_REVERBERES) if (Math.abs(p[0] - foyer[0]) < Math.abs(rev[0] - foyer[0])) rev = p;
  const revI = per === "nuit" ? 3 : tempete ? 0 : 40 * k01(soir, 0.55, 0.9);

  const merFn = useMemo(() => fnMer(mer, tempete), [mer, tempete]);
  const cleMer = `${mer.tm.toFixed(3)}|${mer.amp.toFixed(3)}|${mer.tempete}|${mer.geant.toFixed(3)}|${mer.zg.toFixed(3)}`;
  const spec = { zen: a.zen, mil: a.mil, hor: a.hor, sol: a.sol, solC: a.solC, halo: a.halo, disque: a.disque, nuages: a.nuages, eclair: a.eclair };
  return (
    <>
      <Lumieres a={a} foyer={foyer} lampe={{ p: [pLampe[0], pLampe[1] + 0.3, pLampe[2] - 0.45], i: 3.2 * flamme * (pere ? 1 : 0) }} rev={{ p: rev, i: revI }} eclair={a.eclair} cam={cam} />
      <EnvCiel s={spec} i={a.envI} />
      <Ciel s={spec} cam={cam} />
      {tempete ? (
        <Champ key="mer-large" xs={XS_LARGE} zs={ZS_LARGE} fn={merFn} cle={cleMer} rug={0.2} />
      ) : (
        <>
          <Champ key="mer" xs={XS_PLAGE} zs={ZS_PLAGE} fn={merFn} cle={cleMer} rug={0.12} />
          <Champ key="sable" xs={XS_SABLE} zs={ZS_SABLE} fn={fnSable} cle="sable" rug={0.92} />
          {dv ? <Champ key="dune" xs={XS_DUNE} zs={ZS_DUNE} fn={fnDune} cle="dune" rug={0.95} /> : <Champ key="plat" xs={[-110, 110]} zs={[29, 160]} fn={fnPlat} cle="plat" rug={0.95} />}
          <Dessin l={ville()} />
          {(soir > 0.72 || per === "nuit" || per === "soirs") && <Dessin l={villeSoir()} />}
          {dv && <Dessin l={dune()} />}
        </>
      )}
      <Dessin l={mobile} />
      <Dessin l={flaque} />
      <Dessin l={accroche} />
    </>
  );
};

export const cielPlage = (e?: EtatConte) => e?.ciel ?? "#E8B08A";
