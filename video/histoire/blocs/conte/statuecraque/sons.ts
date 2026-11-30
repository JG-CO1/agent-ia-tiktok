/**
 * « Statue qui craque » — bande son : vent nocturne et cœur lent, aiguille du craquomètre qui bondit à chaque articulation citée,
 * un craquement sec pour le doigt de Théo puis son écho très lointain, craquement de pierre de l'index (jour gris), bras qui se lève
 * par à-coups (trois craquements lourds, frottement de pierre) à l'aube, cloche, sanglots, lampe de chevet qui s'éteint puis SILENCE NET,
 * torsion de cou qui monte jusqu'au claquement, porte qui grince, pas lourds de pierre, cinq doigts qui se plient un par un, nappe de tension.
 * Tous les instants viennent des mots ou des événements : jamais de temps fixes. La voix reste prioritaire (volumes bas, impacts brefs).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { C, boucle, hit, repete, valides } from "../sonslib";

const M = (n: string) => `sfx/statuecraque/${n}.wav`;

export function sonsStatuecraque(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const ev = d.ev;
  const mot = d.mot;
  const fin = d.finNarration;
  const s: Son[] = [];

  // --- ambiances : vent nocturne (léger le jour gris, coupé au silence), cœur lent qui s'accélère vers le twist
  s.push(boucle(M("vent"), 0, ev.jour0 - 0.1, 0.14, 0.8));
  s.push(boucle(M("vent"), ev.jour0 - 0.1, ev.nuit1 - 0.1, 0.07, 0.6));
  s.push(boucle(M("vent"), ev.nuit1 - 0.1, ev.lampe1 - 0.3, 0.14, 0.6));
  s.push(boucle(M("vent"), ev.craqueCou2 + 0.2, fin + 0.3, 0.09, 1.0));
  s.push(boucle(C("drone-a"), 0, mot(1, 0), 0.1, 1.0));
  s.push(boucle(M("tension"), mot(1, 0), ev.jour0, 0.09, 1.2));
  s.push(...repete(C("coeur"), 0.3, mot(0, 27) + 0.6, 1.1, 0.12, 1.0));

  // --- scène 1 : cloche lointaine, aiguille du craquomètre (tremblement, bonds, bips), souffle de Théo
  s.push(hit(M("cloche"), 0.5, 0.16, 6.0));
  s.push(boucle(M("aiguille"), ev.polArrive - 0.1, mot(0, 27) + 0.8, 0.1, 0.2));
  for (const t of [ev.spike0, ev.spike1, ev.spike2, ev.spike3, ev.spike4]) {
    s.push(hit(M("aiguille-bond"), t - 0.03, 0.34, 0.7));
    s.push(hit(M("bip"), t + 0.05, 0.14, 0.5));
  }
  s.push(hit(M("respiration"), 0.0, 0.14, 2.0));
  s.push(hit(M("impact-pierre"), mot(0, 27) + 0.05, 0.2, 1.4));

  // --- scène 2 : le bourg endormi, sous la couverture, UN craquement sec, silence, réponse très lointaine
  s.push(hit(M("cloche"), mot(1, 0) - 0.1, 0.18, 6.0));
  s.push(hit(M("respiration"), ev.couche + 0.3, 0.14, 2.6));
  s.push(...repete(C("coeur"), mot(1, 10), mot(1, 28), 0.85, 0.16, 1.0));
  s.push(hit(M("crack-doigt"), ev.craqueDoigt - 0.02, 0.9, 0.5));
  s.push(hit(C("choc"), ev.craqueDoigt + 0.02, 0.2, 1.6));
  s.push(hit(M("crack-loin"), ev.repond - 0.03, 0.8, 2.4));
  s.push(hit(C("halo"), ev.repond + 0.2, 0.1, 3.0));

  // --- scène 3 : jour gris, chuchotements, l'index plus plié (grondement de pierre + craquement)
  s.push(boucle(C("murmure"), ev.jour0, ev.index - 0.2, 0.16, 0.8));
  s.push(boucle(C("drone-b"), ev.jour0 + 0.5, ev.nuit1, 0.1, 1.0));
  s.push(hit(M("frottement"), ev.index - 0.35, 0.22, 1.2));
  s.push(hit(M("crack-pierre"), ev.index, 0.9, 1.0));
  s.push(hit(C("choc"), ev.index + 0.05, 0.25, 1.6));

  // --- scène 4 : le poignet, l'aube qui se lève, le bras de pierre (trois craquements lourds), cloche, sanglots, « Elle apprend »
  s.push(hit(M("crack-doigt-b"), ev.craquePoignet - 0.02, 0.9, 0.5));
  s.push(hit(M("crack-pierre-b"), ev.craquePoignet + 0.1, 0.22, 0.9));
  s.push(hit(M("cloche"), ev.aube0 + 0.1, 0.22, 6.0));
  s.push(boucle(C("drone-c"), ev.aube0, ev.apprend + 0.6, 0.1, 1.0));
  s.push(hit(M("frottement"), ev.leve0 - 0.05, 0.42, 3.8));
  s.push(hit(M("crack-pierre"), ev.leve0 + 0.02, 0.92, 1.0));
  s.push(hit(M("crack-pierre-b"), ev.leve0 + 0.28, 0.85, 0.9));
  s.push(hit(M("crack-pierre"), ev.leve0 + 0.54, 1.0, 1.0));
  s.push(hit(M("impact-pierre"), ev.leve0 + 0.56, 0.35, 1.4));
  s.push(boucle(M("sanglots"), ev.larmes, ev.apprend + 0.3, 0.2, 0.5));
  s.push(hit(M("cloche"), ev.apprend - 0.05, 0.3, 6.0));
  s.push(hit(M("impact-pierre"), ev.apprend, 0.3, 1.4));

  // --- scène 5 : immobile, la lampe baisse, SILENCE NET, la torsion de cou monte jusqu'au claquement, le second craquement, le cœur
  s.push(boucle(M("tension"), ev.nuit2, ev.lampe1, 0.13, 1.0));
  s.push(boucle(C("drone-b"), ev.nuit2 + 0.5, ev.lampe1 - 0.1, 0.1, 1.0));
  s.push(hit(M("respiration"), mot(4, 5) - 0.2, 0.22, 3.0));
  s.push(hit(M("lampe-bzz"), ev.lampe0 + 0.15, 0.2, 3.0));
  s.push(hit(M("crack-cou"), ev.craqueCou - 0.8, 1.0, 1.9));
  s.push(hit(C("choc"), ev.craqueCou, 0.35, 1.6));
  s.push(hit(M("impact-pierre"), ev.craqueCou, 0.4, 1.4));
  s.push(hit(M("crack-pierre"), ev.craqueCou2 - 0.02, 0.8, 1.0));
  s.push(hit(M("crack-doigt-b"), ev.craqueCou2 - 0.02, 0.5, 0.5));
  s.push(...repete(C("coeur"), ev.craqueCou2 + 0.35, ev.retourne + 0.2, 0.62, 0.34, 1.0));

  // --- scène 6 : la porte grince, la statue dans l'encadrement, pas lourds, cinq doigts un à un, penchée sur le lit, noir
  s.push(boucle(M("tension"), ev.retourne - 0.2, fin + 0.5, 0.15, 0.8));
  s.push(boucle(C("drone-a"), ev.retourne, fin + 0.4, 0.2, 0.8));
  s.push(hit(C("grincement"), ev.porte0 - 0.05, 0.5, 3.0));
  s.push(hit(C("halo"), ev.apparait - 0.05, 0.3, 4.0));
  s.push(hit(M("impact-pierre"), ev.apparait + 0.2, 0.5, 1.4));
  for (let t = ev.entre0, k = 0; t < ev.statueB - 0.25; t += (Math.PI / 5.2) * 1, k++) s.push(hit(M("pas-pierre"), t + 0.02, 0.62, 0.9));
  s.push(hit(M("frottement"), ev.entre0, 0.3, 3.8));
  s.push(hit(M("frottement"), ev.avance, 0.4, 3.8));
  for (let i = 0; i < 5; i++) {
    s.push(hit(M(i % 2 ? "crack-pierre-b" : "crack-pierre"), ev.fing + 0.25 * i - 0.01, 0.7, 1.0));
    s.push(hit(M(i % 2 ? "crack-doigt" : "crack-doigt-b"), ev.fing + 0.25 * i, 0.5, 0.5));
  }
  s.push(hit(M("impact-pierre"), ev.fing + 1.3, 0.4, 1.4));
  s.push(hit(M("crack-cou"), ev.penche - 0.3, 0.6, 1.9));
  s.push(hit(M("cloche"), mot(5, 25), 0.18, 6.0));
  return valides(s);
}
