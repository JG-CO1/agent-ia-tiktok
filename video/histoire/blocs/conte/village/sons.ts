/**
 * « Dans ce village, quand quelqu'un pleure, tout le monde s'arrête… » — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, Fa mineur,
 * boucle de 626 images) orchestrée pour cette histoire + bruitages synthétisés (src/audio/synth-village.ts). Tous les instants viennent des événements de
 * l'histoire, eux-mêmes calés sur les MOTS de la voix (jamais de temps fixes) ; la musique reste sous la voix (ducking sur la présence des mots).
 *
 * Plan sonore :
 *   1 la règle : fontaine, feuilles ; le bambin pleure : la cloche sonne un coup, le gel tombe (onde de verre), le village retient son souffle (bourdon glacé), les
 *     yeux se ferment ; carillon de dégel, tout repart
 *   2 le bébé : même gel sur la rue entière (eau de la fontaine figée), seul le narrateur bouge ; pas sur les pavés ; le vent revient
 *   3 21 h 37 : la grande cloche (volée de coups sur « sonne »), gel, silence, la cloche continue seule, tension
 *   4 la photo : pas, la carafe suspendue, sanglot lointain sur « sanglote »
 *   5 papa : retour en arrière (plus de gel) : pluie fine du cimetière, piano ; cuisine (cuillère) ; chambre : oiseaux, goutte sur l'oreiller
 *   6 l'enquête : gel de nouveau, bourdon, soupe, cœur sous la main
 *   7 la joue : fontaine figée, chaleur sur la joue, la goutte qui coule
 *   8 moi : sanglots tout près, le village retient son souffle
 *   9 pour de vrai : sanglots, la cloche reprend, elle s'éteint (étouffée), DÉGEL (grande vague chaude), les yeux se rouvrent
 *  10 les bras : pas qui courent, porte, étreinte, cœur, accord, note finale.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, ech, imageAvant, valides, type Pt } from "../numbers";
import { coupsCloche } from "./temps";

const O = (n: string) => `sfx/village/${n}.wav`;

export function sonsVillage(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const sc = (i: number) => m.scenes[i]?.debut ?? 0;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];

  // ---------------------------------------------------------------- Instants
  const tFlash = ev.tout9;
  const tFinMus = d.fin - 0.5;
  const tFinNarr = d.finNarration;
  // fenêtres de gel (sons) : [début, fin]
  const g1: [number, number] = [ev.arrete, ev.fini];
  const g2: [number, number] = [ev.fige, ev.seul + 0.55];
  const g3: [number, number] = [ev.fige3 - 0.1, ev.tout9];
  // le retour en arrière (scène 5 : obsèques, cuisine, chambre) n'est pas figé
  const f0 = sc(4);
  const f1 = sc(5);

  // ---------------------------------------------------------------- Bourdon glacé (le temps retient son souffle)
  c.piste(O("gel-boucle"), G, 0.4, [
    [0, 0], [g1[0] + 0.1, 0], [g1[0] + 0.8, 0.55], [g1[1] - 0.3, 0.55], [g1[1] + 0.2, 0],
    [g2[0] + 0.1, 0], [g2[0] + 0.8, 0.55], [g2[1] - 0.2, 0.55], [g2[1] + 0.5, 0],
    [g3[0] + 0.1, 0], [g3[0] + 1.0, 0.5], [f0 - 0.4, 0.5], [f0 + 0.5, 0.0],
    [f1 - 0.3, 0], [f1 + 0.6, 0.5], [ev.cloche9 - 0.3, 0.5], [ev.cloche9 + 0.6, 0.3], [ev.tue, 0.3], [ev.tue + 0.15, 0],
  ], { periode: 8, niveau: NIV });

  // ---------------------------------------------------------------- Ambiances de vie (qui s'arrêtent net au gel)
  c.piste(O("fontaine"), G, 0.5, [
    [0, 0], [0.1, 0.35], ...ech(g1[0] + 0.3, 0.35, 0), [g1[1] + 0.1, 0], [g1[1] + 0.6, 0.35],
    ...ech(g2[0] + 0.3, 0.35, 0), [g2[1] + 0.3, 0], [g2[1] + 1.0, 0.3], [ev.heures + 0.8, 0.3], ...ech(ev.fige3 + 0.1, 0.3, 0),
    [ev.tout9 + 0.05, 0], [ev.tout9 + 0.6, 0.4], [tFinMus - 1.0, 0.3], [d.fin, 0],
  ], { periode: 8 });
  c.piste(O("feuilles"), G, 0.5, [
    [0, 0], [0.4, 0.3], ...ech(g1[0] + 0.3, 0.3, 0), [g1[1] + 0.2, 0], [g1[1] + 1.0, 0.3],
    ...ech(g2[0] + 0.3, 0.3, 0), [ev.vent - 0.2, 0], [ev.vent + 0.3, 0.4], [ev.droit, 0.35], [ev.seul + 0.5, 0.0],
    [ev.seul + 1.2, 0.3], [ev.heures + 1.0, 0.3], ...ech(ev.fige3 + 0.1, 0.3, 0),
    [ev.tout9 + 0.05, 0], [ev.tout9 + 0.8, 0.4], [tFinMus - 1.0, 0.3], [d.fin, 0],
  ], { periode: 8 });
  // cimetière : pluie fine pendant le retour en arrière (obsèques)
  c.piste(O("pluie"), G, 0.5, [[0, 0], [f0 - 0.3, 0], [f0 + 0.6, 0.4], [ev.depuis - 0.4, 0.4], [ev.depuis + 0.3, 0], [d.fin, 0]], { periode: 8 });
  // matin de la chambre : oiseaux
  H(O("oiseaux-matin"), ev.matin - 0.1, 0.22, { duck: 0.5, fade: 0.8, duree: Math.max(3, f1 - ev.matin + 0.1) });

  // ---------------------------------------------------------------- Musique (stems)
  // scène 1 → 2 : Numbers dès le début ; l'arpège et les ticks s'arrêtent dans les gels
  c.piste(STEM("arpege"), G, 0.55, [
    [0, 0], [0.03, 0.7], ...ech(g1[0], 0.7, 0), [g1[1], 0], [g1[1] + 0.4, 0.6], ...ech(g2[0], 0.6, 0), [g2[1] + 0.2, 0], [g2[1] + 1.0, 0.4],
    [ev.heures - 0.3, 0.45], ...ech(ev.cloche - 0.05, 0.45, 0), [ev.tue + 0.2, 0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("pad"), G, 0.4, [
    [0, 0], [0.4, 0.5], [g1[0], 0.5], [g1[0] + 0.5, 0.25], [g1[1], 0.3], [g1[1] + 0.6, 0.5], [g2[0], 0.45], [g2[0] + 0.5, 0.25], [g2[1] + 0.2, 0.3],
    [ev.heures, 0.45], [ev.fige3, 0.3], [f0 - 0.2, 0.3], [f0 + 0.8, 0.45], [f1 - 0.4, 0.4], [f1 + 0.5, 0.3], [ev.cloche9 - 0.2, 0.3], ...ech(ev.tue, 0.3, 0), [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [
    [0, 0], [0.05, 0.6], ...ech(g1[0] + 0.1, 0.6, 0), [g1[1] + 0.3, 0], [g1[1] + 0.8, 0.5], ...ech(g2[0] + 0.1, 0.5, 0),
    [g2[1] + 1.0, 0], [ev.heures, 0.4], [ev.cloche, 0.5], [ev.fige3 + 0.4, 0.35], [f0 - 0.1, 0.0],
    [f1 + 0.3, 0.4], [ev.cercle - 0.2, 0.4], [ev.cercle + 0.4, 0.55], [ev.cloche9, 0.5], ...ech(ev.tue, 0.5, 0), [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [
    [0, 0], [0.03, 0.4], ...ech(g1[0], 0.4, 0), [g1[1] + 0.5, 0], [g1[1] + 1.0, 0.35], ...ech(g2[0], 0.35, 0),
    [ev.heures - 0.5, 0], [ev.heures, 0.4], [ev.cloche, 0.5], [ev.fige3, 0.5], ...ech(ev.fige3 + 0.5, 0.5, 0),
    [ev.s6, 0], [ev.s6 + 0.5, 0.3], ...ech(ev.main6, 0.3, 0), [d.fin, 0],
  ], { niveau: NIV });
  // les gels et leur tension : le grave monte, jamais de rythme
  c.piste(STEM("tension"), G, 0.45, [
    [0, 0], [ev.heures, 0], [ev.heures + 0.6, 0.3], [ev.cloche, 0.4], ...ech(ev.fige3 + 0.1, 0.4, 0), [ev.fige3 + 0.5, 0.3], [ev.seul3, 0.35], [ev.bouger, 0.4], [f0 - 0.4, 0.2], [f0 + 0.3, 0],
    [ev.s6, 0], [ev.fige6 - 0.1, 0.0], [ev.fige6 + 0.4, 0.4], [ev.coeur6, 0.45], [ev.yeux6, 0.5], [ev.personne + 0.4, 0.3], [sc(6) - 0.2, 0],
    [ev.s8 + 2.0, 0], [ev.retenait - 0.2, 0.3], [ev.souffle, 0.45], [sc(8) - 0.3, 0.4], [ev.pleure9, 0.2], [ev.bout, 0.4], [ev.cloche9, 0.5], ...ech(ev.tue, 0.5, 0), [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("sourd"), G, 0.35, [
    [0, 0], [ev.fige3 + 0.5, 0], [ev.fige3 + 1.2, 0.4], [ev.bouger, 0.4], [f0 - 0.3, 0], [ev.fige6, 0], [ev.fige6 + 0.5, 0.35], [ev.personne, 0.4], [sc(6) - 0.1, 0],
    [ev.retenait, 0], [ev.retenait + 0.3, 0.4], [ev.cloche9, 0.4], ...ech(ev.tue, 0.4, 0), [d.fin, 0],
  ], { niveau: NIV });
  // le thème de piano : pour papa, pour la joue, pour les bras
  c.piste(STEM("theme"), G, 0.35, [
    [0, 0], [ev.mort - 0.3, 0], [ev.papa - 0.1, 0.4], [ev.larme + 0.3, 0.4], [ev.depuis, 0.2], [ev.oreiller, 0.3], [f1 - 0.2, 0.1], [f1 + 0.3, 0],
    [ev.chaud - 0.3, 0], [ev.chaud + 0.3, 0.35], [ev.touche + 0.5, 0.4], [sc(7) - 0.2, 0.1], [sc(7) + 0.3, 0],
    [ev.bras - 0.2, 0], [ev.bras + 0.4, 0.4], [ev.toi, 0.4], [ev.derniere, 0.25], [tFinNarr, 0.2], [tFinMus, 0.05], [d.fin, 0],
  ], { niveau: NIV });
  // le retour en arrière : cordes douces ; puis elles montent jusqu'à la cloche de la fin
  c.piste(STEM("cordes"), G, 0.5, [
    [0, 0], [ev.papa, 0], [ev.papa + 0.8, 0.4], [ev.larme, 0.45], [f1 - 0.2, 0.3], [f1 + 0.4, 0.0],
    [ev.cercle - 0.2, 0], [ev.cercle + 0.4, 0.3], [ev.retenait, 0.4], [ev.pleure9, 0.45], [ev.bout, 0.5], [ev.cloche9, 0.6], ...ech(ev.tue, 0.6, 0), [d.fin, 0],
  ], { niveau: NIV });
  // dégel : tout en majeur
  c.piste(STEM("pad-majeur"), G, 0.3, [[0, 0], [tFlash - 0.05, 0], [tFlash + 0.5, 0.55], [ev.rouvert, 0.5], [ev.couru, 0.5], [ev.bras + 0.8, 0.5], [ev.derniere, 0.4], [tFinMus, 0.1], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [[0, 0], [tFlash - 0.05, 0], [tFlash + 0.5, 0.45], [ev.couru, 0.4], [ev.bras - 0.2, 0.4], [ev.bras + 0.6, 0.45], [ev.toi, 0.4], [ev.derniere, 0.2], [tFinMus, 0.06], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), G, 0.6, [[0, 0], [ev.rouvert - 0.2, 0], [ev.rouvert + 0.4, 0.45], [ev.couru, 0.5], [ev.bras + 0.3, 0.5], [ev.toi, 0.45], [ev.derniere - 0.3, 0.3], [tFinNarr, 0.0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("arpege-rapide"), G, 0.6, [[0, 0], [ev.couru - 0.3, 0], [ev.couru + 0.1, 0.4], [ev.bras - 0.05, 0.5], ...ech(ev.bras + 0.1, 0.5, 0), [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [ev.bras, 0], [ev.bras + 0.8, 0.35], [tFinNarr, 0.3], [tFinMus, 0], [d.fin, 0]], { niveau: NIV });

  // ---------------------------------------------------------------- Scène 1 : la règle, le bambin pleure, le premier gel
  H(O("cloche-b"), ev.arrete - 0.12, 0.2, { duck: 0.3, fade: 1.2, duree: 4.5 });
  H(O("gel-onde"), ev.arrete - 0.05, 0.28, { duck: 0.3 });
  H(O("eau-gelee"), ev.arrete + 0.12, 0.2, { duck: 0.4 });
  H(O("souffle-grand"), ev.arrete + 0.3, 0.12, { duck: 0.5 });
  H(NUM("coup-basse"), ev.arrete + 0.1, 0.16, { duck: 0.2 });
  H(O("yeux-rouvrent"), ev.fini - 0.05, 0.2, { duck: 0.3 });
  H(O("degel"), ev.fini - 0.2, 0.12, { duck: 0.4, fade: 1.0, duree: 4.0 });

  // ---------------------------------------------------------------- Scène 2 : le bébé hurle, la rue se fige ; le narrateur seul marche sur les pavés
  H(O("gel-onde"), ev.fige - 0.1, 0.3, { duck: 0.3 });
  H(O("eau-gelee"), ev.fige, 0.24, { duck: 0.4 });
  H(O("cloche-b"), ev.fige - 0.2, 0.14, { duck: 0.4, fade: 1.2, duree: 4.0 });
  H(O("souffle-grand"), ev.fige + 0.4, 0.1, { duck: 0.5 });
  H(NUM("coup-basse"), ev.fige + 0.1, 0.18, { duck: 0.2 });
  H(O("yeux-rouvrent"), ev.seul + 0.4, 0.14, { duck: 0.4 });
  H(O("degel"), ev.seul + 0.3, 0.1, { duck: 0.4, fade: 1.0, duree: 4.0 });
  H(NUM("vent"), ev.vent - 0.3, 0.1, { duck: 0.5, fade: 0.8, duree: 3.0 });

  // les pas du narrateur (le seul à bouger) : à pied sur les pavés, par pas alternés ; les pas se calent sur la marche réelle
  const pas = (t0: number, t1: number, gap: number, vol: number) => {
    let k = 0;
    for (let t = t0; t < t1; t += gap, k++) H(NUM(k % 2 ? "pas-pierre-b" : "pas-pierre-a"), t, vol, { duck: 0.55 });
  };
  pas(12.5, ev.fige3 - 0.2, 0.46, 0.1);
  pas(ev.fige3 + 0.6, ev.fige3 + 2.2, 0.36, 0.1);
  pas(ev.s4 + 0.1, ev.s4 + 2.6, 0.43, 0.1);
  pas(ev.s6 + 0.1, ev.s6 + 1.3, 0.42, 0.1);
  pas(ev.rouvert + 0.7, ev.rouvert + 2.4, 0.33, 0.1);

  // ---------------------------------------------------------------- Scène 3 : 21 h 37, la cloche
  coupsCloche(ev).forEach((t, i) => {
    if (i < 3) H(O("cloche-a"), t - 0.04, 0.42 - 0.02 * i, { duck: 0.25, fade: 0.9, duree: 5.5 });
    else H(O("cloche-b"), t - 0.04, 0.3, { duck: 0.3, fade: 0.9, duree: 4.5 });
  });
  H(O("gel-onde"), ev.fige3 - 0.1, 0.34, { duck: 0.3 });
  H(O("eau-gelee"), ev.fige3 + 0.05, 0.26, { duck: 0.4 });
  H(O("souffle-grand"), ev.fige3 + 0.5, 0.12, { duck: 0.5 });
  H(NUM("coup-basse-long"), ev.fige3 + 0.1, 0.22, { duck: 0.2 });

  // ---------------------------------------------------------------- Scène 4 : la photo (la carafe suspendue) ; la voisine pleure plus loin
  H(NUM("poussiere"), ev.suspendue - 0.1, 0.1, { duck: 0.5 });
  H(O("cuillere"), ev.lait + 0.05, 0.1, { duck: 0.5 });
  H(O("sanglot-loin"), ev.sanglote - 0.1, 0.22, { duck: 0.55, fade: 0.9, duree: 5.0 });
  H(NUM("murmure"), ev.part - 0.2, 0.1, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 5 : papa — obsèques, cuisine, chambre
  H(O("cloche-b"), ev.obseques - 0.1, 0.1, { duck: 0.4, fade: 1.2, duree: 4.0 });
  H(O("sanglot-loin"), ev.felicite, 0.12, { duck: 0.6, fade: 0.8, duree: 4.0 });
  H(O("larme"), ev.larme + 0.3, 0.2, { duck: 0.5 });
  H(O("cuillere"), ev.evite - 0.2, 0.16, { duck: 0.55 });
  H(O("porte-vite"), ev.maman5 + 0.2, 0.1, { duck: 0.5 });
  H(O("goutte"), ev.oreiller + 0.15, 0.2, { duck: 0.5 });
  H(O("goutte"), ev.trempe - 0.05, 0.22, { duck: 0.5 });
  H(O("larme"), ev.trempe + 0.6, 0.16, { duck: 0.5 });
  H(O("note-seule"), ev.pleuvoir - 0.2, 0.12, { duck: 0.4, fade: 1.2, duree: 3.8 });

  // ---------------------------------------------------------------- Scène 6 : l'enquête dans le village figé
  H(O("gel-onde"), ev.fige6 - 0.2, 0.14, { duck: 0.4 });
  H(O("cuillere"), ev.soupe + 0.2, 0.14, { duck: 0.5 });
  pas(ev.main6 - 1.0, ev.main6 - 0.1, 0.42, 0.08);
  H(O("coeur"), ev.coeur6 + 0.05, 0.3, { duck: 0.25 });
  H(O("coeur"), ev.coeur6 + 1.0, 0.22, { duck: 0.25 });
  H(O("souffle-grand"), ev.yeux6 - 0.1, 0.1, { duck: 0.5 });
  H(NUM("swell-grave"), ev.personne - 0.1, 0.16, { duck: 0.3 });

  // ---------------------------------------------------------------- Scène 7 : la joue
  H(O("souffle-grand"), ev.figee - 0.1, 0.08, { duck: 0.5 });
  H(O("chaud"), ev.chaud - 0.1, 0.32, { duck: 0.35, fade: 0.9, duree: 3.4 });
  H(O("note-seule"), ev.joue - 0.3, 0.14, { duck: 0.4, fade: 1.2, duree: 4.0 });
  H(O("coeur"), ev.touche + 0.05, 0.22, { duck: 0.3 });
  H(O("goutte"), ev.trempee + 0.05, 0.26, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 8 : moi, les larmes, le cercle, le village retient son souffle
  H(O("larme"), ev.larmes8 + 0.1, 0.18, { duck: 0.5 });
  H(O("larme"), ev.coulaient + 0.4, 0.14, { duck: 0.5 });
  H(O("sanglots-fort"), ev.pleurait8 - 0.2, 0.2, { duck: 0.5, fade: 0.9, duree: 4.5 });
  H(O("souffle-grand"), ev.cercle - 0.2, 0.18, { duck: 0.4 });
  H(O("gel-onde"), ev.cercle - 0.1, 0.12, { duck: 0.4 });
  H(NUM("swell-grave"), ev.retenait, 0.2, { duck: 0.3 });
  H(O("souffle-grand"), ev.retenait + 0.3, 0.14, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 9 : pour de vrai — il pleure à genoux, la cloche reprend, s'éteint, DÉGEL
  H(O("sanglots-fort"), ev.pleure9 - 0.15, 0.34, { duck: 0.45, fade: 0.8, duree: Math.max(3, ev.bout - ev.pleure9 + 1.2) });
  H(O("larme"), ev.vrai + 0.2, 0.16, { duck: 0.5 });
  H(O("cloche-a"), ev.cloche9 - 0.05, 0.4, { duck: 0.25, fade: 1.0, duree: 5.0 });
  H(O("cloche-tue"), ev.tue - 0.1, 0.36, { duck: 0.2, duree: 4.0 });
  H(O("degel"), tFlash - 0.12, 0.42, { duck: 0.2, fade: 1.5, duree: 6.5 });
  H(NUM("coup-basse-long"), tFlash - 0.1, 0.2, { duck: 0.2 });
  H(O("yeux-rouvrent"), ev.rouvert - 0.2, 0.3, { duck: 0.3 });
  H(O("fontaine"), tFlash + 0.15, 0.18, { duck: 0.5, fade: 0.6, duree: 5.0 });
  H(O("oiseaux-matin"), ev.yeux9 - 0.2, 0.12, { duck: 0.5, fade: 0.8, duree: 3.5 });

  // ---------------------------------------------------------------- Scène 10 : maman court, la porte, l'étreinte
  H(O("porte-vite"), ev.couru - 0.9, 0.2, { duck: 0.3 });
  for (let k = 0, t = ev.couru - 0.6; t < ev.bras - 0.1; k++, t += 0.17) H(NUM(k % 2 ? "pas-pierre-b" : "pas-pierre-a"), t, 0.15, { duck: 0.5 });
  H(O("etreinte-tissu"), ev.bras - 0.1, 0.24, { duck: 0.3 });
  H(O("accord-bras"), ev.bras - 0.05, 0.26, { duck: 0.4, fade: 1.5, duree: Math.max(4, ev.toi + 1.0 - ev.bras) });
  H(O("coeur"), ev.bras + 0.6, 0.16, { duck: 0.3 });
  H(O("coeur"), ev.bras + 1.6, 0.1, { duck: 0.3 });
  H(O("larme"), ev.murmure + 0.2, 0.1, { duck: 0.5 });
  H(O("note-seule"), ev.toi - 0.2, 0.16, { duck: 0.4, fade: 1.4, duree: 4.2 });
  H(O("note-finale"), ev.derniere - 0.1, 0.14, { duck: 0.45, fade: 1.8, duree: Math.max(3, d.fin - ev.derniere) });
  H(O("note-finale"), ev.sache - 0.1, 0.08, { duck: 0.5, fade: 1.8, duree: Math.max(3, d.fin - ev.sache) });
  void imageAvant;

  return valides(c.sons);
}
