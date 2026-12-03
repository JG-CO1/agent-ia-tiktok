/**
 * « Faim-mémoire » — bande son : vent sec et ventre qui gronde sur la cantine (assiettes qui tintent, cloche d'argent soulevée, détecteur,
 * gélule qui tombe), oiseaux et carillon de cristal dans le verger caché, sifflet et pas de poursuite, croc juteux de la pomme, bulle de
 * souvenir (tintement qui monte, succion qui descend) puis SILENCE NET avant la phrase du capitaine, nappe de piano triste et tic-tac du
 * commissariat, serpillère, verre d'eau, scintillement de la barrette, souvenir sépia (pain rompu, bulle de la mère), cœur lent final.
 * Tous les instants viennent des mots ou des événements : jamais de temps fixes. La voix reste prioritaire (volumes bas, impacts brefs).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { B, C, boucle, hit, repete, valides } from "../sonslib";

const M = (n: string) => `sfx/faimmemoire/${n}.wav`;

export function sonsFaimmemoire(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const ev = d.ev;
  const mot = d.mot;
  const fin = d.finNarration;
  const s: Son[] = [];

  // --- scène 1 : cantine rationnée : vent sec, ventre qui gronde, assiettes vides qui tintent, cloche, détecteur, gélule
  s.push(boucle(B("vent"), 0, ev.ninaApparait + 0.5, 0.1, 0.5));
  s.push(boucle(C("drone-a"), 0, ev.ninaApparait, 0.08, 0.8));
  s.push(boucle(M("ventre"), 0.5, ev.ninaApparait - 0.2, 0.12, 0.8));
  s.push(hit(M("cloche-argent"), ev.cloche0 - 0.05, 0.24, 1.4));
  s.push(...repete(M("assiette"), mot(0, 6) - 0.2, mot(0, 13) - 0.3, 0.62, 0.1, 0.5));
  s.push(...repete(B("pas"), 1.2, 2.9, 0.58, 0.09, 0.5));
  s.push(hit(M("bip-detecteur"), mot(0, 8) - 0.05, 0.14, 0.7));
  s.push(hit(M("bip-detecteur"), mot(0, 8) + 0.55, 0.12, 0.7));
  s.push(hit(M("gelule"), ev.gelTombe0 - 0.7, 0.3, 1.6));
  s.push(hit(B("souffle"), ev.avale - 0.1, 0.09, 1.0));

  // --- scène 2 : le mur gris puis le verger caché : pas légers, carillon de cristal, oiseaux, la pomme qui brille
  s.push(...repete(B("pas"), ev.ninaMarche, ev.verger0 - 0.1, 0.42, 0.06, 0.4));
  s.push(hit(M("cristal"), ev.verger0 - 0.4, 0.16, 3.0));
  s.push(boucle(M("oiseaux"), ev.verger0 - 0.1, ev.voit - 0.2, 0.13, 0.5));
  s.push(boucle(B("vent"), ev.verger0 - 0.1, ev.voit - 0.2, 0.04, 0.5));
  s.push(hit(M("cristal"), ev.cueille - 0.05, 0.22, 3.0));
  s.push(hit(M("cristal"), mot(1, 19) - 0.05, 0.14, 3.0));

  // --- scène 3 : sifflet, pas de poursuite sur la rue puis les tuiles du toit, vent, souffle, croc juteux à « croqué »
  s.push(hit(M("sifflet"), ev.voit - 0.2, 0.2, 1.2));
  s.push(...repete(B("pas"), ev.fuit0, ev.coince - 0.1, 0.27, 0.15, 0.4));
  s.push(boucle(B("vent"), ev.toit0 - 0.1, ev.fond1 + 0.3, 0.14, 0.5));
  s.push(boucle(C("drone-b"), ev.rue0, ev.croque + 0.1, 0.09, 0.6));
  s.push(hit(B("souffle"), ev.coince + 0.1, 0.1, 1.0));
  s.push(hit(M("croc"), ev.croque - 0.02, 0.6, 0.8));
  s.push(hit(C("choc"), ev.croque, 0.14, 1.6));

  // --- scène 4 : la bulle naît (tintement qui monte), nappe de piano, le visage du père, la bulle fond sur la langue, puis SILENCE
  s.push(hit(M("bulle-monte"), ev.bulle0 - 0.1, 0.3, 2.0));
  s.push(boucle(M("nappe-triste"), ev.bulle1 - 0.3, ev.fond1 + 0.5, 0.15, 0.6));
  s.push(hit(M("bulle-fond"), ev.fond0 - 0.04, 0.3, 1.5));
  s.push(boucle(C("drone-a"), ev.oublie, ev.kepi1 - 0.1, 0.09, 0.6));

  // --- scène 5 : silence net avant « Voilà pourquoi… », murmures de la cour, les habitants détournent les yeux
  s.push(hit(B("souffle"), ev.kepi0 + 0.1, 0.05, 1.0));
  s.push(boucle(C("murmure"), mot(4, 11) - 0.1, ev.detourne + 0.3, 0.09, 0.4));
  s.push(boucle(B("vent"), ev.detourne - 0.1, ev.rue1 + 0.3, 0.07, 0.6));
  s.push(boucle(C("drone-c"), mot(4, 13), ev.entre, 0.09, 0.8));

  // --- scène 6 : retour dans la rue puis le commissariat : pas lents, tic-tac, serpillère, verre d'eau, scintillement de la barrette
  s.push(...repete(B("pas"), ev.rue1 + 0.1, ev.entre - 0.2, 0.56, 0.1, 0.5));
  s.push(boucle(B("vent"), ev.rue1 - 0.1, ev.entre + 0.2, 0.08, 0.4));
  s.push(boucle(M("nappe-triste"), ev.entre - 0.1, ev.souvenir0 + 0.4, 0.13, 0.8));
  s.push(boucle(M("serpilliere"), ev.entre, ev.tourne1 + 0.1, 0.12, 0.3));
  for (let t = ev.entre + 0.3; t < ev.souvenir0 - 0.2; t += 1.0) {
    s.push(hit(B("tic"), t, 0.1, 0.5));
    s.push(hit(B("toc"), t + 0.5, 0.1, 0.5));
  }
  s.push(hit(M("verre"), ev.verreDonne + 0.05, 0.2, 1.0));
  s.push(hit(M("cristal"), ev.barrette - 0.06, 0.22, 3.0));

  // --- scène 7 : « Maman ? » dans le tic-tac, souvenir sépia (pain rompu, mastication, bulle de la mère qui s'envole), retour, cœur lent
  s.push(hit(M("cristal"), ev.souvenir0 + 0.55, 0.14, 3.0));
  s.push(boucle(B("vent"), ev.souvenir0 + 0.4, ev.souvenir1, 0.05, 0.5));
  s.push(hit(M("pain"), ev.painRompt - 0.02, 0.36, 0.9));
  s.push(hit(M("pain"), ev.mange, 0.18, 0.9));
  s.push(hit(M("bulle-monte"), ev.bulleMere0 - 0.1, 0.28, 2.0));
  s.push(hit(M("cristal"), ev.souvenir1 - 0.02, 0.14, 3.0));
  s.push(boucle(M("nappe-triste"), ev.souvenir1 - 0.2, fin + 0.4, 0.14, 0.6));
  for (let t = ev.souvenir1 + 0.5, k = 0; t < fin + 1.0; t += 1.0, k++) {
    s.push(hit(B(k % 2 ? "toc" : "tic"), t, 0.09, 0.5));
  }
  s.push(...repete(C("coeur"), mot(6, 25), fin + 0.8, 1.1, 0.1, 1.0));
  s.push(boucle(C("drone-a"), mot(6, 23), fin + 0.5, 0.07, 0.8));
  return valides(s);
}
