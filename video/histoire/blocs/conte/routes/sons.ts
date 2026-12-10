/**
 * « Règle n°7 » (routes) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts) orchestrée pour cette histoire, sans chanson ni paroles,
 * + bruitages synthétisés (src/audio/synth-routes.ts). Tous les instants viennent des événements de l'histoire, eux-mêmes calés sur les MOTS de la voix ;
 * la musique reste sous la voix (ducking).
 *
 * Plan sonore :
 *   1   la règle : vague de flèches qui pivotent (claquements de bois), cloche de l'école, pad sombre
 *   2   chacun son chemin : arpège, murmure de la ville, clapotis du canal, les flèches du poteau qui tournent
 *   3   désobéir : le souvenir de l'école (thème doux), retour au présent, ses pas
 *   4   le vieil homme (canne, coup sourd), la dame
 *   5   la ville se défait : tension, basse, flèches affolées, boutique qui s'efface puis s'effrite, trois planches qui basculent, course
 *   6   la rue d'enfance : tout se coupe, la lumière dorée se lève (majeur), la craie qui trace, accord ému
 *   7   les détours : souvenir (cordes et arpège majeurs), craie, canal
 *   8   lâcher le mur : cordes, flèches qui se redressent, pas lumineux, la silhouette qui se fond
 *   9   l'appel : tic-tac léger, cloche, note finale.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, valides, type Pt } from "../numbers";
import { clacs, coupe, instantsBascule, tChuteBoutique } from "./histoire";

const O = (n: string) => `sfx/routes/${n}.wav`;

export function sonsRoutes(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];
  const tFinMus = d.fin - 0.5;
  const tFinNarr = d.finNarration;
  const sv1a = coupe(ev.jeveux);
  const sv1b = coupe(ev.dans);
  const sv2a = coupe(ev.non);
  const sv2b = coupe(ev.s7);

  // ---------------------------------------------------------------- Ambiances
  c.piste(O("vent-soir"), G, 0.55, [
    [0, 0.14], [ev.s1, 0.12], [sv1a, 0.1], [sv1a + 0.2, 0.03], [sv1b, 0.03], [sv1b + 0.3, 0.12], [ev.s4, 0.16], [ev.cours, 0.2], [ev.soudain, 0.2], [ev.soudain + 0.4, 0.05],
    [sv2a, 0.04], [sv2b, 0.04], [ev.cette, 0.06], [ev.s8, 0.1], [tFinMus, 0.08], [d.fin, 0],
  ], { periode: 8 });
  c.piste(NUM("murmure"), G, 0.55, [[0, 0.1], [ev.s1, 0.12], [ev.voisine, 0.06], [ev.etsi, 0.1], [ev.s2, 0.05], [sv1a, 0.0], [sv1b + 0.2, 0.0], [ev.s3, 0.07], [ev.s4, 0.04], [ev.deuxieme, 0.0], [d.fin, 0]], { periode: 8 });
  c.piste(O("canal"), G, 0.55, [
    [0, 0], [ev.voisine - 0.3, 0], [ev.voisine + 0.1, 0.32], [ev.etsi - 0.1, 0.32], [ev.etsi + 0.3, 0.0],
    [coupe(ev.pour) - 0.05, 0], [coupe(ev.pour) + 0.1, 0.26], [coupe(ev.dure) - 0.05, 0.26], [coupe(ev.dure) + 0.1, 0.0],
    [coupe(ev.longtemps) - 0.05, 0], [coupe(ev.longtemps) + 0.1, 0.26], [sv2b - 0.05, 0.26], [sv2b + 0.2, 0.0],
    [ev.et - 0.4, 0], [ev.et + 0.8, 0.14], [tFinMus, 0.12], [d.fin, 0],
  ], { periode: 8 });

  // ---------------------------------------------------------------- Musique (stems)
  c.piste(STEM("pad"), G, 0.4, [
    [0, 0], [0.4, 0.3], [sv1a - 0.1, 0.3], [sv1a + 0.3, 0.1], [sv1b, 0.1], [sv1b + 0.4, 0.3], [ev.s4, 0.3], [ev.soudain - 0.25, 0.3], [ev.soudain - 0.05, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("arpege"), G, 0.6, [
    [0, 0], [ev.cest - 0.2, 0], [ev.s1, 0.2], [ev.etsi, 0.24], [ev.s2 - 0.1, 0.2], [ev.s2 + 0.5, 0.0], [ev.s3 - 0.2, 0], [ev.s3 + 0.4, 0.16], [ev.s4 - 0.1, 0.18], [ev.s4 + 0.5, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("theme"), G, 0.35, [
    [0, 0], [sv1a - 0.1, 0], [sv1a + 0.3, 0.34], [sv1b - 0.1, 0.34], [sv1b + 0.5, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [
    [0, 0], [ev.vieil - 0.2, 0], [ev.attrape, 0.18], [ev.s4, 0.24], [ev.cours, 0.3], [ev.soudain - 0.1, 0.3], [ev.soudain + 0.02, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("tension"), G, 0.45, [
    [0, 0], [ev.reviens, 0], [ev.tournent, 0.2], [ev.s2, 0.0], [ev.aiment - 0.3, 0], [ev.s4, 0.2], [ev.pivotent, 0.3], [ev.efface, 0.34], [ev.trop, 0.42], [ev.soudain - 0.1, 0.45], [ev.soudain + 0.02, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("arpege-rapide"), G, 0.6, [
    [0, 0], [ev.deuxieme - 0.2, 0], [ev.boutique, 0.22], [ev.lesp, 0.3], [ev.cours, 0.36], [ev.soudain - 0.1, 0.36], [ev.soudain + 0.02, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  // la rue d'enfance : l'harmonie devient majeure
  c.piste(STEM("pad-majeur"), G, 0.4, [
    [0, 0], [ev.soudain, 0], [ev.elle + 0.5, 0.34], [ev.s6, 0.3], [sv2a, 0.32], [ev.s7, 0.3], [ev.s8, 0.32], [tFinNarr, 0.3], [tFinMus, 0.08], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes"), G, 0.5, [
    [0, 0], [ev.mais - 0.2, 0], [ev.traits, 0.26], [ev.traces, 0.32], [ev.regle7, 0.3], [sv2a - 0.1, 0.24], [sv2a + 0.3, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [
    [0, 0], [sv2a - 0.1, 0], [sv2a + 0.5, 0.36], [sv2b, 0.4], [ev.elle8, 0.26], [ev.grandir, 0.3], [ev.cette, 0.42], [ev.detours, 0.5], [ev.s8 + 0.4, 0.4], [ev.toi, 0.42], [tFinNarr, 0.4], [tFinMus, 0.06], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), G, 0.6, [
    [0, 0], [sv2a, 0], [sv2a + 0.4, 0.3], [sv2b - 0.1, 0.3], [sv2b + 0.4, 0.0], [ev.cette - 0.2, 0], [ev.rue8 + 0.3, 0.32], [ev.s8 - 0.1, 0.34], [ev.s8 + 0.4, 0.22], [ev.et, 0.2], [tFinNarr - 0.5, 0.14], [tFinMus, 0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [[0, 0], [ev.abonne, 0], [ev.abonne + 0.3, 0.2], [ev.demain + 0.2, 0.2], [ev.demain + 0.8, 0.0], [d.fin, 0]], { niveau: NIV });

  // ---------------------------------------------------------------- Les flèches qui pivotent (claquements calés sur l'image)
  H(O("vague"), 0.14, 0.3, { duck: 0.4 });
  H(NUM("coup-basse"), 0.02, 0.2, { duck: 0.4 });
  H(O("vague"), ev.deux + 0.05, 0.22, { duck: 0.45 });
  clacs(ev).forEach(([t, f], k) => H(O(`pivot-${"abc"[k % 3]}`), t - 0.2, Math.min(0.3, 0.08 + 0.2 * f), { duck: 0.5 }));
  H(O("cloche-loin"), ev.cest - 0.1, 0.22, { duck: 0.45, fade: 1.2 });

  // ---------------------------------------------------------------- Pas du narrateur (pavés)
  const pas = (t0: number, t1: number, vol: number, dt: number) => {
    for (let k = 0, t = t0; t < t1; k++, t += dt) H(NUM(`pas-pierre-${k % 2 ? "b" : "a"}`), t, vol, { duck: 0.55 });
  };
  pas(ev.toujours + 0.25, ev.s3 - 0.1, 0.14, 0.42);
  pas(ev.s3, ev.attrape, 0.14, 0.4);
  pas(ev.je4 + 0.2, ev.s4 - 0.1, 0.16, 0.4);
  pas(ev.s4, ev.fleches - 0.2, 0.14, 0.42);
  pas(ev.deuxieme, ev.boutique, 0.14, 0.42);
  pas(ev.lesp, ev.je5 - 0.2, 0.13, 0.44);
  pas(ev.je5, ev.elle - 0.1, 0.22, 0.2);
  pas(ev.la6 + 0.3, ev.mais - 0.1, 0.1, 0.55);
  pas(ev.besoin + 0.25, ev.marche - 0.1, 0.1, 0.5);

  // ---------------------------------------------------------------- Scène 4 : le vieil homme
  H(NUM("toc"), ev.vieil + 0.15, 0.16, { duck: 0.5 });
  H(NUM("toc"), ev.vieil + 0.5, 0.14, { duck: 0.5 });
  H(NUM("coup-basse"), ev.attrape - 0.04, 0.2, { duck: 0.45 });

  // ---------------------------------------------------------------- Scène 5 : la ville se défait
  H(NUM("swell-grave"), ev.carrefour - 0.3, 0.2, { duck: 0.5, fade: 1.2, duree: 3.2 });
  H(O("efface"), ev.efface - 0.12, 0.34, { duck: 0.4 });
  H(O("effrite"), tChuteBoutique(ev) - 0.05, 0.4, { duck: 0.4 });
  instantsBascule(ev).forEach((t, i) => {
    H(O(`bascule-${i % 2 ? "b" : "a"}`), t - 0.12, 0.4, { duck: 0.35 });
    H(NUM("coup-basse"), t + 0.1, 0.16 + 0.04 * i, { duck: 0.4 });
  });
  H(NUM("souffle"), ev.je5 - 0.2, 0.2, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 6 : la rue d'enfance
  H(O("lumiere"), ev.soudain - 0.12, 0.42, { duck: 0.35, fade: 1.5 });
  H(O("craie-a"), ev.des6 - 0.05, 0.26, { duck: 0.45 });
  H(O("craie-b"), ev.dizaines - 0.2, 0.24, { duck: 0.45 });
  H(O("craie-a"), ev.tous - 0.1, 0.18, { duck: 0.45 });
  H(O("accord-emu"), ev.traces - 0.1, 0.34, { duck: 0.35, fade: 1.6 });

  // ---------------------------------------------------------------- Souvenirs
  H(O("souvenir"), sv1a - 0.12, 0.34, { duck: 0.4 });
  H(O("cloche-loin"), sv1a + 0.25, 0.16, { duck: 0.5, fade: 1.0, duree: 3.0 });
  H(NUM("souffle"), sv1b - 0.3, 0.14, { duck: 0.5 });
  H(O("souvenir"), sv2a - 0.12, 0.36, { duck: 0.4 });
  H(O("craie-b"), sv2a + 0.1, 0.22, { duck: 0.45, duree: 1.1, fade: 0.2 });
  H(NUM("souffle"), sv2b - 0.3, 0.14, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 8 : il lâche le mur, le chemin neuf
  H(O("pas-lumiere-c"), ev.grandir + 0.3, 0.2, { duck: 0.45 });
  [0.0, 0.3, 0.55, 0.85].forEach((dt, k) => H(O(`pivot-${"bca"[k % 3]}`), ev.cette + dt - 0.1, 0.16, { duck: 0.5 }));
  for (let k = 0, t = ev.marche + 0.1; t < ev.s8 - 0.1; k++, t += 0.5) H(O(`pas-lumiere-${"ab"[k % 2]}`), t, 0.12 + 0.1 * (t > ev.detours ? 1 : 0), { duck: 0.5 });
  H(O("fonte"), ev.detours - 0.1, 0.4, { duck: 0.35, fade: 1.2 });

  // ---------------------------------------------------------------- Scène 9 : l'appel, la question
  for (let k = 0, t = ev.s8 + 0.2; t < tFinNarr; k++, t += 0.52) H(O(`pas-lumiere-${"abc"[k % 3]}`), t, 0.1, { duck: 0.6 });
  H(O("cloche-loin"), ev.huit + 0.1, 0.18, { duck: 0.5, fade: 1.2 });
  H(O("note-finale"), ev.fois + 0.35, 0.4, { duck: 0.3, fade: 1.5 });

  return valides(c.sons);
}
