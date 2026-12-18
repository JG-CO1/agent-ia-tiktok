/**
 * « Dans cette piscine, le couloir 6 » (piscine) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), discrète,
 * toujours sous la voix (ducking) : MYSTÉRIEUSE (S1 : nappe, arpège), TENDUE (S2 « Couloir six fermé ! », S4 cachée : tension, basse, ticks),
 * TRISTE (S3 : nappe), SUSPENDUE sous l'eau (S5–S6 : nappe sourde ; montée sur « C'étaient des lettres »), STING sur « Le jour de ta
 * naissance », nappe DORÉE pour le souvenir (S7), presque rien avant « Inès ? C'est toi, ma puce ? » (coussin seul), puis TENDRE (S8 fin–S9 :
 * nappe majeure, cordes majeures, thème). Jamais de silence complet.
 * Bruitages synthétisés (video/public/sfx/piscine/, src/audio/synth-piscine.ts ; aucune voix) calés sur les MOTS (jamais de temps fixe), aux
 * mêmes instants que l'image (histoire.ts) : la halle la nuit, la piscine du soir, le dessous de l'eau (son étouffé), le sifflet, les « clac »
 * des rangées de lampes, les pas mouillés, les néons, les plongeons, les bulles, le bip du capteur, le tableau qui change, la porte qui
 * claque, la torche, la rue, la truelle du chantier, la nage.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NUM, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { C_, E, changementsTableau, clacs, cut, sousEau } from "./histoire";

const O = (n: string) => `sfx/piscine/${n}.wav`;

export function sonsPiscine(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = C_({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const H = (src: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    if (t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, vol, { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const h = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => H(O(n), t0, vol, o);
  const s = (k: number) => cut(d, k, 0);
  const pas = (t0: number, t1: number, ecart: number, vol: number, sec = false) => {
    let i = 0;
    for (let u = t0; u < t1; u += ecart, i++) h(sec ? "pas-sec" : `pas-${i % 2 ? "b" : "a"}`, u, vol * (0.85 + (0.15 * (i % 3)) / 2), { duck: 0.4 });
  };
  // lieux (mêmes bornes que histoire.ts)
  const soir = s(1);
  const hall = s(2);
  const rue1 = cut(d, 2, 23);
  const vest = s(3);
  const halle4 = cut(d, 3, 14);
  const chantier = cut(d, 6, 9);
  const seul7 = cut(d, 6, 16);
  const rue7 = cut(d, 6, 22);
  const nage7 = cut(d, 6, 30);
  const s8 = s(7);
  const s9 = s(8);
  // le coussin avant « Inès ? C'est toi, ma puce ? » : de la sortie d'Inès à la réplique
  const calme0 = e.teteI8 + 0.2;
  const calme1 = e.ines8 - 0.05;

  // ---------------------------------------------------------------- Musique (discrète, jamais de silence complet)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (u) => lire(pts, u), { niveau: NIV });
  M("pad", 0.85, [[0, 0.1], [0.5, 0.32], [soir, 0.28], [hall, 0.3], [vest, 0.2], [halle4, 0.16], [s(4), 0.22], [e.cetaient5 - 0.3, 0.26], [s(6), 0.12], [s(6) + 0.6, 0]]);
  M("arpege", 0.75, [[0, 0], [0.4, 0.26], [soir, 0.22], [e.couloir2 - 0.3, 0.12], [e.couloir2, 0], [s(4) + 1.0, 0], [s(4) + 2.0, 0.16], [e.cetaient5 - 0.2, 0.2], [s(6), 0]]);
  M("tension", 0.85, [[e.eteint2 - 0.2, 0], [e.eteint2 + 0.3, 0.22], [e.couloir2, 0.34], [hall - 0.2, 0.2], [hall + 0.4, 0], [vest - 0.2, 0], [vest + 0.4, 0.28], [e.eteint4, 0.34], [s(4), 0.08], [s(4) + 0.5, 0], [e.porte6 - 0.1, 0], [e.porte6 + 0.1, 0.34], [s(6) - 0.2, 0.2], [s(6) + 0.1, 0]]);
  M("basse", 0.8, [[e.couloir2 - 0.2, 0], [e.couloir2 + 0.2, 0.26], [hall, 0], [vest, 0.2], [e.plonge4, 0.32], [s(4), 0.1], [s(4) + 0.4, 0], [e.porte6, 0], [e.porte6 + 0.2, 0.3], [s(6), 0]]);
  M("ticks", 0.7, [[vest, 0], [vest + 0.4, 0.2], [e.eteint4, 0.26], [s(4), 0]]);
  M("sourd", 0.8, [[s(4) - 0.4, 0], [s(4) + 0.3, 0.3], [e.lettres5, 0.32], [e.mien6, 0.3], [e.porte6, 0.12], [s(6), 0]]);
  M("pad-majeur", 0.85, [[s(6) + 0.3, 0], [chantier - 0.4, 0.2], [chantier + 0.4, 0.28], [seul7, 0.24], [s8, 0.22], [e.plonge8, 0.24], [calme0 - 0.6, 0.12], [calme0, 0.03], [calme1, 0.03], [calme1 + 0.6, 0.22], [s9, 0.34], [fin - 0.6, 0.38], [fin, 0.12]]);
  M("cordes-majeur", 0.8, [[chantier - 0.2, 0], [chantier + 0.8, 0.2], [seul7, 0.16], [s8, 0], [calme1 + 0.3, 0], [calme1 + 1.2, 0.3], [s9, 0.32], [e.sauf9, 0.4], [fin - 0.6, 0.38], [fin, 0.1]]);
  M("theme", 0.7, [[e.plonge8, 0], [e.une8, 0.2], [calme0 - 0.5, 0.1], [calme0, 0], [s9, 0], [s9 + 0.8, 0.22], [e.et9, 0.3], [fin - 0.6, 0.3], [fin, 0.1]]);
  M("arpege-majeur", 0.7, [[s9, 0], [s9 + 1.0, 0.16], [fin - 0.6, 0.2], [fin, 0.06]]);

  // ---------------------------------------------------------------- Ambiances (coussin continu)
  // la halle la nuit (S1, S4 fin, S5–S9 hors sous l'eau, hors chantier et rue) ; sous l'eau : étouffée
  const se = sousEau(d);
  const dansSE = (u: number) => se.some(([a, b]) => u >= a && u < b);
  const nuitV = (u: number) => {
    if (u < soir) return 0.4;
    if (u < halle4) return 0;
    if (u >= chantier && u < seul7) return 0;
    if (u >= rue7 && u < nage7) return 0;
    if (u >= calme0 && u < calme1) return 0.22;
    return dansSE(u) ? 0.06 : 0.38;
  };
  c.piste(O("halle"), 0.32, 0.5, nuitV, { periode: duree(O("halle")) - 0.02 });
  c.piste(O("sous-eau"), 0.5, 0.35, (u) => (dansSE(u) ? 0.55 : 0), { periode: duree(O("sous-eau")) - 0.02 });
  // la piscine du soir : pleine, puis qui se tait à l'extinction ; elle se vide
  c.piste(O("soir"), 0.45, 0.55, (u) => lire([[soir - 0.1, 0], [soir + 0.1, 0.5], [e.eteint2, 0.5], [e.eteint2 + 1.6, 0.18], [e.couloir2, 0.12], [hall - 0.1, 0.1], [hall + 0.05, 0]], u), { t0: soir - 0.2, periode: duree(O("soir")) - 0.02, t1: hall + 0.2 });
  // le hall : rumeur douce (murmures lointains, sans paroles)
  c.piste(NUM("murmure"), 0.3, 0.6, (u) => lire([[hall - 0.1, 0], [hall + 0.2, 0.28], [rue1 - 0.1, 0.28], [rue1 + 0.1, 0]], u), { t0: hall - 0.2, periode: duree(NUM("murmure")) - 0.02, t1: rue1 + 0.2 });

  // ---------------------------------------------------------------- S1 : la nuit ; la ronde
  h("torche", cut(d, 0, 16) + 0.05, 0.22, { duck: 0.5 });
  pas(cut(d, 0, 16) + 0.1, soir - 0.1, 0.5, 0.08);
  // ---------------------------------------------------------------- S2 : vingt heures
  h("sifflet", e.vingt2 - 0.05, 0.3, { duck: 0.3 });
  for (const t0 of clacs(d)) h("clac", t0, 0.34, { duck: 0.3 });
  h("torche", e.sauf2 + 0.05, 0.16, { duck: 0.5 });
  h("sifflet", e.couloir2 - 0.45, 0.32, { duck: 0.2, duree: 0.6 });
  pas(e.couloir2 + 0.3, hall - 0.1, 0.3, 0.07);
  // ---------------------------------------------------------------- S3 : le hall ; la rue
  pas(hall + 0.1, e.maintenant3 - 0.7, 0.5, 0.08, true);
  pas(rue1 + 0.05, vest - 0.05, 0.55, 0.08, true);
  h("rue", rue1 - 0.1, 0.22, { duck: 0.5, duree: Math.max(0.3, vest - rue1 + 0.1) });
  // ---------------------------------------------------------------- S4 : les vestiaires ; le noir ; le plongeon
  h("neon", Math.max(vest, e.eteint4 - 2.98), 0.3, { duck: 0.4 });
  h("clac", e.eteint4 + 0.02, 0.32, { duck: 0.3 });
  pas(vest + 0.1, cut(d, 3, 10), 0.55, 0.06, true);
  pas(e.eteint4 + 0.25, halle4 - 0.05, 0.4, 0.06);
  pas(halle4 + 0.05, e.envolI - 0.2, 0.35, 0.07);
  h("plongeon", e.entreeI - 0.03, 0.42, { duck: 0.3 });
  // ---------------------------------------------------------------- S5 : sous l'eau ; le bip ; le tableau ; les lettres
  h("immersion", s(4) - 0.05, 0.32, { duck: 0.4 });
  h("bulles", s(4) + 0.3, 0.3, { duck: 0.4 });
  h("bip", e.bip5, 0.34, { duck: 0.2 });
  for (const t0 of changementsTableau(d)) h("tableau", t0, 0.3, { duck: 0.3 });
  h("immersion", cut(d, 4, 19) - 0.05, 0.28, { duck: 0.4 });
  h("bulles", cut(d, 4, 19) + 0.5, 0.24, { duck: 0.5 });
  H(NUM("swell-grave"), e.cetaient5 - 0.9, 0.24, { duck: 0.5 });
  h("bulles", e.s6 + 0.4, 0.22, { duck: 0.5 });
  h("bulles", e.sur6 + 0.2, 0.2, { duck: 0.5 });
  // ---------------------------------------------------------------- S6 : la tête dehors ; la porte claque ; « Sors de là ! »
  h("remontee", e.tete6 - 0.05, 0.36, { duck: 0.3 });
  h("porte", e.porte6, 0.44, { duck: 0.15 });
  h("torche", e.porte6 + 0.3, 0.2, { duck: 0.4 });
  pas(e.porte6 + 0.35, s(6) - 0.2, 0.3, 0.09, true);
  h("coeur", e.cest6 - 0.1, 0.22, { duck: 0.5 });
  // ---------------------------------------------------------------- S7 : STING ; le chantier doré ; les soirs ; la rue ; les longueurs
  h("sting", e.s7 - 0.45, 0.46, { duck: 0.2 });
  h("dore", chantier - 0.4, 0.3, { duck: 0.45, duree: Math.min(duree(O("dore")), seul7 - chantier + 1.4) });
  for (let t0 = chantier + 0.25; t0 < seul7 - 0.4; t0 += 0.62) h("truelle", t0, 0.14, { duck: 0.55 });
  c.piste(O("nage"), 0.3, 0.5, (u) => lire([[seul7 - 0.1, 0], [seul7 + 0.15, 0.5], [rue7 - 0.15, 0.5], [rue7, 0], [nage7 - 0.1, 0], [nage7 + 0.15, 0.5], [s8 - 0.15, 0.5], [s8, 0]], u), { t0: seul7 - 0.2, periode: duree(O("nage")) - 0.02, t1: s8 + 0.1 });
  h("rue", rue7 - 0.1, 0.22, { duck: 0.5, duree: Math.max(0.3, nage7 - rue7 + 0.1) });
  pas(rue7 + 0.1, e.a7 - 0.6, 0.55, 0.07, true);
  h("porte", e.a7 - 0.35, 0.16, { duck: 0.5 });
  // ---------------------------------------------------------------- S8 : il entre ; il plonge ; sous l'eau ; les têtes ; le coussin ; « Inès ? »
  h("porte", s8 + 0.05, 0.28, { duck: 0.4 });
  pas(s8 + 0.3, e.plonge8 - 0.55, 0.42, 0.08);
  h("plongeon", e.entreeP - 0.03, 0.4, { duck: 0.3 });
  h("immersion", cut(d, 7, 11) - 0.05, 0.26, { duck: 0.4 });
  h("bulles", cut(d, 7, 11) + 0.3, 0.24, { duck: 0.5 });
  h("remontee", e.tete8 - 0.05, 0.34, { duck: 0.3 });
  h("tableau", e.touche8, 0.2, { duck: 0.4 });
  h("remontee", e.teteI8 - 0.05, 0.28, { duck: 0.4, duree: Math.min(1.8, calme1 - e.teteI8 + 0.3) });
  // ---------------------------------------------------------------- S9 : côte à côte
  c.piste(O("nage"), 0.3, 0.55, (u) => lire([[s9 - 0.1, 0], [s9 + 0.2, 0.42], [cut(d, 8, 10) - 0.1, 0.42], [cut(d, 8, 10), 0.1], [cut(d, 8, 14), 0.1], [cut(d, 8, 14) + 0.2, 0.36], [fin - 0.6, 0.3], [fin, 0]], u), { t0: s9 - 0.2, periode: duree(O("nage")) - 0.02 });
  h("immersion", cut(d, 8, 10) - 0.05, 0.22, { duck: 0.5 });
  h("bulles", cut(d, 8, 10) + 0.2, 0.2, { duck: 0.5 });
  return valides(c.sons);
}
