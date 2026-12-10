/**
 * « Chaque livre te vole un mot » (bibliothèque) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts) orchestrée sur
 * les MOTS de la voix (jamais de temps fixes), sous la voix (ducking), sans chanson ni paroles, + bruitages synthétisés (src/audio/synth-bibliotheque.ts).
 *
 * Plan sonore :
 *   1   l'accroche : un livre s'ouvre, une page s'envole, « MERCI » s'éteint (souffle cristallin descendant)
 *   2   les règles : salle feutrée, horloge, chuchotis, pas prudents des lecteurs
 *   3   le livre de maman : souvenir doré (pad majeur), puis « Alors j'ouvre » : le livre quitte le rayon
 *   4-5 trois livres, trois mots volés : page qui s'envole, mot qui s'éteint, la musique se refroidit (tension, basse), « j'ai peur »
 *   6   le lutrin : vieux livre, lignes qui tremblent, lanterne de la bibliothécaire, cordes sur sa réplique
 *   7   le souvenir de l'écriture : plume qui gratte, cordes majeures ; les pages tournées
 *   8   la dernière page : presque le silence, une note chaude par groupe de mots
 *   9   le final : carillon montant, les livres s'éveillent, lettres d'or, accord doré, note finale sur la question.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { STEM, chef, valides, type Pt } from "../numbers";
import { NB_VIVANTS } from "./histoire";

const O = (n: string) => `sfx/bibliotheque/${n}.wav`;

export function sonsBibliotheque(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];
  const tFinMus = d.fin - 0.5;
  const tFinNarr = d.finNarration;
  const tSouv1 = ev.celui - 0.06; // premier souvenir (la chambre)
  const tSouv1Fin = ev.je3 - 0.06;
  const tSouv2 = ev.s7 - 0.06; // second souvenir (maman écrit)
  const tSouv2Fin = ev.mains - 0.06;
  const tPage = ev.s8 - 0.06; // la dernière page

  // ---------------------------------------------------------------- Ambiances
  // la salle : air feutré (se tait dans les souvenirs et devant la dernière page)
  c.piste(O("salle"), G, 0.55, [
    [0, 0], [0.4, 0.26], [tSouv1 - 0.2, 0.26], [tSouv1 + 0.2, 0.05], [tSouv1Fin - 0.2, 0.05], [tSouv1Fin + 0.3, 0.26],
    [tSouv2 - 0.2, 0.22], [tSouv2 + 0.3, 0.04], [tSouv2Fin, 0.04], [tSouv2Fin + 0.4, 0.18], [tPage, 0.08], [ev.s9, 0.08], [ev.s9 + 1.5, 0.0], [d.fin, 0],
  ], { periode: 8 });
  // l'horloge : les règles (scène 2), puis l'attente au lutrin
  c.piste(O("horloge"), G, 0.6, [
    [0, 0], [ev.s2 - 0.2, 0], [ev.s2 + 0.3, 0.16], [ev.lecteurs, 0.16], [ev.s3, 0.08], [tSouv1, 0.0],
    [ev.unOuvrage, 0.0], [ev.cette, 0.1], [ev.biblio, 0.1], [ev.dit, 0.0], [d.fin, 0],
  ], { periode: 4 });
  // les chuchotis des lecteurs terrifiés
  c.piste(O("chuchotis"), G, 0.65, [[0, 0], [ev.s2, 0], [ev.s2 + 0.5, 0.14], [ev.lecteurs, 0.2], [ev.etageres + 0.6, 0.16], [ev.s3 + 0.6, 0.0], [d.fin, 0]], { periode: 6 });

  // ---------------------------------------------------------------- Musique (stems)
  // l'arpège clair du début : la bibliothèque paraît paisible
  c.piste(STEM("arpege"), G, 0.6, [
    [0, 0], [0.03, 0.42], [ev.s2 - 0.1, 0.42], [ev.s2 + 0.4, 0.3], [ev.s3 - 0.2, 0.3], [tSouv1 - 0.1, 0.22], [tSouv1 + 0.2, 0.0],
    [tSouv1Fin, 0.0], [tSouv1Fin + 0.4, 0.26], [ev.s4 - 0.1, 0.26], [ev.et4, 0.18], [ev.disparait + 0.4, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [[0, 0], [ev.on2, 0], [ev.on2 + 0.4, 0.2], [ev.s3 - 0.3, 0.2], [ev.s3 + 0.2, 0.0], [ev.s4 - 0.1, 0.0], [ev.s4 + 0.3, 0.2], [ev.celui4, 0.2], [ev.jeSais, 0.0], [d.fin, 0]], { niveau: NIV });
  // les souvenirs dorés : pad majeur doux
  c.piste(STEM("pad-majeur"), G, 0.4, [
    [0, 0], [tSouv1 - 0.1, 0], [tSouv1 + 0.5, 0.42], [tSouv1Fin - 0.3, 0.42], [tSouv1Fin + 0.2, 0.0],
    [tSouv2 - 0.1, 0.0], [tSouv2 + 0.6, 0.4], [tSouv2Fin - 0.2, 0.4], [tSouv2Fin + 0.5, 0.12], [tPage, 0.1], [ev.si, 0.2], [ev.racontees + 0.6, 0.26],
    [ev.s9, 0.3], [ev.ces, 0.42], [tFinNarr, 0.4], [tFinMus, 0.1], [d.fin, 0],
  ], { niveau: NIV });
  // les mots volés : pad mineur, basse, tension qui monte de livre en livre
  c.piste(STEM("pad"), G, 0.4, [
    [0, 0], [ev.disparait - 0.2, 0], [ev.disparait + 0.8, 0.32], [ev.s5, 0.34], [ev.mais, 0.36], [ev.s6 + 0.4, 0.28], [ev.louvre, 0.22], [ev.dit, 0.16], [ev.ilContient, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [ev.s5 - 0.2, 0], [ev.s5 + 0.6, 0.22], [ev.peur - 0.2, 0.26], [ev.peur + 0.1, 0.0], [ev.mais, 0.0], [ev.mais + 0.5, 0.2], [ev.unOuvrage, 0.2], [ev.je6, 0.0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("tension"), G, 0.45, [
    [0, 0], [ev.jeSais - 0.2, 0], [ev.entends, 0.2], [ev.s5, 0.24], [ev.trois, 0.34], [ev.il, 0.42], [ev.sais + 0.3, 0.42], [ev.peur - 0.15, 0.0],
    [ev.mais6 - 0.2, 0.0], [ev.tremblent, 0.26], [ev.biblio, 0.2], [ev.dit - 0.1, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("sourd"), G, 0.4, [[0, 0], [ev.trois - 0.3, 0], [ev.trois + 0.5, 0.28], [ev.sais, 0.34], [ev.peur - 0.15, 0.0], [ev.mais, 0.0], [ev.s6, 0.22], [ev.je6, 0.2], [ev.louvre + 0.3, 0.0], [d.fin, 0]], { niveau: NIV });
  // la bibliothécaire parle : cordes ; le souvenir de l'écriture : cordes majeures ; puis presque rien devant la dernière page
  c.piste(STEM("cordes"), G, 0.5, [
    [0, 0], [ev.dit - 0.3, 0], [ev.dit + 0.5, 0.36], [ev.ilContient, 0.42], [ev.taMere + 0.4, 0.44], [tSouv2 - 0.1, 0.3], [tSouv2 + 0.4, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [
    [0, 0], [tSouv2, 0], [tSouv2 + 0.6, 0.4], [ev.meme, 0.44], [tSouv2Fin - 0.2, 0.36], [ev.tourne, 0.22], [tPage - 0.2, 0.1], [tPage + 0.3, 0.0],
    [ev.comprends - 0.3, 0.0], [ev.ces, 0.42], [ev.je9, 0.5], [tFinNarr, 0.42], [tFinMus, 0.06], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("theme"), G, 0.35, [[0, 0], [ev.si - 0.2, 0], [ev.si + 0.6, 0.26], [ev.racontees + 0.5, 0.3], [ev.s9 - 0.1, 0.2], [ev.comprends + 0.3, 0.0], [d.fin, 0]], { niveau: NIV });
  // le final : les histoires prennent vie
  c.piste(STEM("arpege-majeur"), G, 0.6, [[0, 0], [ev.ces - 0.3, 0], [ev.ces + 0.4, 0.36], [ev.etToi - 0.2, 0.4], [ev.etToi + 0.4, 0.3], [tFinNarr, 0.3], [tFinMus, 0.05], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("arpege-rapide"), G, 0.6, [[0, 0], [ev.perdus, 0], [ev.perdus + 0.5, 0.3], [ev.histoires9 + 0.6, 0.3], [ev.etToi, 0.0], [d.fin, 0]], { niveau: NIV });

  // ---------------------------------------------------------------- Scène 1 : l'accroche
  H(O("livre-ouvre"), Math.max(0.05, ev.s1 + 0.25), 0.16, { duck: 0.5 });
  H(O("page-envol"), ev.pageA - 0.05, 0.22, { duck: 0.45 });
  H(O("lettres-montent"), ev.chaque + 0.1, 0.16, { duck: 0.5 });
  H(O("mot-eteint"), ev.oublier - 0.1, 0.26, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 2 : les règles, les lecteurs
  H(O("porte"), ev.s2 - 0.25, 0.16, { duck: 0.5 });
  for (let k = 0, t = ev.s2 + 0.35; t < ev.surtout + 1.4; k++, t += 0.52) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.07, { duck: 0.55 });
  for (let k = 0, t = ev.lecteurs + 0.1; t < ev.etageres + 0.5; k++, t += 0.62) H(O(k % 2 ? "pas-a" : "pas-b"), t, 0.045, { duck: 0.6 });

  // ---------------------------------------------------------------- Scène 3 : le livre de maman, « Alors j'ouvre »
  for (let k = 0, t = ev.s3 + 0.2; t < ev.celui - 0.3; k++, t += 0.5) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.07, { duck: 0.55 });
  H(O("note-or"), tSouv1 - 0.05, 0.14, { duck: 0.45, fade: 1.4, duree: 3.4 });
  H(O("page-tourne-a"), ev.quand - 0.3, 0.08, { duck: 0.55 });
  H(O("livre-tire"), ev.prend - 0.2, 0.2, { duck: 0.45 });

  // ---------------------------------------------------------------- Scène 4 : premier livre, le surnom
  H(O("livre-ouvre"), ev.livre1 - 0.15, 0.2, { duck: 0.45 });
  H(O("page-envol"), ev.page1 - 0.02, 0.28, { duck: 0.4 });
  H(O("lettres-montent"), ev.et4 - 0.12, 0.2, { duck: 0.45 });
  H(O("mot-eteint"), ev.disparait - 0.05, 0.3, { duck: 0.35 });
  H(O("livre-ferme"), ev.jeSais + 0.6, 0.16, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 5 : deuxième et troisième livres
  H(O("livre-ouvre"), ev.deux + 0.02, 0.18, { duck: 0.5 });
  H(O("page-envol"), ev.page2 - 0.02, 0.26, { duck: 0.4 });
  H(O("lettres-montent"), ev.joublie - 0.25, 0.2, { duck: 0.45 });
  H(O("mot-eteint"), ev.aTable - 0.1, 0.3, { duck: 0.35 });
  H(O("livre-ferme"), ev.trois - 0.4, 0.14, { duck: 0.5 });
  H(O("livre-ouvre"), ev.trois + 0.02, 0.18, { duck: 0.5 });
  H(O("page-envol"), ev.page3 - 0.02, 0.26, { duck: 0.4 });
  H(O("lettres-montent"), ev.leMot - 0.2, 0.2, { duck: 0.45 });
  H(O("mot-eteint"), ev.il - 0.05, 0.28, { duck: 0.35 });
  H(O("points"), ev.il + 0.3, 0.2, { duck: 0.4 });
  H(O("recul"), ev.peur - 0.2, 0.3, { duck: 0.35 });
  H(O("livre-ferme"), ev.peur + 0.05, 0.14, { duck: 0.5 });
  for (let k = 0, t = ev.mais + 0.15; t < ev.unOuvrage - 0.1; k++, t += 0.46) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.09, { duck: 0.55 });

  // ---------------------------------------------------------------- Scène 6 : le lutrin, la bibliothécaire
  for (let k = 0, t = ev.unOuvrage + 0.2; t < ev.je6 - 0.2; k++, t += 0.55) H(O(k % 2 ? "pas-a" : "pas-b"), t, 0.07, { duck: 0.6 });
  H(O("livre-ancien"), ev.louvre - 0.1, 0.26, { duck: 0.4 });
  H(O("tremble"), ev.mais6 - 0.1, 0.22, { duck: 0.45, duree: 2.4, fade: 0.6 });
  H(O("lanterne"), ev.biblio - 0.15, 0.16, { duck: 0.5 });
  for (let k = 0, t = ev.biblio + 0.2; t < ev.dit - 0.2; k++, t += 0.5) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.08, { duck: 0.55 });
  H(O("note-or"), ev.taMere - 0.1, 0.16, { duck: 0.45, fade: 1.4, duree: 3.6 });

  // ---------------------------------------------------------------- Scène 7 : maman écrit ; les pages tournées
  H(O("plume"), tSouv2 + 0.25, 0.14, { duck: 0.55, duree: 3.0, fade: 0.6 });
  H(O("plume"), ev.pour + 0.6, 0.11, { duck: 0.6, duree: 2.2, fade: 0.8 });
  H(O("lettres-or"), ev.meme + 0.4, 0.16, { duck: 0.5, duree: 2.2, fade: 0.9 });
  H(O("tremble"), ev.mains - 0.1, 0.14, { duck: 0.5, duree: 1.2, fade: 0.5 });
  for (let k = 0, t = ev.tourne - 0.1; t < tPage - 0.25; k++, t += 0.34) H(O(k % 2 ? "page-tourne-b" : "page-tourne-a"), t, 0.16, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 8 : la dernière page (une note chaude par groupe de mots)
  H(O("note-or"), tPage + 0.05, 0.16, { duck: 0.45, fade: 1.6, duree: 4.0 });
  [ev.si, ev.regarde, ev.tu8, ev.p17, ev.racontees].forEach((t, k) => H(O(`mot-page-${k % 4}`), t - 0.03, 0.14, { duck: 0.5 }));

  // ---------------------------------------------------------------- Scène 9 : le final
  H(O("carillon"), ev.comprends - 0.2, 0.24, { duck: 0.4, duree: 5.0, fade: 1.6 });
  for (let i = 0; i < NB_VIVANTS; i += 2) H(O(`livre-eveil-${(i / 2) % 4}`), ev.comprends + 0.15 + i * 0.1, 0.1, { duck: 0.55 });
  H(O("histoire-vit"), ev.perdus + 0.1, 0.22, { duck: 0.45 });
  H(O("histoire-vit"), ev.ils - 0.15, 0.18, { duck: 0.5 });
  H(O("lettres-or"), ev.construit - 0.2, 0.2, { duck: 0.5, duree: 4.0, fade: 1.4 });
  H(O("accord-or"), ev.je9 - 0.1, 0.24, { duck: 0.4, fade: 1.8, duree: 6.0 });
  H(O("livre-ferme"), ev.je9 + 0.45, 0.1, { duck: 0.55 });
  H(O("note-or-haute"), ev.voudrais - 0.1, 0.13, { duck: 0.45, fade: 1.8, duree: Math.max(3, d.fin - ev.voudrais) });

  return valides(c.sons);
}
