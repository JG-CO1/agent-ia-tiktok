/**
 * « Bébés de l'horloge » — bande son : boîte à musique lente et un peu fausse, souffles de nouveau-nés, veilleuse qui grésille, tic-tac qui se
 * désynchronise puis tourne à l'envers (carillon qui se défait, rembobinage emballé), fauteuil à bascule d'Odette et étincelles dorées,
 * tintement des lunettes cassées, vagissement unique et lointain, SILENCE NET à l'arrêt de l'horloge, cloche grave, oiseaux de l'aube,
 * boîte à musique juste. Tous les instants viennent des mots ou des événements. La voix reste prioritaire (volumes bas, impacts brefs).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { C, boucle, hit, repete, valides } from "../sonslib";

const M = (n: string) => `sfx/bebeshorloge/${n}.wav`;

export function sonsBebeshorloge(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const ev = d.ev;
  const mot = d.mot;
  const fin = d.finNarration;
  const s: Son[] = [];

  // --- fond : nappe grave sous tout, boîte à musique fausse (puis juste à l'aube), veilleuse de la salle
  s.push(boucle(C("drone-a"), 0, ev.aube0, 0.1, 1.2));
  s.push(boucle(M("boite-musique"), 0.2, mot(3, 0) - 0.2, 0.1, 1.2));
  s.push(boucle(M("veilleuse"), 0, mot(2, 0) - 0.2, 0.05, 1.0));
  s.push(boucle(M("veilleuse"), mot(4, 0) - 0.2, ev.zero - 0.4, 0.045, 1.0));
  s.push(boucle(M("boite-musique"), mot(4, 0), ev.zero - 0.5, 0.075, 1.5));

  // --- scène 1 : souffles, cloche, le cadran, yeux qui s'ouvrent tous ensemble
  s.push(hit(M("cloche"), 0.3, 0.14, 6.0));
  s.push(hit(M("souffle-bebe"), 0.6, 0.12, 3.0));
  s.push(hit(M("souffle-bebe"), 2.4, 0.1, 3.0));
  s.push(...repete(M("tic"), mot(0, 10), mot(0, 19), 0.5, 0.12, 0.4));
  s.push(hit(M("carillon-defait"), mot(0, 16) - 0.05, 0.1, 3.4));
  s.push(hit(C("halo"), ev.yeux - 0.04, 0.22, 3.0));
  s.push(hit(M("tintement-verre"), ev.yeux, 0.1, 1.6));

  // --- scène 2 : pas de couloir, silence des bébés, marque rouge, tic-tac qui se désynchronise
  s.push(...repete(M("pas-carrelage"), ev.arrive + 0.1, ev.arrive + 5.2, 0.46, 0.16, 0.5));
  s.push(...repete(M("pas-carrelage"), ev.arrive + 5.9, ev.arrive + 9.2, 0.45, 0.14, 0.5));
  s.push(hit(M("souffle-bebe"), mot(1, 11), 0.12, 3.0));
  s.push(hit(M("souffle-bebe"), mot(1, 15), 0.1, 3.0));
  s.push(boucle(M("tictac-desync"), mot(1, 19) - 0.2, mot(2, 0) + 1.0, 0.1, 0.8));
  s.push(hit(M("vagissement"), mot(1, 23) + 0.35, 0.11, 2.6));

  // --- scène 3 : Odette s'efface (bascule + étincelles), maisons vides, objets des anciens (tintements)
  s.push(hit(M("bascule"), mot(2, 4) - 0.1, 0.16, 2.4));
  s.push(hit(M("etincelles"), ev.efface0 - 0.05, 0.2, 2.4));
  s.push(hit(M("bascule"), ev.efface1 + 0.6, 0.15, 2.4));
  s.push(hit(M("vapeur"), mot(2, 4), 0.06, 3.0));
  s.push(hit(M("bascule"), mot(2, 12) + 0.3, 0.12, 2.4));
  s.push(hit(M("tintement-verre"), mot(2, 16), 0.12, 1.6));
  s.push(hit(M("tic"), mot(2, 19), 0.1, 0.4));
  s.push(hit(M("tintement-verre"), mot(2, 22), 0.1, 1.6));
  s.push(hit(M("souffle-bebe"), mot(2, 23), 0.1, 3.0));

  // --- scène 4 : l'horloge de la mairie recule : tic-tac qui se renverse, carillon qui se défait, cloche grave
  s.push(hit(M("cloche"), mot(3, 3) - 0.1, 0.16, 6.0));
  s.push(hit(M("tic"), ev.recule0 - 0.25, 0.14, 0.4));
  s.push(boucle(M("tictac-envers"), ev.recule0, ev.zero - 0.04, 0.11, 0.6));
  s.push(hit(M("carillon-defait"), ev.recule0 + 0.1, 0.14, 3.4));
  s.push(hit(M("carillon-defait"), ev.annee0 + 0.2, 0.1, 3.4));

  // --- scène 5 : le berceau treize, le poing sur le doigt, les lunettes
  s.push(hit(M("souffle-bebe"), mot(4, 7), 0.12, 3.0));
  s.push(hit(C("halo"), ev.grab - 0.05, 0.14, 3.0));
  s.push(hit(M("tintement-verre"), ev.lunettes, 0.16, 1.6));
  s.push(hit(M("tic"), mot(4, 24), 0.1, 0.4));

  // --- scène 6 : le murmure, le souvenir, les anciens qui rembobinent, le tic-tac emballé
  s.push(hit(M("tintement-verre"), ev.parle0 - 0.1, 0.1, 1.6));
  s.push(hit(M("chuchotement"), ev.parle0 - 0.6, 0.06, 2.4));
  s.push(hit(C("halo"), mot(5, 10) - 0.04, 0.16, 3.0));
  s.push(hit(M("vapeur"), mot(5, 10), 0.07, 3.0));
  s.push(hit(M("cloche"), ev.anciens0, 0.14, 6.0));
  s.push(boucle(C("drone-b"), ev.anciens0, ev.zero - 0.2, 0.12, 0.6));
  s.push(hit(M("rembobine"), ev.rembobine0 - 0.1, 0.22, 4.0));
  s.push(hit(M("carillon-defait"), ev.rembobine0 + 1.1, 0.16, 3.4));
  s.push(hit(M("rembobine"), mot(5, 25) - 0.2, 0.2, 4.0));

  // --- scène 7 : l'horloge s'arrête sur zéro (silence net), l'aube, le sourire, la boîte à musique juste, le dernier plan
  s.push(hit(M("arret-horloge"), ev.zero - 0.02, 0.5, 2.5));
  s.push(hit(M("cloche"), ev.zero + 0.1, 0.2, 6.0));
  s.push(boucle(M("oiseaux"), ev.zero + 1.0, fin + 0.2, 0.07, 1.5));
  s.push(boucle(M("boite-musique-juste"), ev.zero + 0.9, fin + 0.4, 0.09, 1.2));
  s.push(hit(M("souffle-bebe"), ev.sourit, 0.1, 3.0));
  s.push(hit(M("tintement-verre"), ev.sourit + 0.1, 0.08, 1.6));
  s.push(hit(M("souffle-bebe"), ev.tourne, 0.12, 3.0));
  s.push(hit(M("vagissement"), ev.tourne + 0.5, 0.1, 2.6));
  s.push(hit(C("halo"), ev.marqueTom - 0.05, 0.16, 3.0));
  s.push(boucle(C("drone-c"), ev.marqueTom - 0.2, Math.max(d.fin - 0.1, fin + 1.6), 0.13, 0.6));
  s.push(hit(M("cloche"), ev.marqueTom, 0.16, 6.0));
  return valides(s);
}
