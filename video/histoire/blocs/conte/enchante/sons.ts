/**
 * « Règle n°5 » — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, boucle de 626 images) orchestrée pour cette histoire, sans chanson
 * ni paroles, + bruitages synthétisés discrets (src/audio/synth-enchante.ts). Tous les instants viennent des événements de l'histoire, eux-mêmes calés sur les MOTS
 * de la voix (jamais de temps fixes) ; la musique reste sous la voix (ducking sur la présence des mots).
 *
 * Plan sonore :
 *   1-2 la place un matin : arpège majeur, rumeur joyeuse, claquements doux des poignées de main, clochette de la boulangerie
 *   3   le retour de Hugo : pas, la musique se tend, souvenir du vélo (sonnette, roue libre)
 *   4   le cri : tension, puis le gel (souffle grave) et le silence total
 *   5-6 le banc : thème doux et cordes, foulard, souvenir doré (cordes, pad)
 *   7   la présentation : cordes majeures, la lettre et la pile
 *   8   chaque matin : oiseaux, pad majeur, étincelles
 *   9   l'appel : la place entière se serre la main, carillon, accord doré, dernière note.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, valides, type Pt } from "../numbers";
import { planDe } from "./histoire";

const O = (n: string) => `sfx/enchante/${n}.wav`;

export function sonsEnchante(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];
  const tFinMus = d.fin - 0.5;
  const tFinNarr = d.finNarration;
  const tS = ev.silence;
  const tR = planDe(ev).tReprise;

  // ---------------------------------------------------------------- Ambiances
  // la rumeur joyeuse de la place : scènes 1-2, retour de Hugo, jusqu'au gel, puis la reprise de la scène 9
  c.piste(O("foule"), G, 0.55, [
    [0, 0], [0.4, 0.3], [ev.s3 - 0.3, 0.3], [ev.s3 + 0.5, 0.18], [tS - 0.2, 0.2], [tS + 0.1, 0],
    [tR - 0.2, 0], [tR + 0.4, 0.22], [ev.toi, 0.3], [ev.mere9, 0.12], [tFinMus - 1.0, 0.0], [d.fin, 0],
  ], { periode: 8 });
  // les oiseaux du matin : le banc, puis le matin d'après
  c.piste(O("oiseaux"), G, 0.55, [
    [0, 0], [ev.s5 - 0.1, 0], [ev.s5 + 0.5, 0.2], [ev.s6 - 0.2, 0.2], [ev.s6 + 0.3, 0],
    [ev.s7 - 0.1, 0], [ev.s7 + 0.5, 0.18], [ev.s8 + 0.4, 0.26], [ev.s9 - 0.1, 0.2], [ev.s9 + 0.5, 0], [d.fin, 0],
  ], { periode: 8 });
  // le vent, juste après le gel
  c.piste(NUM("vent"), G, 0.55, [[0, 0], [tS + 0.1, 0], [tS + 0.6, 0.1], [ev.elle4, 0.1], [ev.s5, 0], [d.fin, 0]], { periode: 5 });

  // ---------------------------------------------------------------- Musique (stems)
  c.piste(STEM("arpege-majeur"), G, 0.6, [
    [0, 0], [0.03, 0.5], [ev.s3 - 0.2, 0.5], [ev.s3 + 0.5, 0.0],
    [ev.si, 0.0], [ev.presente6, 0.3], [ev.s7 - 0.1, 0.3], [ev.s7 + 0.4, 0.0],
    [ev.s8 + 0.3, 0.0], [ev.chaque8, 0.3], [ev.s9 - 0.1, 0.3], [ev.s9 + 0.2, 0.5], [ev.mere9, 0.5], [tFinNarr - 0.5, 0.2], [tFinMus, 0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("arpege-rapide"), G, 0.6, [[0, 0], [ev.tout - 0.2, 0], [ev.tout + 0.1, 0.3], [ev.s3 - 0.2, 0.3], [ev.s3 + 0.4, 0], [ev.abonne, 0], [ev.abonne + 0.3, 0.35], [ev.toi - 0.2, 0.35], [ev.toi + 0.4, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [[0, 0], [ev.boulanger, 0], [ev.boulanger + 0.4, 0.28], [ev.s3 - 0.2, 0.28], [ev.s3 + 0.3, 0], [tR, 0], [tR + 0.4, 0.28], [ev.toi, 0.28], [ev.toi + 0.5, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("pad-majeur"), G, 0.4, [
    [0, 0], [0.3, 0.32], [ev.s3 - 0.1, 0.3], [ev.s3 + 0.6, 0.0],
    [ev.si, 0.0], [ev.si + 0.8, 0.3], [ev.s7, 0.3], [ev.s7 + 0.6, 0.0],
    [ev.s8, 0.0], [ev.s8 + 1.0, 0.35], [ev.s9 - 0.2, 0.35], [ev.s9 + 0.6, 0.0],
    [ev.toi, 0.0], [ev.mere9 - 0.5, 0.4], [tFinNarr, 0.4], [tFinMus, 0.1], [d.fin, 0],
  ], { niveau: NIV });
  // la gêne de Hugo, le cri : le pad mineur, puis la tension, puis le vide
  c.piste(STEM("pad"), G, 0.4, [
    [0, 0], [ev.s3 + 0.6, 0], [ev.s3 + 1.4, 0.35], [ev.s4 - 0.2, 0.35], [ev.alors, 0.35], [ev.crie, 0.0],
    [tS + 0.3, 0.0], [ev.odile4, 0.0], [ev.murmure, 0.3], [ev.s5, 0.3], [ev.s5 + 0.6, 0.3], [ev.pardon, 0.3], [ev.maman5 + 0.2, 0.0],
    [ev.s6, 0.0], [ev.s6 + 0.6, 0.3], [ev.pleurait - 0.2, 0.3], [ev.si - 0.2, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [ev.s3 + 0.8, 0], [ev.s3 + 1.6, 0.25], [ev.s4, 0.25], [ev.crie, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("tension"), G, 0.45, [[0, 0], [ev.alors - 0.2, 0], [ev.craque, 0.3], [ev.crie, 0.4], [ev.arretez, 0.45], [tS - 0.1, 0.4], [tS + 0.05, 0.0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("theme"), G, 0.35, [
    [0, 0], [ev.s5 + 0.2, 0], [ev.banc, 0.3], [ev.genee, 0.35], [ev.s6 - 0.1, 0.3], [ev.s6 + 0.4, 0.0],
    [ev.s7, 0.0], [ev.je7 + 0.6, 0.3], [ev.sourit7, 0.4], [ev.parti, 0.4], [ev.lettres, 0.35], [ev.s8 - 0.1, 0.3], [ev.s8 + 0.5, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes"), G, 0.5, [
    [0, 0], [ev.s6 + 0.3, 0], [ev.pleurait - 0.4, 0.35], [ev.visage, 0.45], [ev.si - 0.1, 0.4], [ev.presente6, 0.0],
    [ev.s7 + 5.0, 0.0], [ev.ecrit, 0.3], [ev.sac, 0.4], [ev.miennes, 0.4], [ev.s8 - 0.1, 0.3], [ev.s8 + 0.4, 0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [
    [0, 0], [ev.enchante7 - 0.2, 0], [ev.enchante7 + 0.5, 0.35], [ev.hugo, 0.4], [ev.parti - 0.2, 0.0],
    [ev.s8 + 0.4, 0.0], [ev.retombe - 0.3, 0.3], [ev.fils8, 0.4], [ev.s9 - 0.1, 0.2], [ev.s9 + 0.4, 0.0],
    [ev.mere9 - 0.6, 0.0], [ev.mere9 + 0.2, 0.45], [tFinNarr, 0.4], [tFinMus, 0.06], [d.fin, 0],
  ], { niveau: NIV });

  // ---------------------------------------------------------------- Poignées de main (planning de l'histoire), un claquement doux par paire
  const vus = new Set<string>();
  const segs = planDe(ev).segs;
  let nPo = 0;
  Object.entries(segs).forEach(([id, l]) => {
    l.forEach((s) => {
      if (!s.avec || id > s.avec) return;
      const cle = `${id}|${s.avec}|${Math.round(s.tp * 10)}`;
      if (vus.has(cle)) return;
      vus.add(cle);
      if (s.fige !== undefined && s.tp > s.fige) return;
      const gros = id === "gilbert" || id === "odile" || id === "maire" || id === "facteur";
      H(O(nPo++ % 2 ? "poignee-a" : "poignee-b"), s.tp, gros ? 0.1 : 0.05, { duck: 0.6 });
    });
  });
  // la poignée de main de Hugo et maman, la pile de lettres
  H(O("poignee-a"), ev.enchante7 + 0.1, 0.12, { duck: 0.5 });
  H(O("poignee-b"), ev.je8 + 1.2, 0.1, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 1-2 : la boulangerie
  H(O("clochette"), ev.boulanger - 0.1, 0.12, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 3 : Hugo rentre, le vélo du souvenir
  const pasRange = (t0: number, t1: number, vol: number, dt = 0.38) => {
    for (let k = 0, t = t0; t < t1; k++, t += dt) H(O(k % 2 ? "pas-b" : "pas-a"), t, vol, { duck: 0.55 });
  };
  pasRange(ev.s3 + 0.2, ev.tend3 + 0.5, 0.08);
  H(O("sonnette"), ev.velo + 0.1, 0.14, { duck: 0.5 });
  H(O("roue-libre"), ev.velo + 0.9, 0.14, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 4 : le cri, le gel, le silence
  pasRange(ev.alors, ev.milieu + 0.6, 0.07, 0.3);
  H(O("gel"), tS - 0.05, 0.34, { duck: 0.3, fade: 1.0, duree: 3.2 });
  pasRange(ev.odile4 + 0.3, ev.murmure + 1.2, 0.05, 0.4);

  // ---------------------------------------------------------------- Scène 5 : le banc, le foulard
  pasRange(ev.s5 + 0.2, ev.banc, 0.07, 0.4);
  H(O("froissement"), ev.plie - 0.05, 0.1, { duck: 0.5 });
  H(O("froissement"), ev.foulard - 0.2, 0.09, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 6 : Gilbert emmène Hugo, le souvenir doré
  pasRange(ev.s6, ev.partM + 0.8, 0.06, 0.42);
  H(O("note-or"), ev.pleurait - 0.2, 0.09, { duck: 0.45, fade: 1.4, duree: 4.0 });
  H(O("etincelle"), ev.si + 0.1, 0.1, { duck: 0.45 });

  // ---------------------------------------------------------------- Scène 7 : il s'assoit, les lettres
  pasRange(ev.s7, ev.assieds + 1.0, 0.07, 0.4);
  H(O("papier"), ev.sort - 0.1, 0.14, { duck: 0.5 });
  H(O("pile"), ev.pile + 0.05, 0.16, { duck: 0.45 });
  H(O("froissement"), ev.lettres - 0.05, 0.1, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 8 : chaque matin
  H(O("papier"), ev.relit - 0.1, 0.12, { duck: 0.5 });
  pasRange(ev.chaque8, ev.je8 + 0.2, 0.07, 0.4);
  H(O("etincelle"), ev.retombe - 0.1, 0.12, { duck: 0.45 });
  H(O("note-or"), ev.fils8 - 0.1, 0.1, { duck: 0.4, fade: 1.4, duree: 4.0 });

  // ---------------------------------------------------------------- Scène 9 : l'horloge, l'appel
  H(O("carillon"), ev.demain - 0.1, 0.18, { duck: 0.4, fade: 1.5, duree: 4.5 });
  H(O("accord-or"), ev.mere9 + 0.1, 0.28, { duck: 0.4, fade: 1.8, duree: Math.max(4, d.fin - ev.mere9 - 0.5) });
  H(O("note-or"), ev.presenterais - 0.2, 0.16, { duck: 0.45, fade: 1.6, duree: 5.0 });
  H(O("note-or-haute"), ev.matin9 - 0.1, 0.1, { duck: 0.45, fade: 1.8, duree: Math.max(3, d.fin - ev.matin9) });
  void tFinNarr;

  return valides(c.sons);
}
