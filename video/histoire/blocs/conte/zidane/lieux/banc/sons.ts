/**
 * Bruitages du lieu « banc » (dernier chapitre) : ambiances par décor, bornées à leurs plans avec de courts fondus, puis chaque geste, calé sur les
 * mêmes instants que l'image (`K`, `coupe.ts`). Aucun mot. La musique de marque est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { K, deb, fin, type Seg } from "./coupe";
import { flashs } from "./jeu";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/zidane-banc/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), A0 = a("ADI-01"), Z = d.fin;
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const t0 = Math.max(A0, t), dur = Math.min(o.duree ?? DUREES[n], DUREES[n], Z - t0);
    if (dur < 0.08) return;
    c.hit(src(n), t0, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Ambiance d'un plan à l'autre : coupe nette mais sans claquement. */
  const plage = (n: Nom, x: Seg, y: Seg, v: number, w = v) => amb(n, [[a(x) - 0.04, 0], [a(x) + 0.12, v], [fin(d, y) - 0.1, w], [fin(d, y) + 0.04, 0]]);
  const suite = (n: Nom, n2: Nom, t: number, pas: number, nb: number, vol: number, duck = 0.35) => { for (let i = 0; i < nb; i++) S(i % 2 ? n2 : n, t + i * pas, vol * (i % 2 ? 0.88 : 1), { duck }); };

  // ------------------------------------------------------------------ Les adieux : quatre-vingt mille personnes
  plage("amb-adieu", "ADI-01", "ADI-07", 0.62, 0.66);
  S("clameur", a("ADI-01") - 0.02, 0.44, { duck: 0.3 }); S("applaudit", a("ADI-01") + 0.5, 0.34, { duck: 0.3 }); suite("course-2", "course", a("ADI-01") + 0.1, 1.28, 2, 0.14); S("tissu", a("ADI-01") + 0.72, 0.24); S("confettis", a("ADI-01") + 0.2, 0.22); S("vague", a("ADI-01") + 1.6, 0.3, { duck: 0.3 });
  S("tissu", a("ADI-02") + 0.12, 0.24); S("tape", a("ADI-02") + 0.72, 0.36); S("coeur", a("ADI-02") + 0.9, 0.42, { duck: 0.15 }); S("applaudit", a("ADI-02"), 0.3, { duck: 0.3 }); S("souffle", a("ADI-02") + 0.25, 0.2);
  S("vague", k.vague, 0.56, { duck: 0.3 }); S("clameur", k.vague + 0.35, 0.46, { duck: 0.3, duree: 2.0 }); S("maillot", k.vague + 0.05, 0.26); S("maillot", k.vague + 0.32, 0.2); S("applaudit", a("ADI-03") + 0.8, 0.3, { duck: 0.3, duree: 1.6 }); S("elan", a("ADI-03") + 0.8, 0.18);
  S("tifo", k.tifo + 0.02, 0.56, { duck: 0.3 }); S("tissu", k.tifo + 0.3, 0.18); S("clameur", k.tifo + 0.75, 0.36, { duck: 0.3, duree: 1.7 }); S("tape", k.tifo + 1.48, 0.3); S("coeur", k.tifo + 1.7, 0.32, { duck: 0.15 }); S("brille", k.tifo + 0.95, 0.22);
  const ta = a("ADI-05") + 0.16; S("frappe", ta, 0.32); S("elan", ta + 0.1, 0.2); S("course", a("ADI-05") + 0.04, 0.36); S("course-2", a("ADI-05") + 1.12, 0.34, { duree: 0.7 }); S("chute", k.tete - 0.86, 0.14, { duree: 0.8 }); S("elan", k.tete - 0.42, 0.28);
  S("tete", k.tete, 0.62, { duck: 0.12 }); S("brille", k.tete + 0.03, 0.26); S("elan", k.tete + 0.06, 0.24); S("filet", k.tete + 0.46, 0.56, { duck: 0.15 }); S("plonge", k.tete + 0.34, 0.26); S("course-2", k.tete + 0.32, 0.26, { duree: 0.4 });
  S("but", k.tete + 0.52, 0.56, { duck: 0.3, fade: 0.4, duree: 1.35 }); S("ballon-2", a("ADI-07") + 0.32, 0.26); S("tissu", a("ADI-07") + 0.1, 0.24); S("ballon", a("ADI-07") + 0.62, 0.16); S("tape", a("ADI-07") + 0.4, 0.14);
  // ------------------------------------------------------------------ La louche
  plage("amb-nuit", "PEN-01", "PEN-03", 0.6, 0.5);
  S("elan", a("PEN-01") + 0.04, 0.3); S("vent", a("PEN-01"), 0.26, { duree: 1.4 }); S("clameur", a("PEN-01") + 0.05, 0.28, { duck: 0.3 }); S("ballon-2", a("PEN-01") + 1.42, 0.34); S("herbe", a("PEN-01") + 1.5, 0.24); S("tissu", a("PEN-01") + 1.85, 0.2); S("coeur", a("PEN-01") + 2.2, 0.4, { duck: 0.15 });
  S("siffle", a("PEN-02") + 0.02, 0.3, { duck: 0.25 }); S("souffle", a("PEN-02") + 0.2, 0.22); S("course", a("PEN-02") + 0.32, 0.42, { duree: 1.1 }); S("coeur", a("PEN-02") + 0.7, 0.34, { duck: 0.15 }); S("tissu", k.louche - 0.3, 0.18);
  S("louche", k.louche, 0.6, { duck: 0.1 }); S("herbe", k.louche + 0.02, 0.24); S("plonge", k.louche + 0.08, 0.36); S("oh", k.louche + 0.3, 0.4, { duck: 0.25 }); S("vent", a("PEN-03") + 0.02, 0.3, { duree: 0.9 }); S("coeur", a("PEN-03") + 0.2, 0.36, { duck: 0.15 }); S("barre", k.barre, 0.62, { duck: 0.12 }); S("elan", k.barre + 0.05, 0.2); S("ballon", k.ligne, 0.46, { duck: 0.15 }); S("rosee", k.ligne + 0.06, 0.2); S("clameur", k.ligne + 0.08, 0.42, { duck: 0.3, duree: 1.1 });
  // ------------------------------------------------------------------ Le carton : tout se tait
  amb("amb-froid", [[a("ROU-01") - 0.06, 0], [a("ROU-01") + 0.2, 0.62], [a("ROU-03"), 0.6], [a("ROU-04") - 0.1, 0.5], [a("ROU-04"), 0]]);
  S("oh", a("ROU-01") - 0.02, 0.3, { duck: 0.25 }); S("papiers", a("ROU-01") + 0.1, 0.34); S("chaussette", a("ROU-01") + 0.14, 0.24); S("chaussette-2", a("ROU-01") + 0.6, 0.2); S("souffle-2", k.arret + 0.12, 0.34); S("coeur", k.arret + 0.35, 0.44, { duck: 0.15 });
  S("maillot", a("ROU-02") + 0.02, 0.24); S("carton", a("ROU-02") + 0.2, 0.6, { duck: 0.12 }); S("vent", a("ROU-02"), 0.3, { duree: 1.1 }); S("coeur", a("ROU-02") + 0.62, 0.42, { duck: 0.15 });
  S("oh", a("ROU-03") + 0.02, 0.36, { duck: 0.25 }); S("papiers", a("ROU-03"), 0.3, { duree: 1.7 }); S("tissu", k.baisse, 0.2); S("tissu", k.baisse + 0.24, 0.16); S("souffle-2", k.baisse + 0.1, 0.32); S("coeur", a("ROU-03") + 0.75, 0.3, { duck: 0.15 });
  plage("amb-couloir", "ROU-04", "ROU-05", 0.55); amb("amb-tunnel", [[a("ROU-04") - 0.04, 0], [a("ROU-04") + 0.1, 0.26], [a("ROU-05") + 0.5, 0.18], [a("ROU-05") + 0.74, 0.03], [a("COU-01"), 0]]);
  suite("chaussette", "chaussette-2", a("ROU-04") + 0.1, 0.36, 4, 0.42); S("lacets", a("ROU-04") + 0.2, 0.26); S("lacets", a("ROU-04") + 0.85, 0.22); S("souffle", a("ROU-04") + 0.5, 0.18);
  S("chaussures", a("ROU-05") + 0.02, 0.36); S("porte-ferme", a("ROU-05") + 0.14, 0.6, { duck: 0.2 }); S("lampe", a("ROU-05") + 0.68, 0.36); S("coeur", a("ROU-05") + 0.5, 0.26, { duck: 0.15 });
  // ------------------------------------------------------------------ La porte se rouvre, le salon, les cours
  plage("amb-couloir", "COU-01", "COU-01", 0.4);
  S("porte-ouvre", k.porte - 0.05, 0.58, { duck: 0.2 }); S("lumiere", k.porte + 0.02, 0.3, { duck: 0.25, duree: 1.7 }); suite("pas-bois", "pas-bois-2", a("COU-01") + 0.28, 0.27, 3, 0.4); S("tissu", a("COU-01") + 0.94, 0.26); S("lacets", k.chaussures - 0.05, 0.34); S("chaussures", k.chaussures + 0.05, 0.36); S("souffle", k.chaussures + 0.2, 0.2);
  plage("amb-salon", "COU-02", "COU-03", 0.62);
  for (let i = 0; i < 4; i++) S("zappe", a("COU-02") + 0.12 + i * 0.44, 0.3); S("semelle", a("COU-02") + 0.05, 0.16); S("herbe", a("COU-02") + 0.4, 0.14); S("herbe", a("COU-02") + 1.32, 0.14); S("souffle-2", a("COU-02") + 0.55, 0.36); S("grince", a("COU-02") + 1.2, 0.14);
  S("coussin", k.non, 0.52); S("claque", k.non + 0.02, 0.58, { duck: 0.2 }); S("elan", k.non - 0.05, 0.3); S("pantoufle", k.non + 0.24, 0.34); S("pantoufle", k.non + 0.36, 0.26); S("zappe", k.non + 0.42, 0.3); S("coussin", k.non + 0.46, 0.26);
  plage("amb-classe", "COU-04", "LAC-04", 0.6);
  S("cogne", a("COU-04") - 0.02, 0.6, { duck: 0.2 }); S("grince", a("COU-04") + 0.1, 0.34); S("crayon", a("COU-04") + 0.72, 0.46); S("page", a("COU-04") + 1.3, 0.24); S("grince", a("COU-04") + 1.62, 0.18); S("souffle", a("COU-04") + 1.1, 0.16);
  S("page", a("COU-05") + 0.02, 0.3); S("leve", k.leve - 0.1, 0.44); S("tissu", k.leve + 0.02, 0.28); S("grince", k.leve + 0.3, 0.28); for (let i = 0; i < 3; i++) S("tissu", k.leve + 0.42 + i * 0.3, 0.14); S("cogne", k.leve + 0.12, 0.24, { duree: 0.4 });
  k.tampons.forEach((t, i) => { S("tampon", t, 0.56 + 0.03 * i, { duck: 0.15 }); S("page", t + 0.07, 0.18); }); S("elan", k.tampons[2] + 0.14, 0.22); S("brille", k.tampons[2] + 0.12, 0.26); S("leve", a("COU-06") - 0.02, 0.2);
  // ------------------------------------------------------------------ Guy Lacombe
  S("crayon", a("LAC-01") + 0.02, 0.16, { duree: 0.4 }); S("porte-classe", k.ouvre - 0.04, 0.56, { duck: 0.25 }); S("anse", k.ouvre + 0.55, 0.36); suite("pas-bois", "pas-bois-2", k.ouvre + 0.6, 0.38, 4, 0.36); S("grince", k.ouvre + 0.32, 0.26); S("anse", k.ouvre + 1.3, 0.28); S("souffle", k.ouvre + 0.85, 0.2);
  suite("pas-bois-2", "pas-bois", a("LAC-02") + 0.12, 0.36, 2, 0.4); S("anse", a("LAC-02") + 0.05, 0.36); S("gouttes", a("LAC-02") + 0.2, 0.22, { duree: 0.6 }); S("brille", a("LAC-02") + 0.18, 0.18); S("tissu", a("LAC-02") + 0.4, 0.16);
  S("pas-bois", a("LAC-03") + 0.04, 0.28); S("anse", k.seau - 0.55, 0.3); S("elan", k.seau - 0.42, 0.24); S("seau", k.seau, 0.62, { duck: 0.12 }); S("gouttes", k.seau + 0.1, 0.32); S("eponge", k.eponge, 0.6, { duck: 0.15 }); S("gouttes", k.eponge + 0.2, 0.24); S("cogne", k.seau + 0.04, 0.14, { duree: 0.4 });
  S("tape", a("LAC-04") + 0.46, 0.44); S("tissu", a("LAC-04") + 0.1, 0.24); S("grince", a("LAC-04") + 0.75, 0.2); S("tape", a("LAC-04") + 0.78, 0.28); S("souffle", a("LAC-04") + 0.9, 0.22); S("gouttes", a("LAC-04") + 0.3, 0.14);
  // ------------------------------------------------------------------ De zéro
  plage("amb-terrain", "ZER-01", "ZER-02", 0.62);
  k.plots.forEach((t) => { S("plot", t + 0.24, 0.5); S("tissu", t - 0.02, 0.14); }); S("course-2", a("ZER-01") + 0.06, 0.26); S("siffle", a("ZER-01") + 0.6, 0.12, { duree: 0.6 }); S("ballon-2", a("ZER-01") + 1.0, 0.12);
  S("filet-ballons", a("ZER-02") - 0.02, 0.52); S("course", a("ZER-02") + 0.04, 0.32, { duree: 0.95 }); S("souffle", a("ZER-02") + 0.2, 0.3); S("souffle", a("ZER-02") + 0.68, 0.26); S("page", a("ZER-02") + 0.4, 0.14);
  plage("amb-pluie", "ZER-03", "ZER-03", 0.72);
  S("parapluie", a("ZER-03") + 0.02, 0.36); S("parapluie", a("ZER-03") + 1.0, 0.32); S("frappe-mains", a("ZER-03") + 0.15, 0.34); for (let i = 0; i < 4; i++) S("pas-boue", a("ZER-03") + 0.18 + i * 0.36, 0.32); S("siffle", a("ZER-03") + 0.5, 0.18, { duree: 0.7 }); S("gouttes", a("ZER-03") + 0.6, 0.3); S("tissu", a("ZER-03") + 0.4, 0.2);
  // ------------------------------------------------------------------ Madrid : le tunnel, puis trois coupes
  amb("amb-tunnel", [[a("REA-01") - 0.04, 0], [a("REA-01") + 0.15, 0.5], [a("REA-02"), 0.72], [a("REA-03") - 0.06, 0.92], [a("REA-03") + 0.04, 0]]);
  S("tunnel", a("REA-01") - 0.02, 0.44, { duck: 0.3 }); for (let i = 0; i < 4; i++) S("pas-tunnel", a("REA-01") + 0.08 + i * 0.43, 0.46); S("tissu", a("REA-01") + 0.7, 0.14);
  for (let i = 0; i < 4; i++) S("pas-tunnel", a("REA-02") + 0.12 + i * 0.46, 0.4 - 0.05 * i); S("lumiere", a("REA-02") + 0.3, 0.42, { duck: 0.3 }); S("clameur", a("REA-02") + 0.4, 0.34, { duck: 0.3, duree: 1.45 }); S("souffle", a("REA-02") + 0.8, 0.22); S("tissu", a("REA-02") + 0.05, 0.14);
  plage("amb-nuit", "REA-03", "REA-07", 0.56, 0.62);
  const prend = (t: number, n: 1 | 2 | 3) => { S("chute", t - 0.86, 0.3 + 0.03 * n, { duck: 0.25 }); S(`prise-${n}`, t, 0.62, { duck: 0.1 }); S("tape", t + 0.01, 0.34); S("confettis", t + 0.02, 0.32); S("but", t + 0.05, 0.36 + 0.05 * n, { duck: 0.3, duree: 1.3 + 0.2 * n, fade: 0.4 }); S("brille", t + 0.12, 0.2); };
  suite("course-2", "course", a("REA-03") + 0.02, 0.5, 1, 0.24); S("herbe", a("REA-03") + 0.5, 0.22); S("oh", a("REA-03") + 0.75, 0.24, { duck: 0.25 }); prend(k.c1, 1); S("souffle", k.c1 + 0.45, 0.16);
  S("tinte", a("REA-04") + 0.05, 0.26); S("tissu", a("REA-04") + 0.3, 0.2); prend(k.c2, 2); S("tinte", k.c2 + 0.3, 0.3);
  S("tinte", a("REA-05") + 0.05, 0.28); S("oh", k.c3 - 0.9, 0.26, { duck: 0.25 }); S("tissu", k.c3 - 0.5, 0.18); prend(k.c3, 3); S("tinte", k.c3 + 0.3, 0.34); S("herbe", k.c3 + 0.08, 0.22);
  S("tinte", a("REA-06") + 0.04, 0.36); S("tinte", a("REA-06") + 0.5, 0.32); S("clameur", a("REA-06"), 0.34, { duck: 0.3 }); S("brille", a("REA-06") + 0.2, 0.26); S("confettis-2", a("REA-06") + 0.1, 0.2);
  S("tinte", a("REA-07") + 0.3, 0.26); S("chute", k.pied - 0.86, 0.26, { duck: 0.25 }); S("amorti", k.pied, 0.62, { duck: 0.12 }); S("semelle", k.pied + 0.34, 0.42); S("oh", a("REA-07") + 0.1, 0.24, { duck: 0.25, duree: 1.0 }); S("but", k.pied + 0.4, 0.4, { duck: 0.3, duree: 1.1 }); S("tinte", k.pied + 0.05, 0.28); S("brille", k.pied + 0.06, 0.22);
  // ------------------------------------------------------------------ Juillet 2026
  plage("amb-presse", "SEL-01", "SEL-01", 0.66);
  flashs(a("SEL-01"), fin(d, "SEL-01")).forEach((t, i) => S(i % 2 ? "flash-2" : "flash", t, 0.44)); S("tissu", a("SEL-01") + 0.4, 0.14); suite("pas-bois", "pas-bois-2", a("SEL-01") + 0.1, 0.34, 3, 0.3); S("micro", a("SEL-01") + 1.35, 0.4); S("tissu", a("SEL-01") + 1.0, 0.16);
  plage("amb-rue", "SEL-02", "SEL-02", 0.6); S("elan", k.journaux - 0.44, 0.4); S("journaux", k.journaux, 0.62, { duck: 0.1 }); S("feuilles", k.journaux + 0.08, 0.42); S("pas-bois-2", a("SEL-02") + 0.12, 0.2); S("pas-bois", a("SEL-02") + 0.5, 0.18); S("page", k.journaux + 0.36, 0.26);
  plage("amb-presse", "SEL-03", "SEL-04", 0.5, 0.72);
  S("micro", a("SEL-03") + 0.06, 0.3); flashs(a("SEL-03"), fin(d, "SEL-04")).forEach((t, i) => S(i % 2 ? "flash-2" : "flash", t, t < a("SEL-04") ? 0.3 : 0.44)); S("feuilles", a("SEL-03") + 0.3, 0.2); S("souffle", a("SEL-03") + 0.4, 0.22); S("tissu", a("SEL-03") + 0.95, 0.16);
  S("maillot", a("SEL-04") + 0.02, 0.56); S("tissu", a("SEL-04") + 0.5, 0.18); S("clameur", a("SEL-04") + 0.3, 0.3, { duck: 0.3, duree: 1.5 }); S("confettis-2", a("SEL-04") + 0.3, 0.3); S("applaudit", a("SEL-04") + 0.4, 0.3, { duck: 0.3, duree: 1.4 });
  plage("amb-salon", "SEL-05", "SEL-05", 0.56);
  k.lettres.forEach((t, i) => { S("enveloppe-2", t - 0.42, 0.3); S("pose-papier", t - 0.08, 0.32); S("enveloppe", t + 0.03, 0.5); S("tissu", t - 0.04, 0.12 + 0.02 * i); }); S("enveloppe-2", k.bleue - 0.3, 0.36); S("pose-papier", k.bleue + 0.12, 0.5); S("tape", k.bleue + 0.3, 0.26); S("brille", k.bleue + 0.2, 0.22);
  // ------------------------------------------------------------------ L'aube : presque rien
  amb("amb-aube", [[a("SEL-06") - 0.06, 0], [a("SEL-06") + 0.4, 0.62], [a("GAM-03"), 0.56], [k.q1, 0.6], [k.q2, 0.7], [k.q3, 0.62], [k.fin - 1.4, 0.46], [k.fin, 0]]);
  for (let i = 0; i < 4; i++) S("herbe", a("SEL-06") + 0.12 + i * 0.26, 0.24); suite("chaussette", "chaussette-2", a("SEL-06") + 0.1, 0.27, 4, 0.2); S("tissu", k.assis - 0.4, 0.2); S("assoit", k.assis + 0.42, 0.46); S("souffle-2", k.assis + 0.62, 0.3); S("rosee", a("SEL-06") + 1.2, 0.2); S("rosee", a("SEL-06") + 0.3, 0.14);
  S("alu", k.prend - 0.02, 0.5); S("tissu", k.prend - 0.32, 0.2); S("alu-2", k.prend + 0.62, 0.36); S("brille", k.prend + 0.12, 0.22); S("rosee", a("GAM-01") + 0.1, 0.16); S("souffle", k.prend + 0.4, 0.2);
  for (let i = 0; i < 5; i++) S("balance", a("GAM-02") + 0.02 + i * 0.44, 0.34); S("alu-2", k.regard - 0.4, 0.2); S("coeur", k.regard + 0.08, 0.46, { duck: 0.15 }); S("rosee", k.regard + 0.2, 0.26); S("souffle", k.regard + 0.35, 0.22); S("tissu", k.regard - 0.45, 0.14);
  S("elan", k.entre + 0.4, 0.2); S("course", k.entre + 0.5, 0.34); S("course-2", k.entre + 0.72, 0.32); S("course", k.entre + 1.5, 0.26, { duree: 0.5 }); S("leve", k.choisit - 0.66, 0.24);
  ([1, 2, 3, 4, 5, 6, 7] as const).forEach((i) => S(`bleu-${i}`, k.choisit - 0.2 + (i - 1) * 0.11, 0.38, { duck: 0.2 })); S("confettis-2", k.choisit + 0.1, 0.24); S("herbe", k.choisit + 0.3, 0.24); S("balance", a("GAM-03") + 0.2, 0.18);
  S("tir", k.pied2, 0.58, { duck: 0.12 }); S("brille", k.pied2 + 0.03, 0.26); S("elan", k.pied2 + 0.08, 0.26); S("herbe", k.pied2 - 0.3, 0.2); S("tete", k.front, 0.6, { duck: 0.12 }); S("brille", k.front + 0.03, 0.26); S("elan", k.front + 0.05, 0.2); S("semelle", k.retour, 0.46); S("tissu", k.front - 0.4, 0.16); S("applaudit", k.front + 0.2, 0.18, { duck: 0.3, duree: 1.2 }); S("balance", a("QUE-01") + 0.1, 0.2);
  S("tissu", a("QUE-02") + 0.1, 0.18); S("tape", a("QUE-02") + 0.35, 0.18); S("tir", k.roule, 0.34, { duck: 0.15 }); S("roule", k.roule + 0.04, 0.56, { duck: 0.25, duree: Math.max(1, k.arrive - k.roule + 0.1), fade: 0.3 }); S("semelle", k.arrive - 0.02, 0.2); S("souffle", k.roule + 0.8, 0.14);
  // la longue respiration : un silence habité, un petit geste à la fois
  S("rosee", k.q1 + 0.1, 0.3); S("herbe", k.q1 + 0.2, 0.2); S("souffle-2", k.q1 + 0.7, 0.34); S("tissu", k.q1 + 0.95, 0.18); S("rosee", k.q1 + 1.9, 0.22); S("alu-2", k.q1 + 2.5, 0.12); S("coeur", k.q1 + 1.4, 0.34, { duck: 0.15 }); S("vent", k.q1 + 0.4, 0.16);
  S("assoit", k.q2 + 0.02, 0.3); for (let i = 0; i < 4; i++) S("balance", k.q2 + 0.3 + i * 0.88, 0.3); S("tissu", k.q2 + 0.3, 0.18); S("tissu", k.q2 + 0.75, 0.14); S("rosee", k.q2 + 1.4, 0.24); S("souffle", k.q2 + 2.35, 0.24); S("coeur", k.q2 + 2.6, 0.4, { duck: 0.15 }); S("tissu", k.q2 + 2.95, 0.22);
  amb("amb-soleil", [[k.q3 - 0.8, 0], [k.q3 + 0.4, 0.5], [k.fin - 1.6, 0.58], [k.fin - 0.05, 0]]); S("lumiere", k.q3 + 0.5, 0.2, { duck: 0.3 }); for (let i = 0; i < 3; i++) S("ballon-2", k.q3 + 0.5 + i * 0.86, 0.16); S("tape", k.q3 + 2.3, 0.14); S("rosee", k.q3 + 3.0, 0.2); S("vent", k.q3 + 0.9, 0.18);
  return valides(c.sons).filter((s) => s.t >= A0 - 0.1 && s.t < Z + 0.05);
}
