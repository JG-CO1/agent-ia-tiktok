/**
 * Sons du lieu « arene » (l'arène de Chicago) — aucune voix, aucune musique, aucun chant articulé : ambiances de salle (vide, murmure, foule pleine, applaudissements), rebonds du ballon
 * détectés sur sa trajectoire réelle, filet / cercle / dunk, pas du héros déduits de sa route, béquilles, craquement, sifflet et sirène, flashs, confettis, projecteurs qui s'allument et
 * s'éteignent un à un dans l'ordre du décor, carillons de trophées, panneaux d'année, vestiaire, téléphone et grave de l'ombre. Tous les instants viennent des événements (mots) et du scénario.
 * Sons synthétisés par `npx tsx scripts/gen-sfx-sportif-c.ts` (video/public/sfx/sportif/arene/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete } from "../../../sonslib";
import { ORDRE_LAMPES, scenarioDe, type Scenario, type SegBalle } from "./histoire";
import { positionBalle } from "./persos";

const S = (n: string) => `sfx/sportif/arene/${n}.wav`;
const RAYON = 0.34;

type Fenetre = [number, number];

export function sonsArene(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const sc: Scenario = scenarioDe(data.mot);
  const E = sc.ev;
  const t = (s: number, k: number) => data.mot(s, k) - 0.06;
  const out: Son[] = [];
  const h = (n: string, t0: number, v: number, d = 3) => out.push(hit(S(n), t0, v, d));
  const L = (n: string, t0: number, t1: number, v: number, f = 1.2) => {
    if (t1 - t0 > 0.4) out.push(boucle(S(n), t0, t1, v, f));
  };

  // fenêtres de la partie du récit portée par ce lieu (secondes globales)
  const R3: Fenetre = [E.a3_debut, E.a3_fin];
  const R4a: Fenetre = [E.a4_0, t(4, 77)];
  const R4b: Fenetre = [t(4, 162), E.a4_fin2];
  const R5: Fenetre = [E.a5_0, t(5, 122)];
  const R6: Fenetre = [E.a6_0, t(6, 18)];
  const dans = (x: number, f: Fenetre) => x >= f[0] && x < f[1];

  // ====================================================================== SCÈNE 3 : de la première saison au sommet
  // salle pleine puis blessure
  L("murmure", R3[0] - 0.4, E.a3_fracture + 0.1, 0.1, 1.0);
  L("foule-pleine", E.a3_28 + 0.6, E.a3_28 + 4.0, 0.06, 0.8);
  h("panneau-allume", E.a3_28 - 0.02, 0.18, 1.3);
  h("flashs", E.a3_28 + 0.9, 0.12, 2.4);
  h("clameur-courte", E.a3_28 + 1.1, 0.2, 2.8);
  // recrue de l'année
  h("carillon-0", E.a3_rookie, 0.3, 3.4);
  h("scintille", E.a3_rookie + 0.1, 0.22, 1.8);
  L("applaudissements-doux", E.a3_rookie + 0.5, E.a3_rookie + 4.2, 0.14, 0.8);
  h("clameur", E.a3_rookie + 5.7, 0.15, 4.6);
  // la chute : craquement, salle qui se glace
  h("os", E.a3_fracture - 0.02, 0.4, 1.4);
  h("foule-plonge", E.a3_fracture + 0.1, 0.26, 2.8);
  h("choc-tunnel", E.a3_fracture + 0.35, 0.18, 1.2);
  L("salle-vide", E.a3_fracture + 0.2, E.a3_vide + 1.2, 0.2, 1.0);
  L("grave-sombre", E.a3_fracture + 0.4, E.a3_retour + 1.0, 0.16, 1.0);
  L("murmure", E.a3_fracture + 2.0, E.a3_63 - 2.4, 0.05, 1.5);
  // béquilles et plaque « 64 »
  const bq = sc.actions["arene.mj"]?.find((a) => a.n === "bequilles");
  if (bq) repete(S("bequille-a"), bq.t0 + 0.3, bq.t1 - 0.2, 0.58, 0.2, 0.6).forEach((s, i) => out.push({ ...s, src: S(i % 2 ? "bequille-b" : "bequille-a") }));
  h("panneau-allume", E.a3_64, 0.2, 1.3);
  // retour : tunnel, course, lumière qui remonte
  h("course-a", E.a3_retour + 0.05, 0.22, 1.4);
  h("lampe-on", E.a3_retour + 0.5, 0.2, 2.4);
  L("foule-pleine", E.a3_retour + 1.2, t(3, 88) + 1.6, 0.1, 1.2);
  h("clameur-courte", E.a3_retour + 1.5, 0.16, 2.8);
  // Boston : l'entre-deux, 63 points, deux prolongations
  h("sifflet", t(3, 88) + 0.95, 0.2, 0.6);
  h("crissement-1", t(3, 88) + 0.4, 0.07, 0.3);
  h("clameur-courte", t(3, 88) + 1.5, 0.2, 2.8);
  h("flashs", E.a3_63 - 0.3, 0.14, 2.4);
  h("panneau-allume", E.a3_63 + 0.7, 0.2, 1.3);
  h("clameur", E.a3_63 + 2.2, 0.22, 4.6);
  h("bip-horloge", E.a3_ot + 0.02, 0.14, 0.4);
  h("buzzer", E.a3_ot - 0.05, 0.2, 1.3);
  h("foule-plonge", E.a3_ot + 0.15, 0.22, 2.8);
  h("bip-horloge", E.a3_ot + 1.0, 0.14, 0.4);
  h("panneau-allume", E.a3_ot + 1.05, 0.2, 1.3);
  h("pastille-4", E.a3_ot + 3.0, 0.16, 0.5);
  // 37,1 et dunk
  h("panneau-allume", E.a3_371 - 0.02, 0.2, 1.3);
  L("foule-pleine", E.a3_371 + 0.6, E.a3_371 + 8.0, 0.1, 1.0);
  h("clameur-courte", E.a3_371 + 1.3, 0.2, 2.8);
  h("clameur", E.a3_371 + 5.1, 0.2, 4.6);
  // 1988 : deux trophées sous des projecteurs resserrés
  h("lampe-off", E.a3_tr1 - 1.8, 0.14, 2.2);
  h("lampe-off", E.a3_tr1 - 1.55, 0.12, 2.2);
  h("lampe-off", E.a3_tr1 - 1.3, 0.1, 2.2);
  L("applaudissements", E.a3_tr1 - 1.0, E.a3_tr2 + 3.8, 0.18, 1.0);
  h("carillon-0", E.a3_tr1, 0.3, 3.4);
  h("scintille", E.a3_tr1 + 0.1, 0.2, 1.8);
  h("carillon-1", E.a3_tr2, 0.3, 3.4);
  h("scintille", E.a3_tr2 + 0.1, 0.2, 1.8);
  // les Pistons : obstacle, panneaux d'année qui s'éteignent
  L("grave-sombre", E.a3_tr2 + 3.2, E.a3_vide + 1.6, 0.2, 1.4);
  h("panneau-eteint", E.a3_p88, 0.26, 1.3);
  h("panneau-eteint", E.a3_p89, 0.26, 1.3);
  h("panneau-eteint", E.a3_p90, 0.28, 1.3);
  h("foule-plonge", E.a3_p88 + 0.6, 0.12, 2.8);
  // la salle vide se rallume, projecteur après projecteur
  ORDRE_LAMPES.forEach((_j, i) => h("lampe-on", E.a3_vide + 0.5 + i * 0.78, 0.13 + 0.01 * i, 2.4));
  out.push(boucle(S("espoir"), E.a3_vide + 0.3, E.a3_fin + 1.0, 0.2, 2.2));
  h("tonnerre-lampes", E.a3_fin - 0.1, 0.22, 3.4);
  L("projecteurs", E.a3_fin - 0.2, R4a[1], 0.05, 1.2);

  // ====================================================================== SCÈNE 4 (début) : 1991, trois titres, trois MVP, la montée
  L("foule-pleine", E.a4_0, E.a4_pa1 + 0.6, 0.14, 0.6);
  h("clameur", E.a4_0 + 0.1, 0.2, 4.6);
  h("flashs", E.a4_0 + 0.3, 0.12, 2.4);
  h("panneau-allume", E.a4_0 + 0.02, 0.2, 1.3);
  h("sifflet", E.a4_0 + 3.4, 0.14, 0.6);
  // finale : défaite d'abord, puis quatre victoires d'affilée
  h("foule-plonge", E.a4_pa0 + 0.2, 0.16, 2.8);
  [E.a4_pa0, E.a4_pa1, E.a4_pa2, E.a4_pa3, E.a4_pa4].forEach((x, i) => {
    h(`pastille-${i}`, x, 0.2, 0.5);
    if (i > 0) {
      h("buzzer", x - 0.05, 0.1, 1.3);
      h("clameur-courte", x + 0.1, 0.12 + 0.03 * i, 2.8);
    }
  });
  // fête : confettis, flashs, applaudissements
  h("confettis", E.a4_fete, 0.26, 3.2);
  h("flashs", E.a4_fete + 0.1, 0.16, 2.4);
  h("clameur", E.a4_fete, 0.26, 4.6);
  h("claque", E.a4_fete + 0.4, 0.14, 0.3);
  h("claque", E.a4_fete + 0.9, 0.12, 0.3);
  L("applaudissements", E.a4_fete + 0.4, E.a4_monte + 2.2, 0.2, 1.0);
  [E.a4_c1, E.a4_c2, E.a4_c3].forEach((x, i) => {
    h(`carillon-${i}`, x, 0.28, 3.4);
    h("scintille", x + 0.05, 0.18, 1.8);
  });
  [E.a4_m1, E.a4_m2, E.a4_m3].forEach((x, i) => {
    h(`carillon-${2 - i}`, x, 0.24, 3.4);
    h("scintille", x + 0.05, 0.16, 1.8);
  });
  [E.a4_b1, E.a4_b2, E.a4_b3].forEach((x) => h("scintille", x, 0.14, 1.8));
  // le toit coulisse, la caméra s'envole
  out.push(boucle(S("vent-monte"), E.a4_monte - 0.2, E.a4_monte + 6.2, 0.22, 1.4));
  h("whoosh", E.a4_monte, 0.12, 0.9);

  // ====================================================================== SCÈNE 4 (fin) : 1993, l'arène presque vide, l'ombre, la retraite
  L("salle-vide", R4b[0] - 0.6, R4b[1] + 0.3, 0.2, 1.2);
  L("murmure", E.a4_93 - 0.9, E.a4_pere + 1.0, 0.04, 1.2);
  L("souffle-aube", E.a4_93, R4b[1] + 0.2, 0.06, 1.5);
  L("grave-sombre", E.a4_pere - 0.4, R4b[1] + 0.3, 0.18, 1.6);
  h("choc-tunnel", E.a4_pere + 0.3, 0.14, 1.2);
  h("panneau-allume", E.a4_plaque, 0.2, 1.3);

  // ====================================================================== SCÈNE 5 : mars 1995, « I'M BACK », 1996-1998
  L("salle-vide", E.a5_0 - 0.5, E.a5_vest + 0.3, 0.2, 1.0);
  L("souffle-aube", E.a5_0 - 0.4, E.a5_vest + 0.4, 0.1, 1.2);
  h("etincelle", t(5, 48), 0.12, 1.0);
  // vestiaire
  L("neon", E.a5_vest - 0.1, E.a5_sortie + 0.3, 0.12, 0.4);
  h("casier", E.a5_vest + 1.3, 0.1, 1.4);
  h("notification", E.a5_tel, 0.28, 1.2);
  h("battement", E.a5_tel + 0.7, 0.22, 1.0);
  h("battement", E.a5_tel + 2.0, 0.22, 1.0);
  h("pastille-2", E.a5_texte, 0.1, 0.5);
  h("porte", t(5, 74) - 0.15, 0.22, 1.2);
  h("claque", t(5, 74) + 0.8, 0.14, 0.3);
  h("claque", t(5, 74) + 1.3, 0.12, 0.3);
  // sortie du tunnel : la salle s'illumine, la foule se lève
  h("course-a", E.a5_sortie + 0.05, 0.22, 1.4);
  h("tonnerre-lampes", E.a5_sortie + 1.0, 0.3, 3.4);
  h("clameur", E.a5_sortie + 1.3, 0.28, 4.6);
  L("foule-pleine", E.a5_sortie + 1.6, E.a5_fin + 0.4, 0.16, 1.0);
  h("flashs", E.a5_sortie + 2.0, 0.14, 2.4);
  // 1996 : dunk (par le ballon), 72 victoires, trois panneaux d'année, trois MVP
  h("clameur-courte", E.a5_96 + 3.0, 0.2, 2.8);
  h("panneau-allume", E.a5_72 - 0.02, 0.2, 1.3);
  h("confettis", E.a5_72, 0.26, 3.2);
  h("flashs", E.a5_72 + 0.1, 0.16, 2.4);
  h("clameur", E.a5_72, 0.24, 4.6);
  L("applaudissements", E.a5_72 + 0.3, E.a5_fin + 0.4, 0.18, 1.0);
  [E.a5_p96, E.a5_p97, E.a5_p98].forEach((x) => {
    h("panneau-allume", x, 0.24, 1.3);
    h("flashs", x + 0.1, 0.1, 2.4);
  });
  [E.a5_v1, E.a5_v2, E.a5_v3].forEach((x, i) => {
    h(`carillon-${i}`, x, 0.28, 3.4);
    h("scintille", x + 0.05, 0.18, 1.8);
  });

  // ====================================================================== SCÈNE 6 : janvier 1999, la balle au centre, lumières qui s'éteignent
  L("salle-vide", E.a6_0 - 0.4, R6[1] + 0.2, 0.22, 0.6);
  L("projecteurs", E.a6_0 - 0.4, E.a6_off + 2.6, 0.1, 0.6);
  L("souffle-aube", E.a6_0, R6[1], 0.05, 1.0);
  h("balle-pose", E.a6_off - 0.45, 0.2, 1.6);
  ORDRE_LAMPES.forEach((_j, i) => h("lampe-off", E.a6_off + i * 0.36, 0.2, 2.2));
  L("grave-sombre", E.a6_off + 0.2, R6[1] + 0.2, 0.14, 1.6);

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
    // tirs : vol qui se termine dans le panier → filet (la suite est une chute) ou cercle (raté) ; chute qui démarre en haut → dunk ou filet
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

  // ====================================================================== pas du héros (déduits de sa route), crissements aux tirs
  const mj = sc.habitants.find((x) => x.id === "arene.mj");
  if (mj) {
    let k = 0;
    for (let i = 1; i < mj.etapes.length; i++) {
      const a = mj.etapes[i - 1];
      const b = mj.etapes[i];
      const dist = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
      const dt = b.t - a.t;
      if (dist < 0.4 || dt <= 0.05 || dt > 60) continue;
      const course = dist / dt > 4.6;
      const foulee = course ? 2.1 : 1.1;
      const n = Math.max(1, Math.round(dist / foulee));
      for (let q = 0; q < n; q++) {
        const tt = a.t + ((q + 0.5) * dt) / n;
        if (sc.actions["arene.mj"]?.some((x) => x.n === "bequilles" && tt >= x.t0 && tt < x.t1)) continue;
        if (![R3, R4a, R4b, R5, R6].some((f) => dans(tt, f))) continue;
        const lourd = dans(tt, R4b) || dans(tt, R6) || (tt > E.a3_p88 - 6 && tt < E.a3_fin);
        h(lourd ? (k % 2 ? "pas-lourd-a" : "pas-lourd-b") : `pas-${k % 3}`, tt, course ? 0.11 : 0.09, 0.4);
        k++;
      }
    }
  }
  (sc.actions["arene.mj"] ?? []).filter((a) => a.n === "tir" || a.n === "defense").forEach((a, i) => h(`crissement-${i % 3}`, a.t0 + 0.05, 0.06, 0.3));
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
