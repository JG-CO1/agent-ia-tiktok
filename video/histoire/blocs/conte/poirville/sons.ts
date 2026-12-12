/**
 * « Poirville » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), TRÈS discrète (nettement plus bas
 * que « bourgoui ») et toujours baissée sous les voix, avec un coussin majeur CONTINU et une ambiance légère de ville (vent doux, oiseaux) :
 * jamais de silence total. Seule respiration voulue : juste avant le twist (scène 16), les stems s'effacent ≈ 0,9 s, le coussin et l'ambiance
 * restent.
 * Bruitages synthétisés (video/public/sfx/poirville/, src/audio/synth-poirville.ts ; aucune voix intelligible) calés sur les MOTS et les
 * événements de l'histoire (jamais de temps fixe) : sirène qui monte en puissance avec les niveaux d'alarme (1 → 4), bips, roulement des
 * poires, klaxons et moteurs des scooters, sifflet, pas et course, sonnerie, fanfare, « bonk », « boing », explosion, tiroir-caisse.
 * Les sons forts sont plafonnés.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { R, f, t } from "./histoire";

const O = (n: string) => `sfx/poirville/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("sirene")]: 0.34,
  [O("sirene-longue")]: 0.36,
  [O("explosion")]: 0.46,
  [O("fanfare")]: 0.34,
  [O("bip")]: 0.26,
  [O("kaching")]: 0.34,
  [O("clameur")]: 0.32,
  [O("foule-oh")]: 0.3,
  [O("impact")]: 0.38,
  [O("klaxon")]: 0.3,
  [O("sifflet")]: 0.3,
  [O("murmure")]: 0.18,
  [O("ambiance")]: 0.4,
};

export function sonsPoirville(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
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
  const S = (s: number) => e.cuts.scene[s];
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol);
  };
  /** la sirène, répétée de t0 à t1 (niveau d'alarme → volume) */
  const sirenes = (t0: number, t1: number, vol: number, o: { duck?: number } = {}) => {
    const dur = duree(O("sirene")) - 0.3;
    for (let tp = t0; tp < t1 - 0.2; tp += dur) H("sirene", tp, vol, { duck: o.duck ?? 0.5, duree: Math.min(duree(O("sirene")), t1 - tp + 0.3), fade: 0.2 });
  };
  /** une poire-alarme qui arrive en roulant et freine à `arr` */
  const arrivee = (arr: number, vol: number) => {
    H("roule", arr - 0.8, vol);
    H("frein", arr - 0.05, vol * 0.8);
  };

  // ---------------------------------------------------------------- Musique (très discrète)
  const sil0 = f(d, 15, 12) + 0.12; // fin de « taxis »
  const sil1 = e.cetait - 0.04; // « C'était… »
  const trou = (pts: Pt[]): Pt[] => [...pts.filter(([x]) => x < sil0 - 0.3), [sil0 - 0.3, lire(pts, sil0 - 0.3)], [sil0, 0], [sil1, 0], [sil1 + 0.25, lire(pts, sil1 + 0.25)], ...pts.filter(([x]) => x > sil1 + 0.25)];
  const NIV: Pt[] = [[0, 0.24]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.65, (x) => lire(trou(pts), x), { niveau: NIV });
  // coussin continu (niveau propre) : il reste pendant la respiration d'avant le twist (un peu plus bas), jamais de trou
  c.piste(STEM("pad-majeur"), 0.85, 0.6, (x) => lire([[0, 0.6], [sil0 - 0.3, 0.6], [sil0, 0.4], [sil1, 0.4], [sil1 + 0.3, 0.62], [fin - 0.6, 0.7], [fin, 0.3]], x));
  // ambiance légère de ville (vent doux, oiseaux), en boucle, partout (un peu plus bas dans le bureau)
  c.piste(O("ambiance"), 0.4, 0.3, (x) => lire([[0, 0.55], [S(11) - 0.05, 0.55], [S(11), 0.3], [e.cuts.s13place - 0.05, 0.3], [e.cuts.s13place, 0.55], [fin - 0.4, 0.55], [fin, 0.2]], x), { periode: duree(O("ambiance")) - 0.02 });
  M("ticks", 0.8, [[0, 0.2], [S(2) - 0.2, 0.2], [S(2), 0.12], [S(6), 0.12], [S(6) + 0.3, 0.2], [S(8), 0.2], [S(8) + 0.3, 0]]);
  M("arpege-majeur", 0.7, [[0, 0.25], [S(2), 0.25], [e.alarme2 - 0.2, 0.08], [S(4), 0.22], [e.alarme4 - 0.2, 0.06], [S(6), 0.22], [S(8), 0.22], [S(8) + 0.4, 0.05], [S(9), 0.05], [S(9) + 0.4, 0]]);
  M("tension", 0.8, [[e.alarme2 - 0.3, 0], [e.alarme2, 0.18], [S(4), 0], [e.alarme4 - 0.3, 0], [e.alarme4, 0.24], [S(6), 0], [e.mais9 - 0.3, 0], [e.mais9, 0.2], [e.alarme9, 0.3], [S(11), 0.26], [e.impact, 0.36], [S(14), 0.4], [S(15), 0.22], [sil0, 0.2]]);
  M("arpege-rapide", 0.8, [[S(10) - 0.1, 0], [S(10), 0.32], [S(11) - 0.2, 0.32], [S(11), 0], [e.cuts.s13place - 0.1, 0], [e.cuts.s13place, 0.3], [S(15), 0.34], [sil0, 0.3]]);
  M("cordes-majeur", 0.7, [[sil1, 0.2], [S(17), 0.26], [e.alarme18 - 0.3, 0.26], [e.alarme18, 0.1], [e.etToi - 0.2, 0.1], [e.etToi + 0.4, 0.34], [fin - 0.5, 0.36], [fin, 0.2]]);
  M("arpege-majeur", 0.7, [[sil1, 0], [S(17), 0.22], [e.alarme18 - 0.3, 0.22], [e.alarme18, 0], [e.etToi, 0], [e.etToi + 0.4, 0.22], [fin, 0.2]]);

  // ---------------------------------------------------------------- 0-1 La règle, la correction
  H("murmure", 0.05, 0.16, { duree: 3.0 });
  H("impact", e.poire0 - 0.02, 0.2, { duck: 0.4 }); // le mégaphone qui sature : petit « bonk »
  H("murmure", S(1), 0.14, { duree: 3.0 });
  H("impact", e.non1 - 0.02, 0.24, { duck: 0.4 });
  H("foule-oh", e.recommence + 0.4, 0.16);
  // ---------------------------------------------------------------- 2 Jour 1, la boulangerie
  pas(e.jour1 - 0.1, e.bonjour2 - 0.3, 0.34, 0.12);
  H("clochette", e.jour1 + 0.15, 0.2, { duck: 0.5 });
  arrivee(e.arrivee2, 0.24);
  H("bip", e.alarme2 - 0.05, 0.18, { duck: 0.5 });
  sirenes(e.alarme2 + 0.1, S(4) - 0.2, 0.1);
  // ---------------------------------------------------------------- 3 L'agent
  pas(S(3) - 0.25, e.infraction - 0.05, 0.13, 0.15);
  H("sifflet", e.infraction - 0.12, 0.28, { duck: 0.3 });
  H("impact", e.vous3 - 0.05, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- 4 Jour 2 (plus fort)
  pas(e.jour2 - 0.1, e.bonjour4 - 0.3, 0.34, 0.12);
  H("boing", e.poire4 + 0.05, 0.22, { duck: 0.4 }); // le lapsus
  arrivee(e.arrivee4, 0.28);
  H("bip", e.alarme4 - 0.05, 0.2, { duck: 0.45 });
  H("bip", e.alarme4 + 0.85, 0.16, { duck: 0.45 });
  sirenes(e.alarme4 + 0.05, S(6) - 0.2, 0.15);
  // ---------------------------------------------------------------- 5 Les scooters
  H("moteur", S(5) - 0.3, 0.24);
  H("klaxon", e.scoot - 0.25, 0.22, { duck: 0.4 });
  H("frein", e.scoot, 0.2);
  H("frein", e.scoot + 0.12, 0.16);
  // ---------------------------------------------------------------- 6 Jour 3, le téléphone
  pas(e.jour3 - 0.1, e.allo - 0.6, 0.36, 0.1);
  H("sonnerie", e.jour3 + 0.3, 0.2, { duck: 0.5, duree: Math.max(0.3, e.allo - e.jour3 - 0.35) });
  // ---------------------------------------------------------------- 7 Le restaurant
  H("fete", e.fete7, 0.3, { duck: 0.35 });
  H("clameur", e.client + 0.05, 0.16, { duck: 0.5 });
  H("boing", e.poire7 + 0.05, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- 8 La fanfare
  H("fanfare", S(8) + 0.05, 0.3, { duck: 0.55, duree: Math.min(duree(O("fanfare")), S(9) - S(8) + 0.1), fade: 0.3 });
  // ---------------------------------------------------------------- 9 L'amende
  H("papier", e.deroule - 0.05, 0.3, { duck: 0.3 });
  H("impact", e.quarante - 0.02, 0.18, { duck: 0.5 });
  H("boing", e.serieux + 0.1, 0.2, { duck: 0.4 });
  H("bip", e.alarme9 - 0.05, 0.18, { duck: 0.45 });
  H("roule", e.arrivee9 - 0.7, 0.2);
  H("roule", e.arrivee9 - 0.5, 0.16);
  H("frein", e.arrivee9, 0.18);
  H("sifflet", e.alarme9 + 0.15, 0.2, { duck: 0.45 });
  pas(e.alarme9 - 0.35, e.alarme9 + 0.55, 0.13, 0.12);
  sirenes(e.alarme9 + 0.05, S(10) + 0.1, 0.18);
  // ---------------------------------------------------------------- 10 Jour 4, la course
  pas(S(10) + 0.05, S(11) - 0.15, 0.17, 0.15);
  for (let tp = S(10); tp < S(11) - 0.6; tp += 1.2) H("roule", tp, 0.16, { duck: 0.45 });
  sirenes(S(10) + 0.05, S(11) - 0.1, 0.18);
  H("bip", e.poursuivi - 0.05, 0.2, { duck: 0.45 });
  // ---------------------------------------------------------------- 11-12 Le bureau, le bouton
  H("sirene", S(11) + 0.2, 0.08, { duck: 0.5 }); // une sirène au loin
  H("impact", e.vous12 - 0.03, 0.26, { duck: 0.3 }); // le maire tape sur le bureau
  pas(e.sans12 - 0.1, e.poire12 - 0.05, 0.18, 0.12); // le héros recule
  H("clic", e.impact - 0.01, 0.4);
  H("verre", e.impact + 0.03, 0.26);
  H("sirene-longue", e.impact + 0.15, 0.2, { duck: 0.45, fade: 0.3, duree: Math.min(duree(O("sirene-longue")), e.boum - e.impact) });
  // ---------------------------------------------------------------- 13 POIRE MAXIMUM
  H("explosion", e.boum - 0.02, 0.46);
  H("boing", e.boum + 0.9, 0.14);
  H("sirene-longue", e.maximum - 0.1, 0.24, { duck: 0.45 });
  H("foule-oh", e.cuts.s13place + 0.25, 0.24, { duck: 0.4 });
  for (let tp = e.cuts.s13place - 0.1; tp < S(14); tp += 0.55) H("roule", tp, 0.16, { duck: 0.45 });
  H("bip", e.cuts.s13place + 0.1, 0.22, { duck: 0.45 });
  // ---------------------------------------------------------------- 14 L'invasion
  H("sirene-longue", S(14) - 0.1, 0.26, { duck: 0.45 });
  for (let tp = S(14); tp < S(15); tp += 0.5) H("roule", tp, 0.16, { duck: 0.45 });
  H("bip", e.arretez + 0.6, 0.22, { duck: 0.4 });
  // ---------------------------------------------------------------- 15 Les taxis
  for (let tp = S(15); tp < sil0 - 0.4; tp += 0.9) H("roule", tp, 0.14, { duck: 0.45 });
  H("clameur", e.adorent - 0.05, 0.24, { duck: 0.4 });
  H("klaxon", e.ils15 + 0.1, 0.24, { duck: 0.4 });
  H("klaxon", e.taxis + 0.1, 0.28, { duck: 0.3 });
  // (respiration : rien entre sil0 et sil1, sauf le coussin et l'ambiance)
  // ---------------------------------------------------------------- 16 Le twist
  H("murmure", e.cetait + 0.3, 0.14, { duree: 3.0 });
  H("kaching", t(d, 16, 4) + 0.02, 0.3, { duck: 0.35 });
  H("kaching", e.achetez + 0.05, 0.28, { duck: 0.45 });
  // ---------------------------------------------------------------- 17 Anti-Poire Express
  H("clochette", e.ouvert + 0.05, 0.26, { duck: 0.45 });
  H("kaching", e.bananes + 0.1, 0.3, { duck: 0.45 });
  H("clameur", e.que17 - 0.1, 0.16, { duck: 0.55 });
  H("kaching", e.transforme + 0.1, 0.22, { duck: 0.5 });
  H("murmure", e.il17, 0.12, { duree: 3.0 });
  H("boing", e.banane17 + 0.05, 0.24, { duck: 0.35 });
  // ---------------------------------------------------------------- 18 Enfin une ville normale… ou pas
  H("croque", e.enfin18 - 0.25, 0.3, { duck: 0.3 });
  H("boing", e.alarme18 - 0.32, 0.26, { duck: 0.3 }); // la poire jaillit du bas du cadre
  H("bip", e.alarme18 - 0.05, 0.24, { duck: 0.4 });
  H("sirene", e.alarme18 + 0.05, 0.14, { duck: 0.5, duree: Math.max(0.4, e.cuts.s18final - e.alarme18 + 0.2), fade: 0.3 });
  H("klaxon", e.cuts.s18final + 0.4, 0.16, { duck: 0.5 });
  H("murmure", e.etToi, 0.12, { duree: 3.0 });
  H("klaxon", e.etToi + 1.6, 0.12, { duck: 0.5 });
  return valides(c.sons);
}
