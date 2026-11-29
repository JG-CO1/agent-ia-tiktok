/**
 * « Tout le monde porte un masque » — bande son : foule feutrée (murmures sourds) et nappe de cordes tendue tout du long, pas de la foule,
 * tintement de porcelaine quand le masque se pose, craquements à chaque changement d'expression (un par passant, calés sur l'instant où
 * il se tourne vers Noé), longue fissure de la boulangère, retour du sourire quand Noé détourne les yeux, tintement radieux de Léa,
 * scintillement du verre, larmes qui tombent dans la vitrine puis dans le miroir, silence net avant le miroir, nappe triste finale.
 * Tous les instants viennent des mots ou des événements : jamais de temps fixes. La voix reste prioritaire (volumes bas).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { B, C, boucle, hit, repete, valides } from "../sonslib";

const M = (n: string) => `sfx/masques/${n}.wav`;
const CRAQUE = ["craque-a", "craque-b", "craque-c", "craque-d"];
const TINK = ["tink-a", "tink-b", "tink-c"];

export function sonsMasques(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const ev = d.ev;
  const mot = d.mot;
  const fin = d.finNarration;
  void m;
  const s: Son[] = [];

  // --- ambiances : foule feutrée jusqu'au silence net devant le miroir, cordes tendues, puis nappe triste
  const coupe = ev.arrive - 0.05;
  s.push(boucle(M("foule"), 0, coupe, 0.26, 0.5));
  s.push(boucle(M("cordes"), mot(0, 22), ev.detourne0 + 0.15, 0.12, 1.8));
  s.push(boucle(M("cordes"), ev.detourne0 + 1.5, ev.larmes0, 0.11, 0.6));
  s.push(boucle(M("cordes-triste"), ev.larmes0 - 0.1, ev.teleRue + 0.6, 0.16, 0.5));
  s.push(boucle(M("cordes"), ev.teleRue, coupe, 0.14, 0.2));
  s.push(boucle(M("cordes-triste"), ev.pleure0 - 0.2, fin + 0.04, 0.2, 0.9));
  s.push(hit(C("drone-a"), ev.foule0 - 0.2, 0.12, 8));

  // --- scène 1 : le premier masque se tourne, pas de la foule, la porte, le masque qui se pose, saluts polis
  s.push(hit(M("tink-a"), 0.55, 0.26, 0.6));
  s.push(...repete(B("pas"), 0.3, ev.porte, 0.54, 0.1, 0.54));
  s.push(hit(C("grincement"), ev.porte - 0.1, 0.12, 1.4));
  s.push(hit(M("tink-c"), ev.pose + 0.1, 0.38, 0.6));
  s.push(...repete(B("pas"), ev.porte + 0.4, ev.saluts0, 0.52, 0.1, 0.52));
  for (let k = 0; k < 5; k++) s.push(hit(M(TINK[k % 3]), ev.saluts0 + 0.25 + k * 0.42, 0.12, 0.6));

  // --- scène 2 : la boulangère plisse, tord, grimace : craquements de plus en plus rapprochés, cœur, choc
  s.push(hit(M("craque-a"), ev.boul1 - 0.1, 0.4, 0.7));
  s.push(hit(M("fissure"), ev.boul2 - 0.35, 0.34, 1.6));
  s.push(hit(M("craque-d"), ev.boul2 + 0.1, 0.42, 0.7));
  s.push(hit(M("craque-b"), ev.boul3 - 0.2, 0.46, 0.7));
  s.push(hit(C("choc"), ev.boul3, 0.45, 2.2));
  s.push(...repete(C("coeur"), ev.boul2, ev.tourne0, 0.78, 0.34, 0.78));
  s.push(hit(M("souffle"), ev.recule0, 0.22, 1.3));
  s.push(...repete(B("pas"), ev.recule0, ev.recule1 + 0.3, 0.34, 0.12, 0.34));

  // --- scène 3 : la rue se retourne (cascade de craquements, un par passant), retour du sourire quand Noé détourne les yeux
  for (let i = 0; i < 14; i++) s.push(hit(M(CRAQUE[i % 4]), ev.foule0 + ((i * 5) % 9) * 0.045 + 0.3 + (i % 3) * 0.04, 0.16, 0.7));
  s.push(hit(C("choc"), ev.foule0 + 0.55, 0.4, 2.2));
  s.push(hit(M("souffle"), ev.tourne0, 0.2, 1.3));
  s.push(hit(M("craque-c"), mot(2, 12) + 0.15, 0.34, 0.7));
  s.push(hit(M("craque-a"), mot(2, 13) + 0.15, 0.34, 0.7));
  s.push(hit(M("craque-d"), mot(2, 14) + 0.1, 0.34, 0.7));
  s.push(hit(M("larme"), mot(2, 14) + 0.45, 0.3, 0.9));
  s.push(...repete(C("coeur"), ev.tourne0 + 0.4, ev.detourne0, 0.8, 0.3, 0.8));
  s.push(hit(M("retour"), ev.detourne0 + 0.05, 0.5, 1.2));
  for (let i = 0; i < 6; i++) s.push(hit(M(TINK[i % 3]), ev.detourne0 + 0.3 + i * 0.09, 0.1, 0.6));
  s.push(hit(C("choc"), mot(2, 27) - 0.05, 0.2, 2.2));

  // --- scène 4 : Léa radieuse (tintement doux), la vitrine (scintillement), le reflet qui pleure
  s.push(...repete(B("pas"), ev.teleVit + 0.2, ev.leaArrive, 0.4, 0.11, 0.4));
  s.push(hit(M("tink-b"), mot(3, 9) - 0.05, 0.34, 0.6));
  s.push(hit(M("tink-a"), mot(3, 9) + 0.2, 0.2, 0.6));
  s.push(hit(M("scintille"), ev.noeVitre1 - 0.2, 0.18, 5));
  s.push(...repete(C("coeur"), mot(3, 14), ev.larmes1 + 0.5, 0.86, 0.34, 0.86));
  s.push(hit(M("craque-b"), ev.larmes0 + 0.05, 0.46, 0.7));
  s.push(hit(M("fissure"), ev.larmes0 + 0.2, 0.3, 1.6));
  for (const [dt, v] of [[0.35, 0.5], [0.72, 0.42], [1.05, 0.36]] as Array<[number, number]>) s.push(hit(M("larme"), ev.larmes0 + dt, v, 0.9));
  s.push(hit(C("choc"), ev.larmes1, 0.5, 2.2));

  // --- scène 5 : « j'ai compris » (choc, souffle), tous les masques disent la vérité
  s.push(hit(C("choc"), ev.flash, 0.7, 2.2));
  s.push(hit(M("souffle"), ev.flash + 0.25, 0.26, 1.3));
  s.push(...repete(C("coeur"), ev.flash + 0.2, ev.vrai1, 0.7, 0.3, 0.7));
  for (let i = 0; i < 15; i++) s.push(hit(M(CRAQUE[(i * 3) % 4]), ev.vrai0 + 0.1 + i * 0.12, 0.2, 0.7));
  s.push(hit(C("drone-a"), ev.vrai0, 0.14, 8));
  s.push(hit(M("larme"), mot(4, 18) + 0.1, 0.3, 0.9));

  // --- scène 6 : il court (pas, souffle), silence net, le miroir qui scintille, larmes
  s.push(...repete(B("pas"), ev.teleRuelle, ev.arrive, 0.26, 0.2, 0.26));
  s.push(hit(M("souffle"), ev.teleRuelle + 0.1, 0.22, 1.3));
  s.push(hit(M("scintille"), ev.arrive + 0.1, 0.16, 5));
  s.push(hit(M("craque-a"), ev.pleure0 + 0.3, 0.42, 0.7));
  s.push(hit(M("fissure"), ev.pleure0 + 0.6, 0.32, 1.6));
  s.push(hit(M("craque-c"), ev.pleure0 + 1.1, 0.44, 0.7));
  for (const [dt, v] of [[1.15, 0.5], [1.5, 0.44], [1.85, 0.38]] as Array<[number, number]>) s.push(hit(M("larme"), ev.pleure0 + dt, v, 0.9));
  s.push(hit(C("choc"), ev.pleure1, 0.5, 2.2));
  s.push(...repete(C("coeur"), ev.pleure1 + 0.6, fin, 0.95, 0.26, 0.95));
  // le noir : un dernier choc sourd, puis plus rien
  s.push(hit(C("choc"), fin, 0.55, 2.2));
  return valides(s);
}
