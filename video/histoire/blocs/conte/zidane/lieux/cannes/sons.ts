/**
 * Bruitages du lieu « cannes » (chapitre 2) : ambiances par décor, bornées à leurs plans avec de courts fondus, puis chaque geste, calé sur les mots
 * de `coupe.ts` et sur les trajectoires de `trajets.ts`. Aucun mot. La musique de marque est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { K, deb, fin, type Seg } from "./coupe";
import { annees, poseF } from "./trajets";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/zidane-cannes/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), A0 = a("ARR-1"), Z = fin(d, "NAN-3");
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const t0 = Math.max(A0, t), dur = Math.min(o.duree ?? DUREES[n], DUREES[n], Z - t0); // rien ne déborde sur le chapitre suivant
    if (dur < 0.08) return;
    c.hit(src(n), t0, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Ambiance d'un plan à l'autre : coupe nette mais sans claquement. */
  const plage = (n: Nom, x: Seg, y: Seg, v: number, w = v) => amb(n, [[a(x) - 0.04, 0], [a(x) + 0.12, v], [fin(d, y) - 0.1, w], [fin(d, y) + 0.04, 0]]);
  const suite = (n: Nom, n2: Nom, t: number, pas: number, nb: number, vol: number, duck = 0.35) => { for (let i = 0; i < nb; i++) S(i % 2 ? n2 : n, t + i * pas, vol * (i % 2 ? 0.88 : 1), { duck }); };

  // ------------------------------------------------------------------ L'arrivée
  plage("amb-mer", "ARR-1", "ARR-1", 0.62, 0.42);
  S("vague", A0, 0.42, { duck: 0.25 }); S("mouette", A0 + 0.12, 0.34, { duck: 0.25 }); suite("pas", "pas-2", A0 + 0.2, 0.36, 5, 0.26); S("mouette-2", k.loin - 0.25, 0.22, { duck: 0.2 }); S("valise", A0 + 2.02, 0.34); S("tissu", A0 + 2.35, 0.2);
  plage("amb-vestiaire", "ARR-2", "ARR-2", 0.34);
  S("porte", a("ARR-2") - 0.05, 0.2, { duree: 0.9 }); S("etiquette", a("ARR-2") + 0.12, 0.38); S("etiquette", k.zizou - 0.3, 0.22); S("tape", k.zizou + 0.1, 0.24); S("tissu", k.yazid - 0.8, 0.24); S("souffle", k.yazid + 0.25, 0.22, { duck: 0.2 }); S("pas", k.yazid - 0.3, 0.14);
  // ------------------------------------------------------------------ La famille et les frites
  plage("amb-chambre", "FRI-1", "FRI-1", 0.4);
  S("tissu", a("FRI-1") + 0.02, 0.24); S("anse", k.coupe - 0.3, 0.2); S("seau", k.coupe - 0.02, 0.2, { duree: 0.7 }); suite("pas-2", "pas", a("FRI-1") + 0.2, 0.42, 3, 0.16); S("grince", k.coupe + 0.6, 0.12);
  plage("amb-cuisine", "FRI-2", "FRI-5", 0.44, 0.3);
  S("friture", a("FRI-2") - 0.02, 0.36, { duck: 0.25 }); suite("pas", "pas-2", a("FRI-2") + 0.06, 0.34, 4, 0.2); S("tissu", k.plat - 0.45, 0.2); S("plat", k.plat, 0.52); S("frites-2", k.plat + 0.03, 0.42); S("souffle", k.plat + 0.35, 0.2);
  S("frites", a("FRI-3") - 0.03, 0.42); S("pose-frite", k.frites + 0.02, 0.36); S("frites-2", k.frites + 0.2, 0.26); S("coeur", k.mercredi - 0.05, 0.24, { duck: 0.15 }); S("tape", k.mercredi + 0.36, 0.2);
  for (let i = 4; i < 9; i++) S("pose-frite", poseF(d, i), 0.3 + 0.03 * i); S("etiquette", a("FRI-4") + 0.1, 0.12); S("frites-2", a("FRI-4") + 0.3, 0.18); S("pain", k.pain - 0.95, 0.24); S("couvercle", k.pain - 0.06, 0.46);
  S("aplatit", a("FRI-5") - 0.02, 0.4); S("souffle", k.jure - 0.55, 0.18); S("croque", k.jure - 0.1, 0.56, { duck: 0.2 }); S("mache", k.jure + 0.12, 0.34); S("pose-frite", k.jure + 0.26, 0.16);
  plage("amb-salon", "FRI-6", "FRI-8", 0.44, 0.3);
  S("plumeau", a("FRI-6") + 0.05, 0.22); suite("pas-2", "pas", a("FRI-6") + 0.4, 0.42, 3, 0.14); S("plumeau", a("FRI-6") + 1.1, 0.34); S("tape", a("FRI-6") + 1.75, 0.16);
  S("decroche", k.decroche + 0.02, 0.48); S("cadran", k.decroche + 0.3, 0.3); S("ligne", k.decroche + 0.62, 0.12, { duree: 1.0 }); S("carte", k.contact - 0.72, 0.36); S("tissu", k.contact - 0.2, 0.16);
  S("coeur", k.seul - 0.06, 0.4, { duck: 0.15 }); S("souffle", k.seul + 0.35, 0.18); S("ligne", a("FRI-8") + 0.05, 0.08, { duree: 0.6 }); S("tissu", a("FRI-8") + 0.02, 0.14);
  // ------------------------------------------------------------------ Suspendu, suspendu, encore suspendu
  plage("amb-terrain", "SUS-1", "SUS-3B", 0.6, 0.5); amb("amb-stade", [[a("SUS-1"), 0], [a("SUS-1") + 0.2, 0.2], [k.choc, 0.24], [k.choc + 0.2, 0.44], [a("SUS-4") - 0.1, 0.36], [a("SUS-4"), 0]]);
  S("frappe", a("SUS-1") - 0.02, 0.24, { duree: 0.5 }); S("course", a("SUS-1") + 0.05, 0.36); S("course", a("SUS-1") + 1.12, 0.34, { duree: 0.85 }); suite("ballon", "ballon-2", a("SUS-1") + 0.2, 0.393, 5, 0.32); S("passe", k.souci - 0.15, 0.2);
  suite("ballon-2", "ballon", a("SUS-2") + 0.1, 0.4, 4, 0.3); S("course", a("SUS-2") + 0.02, 0.36); S("course", a("SUS-2") + 0.9, 0.3, { duree: 0.7 }); S("glisse", k.choc - 0.55, 0.46); S("choc", k.choc, 0.6, { duck: 0.15 }); S("souffle", k.choc + 0.06, 0.32); S("chute", k.choc + 0.42, 0.54, { duck: 0.2 }); S("clameur", k.choc + 0.05, 0.26, { duree: 1.6 }); S("ballon", k.choc + 0.75, 0.18);
  S("souffle", a("SUS-3") + 0.05, 0.38); S("tissu", a("SUS-3") + 0.1, 0.3); S("pas", a("SUS-3") + 0.42, 0.3); S("passe", k.rend - 0.42, 0.34); S("pas-2", k.rend - 0.02, 0.34); S("pas", k.rend + 0.18, 0.3); S("choc", k.rend + 0.38, 0.4);
  S("sifflet", k.sifflet - 0.03, 0.5, { duck: 0.25 }); S("sifflet-court", k.sifflet + 0.66, 0.34); S("carton", k.sifflet + 0.45, 0.5); S("clameur", k.sifflet + 0.1, 0.2, { duree: 0.95 });
  S("page", k.susp[0] - 0.05, 0.46); S("assoit", k.susp[0] + 0.02, 0.44); plage("amb-terrain", "SUS-4", "SUS-4", 0.4); S("mouette", a("SUS-4") + 0.2, 0.12, { duree: 0.5 }); S("souffle", k.susp[0] + 0.34, 0.22);
  plage("amb-pluie", "SUS-5", "SUS-5", 0.72); S("page", k.susp[1] - 0.05, 0.46); S("assoit", k.susp[1] + 0.02, 0.36); S("tonnerre", k.susp[1] + 0.12, 0.42, { duree: 1.0, fade: 0.3 }); S("bulle", a("SUS-5") + 0.3, 0.2); S("bulle-2", a("SUS-5") + 0.62, 0.2);
  plage("amb-neige", "SUS-6", "SUS-6", 0.72); S("page", k.susp[2] - 0.05, 0.46); S("assoit", a("SUS-6") + 0.03, 0.4); S("bourrasque", a("SUS-6"), 0.44, { duree: 1.45 }); for (let i = 0; i < 6; i++) S("pose-frite", a("SUS-6") + 0.5 + i * 0.085, 0.13); S("souffle", a("SUS-6") + 1.05, 0.26);
  // ------------------------------------------------------------------ Guy Lacombe et le banc sans fin
  plage("amb-terrain", "LAC-1", "LAC-7", 0.44, 0.36);
  suite("pas", "pas-2", a("LAC-1") + 0.12, 0.42, 4, 0.3); S("pigeon", a("LAC-1") + 0.5, 0.26); S("anse", k.lacombe - 0.1, 0.12); S("tissu", k.lacombe + 0.15, 0.2);
  S("assoit", k.assoit + 0.02, 0.5); S("grince-2", k.assoit + 0.3, 0.3); S("ballon", a("LAC-2") + 0.9, 0.14); S("sifflet-court", a("LAC-2") + 1.35, 0.1); S("grince", a("LAC-2") + 1.9, 0.18); S("tissu", a("LAC-2") + 2.1, 0.22); S("ballon-2", a("LAC-2") + 2.45, 0.12);
  S("souffle", a("LAC-3") + 0.03, 0.2); S("grince-2", k.stretch - 0.22, 0.3); S("banc-file", k.stretch, 0.56, { duck: 0.3 }); S("bourrasque", k.carriere - 0.1, 0.32, { duck: 0.25 }); S("pigeon", k.carriere + 0.5, 0.2); S("grince", k.doue + 0.05, 0.16);
  S("tissu", a("LAC-4") + 0.03, 0.24); S("souffle", k.venge - 0.05, 0.3); S("grince", k.venge + 0.15, 0.2); S("tape", k.venge + 0.02, 0.22);
  const L5 = a("LAC-5"); S("banc-file", L5 - 0.05, 0.26, { duree: 0.9 }); S("frappe", L5 + 0.05, 0.36, { duree: 0.6 }); S("course", L5 + 0.1, 0.24); S("course", L5 + 1.2, 0.36); S("passe", L5 + 0.55, 0.2); S("frappe", L5 + 1.42, 0.42, { duree: 0.7 }); S("passe", L5 + 1.55, 0.3); S("clameur", L5 + 1.5, 0.16, { duree: 1.2 }); S("souffle", k.autres + 0.15, 0.32);
  S("grince-2", a("LAC-6") + 0.03, 0.24); S("tissu", a("LAC-6") + 0.2, 0.22); S("tape", k.defouler - 0.02, 0.3); S("souffle", k.defouler + 0.4, 0.22);
  S("anse", a("LAC-7") + 0.02, 0.32); S("bulle", a("LAC-7") + 0.12, 0.2); S("seau", k.seau, 0.58, { duck: 0.2 }); S("bulle-2", k.seau + 0.2, 0.26); S("bulle", k.vestiaire + 0.12, 0.22); S("souffle", k.quoi - 0.1, 0.2); S("grince", k.quoi + 0.2, 0.16);
  // ------------------------------------------------------------------ Le seau, l'éponge, le miroir
  amb("amb-vestiaire", [[a("SEA-1") - 0.04, 0], [a("SEA-1") + 0.12, 0.5], [a("SEA-5"), 0.44], [k.meilleur, 0.14], [a("SEA-6"), 0.2], [a("SEA-6") + 0.3, 0.44], [a("DEB-2") - 0.1, 0.4], [a("DEB-2"), 0]]);
  S("porte", a("SEA-1") - 0.02, 0.46); suite("pas-boue", "pas-boue-2", a("SEA-1") + 0.16, 0.36, 4, 0.36); S("anse", a("SEA-1") + 0.35, 0.24); S("anse", a("SEA-1") + 1.05, 0.2); S("souffle", k.lendemain + 0.45, 0.16);
  S("seau", a("SEA-2") - 0.02, 0.36); S("plouf", k.sseau + 0.12, 0.52); S("essore", k.eponge + 0.06, 0.46); S("bulle", k.eponge - 0.2, 0.2); S("frotte", k.frotte - 0.02, 0.5, { duree: Math.max(0.5, a("SEA-3") - k.frotte) }); S("bulle-2", k.frotte + 0.3, 0.22);
  S("frotte-2", a("SEA-3") - 0.02, 0.32, { duree: 0.5 }); suite("pas-boue", "pas-boue-2", a("SEA-3") + 0.06, 0.29, 5, 0.4); S("souffle", a("SEA-3") + 0.85, 0.34); S("frotte", k.recommence - 0.04, 0.5); S("bulle", k.recommence + 0.35, 0.2); S("brille", k.recommence + 0.6, 0.14);
  const [y1, y2] = annees(d); for (const [i, y] of [y1, y2].entries()) { S("frotte-2", y - 0.2, 0.46); S("page", y - 0.06, 0.4); S("vitre", y + 0.02, 0.2 + 0.05 * i); S("bulle-2", y + 0.22, 0.24); } S("frotte-2", a("SEA-4") + 0.02, 0.3); S("brille", y2 + 0.25, 0.24);
  const M5 = a("SEA-5"); S("vitre", M5 + 0.06, 0.4); S("frotte-2", M5 + 0.02, 0.36); S("boue", M5 + 0.24, 0.56, { duck: 0.25 }); S("vitre-2", k.futur + 0.12, 0.34); S("avenir", M5 + 0.3, 0.6, { duck: 0.2, duree: Math.max(1, a("SEA-6") - M5 - 0.22), fade: 0.35 }); S("but", k.meilleur + 0.1, 0.34, { duck: 0.2, duree: Math.max(1, a("SEA-6") - k.meilleur - 0.05), fade: 0.4 }); S("brille", k.monde - 0.05, 0.36); S("vitre", k.monde + 0.2, 0.16); S("confettis", k.monde, 0.24, { duree: 0.9 });
  S("plouf", a("SEA-6") - 0.04, 0.3, { duree: 0.6 }); S("frotte", a("SEA-6") + 0.02, 0.5); S("bulle", k.lave + 0.1, 0.32); S("bulle-2", k.lave + 0.42, 0.26); S("bulle", k.fvest - 0.2, 0.22); S("souffle", k.fvest - 0.45, 0.2);
  // ------------------------------------------------------------------ 1989
  for (let i = 0; i < 2; i++) S(i ? "ballon-2" : "ballon", a("DEB-1") + 0.12 + i * 0.52, 0.42); S("brille", a("DEB-1") + 0.02, 0.38); S("brille", k.paye - 0.05, 0.26); S("tissu", a("DEB-1") + 0.35, 0.16);
  amb("amb-tunnel", [[a("DEB-2") - 0.04, 0], [a("DEB-2") + 0.15, 0.5], [k.dixsept, 0.72], [a("DEB-3") - 0.05, 0.9], [a("DEB-3") + 0.05, 0]]);
  S("crampons", a("DEB-2") + 0.02, 0.46); S("crampons", a("DEB-2") + 1.18, 0.5, { duree: 1.15 }); S("porte", a("DEB-2") - 0.04, 0.2, { duree: 0.7 }); S("souffle", k.an89 + 0.35, 0.28); S("clameur", k.dixsept - 0.55, 0.36, { duck: 0.25 }); S("tissu", k.dixsept + 0.1, 0.16);
  amb("amb-stade", [[a("DEB-3") - 0.05, 0], [a("DEB-3") + 0.08, 0.74], [k.division, 0.56], [k.tir, 0.42], [k.filet, 0.5], [k.filet + 0.2, 0.86], [k.pauvres, 0.6], [Z - 0.6, 0.5], [Z, 0]]);
  S("but", a("DEB-3") - 0.02, 0.36, { duck: 0.25, duree: 2.4 }); S("course", a("DEB-3") + 0.05, 0.36); S("course", a("DEB-3") + 1.2, 0.34); S("sifflet", k.premier - 0.05, 0.34, { duck: 0.25 }); S("mouette-2", k.division - 0.4, 0.06, { duree: 0.6 }); S("passe", k.premier + 0.3, 0.2);
  S("chute", a("DEB-4") + 0.02, 0.36); S("choc", k.nantes1 - 0.03, 0.34); S("tissu", a("DEB-4") + 0.3, 0.24); S("souffle", k.nantes1 + 0.22, 0.24);
  // ------------------------------------------------------------------ Le premier but
  const N1 = a("NAN-1"); suite("ballon", "ballon-2", N1 + 0.12, 0.41, 5, 0.36); S("course", N1 + 0.03, 0.38); S("course", N1 + 1.12, 0.36, { duree: 1.0 }); S("clameur", k.but + 0.1, 0.34, { duck: 0.3, duree: 1.9 }); S("passe", k.but - 0.1, 0.26); S("souffle", k.deux, 0.18);
  S("pas", k.tir - 0.24, 0.34); S("frappe", k.tir, 0.62, { duck: 0.15 }); S("passe", k.tir + 0.04, 0.4); S("plonge", k.tir + 0.12, 0.4); S("filet", k.filet, 0.6, { duck: 0.15 }); S("but", k.filet + 0.04, 0.6, { duck: 0.3, fade: 0.5 }); S("ballon", k.filet + 0.5, 0.26);
  S("confettis", a("NAN-3") + 0.7, 0.4); S("tissu", a("NAN-3") + 0.05, 0.24); S("oups", k.pauvres - 0.02, 0.36, { duck: 0.25 }); S("souffle", k.pauvres + 0.72, 0.32); S("tape", a("NAN-3") + 0.3, 0.22); S("ballon-2", a("NAN-3") + 0.12, 0.16);
  return valides(c.sons).filter((s) => s.t >= A0 - 0.1 && s.t < Z + 0.05);
}
