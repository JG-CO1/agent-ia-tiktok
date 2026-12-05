/**
 * « Chambre 31 » — bande son. Musique ORIGINALE « Numbers » (Fa mineur, 92 BPM, boucle de 626 images) orchestrée comme une veillée d'hôtel :
 * mystérieuse au début, retenue à minuit, presque silencieuse à 3 h, sombre à la cave, tendre au souvenir, puis qui passe en MAJEUR quand la chambre 31 s'ouvre.
 * Bruitages synthétisés (src/audio/synth-hotel.ts). Tous les instants viennent des MOTS de la voix (jamais de temps fixes) ; la musique est toujours sous la voix.
 *
 * Plan sonore :
 *   1 façade et couloir : ville la nuit, porte tournante, lustre ; gonflement sur « chambre trente et un », coup grave ; pas feutrés dans le couloir
 *   2 réception : sonnette, plume sur le registre, tampon sur « ne pas ouvrir », scintillement de la clé
 *   3 restaurant : assiettes, gong grave sur la chaise haute, tic-tac ; minuit : coups de l'horloge, la musique se retire
 *   4 trois heures : cœur qui bat, tic-tac, trois coups, la clé qu'on décroche, sanglot étouffé de monsieur Paul
 *   5 ascenseur : grille de laiton, ding, descente ; la BERCEUSE fredonnée (mélodie originale) ; arrivée à la cave
 *   6 cave : air de cave, ampoule, gouttes, classeur, glissement de la fiche, cœur ; tampon sur « à vie », puis silence
 *   7 souvenir : pluie, orage, piano (la berceuse), cri de nouveau-né très doux, porte qui se ferme, pièces, serrure sur « jamais »
 *   8 chambre 31 : serrure, porte qui grince, LUMIÈRE DORÉE, musique en majeur, boîte à musique (la berceuse enfin résolue), berceau, tablier, lettre, larmes
 *   9 aube : oiseaux, accord majeur, note de piano finale, dernier tic
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { BAT, NUM, STEM, chef, ech, imageAvant, valides, type Pt } from "../numbers";
import { evenements } from "./histoire";

const O = (n: string) => `sfx/hotel/${n}.wav`;

export function sonsHotel(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = evenements(d.mot);
  const mot = d.mot;
  const sc = (i: number) => m.scenes[i]?.debut ?? 0;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];

  // ---------------------------------------------------------------- Instants (tous issus des mots)
  const tChambre = mot(0, 4);
  const tEntrer = mot(0, 19);
  const tDirection = mot(0, 25);
  const tReception = mot(1, 2);
  const tRegistre = mot(1, 7);
  const tOuvrir = mot(1, 22);
  const tCle = ev.cleBrille;
  const tIntacte = mot(1, 28);
  const tMinuit = ev.minuit;
  const tFinNarr = d.finNarration;
  const tLast = tFinNarr + 0.45;
  const tFreeze = imageAvant(tOuvrir - 0.02);
  const tFin = d.fin;

  // ================================================================ MUSIQUE (stems de Numbers)
  // S1-S2 : mystérieux et vivant dès la première image ; gonflement sur « chambre trente et un » ; tout se retire avant la scène 3
  c.piste(STEM("arpege"), G, 0.55, [[0, 0], [0.03, 0.8], [tEntrer, 0.8], [sc(1) - 0.2, 0.6], [sc(1) + 0.4, 0.7], [tIntacte, 0.7], [sc(2) - 0.05, 0.55], [tMinuit - 1.2, 0.5], [tMinuit - 0.2, 0], [sc(3) + 100, 0]], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [[0, 0], [0.03, 0.5], [sc(1), 0.4], [sc(2) - 0.05, 0.4], [ev.renvoie, 0.35], [tMinuit - 0.02, 0.35], ...ech(tMinuit, 0.35, 0), [sc(3) + 0.2, 0], [sc(3) + 0.9, 0.2], [ev.trois - 0.3, 0.2], [ev.trois + 0.1, 0.4], [ev.cleOff - 0.1, 0.4], [ev.cleOff + 0.3, 0], [sc(5) + 0.1, 0], [sc(5) + 1.4, 0.35], [ev.fiche + 0.8, 0.45], [mot(5, 34) + 0.03, 0.45], ...ech(mot(5, 34) + 0.1, 0.45, 0)], { niveau: NIV });
  c.piste(STEM("pad"), G, 0.4, [[0, 0], [0.5, 0.55], [sc(1) + 0.3, 0.55], [sc(2) - 0.1, 0.5], [ev.renvoie, 0.45], [tMinuit - 0.3, 0.4], [sc(3) + 0.8, 0.2], [ev.trois, 0.2], [ev.pleure - 0.3, 0.3], [ev.pleure + 0.5, 0.45], [sc(4) + 0.2, 0.3], [ev.fredonne + 0.2, 0.28], [ev.connaissais - 0.2, 0.28], [ev.connaissais + 0.5, 0.5], [ev.cave - 0.1, 0.45], [sc(5) + 0.6, 0.35], [mot(5, 24) - 0.4, 0.3], [mot(5, 24) + 0.4, 0.55], [mot(5, 34) + 0.03, 0.55], ...ech(mot(5, 34) + 0.08, 0.55, 0), [sc(6) + 0.6, 0], [sc(6) + 1.6, 0.5], [ev.jamais - 0.1, 0.5], ...ech(ev.jamais + 0.05, 0.5, 0)], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [0.3, 0.6], [sc(1) - 0.3, 0.5], [sc(1) + 0.5, 0.55], [tIntacte, 0.55], [sc(2) + 0.1, 0.4], [ev.renvoie, 0.3], [tMinuit - 0.4, 0], [ev.cleOff + 0.3, 0], [ev.pleure + 0.3, 0.3], [sc(4) - 0.2, 0.3], [ev.fredonne, 0], [ev.cave, 0], [ev.cave + 0.2, 0.4], [sc(5) + 0.8, 0.4], [mot(5, 24), 0.4], [mot(5, 34) + 0.03, 0.45], ...ech(mot(5, 34) + 0.08, 0.45, 0)], { niveau: NIV });
  // S4 « 3 h » : tension sourde, presque rien
  c.piste(STEM("tension"), G, 0.45, [[0, 0], [sc(3) + 0.4, 0], [ev.reste, 0.3], [ev.trois + 0.5, 0.35], [ev.cleOff + 0.1, 0.5], [ev.pleure - 0.2, 0.4], [sc(4) - 0.1, 0.3], [sc(4) + 1.0, 0], [sc(5) - 0.3, 0], [sc(5) + 1.0, 0.3], [mot(5, 22), 0.4], [mot(5, 34) + 0.03, 0.5], ...ech(mot(5, 34) + 0.08, 0.5, 0)], { niveau: NIV });
  c.piste(STEM("sourd"), G, 0.35, [[0, 0], [ev.cave + 0.1, 0], [sc(5) + 0.3, 0.45], [mot(5, 17), 0.3], [mot(5, 34) + 0.03, 0.4], ...ech(mot(5, 34) + 0.08, 0.4, 0)], { niveau: NIV });
  // S4-S5 : cordes graves quand Paul pleure et quand elle se reconnaît
  c.piste(STEM("cordes"), G, 0.5, [[0, 0], [ev.pleure - 0.1, 0], [ev.pleure + 0.8, 0.4], [sc(4) + 0.3, 0.3], [sc(4) + 1.3, 0], [ev.connaissais + 0.3, 0], [ev.connaissais + 1.0, 0.35], [ev.etage, 0.35], [ev.cave + 0.4, 0.3], [sc(5) + 0.8, 0], [mot(5, 24) - 0.1, 0], [mot(5, 24) + 0.5, 0.45], [mot(5, 34) + 0.03, 0.5], ...ech(mot(5, 34) + 0.08, 0.5, 0)], { niveau: NIV });
  // S7 : le souvenir ; ici seul le piano de la berceuse porte l'émotion (les cordes montent doucement sur « tempête »), tout se retire sur « jamais »
  c.piste(STEM("cordes"), G, 0.5, [[0, 0], [ev.tempete - 0.5, 0], [ev.tempete + 0.8, 0.35], [ev.partie, 0.4], [ev.paye, 0.3], [ev.jamais - 0.1, 0.3], ...ech(ev.jamais + 0.05, 0.3, 0)], { niveau: NIV });
  // S8 : la porte s'ouvre : tout passe en MAJEUR
  const tMaj = ev.porte - 0.45;
  c.piste(STEM("pad-majeur"), G, 0.3, [[0, 0], [tMaj, 0], [tMaj + 0.8, 0.55], [ev.l3 + 1.5, 0.55], [sc(8) + 2.0, 0.5], [mot(8, 12), 0.5], [tFinNarr, 0.45], [tFin - 0.15, 0.4], [tFin, 0]], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [[0, 0], [tMaj + 0.3, 0], [tMaj + 1.5, 0.35], [ev.l1, 0.35], [ev.l3 + 1.2, 0.45], [sc(8) + 0.5, 0.4], [mot(8, 12), 0.45], [tFinNarr, 0.35], [tFin - 0.15, 0.3], [tFin, 0]], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), G, 0.6, [[0, 0], [ev.berceau - 0.3, 0], [ev.berceau + 0.6, 0.4], [ev.l1 - 0.3, 0.35], [ev.l1 + 0.2, 0.2], [ev.l3 + 1.0, 0.2], [sc(8) + 0.4, 0.45], [mot(8, 12), 0.55], [mot(8, 13) - 0.1, 0.35], [mot(8, 17), 0.4], [tFinNarr, 0.5], [tFin - 0.2, 0.5], [tFin, 0]], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [ev.l3 + 1.0, 0], [sc(8) + 0.2, 0.3], [mot(8, 13) - 0.3, 0.3], [mot(8, 14), 0], [tFinNarr - 0.3, 0], [tFinNarr + 0.5, 0.3], [tFin - 0.3, 0.25], [tFin, 0]], { niveau: NIV });

  // ================================================================ AMBIANCES
  // S1 : ville la nuit puis air feutré du grand hall ; S2-S5 : hall, restaurant (air-hotel) ; S6 : cave ; S7 : pluie ; S8 : couloir ; S9 : aube
  c.piste(O("ville-nuit"), G, 0.4, [[0, 0.22], [1.6, 0.22], [2.8, 0], [tFinNarr, 0]], { periode: 8 });
  c.piste(O("air-hotel"), G, 0.45, [[0, 0], [1.2, 0.12], [sc(3) - 0.2, 0.1], [sc(3) + 0.6, 0.06], [ev.fredonne - 0.2, 0.05], [sc(5) - 0.1, 0.04], [sc(5) + 0.4, 0]], { periode: 8 });
  c.piste(O("air-cave"), G, 0.4, [[0, 0], [sc(5) - 0.3, 0], [sc(5) + 0.6, 0.2], [mot(5, 34), 0.2], ...ech(mot(5, 34) + 0.06, 0.2, 0.05), [sc(6) - 0.2, 0.02], [sc(6) + 0.4, 0]], { periode: 8 });
  c.piste(O("ampoule"), G, 0.4, [[0, 0], [sc(5) - 0.1, 0], [sc(5) + 0.7, 0.07], [mot(5, 34), 0.07], ...ech(mot(5, 34) + 0.06, 0.07, 0)], { periode: 4 });
  c.piste(O("pluie"), G, 0.45, [[0, 0], [sc(6) + 0.8, 0], [sc(6) + 2.2, 0.09], [ev.tempete - 0.3, 0.13], [ev.tempete + 1.0, 0.2], [ev.partie, 0.2], [ev.jamais - 0.4, 0.1], [ev.jamais + 0.1, 0.05], [sc(7) + 0.2, 0]], { periode: 8 });
  c.piste(O("air-hotel"), G, 0.45, [[0, 0], [sc(7) - 0.2, 0], [ev.porte + 0.4, 0.06], [ev.l3 + 1.0, 0.05], [sc(8) + 0.6, 0]], { periode: 8 });
  c.piste(O("oiseaux"), G, 0.5, [[0, 0], [sc(8) - 0.2, 0], [sc(8) + 0.6, 0.12], [mot(8, 12), 0.1], [tFinNarr + 0.5, 0.06], [tFin - 0.1, 0]], { periode: 6 });

  // ================================================================ BRUITAGES
  // ---- S1 : façade, hall, couloir vers la porte 31
  H(NUM("swell-grave"), 0.0, 0.14, { duck: 0.2, duree: tChambre + 0.05, fade: 0.1 });
  H(O("tournante"), 0.2, 0.2, { duck: 0.4 });
  H(O("lustre"), 1.5, 0.12, { duck: 0.5 });
  H(NUM("coup-basse"), tChambre + 0.02, 0.2, { duck: 0.2 });
  H(O("cle-brille"), mot(0, 7) + 0.1, 0.1, { duck: 0.5 });
  H(NUM("coup-basse-long"), tEntrer, 0.15, { duck: 0.2, fade: 1.0, duree: 2.4 });
  [3.45, 3.98, 4.5, 5.03, 5.55].forEach((t, i) => H(O(i % 2 ? "pas-moquette-b" : "pas-moquette-a"), t, 0.12, { duck: 0.5 }));
  H(O("lustre"), tDirection - 0.2, 0.08, { duck: 0.5 });

  // ---- S2 : la réception, le registre, la ligne qui ne change pas, la clé
  H(O("sonnette"), tReception, 0.12, { duck: 0.4 });
  H(O("page"), tRegistre - 0.1, 0.16, { duck: 0.4 });
  H(O("stylo"), mot(1, 14) - 0.05, 0.1, { duck: 0.5, duree: 1.6 });
  H(NUM("coup-basse"), tOuvrir - 0.02, 0.14, { duck: 0.2 });
  H(O("tampon"), tOuvrir + 0.12, 0.22, { duck: 0.3 });
  H(O("cle-brille"), tCle, 0.18, { duck: 0.4 });
  H(O("cle-decroche"), tCle + 0.7, 0.04, { duck: 0.5 });
  void tFreeze;

  // ---- S3 : restaurant, chaise haute, calendrier, Paul, minuit
  H(O("assiettes"), sc(2) + 0.1, 0.1, { duck: 0.5 });
  c.piste(NUM("murmure"), G, 0.5, [[0, 0], [sc(2) - 0.1, 0], [sc(2) + 0.5, 0.1], [ev.chaise + 1.5, 0.06], [ev.calendrier, 0.06], [tMinuit, 0.04], [sc(3) + 0.2, 0]], { periode: 8 });
  H(NUM("coup-basse-long"), ev.chaise + 0.15, 0.17, { duck: 0.2, fade: 1.0, duree: 2.6 });
  H(O("lustre"), ev.chaise + 1.5, 0.07, { duck: 0.5 });
  H(O("assiettes"), ev.calendrier - 0.4, 0.07, { duck: 0.5 });
  H(O("page"), ev.calendrier, 0.12, { duck: 0.4 });
  [ev.paul - 1.55, ev.paul - 1.15, ev.paul - 0.75, ev.paul - 0.35].forEach((t, i) => H(O(i % 2 ? "pas-marbre-b" : "pas-marbre-a"), t, 0.1 + 0.01 * i, { duck: 0.5 }));
  H(NUM("tic"), ev.renvoie + 0.05, 0.14, { duck: 0.3 });
  H(O("horloge-tictac"), ev.renvoie + 0.4, 0.14, { duck: 0.4, duree: 2.6, fade: 0.4 });
  H(O("horloge-coup"), tMinuit + 0.02, 0.26, { duck: 0.25, fade: 1.5, duree: 3.4 });
  H(O("horloge-coup"), tMinuit + 1.1, 0.2, { duck: 0.45, fade: 1.2, duree: 3.0 });

  // ---- S4 : il est resté ; trois heures ; la clé qu'on décroche ; Paul pleure
  H(O("coeur"), ev.reste - 0.1, 0.17, { duck: 0.4 });
  H(O("horloge-tictac"), ev.reste + 0.5, 0.14, { duck: 0.5, duree: 2.4, fade: 0.4 });
  H(O("horloge-coup"), ev.trois + 0.02, 0.18, { duck: 0.5, fade: 1.2, duree: 2.2 });
  H(O("horloge-coup"), ev.trois + 0.95, 0.15, { duck: 0.55, fade: 0.9, duree: 1.8 });
  H(O("pas-marbre-a"), ev.trois + 0.25, 0.1, { duck: 0.5 });
  H(O("pas-marbre-b"), ev.trois + 0.6, 0.1, { duck: 0.5 });
  H(O("cle-decroche"), ev.cleOff, 0.3, { duck: 0.25 });
  H(O("reniflement"), ev.pleure + 0.1, 0.1, { duck: 0.5 });
  H(O("sanglot"), ev.pleure + 0.5, 0.11, { duck: 0.4, fade: 0.7, duree: 3.0 });

  // ---- S5 : ascenseur : grille, ding, descente ; la berceuse fredonnée ; arrivée à la cave
  H(O("grille-laiton"), ev.ascFerme - 0.7, 0.26, { duck: 0.3 });
  H(O("ascenseur-ding"), ev.ascFerme + 0.5, 0.1, { duck: 0.5 });
  H(O("ascenseur-descente"), ev.ascFerme + 0.55, 0.2, { duck: 0.3, fade: 1.3, duree: Math.max(2, ev.cave - ev.ascFerme - 0.5) });
  H(O("berceuse-fredonnee"), ev.fredonne - 0.05, 0.3, { duck: 0.35, fade: 1.0, duree: Math.min(7.4, ev.etage - ev.fredonne + 0.6) });
  H(NUM("tic"), ev.connaissais + 0.05, 0.14, { duck: 0.3 });
  H(O("tissu"), ev.bouton - 0.1, 0.06, { duck: 0.5 });
  H(NUM("toc"), ev.bouton + 0.02, 0.2, { duck: 0.3 });
  H(O("ascenseur-arrivee"), ev.cave + 0.0 - 1.1, 0.2, { duck: 0.35, duree: 3.0, fade: 0.4 });

  // ---- S6 : la cave, le classeur, la fiche, le cœur, le tampon
  [sc(5) + 0.15, sc(5) + 0.55, sc(5) + 0.95].forEach((t, i) => H(O(i % 2 ? "pas-cave-b" : "pas-cave-a"), t, 0.14, { duck: 0.5 }));
  H(O("classeur"), mot(5, 4) - 0.9, 0.18, { duck: 0.4 });
  H(O("goutte"), mot(5, 2) + 0.1, 0.1, { duck: 0.5 });
  H(O("fiche"), mot(5, 8) - 0.2, 0.2, { duck: 0.4 });
  H(O("papier-plie"), ev.fiche + 0.7, 0.12, { duck: 0.5 });
  H(O("goutte"), mot(5, 17) + 0.2, 0.08, { duck: 0.5 });
  H(NUM("swell-grave"), mot(5, 24) - 0.5, 0.15, { duck: 0.3, duree: 2.0, fade: 0.4 });
  H(O("coeur"), mot(5, 26) + 0.1, 0.18, { duck: 0.45 });
  H(O("coeur"), mot(5, 30) + 0.3, 0.2, { duck: 0.45 });
  H(O("tampon"), ev.vie - 0.02, 0.3, { duck: 0.25 });
  H(NUM("coup-basse-long"), ev.vie - 0.02, 0.17, { duck: 0.2, fade: 0.8, duree: 2.0 });

  // ---- S7 : le souvenir : le piano de la berceuse (sa dernière note, en suspens, tombe sur « jamais »), la pluie, l'orage, le nouveau-né, la porte, la serrure
  H(O("berceuse-piano"), ev.jamais - 7.35, 0.2, { duck: 0.4, fade: 0.9, duree: 7.9 });
  H(O("page"), sc(6) + 0.1, 0.08, { duck: 0.5 });
  H(O("bebe-pleure"), ev.monde + 0.55, 0.1, { duck: 0.55, fade: 0.8, duree: 2.7 });
  H(O("eclair"), ev.tempete - 0.05, 0.2, { duck: 0.3 });
  H(O("tonnerre"), ev.tempete + 0.05, 0.22, { duck: 0.35, fade: 1.2, duree: 4.2 });
  H(O("porte-ferme"), ev.partie + 0.6, 0.22, { duck: 0.3 });
  H(O("pieces"), ev.paye + 0.0, 0.18, { duck: 0.4 });
  H(O("stylo"), ev.paye + 0.5, 0.08, { duck: 0.5, duree: 1.2 });
  H(O("serrure"), ev.jamais + 0.12, 0.26, { duck: 0.25 });
  H(NUM("coup-basse"), ev.jamais + 0.12, 0.2, { duck: 0.2 });

  // ---- S8 : la clé, la porte, la lumière dorée ; la boîte à musique ; berceau, tablier, lettre, larmes
  H(O("cle-decroche"), ev.cle + 0.05, 0.14, { duck: 0.4 });
  H(O("pas-moquette-a"), ev.cle + 0.35, 0.1, { duck: 0.5 });
  H(O("pas-moquette-b"), ev.cle + 0.75, 0.1, { duck: 0.5 });
  H(O("serrure"), ev.porte - 0.75, 0.3, { duck: 0.3 });
  H(O("porte-grince"), ev.porte - 0.4, 0.2, { duck: 0.4, fade: 0.8, duree: 2.6 });
  H(O("lumiere-doree"), tMaj, 0.26, { duck: 0.35, fade: 1.5, duree: 6.5 });
  [ev.porte + 0.5, ev.porte + 0.85, ev.porte + 1.2, ev.porte + 1.55, ev.porte + 1.9, ev.porte + 2.25].forEach((t, i) => H(O(i % 2 ? "pas-moquette-b" : "pas-moquette-a"), t, 0.1, { duck: 0.5 }));
  H(O("boite-musique"), ev.l3 + 0.45 - 6.43, 0.22, { duck: 0.45, fade: 1.8, duree: 11.0 });
  H(O("berceau-balance"), ev.berceau + 0.3, 0.1, { duck: 0.5, fade: 0.5, duree: 3.4 });
  H(O("tissu"), ev.tablier, 0.1, { duck: 0.5 });
  H(O("papier-plie"), ev.lettre + 0.1, 0.14, { duck: 0.45 });
  H(O("reniflement"), ev.l2 + 0.2, 0.09, { duck: 0.5 });
  H(O("sanglot"), ev.l2 + 0.6, 0.08, { duck: 0.5, fade: 0.8, duree: 2.4 });
  H(O("cle-brille"), ev.l3 + 0.5, 0.12, { duck: 0.5 });

  // ---- S9 : aube ; la règle ne protégeait pas une chambre : elle m'attendait ; la question finale ; dernier tic
  H(O("lustre"), sc(8) + 0.4, 0.08, { duck: 0.5 });
  H(O("cle-brille"), mot(8, 11), 0.12, { duck: 0.5 });
  H(O("piano-final"), mot(8, 14) - 0.1, 0.17, { duck: 0.4, fade: 1.6, duree: Math.max(3, tFin - mot(8, 14) + 0.1) });
  {
    // un tic d'horloge sur deux battements, le dernier pose la fin
    const pas = BAT * 2;
    const ts: number[] = [];
    for (let t = tLast; t > mot(8, 15) - 0.1; t -= pas) ts.unshift(t);
    ts.forEach((t, i) => H(NUM(i % 2 ? "toc" : "tic"), t, i === ts.length - 1 ? 0.26 : 0.14, { duck: 0.3 }));
  }

  return valides(c.sons);
}
