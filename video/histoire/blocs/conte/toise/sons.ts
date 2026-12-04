/**
 * « Règle n°1 / La Toise » — bande son. Musique ORIGINALE « Numbers » (src/audio/synth-numbers.ts : Fa mineur, 92 BPM, boucle de 8 mesures = 626
 * images, arpège qui compte 1…8 puis redescend, ticks d'horloge, basse, pad, thème de piano) orchestrée autrement que pour l'école + bruitages
 * synthétisés (src/audio/synth-toise.ts). Tous les instants viennent des MOTS de la voix (jamais de temps fixes) ; la musique est toujours sous
 * la voix (ducking sur la présence des mots) ; les stems sont joués par tuiles de 626 images (même grille t = 0 pour toutes les pistes).
 *
 * Plan sonore :
 *   1 place du village : Numbers dès 0,00 s, cloche d'église lointaine ; l'arpège se FIGE sur « jamais » (note de piano tenue) ; UN tick de règle + note grave sur « centimètre »
 *   2 place de la Toise : murmure de foule, pas sur pavés, grincement de la toise, claquement de règle (« familles », « Toise ») ; « Jamais revues » : mineur sourd + coup de basse
 *   3 comique inquiet : pizzicato nerveux (arpège qui compte les centimètres), accents sur « soixante », « cinquante-neuf », « quatre centimètres » ; trois glissandi très doux
 *   4 cuisine : clics de talons à chaque phrase, robe qui traîne, tabouret, casserole, poêle ; tick-tock qui s'impose, deux claquements de talons sur « talons », il ralentit sur « même pour dormir »
 *   5 papier peint déchiré, crayon ; l'arpège MONTE sur « Les miens montaient », DESCEND sur « Ceux de ma mère descendaient » ; pad sombre
 *   6 time-lapse : montée d'arpège accélérée + chronomètre ; basse puissante sur « deux mètres cinquante-sept » ; accord ample sur « la plus grande femme » ; descente + pizzicato qui tombe sur « elle en perdait un »
 *   7 « Elle m'a surpris » : tic-tac seul ; deux « toc » de talons posés ; piano (thème en version émotion) sur « quarante-huit » ; cordes qui gonflent ; l'arpège monte et SE BRISE sur « trichait »
 *   8 piano seul, intime ; une dernière note qui tremble sur « Moi, je n'ai pas voulu »
 *   9 fin de journée : cloche lointaine, vent, tension sourde puis pas nus ; accord de Numbers en MAJEUR sur « sourit » ; l'arpège compte un dernier cran et reste suspendu ;
 *     sur « Et vous » : une note de piano + tick d'horloge ; dernier tick tout à la fin.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { BAT, NUM, STEM, chef, ech, imageAvant, trouver, valides, type Pt } from "../numbers";

const O = (n: string) => `sfx/toise/${n}.wav`;

export function sonsToise(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const sc = (i: number) => m.scenes[i]?.debut ?? 0;
  const T = (scene: number, texte: string, k: number, nth = 0) => trouver(m, d, scene, texte, k, nth);

  // ---------------------------------------------------------------- Instants (tous issus des mots ; scènes numérotées de 0 à 8)
  const tJamais = T(0, "jamais", 11);
  const tCm = T(0, "centimètre", 22);
  const tFamilles = T(1, "familles", 6);
  const tToise = T(1, "Toise", 10);
  const tEnfant = T(1, "enfant", 12);
  const tJamaisRevues = T(1, "Jamais", 27);
  const tRevues = T(1, "revues", 28);
  const tSoixante = T(2, "soixante", 5);
  const tCinq59 = T(2, "cinquante-neuf", 9);
  const tQuatre = T(2, "quatre", 14);
  const tAlors = T(2, "Alors", 18);
  const tVoute = T(2, "voûté", 23);
  const tGenoux = T(2, "genoux", 26);
  const tBoule = T(2, "boule", 29);
  const tBizarre = T(3, "bizarre", 3);
  const tRobes = T(3, "robes", 7);
  const tCuisine = T(3, "cuisine", 20);
  const tTabouret = T(3, "tabouret", 23);
  const tTalons = T(3, "talons", 29);
  const tMeme = T(3, "même", 30);
  const tPapier = T(4, "papier", 4);
  const tTraits = T(4, "traits", 17);
  const tLes = T(4, "Les", 20);
  const tCeux = T(4, "Ceux", 23);
  const tDeux = T(5, "deux", 7);
  const tMa = T(5, "Ma", 10);
  const tChaque = T(5, "chaque", 21);
  const tElle6 = T(5, "elle", 26);
  const tUn = T(5, "un", 29);
  const tSurpris = T(6, "surpris", 2);
  const tRetire = T(6, "retiré", 8);
  const tTalons7 = T(6, "talons", 10);
  const tMenton = T(6, "menton", 15);
  const tQuarante = T(6, "quarante-huit", 19);
  const tJetais = T(6, "j'étais", 23);
  const tTrichait = T(6, "trichait", 29);
  const tMoi = T(7, "Moi", 16);
  const tJe = T(7, "je", 17);
  const tExige = T(8, "exige", 4);
  const tNus = T(8, "nus", 7);
  const tSourit = T(8, "sourit", 10);
  const tCombien = T(8, "combien", 21);
  const tReste = T(8, "reste", 26);
  const tEtVous = T(8, "Et", 27);
  const tLast = d.finNarration + 0.45; // dernier tick (≈ 72,5 s)
  const tFreeze = imageAvant(tJamais - 0.02);
  const tSilence = imageAvant(tJamaisRevues - 0.02);
  const tBrise = tJetais; // l'arpège se brise 1,2 s plus tard, sur « trichait »
  const tMaj = imageAvant(tSourit - 0.04);

  const NIV: Pt[] = [[0, 1]];
  const G = 0.9;

  // ---------------------------------------------------------------- Stems
  // scène 1 : Numbers dès 0 s ; l'arpège se fige sur « jamais »
  c.piste(STEM("arpege"), G, 0.55, [[0, 0], [0.03, 0.75], ...ech(tFreeze, 0.75, 0), [sc(1) - 0.05, 0], [sc(1) + 0.1, 0.55], ...ech(tSilence, 0.55, 0)], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [0.05, 0.75], ...ech(tSilence, 0.75, 0), [sc(2) + 0.5, 0], [sc(2) + 1.2, 0.35], [sc(3) - 0.2, 0.35], [sc(3) + 0.5, 0]], { niveau: NIV });
  c.piste(STEM("pad"), G, 0.4, [[0, 0], [0.4, 0.5], [tFreeze, 0.5], [tFreeze + 0.4, 0.6], [sc(1) - 0.05, 0.6], [sc(1) + 0.5, 0.5], ...ech(tSilence, 0.5, 0), [sc(2) + 0.3, 0], [sc(2) + 1.5, 0.35], [sc(3) - 0.2, 0.35], [sc(3) + 0.5, 0]], { niveau: NIV });
  // scène 2 : « Jamais revues » : le mineur sourd ; scène 3 : pizzicato nerveux
  c.piste(STEM("sourd"), G, 0.35, [[0, 0], ...ech(tSilence, 0, 0.5), [sc(2) - 0.2, 0.5], [sc(2) + 0.3, 0]], { niveau: NIV });
  c.piste(STEM("arpege-rapide"), G, 0.6, [[0, 0], [sc(2) - 0.05, 0], [sc(2) + 0.2, 0.65], [tTalons - 0.4, 0.65], [sc(3) - 0.1, 0.5], [sc(3) + 0.4, 0]], { niveau: NIV });
  // les ticks d'horloge battent la grille de battements : d'abord discrets, puis le tick-tock de la cuisine qui s'impose (scène 4), tic-tac seul (scène 7)
  c.piste(STEM("ticks"), G, 0.55, [
    [0, 0], [0.03, 0.5], ...ech(tSilence, 0.45, 0), [sc(2) + 0.4, 0], [sc(2) + 0.9, 0.3], [sc(3) - 0.1, 0.3], [sc(3) + 0.5, 0.45], [tTalons, 1.0], ...ech(tMeme - 0.02, 1.0, 0),
    [sc(4) + 1.0, 0], [sc(4) + 2.0, 0.35], [tPapier - 0.2, 0.4], [tCeux + 1.4, 0.3], [sc(5) - 0.05, 0],
    [sc(6) - 0.05, 0], [sc(6) + 0.1, 0.5], ...ech(tRetire - 0.05, 0.5, 0), [tTalons7 + 0.9, 0], [tTalons7 + 1.1, 0.4], [tQuarante - 0.1, 0.4], [tQuarante + 0.4, 0.2], [tTrichait, 0.2], ...ech(tTrichait + 0.05, 0.2, 0),
  ], { niveau: NIV });
  // scène 5 : pad sombre sous le papier peint et les traits de crayon
  c.piste(STEM("pad"), G, 0.4, [[0, 0], [sc(4) + 0.6, 0], [sc(4) + 1.6, 0.6], [tCeux + 2.0, 0.6], [sc(5) + 1.0, 0.45], [tDeux + 0.8, 0.5], [tUn + 0.15, 0.5], ...ech(tUn + 0.4, 0.5, 0)], { niveau: NIV });
  c.piste(STEM("tension"), G, 0.45, [[0, 0], [tPapier + 0.3, 0], [tTraits - 0.3, 0.3], [tCeux + 1.0, 0.4], [tDeux, 0.25], [tUn, 0.4], ...ech(tUn + 0.4, 0.5, 0)], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [tTraits - 0.4, 0], [tTraits + 0.6, 0.4], [tCeux + 1.5, 0.4], [sc(5) + 0.8, 0.3], [tDeux - 0.1, 0.3], [tUn + 0.15, 0.4], ...ech(tUn + 0.4, 0.4, 0)], { niveau: NIV });
  // scène 7 : silence après les deux « toc » de talons ; cordes qui gonflent sur « j'étais le plus grand »
  c.piste(STEM("cordes"), G, 0.5, [[0, 0], [tJetais - 0.3, 0], [tJetais + 0.6, 0.45], [tTrichait - 0.1, 0.5], ...ech(tTrichait + 0.08, 0.5, 0)], { niveau: NIV });
  c.piste(STEM("pad"), G, 0.4, [[0, 0], [tMenton, 0], [tQuarante, 0.35], [tTrichait, 0.45], ...ech(tTrichait + 0.1, 0.45, 0)], { niveau: NIV });
  // scène 9 : « sourit » : l'accord s'éclaircit en majeur ; ensuite tout se réduit à la note suspendue
  c.piste(STEM("pad-majeur"), G, 0.3, [[0, 0], [tMaj - 0.01, 0], [tMaj + 0.5, 0.5], [tCombien + 1.0, 0.5], [tEtVous - 0.2, 0.35], [tEtVous + 0.6, 0]], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [[0, 0], [tMaj - 0.01, 0], [tMaj + 0.9, 0.4], [tCombien - 0.1, 0.45], [tCombien + 1.0, 0.3], [tEtVous - 0.2, 0.2], [tEtVous + 0.6, 0]], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), G, 0.6, [[0, 0], [tMaj + 0.3, 0], [tMaj + 1.0, 0.5], [tCombien - 0.1, 0.5], ...ech(tCombien - 0.02, 0.5, 0)], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [tMaj + 0.2, 0], [tMaj + 1.2, 0.35], [tEtVous - 0.3, 0.3], [tEtVous + 0.3, 0]], { niveau: NIV });

  // ---------------------------------------------------------------- Bruitages
  const H = c.hit;

  // scène 1 : cloche d'église lointaine, arpège figé sur une note tenue, UN tick de règle + note grave sur « centimètre »
  H(O("eglise-a"), 0.15, 0.12, { duck: 0.4, fade: 1.0, duree: 5.5 });
  H(O("piano-final"), tFreeze + 0.02, 0.18, { duck: 0.4, fade: 1.2, duree: Math.max(2.5, sc(1) + 0.8 - tFreeze) });
  H(O("regle-tic"), tCm, 0.22, { duck: 0.1 });
  H(NUM("coup-basse"), tCm + 0.02, 0.2, { duck: 0.2 });

  // scène 2 : place de la Toise : murmure de foule, pas sur pavés, grincement de la toise, claquements de règle
  c.piste(NUM("murmure"), G, 0.45, [[0, 0], [sc(1) - 0.1, 0], [sc(1) + 0.5, 0.35], ...ech(tSilence, 0.35, 0.18), [sc(2) - 0.1, 0.06], [sc(2) + 0.6, 0]], { periode: 8 });
  H(NUM("pas-pierre-a"), sc(1) + 0.5, 0.1, { duck: 0.5 });
  H(NUM("pas-pierre-b"), sc(1) + 1.15, 0.09, { duck: 0.5 });
  H(O("toise-grince"), tFamilles - 0.9, 0.11, { duck: 0.5 });
  H(O("toise-clac-a"), tFamilles + 0.04, 0.3, { duck: 0.3 });
  H(NUM("pas-pierre-b"), tFamilles + 0.5, 0.09, { duck: 0.5 });
  H(O("toise-clac-b"), tToise + 0.02, 0.32, { duck: 0.3 });
  H(O("toise-grince"), tEnfant + 0.15, 0.1, { duck: 0.5 });
  H(NUM("pas-pierre-a"), tEnfant + 1.4, 0.09, { duck: 0.5 });
  H(NUM("coup-basse-long"), tJamaisRevues, 0.16, { duck: 0.2, fade: 1.0, duree: 2.6 });
  H(O("toise-clac-a"), tRevues + 0.05, 0.14, { duck: 0.3 });

  // scène 3 : accents du pizzicato sur les chiffres, trois glissandi très doux
  H(O("pizz-1"), tSoixante + 0.02, 0.22, { duck: 0.3 });
  H(O("pizz-2"), tCinq59 + 0.02, 0.22, { duck: 0.3 });
  H(O("pizz-3"), tQuatre + 0.02, 0.22, { duck: 0.3 });
  H(O("pizz-4"), tAlors - 0.1, 0.16, { duck: 0.3 });
  H(O("boing-voute"), tVoute + 0.02, 0.2, { duck: 0.4 });
  H(O("boing-genoux"), tGenoux + 0.02, 0.2, { duck: 0.4 });
  H(O("boing-boule"), tBoule - 0.12, 0.2, { duck: 0.4 });

  // scène 4 : la cuisine : talons sur le plancher (un clic net par phrase), robe, tabouret, casseroles, poêle, plancher ; tick-tock qui ralentit
  c.piste(O("poele"), G, 0.4, [[0, 0], [sc(3) - 0.2, 0], [sc(3) + 0.8, 0.1], [tCeux + 2.0, 0.1], [sc(5) + 0.5, 0]], { periode: 8 });
  {
    // clics de talons : un par phrase, sur le premier mot de chaque segment de la scène
    const premiers = [T(3, "Mais", 0), T(3, "elle", 5), T(3, "Ses", 6), T(3, "par", 9), T(3, "elle", 12, 1), T(3, "trop", 17), T(3, "Elle", 19), T(3, "sur", 21), T(3, "et", 24)];
    premiers.forEach((t, i) => H(O(i % 2 ? "talon-b" : "talon-a"), t + 0.02, 0.2 - 0.004 * i, { duck: 0.4 }));
  }
  H(O("robe"), tRobes, 0.14, { duck: 0.5 });
  H(O("plancher-a"), tRobes + 1.6, 0.1, { duck: 0.5 });
  H(O("casserole"), tCuisine + 0.02, 0.15, { duck: 0.5 });
  H(O("cuillere"), tCuisine + 0.5, 0.1, { duck: 0.5 });
  H(O("tabouret"), tTabouret - 0.05, 0.17, { duck: 0.4 });
  H(O("talon-a"), tTalons + 0.0, 0.34, { duck: 0.2 });
  H(O("talon-b"), tTalons + 0.2, 0.34, { duck: 0.2 });
  {
    // tick-tock de la cuisine qui ralentit : intervalles de plus en plus longs après « même pour dormir »
    let t = tMeme + 0.05;
    let pas = BAT;
    for (let k = 0; k < 4 && t < sc(4) + 1.0; k++) {
      H(NUM(k % 2 ? "toc" : "tic"), t, 0.18, { duck: 0.4 });
      t += pas;
      pas *= 1.45;
    }
  }
  void tBizarre;

  // scène 5 : la porte, le papier peint déchiré, la poussière, le crayon ; l'arpège monte puis descend
  H(O("porte-bois"), sc(4) + 0.05, 0.14, { duck: 0.5 });
  H(O("papier-dechire-b"), tPapier + 0.6, 0.2, { duck: 0.4 });
  H(NUM("poussiere"), tPapier + 1.2, 0.1, { duck: 0.5 });
  H(O("crayon"), tTraits, 0.14, { duck: 0.5 });
  H(O("arpege-monte"), tLes + 0.04, 0.16, { duck: 0.3 });
  H(O("arpege-descend"), tCeux + 0.02, 0.16, { duck: 0.3 });

  // scène 6 : time-lapse : coup de basse, montée accélérée, chronomètre, accord de grandeur, descente + pizzicato qui tombe
  H(NUM("coup-basse-long"), tDeux - 0.02, 0.16, { duck: 0.15, fade: 1.2, duree: 3.0 });
  H(O("arpege-timelapse"), tDeux, 0.15, { duck: 0.3, duree: Math.max(2, tElle6 + 0.2 - tDeux), fade: 0.1 });
  H(O("chrono-ticks"), tDeux + 0.3, 0.14, { duck: 0.4, duree: 5.3 });
  H(O("accord-grandeur"), tMa - 0.1, 0.2, { duck: 0.35, fade: 1.0, duree: Math.max(3.5, tChaque - tMa + 1.6) });
  H(O("arpege-descend-court"), tElle6 + 0.02, 0.2, { duck: 0.3 });
  H(O("pizz-tombe"), tUn + 0.02, 0.15, { duck: 0.3 });

  // scène 7 : deux « toc » de talons posés, silence ; piano (thème en version émotion) ; l'arpège monte et se brise sur « trichait »
  H(O("talon-pose-a"), tRetire + 0.02, 0.3, { duck: 0.2 });
  H(O("talon-pose-b"), tTalons7 + 0.02, 0.3, { duck: 0.2 });
  H(O("theme-emotion"), tQuarante - 0.05, 0.24, { duck: 0.4, fade: 0.5, duree: Math.max(2, tJetais - tQuarante + 0.35) });
  H(O("arpege-brise"), tBrise, 0.15, { duck: 0.2 });

  // scène 8 : piano seul, intime ; une dernière note qui tremble sur « Moi, je n'ai pas voulu »
  H(O("piano-intime"), sc(7) + 0.1, 0.15, { duck: 0.4, fade: 0.5, duree: Math.max(2, tMoi - sc(7) - 0.1 + 0.2) });
  H(O("piano-tremble"), tJe - 0.05, 0.16, { duck: 0.3, fade: 1.5, duree: Math.max(2, sc(8) - tJe + 3.0) });

  // scène 9 : fin de journée : cloche lointaine, vent d'automne ; « exige les pieds nus » : tension sourde puis pas nus ; « sourit » : accord majeur ;
  // « combien… reste » : l'arpège compte un dernier cran et reste suspendu ; « Et vous » : une note de piano + tick d'horloge ; dernier tick
  H(O("eglise-b"), sc(8) + 0.1, 0.14, { duck: 0.4, fade: 1.2, duree: 6.5 });
  c.piste(NUM("vent"), G, 0.5, [[0, 0], [sc(8) - 0.2, 0], [sc(8) + 0.8, 0.12], [tLast - 0.5, 0.1], [tLast + 0.6, 0]], { periode: 8 });
  H(O("feuilles"), sc(8) + 0.5, 0.1, { duck: 0.5 });
  H(NUM("swell-grave"), sc(8) + 0.04, 0.16, { duck: 0.3, duree: Math.max(1.5, tNus + 0.1 - sc(8)), fade: 0.35 });
  void tExige;
  H(O("pieds-nus-a"), tNus + 0.12, 0.18, { duck: 0.4 });
  H(O("pieds-nus-b"), tNus + 0.58, 0.16, { duck: 0.4 });
  H(O("pieds-nus-a"), tNus + 1.04, 0.14, { duck: 0.4 });
  H(O("accord-majeur"), tMaj, 0.18, { duck: 0.4, fade: 1.0, duree: Math.max(3, tCombien - tMaj + 0.8) });
  H(O("arpege-suspendu"), tCombien, 0.15, { duck: 0.4, fade: 1.8, duree: Math.max(3, tLast + 0.35 - tCombien) });
  void tReste;
  H(O("feuilles"), tCombien + 0.5, 0.06, { duck: 0.5 });
  {
    // tick d'horloge régulier (un battement sur deux), le dernier pose la fin
    const pas = BAT * 2;
    const ts: number[] = [];
    for (let t = tLast; t > tEtVous + 0.3; t -= pas) ts.unshift(t);
    ts.forEach((t, i) => H(NUM(i % 2 ? "toc" : "tic"), t, i === ts.length - 1 ? 0.3 : 0.17, { duck: 0.3 }));
  }

  return valides(c.sons);
}
