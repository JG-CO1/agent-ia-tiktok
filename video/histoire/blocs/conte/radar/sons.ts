/**
 * « Le radar piéton » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), TRÈS discrète sous les voix :
 * « ticks » guillerets sur les trois premières tentatives, arpège léger au pingouin, tension qui monte au craquage et se coupe NET sur « STOP ! »,
 * arpège rapide pendant la poursuite, coussin majeur continu très bas (coupé seulement sur « STOP ! »), plus présent pour la chute.
 * Bruitages synthétisés (video/public/sfx/radar/, src/audio/synth-radar.ts ; aucune voix) calés sur les MOTS et les événements de l'histoire
 * (jamais de temps fixe). Les sons forts sont plafonnés (0,3 à 0,5).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { arrachage, flashs, R, retourTicket, t } from "./histoire";

const O = (n: string) => `sfx/radar/${n}.wav`;
const PLAFOND: Record<string, number> = { [O("flash")]: 0.45, [O("sifflet")]: 0.3, [O("poubelle")]: 0.45, [O("paf")]: 0.5, [O("boing")]: 0.45, [O("derapage")]: 0.4, [O("gyro")]: 0.18, [O("aveugle")]: 0.2 };

export function sonsRadar(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const c = chef(m, d);
  const fin = d.fin;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const s = (k: number) => t(d, k, 0) - 0.15;

  // ---------------------------------------------------------------- Musique (très discrète)
  const NIV: Pt[] = [[0, 0.22]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  M("ticks", 0.8, [[0, 0], [e.halte, 0], [e.halte + 0.6, 0.35], [s(3) - 0.3, 0.35], [s(3), 0.2], [e.stop - 0.6, 0.2], [e.stop - 0.4, 0]]);
  M("arpege-majeur", 0.75, [[s(2), 0], [s(2) + 0.4, 0.4], [s(3) - 0.2, 0.35], [s(3) + 0.3, 0]]);
  M("tension", 0.8, [[e.et5, 0], [e.et5 + 0.4, 0.25], [e.envers, 0.5], [e.stop - 0.03, 0.62], [e.stop, 0]]);
  M("arpege-rapide", 0.8, [[e.depart - 0.2, 0], [e.depart + 0.1, 0.5], [e.flash5 - 0.1, 0.5], [e.flash5 + 0.05, 0], [e.retour, 0], [e.retour + 0.3, 0.35], [e.agent - 0.2, 0.3], [e.agent + 0.3, 0]]);
  // coussin continu (QC : sans lui, les pauses comiques entre répliques tombaient à un silence total de 0,7 à 0,9 s) ; seule coupure : « STOP ! »
  M("pad-majeur", 0.85, [[0, 0], [0.5, 0.4], [e.stop - 0.03, 0.4], [e.stop, 0], [e.stop + 0.9, 0], [e.stop + 1.6, 0.4], [e.je - 0.3, 0.4], [e.je, 0.35], [s(7) - 0.3, 0.35], [s(7) + 0.4, 0.45], [fin - 0.5, 0.45], [fin, 0.15]]);
  M("basse", 0.7, [[e.depart - 0.2, 0], [e.depart + 0.1, 0.35], [e.flash5 - 0.1, 0.35], [e.flash5 + 0.05, 0]]);

  // ---------------------------------------------------------------- Le gag qui revient : flash, bip, impression, souche, paf
  for (const tf of flashs(e)) {
    H("flash", tf - 0.02, 0.45, { duck: 0.4 });
    H("bip", tf + 0.42, 0.22);
  }
  const routines: Array<[number | null, number, number]> = [
    [e.spit1, e.souche1, e.colle1],
    [e.spit2, e.souche2, e.colle2],
    [e.spit3, e.souche3, e.colle3],
    [e.spit4, e.souche4, e.colle4],
    [null, e.souche5, e.colle5],
  ];
  for (const [sp, so, co] of routines) {
    if (sp !== null) {
      H("impression", sp - 0.36, 0.3);
      H("crache", sp, 0.4);
    }
    H("souche", so - 0.04, 0.42);
    H("paf", co - 0.02, 0.5);
  }

  // ---------------------------------------------------------------- 1 Le premier flash
  for (let i = 0; i < 3; i++) H(i % 2 ? "pas-b" : "pas-a", 0.02 + i * 0.12, 0.18);
  H("sifflet", e.halte - 0.35, 0.3, { duck: 0.5 });
  for (let i = 0; i < 4; i++) H(i % 2 ? "pas-b" : "pas-a", e.halte + 0.15 + i * 0.28, 0.2);
  // ---------------------------------------------------------------- 2 Le ralenti
  for (let i = 0; i < 4; i++) H(i % 2 ? "pas-b" : "pas-a", e.repars + 0.4 + i * 0.75, 0.12);
  // ---------------------------------------------------------------- 3 Les petits pas
  for (let i = 0; i < 18; i++) {
    const tp = e.petits + 0.2 + i * 0.27;
    if (tp < e.flash3 - 0.1) H(i % 2 ? "pas-b" : "pas-a", tp, 0.1, { duree: 0.12, fade: 0.04 });
  }
  H("pigeons", e.flash3 + 0.06, 0.4, { duck: 0.5 });
  // ---------------------------------------------------------------- 4 La statue
  H("pigeons", e.statue - 0.9, 0.18, { duree: 0.6, fade: 0.2 });
  for (let i = 0; i < 6; i++) H(i % 2 ? "pas-b" : "pas-a", e.stationnement + 0.25 + i * 0.32, 0.14);
  // ---------------------------------------------------------------- 5 Le craquage
  H("boing", e.stop + 0.02, 0.45, { duck: 0.5 });
  H("vapeur", e.stop + 0.1, 0.3, { duck: 0.5 });
  H("pigeons", e.stop + 0.05, 0.25, { duree: 0.6, fade: 0.2 });
  for (let n = 1; n <= 5; n++) H(n % 2 ? "souche" : "souche-b", arrachage(e, n), 0.34);
  H("paf", e.jambes + 0.05, 0.3);
  H("paf", e.jambes + 0.3, 0.3);
  H("vol", e.gardez + 0.05, 0.35);
  H("moulinet", e.depart - 0.72, 0.35);
  H("zip", e.depart, 0.42);
  // ---------------------------------------------------------------- 6 La poursuite
  for (let i = 0; i < 14; i++) {
    const tp = e.depart + 0.15 + i * 0.16;
    if (tp < s(5) + 0.1) H(i % 2 ? "course-b" : "course-a", tp, 0.2);
  }
  H("sifflet", e.arretez - 0.3, 0.26, { duck: 0.5, duree: 0.45, fade: 0.08 });
  H("gyro", e.depart2 - 0.2, 0.16, { duck: 0.5 });
  for (let i = 0; i < 26; i++) {
    const tp = s(5) + 0.15 + i * 0.16;
    if (Math.abs(tp - e.banc) > 0.25 && tp < e.flash5 - 0.4) H(i % 2 ? "course-b" : "course-a", tp, 0.16);
  }
  H("hop", e.banc - 0.28, 0.38);
  H("poubelle", e.kick, 0.45, { duck: 0.5 });
  H("pof", e.kick + 0.85, 0.42);
  for (let n = 1; n <= 5; n++) {
    const [, r1] = retourTicket(e, n);
    H("vol", r1 - 0.25, 0.2);
    H("paf", r1 - 0.02, 0.26);
  }
  H("derapage", e.flash5 + 0.05, 0.4, { duck: 0.5 });
  // ---------------------------------------------------------------- 7 Le retournement
  for (let i = 0; i < 16; i++) {
    const tp = e.retour + 0.1 + i * 0.16;
    if (tp < e.amende6 - 0.5) H(i % 2 ? "course-b" : "course-a", tp, 0.15);
  }
  H("impression-lente", e.agent, 0.24);
  H("souche-b", e.ahNon + 0.15, 0.34);
  H("froisse", e.toi + 0.15, 0.38);
  H("vol", e.pas7, 0.2);
  H("souche", e.souche7 - 0.04, 0.38);
  H("paf", e.colle7 - 0.02, 0.45);
  H("aveugle", e.flash6 + 0.12, 0.18, { duck: 0.5 });
  H("impression", e.spit8 - 0.36, 0.28);
  H("crache", e.spit8, 0.38);
  H("paf", e.spit8 + 0.31, 0.45);
  H("ding", e.finMutation + 0.08, 0.3, { duck: 0.5 });
  // ---------------------------------------------------------------- 8 La pizza
  H("croc", e.mange + 0.05, 0.4);
  H("croc", e.mange + 0.7, 0.3);
  return valides(c.sons);
}
