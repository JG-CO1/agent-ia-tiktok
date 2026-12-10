/**
 * « Bakoutoubo » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), très discrète : coussin majeur, « ticks » à l'école,
 * au supermarché et à l'hôpital, arpège au club et au cinéma, cordes pompeuses à la mairie, tension qui monte à l'aéroport et se coupe NET sur « STOP ! »,
 * silence, puis le coussin revient dans l'avion et l'arpège fête le « nouveau maire ».
 * Bruitages synthétisés (video/public/sfx/bakoutoubo/, src/audio/synth-bakoutoubo.ts ; aucune voix) calés sur les MOTS (jamais de temps fixe). Les réactions aux
 * « Bakoutoubo » sont placées APRÈS la fin du mot : dans la version « son original », le moteur baisse musique et bruitages pendant le son.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { B, cadence, evAero, evAvion, evCine, evClub, evEcole, evHopital, evMairie, evMarche, f, t } from "./histoire";

const O = (n: string) => `sfx/bakoutoubo/${n}.wav`;
const PLAFOND: Record<string, number> = { [O("sifflet")]: 0.35, [O("boum")]: 0.5, [O("applaudissements")]: 0.4, [O("fanfare")]: 0.45, [O("palettes")]: 0.4 };

export function sonsBakoutoubo(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = B({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const e0 = evEcole(d);
  const e1 = evClub(d);
  const e2 = evMarche(d);
  const e3 = evMairie(d);
  const e4 = evHopital(d);
  const e5 = evCine(d);
  const e6 = evAero(d);
  const e7 = evAvion(d);
  const s = (k: number) => t(d, k, 0) - 0.15;

  // ---------------------------------------------------------------- Musique (très discrète)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  M("pad-majeur", 0.9, [[0, 0], [1, 0.45], [e6.dernier, 0.45], [e6.choeur, 0.15], [e6.stop - 0.05, 0.1], [e6.stop, 0], [s(7) - 0.1, 0], [s(7) + 0.7, 0.5], [fin - 0.4, 0.45], [fin, 0.2]]);
  M("ticks", 0.8, [[e0.prof - 0.2, 0], [e0.prof + 0.3, 0.4], [s(1) - 0.3, 0.4], [s(1), 0], [s(2), 0], [s(2) + 0.3, 0.4], [s(3) - 0.3, 0.4], [s(3), 0], [s(4), 0], [s(4) + 0.3, 0.35], [s(5) - 0.3, 0.35], [s(5), 0]]);
  M("arpege-majeur", 0.85, [[s(1), 0], [s(1) + 0.3, 0.45], [e1.oui, 0.6], [s(2) - 0.3, 0.6], [s(2), 0], [s(5), 0], [s(5) + 0.3, 0.45], [s(6) - 0.3, 0.45], [s(6), 0], [e7.nouveau, 0], [e7.nouveau + 0.2, 0.75], [e7.question - 0.3, 0.6], [e7.question + 0.3, 0.25], [fin, 0.2]]);
  M("cordes-majeur", 0.85, [[s(3), 0], [s(3) + 0.4, 0.5], [s(4) - 0.3, 0.5], [s(4), 0]]);
  M("tension", 0.8, [[s(6), 0], [s(6) + 0.5, 0.25], [e6.dernier, 0.4], [e6.choeur, 0.65], [e6.stop - 0.02, 0.7], [e6.stop, 0]]);

  // ---------------------------------------------------------------- 1 L'école
  H("cloche", 0.04, 0.3);
  for (let i = 0; i < 4; i++) H(i % 2 ? "pas-b" : "pas-a", 0.12 + i * 0.2, 0.2);
  H("fwip", e0.tourne, 0.5);
  H("bloc", e0.present - 0.04, 0.55);
  H("couic", e0.patte + 0.06, 0.5);
  H("fwip", e0.coinc - 0.08, 0.3);
  // ---------------------------------------------------------------- 2 Le club de sport
  H("sifflet", e1.coach - 0.5, 0.35);
  H("poum", e1.oui + 0.2, 0.6);
  for (let n = 0; n < 12; n++) {
    const tb = e1.oui + 0.26 + (n + 0.5) / 1.55;
    if (tb > s(2) - 0.2) break;
    if (cadence(tb, e1.oui + 0.26) > 0.9) H("poum", tb - 0.03, 0.16);
  }
  H("ting", f(d, 1, 18) + 0.04, 0.5);
  // ---------------------------------------------------------------- 3 Le supermarché
  H("bip", e2.caisse + 0.3, 0.28);
  H("bip", e2.caisse + 0.75, 0.28);
  H("whoosh", e2.badge - 0.28, 0.25, { duree: 0.28 });
  H("paf", e2.badge - 0.01, 0.75);
  H("tching", f(d, 2, 24) + 0.02, 0.4);
  H("ticket", e2.ticket - 0.1, 0.42, { duck: 0.5 });
  // ---------------------------------------------------------------- 4 La mairie
  for (let i = 0; i < 9; i++) {
    const tp = e3.arrive - 2.5 + i * 0.27;
    if (tp > s(3)) H(i % 2 ? "pas-b" : "pas-a", tp, 0.3);
  }
  H("laiton-1", f(d, 3, 30) + 0.02, 0.4);
  H("laiton-2", f(d, 3, 33) + 0.02, 0.42);
  H("laiton-3", f(d, 3, 36) + 0.02, 0.45);
  H("fanfare", f(d, 3, 36) + 0.12, 0.4, { duck: 0.5, duree: Math.max(0.3, Math.min(1.3, s(4) + 0.5 - f(d, 3, 36))), fade: 0.25 });
  // ---------------------------------------------------------------- 5 L'hôpital
  H("ding", s(4) + 0.1, 0.22);
  H("bloc", e4.leve - 0.04, 0.55);
  H("os", e4.sq, 0.6);
  // ---------------------------------------------------------------- 6 Le cinéma
  H("glisse", e5.finNom, 0.5);
  H("plop", e5.savez, 0.5);
  H("affiche", f(d, 5, 24) + 0.03, 0.45, { duck: 0.4 });
  // ---------------------------------------------------------------- 7 L'aéroport
  for (let i = 0; i < 9; i++) {
    const tp = s(6) + 0.2 + i * 0.19;
    if (tp < e6.hall - 0.1) H(i % 2 ? "pas-b" : "pas-a", tp, 0.3);
  }
  H("palettes", e6.toutes, 0.38, { duck: 0.5, duree: Math.max(0.3, Math.min(1.4, e6.nom1 - e6.toutes)), fade: 0.12 });
  H("carillon", f(d, 6, 12) + 0.08, 0.4, { duck: 0.5 });
  H("fwip", e6.finAppel + 0.03, 0.5);
  H("whoosh", e6.stop - 0.42, 0.3, { duree: 0.4 });
  H("boum", e6.stop + 0.03, 0.5, { duck: 0.25 });
  H("palettes", e6.stop + 0.2, 0.25, { duck: 0.6, duree: Math.max(0.2, Math.min(1.2, e6.nom3 - e6.stop - 0.3)), fade: 0.15 });
  H("clac", e6.finNom3 + 0.42, 0.5);
  // ---------------------------------------------------------------- 8 L'avion
  c.piste(O("cabine"), 0.5, 0.4, (x) => lire([[s(7) - 0.1, 0], [s(7) + 0.4, 0.32], [fin - 0.5, 0.32], [fin, 0.1]], x), { periode: duree(O("cabine")) - 0.05 });
  H("ding", s(7) + 0.1, 0.35);
  H("fwip", e7.pilote + 0.1, 0.22);
  H("cotillon", e7.nouveau + 0.05, 0.5, { duck: 0.3 });
  H("applaudissements", e7.nouveau + 0.2, 0.36, { duck: 0.6, duree: Math.max(0.5, Math.min(2.6, e7.question - e7.nouveau - 0.3)), fade: 0.4 });
  H("pof", e7.nouveau + 0.52, 0.5);
  H("whoosh", e7.badge - 0.28, 0.22, { duree: 0.28 });
  H("paf", e7.badge - 0.01, 0.6);
  void e0.appel;
  return valides(c.sons);
}
