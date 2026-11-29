/**
 * « Le monstre à la porte » — bande son : vent froid et grillons qui s'éteignent avec les lumières, tic-tac de la comtoise qui s'arrête à
 * minuit (carillon grave), pas lourds de la visiteuse, clics de lampes et volets qui claquent, armoire qui racle le parquet, trois coups
 * sourds sur le bois, nappe de tension, souffle et murmure à peine audibles, porte qui gémit, plancher qui craque, pleurs étouffés ;
 * SILENCE NET avant le twist (tout s'arrête), puis frisson de fantôme et nappe tendre qui s'ouvre, tic-tac qui reprend dans le salon d'avant.
 * Tous les instants viennent des mots ou des événements : jamais de temps fixes. La voix reste prioritaire (volumes bas).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { C, boucle, hit, repete, valides } from "../sonslib";

const M = (n: string) => `sfx/monstreporte/${n}.wav`;
const COUP = ["coup-a", "coup-b", "coup-c"];

export function sonsMonstreporte(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const ev = d.ev;
  const mot = d.mot;
  const fin = d.finNarration;
  void m;
  const s: Son[] = [];

  // --- ambiances : vent froid tout du long (coupé net avant le twist), grillons qui s'éteignent avec les lumières
  s.push(boucle(M("vent"), 0, ev.tw0 - 0.1, 0.2, 0.8));
  s.push(boucle(C("grillons"), 0, ev.lum0 + 1.2, 0.14, 0.6));
  s.push(boucle(M("vent"), ev.porte0, ev.tw0 - 0.1, 0.12, 0.4)); // la porte ouverte : le froid entre
  s.push(boucle(M("tictac"), 0, ev.minuit - 0.02, 0.28, 0.1));
  s.push(hit(M("minuit"), ev.minuit - 0.05, 0.5, 4.2));
  s.push(boucle(M("tension"), mot(0, 12), ev.tw0 - 0.15, 0.1, 1.5)); // nappe de tension qui monte jusqu'au silence

  // --- scène 1 : la visiteuse descend la rue (pas lourds), souffle, lueur de la lanterne
  s.push(...repete(C("pas-lourd"), 0.3, 13.2, 1.0, 0.1, 0.7));
  s.push(hit(M("souffle"), 1.3, 0.14, 1.8));
  s.push(hit(M("souffle"), mot(0, 15), 0.12, 1.8));

  // --- scène 2 : lampes qui s'éteignent une à une, volets qui claquent, armoire poussée, souffle d'Inès, pas qui approchent
  for (let k = 0; k < 9; k++) s.push(hit(M("clic"), ev.lum0 + 0.1 + k * 0.17 + ((k * 7) % 3) * 0.03, 0.2 + (k % 3) * 0.04, 0.4));
  s.push(hit(M("volet"), ev.cache + 0.35, 0.34, 0.7), hit(M("volet"), ev.cache + 0.8, 0.3, 0.7));
  s.push(hit(M("armoire"), ev.arm0 - 0.05, 0.42, 1.4));
  s.push(hit(M("souffle"), ev.judas0 + 0.1, 0.12, 1.8));
  s.push(...repete(C("pas-lourd"), ev.judas0 + 0.3, ev.arrivee - 0.05, 0.95, 0.2, 0.7));
  s.push(hit(C("coeur"), ev.judas0 + 0.55, 0.22, 1.0), hit(C("coeur"), ev.judas0 + 1.25, 0.26, 1.0));

  // --- scène 3 : trois coups lents (poussière qui tombe), plancher, souffle, main tremblante sur le bois
  [ev.coup1, ev.coup2, ev.coup3].forEach((t, i) => {
    s.push(hit(M(COUP[i % 3]), t - 0.02, 0.9, 1.0));
    s.push(hit(C("choc"), t + 0.02, 0.22, 2.2));
  });
  s.push(hit(M("plancher"), ev.coup1 + 0.4, 0.2, 0.9));
  s.push(hit(M("souffle"), mot(2, 3) + 0.3, 0.16, 1.8), hit(M("souffle"), mot(2, 11), 0.14, 1.8));
  s.push(hit(M("plancher"), mot(2, 14) + 0.2, 0.14, 0.9));
  s.push(hit(M("souffle"), ev.main0 - 0.1, 0.18, 1.8));

  // --- scène 4 : deux coups, la brume qui court (accéléré), pas qui s'éloignent, murmure, souffle
  s.push(hit(M(COUP[1]), ev.coupB1 - 0.02, 0.8, 1.0), hit(M(COUP[2]), ev.coupB2 - 0.02, 0.8, 1.0));
  s.push(boucle(M("vent"), ev.attend0 - 0.1, ev.attend1 + 0.2, 0.22, 0.2));
  s.push(...repete(C("pas-lourd"), ev.repart0 + 0.3, ev.repart0 + 1.4, 0.7, 0.14, 0.6));
  s.push(hit(M("murmure"), ev.murmure - 0.05, 0.3, 1.8));
  s.push(hit(M("souffle"), ev.murmure + 0.5, 0.14, 1.8));
  s.push(...repete(C("pas-lourd"), ev.murmure + 1.0, ev.murmure + 2.0, 0.6, 0.14, 0.6));
  s.push(hit(C("coeur"), mot(3, 13) + 0.1, 0.22, 1.0), hit(C("coeur"), mot(3, 13) + 0.85, 0.26, 1.0));

  // --- scène 5 : armoire poussée, porte qui gémit, pas lourds, plancher, pleurs étouffés, chaise
  s.push(hit(M("armoire"), ev.desarm0 - 0.05, 0.45, 1.4));
  s.push(hit(M("porte"), ev.porte0 - 0.05, 0.5, 1.8));
  s.push(hit(C("choc"), ev.porte0 + 0.7, 0.2, 2.2));
  s.push(hit(C("pas-lourd"), ev.entre0 + 0.2, 0.3, 0.7), hit(C("pas-lourd"), ev.entre0 + 0.75, 0.28, 0.7));
  s.push(hit(M("plancher"), ev.entre0 + 0.5, 0.2, 0.9));
  s.push(...repete(C("pas-lourd"), ev.assoit0 - 0.1, ev.assoit0 + 0.7, 0.4, 0.2, 0.6));
  s.push(hit(M("pleurs"), ev.larmes - 0.15, 0.2, 3.6));
  s.push(hit(M("plancher"), ev.assoit0 + 0.7, 0.22, 0.9));
  s.push(hit(M("pleurs"), ev.parle1 - 0.1, 0.14, 3.6));
  s.push(boucle(M("tension"), ev.assoit0, ev.tw0 - 0.15, 0.08, 1.0));

  // --- scène 6 : SILENCE NET (plus de vent, de tension, de tic-tac) ; frisson de fantôme ; nappe tendre qui s'ouvre ; le tic-tac reprend
  s.push(hit(M("fantome"), ev.ghostP0 - 0.1, 0.36, 2.4));
  s.push(hit(M("fantome"), ev.ghostI0 - 0.05, 0.3, 2.4));
  s.push(boucle(M("tendre"), ev.avant0 - 0.2, fin + 0.15, 0.28, 1.0));
  s.push(hit(C("carillon"), ev.avant0, 0.24, 3.4));
  s.push(boucle(M("tictac"), ev.avant0 + 0.4, fin + 0.1, 0.18, 0.5));
  s.push(hit(C("halo"), ev.monstre, 0.2, 4.0));
  s.push(hit(C("carillon"), ev.fantomes, 0.2, 3.4));
  s.push(hit(C("halo"), ev.toi, 0.2, 4.0));
  return valides(s);
}
