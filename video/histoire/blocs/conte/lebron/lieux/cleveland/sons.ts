/**
 * Sons du lieu « cleveland » (vidéo LeBron) — aucune voix, aucune musique, aucun chant articulé : vent d'hiver et ville, salle (murmure, foule pleine,
 * clameurs, applaudissements), rebonds du ballon détectés sur sa trajectoire réelle, filet / cercle / dunk, pas déduits de la route de LeBron,
 * flashs, pastilles de la série, rampes qui s'éteignent dans l'ordre du décor, carillons des trophées, défilé (cloches, klaxons, confettis, ovation).
 * Sons synthétisés par `npx tsx scripts/gen-sfx-lebron-cleveland.ts` (video/public/sfx/lebron/cleveland/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete } from "../../../sonslib";
import { ORDRE_RAMPES, scenarioDe, type Scenario, type SegBalle } from "./histoire";
import { positionBalle } from "./persos";

const S = (n: string) => `sfx/lebron/cleveland/${n}.wav`;
const RAYON = 0.34;
type Fenetre = [number, number];

export function sonsCleveland(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const sc: Scenario = scenarioDe(data.mot);
  const E = sc.ev;
  const out: Son[] = [];
  const h = (n: string, t0: number, v: number, d = 3) => out.push(hit(S(n), t0, v, d));
  const L = (n: string, t0: number, t1: number, v: number, f = 1.2) => {
    if (t1 - t0 > 0.4) out.push(boucle(S(n), t0, t1, v, f));
  };
  const R1: Fenetre = [E.cle_s3, E.cle_fin3];
  const R2: Fenetre = [E.cle_s5, E.cle_fin5a];
  const R3: Fenetre = [E.cle_52plan, E.cle_fin];
  const dans = (x: number, f: Fenetre) => x >= f[0] && x < f[1];
  const d25 = E.cle_25 - 0.85;
  const pS = E.cle_distribue - 0.25;
  const d48 = E.cle_48plan + 1.3;
  const f0 = E.cle_25d + 0.3;
  const c0 = E.cle_finale + 1.6;

  // ====================================================================== PLAGE 1 : Cleveland, 2003 → 2010
  // la ville en hiver
  L("vent-hiver", R1[0] - 0.3, E.cle_pression + 0.4, 0.22, 0.6);
  L("ville", R1[0] - 0.3, E.cle_pression + 0.3, 0.08, 0.6);
  h("cloche", R1[0] + 0.5, 0.12, 5);
  // la pression : flashs et murmure
  L("murmure", E.cle_pression - 0.2, E.cle_repond + 0.6, 0.14, 0.6);
  L("projecteurs", E.cle_pression - 0.2, E.cle_repond, 0.06, 0.6);
  [0.1, 1.7, 3.2, 4.4].forEach((x, i) => h("flashs", E.cle_pression + x, 0.14 + 0.02 * i, 2.4));
  // 29 octobre 2003 → 2007 : salle pleine
  L("foule-pleine", E.cle_repond - 0.2, E.cle_finale + 0.3, 0.12, 0.8);
  h("sifflet", E.cle_repond + 0.1, 0.12, 0.8);
  h("panneau-allume", E.cle_date1, 0.12, 1.3);
  h("panneau-allume", d25 + 0.6, 0.18, 1.3);
  h("clameur", d25 + 0.55, 0.26, 4.6);
  // meilleur débutant
  h("carillon-0", E.cle_rookie + 0.5, 0.28, 3.4);
  h("scintille", E.cle_rookie + 0.6, 0.18, 1.8);
  L("applaudissements-doux", E.cle_rookie + 0.8, E.cle_leve, 0.13, 0.8);
  h("carillon-1", E.cle_rookie_txt, 0.2, 3.4);
  // il lève la statuette
  h("clameur", E.cle_leve - 0.05, 0.24, 4.6);
  h("flashs", E.cle_leve + 0.2, 0.14, 2.4);
  L("applaudissements", E.cle_leve + 0.4, E.cle_annees + 0.6, 0.16, 1.0);
  // contre-attaque, passe, rebond, défense, organisation
  h("clameur-courte", E.cle_annees + 3.4, 0.2, 2.8);
  h("passe", pS + 0.25, 0.22, 0.6);
  h("prise", pS + 0.6, 0.18, 0.5);
  h("clameur-courte", pS + 1.7, 0.18, 2.8);
  h("cercle", E.cle_rebond - 0.08, 0.2, 1.4);
  h("prise", E.cle_rebond + 0.42, 0.22, 0.5);
  h("claque", E.cle_defend + 0.48, 0.26, 0.4);
  h("clameur-courte", E.cle_defend + 0.6, 0.16, 2.8);
  h("sifflet", E.cle_organise + 0.15, 0.08, 0.8);
  // 2007 : finales
  h("tonnerre-lampes", E.cle_2007 - 0.05, 0.22, 3.4);
  h("panneau-allume", E.cle_2007 + 0.05, 0.2, 1.3);
  h("clameur", E.cle_2007 + 0.1, 0.24, 4.6);
  h("flashs", E.cle_2007 + 0.3, 0.14, 2.4);
  h("ovation", E.cle_franchise, 0.24, 6);
  // Detroit, 48 points
  L("murmure", E.cle_detroit - 0.1, E.cle_48plan + 0.4, 0.08, 0.5);
  h("panneau-allume", E.cle_48, 0.2, 1.3);
  h("clameur", d48 + 0.55, 0.28, 4.6);
  h("buzzer", f0 + 1.15, 0.16, 1.3);
  h("clameur", f0 + 1.15, 0.3, 4.6);
  h("flashs", f0 + 1.4, 0.14, 2.4);
  // la finale : contré, 0 – 4
  h("claque", c0 + 0.42, 0.26, 0.4);
  h("foule-plonge", c0 + 0.55, 0.22, 2.8);
  L("murmure", E.cle_finale + 0.2, E.cle_defaite + 0.4, 0.1, 0.8);
  L("grave-sombre", c0 + 0.6, E.cle_mvp + 0.4, 0.12, 1.2);
  [E.cle_p1, E.cle_p2, E.cle_p3, E.cle_p4].forEach((x, i) => h(`pastille-${i}`, x, 0.2 + 0.02 * i, 0.5));
  h("buzzer", E.cle_p4 + 0.15, 0.1, 1.3);
  // l'arène se vide
  L("salle-vide", E.cle_defaite - 0.2, R1[1] - 3.6, 0.2, 1.0);
  h("foule-plonge", E.cle_defaite + 0.1, 0.12, 2.8);
  // 2009, 2010
  h("panneau-allume", E.cle_2009 - 0.02, 0.18, 1.3);
  h("carillon-1", E.cle_2009 + 0.02, 0.28, 3.4);
  h("scintille", E.cle_2009 + 0.1, 0.16, 1.8);
  h("panneau-allume", E.cle_2010 - 0.02, 0.18, 1.3);
  h("carillon-2", E.cle_2010 + 0.02, 0.28, 3.4);
  h("scintille", E.cle_2010 + 0.1, 0.16, 1.8);
  L("applaudissements-doux", E.cle_2009 + 0.3, E.cle_echappe + 0.3, 0.12, 1.0);
  // le titre échappe : la coupe fantôme s'efface
  L("grave-sombre", E.cle_echappe - 0.2, E.cle_sud + 0.8, 0.16, 1.4);
  L("souffle", E.cle_echappe, E.cle_sud + 0.5, 0.06, 1.2);
  h("whoosh", E.cle_fantome - 0.3, 0.1, 0.9);
  // les rampes s'éteignent une à une (même ordre que le décor)
  ORDRE_RAMPES.forEach((_j, i) => h("lampe-off", E.cle_sombre + 0.25 + i * 0.22, 0.18, 2.2));
  // dehors, la nuit : la façade s'éteint, la caméra file vers le sud
  L("vent-nuit", E.cle_sud - 0.3, R1[1] + 0.2, 0.22, 0.8);
  h("lampe-off", E.cle_sud + 0.5, 0.14, 2.2);
  h("whoosh", E.cle_sud + 1.6, 0.12, 0.9);

  // ====================================================================== PLAGE 2 : 2014 → 2015
  L("ville", R2[0] - 0.3, E.cle_2015plan + 0.2, 0.12, 0.8);
  L("vent-hiver", R2[0] - 0.3, E.cle_accueil, 0.06, 1.0);
  h("cloche", E.cle_2014, 0.16, 5);
  repete(S("pas-acier-0"), R2[0] + 0.25, E.cle_accueil - 0.15, 0.62, 0.1, 0.4).forEach((s, i) => out.push({ ...s, src: S(`pas-acier-${i % 2}`) }));
  // l'accueil
  h("ovation", E.cle_accueil + 0.1, 0.26, 6);
  h("cri", E.cle_accueil + 0.4, 0.14, 1.2);
  L("applaudissements", E.cle_accueil + 0.6, E.cle_2015plan + 0.2, 0.16, 1.0);
  h("tonnerre-lampes", E.cle_rallume - 0.05, 0.18, 3.4);
  h("clameur", E.cle_rallume + 0.3, 0.18, 4.6);
  // finale 2015
  L("foule-pleine", E.cle_2015plan - 0.2, E.cle_perd + 0.4, 0.13, 0.6);
  h("sifflet", E.cle_2015plan + 0.1, 0.1, 0.8);
  h("panneau-allume", E.cle_2015, 0.2, 1.3);
  h("foule-plonge", E.cle_perd + 0.05, 0.2, 2.8);
  L("murmure", E.cle_perd + 0.2, R2[1] + 0.3, 0.08, 0.8);
  L("grave-sombre", E.cle_perd + 0.2, R2[1] + 0.4, 0.13, 1.0);

  // ====================================================================== PLAGE 3 : 2016, le défilé
  L("ville", R3[0] - 0.3, E.cle_rue + 0.4, 0.1, 0.6);
  L("vent-hiver", R3[0] - 0.3, E.cle_rue, 0.04, 0.6);
  h("ovation", R3[0] + 0.1, 0.12, 6);
  h("klaxon", R3[0] + 1.1, 0.08, 1.2);
  h("cloche", E.cle_52, 0.2, 5);
  h("explosion-joie", E.cle_rue - 0.05, 0.26, 4.5);
  L("foule-pleine", E.cle_rue - 0.1, R3[1] + 0.3, 0.2, 0.6);
  L("confettis-ville", E.cle_rue, R3[1] + 0.2, 0.16, 0.8);
  h("klaxon-long", E.cle_rue + 1.2, 0.12, 1.6);
  h("klaxon", E.cle_rue + 2.4, 0.1, 1.2);
  h("clameur", E.cle_bus - 0.05, 0.26, 4.6);
  h("flashs", E.cle_bus + 0.2, 0.14, 2.4);
  h("ovation", E.cle_brandit, 0.28, 6);
  h("cri", E.cle_brandit + 0.4, 0.14, 1.2);
  h("cloche-haute", E.cle_maison + 0.1, 0.16, 4);
  // le trophée s'élève et devient lumière
  h("whoosh", E.cle_envol - 0.05, 0.12, 0.9);
  h("scintille", E.cle_envol + 0.1, 0.2, 1.8);
  h("carillon-2", E.cle_envol + 0.3, 0.24, 3.4);
  L("montee", E.cle_envol - 0.2, R3[1] + 0.6, 0.22, 1.2);
  L("vent-monte", E.cle_envol + 0.6, R3[1] + 0.4, 0.14, 1.2);
  h("cloche", R3[1] - 1.3, 0.14, 5);

  // ====================================================================== ballon : rebonds, filet, cercle, dunk (déduits de la trajectoire)
  const nomsRebond = ["rebond-a", "rebond-b", "rebond-c"];
  const dunks = Object.values(sc.actions).flat().filter((a) => a.n === "dunk");
  let cpt = 0;
  for (const segs of sc.balles) {
    let hMax = 0;
    let yP = Infinity;
    let yP2 = Infinity;
    let dernier = -9;
    for (const s of segs) {
      const pas = 1 / 120;
      for (let T = s.t0; T < s.t1; T += pas) {
        const p = positionBalle(sc, data, segs, T);
        if (!p) {
          hMax = 0;
          yP = yP2 = Infinity;
          continue;
        }
        const y = p[1];
        hMax = Math.max(hMax, y);
        if (yP < yP2 && yP <= y && yP < RAYON + 0.09 && hMax - yP > 0.3 && T - pas - dernier > 0.12) {
          const v = Math.min(1, Math.max(0.25, (hMax - RAYON) / 2.4));
          h(nomsRebond[cpt++ % 3], T - pas, 0.1 + 0.18 * v, 0.5);
          dernier = T - pas;
          hMax = 0;
        }
        yP2 = yP;
        yP = y;
      }
    }
    segs.forEach((s: SegBalle, i: number) => {
      if (s.k === "vol" && Array.isArray(s.vers) && s.vers[1] >= 4.5 && Math.abs(s.vers[0]) > 17) {
        if (segs[i + 1]?.k === "chute") h("filet", s.t1 - 0.04, 0.26, 0.7);
        else h("cercle", s.t1 - 0.02, 0.24, 1.4);
      }
      if (s.k === "chute" && s.p[1] >= 4 && Math.abs(s.p[0]) > 17 && segs[i - 1]?.k !== "vol") {
        if (dunks.some((a) => s.t0 >= a.t0 - 0.3 && s.t0 <= a.t1 + 0.3)) h("dunk", s.t0 - 0.05, 0.34, 1.8);
        else h("filet", s.t0 - 0.04, 0.24, 0.7);
      }
    });
  }

  // ====================================================================== pas de LeBron dans l'arène (déduits de sa route), crissements
  const lbj = sc.habitants.find((x) => x.id === "cleveland.lbj");
  if (lbj) {
    let k = 0;
    for (let i = 1; i < lbj.etapes.length; i++) {
      const a = lbj.etapes[i - 1];
      const b = lbj.etapes[i];
      const dist = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
      const dt = b.t - a.t;
      if (dist < 0.4 || dt <= 0.05 || dt > 60 || Math.abs(a.p[2]) > 300) continue;
      const course = dist / dt > 4.6;
      const n = Math.max(1, Math.round(dist / (course ? 2.1 : 1.1)));
      for (let q = 0; q < n; q++) {
        const tt = a.t + ((q + 0.5) * dt) / n;
        if (![R1, R2].some((f) => dans(tt, f))) continue;
        h(course ? `pas-${k % 3}` : k % 2 ? "pas-lourd-a" : "pas-lourd-b", tt, course ? 0.1 : 0.08, 0.4);
        k++;
      }
    }
  }
  (sc.actions["cleveland.lbj"] ?? []).filter((a) => a.n === "tir" || a.n === "dunk" || a.n === "contre").forEach((a, i) => h(`crissement-${i % 3}`, a.t0 + 0.04, 0.06, 0.3));
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
