/**
 * « École / Diapason » — bande son. Musique ORIGINALE « Numbers » (src/audio/synth-numbers.ts : Fa mineur, 92 BPM, boucle de 8 mesures = 626 images,
 * arpège de marimba qui compte 1-2-3-4-5-6-7-8 puis redescend) + bruitages synthétisés (src/audio/synth-ecole.ts). Tous les instants viennent des
 * MOTS de la voix (jamais de temps fixes) ; la musique est toujours sous la voix (ducking sur la présence des mots) ; les stems sont joués par
 * tuiles de 626 images (même grille t = 0 pour toutes les pistes : la phase rythmique reste cohérente d'un cue à l'autre).
 *
 * Plan sonore :
 *   1 « zéro » : Numbers dès 0,00 s (arpège + ticks + basse), ping de diapason grave sur « zéro » et la musique plonge d'un cran
 *   2 cérémonie : sonnerie électrique, pings de diapason de plus en plus aigus (Présent, chiffre, aiguës, soleil) puis un ping GRAVE (graves) ;
 *     sur « sous-sol » tout devient sourd (passe-bas)
 *   3 sous-sol : Numbers sourd très bas, tuyau qui goutte, éponge sur tableau, plateau, gloussements étouffés, fausset strident sur « Falsetto » ;
 *     la musique se retire sur « Une voix qu'on n'entend pas ne vaut rien »
 *   4 souvenir du père : pad ambre très doux ; sur « note » la NOTE GRAVE chantonnée (Fa2) ; berceuse fredonnée coupée net sur « mort »
 *   5 indices : tension montante, ticks de plus en plus nets, grondements + verres sur « Présent », « cloche », « tremblent », poussière, pigeons ;
 *     « zéro » : ping grave sec et silence
 *   6 sous-sol profond : pad sombre + basse, porte condamnée, vent de puits, corde, ciseau, cloche très lointaine sur « père », puis silence
 *   7 Appel solennel : foule qui se tait, vent, drapeau, larsen du micro, tension (drone + ticks accélérés) ; COUPURE NETTE à « tu pars »
 *   8 la note du père chantée (voix d'homme grave), Diapason qui s'affole, vitres, GRANDE cloche de bronze
 *   9 la cloche JOUE la berceuse (8 notes), Numbers revient en version émotion (cordes, pad ambre, arpège doux), s'efface sur « Et vous » ;
 *     une note de cloche douce, silence habité, une dernière note tout au bout.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, ech, imageAvant, ramp, trouver, valides, type Pt } from "../numbers";

const E = (n: string) => `sfx/ecole/${n}.wav`;

export function sonsEcole(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const fin = d.fin;
  const sc = (i: number) => m.scenes[i]?.debut ?? 0;
  const T = (scene: number, texte: string, k: number, nth = 0) => trouver(m, d, scene, texte, k, nth);

  // ---------------------------------------------------------------- Instants (tous issus des mots ; scènes numérotées de 0 à 8)
  const tZero1 = T(0, "zéro", 20);
  const tPresent = T(1, "Présent", 5);
  const tChiffre = T(1, "chiffre", 11);
  const tAigues = T(1, "aiguës", 20);
  const tSoleil = T(1, "soleil", 24);
  const tGraves = T(1, "graves", 27);
  const tSousSol = T(1, "sous-sol", 34);
  const tNettoie = T(2, "nettoie", 2);
  const tOn = T(2, "On", 7);
  const tGrondements = T(2, "Grondements", 11);
  const tFalsetto = T(2, "Falsetto", 15);
  const tUne = T(2, "Une", 19);
  const tNote = T(3, "note", 18);
  const tEndormir = T(3, "m'endormir", 20);
  const tIl = T(3, "Il", 21);
  const tMort = T(3, "mort", 23);
  const tCette = T(3, "Cette", 29);
  const tPresent4 = T(4, "Présent", 5);
  const tCloche4 = T(4, "cloche", 9);
  const tVerres = T(4, "verres", 11);
  const tTremblent = T(4, "tremblent", 12);
  const tPoussiere = T(4, "poussière", 14);
  const tPigeons = T(4, "pigeons", 17);
  const tZero2 = T(4, "zéro", 29);
  const tPorte = T(5, "porte", 7);
  const tCorde = T(5, "corde", 15);
  const tInitiales = T(5, "initiales", 20);
  const tPere5 = T(5, "père", 29);
  const tAppel = T(6, "Appel", 1);
  const tDevant = T(6, "Devant", 3);
  const tTend = T(6, "tend", 9);
  const tMicro = T(6, "micro", 11);
  const tDis = T(6, "Dis", 14);
  const tTu = imageAvant(T(6, "tu", 19));
  const tChante = T(7, "chanté", 2);
  const tPere7 = T(7, "père", 7);
  const tDiapason = T(7, "Diapason", 9);
  const tVitres = T(7, "vitres", 13);
  const tCloche7 = T(7, "cloche", 19);
  const tSeule = T(7, "seule", 25);
  const tElle = T(8, "Elle", 0);
  const tChanta = T(8, "chanté", 7);
  const tBerceuse = T(8, "berceuse", 9);
  const tSonneur = T(8, "sonneur", 19);
  const tDans = T(8, "dans", 27);
  const tReveiller = T(8, "réveiller", 35);
  const tEtVous = T(8, "Et", 36);
  const tMille = T(8, "mille", 45);

  const tSilZ = imageAvant(tZero2 - 0.03); // « zéro » : silence
  const tRepris = sc(5) + 0.55;
  const tFinMus = tEtVous - 0.3; // « Et vous » : la musique s'efface

  // ---------------------------------------------------------------- Niveau général (ajusté à la mesure : voix ≥ 9 LU au-dessus de la musique)
  const NIV: Pt[] = [[0, 1], ...ech(sc(1), 1, 1.12), ...ech(sc(2), 1.12, 1.2), ...ech(sc(3), 1.2, 1.0), ...ech(sc(4), 1.0, 1.1), ...ech(sc(5), 1.1, 1.0), ...ech(sc(6), 1.0, 1.3), ...ech(sc(7), 1.3, 1.0)];

  // ---------------------------------------------------------------- Stems (courbes de présence)
  // Numbers « principal » : scène 1 (niveau moyen) puis, après « zéro », un cran plus bas (≈ 60 %) ; tout s'efface à « sous-sol » (version sourde)
  const plonge = tZero1 + 0.12;
  c.piste(STEM("arpege"), 0.9, 0.55, [[0, 0], [0.03, 0.85], [tZero1, 0.85], [plonge, 0.6], [tSousSol - 0.3, 0.6], [tSousSol - 0.02, 0]], { niveau: NIV });
  c.piste(STEM("basse"), 0.9, 0.5, [[0, 0], [0.05, 0.65], [tZero1, 0.65], [plonge, 0.5], [tSousSol - 0.45, 0.5], [tSousSol - 0.1, 0]], { niveau: NIV });
  c.piste(STEM("pad"), 0.9, 0.4, [[0, 0], [0.4, 0.55], [tZero1, 0.55], [plonge, 0.5], [tSousSol - 0.3, 0.5], [tSousSol, 0]], { niveau: NIV });
  c.piste(STEM("ticks"), 0.9, 0.6, [[0, 0], [0.03, 0.55], [plonge, 0.4], [tSousSol - 0.2, 0.4], [tSousSol, 0]], { niveau: NIV });
  // version sourde (derrière un mur) : sous-sol (scènes 2-3), puis très bas ; se retire sur « Une voix qu'on n'entend pas ne vaut rien »
  c.piste(STEM("sourd"), 0.9, 0.35, [[0, 0], ...ech(tSousSol - 0.02, 0, 0.6), [sc(2) + 1.5, 0.6], [tUne - 0.4, 0.4], [tUne + 0.5, 0]], { niveau: NIV });
  // scène 4 : veilleuse ambre
  c.piste(STEM("pad-majeur"), 0.9, 0.3, [[0, 0], [sc(3) - 0.2, 0], [sc(3) + 1.2, 0.55], [tNote - 0.2, 0.55], [tNote + 0.6, 0.4], [tCette, 0.4], [tCette + 0.3, 0.55], [sc(4) - 0.3, 0.55], [sc(4) + 0.2, 0]], { niveau: NIV });
  // scène 5 : tension montante, ticks de plus en plus nets, puis arrêt net sur « zéro »
  c.piste(STEM("tension"), 0.9, 0.45, [[0, 0], [sc(4) - 0.1, 0], [sc(4) + 1.0, 0.45], [tZero2 - 0.6, 0.8], ...ech(tSilZ, 0.8, 0)], { niveau: NIV });
  c.piste(STEM("ticks"), 0.9, 0.5, [[0, 0], [sc(4) + 0.3, 0.0], [sc(4) + 0.8, 0.35], [tZero2 - 0.5, 0.75], ...ech(tSilZ, 0.75, 0)], { niveau: NIV });
  c.piste(STEM("basse"), 0.9, 0.5, [[0, 0], [tPresent4 - 0.05, 0], [tPresent4 + 0.4, 0.45], ...ech(tSilZ, 0.6, 0)], { niveau: NIV });
  c.piste(STEM("arpege-rapide"), 0.9, 0.6, [[0, 0], [tPoussiere - 0.1, 0], [tPigeons, 0.35], ...ech(tSilZ, 0.55, 0)], { niveau: NIV });
  // scène 6 : sous-sol profond (pad sombre + basse + tension basse), s'éteint sur « père »
  c.piste(STEM("pad"), 0.9, 0.4, [[0, 0], [tRepris, 0], [tRepris + 1.2, 0.55], [tPere5 - 0.1, 0.55], [tPere5 + 0.5, 0]], { niveau: NIV });
  c.piste(STEM("basse"), 0.9, 0.5, [[0, 0], [tRepris + 0.4, 0], [tRepris + 1.6, 0.5], [tPere5 - 0.2, 0.5], [tPere5 + 0.3, 0]], { niveau: NIV });
  c.piste(STEM("tension"), 0.9, 0.5, [[0, 0], [tRepris + 0.5, 0], [tRepris + 2.5, 0.35], [tPere5 - 0.2, 0.55], [tPere5 + 0.4, 0]], { niveau: NIV });
  c.piste(STEM("sourd"), 0.9, 0.35, [[0, 0], [tRepris, 0], [tRepris + 1.0, 0.5], [tPere5 - 0.1, 0.5], [tPere5 + 0.4, 0]], { niveau: NIV });
  // scène 7 : Appel solennel : drone qui monte, COUPURE NETTE sur « tu pars »
  c.piste(STEM("tension"), 0.9, 0.45, [[0, 0], [sc(6) + 0.9, 0.3], [tDis, 0.55], [tTu - 0.05, 1.0], ...ech(tTu, 1.0, 0)], { niveau: NIV });
  c.piste(STEM("basse"), 0.9, 0.5, [[0, 0], [tDevant, 0], [tDis, 0.5], [tTu - 0.05, 0.7], ...ech(tTu, 0.7, 0)], { niveau: NIV });
  c.piste(STEM("arpege-rapide"), 0.9, 0.6, [[0, 0], [tDis - 0.5, 0], [tDis + 0.4, 0.3], [tTu - 0.05, 0.5], ...ech(tTu, 0.5, 0)], { niveau: NIV });
  // scène 8 : la note du père : pad ambre sous la voix de basse, tension du Diapason qui s'affole, cordes qui gonflent jusqu'à la cloche
  c.piste(STEM("pad-majeur"), 0.9, 0.3, [[0, 0], [sc(7) + 0.1, 0], [tChante - 0.3, 0.45], [tCloche7, 0.55], [tCloche7 + 1.0, 0.3], [sc(8) + 0.3, 0.0]], { niveau: NIV });
  c.piste(STEM("tension"), 0.9, 0.45, [[0, 0], [tDiapason - 0.1, 0], [tVitres, 0.7], [tCloche7 - 0.05, 0.9], [tCloche7 + 0.3, 0]], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), 0.9, 0.5, [[0, 0], [tPere7 + 0.3, 0], [tVitres, 0.5], [tCloche7, 0.9], [tCloche7 + 1.0, 0.45], [sc(8) + 0.2, 0]], { niveau: NIV });
  // scène 9 : Numbers revient en version émotion : pad ambre, arpège doux qui compte, cordes qui gonflent sur « sonneur », s'effacent sur « Et vous »
  c.piste(STEM("pad-majeur"), 0.9, 0.3, [[0, 0], [sc(8) + 0.2, 0], [sc(8) + 1.4, 0.5], [tFinMus, 0.5], [tEtVous + 0.5, 0]], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), 0.9, 0.6, [[0, 0], [tChanta - 0.2, 0], [tChanta + 0.8, 0.45], [tSonneur, 0.45], [tSonneur + 1.5, 0.6], [tFinMus, 0.6], [tEtVous + 0.3, 0]], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), 0.9, 0.5, [[0, 0], [tBerceuse - 0.5, 0], [tSonneur - 0.3, 0.45], [tSonneur + 1.4, 1.0], [tDans + 0.5, 0.9], [tFinMus, 0.7], [tEtVous + 0.4, 0]], { niveau: NIV });
  c.piste(STEM("basse"), 0.9, 0.5, [[0, 0], [tBerceuse, 0], [tSonneur - 0.2, 0.3], [tSonneur + 1.2, 0.5], [tFinMus, 0.45], [tEtVous + 0.3, 0]], { niveau: NIV });

  // ---------------------------------------------------------------- Bruitages
  const H = c.hit;
  const flat = (t0: number, t1: number, v: number, a: number, r: number): Pt[] => [[0, 0], [t0, 0], [t0 + a, v], [t1 - r, v], [t1, 0]];

  // scène 1 : « zéro » : ping de diapason grave ; Numbers plonge
  H(E("diapason-grave"), tZero1 + 0.02, 0.2, { duck: 0.4 });
  H(NUM("coup-basse"), tZero1 + 0.04, 0.13);

  // scène 2 : cloche électrique d'école (une fois, début de scène), pas d'élèves, pings de diapason de plus en plus aigus, tout devient sourd
  H(E("sonnerie-ecole"), sc(1) - 0.12, 0.15, { duck: 0.6, fade: 0.1 });
  H(E("pas-cour-a"), sc(1) + 1.0, 0.13, { duck: 0.5 });
  H(E("diapason-1"), tPresent + 0.03, 0.17, { duck: 0.5 });
  H(E("diapason-2"), tChiffre + 0.03, 0.17, { duck: 0.5 });
  H(E("diapason-3"), tAigues + 0.03, 0.17, { duck: 0.5 });
  H(E("diapason-4"), tSoleil + 0.03, 0.17, { duck: 0.5 });
  H(E("diapason-grave"), tGraves + 0.03, 0.16, { duck: 0.5, duree: 3.2, fade: 1.0 });
  H(E("pas-cour-b"), tGraves + 0.6, 0.1, { duck: 0.5 });
  H(E("porte-lourde"), tSousSol - 0.1, 0.22, { duck: 0.45 });

  // scène 3 : sous-sol (néon qui grésille, tuyau, éponge, plateau, gloussements, fausset), la musique se retire sur « Une voix… »
  c.piste(E("neon"), 0.9, 0.35, [[0, 0], [sc(2) - 0.05, 0], [sc(2) + 0.6, 0.1], [tUne, 0.1], [tUne + 0.8, 0.05], [sc(3) - 0.1, 0.03], [sc(3) + 0.3, 0], [sc(5) - 0.1, 0], [sc(5) + 0.6, 0.12], [tPere5 + 0.5, 0.12], [tPere5 + 1.2, 0]], { periode: 6 });
  H(E("goutte-tuyau-a"), sc(2) + 0.15, 0.13, { duck: 0.4 });
  H(E("eponge"), tNettoie + 0.1, 0.12, { duck: 0.5 });
  H(E("plateau"), tOn, 0.2, { duck: 0.4 });
  H(E("gloussement-a"), tGrondements + 0.3, 0.13, { duck: 0.5 });
  H(E("gloussement-b"), tGrondements + 1.5, 0.1, { duck: 0.5 });
  H(E("fausset"), tFalsetto + 0.05, 0.14, { duck: 0.4 });
  H(E("goutte-tuyau-b"), tUne + 0.6, 0.1, { duck: 0.4 });
  H(NUM("pas-pierre-a"), sc(2) + 0.0, 0.1, { duck: 0.4 });
  H(NUM("pas-pierre-b"), sc(2) + 0.5, 0.1, { duck: 0.4 });

  // scène 4 : souvenir : la note grave chantonnée (Fa2) sur « note », la berceuse fredonnée coupée net sur « Il est mort », puis un souffle
  H(E("note-pere"), tNote, 0.15, { duree: 1.9, fade: 0.5 });
  H(E("berceuse-hum"), tEndormir, 0.1, { duree: Math.max(0.5, tIl - tEndormir - 0.02), fade: 0.15 });
  H(NUM("souffle"), tCette, 0.1, { duck: 0.3 });

  // scène 5 : indices : grondement sub + verres sur « Présent » puis « cloche » et « tremblent », poussière, envol de pigeons, zéro
  H(NUM("coup-basse"), tPresent4 + 0.02, 0.22, { duck: 0.3 });
  H(E("verres-a"), tPresent4 + 0.06, 0.12, { duck: 0.5 });
  H(NUM("coup-basse"), tCloche4 + 0.02, 0.22, { duck: 0.3 });
  H(E("verres-c"), tCloche4 + 0.1, 0.12, { duck: 0.5 });
  H(E("verres-b"), tVerres + 0.05, 0.13, { duck: 0.5 });
  H(NUM("coup-basse"), tTremblent + 0.02, 0.22, { duck: 0.3 });
  H(E("verres-a"), tTremblent + 0.1, 0.12, { duck: 0.5 });
  H(NUM("poussiere"), tPoussiere, 0.13, { duck: 0.5 });
  H(E("pigeons"), tPigeons, 0.17, { duck: 0.5 });
  H(E("diapason-zero"), tZero2, 0.2, { duck: 0.1 });
  H(NUM("coup-basse-long"), tZero2 + 0.0, 0.2, { duck: 0.1, fade: 0.8, duree: 1.6 });

  // scène 6 : sous-sol profond : pas, porte, vent de puits, porte condamnée, corde, ciseau, une cloche très lointaine sur « père », silence
  H(E("porte-lourde"), sc(5) + 0.05, 0.16, { duck: 0.4 });
  H(NUM("pas-pierre-a"), sc(5) + 0.75, 0.1, { duck: 0.4 });
  H(NUM("pas-pierre-b"), sc(5) + 1.3, 0.1, { duck: 0.4 });
  H(NUM("pas-pierre-a"), sc(5) + 1.85, 0.09, { duck: 0.4 });
  c.piste(E("vent-puits"), 0.9, 0.4, [[0, 0], [sc(5) + 1.0, 0], [tPorte, 0.15], [tInitiales, 0.2], [tPere5 + 0.1, 0.2], [tPere5 + 0.6, 0]], { periode: 8 });
  H(E("porte-condamnee"), tPorte + 0.02, 0.15, { duck: 0.5 });
  H(E("corde"), tCorde, 0.13, { duck: 0.5 });
  H(E("ciseau-pierre"), tInitiales, 0.13, { duck: 0.5 });
  H(E("cloche-lointaine"), tPere5 + 0.02, 0.2, { duck: 0.2, fade: 1.0, duree: 4.4 });

  // scène 7 : cour : la foule murmure puis se tait, vent, drapeau, grand micro qui larsen très bref, ticks accélérés ; coupure nette à « tu pars »
  c.piste(NUM("murmure"), 0.9, 0.4, [[0, 0], [sc(6) - 0.05, 0], [sc(6) + 0.4, 0.5], [tAppel, 0.5], [tDevant + 0.4, 0.0]], { periode: 8 });
  c.piste(NUM("vent"), 0.9, 0.4, [[0, 0], [sc(6) + 0.2, 0], [tDevant, 0.2], [tTu - 0.4, 0.2], [tTu, 0]], { periode: 8 });
  H(E("pas-cour-a"), sc(6) + 0.1, 0.1, { duck: 0.5 });
  H(E("drapeau"), tAppel + 0.2, 0.16, { duck: 0.5, duree: tTu - tAppel - 0.2, fade: 0.2 });
  H(E("micro-larsen"), tMicro - 0.22, 0.14, { duck: 0.2 });
  {
    let t = tDevant + 0.3;
    let pas = 0.66;
    let k = 0;
    while (t < tTu - 0.05) {
      const v = 0.08 + 0.2 * Math.min(1, (t - tDevant) / (tTu - tDevant));
      H(NUM(k % 2 ? "toc" : "tic"), t, v, { duck: 0.3 });
      t += pas;
      pas = Math.max(0.13, pas * 0.9);
      k++;
    }
  }

  // scène 8 : la note de son père chantée, berceuse en filigrane ; le Diapason s'affole ; les vitres vibrent ; la grande cloche
  H(E("note-pere-grande"), tChante, 0.15, { duree: 5.0, fade: 0.9 });
  H(E("berceuse-hum"), tPere7 - 0.1, 0.06, { duree: 5.4, fade: 0.8 });
  H(E("diapason-affole"), tDiapason, 0.14, { duck: 0.5 });
  H(E("vitres"), tVitres - 0.1, 0.1, { duck: 0.5 });
  H(E("cloche-grande"), tCloche7 - 0.02, 0.4, { duck: 0.5, fade: 1.2, duree: Math.max(2, sc(8) + 0.5 - tCloche7) });
  H(E("grondement-tour"), tCloche7 + 0.1, 0.2, { duck: 0.4, duree: Math.max(1.2, sc(8) - tCloche7), fade: 0.5 });
  H(E("cloche-grande"), tSeule - 0.15, 0.22, { duck: 0.4, fade: 1.0, duree: Math.max(1.5, sc(8) + 0.4 - tSeule) });
  H(E("pigeons"), tCloche7 + 0.5, 0.12, { duck: 0.5 });

  // scène 9 : « Elle n'a pas sonné : elle a chanté » : la cloche joue la berceuse (Fa La Do | La Sib La | Sol Fa), 8 notes calées sur les mots
  {
    const tFinMelodie = Math.max(tBerceuse + 3.2, T(8, "Il", 16) + 1.2);
    const offs = [0, 0.55, 1.1, 1.75, 2.3, 2.85, 3.4, 4.0].map((o) => (o / 4.0) * (tFinMelodie - tBerceuse));
    const notes = ["f4", "a4", "c5", "a4", "bb4", "a4", "g4", "f4"];
    notes.forEach((n, i) => H(E(`cloche-${n}`), tBerceuse + offs[i], i === 7 ? 0.17 : 0.14, { duck: 0.6, duree: i === 7 ? 4.2 : 3.2, fade: 0.6 }));
    H(E("cloche-f3"), tSonneur - 0.05, 0.08, { duck: 0.4, duree: 5.5, fade: 1.2 }); // la tour qui résonne au fond
    H(E("cloche-f3"), tDans, 0.1, { duck: 0.4, duree: 3.8, fade: 1.0 });
  }
  // « Et vous » : la musique s'efface, une seule note de cloche douce + résonance ; silence habité ; une dernière note tout au bout
  H(E("cloche-f4"), tEtVous + 0.05, 0.16, { duck: 0.4, duree: 4.2, fade: 1.0 });
  H(E("cloche-f3"), tEtVous + 0.05, 0.1, { duck: 0.4, duree: 6.0, fade: 1.5 });
  {
    const tDer = Math.max(tMille + 1.6, fin - 3.0);
    H(E("cloche-f3"), tDer, 0.2, { duree: Math.max(1, fin - tDer), fade: Math.min(1.5, Math.max(0.3, fin - tDer - 0.2)) });
    void tReveiller;
    void tElle;
  }

  return valides(c.sons);
}
