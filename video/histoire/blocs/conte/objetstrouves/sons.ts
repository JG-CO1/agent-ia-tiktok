/**
 * « Tout ce que tu trouves devient à toi » — bande son : vent d'automne et feuilles dans la rue, tintements de pièces et de clés,
 * sonnette de vélo, claquement du parapluie, cliquetis de la chambre aux trésors ; ambiance de brocante dans la ruelle, tic-tac de la
 * montre qui s'arrête puis plus rien quand la rue se décolore (silence, houle grave, nappe mélancolique), pas lents du vieil homme,
 * gorge serrée, clic du couvercle, froissement de la couverture du bébé ; chocs et cœur qui s'accélère au twist, puis la montre qui
 * repart (cliquet, tintement, tic-tac) sur une nappe dorée. Tous les instants viennent des mots ou des événements. La voix reste prioritaire.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { B, C, boucle, hit, repete, valides } from "../sonslib";

const O = (n: string) => `sfx/objetstrouves/${n}.wav`;

export function sonsObjetstrouves(_r: RecitBlocs, m: Minutage, p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const ev = d.ev;
  const mot = d.mot;
  const fin = d.finNarration;
  void m;
  const debutPlan = (id: string) => p.find((x) => x.def.id === id)?.debut ?? 0;
  const s: Son[] = [];

  // --- ambiances : vent d'automne dans la rue et la chambre, brocante dans la ruelle jusqu'au silence, puis houle grave et nappe triste
  s.push(boucle(O("vent-automne"), 0, debutPlan("s03p1") + 0.3, 0.2, 0.5));
  s.push(boucle(O("brocante"), debutPlan("s03p1") - 0.1, ev.fige + 0.35, 0.26, 0.3));
  s.push(boucle(C("drone-c"), ev.decolore0 - 0.1, ev.souvenir0, 0.15, 1.2));
  s.push(boucle(O("nappe-triste"), ev.decolore1, ev.compare + 0.3, 0.1, 2.0));
  s.push(boucle(O("vent-automne"), ev.souvenir0, ev.souvenir1 + 0.3, 0.14, 0.4));
  s.push(boucle(C("drone-b"), ev.compare - 0.2, ev.repart + 0.2, 0.11, 0.6));

  // --- scène 1 : la pièce du hook, la course aux objets
  s.push(hit(O("scintille"), 0.05, 0.22, 1.0));
  s.push(hit(O("ding"), ev.piece0 - 0.02, 0.5, 1.2), hit(O("scintille"), ev.piece0, 0.25, 1.0));
  s.push(...repete(B("pas"), 4.95, ev.ballon, 0.24, 0.2, 0.3));
  s.push(hit(O("piece-roule"), ev.cles - 0.05, 0.3, 1.0), hit(O("ding"), ev.cles + 0.02, 0.26, 1.2));
  s.push(hit(O("ding"), ev.lunettes + 0.02, 0.26, 1.2), hit(O("scintille"), ev.lunettes, 0.18, 1.0));
  s.push(hit(O("ding"), ev.ballon + 0.02, 0.24, 1.2));

  // --- scène 2 : pièce, vélo (sonnette), parapluie (claque), voisins, chambre
  s.push(hit(O("ding"), ev.piece1 - 0.02, 0.5, 1.2), hit(O("piece-roule"), ev.piece1 - 0.2, 0.25, 1.0));
  s.push(hit(O("sonnette"), ev.velo + 0.05, 0.4, 1.2));
  s.push(hit(O("claque"), ev.parapluie + 0.22, 0.6, 0.8));
  s.push(...repete(B("pas"), ev.voisins, ev.chambre - 0.1, 0.32, 0.16, 0.3));
  s.push(boucle(C("murmure"), ev.voisins, ev.rends + 0.6, 0.15, 0.3));
  s.push(hit(C("choc"), ev.regle, 0.12, 2.2));
  s.push(hit(O("cliquetis"), ev.chambre + 0.05, 0.34, 1.6), hit(O("cliquetis"), ev.deborde, 0.34, 1.6), hit(O("scintille"), ev.tresors, 0.3, 1.0), hit(O("cliquetis"), ev.tresors + 0.1, 0.3, 1.6));

  // --- scène 3 : la montre arrêtée, la main qui se referme, la rue qui se décolore
  s.push(hit(O("scintille"), ev.montre0, 0.3, 1.0));
  s.push(boucle(O("tictac"), ev.montre0 + 0.05, mot(2, 11) + 0.05, 0.26, 0.05));
  s.push(hit(O("tictac-stop"), mot(2, 11) + 0.03, 0.4, 1.6));
  s.push(hit(O("clic"), ev.prise - 0.04, 0.4, 0.6), hit(O("ding"), ev.prise, 0.28, 1.2));
  s.push(hit(C("halo"), ev.decolore0 - 0.15, 0.2, 4.0));
  s.push(hit(C("choc"), ev.fige, 0.26, 2.2));

  // --- scène 4 : pas lents du vieil homme, larmes, supplique, refus
  s.push(...repete(B("pas"), ev.vieuxPart, ev.arrive, 0.62, 0.12, 0.4));
  s.push(hit(O("gorge"), ev.larmes - 0.1, 0.3, 1.8));
  s.push(...repete(C("coeur"), ev.arrive, ev.refuse + 0.6, 0.95, 0.16, 1.0));
  s.push(hit(C("choc"), ev.rendsLa - 0.05, 0.16, 2.2));
  s.push(hit(C("choc"), ev.refuse - 0.05, 0.22, 2.2));

  // --- scène 5 : le couvercle, la photo, le flashback (landau), le bébé ramassé
  s.push(hit(O("clic"), ev.ouvre0 + 0.2, 0.5, 0.6));
  s.push(hit(O("clic"), ev.ouvre1 + 0.02, 0.3, 0.6));
  s.push(hit(C("carillon"), ev.photo, 0.14, 3.4));
  s.push(hit(C("choc"), ev.photo - 0.04, 0.16, 2.2));
  s.push(hit(O("gorge"), mot(4, 17), 0.3, 1.8));
  s.push(hit(C("choc"), ev.souvenir0, 0.2, 2.2));
  s.push(...repete(B("pas"), ev.ramasseur0, ev.ramasse - 0.3, 0.42, 0.18, 0.4));
  s.push(hit(O("froissement"), ev.ramasse - 0.05, 0.4, 1.0));
  s.push(...repete(B("pas"), ev.ramasse + 1.2, ev.souvenir1, 0.42, 0.12, 0.4));
  s.push(hit(C("choc"), ev.souvenir1, 0.18, 2.2));

  // --- scène 6 : révélation 1 (photo / visage), 2 (les yeux du vieil homme), 3 (« objet trouvé »), la montre qui repart
  s.push(hit(C("choc"), debutPlan("s06p1") + 0.05, 0.3, 2.2));
  s.push(hit(C("choc"), ev.moi - 0.05, 0.46, 2.2), hit(C("coeur"), ev.moi + 0.1, 0.3, 1.0));
  s.push(...repete(C("coeur"), ev.moi + 0.7, ev.trouve + 0.8, 0.62, 0.3, 0.7));
  s.push(hit(O("gorge"), ev.fils - 0.1, 0.36, 1.8));
  s.push(hit(C("choc"), ev.fils - 0.08, 0.3, 2.2));
  s.push(hit(C("choc"), ev.trouve - 0.05, 0.4, 2.2));
  s.push(hit(O("repart"), ev.repart - 1.1, 0.5, 3.4));
  s.push(boucle(O("tictac"), ev.repart + 0.4, fin + 0.3, 0.2, 0.3));
  s.push(hit(O("nappe-doree"), ev.repart - 0.2, 0.3, fin + 0.5 - (ev.repart - 0.2)));
  s.push(hit(C("carillon"), ev.repart + 0.3, 0.16, 3.4));
  void debutPlan;
  return valides(s);
}
