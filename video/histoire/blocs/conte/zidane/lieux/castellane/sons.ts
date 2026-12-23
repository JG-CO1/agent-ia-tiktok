/**
 * Bruitages du lieu « castellane » : une ambiance par décor (fondus aux passages), chaque geste au contact exact (table `K` partagée avec le jeu).
 * Aucun mot, aucune musique (posée au mixage). Rien ne déborde de plus de 0,25 s sur le chapitre 2.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { K, PRISES, deb, fin, type Seg } from "./coupe";
import DUREES from "./durees.json";
import { coupsBB, six } from "./jeu";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/zidane-castellane/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), A0 = a("OUV-01"), A1 = fin(d, "SAC-02");
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], A1 + 0.25 - t); if (dur < 0.06) return;
    c.hit(src(n), t, Math.min(vol, 0.68), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.3, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Ambiance d'un décor, de `u` à `v`, avec fondus courts. */
  const pose = (n: Nom, u: number, v: number, g: number, e = 0.2) => amb(n, [[u, 0], [u + e, g], [v - 0.12, g], [v + 0.1, 0]]);
  /** Pas d'une marche : `n` pas de `t`, tous les `p`. */
  const marche = (s: [Nom, Nom], t: number, n: number, p: number, vol: number) => { for (let i = 0; i < n; i++) S(s[i % 2], t + i * p, vol * (0.88 + 0.12 * ((i * 7) % 3))); };

  pose("amb-nuit", A0, a("BEB-01"), 0.6, 0.1); pose("amb-cite", a("BEB-01") - 0.05, a("BEB-02"), 0.62); pose("amb-chambre", a("BEB-02") - 0.05, a("RUE-01"), 0.5); pose("amb-cite", a("RUE-01") - 0.05, a("RUE-02"), 0.6); pose("amb-hall", a("RUE-02") - 0.05, a("RUE-03"), 0.52);
  pose("amb-cite", a("RUE-03") - 0.05, a("GES-08"), 0.5); pose("amb-cite", a("GES-08") - 0.05, a("COU-01"), 0.3); pose("amb-cite", a("COU-01") - 0.05, a("STA-01"), 0.52); pose("amb-stage", a("STA-01") - 0.05, a("SAC-01"), 0.6); pose("amb-chambre", a("SAC-01") - 0.05, a("SAC-02"), 0.45); pose("amb-gare", a("SAC-02") - 0.05, A1, 0.6);

  // ------------------------------------------------------------------ l'ouverture
  S("siffle", k.chute - 1.62, 0.5, { duck: 0.2, duree: 1.6 }); S("linge", A0 + 0.7, 0.2); S("volet", A0 + 0.35, 0.16); S("chat", a("OUV-02") + 0.75, 0.16);
  S("rebond-fort", k.chute, 0.68, { duck: 0.1 }); S("rebond", k.chute + 0.945, 0.58, { duck: 0.15 }); marche(["pas", "pas-2"], a("OUV-02") + 0.12, 5, 0.26, 0.42); S("semelle", k.semelle - 0.02, 0.64, { duck: 0.12 }); S("caresse", k.semelle + 0.3, 0.26);
  S("lampadaire", a("OUV-02") + 1.9, 0.2); S("souffle", k.leve - 0.12, 0.34); S("promesse", k.leve - 0.05, 0.42, { fade: 0.8 }); S("linge", k.leve + 0.35, 0.16);
  // ------------------------------------------------------------------ Marseille, le bébé
  S("linge-claque", a("BEB-01") + 0.05, 0.42); S("linge", a("BEB-01") + 0.3, 0.42); S("linge-claque", a("BEB-01") + 1.15, 0.26); S("goeland", a("BEB-01") + 0.55, 0.3); S("goeland-2", a("BEB-01") + 2.1, 0.22, { duree: 1.3 }); S("mer", a("BEB-01") + 1.3, 0.46, { duree: 2.1, fade: 0.4 }); S("velo", a("BEB-01") + 1.75, 0.2); [0.2, 1.35, 2.5].forEach((x, i) => S(i % 2 ? "rebond-3" : "rebond-2", a("BEB-01") + x, 0.24));
  coupsBB(d).forEach((t, i) => { const fort = t < a("BEB-03") || t > a("BEB-04"); if (t < a("BEB-04")) S("pelote", t - 0.01, fort ? 0.56 : 0.28, { duck: 0.18 }); else S("tissu", t - 0.05, 0.26, { duree: 0.3 }); S("grelot", t + 0.02, fort ? 0.3 : 0.16, { duree: 0.5 }); if (i % 3 === 1) S("gazouille", t + 0.16, 0.24); });
  S("tissu", a("BEB-02") + 0.08, 0.26); S("berceau", a("BEB-02") + 1.3, 0.2); S("memoire", a("BEB-03") + 0.02, 0.32, { fade: 0.9 }); S("bois", a("BEB-03") + 0.7, 0.24); S("tissu", k.parents + 1.15, 0.24); S("berceau", a("BEB-03") + 1.2, 0.22);
  [0, 1, 2, 3].forEach((i) => { S(i % 2 ? "hop-2" : "hop", k.cinq - 0.18 + i * 0.24, 0.5, { duck: 0.18 }); S(i % 2 ? "bois" : "bois-2", k.cinq - 0.08 + i * 0.24, 0.26); }); S("gazouille", k.dernier + 0.3, 0.26);
  // ------------------------------------------------------------------ la rue
  marche(["pas", "pas-2"], a("RUE-01") + 0.06, 6, 0.29, 0.44); S("goeland", a("RUE-01") + 0.3, 0.22, { duree: 1.2 }); S("linge", a("RUE-01") + 0.5, 0.2); S("rebond-2", a("RUE-01") + 0.62, 0.26); S("rebond-3", a("RUE-01") + 1.2, 0.2);
  S("ascenseur", a("RUE-02") + 0.02, 0.5, { duck: 0.2, duree: 1.2 }); S("papier-sac", k.panne + 0.34, 0.5, { duck: 0.2 }); S("effort", k.panne + 0.42, 0.26); S("pas-hall", k.panne + 0.75, 0.34); S("tissu", k.panne + 0.6, 0.2); S("papier-sac", k.panne + 1.25, 0.24);
  // le ballon touche le sol aux zéros de sin(2,42 π q), q = part de sa course qui reste (voir jeu.ts, RUE-03)
  [2 / 2.42, 1 / 2.42].forEach((q, i) => S(i ? "rebond-2" : "rebond", k.arrete - 1.3 * q, i ? 0.44 : 0.56, { duck: 0.18 })); S("roule", k.arrete - 0.5, 0.36, { duree: 0.48 }); S("semelle", k.arrete - 0.01, 0.64, { duck: 0.12 }); S("malice", k.sourit + 0.05, 0.3); S("pas", k.arrete + 0.2, 0.2);
  S("frappe", k.lance - 0.01, 0.52, { duck: 0.18 }); S("envol", k.lance + 0.05, 0.36); S("souffle", (k.lance + k.retombe) / 2 - 0.25, 0.4); S("joie", k.lance + 0.35, 0.34, { duree: 1.1 }); S("rebond-fort", k.retombe, 0.62, { duck: 0.12, duree: 0.9 }); for (let i = 0; i < 8; i++) S(i % 2 ? "pas" : "pas-2", k.retombe + 0.04 + i * 0.062, 0.34);
  // ------------------------------------------------------------------ le geste
  marche(["pas", "pas-2"], a("GES-01") + 0.05, 6, 0.2, 0.42); [0.1, 0.55].forEach((x, i) => S(i ? "touche-2" : "touche", a("GES-01") + x, 0.42)); S("semelle", k.ligne, 0.62, { duck: 0.12 }); S("tourne", k.demiTour + 0.04, 0.42); S("pas", k.demiTour + 0.42, 0.34); S("joie", a("GES-01") + 0.1, 0.18, { duree: 1.2 });
  for (let i = 0, t = a("GES-02") + 0.05; t < k.geste - 0.1; i++, t += 0.476) S(i % 2 ? "caresse-2" : "caresse", t, 0.46, { duck: 0.22 }); S("tourne", k.geste, 0.56, { duck: 0.18 }); S("pas-2", k.geste + 0.24, 0.42); S("souffle", k.geste + 0.02, 0.26); S("touche-2", k.geste + 0.12, 0.4);
  S("craie", k.craie + 0.02, 0.58, { duck: 0.2 }); S("craie-point", k.craie + 1.34, 0.42); S("tissu", k.craie + 0.1, 0.2); S("pas", k.craie + 0.55, 0.2); S("malice", k.craie + 1.05, 0.18);
  const g0 = a("GES-04"), pas4 = (fin(d, "GES-04") - g0) / PRISES.length;
  PRISES.forEach((n, i) => { const t = g0 + i * pas4; S("flash", t - 0.02, 0.4); S((["touche", "touche-2", "touche-3"] as const)[i % 3], t + 0.05, 0.46, { duck: 0.2 }); S(n === "pluie" ? "flaque" : i % 2 ? "chute-2" : "chute", t + 0.15, 0.52, { duck: 0.18 }); });
  amb("amb-pluie", [[g0 + 2 * pas4 - 0.02, 0], [g0 + 2 * pas4 + 0.03, 0.9], [g0 + 3 * pas4 - 0.03, 0.9], [g0 + 3 * pas4 + 0.05, 0]]);
  S("touche", a("GES-05") + 0.04, 0.4); S("caresse-2", k.roulette, 0.46); S("tourne", k.roulette + 0.08, 0.56, { duck: 0.18 }); S("pas", k.roulette + 0.3, 0.36); S("touche-3", k.pose - 1.02, 0.5, { duck: 0.2 }); S("envol", k.pose - 0.98, 0.42); marche(["pas", "pas-2"], k.pose - 0.85, 4, 0.18, 0.34); S("semelle", k.pose, 0.66, { duck: 0.12 });
  S("tic", a("GES-06") + 0.1, 0.24); S("tic", a("GES-06") + 0.34, 0.24); S("malice", k.clin, 0.44, { duck: 0.2 }); S("linge", a("GES-06") + 0.1, 0.16, { duree: 0.7 });
  S("joie", k.folie + 0.02, 0.56, { duck: 0.25 }); S("bravos", k.folie + 0.2, 0.42, { duree: Math.max(0.8, k.ombre - k.folie - 0.1), fade: 0.35 }); [0.3, 0.72, 1.12, 1.45].forEach((x, i) => S("saute", k.folie + x, 0.44 - 0.04 * i));
  S("ombre", k.ombre - 0.08, 0.5, { duck: 0.3 }); for (let i = 0, t = Math.ceil((k.ombre + 0.1) / 0.66) * 0.66; t < fin(d, "GES-08") - 0.1; i++, t += 0.66) S(i % 2 ? "touche-2" : "touche", t, 0.4, { duck: 0.22 }); S("velo", k.ombre + 0.75, 0.16);
  // ------------------------------------------------------------------ la coupe des copains
  S("boite", k.alu + 0.06, 0.5, { duck: 0.2 }); S("alu", k.alu + 0.42, 0.52, { duck: 0.22 }); S("alu-2", k.alu + 1.15, 0.5, { duck: 0.22 }); S("alu", k.alu + 1.55, 0.36); S("anse", k.anse - 0.05, 0.5, { duck: 0.2 }); S("anse", k.anse + 0.16, 0.42); S("brille", k.brille - 0.05, 0.42);
  for (let i = 0; i < 6; i++) S("craie-point", k.tableau + 0.05 + i * 0.19 + (i % 2) * 0.03, 0.46, { duck: 0.22 }); S("pas", k.tableau + 0.25, 0.22); S("tissu", k.tableau + 0.6, 0.2); S("malice", k.tableau + 1.18, 0.22);
  S("cagette", a("COU-03") + 0.04, 0.44); S("serre", k.leveC - 0.24, 0.36); S("joie", k.leveC - 0.04, 0.6, { duck: 0.22 }); S("papiers", k.leveC, 0.46, { fade: 0.6 }); S("souffle", k.leveC - 0.1, 0.4); S("bravos", k.leveC + 0.15, 0.36, { fade: 0.5 }); S("saute", k.leveC + 0.3, 0.38); S("saute", k.leveC + 0.75, 0.32); S("goeland-2", k.leveC + 0.5, 0.16);
  S("serre", k.retiens + 0.1, 0.44, { duck: 0.22 }); S("promesse", k.retiens - 0.1, 0.42, { fade: 0.7 }); S("brille", k.compter - 0.05, 0.4); S("papiers", a("COU-04") + 0.2, 0.26, { duree: 1.5, fade: 0.5 }); S("coeur", k.compter + 0.05, 0.3);
  // ------------------------------------------------------------------ le stage
  S("herbe", a("STA-01") + 0.02, 0.34); S("touche", a("STA-01") + 0.16, 0.3); S("semelle", a("STA-01") + 0.41, 0.62, { duck: 0.12 }); S("souffle", k.quatorze - 0.5, 0.36); S("sifflet", a("STA-01") + 0.72, 0.26); S("pas-herbe", k.quatorze + 0.3, 0.26);
  S("souffle", a("STA-02") + 0.02, 0.3); [0.1, 0.5, 0.95].forEach((x, i) => S(i % 2 ? "pas-herbe" : "pas-herbe-2", a("STA-02") + x, 0.38)); S("tissu", a("STA-02") + 0.66, 0.24); S("tic", a("STA-02") + 0.8, 0.2);
  S("course", a("STA-03"), 0.5, { duree: 1.0, fade: 0.4 }); S("souffle", a("STA-03") + 0.1, 0.44); S("mine", a("STA-03") + 1.15, 0.4, { duree: 0.7 }); S("carnet", k.regarde - 0.05, 0.3); S("sifflet", a("STA-03") + 0.65, 0.14);
  S("mine", a("STA-04") + 0.02, 0.5, { duree: 0.45 }); S("tissu", k.sappelle, 0.26); S("malice", k.jean, 0.2); S("carnet", k.jean + 0.4, 0.3);
  S("course", a("STA-05") + 0.02, 0.52, { duree: 1.2 }); S("touche-2", a("STA-05") + 0.3, 0.4); S("touche-3", a("STA-05") + 0.85, 0.36); S("epaule", k.costaud - 0.02, 0.68, { duck: 0.1 }); S("herbe", k.costaud + 0.12, 0.46); S("tombe", k.costaud + 0.4, 0.42);
  S("course", a("DRI-01"), 0.66, { duck: 0.22 }); S("souffle", a("DRI-01") + 0.3, 0.5); S("souffle", a("DRI-01") + 0.46, 0.4); marche(["pas-herbe", "pas-herbe-2"], a("DRI-01") + 0.62, 3, 0.2, 0.46); S("effort", k.rapide + 0.25, 0.24);
  S("semelle", a("DRI-02") + 0.02, 0.5, { duck: 0.2 }); S("caresse", a("DRI-02") + 0.28, 0.44); S("caresse-2", a("DRI-02") + 0.72, 0.4); S("coeur", a("DRI-02") + 0.35, 0.4); S("coeur", a("DRI-02") + 0.95, 0.46); S("souffle", k.dribbler + 0.1, 0.24);
  // ------------------------------------------------------------------ les six dribbles
  const x6 = six(d).t;
  x6.forEach((t, i) => { S(`dribble-${i + 1}` as Nom, t - 0.02, 0.56, { duck: 0.14 }); S((["touche-3", "touche", "tourne", "touche-2", "touche", "touche-3"] as const)[i], t - 0.1, 0.52, { duck: 0.18 }); });
  S("tacle", x6[0] - 0.3, 0.6, { duck: 0.18 }); S("chute", x6[1] + 0.06, 0.42); S("souffle", x6[2] - 0.2, 0.46); S("motte", x6[2] + 0.5, 0.36); S("motte", x6[3] + 0.36, 0.44); S("tacle", x6[4] + 0.02, 0.54, { duck: 0.18 }); S("envol", x6[5] - 0.4, 0.46); S("tombe", x6[5] + 0.42, 0.4); S("touche-2", x6[5] + 0.56, 0.44);
  marche(["pas-herbe", "pas-herbe-2"], a("DRI-03") + 0.05, 15, 0.215, 0.36);
  S("crayon", k.crayon + 0.38, 0.6, { duck: 0.15 }); S("tissu", a("DRI-04") + 0.05, 0.24); S("coeur", a("DRI-04") + 0.1, 0.42); S("carnet", a("DRI-04") + 0.72, 0.26); S("herbe", a("DRI-04") + 0.02, 0.26);
  S("ligne", a("DRI-05") - 0.08, 0.6, { duck: 0.25 }); S("brille", k.ballon - 0.1, 0.42); x6.forEach((_, i) => S(`dribble-${i + 1}` as Nom, a("DRI-05") + 0.12 + i * 0.2, 0.2, { duree: 0.4 })); S("souffle", a("DRI-05") + 0.05, 0.3);
  // ------------------------------------------------------------------ le départ
  S("tissu", a("SAC-01") + 0.06, 0.28); S("serre", a("SAC-01") + 0.35, 0.32); S("memoire", a("SAC-01") + 0.05, 0.3, { duree: 2, fade: 0.8 }); S("brille", k.coupeSac - 0.4, 0.3); S("range", k.coupeSac + 0.02, 0.52, { duck: 0.2 }); S("zip", k.zip - 0.02, 0.6, { duck: 0.15 }); S("bois", k.zip + 0.35, 0.24);
  S("chef", a("SAC-02") + 0.02, 0.34); S("vitre", a("SAC-02") + 0.12, 0.36); S("attelage", k.train - 0.1, 0.52, { duck: 0.2 }); S("vapeur", k.train - 0.05, 0.36); S("train", k.train, 0.6, { fade: 0.4 }); S("coeur", k.cannes + 0.3, 0.26); S("pas-2", k.train + 0.3, 0.22);
  return valides(c.sons).filter((x) => x.t >= A0 - 0.3 && x.t <= A1 + 0.1);
}
