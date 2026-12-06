/**
 * « Règle n°3 / La Statue » — bande son. Musique ORIGINALE « Numbers » (src/audio/synth-numbers.ts : Fa mineur, 92 BPM, boucle de 8 mesures = 626 images)
 * orchestrée pour cette histoire + bruitages synthétisés (src/audio/synth-statue.ts). Tous les instants viennent des événements de l'histoire, eux-mêmes
 * calés sur les MOTS de la voix (jamais de temps fixes) ; la musique est toujours sous la voix (ducking) ; les stems sont joués par tuiles de 626 images.
 *
 * Plan sonore :
 *   1 la règle : vent de la place, réverbère qui grésille, pas des passants (main sur la bouche), grain de poussière sur « apprend »
 *   2 les bras ouverts : grincement de pierre, murmure sans paroles à l'oreille, pas pressés, cloche lointaine sur « silence »
 *   3 les soirs : pas du garçon, banc qui grince, feuilles, cloche et grillons qui varient d'un soir à l'autre, maison vide
 *   4 le doigt (frottement, claquement sec, poussière), la tête (long grincement), souffle de pierre
 *   5 « tais-toi » chuchoté, lèvres de pierre (grain, poussière), murmure répété, « Maman me manque »
 *   6 la lueur naît (nappe cristalline, étincelles), la voix dorée de la mère ; la musique se tait un instant avant
 *   7 le souvenir : carillon d'entrée, pas de la mère, murmure du lacet, parchemin, sceau, vote, toux ; carillon de retour
 *   8 la cloche, les genoux de pierre qui plient, la main sur la tête, la voix dorée, « je savais que tu viendrais »
 *   9 larmes, bras qui s'ouvrent, étreinte (tissu, soupir, accord chaud), cœur, pétales d'or, lavande
 *  10 voix haute, murmure de réponse, note de piano sur la question, cloche lointaine, dernière note
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, ech, imageAvant, valides, type Pt } from "../numbers";

const O = (n: string) => `sfx/statue/${n}.wav`;

export function sonsStatue(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const sc = (i: number) => m.scenes[i]?.debut ?? 0;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];
  const tFin = d.fin;
  const tFinMus = tFin - 0.5;
  const tG1 = ev.g1A;
  const tCoupe = imageAvant(tG1 - 0.35);

  // ---------------------------------------------------------------- Musique (stems)
  // 1-2 : pad grave, ticks discrets (la règle), tension sur « apprend »
  c.piste(STEM("pad"), G, 0.5, [[0, 0], [0.5, 0.42], [sc(1) + 0.5, 0.36], [sc(2) - 0.2, 0.3], [sc(2) + 0.8, 0.34], [sc(3) + 0.3, 0.3], [sc(4) - 0.3, 0.3], [sc(4) + 0.6, 0.38], ...ech(tCoupe, 0.38, 0)], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [[0, 0], [0.03, 0.34], [ev.apprend + 0.4, 0.34], [sc(1) + 0.3, 0.1], [ev.retient, 0.1], [sc(2) - 0.3, 0.0], [ev.doigtA - 0.2, 0], [ev.doigtB + 0.3, 0.3], [sc(4) + 0.4, 0.38], ...ech(tCoupe, 0.38, 0)], { niveau: NIV });
  c.piste(STEM("tension"), G, 0.45, [[0, 0], [ev.jamais, 0], [ev.apprend - 0.3, 0.3], [sc(1) + 0.5, 0.15], [ev.silence - 0.2, 0], [ev.doigtA - 0.2, 0], [ev.doigtB, 0.35], [ev.teteB, 0.35], [sc(4) + 0.5, 0.28], [ev.bougeA, 0.38], ...ech(tCoupe, 0.38, 0)], { niveau: NIV });
  // 3 : les soirs : arpège doux
  c.piste(STEM("arpege"), G, 0.55, [[0, 0], [sc(2) + 0.3, 0], [sc(2) + 1.4, 0.4], [ev.soirD, 0.34], [sc(3) - 0.2, 0.0]], { niveau: NIV });
  c.piste(STEM("sourd"), G, 0.35, [[0, 0], [ev.doigtA - 0.3, 0], [ev.doigtA + 0.2, 0.4], [sc(4) + 1.0, 0.4], ...ech(tCoupe, 0.4, 0)], { niveau: NIV });
  // 6 : silence net avant la voix, puis le thème de piano quand la voix de maman paraît
  c.piste(STEM("theme"), G, 0.4, [[0, 0], [ev.voixMaman - 0.3, 0], [ev.voixMaman + 0.4, 0.38], [sc(6) - 0.1, 0.42], [ev.regle7 - 0.2, 0.4], [ev.annee, 0.3], [ev.annee + 0.6, 0.0], [ev.g2A - 0.4, 0], [ev.g2A + 0.4, 0.36], [ev.ouvreA, 0.36], [ev.ouvreA + 1.0, 0.0], [ev.question - 0.3, 0], [ev.question + 0.5, 0.3], [tFinMus, 0.1], [tFin, 0]], { niveau: NIV });
  c.piste(STEM("cordes"), G, 0.5, [[0, 0], [ev.voixMaman + 0.6, 0], [ev.voixMaman + 1.6, 0.34], [sc(6) + 0.3, 0.4], [ev.malade + 0.6, 0.4], [sc(7) - 0.2, 0.2], [ev.mainA, 0.36], [ev.g2B, 0.4], [sc(8) + 0.5, 0.3], [ev.ouvreA - 0.2, 0.0]], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [sc(6) + 0.2, 0], [sc(6) + 1.0, 0.34], [ev.annee - 0.2, 0.34], [ev.annee + 0.6, 0], [ev.agenA - 0.3, 0], [ev.agenB, 0.3], [sc(8) - 0.2, 0.3], [ev.ouvreA - 0.3, 0.0]], { niveau: NIV });
  // 9 : lumière chaude : majeur
  c.piste(STEM("pad-majeur"), G, 0.35, [[0, 0], [ev.ouvreA - 0.5, 0], [ev.ouvreA + 0.6, 0.42], [ev.lavande + 1.0, 0.45], [ev.question - 0.3, 0.38], [tFinMus, 0.16], [tFin, 0]], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [[0, 0], [ev.ouvreA - 0.2, 0], [ev.ouvreA + 0.9, 0.34], [ev.embA, 0.42], [ev.lavande + 1.0, 0.44], [ev.question, 0.3], [tFinMus, 0.1], [tFin, 0]], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), G, 0.6, [[0, 0], [ev.embA - 0.1, 0], [ev.embA + 0.5, 0.45], [ev.lavande + 1.0, 0.45], [sc(9) + 0.5, 0.3], ...ech(ev.question - 0.02, 0.3, 0), [tFin, 0]], { niveau: NIV });

  // ---------------------------------------------------------------- Ambiances
  c.piste(O("vent-place"), G, 0.5, [[0, 0], [0.1, 0.34], [ev.silence + 0.3, 0.2], [sc(2) + 0.3, 0.3], [sc(4), 0.34], ...ech(tCoupe, 0.34, 0.1), [tG1 + 1.2, 0.3], [sc(6) + 0.2, 0.1], [sc(7) - 0.3, 0.1], [sc(7) + 0.5, 0.32], [ev.ouvreA, 0.2], [ev.embB + 0.5, 0.12], [tFin - 1.0, 0.14], [tFin, 0]], { periode: 12 });
  c.piste(O("grillons"), G, 0.5, [[0, 0], [ev.soirB - 0.3, 0], [ev.soirB + 0.5, 0.25], [ev.soirD + 1.0, 0.3], [sc(3) + 0.5, 0.25], ...ech(tCoupe, 0.25, 0), [sc(4), 0.0], [sc(5) + 0.3, 0.22], ...ech(tG1 - 0.15, 0.22, 0), [sc(6) - 0.2, 0], [sc(7) + 0.5, 0.2], [ev.ouvreA - 0.3, 0.2], [ev.embA, 0.0], [sc(9) + 0.3, 0.14], [tFin - 1.0, 0.1], [tFin, 0]], { periode: 8 });

  // ---------------------------------------------------------------- Bruitages
  // scène 1 : la règle ; passants la main sur la bouche ; poussière sur « apprend »
  H(O("lampe-gresille"), 0.3, 0.1, { duck: 0.5 });
  [[0.35, "a"], [0.9, "b"], [1.45, "a"], [2.0, "b"], [2.55, "a"], [3.1, "b"]].forEach(([t, n]) => H(O(`pas-pave-${n}`), t as number, 0.075, { duck: 0.6 }));
  H(O("main-bouche"), 0.95, 0.1, { duck: 0.5 });
  H(O("main-bouche"), 2.4, 0.1, { duck: 0.5 });
  H(O("feuilles"), ev.statue1 + 0.1, 0.1, { duck: 0.5 });
  H(O("grain-pierre-b"), ev.apprend - 0.25, 0.12, { duck: 0.4 });
  H(O("poussiere-chute"), ev.apprend - 0.05, 0.18, { duck: 0.4 });

  // scène 2 : les bras ouverts ; l'oreille qui retient ; les passants en silence ; la cloche
  H(O("grain-pierre-a"), ev.bras - 0.15, 0.1, { duck: 0.5 });
  H(O("murmure-a"), ev.retient - 0.3, 0.1, { duck: 0.5 });
  [[ev.passe, "a"], [ev.passe + 0.4, "b"], [ev.passe + 0.8, "a"], [ev.passe + 1.2, "b"], [ev.passe + 1.6, "a"]].forEach(([t, n]) => H(O(`pas-pave-${n}`), t as number, 0.07, { duck: 0.6 }));
  H(O("cloche-loin"), ev.silence + 0.15, 0.12, { duck: 0.5, fade: 2.0, duree: 6 });

  // scène 3 : le garçon traverse, s'assoit ; les soirs passent
  for (let k = 0; k < 10; k++) H(O(k % 2 ? "pas-pave-b" : "pas-pave-a"), sc(2) + 0.1 + 0.34 * k, 0.09, { duck: 0.55 });
  H(O("banc-grince"), ev.assois + 0.3, 0.1, { duck: 0.5 });
  H(O("feuilles"), ev.chaque - 0.1, 0.1, { duck: 0.5 });
  H(O("lampe-gresille"), ev.soirB - 0.1, 0.09, { duck: 0.5 });
  H(O("feuilles"), ev.soirB, 0.09, { duck: 0.5 });
  H(O("cloche-loin"), ev.soirB + 0.3, 0.1, { duck: 0.5, fade: 2.0, duree: 5 });
  H(O("feuilles"), ev.soirC, 0.09, { duck: 0.5 });
  H(O("murmure-levres"), ev.raconte + 0.1, 0.06, { duck: 0.6 });
  H(O("feuilles"), ev.soirD, 0.1, { duck: 0.5 });
  H(O("souffle-statue"), ev.maison - 0.1, 0.08, { duck: 0.5 });

  // scène 4 : le doigt, puis la tête
  H(O("souffle-statue"), ev.rien + 0.2, 0.06, { duck: 0.5 });
  H(O("grain-pierre-b"), ev.doigtA - 0.1, 0.16, { duck: 0.4 });
  H(O("doigt-pierre"), ev.doigtB - 0.45, 0.24, { duck: 0.3 });
  H(O("poussiere-chute"), ev.doigtB - 0.1, 0.16, { duck: 0.4 });
  H(O("tete-pierre"), ev.teteA - 0.1, 0.22, { duck: 0.35 });
  H(O("poussiere-chute"), ev.teteA + 0.5, 0.12, { duck: 0.4 });
  H(O("craque-pierre-b"), ev.teteB - 0.5, 0.16, { duck: 0.4 });

  // scène 5 : les voisins, « tais-toi », les lèvres, le murmure répété
  [[ev.s5 - 1.5, "a"], [ev.s5 - 1.1, "b"], [ev.s5 - 0.7, "a"], [ev.s5 - 0.3, "b"]].forEach(([t, n]) => H(O(`pas-pave-${n}`), t as number, 0.1, { duck: 0.55 }));
  H(O("tissu"), ev.voisins, 0.1, { duck: 0.5 });
  H(O("chuchote"), ev.taistoi - 0.2, 0.2, { duck: 0.3 });
  H(O("chuchote"), ev.taistoi + 0.5, 0.15, { duck: 0.3 });
  H(O("grain-pierre-b"), ev.bougeA - 0.2, 0.12, { duck: 0.4 });
  H(O("poussiere-chute"), ev.levres - 0.2, 0.14, { duck: 0.4 });
  H(O("murmure-levres"), ev.levres + 0.2, 0.1, { duck: 0.5 });
  H(O("murmure-levres"), ev.repete + 0.1, 0.12, { duck: 0.5 });
  H(O("murmure-b"), ev.mamanM - 0.1, 0.15, { duck: 0.45 });
  H(O("poussiere-chute"), ev.mamanM + 0.2, 0.1, { duck: 0.4 });

  // scène 6 : le silence, puis la lueur naît et la voix dorée parle
  H(O("souffle-statue"), ev.elleDit - 0.1, 0.1, { duck: 0.5 });
  H(O("lueur-doree"), tG1 - 0.6, 0.22, { duck: 0.35, fade: 1.6, duree: 5.0 });
  H(O("cristal-a"), tG1 - 0.04, 0.16, { duck: 0.4 });
  H(O("voix-doree-a"), tG1 + 0.1, 0.14, { duck: 0.5, fade: 1.2, duree: 4.4 });
  H(O("etincelles"), ev.g1B - 0.4, 0.1, { duck: 0.5 });
  H(O("cristal-b"), ev.voixMaman - 0.05, 0.16, { duck: 0.4 });
  H(O("coeur"), ev.voixMaman + 0.4, 0.2, { duck: 0.3 });

  // scène 7 : le souvenir (doré)
  H(O("souvenir-or"), sc(6) - 0.15, 0.2, { duck: 0.3, fade: 1.2, duree: 3.4 });
  [0, 1, 2, 3, 4, 5].forEach((k) => H(O(k % 2 ? "pas-pave-b" : "pas-pave-a"), ev.maman7 - 0.05 + 0.3 * k, 0.07, { duck: 0.6 }));
  H(O("tissu"), ev.lacet - 0.5, 0.1, { duck: 0.5 });
  H(O("murmure-a"), ev.lacet + 0.1, 0.07, { duck: 0.6 });
  H(O("toux"), ev.lacet + 0.9, 0.08, { duck: 0.6 });
  H(O("parchemin"), ev.regle7 - 0.1, 0.18, { duck: 0.4 });
  H(O("sceau"), ev.voter - 0.55, 0.2, { duck: 0.3 });
  H(O("vote"), ev.voter + 0.1, 0.14, { duck: 0.4 });
  H(O("souvenir-retour"), ev.annee - 0.25, 0.18, { duck: 0.3, fade: 1.0, duree: 3.0 });
  H(O("toux"), ev.annee + 0.5, 0.1, { duck: 0.5 });
  H(O("toux"), ev.malade - 0.35, 0.12, { duck: 0.5 });
  [0, 1, 2, 3].forEach((k) => H(O(k % 2 ? "pas-pave-b" : "pas-pave-a"), ev.malade - 0.1 + 0.5 * k, 0.06, { duck: 0.6 }));

  // scène 8 : la statue s'agenouille, la main sur la tête, la voix
  H(O("cloche-loin"), ev.hier + 0.2, 0.1, { duck: 0.5, fade: 2.0, duree: 5 });
  H(O("agenouille"), ev.agenA, 0.3, { duck: 0.25 });
  H(O("poussiere-chute"), ev.agenB - 0.3, 0.18, { duck: 0.4 });
  H(O("pose-main"), ev.mainA + 0.05, 0.2, { duck: 0.3 });
  H(O("lueur-doree"), ev.g2A - 0.7, 0.2, { duck: 0.35, fade: 1.6, duree: 5.0 });
  H(O("voix-doree-b"), ev.g2A + 0.2, 0.12, { duck: 0.5, fade: 1.2, duree: 4.4 });
  H(O("cristal-a"), ev.g2A - 0.05, 0.14, { duck: 0.4 });
  H(O("etincelles"), ev.savais - 0.1, 0.11, { duck: 0.5 });
  H(O("cristal-b"), ev.savais + 0.2, 0.13, { duck: 0.4 });

  // scène 9 : larmes, bras ouverts, étreinte, pétales, lavande
  H(O("murmure-levres"), ev.toutDit + 0.2, 0.06, { duck: 0.6 });
  H(O("grain-pierre-a"), ev.mainFin - 0.2, 0.14, { duck: 0.4 });
  H(O("bras-pierre"), ev.ouvreA - 0.1, 0.22, { duck: 0.35 });
  H(O("etreinte"), ev.embA - 0.1, 0.24, { duck: 0.3, fade: 1.6, duree: 5.6 });
  H(O("coeur"), ev.embB + 0.1, 0.22, { duck: 0.3 });
  H(O("coeur"), ev.embB + 1.3, 0.14, { duck: 0.3 });
  H(O("petales"), ev.embB + 0.2, 0.15, { duck: 0.4, fade: 1.0, duree: 3.4 });
  H(O("feuilles"), ev.embA + 0.4, 0.1, { duck: 0.5 });
  H(O("cristal-b"), ev.lavande - 0.05, 0.14, { duck: 0.4 });
  H(O("etincelles"), ev.lavande + 0.1, 0.1, { duck: 0.5 });

  // scène 10 : la voix haute, la réponse, la question
  H(O("souffle-statue"), ev.haute - 0.2, 0.07, { duck: 0.5 });
  H(O("murmure-b"), ev.repond - 0.1, 0.13, { duck: 0.45 });
  H(O("cristal-a"), ev.repond + 0.3, 0.11, { duck: 0.4 });
  H(O("lampe-gresille"), ev.question - 0.5, 0.07, { duck: 0.5 });
  H(O("note-seule"), ev.question - 0.05, 0.15, { duck: 0.4, fade: 1.2, duree: Math.max(3, tFin - ev.question + 0.4) });
  H(O("cloche-loin"), ev.mere10 - 0.3, 0.1, { duck: 0.5, fade: 2.0, duree: Math.max(3, tFin - ev.mere10 + 0.3) });
  H(O("note-finale"), ev.mere10 + 0.3, 0.08, { duck: 0.5, fade: 1.5, duree: Math.max(3, tFin - ev.mere10 - 0.3) });
  H(NUM("toc"), d.finNarration + 0.45, 0.2, { duck: 0.3 });

  return valides(c.sons);
}
