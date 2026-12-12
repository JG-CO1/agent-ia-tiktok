/**
 * « Règle n°9 » (fleurs) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), très discrète et toujours baissée sous la voix :
 * arpège majeur léger sur la ville de printemps, coussin mineur et cordes pour la honte et la révélation, nappe sourde et tension la nuit, cordes majeures
 * pour le vase et la fin.
 * Bruitages synthétisés (video/public/sfx/fleurs/, src/audio/synth-fleurs.ts ; aucune voix intelligible) calés sur les MOTS réels (jamais de temps fixe) :
 * « pop » à chaque éclosion de fleur (mêmes instants que l'image), fraise du dentiste, cour d'école, rires moqueurs, chapeau arraché (froissement),
 * « wouah » de la foule qui recule, tic-tac du réveil, porte qui grince, pas feutrés, CLIC des ciseaux à chaque fleur coupée, eau du vase, oiseaux.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, N, eclosion, t } from "./histoire";

const O = (n: string) => `sfx/fleurs/${n}.wav`;
const PLAFOND: Record<string, number> = { [O("wouah")]: 0.45, [O("fraise")]: 0.35, [O("grince")]: 0.4, [O("rires")]: 0.4 };

export function sonsFleurs(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const s = (k: number) => t(d, k, 0) - 0.19;
  let ip = 0;
  /** éclosion d'une fleur poussée à t0 : froissement de tige puis « pop » à l'instant exact de l'éclosion à l'image */
  const fleur = (t0: number, dur: number, vol = 0.45) => {
    H("tige", t0, vol * 0.5);
    H(`pop-${ip++ % 3}`, eclosion(t0, dur) - 0.01, vol);
  };

  // ---------------------------------------------------------------- Musique (très discrète)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  // coussin continu, niveau propre (pas NIV) : contrôle du premier rendu, 4 pauses entre deux phrases tombaient à −56/−69 dB (silence) —
  // majeur au jour, mineur de l'école à la nuit, majeur à nouveau pour le vase ; fondus croisés, jamais de trou
  c.piste(STEM("pad-majeur"), 0.85, 0.6, (x) => lire([[0, 0.72], [e.ecole - 0.5, 0.72], [e.ecole + 0.4, 0], [e.dans - 0.3, 0], [e.dans + 0.6, 0.72], [fin - 0.6, 0.8], [fin, 0.3]], x));
  c.piste(STEM("pad"), 0.85, 0.6, (x) => lire([[e.ecole - 0.5, 0], [e.ecole + 0.4, 0.72], [e.dans - 0.3, 0.72], [e.dans + 0.6, 0]], x));
  M("arpege-majeur", 0.7, [[0, 0], [0.4, 0.4], [s(2) - 0.3, 0.4], [s(2) + 0.5, 0]]);
  M("pad-majeur", 0.8, [[0, 0], [0.6, 0.3], [s(2), 0.3], [s(2) + 0.6, 0.15], [e.ecole, 0.1], [e.ecole + 0.5, 0]]);
  M("pad", 0.85, [[e.ecole - 0.5, 0], [e.ecole + 0.4, 0.35], [s(4) - 0.2, 0.45], [s(5), 0.3], [s(6), 0.25], [e.dans, 0.15], [e.dans + 0.6, 0]]);
  M("tension", 0.6, [[e.arrache - 0.6, 0], [e.arrache, 0.4], [e.surTete, 0.2], [e.jardin + 0.3, 0]]);
  M("cordes", 0.8, [[e.jardin - 0.4, 0], [e.jardin + 0.6, 0.4], [e.pourMoi + 1.2, 0.45], [s(5) + 0.4, 0.1], [s(6), 0.2], [e.pourQue, 0.35], [e.dans + 0.4, 0]]);
  M("sourd", 0.6, [[s(5) - 0.3, 0], [s(5) + 0.4, 0.3], [s(6) + 0.4, 0.25], [e.dans, 0]]);
  M("cordes-majeur", 0.8, [[e.dans - 0.3, 0], [e.dans + 0.6, 0.35], [e.porte8, 0.45], [fin - 0.6, 0.4], [fin, 0.1]]);
  M("pad-majeur", 0.85, [[e.porte8 - 0.5, 0], [e.porte8 + 0.5, 0.4], [fin - 0.6, 0.4], [fin, 0.15]]);

  // ---------------------------------------------------------------- Ambiances (boucles)
  c.piste(O("oiseaux"), 0.4, 0.35, (x) => lire([[0, 0.35], [s(1) - 0.2, 0.35], [s(1), 0], [e.eleves - 0.2, 0], [e.eleves, 0.3], [s(2) - 0.1, 0.3], [s(2), 0], [e.ecole - 0.2, 0], [e.ecole, 0.25], [s(5) - 0.2, 0.2], [s(5), 0], [e.abonne - 0.3, 0], [e.abonne + 0.4, 0.4], [fin, 0.3]], x), { periode: duree(O("oiseaux")) - 0.02 });
  c.piste(O("cour"), 0.45, 0.3, (x) => lire([[e.eleves - 0.2, 0], [e.eleves, 0.4], [e.maire - 0.2, 0.3], [e.maire + 0.6, 0.12], [s(2), 0], [e.ecole - 0.2, 0], [e.ecole, 0.35], [e.recule, 0.35], [e.recule + 0.5, 0]], x), { periode: duree(O("cour")) - 0.02 });
  c.piste(O("vent"), 0.3, 0.3, (x) => lire([[0, 0.2], [s(1) - 0.2, 0.2], [s(1), 0], [e.ici - 0.2, 0], [e.ici, 0.25], [s(2), 0], [e.jardin, 0], [e.jardin + 0.5, 0.25], [s(5), 0], [e.abonne, 0], [e.abonne + 0.5, 0.2], [fin, 0.2]], x), { periode: duree(O("vent")) - 0.02 });
  c.piste(O("tictac"), 0.35, 0.2, (x) => lire([[s(5), 0], [s(5) + 0.4, 0.25], [e.six, 0.4], [e.grince, 0.3], [e.ciseaux, 0.18], [e.s7, 0.12], [e.dans - 0.1, 0.12], [e.dans, 0]], x), { periode: duree(O("tictac")) - 0.02 });

  // ---------------------------------------------------------------- 1 La règle : la fleur du monsieur, le « pop » de la fillette
  fleur(e.mensonge + 0.1, 0.75, 0.5);
  fleur(e.pop - 0.42, 0.5, 0.55);
  // ---------------------------------------------------------------- 2 Les habitants
  H("fraise", e.s2 + 0.1, 0.3);
  H("fraise", e.ca - 0.5, 0.25, { duree: 0.6 });
  fleur(e.mal - 0.32, 0.6, 0.5);
  for (let i = 0; i < 4; i++) {
    const t0 = e.devoirs + 0.05 + i * 0.22;
    fleur(t0, 0.5, 0.4 - 0.03 * i);
    if (i % 2 === 0) H(`pop-${(i + 1) % 3}`, eclosion(t0 + 0.12, 0.45), 0.25);
  }
  H("froissement", e.haie + 0.05, 0.3);
  // ---------------------------------------------------------------- 3 La cuisine, la grille
  H("eau", e.mains + 0.1, 0.15);
  H("rires", e.jardiniere - 0.55, 0.4, { duck: 0.5 });
  for (let k = 0; k < 4; k++) H(k % 2 ? "pas-b" : "pas-a", e.ecole - 1.1 + k * 0.5, 0.16);
  // ---------------------------------------------------------------- 4 Le chapeau
  H("froissement", e.arrache - 0.05, 0.5, { duck: 0.4 });
  H("wouah", e.recule - 0.05, 0.42, { duck: 0.35 });
  for (let k = 0; k < 6; k++) H(k % 2 ? "pas-b" : "pas-a", e.recule + 0.05 + k * 0.13, 0.12);
  H("souffle", e.jardin - 0.3, 0.3);
  // ---------------------------------------------------------------- 6 La nuit
  H("grince", e.porte - 0.05, 0.38, { duck: 0.35 });
  for (let k = 0; k < 8; k++) H(k % 2 ? "pas-feutre-b" : "pas-feutre-a", e.maman - 0.3 + k * 0.55, 0.22);
  H("clic-2", e.ciseaux + 0.25, 0.2);
  // ---------------------------------------------------------------- 7 Les ciseaux
  H("clic-0", e.c1 - 0.03, 0.45, { duck: 0.5 });
  H("clic-1", e.c2 - 0.03, 0.45, { duck: 0.5 });
  H("clic-2", e.c3 - 0.03, 0.45, { duck: 0.5 });
  // ---------------------------------------------------------------- 8 Le vase
  H("eau", e.garde + 0.15, 0.3);
  H("froissement", e.porte8 + 0.5, 0.2);
  for (let k = 0; k < 8; k++) H(k % 2 ? "pas-b" : "pas-a", e.abonne - 0.2 + k * 0.62, 0.08);
  return valides(c.sons);
}
