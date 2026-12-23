/**
 * Bruitages du lieu « monde » : une ambiance par décor (fondus aux passages), chaque geste au contact exact (instants de `coupe.ts`, partagés avec le jeu).
 * Aucun mot, aucune musique (posée au mixage), aucun combat. Montée puis silence avant l'écran à rayons X. Rien ne déborde de plus de 0,25 s sur le chapitre 6.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { FIN, K, deb, type Seg } from "./coupe";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/curie-monde/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), A0 = a("ACA-01"), A1 = FIN(d);
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], A1 + 0.25 - t); if (dur < 0.06) return;
    c.hit(src(n), t, Math.min(vol, 0.68), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.3, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Ambiance d'un décor, de `u` à `v`, avec fondus courts. */
  const pose = (n: Nom, u: number, v: number, g: number, e = 0.22) => amb(n, [[u - 0.05, 0], [u + e, g], [v - 0.1, g], [v + 0.1, 0]]);

  pose("amb-academie", A0, a("SOL-01"), 0.55); pose("amb-solvay", a("SOL-01"), a("JOU-01"), 0.55); pose("amb-presse", a("JOU-01"), a("JOU-02"), 0.6, 0.1); pose("amb-bureau", a("JOU-02"), a("JOU-03"), 0.5); pose("amb-presse", a("JOU-03"), a("NOB-01"), 0.34); pose("amb-bureau", a("NOB-01"), a("NOB-02"), 0.45);
  pose("amb-theatre", a("NOB-02"), a("NOB-06"), 0.5); pose("amb-galerie", a("NOB-06"), a("GUE-01"), 0.55); pose("amb-labo", a("GUE-01"), a("BAN-01"), 0.5); pose("amb-train", a("BAN-01"), a("BAN-02"), 0.7, 0.08); pose("amb-coffre", a("BAN-02"), a("VOI-01"), 0.55); pose("amb-labo", a("VOI-01"), a("VOI-02"), 0.42); pose("amb-hopital", a("VOI-02"), a("VOI-03"), 0.5);
  // la pluie se tait juste avant l'éclair des rayons X, puis revient
  amb("amb-pluie", [[a("VOI-03") - 0.05, 0], [a("VOI-03") + 0.1, 0.62], [k.x - 0.32, 0.5], [k.x - 0.14, 0.02], [k.x + 0.25, 0.05], [k.x + 0.9, 0.5], [a("VOI-05"), 0.68], [a("VOL-01"), 0.6], [a("VOL-02") - 0.1, 0.5], [a("VOL-02") + 0.1, 0]]);
  pose("amb-route", a("VOL-02"), a("MIL-01"), 0.72, 0.1); pose("amb-nuit", a("MIL-01"), A1 + 0.1, 0.5);

  // ------------------------------------------------------------------ l'Académie
  S("porte", A0 + 0.1, 0.56, { duck: 0.25 }); [0.95, 1.5, 2.05].forEach((x, i) => S(i % 2 ? "talon-2" : "talon", A0 + x, 0.36));
  S("brouhaha", k.vrille - 0.6, 0.46, { duree: Math.max(1.4, a("ACA-04") - k.vrille + 0.4), fade: 0.6 }); S("papiers", k.vrille - 0.22, 0.5, { duck: 0.2 }); S("marteau", k.vrille + 0.08, 0.5, { duck: 0.2, duree: a("ACA-03") - k.vrille + 0.1 });
  S("poing", k.disent - 0.02, 0.5, { duck: 0.2 }); S("tissu", k.hommes - 0.2, 0.24);
  S("brouhaha", a("ACA-04") + 0.05, 0.24, { duree: 1.7, fade: 0.6 }); S("tissu", k.rentrer - 0.3, 0.44, { duck: 0.2 }); S("tissu", k.rentrer - 0.18, 0.34); S("porte", k.pologne - 0.15, 0.2, { duree: 0.7 });
  S("boule", k.vote + 0.1, 0.6, { duck: 0.12 }); S("boule-noire", k.perd, 0.68, { duck: 0.1, fade: 0.5 }); S("tissu", a("ACA-06") + 0.2, 0.2); S("page", k.chose - 0.1, 0.18);
  // ------------------------------------------------------------------ Solvay, Einstein
  S("lueur", a("SOL-01"), 0.16, { duree: 1.8, fade: 0.8 }); S("talon-2", a("SOL-01") + 0.4, 0.18); S("the", k.bruxelles - 0.1, 0.2);
  S("declic", k.piece - 0.14, 0.44, { duck: 0.15 }); S("magnesium", k.piece - 0.02, 0.66, { duck: 0.15 });
  S("glissade", k.vingt4 - 0.35, 0.44, { duree: Math.max(1.2, k.elle - k.vingt4 + 0.35), fade: 0.5 }); S("page", k.femme - 0.12, 0.28); S("lueur", k.elle - 0.2, 0.32, { duree: 1.2, fade: 0.6 });
  S("cheveux", k.albert - 0.3, 0.5, { duck: 0.2 }); S("tissu", k.albert - 0.15, 0.26); S("the", k.einstein + 0.1, 0.18, { duree: 0.4 });
  S("stupeur", k.scotche - 0.1, 0.42, { duck: 0.2 }); S("the", k.scotche + 0.45, 0.42, { duck: 0.2 });
  // ------------------------------------------------------------------ les journaux, la lettre
  S("journaux", a("JOU-01") - 0.05, 0.6, { duck: 0.25 }); [0.35, 0.72, 1.1, 1.46, 1.8].forEach((x, i) => S("journal", a("JOU-01") + x, 0.36 + 0.02 * i));
  S("plume", a("JOU-02") + 0.05, 0.5, { duck: 0.2 }); S("plume", k.lettre + 0.35, 0.3, { duree: 0.7 }); S("page", a("JOU-03") + 0.02, 0.4);
  S("eboule", k.betises - 0.02, 0.56, { duck: 0.2 }); S("lueur", k.lis - 0.1, 0.18, { duree: 0.9, fade: 0.4 });
  // ------------------------------------------------------------------ le télégramme, le deuxième Nobel
  S("plane", a("NOB-01") + 0.15, 0.44, { duree: Math.min(1.6, k.tombe - a("NOB-01") - 0.05) }); S("pose", k.tombe + 0.13, 0.64, { duck: 0.12 });
  S("medaille", k.deuxieme - 0.03, 0.46, { duck: 0.25 }); S("lueur", k.nobel - 0.1, 0.24, { duree: 1.6, fade: 0.6 }); S("bravos", k.chimie - 0.1, 0.36, { duree: Math.max(1.6, a("NOB-04") - k.chimie + 0.4), fade: 0.9 });
  S("talon", k.partage - 0.05, 0.28); S("tissu", k.partage, 0.24); S("lueur", k.pierre - 0.15, 0.2, { duree: 1.2, fade: 0.6 });
  S("medaille", k.deux + 0.36, 0.52, { duck: 0.2, duree: 1.6 }); S("medaille-2", k.nobel2 + 0.44, 0.54, { duck: 0.2, duree: 2 }); S("tube", a("NOB-05") + 0.05, 0.3); S("tube", k.differentes - 0.1, 0.26);
  S("glissade", a("NOB-06") + 0.2, 0.36, { fade: 0.6 }); S("medaille", k.fait - 0.02, 0.3, { duree: 1, fade: 0.5 });
  // ------------------------------------------------------------------ 1914
  [0.1, 0.48, 0.88, 1.3, 1.75, 2.15].forEach((x, i) => S(i % 2 ? "talon-2" : "talon", a("GUE-01") + x, 0.34)); S("valise", a("GUE-01") + 0.5, 0.34); S("valise", k.guerre - 0.6, 0.3); S("baisse", k.guerre - 0.35, 0.5, { duck: 0.25, duree: a("GUE-02") - k.guerre + 1.2, fade: 0.6 });
  S("page", k.met - 0.05, 0.28); S("cahier", k.pause + 0.06, 0.64, { duck: 0.12 });
  S("sifflet", a("BAN-01") + 0.02, 0.3, { duree: 1.3, fade: 0.5 }); S("plomb", k.radium - 0.05, 0.36, { duree: 0.7 });
  S("plomb", a("BAN-02") + 0.12, 0.56, { duck: 0.2, duree: 1 }); S("tube", k.coffre - 0.1, 0.3, { duree: 1.2 }); S("coffre", a("VOI-01") - 1.2, 0.68, { duck: 0.15, duree: 2.0, fade: 0.6 }); S("verrou", a("VOI-01") - 0.62, 0.34, { duree: 0.6 });
  // ------------------------------------------------------------------ l'idée, le chirurgien
  S("crayon", a("VOI-01") + 0.02, 0.44, { duree: Math.max(0.3, k.idee - a("VOI-01") - 0.05), duck: 0.2 }); S("idee", k.idee - 0.05, 0.5, { duck: 0.2 });
  S("bourdon", a("VOI-02") + 0.04, 0.46); S("tissu", k.voie - 0.35, 0.24); S("tache", k.voie, 0.46, { duck: 0.2 }); S("tache", k.est + 0.05, 0.3, { duree: 0.5 });
  // ------------------------------------------------------------------ SPECTACULAIRE : tout se déplie, un silence, l'écran s'allume
  S("deplie", a("VOI-03"), 0.62, { duck: 0.15, duree: Math.max(0.8, k.x - a("VOI-03") - 0.13), fade: 0.06 }); S("cables", a("VOI-03") + 0.3, 0.4, { duck: 0.2 });
  S("eclair", k.x - 0.02, 0.68, { duck: 0.12, duree: Math.max(1.4, a("VOI-05") - k.x + 0.3), fade: 0.6 }); S("manivelle", k.voitures - 0.25, 0.26);
  [0, 1, 2, 3, 4, 5].forEach((i) => S("phare", k.plus + (i < 5 ? 0.11 * i : 0.62), 0.5 - 0.03 * i, { duck: 0.15 })); S("manivelle", k.vingt + 0.05, 0.42);
  S("vingt", k.vingt + 0.25, 0.68, { duck: 0.2, duree: Math.max(2, a("VOL-01") - k.vingt + 0.5), fade: 0.9 });
  // ------------------------------------------------------------------ les conductrices, la route
  S("tube", a("VOL-01") + 0.2, 0.2); S("manivelle", k.forme, 0.3); S("tissu", k.femmes, 0.22);
  [0.15, 0.95, 1.7, 2.5, 3.3, 4.2].forEach((x, i) => S(i % 2 ? "cahot" : "flaque", a("VOL-02") + x, 0.44 - 0.02 * i, { duck: 0.25 })); S("carte", k.irene - 0.1, 0.46, { duck: 0.2 });
  // ------------------------------------------------------------------ une fenêtre, puis un million
  S("allumette", k.estime - 0.34, 0.46, { duck: 0.2 }); S("chaleur", k.estime - 0.05, 0.34, { duree: 2.4, fade: 0.9 }); S("tissu", k.estime + 0.2, 0.2);
  S("chaleur", k.sauve + 0.1, 0.42, { duree: Math.max(1.6, k.un - k.sauve + 0.4), fade: 0.8 });
  [0, 0.16, 0.3, 0.42, 0.52, 0.61].forEach((x, i) => S((["tic", "tic-2", "tic-3"] as const)[i % 3], k.un - 0.5 + x, 0.42 - 0.02 * i, { duck: 0.2 })); S("million", k.un - 0.25, 0.66, { duck: 0.25, fade: 0.8 });
  return valides(c.sons).filter((x) => x.t >= A0 - 0.6 && x.t <= A1 + 0.1);
}
