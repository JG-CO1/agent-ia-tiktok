/**
 * « Règle n°6 » (immeuble) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts) orchestrée sur les MOTS de la voix (jamais de temps fixes),
 * sous la voix (ducking), sans chanson ni paroles, + bruitages synthétisés (src/audio/synth-immeuble.ts).
 *
 * Plan sonore :
 *   1-2 la règle : arpège clair, balance du hall (tic-tac, ding), voiture qui s'élève, souffle du vol
 *   3   mon rez-de-chaussée : ascenseurs qui refusent (claquement), rires, la musique se glace sur « Cet enfant ? »
 *   4   le séisme : grondement, fissures, panne en cascade, voiture qui s'écrase, ascenseurs qui s'arrêtent
 *   5   « le mien » : porte qui tombe, descente, sous-sol : grondement sourd, pas, cadran géant
 *   6   la révélation : cordes, silence juste avant « tout »
 *   7   la main : pas de musique puis éclat, la balance s'allume
 *   8   les pouvoirs reviennent, l'immeuble se redresse : accord doré montant
 *   9-10 l'étreinte, l'appel, la question : cordes douces, note d'or finale.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, valides, type Pt } from "../numbers";
import { tRetour } from "./histoire";

const O = (n: string) => `sfx/immeuble/${n}.wav`;

export function sonsImmeuble(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];
  const tFinMus = d.fin - 0.5;
  const tFinNarr = d.finNarration;
  const tS = ev.tout5 - 0.35; // le silence juste avant « Tout. » (révélation)
  const tAl = ev.allume;

  // ---------------------------------------------------------------- Ambiances
  // le hall : rumeur douce (scènes 1-3), puis plus rien pendant la panne
  c.piste(O("hall"), G, 0.55, [[0, 0], [0.5, 0.22], [ev.soir - 0.3, 0.22], [ev.tremble - 0.2, 0.0], [d.fin, 0]], { periode: 8 });
  // le grondement du séisme : monte avec « tremble », se tait quand il descend
  c.piste(O("grondement"), G, 0.35, [[0, 0], [ev.tremble - 0.3, 0], [ev.tremble + 0.4, 0.6], [ev.sauf, 0.5], [ev.sauf + 1.0, 0.1], [ev.bas, 0.0], [d.fin, 0]], { periode: 6 });
  // le sous-sol : bourdonnement grave, froid
  c.piste(O("sous-sol"), G, 0.4, [[0, 0], [ev.sousSol - 0.3, 0], [ev.sousSol + 0.6, 0.3], [tS - 0.3, 0.3], [tS, 0.0], [tAl - 0.1, 0.0], [tAl + 0.2, 0.2], [tAl + 3.0, 0.0], [d.fin, 0]], { periode: 6 });
  // le vent, haut dans l'immeuble (scène 5)
  c.piste(NUM("vent"), G, 0.55, [[0, 0], [ev.pouvoirs, 0], [ev.pouvoirs + 0.6, 0.1], [ev.sauf, 0.1], [ev.porte, 0], [d.fin, 0]], { periode: 5 });

  // ---------------------------------------------------------------- Musique (stems)
  c.piste(STEM("arpege-majeur"), G, 0.6, [
    [0, 0], [0.03, 0.5], [ev.s3 - 0.2, 0.5], [ev.s3 + 0.5, 0.0],
    [ev.s8 - 0.2, 0.0], [ev.s8 + 0.4, 0.4], [ev.s10 - 0.1, 0.3], [ev.s10 + 0.3, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [[0, 0], [ev.s2, 0], [ev.s2 + 0.4, 0.26], [ev.vis - 0.2, 0.26], [ev.vis + 0.2, 0], [ev.s7, 0], [ev.s7 + 1.0, 0.0], [d.fin, 0]], { niveau: NIV });
  // la peine du rez-de-chaussée : pad mineur et basse
  c.piste(STEM("pad"), G, 0.4, [
    [0, 0], [ev.s3 - 0.1, 0], [ev.s3 + 0.8, 0.32], [ev.cet - 0.3, 0.32], [ev.cet + 0.1, 0.0],
    [ev.tremble - 0.4, 0.0], [ev.arretent, 0.0], [ev.sauf, 0.3], [ev.s5 + 0.6, 0.32], [ev.sousSol, 0.3], [tS - 0.2, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [ev.s3 + 0.8, 0], [ev.s3 + 1.6, 0.22], [ev.cet - 0.2, 0.22], [ev.cet + 0.1, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("tension"), G, 0.45, [
    [0, 0], [ev.tremble - 0.2, 0], [ev.murs, 0.3], [ev.pouvoirs, 0.4], [ev.arretent, 0.4], [ev.sauf, 0.3], [ev.sauf + 0.7, 0.0],
    [ev.descends, 0.0], [ev.geante, 0.28], [ev.empreinte, 0.4], [ev.celle, 0.45], [tS - 0.3, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("sourd"), G, 0.4, [[0, 0], [ev.porte, 0], [ev.porte + 0.5, 0.3], [ev.sousSol + 1.0, 0.35], [ev.celle, 0.3], [tS - 0.3, 0.0], [d.fin, 0]], { niveau: NIV });
  // la révélation : cordes dès « Trop grand », silence juste avant « Tout », cordes majeures sur « étage cent »
  c.piste(STEM("cordes"), G, 0.5, [
    [0, 0], [ev.trop - 0.3, 0], [ev.trop + 0.4, 0.4], [ev.alors, 0.45], [tS - 0.15, 0.4], [tS, 0.0],
    [ev.etage5 - 0.1, 0.0], [ev.etage5 + 0.4, 0.35], [ev.sourit + 0.5, 0.4], [ev.rendre, 0.35], [ev.pose, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("theme"), G, 0.35, [
    [0, 0], [ev.sourit, 0], [ev.sourit + 0.6, 0.3], [ev.rien, 0.35], [ev.pose - 0.2, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  // le retour des pouvoirs : arpège majeur, pad majeur
  c.piste(STEM("arpege-rapide"), G, 0.6, [[0, 0], [tAl + 0.2, 0], [tAl + 0.7, 0.4], [ev.redresse + 0.8, 0.4], [ev.maman8 + 0.3, 0.0], [ev.abonne, 0], [ev.abonne + 0.3, 0.3], [ev.regle - 0.2, 0.3], [ev.regle + 0.3, 0.0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("pad-majeur"), G, 0.4, [
    [0, 0], [tAl, 0], [tAl + 0.8, 0.4], [ev.maman8 + 0.3, 0.4], [ev.maman8 + 1.2, 0.3], [ev.s10 - 0.2, 0.3], [ev.s10 + 0.5, 0.0],
    [ev.et9, 0.0], [ev.et9 + 0.8, 0.4], [tFinNarr, 0.4], [tFinMus, 0.1], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [
    [0, 0], [ev.maman8 + 0.2, 0], [ev.serre, 0.4], [ev.honte, 0.45], [ev.etage8 - 0.2, 0.5], [ev.s10 - 0.1, 0.25], [ev.s10 + 0.4, 0.0],
    [ev.et9 - 0.4, 0.0], [ev.et9 + 0.2, 0.45], [tFinNarr, 0.4], [tFinMus, 0.06], [d.fin, 0],
  ], { niveau: NIV });

  // ---------------------------------------------------------------- Scène 1 : la règle, la balance du hall
  H(O("balance-defile"), ev.naissance - 0.2, 0.14, { duck: 0.5 });
  H(O("balance-ding"), ev.pouvoir + 0.15, 0.16, { duck: 0.5 });
  H(O("whoosh-grue"), ev.s1 + 0.05, 0.16, { duck: 0.3 });
  H(O("whoosh-grue"), ev.monte - 0.15, 0.12, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 2 : la voisine soulève, le cousin vole, la balance écrit zéro
  H(O("levitation"), ev.souleve - 0.1, 0.18, { duck: 0.5 });
  H(O("decollage"), ev.vole - 0.75, 0.18, { duck: 0.5 });
  H(O("balance-defile"), ev.balance, 0.14, { duck: 0.5 });
  H(O("balance-zero"), ev.zero - 0.05, 0.2, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 3 : rez-de-chaussée, ascenseurs, rires
  H(O("ascenseur-ouvre"), ev.ascenseurs + 0.2, 0.14, { duck: 0.5 });
  H(O("ascenseur-claque"), ev.refusent + 0.25, 0.26, { duck: 0.4 });
  H(O("rires"), ev.rit, 0.16, { duck: 0.55, duree: 2.6, fade: 0.8 });
  H(O("ascenseur-ding"), ev.papa - 0.5, 0.12, { duck: 0.5 });
  H(O("ascenseur-ouvre"), ev.papa - 0.5, 0.1, { duck: 0.5 });
  H(O("ascenseur-ferme"), ev.connais + 1.3, 0.12, { duck: 0.5 });
  for (let k = 0, t = ev.s3 + 0.3; t < ev.ascenseurs - 0.3; k++, t += 0.42) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.05, { duck: 0.55 });
  for (let k = 0, t = ev.ascenseurs + 0.5; t < ev.refusent + 0.1; k++, t += 0.34) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.06, { duck: 0.55 });

  // ---------------------------------------------------------------- Scène 4 : le séisme
  H(O("secousse"), ev.tremble - 0.25, 0.3, { duck: 0.35 });
  H(O("fissure"), ev.fissurent - 0.1, 0.26, { duck: 0.4 });
  H(O("fissure"), ev.fissurent + 0.45, 0.18, { duck: 0.45 });
  H(O("panne"), ev.pouvoirs - 0.05, 0.3, { duck: 0.35 });
  H(O("voiture-chute"), ev.lache + 0.15, 0.3, { duck: 0.35 });
  H(O("chute-cousin"), ev.tombe + 0.2, 0.26, { duck: 0.35 });
  H(O("ascenseur-arret"), ev.arretent - 0.1, 0.24, { duck: 0.4 });
  H(O("ascenseur-ding"), ev.mien - 0.1, 0.16, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 5 : « le mien », la descente, le sous-sol
  H(O("porte-tombe"), ev.souvre - 0.05, 0.3, { duck: 0.35 });
  H(O("descente"), ev.descends - 0.15, 0.2, { duck: 0.5, duree: 3.4, fade: 0.8 });
  H(O("quai-ouvre"), ev.sousSol - 0.2, 0.2, { duck: 0.4 });
  for (let k = 0, t = ev.sousSol + 0.5; t < ev.fond + 0.8; k++, t += 0.55) H(O(k % 2 ? "pas-pierre-b" : "pas-pierre-a"), t, 0.08, { duck: 0.55 });
  H(O("cadran-tic"), ev.geante - 0.1, 0.12, { duck: 0.5 });
  H(O("pierre"), ev.empreinte - 0.1, 0.14, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 6 : maman arrive, la révélation
  for (let k = 0, t = ev.s6 + 0.1; t < ev.essoufflee + 0.6; k++, t += 0.3) H(O(k % 2 ? "pas-pierre-b" : "pas-pierre-a"), t, 0.09, { duck: 0.55 });
  H(O("souffle-court"), ev.essoufflee, 0.14, { duck: 0.5 });
  H(O("cadran-affole"), ev.lu - 0.1, 0.18, { duck: 0.45, duree: 2.4, fade: 0.5 });
  H(O("don-or"), ev.donne - 0.1, 0.2, { duck: 0.45, duree: 3.0, fade: 0.8 });
  H(O("note-or"), ev.cent - 0.1, 0.16, { duck: 0.4, fade: 1.6, duree: 4.5 });

  // ---------------------------------------------------------------- Scène 7 : la main, l'allumage
  H(O("main-pose"), ev.main6 + 0.1, 0.16, { duck: 0.5 });
  H(O("allumage"), tAl - 0.12, 0.36, { duck: 0.2, duree: 4.5, fade: 1.4 });

  // ---------------------------------------------------------------- Scène 8 : les étages se rallument
  for (let n = 10; n <= 100; n += 10) H(O("etage-on"), tRetour(n, ev) - 0.05, 0.05 + 0.1 * (n / 100), { duck: 0.55 });
  H(O("redresse"), ev.redresse - 0.35, 0.3, { duck: 0.35, duree: 3.4, fade: 0.9 });

  // ---------------------------------------------------------------- Scènes 9-10 : l'étreinte, l'appel
  H(O("note-or"), ev.etage8 - 0.2, 0.2, { duck: 0.4, fade: 1.6, duree: 4.5 });
  H(O("accord-or"), ev.cent8 - 0.1, 0.22, { duck: 0.4, fade: 1.8, duree: 6.0 });
  H(O("plaque-change"), ev.sept - 0.5, 0.2, { duck: 0.45 });
  H(O("note-or-haute"), ev.saura - 0.1, 0.12, { duck: 0.45, fade: 1.8, duree: Math.max(3, d.fin - ev.saura) });
  void tFinNarr;

  return valides(c.sons);
}
