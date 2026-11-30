/**
 * « Prénom vivant » — bande son : rue ensoleillée, cris des crieurs et tintement de pièce à chaque « Léo ! », « ding » du compteur,
 * froissements de billets et chambre qui se remplit, bourdonnement métallique des lettres qui tremblent, une note dorée par lettre
 * (L, É, O), craquement doré de chaque lettre qui se décolle, montée d'assemblage puis accord de naissance, pas lourds métalliques de
 * l'homme doré, place qui scande « Lé-o » (nappe vocale en voyelles), pluie de pièces, souffle de Léo qui s'efface, silence net avant
 * « Merci d'avoir fait de moi quelqu'un », compteur à zéro, nappe finale dorée puis le noir. Tous les instants viennent des mots ou des
 * événements : jamais de temps fixes. La voix reste prioritaire (volumes bas, impacts brefs).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { B, C, boucle, hit, repete, valides } from "../sonslib";

const P = (n: string) => `sfx/prenomvivant/${n}.wav`;
const A = (n: string) => `sfx/prenomargent/${n}.wav`;

export function sonsPrenomvivant(_r: RecitBlocs, _m: Minutage, plans: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const ev = d.ev as Record<string, any>;
  const mot = d.mot;
  const fin = d.finNarration;
  const s: Son[] = [];
  const debutPlan = (id: string) => plans.find((p) => p.def.id === id)?.debut ?? 0;
  const tS3 = debutPlan("s03p1");
  const tS4 = debutPlan("s04p1");
  const tS5 = debutPlan("s05p1");
  const tChambre = debutPlan("s02p4");
  const tRue2 = debutPlan("s02p7");

  // ---------------------------------------------------------------- ambiances
  s.push(boucle(A("ville"), 0, tChambre + 0.05, 0.2, 0.5)); // rue ensoleillée (scènes 1 et début de 2)
  s.push(boucle(A("ville"), tRue2 - 0.05, tS3 + 0.05, 0.16, 0.2)); // retour dans la rue
  s.push(boucle(B("vent"), tChambre, tRue2 + 0.05, 0.12, 0.2)); // la chambre
  s.push(boucle(C("drone-a"), tS3, ev.decolle + 1.4, 0.16, 0.8)); // la plaque : tension sourde
  s.push(boucle(B("vent"), tS3, tS4 + 0.05, 0.1, 0.5)); // matin pâle
  s.push(boucle(P("tremble"), ev.tremble0 - 0.4, ev.decolle + 0.25, 0.26, 0.9)); // les lettres tremblent
  s.push(boucle(A("ville"), tS4, tS5 + 0.8, 0.12, 0.3)); // matin clair, il descend la rue
  s.push(boucle(P("foule-leo"), ev.foule0 - 0.05, ev.foule0Fin, 0.22, 0.2)); // la place chante déjà, au loin (compteur qui s'emballe)
  s.push(boucle(P("foule-leo"), ev.foule1 - 0.1, ev.silence, 0.36, 0.15)); // « Tout le monde a crié Léo ! »
  s.push(boucle(A("ville"), tS5, ev.silence, 0.08, 0.3));
  s.push(boucle(C("drone-b"), ev.silence + 0.2, fin + 0.04, 0.2, 1.4)); // nappe vide après le silence
  s.push(boucle(P("nappe-finale"), ev.merci - 0.3, fin + 0.04, 0.22, 1.6)); // nappe dorée sous « Merci »

  // ---------------------------------------------------------------- scène 1 : un cri, une pièce, un ding
  (ev.crisS1 as number[]).forEach((t0, i) => {
    s.push(hit(A("cri"), t0 + 0.02, 0.4, 0.6));
    s.push(hit(A("piece"), t0 + 0.2, 0.3, 0.9));
    s.push(hit(A("ding"), (ev.arrivees as number[])[i], 0.26, 0.4));
  });

  // ---------------------------------------------------------------- scène 2 : paye, cris en rafale, billets, chambre
  s.push(hit(P("billets"), ev.paye, 0.3, 1.4));
  s.push(...repete(A("cri"), ev.crie0, ev.crieFin, 0.46, 0.2, 0.6));
  s.push(...repete(A("piece"), ev.crie0 + 0.2, ev.crieFin, 0.62, 0.13, 0.9));
  s.push(...repete(A("ding"), ev.palier0 + 0.2, ev.million + 0.6, 0.4, 0.1, 0.4));
  s.push(hit(P("billets"), ev.mille, 0.34, 1.4), hit(A("pluie"), ev.mille + 0.1, 0.16, 3.2));
  s.push(hit(P("billets"), ev.dix, 0.4, 1.4), hit(A("pluie"), ev.dix + 0.05, 0.26, 3.2));
  s.push(hit(P("billets"), ev.million - 0.05, 0.5, 1.4), hit(A("explosion"), ev.million - 0.04, 0.5, 1.8), hit(C("choc"), ev.million - 0.02, 0.3, 2.2));
  s.push(hit(P("billets"), ev.confetti0 - 0.05, 0.55, 1.4), hit(A("pluie"), ev.confetti0 + 0.1, 0.24, 3.2), hit(A("fanfare"), ev.confetti0, 0.16, 1.7));

  // ---------------------------------------------------------------- scène 3 : les trois lettres
  s.push(hit(P("note-l"), ev.lettreL, 0.42, 1.4), hit(P("note-e"), ev.lettreE, 0.42, 1.4), hit(P("note-o"), ev.lettreO, 0.46, 1.6));
  s.push(hit(C("halo"), ev.brille, 0.3, 3));
  s.push(...repete(C("coeur"), ev.trembleMax + 0.2, ev.decolle, 0.8, 0.26, 1.0));
  s.push(hit(C("choc"), ev.faim, 0.34, 2.2));

  // ---------------------------------------------------------------- scène 4 : elles se décollent, s'assemblent, marchent
  [0, 0.2, 0.4].forEach((o, i) => s.push(hit(P("craque-or"), ev.decolle + o, 0.5 - i * 0.04, 0.8)));
  s.push(hit(P("assemble"), ev.humain - 1.95, 0.5, 2.7));
  s.push(hit(P("naissance"), ev.humain, 0.62, 3.0), hit(C("choc"), ev.humain, 0.4, 2.2));
  s.push(...repete(P("pas-or"), ev.marche + 0.2, ev.arrive, 0.4, 0.38, 0.6));
  s.push(hit(P("sourire"), ev.sourire, 0.36, 0.7));

  // ---------------------------------------------------------------- scène 5 : la place, les dollars, personne ne le voit
  s.push(...repete(A("pluie"), ev.foule1 + 0.1, ev.silence, 2.1, 0.22, 3.2));
  s.push(...repete(A("piece"), ev.foule1 + 0.2, ev.silence, 0.34, 0.1, 0.9));
  s.push(...repete(A("ding"), ev.foule1 + 0.3, ev.perdPrenom, 0.46, 0.08, 0.4));
  s.push(hit(P("billets"), ev.mains, 0.3, 1.4));
  s.push(...repete(P("cri-leo"), ev.leoCrie - 0.1, ev.silence - 0.2, 0.78, 0.2, 0.6));
  s.push(...repete(C("coeur"), ev.invisible, ev.silence, 0.8, 0.3, 1.0));

  // ---------------------------------------------------------------- scène 6 : le silence, « Merci… », Léo s'efface, zéro
  s.push(hit(A("tombe"), ev.silence, 0.9, 1.8), hit(C("choc"), ev.silence, 0.4, 2.2));
  s.push(hit(P("pas-or"), ev.retourne + 0.55, 0.4, 0.6));
  s.push(hit(P("efface"), ev.perdPrenom - 0.05, 0.4, 2.2));
  s.push(hit(A("fige"), ev.zero, 0.34, 1.2));
  s.push(hit(A("piece-tombe"), debutPlan("s06p5") + 0.2, 0.26, 2.6));
  s.push(hit(C("choc"), fin, 0.5, 2.2));
  void tS3;
  return valides(s);
}
