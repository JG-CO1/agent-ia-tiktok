/**
 * « L'auto-école de l'enfer » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts) un peu plus
 * rythmée (ticks de batterie + basse), mais TRÈS discrète et toujours baissée sous les voix ; un coussin (pad) CONTINU et une ambiance
 * de ville en plein jour : jamais de silence total (les « silences » comiques gardent le coussin et l'ambiance).
 * Bruitages synthétisés (video/public/sfx/autoecole/, src/audio/synth-autoecole.ts ; aucune voix) calés sur les MOTS et les événements
 * de l'histoire (jamais de temps fixe). Les sons forts (alarmes, chocs, tampon, frein à main, sirène) sont plafonnés.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { R, avenue } from "./histoire";

const O = (n: string) => `sfx/autoecole/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("alarme")]: 0.3,
  [O("choc")]: 0.42,
  [O("poubelles")]: 0.42,
  [O("tampon")]: 0.46,
  [O("frein-main")]: 0.42,
  [O("sirene")]: 0.32,
  [O("crissement")]: 0.34,
  [O("fanfare")]: 0.34,
  [O("ambiance")]: 0.4,
};

export function sonsAutoecole(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const av = avenue(e);
  const c = chef(m, d);
  const fin = d.fin;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const S = (s: number) => e.cuts.scene[s];
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol);
  };
  const clignotant = (t0: number, t1: number, vol: number) => {
    const p = duree(O("ding")) - 0.02;
    for (let tp = t0; tp < t1 - 0.1; tp += 0.625) H("ding", tp, vol, { duck: 0.6, duree: Math.min(p, t1 - tp) });
  };

  // ---------------------------------------------------------------- Musique (très discrète, jamais de trou)
  const NIV: Pt[] = [[0, 0.2]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.65, (x) => lire(pts, x), { niveau: NIV });
  c.piste(STEM("pad"), 0.8, 0.6, (x) => lire([[0, 0.55], [fin - 0.6, 0.6], [fin, 0.3]], x));
  c.piste(O("ambiance"), 0.4, 0.3, (x) => lire([[0, 0.55], [fin - 0.4, 0.55], [fin, 0.2]], x), { periode: duree(O("ambiance")) - 0.02 });
  // batterie (ticks) et basse : le moteur rythmique du sketch ; on les retire pendant les deux silences comiques
  const s1a = e.arret1 + 0.1; // après l'arrêt du parking : 0,8 s de silence, puis « J'ai bien fait ? »
  const s1b = e.jai1 - 0.05;
  const s6a = S(6) - 0.4; // l'aveu
  const s6b = e.conduire6b;
  const coupe = (l: Pt[], a: number, b: number): Pt[] => [...l.filter(([x]) => x < a - 0.25), [a - 0.25, lire(l, a - 0.25)], [a, 0], [b, 0], [b + 0.3, lire(l, b + 0.3)], ...l.filter(([x]) => x > b + 0.3)];
  const trou = (pts: Pt[]): Pt[] => coupe(coupe(pts, s1a, s1b), s6a, s6b);
  M("ticks", 0.9, trou([[0, 0.26], [fin - 0.6, 0.26], [fin, 0]]));
  M("basse", 0.8, trou([[0, 0.0], [0.6, 0.22], [fin - 0.6, 0.22], [fin, 0]]));
  M("arpege-rapide", 0.7, trou([[0, 0], [S(3) - 0.2, 0], [S(3), 0.18], [S(4) + 2.5, 0.2], [S(5), 0.0]]));
  M("arpege", 0.6, trou([[0, 0.12], [S(3) - 0.2, 0.12], [S(3), 0], [S(5), 0], [S(5) + 0.3, 0.12], [fin, 0.12]]));

  // ---------------------------------------------------------------- S0 l'accroche
  pas(Math.max(0.05, e.bienvenue - 0.45), e.porte0 - 0.4, 0.34, 0.12);
  H("portiere", e.porte0 + 0.05, 0.14);
  H("portiere", e.porte1 + 0.2, 0.22);
  H("boing", e.elim1 - 0.05, 0.16, { duck: 0.5 });
  // ---------------------------------------------------------------- S1 les yeux fermés
  H("demarre", e.demarrez + 0.35, 0.26, { duck: 0.5 });
  H("moteur", e.dep1 - 0.1, 0.24, { duck: 0.5 });
  H("crissement", e.dep1 + 0.6, 0.18, { duck: 0.5, duree: 0.8, fade: 0.2 });
  H("poubelles", e.choc1 - 0.02, 0.4);
  H("boing", e.banane1 - 0.04, 0.24);
  H("crissement", e.arret1 - 0.35, 0.22, { duree: 0.5, fade: 0.15 });
  // ---------------------------------------------------------------- S2 le créneau
  H("moteur", e.appro0, 0.18, { duck: 0.5 });
  clignotant(Math.max(e.creneau, S(2)), e.appro1, 0.16);
  H("crissement", e.spin0 - 0.05, 0.3);
  H("choc", e.hitBleue - 0.01, 0.4);
  H("choc", e.hitRouge - 0.01, 0.4);
  for (const t0 of [e.hitBleue + 0.1, e.hitRouge + 0.1]) for (let k = 0; k < 2; k++) H("alarme", t0 + k * 1.5, 0.12, { duck: 0.65 });
  H("boing", e.spin1 - 0.12, 0.24);
  H("cale", e.spin1 + 0.15, 0.2, { duck: 0.5 });
  H("ploc", e.puni + 0.05, 0.2, { duck: 0.5 }); // le rétroviseur retourné
  // ---------------------------------------------------------------- S3 le rond-point
  for (let k = 0; ; k++) {
    const tp = e.passe1 + k * e.tour - 0.35;
    if (tp > S(4) - 0.3) break;
    if (tp > S(3)) H("whoosh", tp, 0.18, { duck: 0.6 });
  }
  for (let tp = S(3) + 0.4; tp < S(4) - 0.5; tp += 2.2) H("bzz", tp, 0.1, { duck: 0.6 });
  H("boing", e.tournis + 0.05, 0.2, { duck: 0.5 });
  // ---------------------------------------------------------------- S4 le cône
  H("moteur", S(4) - 0.1, 0.24, { duck: 0.5 });
  H("whoosh", av.coneHit - 0.6, 0.16, { duck: 0.6 });
  H("crissement", S(4) + 0.6, 0.14, { duck: 0.6, duree: 0.6, fade: 0.2 });
  H("boing", av.coneHit - 0.02, 0.26);
  H("ploc", av.coneToit - 0.02, 0.34);
  H("sirene", e.maint + 0.05, 0.24, { duck: 0.55 });
  H("crissement", e.maint + 0.15, 0.2, { duck: 0.5, duree: 0.7, fade: 0.2 });
  // ---------------------------------------------------------------- S5 le craquage
  clignotant(e.clign - 0.05, e.frein + 0.6, 0.2);
  H("crissement", e.frein + 0.05, 0.12, { duck: 0.6, duree: 0.5, fade: 0.2 });
  H("moteur", e.parce + 0.1, 0.14, { duck: 0.6 });
  H("frein-main", e.stop - 0.04, 0.42);
  H("crissement", e.stop + 0.02, 0.3, { duree: 0.7, fade: 0.2 });
  H("papiers", e.planche0 + 0.02, 0.3);
  H("ploc", e.planche1 - 0.02, 0.24);
  // ---------------------------------------------------------------- S6 l'aveu
  H("papiers", e.gants + 0.05, 0.3, { duck: 0.45 });
  H("boing", e.quatorze + 0.05, 0.16, { duck: 0.5 });
  // ---------------------------------------------------------------- S7 recalé
  H("tampon", e.tampon - 0.01, 0.46);
  H("fanfare", e.tampon + 0.18, 0.3, { duck: 0.55 });
  H("portiere", e.cuts.final + 0.15, 0.2, { duck: 0.5 });
  return valides(c.sons);
}
