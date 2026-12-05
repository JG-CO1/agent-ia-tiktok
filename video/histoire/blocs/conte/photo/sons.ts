/**
 * « Règle n°2 / La Photo » — bande son. Musique ORIGINALE « Numbers » (src/audio/synth-numbers.ts : Fa mineur, 92 BPM, boucle de 8 mesures = 626 images,
 * arpège, ticks d'horloge, basse, pad, thème de piano) orchestrée pour cette histoire + bruitages synthétisés (src/audio/synth-photo.ts). Tous les instants
 * viennent des événements de l'histoire, eux-mêmes calés sur les MOTS de la voix (jamais de temps fixes) ; la musique est toujours sous la voix (ducking
 * sur la présence des mots) ; les stems sont joués par tuiles de 626 images (même grille t = 0 pour toutes les pistes).
 *
 * Plan sonore :
 *   1 la règle : Numbers dès 0,00 s, cadre posé, whoosh le long des façades et tintements de verre à chaque fenêtre ; l'arpège se FIGE sur « oublie » (souffle qui s'efface)
 *   2 chez la voisine : grillons de nuit, cadre accroché, le père s'efface (souffle, grave) ; oiseaux du matin, tasse, « disparu » ; les cadres tremblent
 *   3 chez nous : vague (la photo de la mer), arpège doux et pad sous la voix
 *   4 Étienne : marteau sur le toit, pas, gâteau sur le seuil, chanson de boîte à musique, lampadaires, tension sur « étrange », battement de cœur sur « serre le cœur »
 *   5 les trois assiettes : tic-tac de cuisine, trois assiettes qui tintent, la troisième sonne plus lourd, silence devant la chaise vide
 *   6 le dos de la photo : cadre décroché, carton retourné, une plume pour chaque ligne, piano de la lettre sur « Je t'aime, mon grand »
 *   7 la révélation : note de piano, déclic du souvenir, piano du souvenir, effacement grave ; cordes qui montent
 *   8 la nuit : grillons, appareil posé sur le muret, bips du minuteur (10 → 1) calés sur les chiffres affichés, pas qui courent, tissu tiré par la manche,
 *     montée de tension, silence net, FLASH, puis la nouvelle photo accrochée
 *   9 le matin : oiseaux, pad en majeur ; « Étienne ? » (souffle + note) ; porte ; accord ample de l'étreinte, étincelles de cœurs
 *  10 la question : voyant de l'appareil qui clignote, déclic, une note de piano sur « Et vous » ; dernier tick tout à la fin.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { BAT, NUM, STEM, chef, ech, imageAvant, valides, type Pt } from "../numbers";

const O = (n: string) => `sfx/photo/${n}.wav`;

export function sonsPhoto(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const sc = (i: number) => m.scenes[i]?.debut ?? 0;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];

  // ---------------------------------------------------------------- Instants
  const tOublie = ev.oublie;
  const tFreeze = imageAvant(tOublie - 0.02);
  const tFlash = ev.flash;
  const tCoupe = imageAvant(tFlash - 0.05);
  const tLast = d.finNarration + 0.45;
  const tFinMusique = d.fin - 0.5;
  const tEtVous = ev.etVous;

  // ---------------------------------------------------------------- Musique (stems)
  // scène 1 : Numbers dès 0 s ; l'arpège se fige sur « oublie », la tension monte jusqu'à la nuit
  c.piste(STEM("arpege"), G, 0.55, [[0, 0], [0.03, 0.75], ...ech(tFreeze, 0.75, 0), [sc(2) + 0.3, 0], [sc(2) + 1.3, 0.4], [sc(3) - 0.3, 0.4], [sc(3) + 0.4, 0.5], [ev.noir - 0.4, 0.5], [ev.noir + 0.3, 0], [sc(4) + 0.5, 0]], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [0.05, 0.7], ...ech(tFreeze, 0.7, 0), [ev.coeur - 0.2, 0], [ev.coeur, 0.0]], { niveau: NIV });
  c.piste(STEM("pad"), G, 0.4, [[0, 0], [0.4, 0.5], [tFreeze, 0.5], [tFreeze + 0.3, 0.65], [sc(1) + 0.4, 0.45], [ev.matin, 0.3], [ev.disparu, 0.5], [sc(2) + 0.6, 0.45], [sc(3) + 0.2, 0.4], [ev.noir, 0.2], [ev.etrange - 0.2, 0.45], [ev.coeur - 0.3, 0.45], ...ech(ev.coeur, 0.45, 0), [sc(4) + 0.3, 0], [sc(4) + 1.2, 0.45], [ev.vide - 0.3, 0.45], [ev.vide + 0.2, 0.2], [sc(5) - 0.1, 0.0], [sc(5) + 0.6, 0.35], [ev.dos, 0.4], [ev.jetaime, 0.5], [sc(6) + 0.8, 0.5], [ev.avait - 0.3, 0.2], [ev.oubliePere, 0.4], [sc(7) - 0.4, 0]], { niveau: NIV });
  // scène 1 (fin) → 2 : la tension qui monte sur « oublie tous ceux », puis la nuit (grave sourd)
  c.piste(STEM("tension"), G, 0.45, [[0, 0], [tOublie, 0], [tOublie + 0.6, 0.35], [sc(1) - 0.1, 0.4], [sc(1) + 0.8, 0.1], [ev.visage - 0.2, 0.1], [ev.visage + 0.4, 0.4], [ev.disparu + 0.5, 0.4], [ev.rue, 0.0], [ev.noir, 0], [ev.noir + 0.5, 0.35], [ev.coeur - 0.3, 0.45], ...ech(ev.coeur, 0.45, 0), [ev.dos, 0], [ev.prise, 0.2], [ev.jetaime - 0.2, 0.3], [ev.jetaime, 0], [sc(6), 0], [ev.pere - 0.2, 0.35], [ev.avait - 0.1, 0.35], ...ech(ev.avait, 0.35, 0), [ev.oubliePere + 0.2, 0.0], [ev.oubliePere + 0.8, 0.3], [sc(7) - 0.4, 0]], { niveau: NIV });
  c.piste(STEM("sourd"), G, 0.35, [[0, 0], [ev.oubliePere, 0], [ev.oubliePere + 0.5, 0.4], [ev.rue7 - 0.5, 0.4], [sc(7) - 0.1, 0]], { niveau: NIV });
  // scène 4 : pas de tick-tock de cuisine pendant Étienne ; les ticks battent surtout les assiettes et la nuit
  c.piste(STEM("ticks"), G, 0.55, [[0, 0], [0.03, 0.4], ...ech(tFreeze, 0.4, 0), [sc(3) + 0.3, 0], [sc(3) + 0.9, 0.3], [ev.noir - 0.3, 0.3], [ev.noir + 0.4, 0], [sc(4) + 0.2, 0], [sc(4) + 1.0, 0.4], [ev.pl3, 0.45], ...ech(ev.vide - 0.02, 0.45, 0), [sc(7) - 0.05, 0], [sc(7) + 0.5, 0.3], [ev.muret, 0.4], [ev.minuteur, 0.55], ...ech(tCoupe, 0.55, 0)], { niveau: NIV });
  // scène 6 → 7 : le thème de piano, doux ; sur « Je t'aime, mon grand » les cordes montent ; le souvenir : cordes
  c.piste(STEM("theme"), G, 0.35, [[0, 0], [ev.jetaime - 0.3, 0], [ev.jetaime + 0.4, 0.4], [sc(6) - 0.1, 0.45], [sc(6) + 1.0, 0.25], [ev.pere, 0.2], [ev.avait - 0.2, 0], [sc(8) - 0.2, 0], [ev.bras - 0.2, 0], [ev.bras + 0.4, 0.4], [ev.dur + 0.8, 0.35], [tEtVous - 0.2, 0.2], [tEtVous + 0.4, 0]], { niveau: NIV });
  c.piste(STEM("cordes"), G, 0.5, [[0, 0], [ev.papa - 0.2, 0], [ev.papa + 0.8, 0.4], [sc(6) + 0.5, 0.45], [ev.avait - 0.2, 0.2], [ev.avait + 0.4, 0.45], [ev.oubliePere - 0.1, 0.45], [ev.oubliePere + 0.5, 0.2], [sc(7) - 0.4, 0]], { niveau: NIV });
  // scène 8 : la course : l'arpège rapide monte avec le compte à rebours, coupe net avant le flash
  c.piste(STEM("arpege-rapide"), G, 0.6, [[0, 0], [ev.couru - 0.3, 0], [ev.couru + 0.2, 0.4], [ev.lui, 0.55], [tCoupe - 0.0, 0.7], ...ech(tCoupe, 0.7, 0)], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [ev.muret - 0.1, 0], [ev.minuteur, 0.4], ...ech(tCoupe, 0.45, 0)], { niveau: NIV });
  // après le flash : silence ~0,5 s, puis le pad en majeur revient doucement (la nouvelle photo), le matin
  c.piste(STEM("pad-majeur"), G, 0.3, [[0, 0], [tFlash + 0.5, 0], [tFlash + 1.4, 0.45], [sc(8) + 0.5, 0.5], [ev.bras - 0.3, 0.5], [ev.bras + 0.8, 0.45], [ev.dur + 1.2, 0.45], [tEtVous - 0.2, 0.3], [tEtVous + 0.6, 0.15], [tFinMusique, 0.1], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [[0, 0], [ev.accroche8 + 0.3, 0], [sc(8) + 0.4, 0.3], [ev.regarde, 0.35], [ev.bras - 0.2, 0.4], [ev.bras + 0.6, 0.45], [ev.dur + 1.0, 0.4], [tEtVous - 0.2, 0.2], [tEtVous + 0.6, 0.1], [tFinMusique, 0.06], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), G, 0.6, [[0, 0], [ev.bras - 0.15, 0], [ev.bras + 0.3, 0.5], [ev.dur + 0.4, 0.5], ...ech(tEtVous - 0.02, 0.5, 0), [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [ev.bras, 0], [ev.bras + 0.8, 0.35], [tEtVous - 0.3, 0.3], [tEtVous + 0.3, 0]], { niveau: NIV });

  // ---------------------------------------------------------------- Ambiances
  c.piste(O("grillons"), G, 0.5, [[0, 0], [sc(1) - 0.2, 0], [sc(1) + 0.6, 0.35], [ev.matin - 0.3, 0.35], [ev.matin + 0.5, 0], [sc(3) + 2.0, 0], [ev.noir - 1.0, 0.2], [sc(4) - 0.2, 0.0],
    [sc(7) - 0.2, 0], [sc(7) + 0.6, 0.35], [tFlash - 0.3, 0.38], ...ech(tCoupe, 0.38, 0), [tFlash + 0.6, 0.0], [tFlash + 1.0, 0.18], [sc(8) - 0.2, 0.18], [sc(8) + 0.3, 0]], { periode: 8 });
  c.piste(O("oiseaux"), G, 0.5, [[0, 0], [ev.matin - 0.2, 0], [ev.matin + 0.6, 0.3], [ev.disparu - 0.3, 0.3], [ev.disparu + 0.5, 0.0], [sc(8) - 0.1, 0], [sc(8) + 0.5, 0.4], [ev.bras, 0.35], [ev.dur + 1.0, 0.25], [tEtVous, 0.15], [tEtVous + 0.8, 0]], { periode: 8 });

  // ---------------------------------------------------------------- Bruitages
  // scène 1 : cadre posé, whoosh le long des façades, tintements de verre à chaque fenêtre ; « oublie » : souffle qui s'efface
  H(O("cadre-pose-a"), 0.22, 0.22, { duck: 0.3 });
  H(O("whoosh-rue"), ev.chaque - 0.3, 0.16, { duck: 0.4 });
  [[2.0, "a"], [2.3, "c"], [2.62, "b"], [2.95, "a"], [3.3, "c"]].forEach(([t, n], i) => H(O(`cadre-ding-${n}`), t as number, 0.085 - 0.006 * i, { duck: 0.4 }));
  H(O("cadre-pose-b"), 3.5, 0.2, { duck: 0.3 });
  H(O("efface"), tOublie - 0.15, 0.2, { duck: 0.4 });
  H(NUM("coup-basse"), tOublie + 0.45, 0.14, { duck: 0.2 });

  // scène 2 : chez la voisine
  H(O("cadre-pose-a"), ev.accroche, 0.18, { duck: 0.3 });
  H(O("efface"), ev.efface - 0.2, 0.2, { duck: 0.4 });
  H(O("cadre-ding-c"), ev.tasse + 0.05, 0.1, { duck: 0.4 });
  H(O("efface"), ev.tasse + 0.3, 0.12, { duck: 0.4 });
  H(O("efface-grave"), ev.visage - 0.2, 0.2, { duck: 0.3 });
  H(O("efface-grave"), ev.disparu - 0.15, 0.24, { duck: 0.3 });
  H(NUM("coup-basse"), ev.disparu + 0.35, 0.12, { duck: 0.2 });
  H(O("whoosh-rue"), ev.rue - 0.1, 0.1, { duck: 0.4 });
  H(O("cadres-tremblent"), ev.tremble - 0.2, 0.17, { duck: 0.3 });

  // scène 3 : la photo de la mer
  H(O("vague"), ev.mer - 0.6, 0.12, { duck: 0.5, fade: 1.0, duree: 4.4 });
  H(O("cadre-ding-a"), sc(2) + 0.05, 0.1, { duck: 0.4 });

  // scène 4 : Étienne
  [0, 1, 2].forEach((k) => H(O(k % 2 ? "marteau-b" : "marteau-a"), ev.toit - 0.05 + 0.5 * k, 0.2, { duck: 0.35 }));
  [0, 1, 2, 3].forEach((k) => H(O(k % 2 ? "pas-herbe-b" : "pas-herbe-a"), ev.demande - 0.1 + 0.3 * k, 0.12, { duck: 0.5 }));
  H(O("assiette-b"), ev.seuil + 0.5, 0.15, { duck: 0.4 });
  H(O("chaise-grince"), ev.sait + 0.12, 0.1, { duck: 0.5 });
  H(O("chanson-etienne"), ev.chanson - 0.1, 0.2, { duck: 0.45, fade: 0.9, duree: Math.max(3, Math.min(7, sc(4) + 0.4 - ev.chanson)) });
  [0, 1, 2, 3].forEach((k) => H(O("lampadaire"), ev.noir - 0.8 + 0.42 * k, 0.12, { duck: 0.4 }));
  H(O("souffle-doux"), ev.etrange - 0.2, 0.1, { duck: 0.4 });
  H(O("coeur"), ev.coeur, 0.3, { duck: 0.2 });
  H(O("coeur"), ev.coeur + 1.05, 0.22, { duck: 0.2 });

  // scène 5 : les trois assiettes (la troisième plus lourde), la chaise vide
  H(O("assiette-a"), ev.pl1, 0.2, { duck: 0.4 });
  H(O("assiette-b"), ev.pl2, 0.2, { duck: 0.4 });
  H(O("assiette-a"), ev.pl3, 0.26, { duck: 0.3 });
  H(O("souffle-doux"), ev.vide - 0.2, 0.08, { duck: 0.5 });

  // scène 6 : le dos de la photo
  H(O("cadre-decroche"), ev.decroche - 0.05, 0.24, { duck: 0.3 });
  H(O("papier-retourne"), ev.dos - 0.45, 0.22, { duck: 0.3 });
  [[ev.prise, "a"], [ev.celui, "b"], [ev.nest, "c"], [ev.jetaime, "a"], [ev.papa, "b"]].forEach(([t, n]) => H(O(`plume-${n}`), (t as number) - 0.1, 0.13, { duck: 0.4 }));
  H(O("piano-lettre"), ev.jetaime - 0.3, 0.2, { duck: 0.4, fade: 1.0, duree: Math.max(4, sc(6) + 1.4 - (ev.jetaime - 0.3)) });

  // scène 7 : « c'était mon père » ; le souvenir (déclic, piano) ; la maison l'oublie
  H(O("note-seule"), ev.pere - 0.3, 0.14, { duck: 0.4, fade: 1.2, duree: 4.0 });
  H(O("coeur"), ev.pere + 0.1, 0.16, { duck: 0.3 });
  H(O("declic-appareil"), ev.avait + 0.47, 0.3, { duck: 0.2 });
  H(O("etincelles"), ev.avait + 0.52, 0.08, { duck: 0.4 });
  H(O("piano-souvenir"), ev.avait - 0.15, 0.2, { duck: 0.4, fade: 1.0, duree: Math.max(4, ev.oubliePere + 0.9 - (ev.avait - 0.15)) });
  H(O("efface-grave"), ev.oubliePere - 0.1, 0.28, { duck: 0.3 });
  H(O("efface"), ev.oubliePere + 0.5, 0.14, { duck: 0.4 });
  H(O("souffle-doux"), ev.rue7 - 0.2, 0.09, { duck: 0.5 });

  // scène 8 : la nuit — pas sur l'herbe jusqu'au muret, appareil posé, minuteur réglé, bips du compte à rebours, course, manche tirée, montée, silence, flash
  [0, 1, 2, 3, 4].forEach((k) => H(O(k % 2 ? "pas-herbe-b" : "pas-herbe-a"), sc(7) + 0.2 + 0.34 * k, 0.1, { duck: 0.5 }));
  H(O("pose-muret"), ev.muret + 0.1, 0.3, { duck: 0.3 });
  H(O("minuteur-regle"), ev.minuteur, 0.24, { duck: 0.25 });
  {
    // un bip à chaque chiffre affiché (10 → 1), au rythme exact du minuteur dessiné (cf. Decor.chiffreMinuteur)
    const t0 = ev.minuteur + 0.2;
    const pas = (tFlash - t0) / 10;
    for (let k = 0; k < 10; k++) {
      const t = t0 + k * pas;
      H(O(k >= 7 ? "bip-pressant" : k >= 4 ? "bip-aigu" : "bip"), t, 0.13 + 0.012 * k, { duck: 0.25 });
    }
  }
  for (let k = 0; k < 8; k++) H(O(k % 2 ? "pas-herbe-b" : "pas-herbe-a"), ev.couru + 0.05 + 0.27 * k, 0.15, { duck: 0.5 });
  H(O("tissu-tire"), ev.traine - 0.12, 0.22, { duck: 0.3 });
  for (let k = 0; k < 5; k++) H(O(k % 2 ? "pas-herbe-b" : "pas-herbe-a"), ev.traine + 0.1 + 0.22 * k, 0.15, { duck: 0.5 });
  H(O("montee"), tFlash - 3.25, 0.13, { duck: 0.3, duree: 3.2 });
  H(O("flash"), tFlash - 0.42, 0.55, { duck: 0 });
  H(O("cadre-pose-b"), ev.accroche8 + 0.02, 0.2, { duck: 0.3 });
  H(O("etincelles"), ev.accroche8 + 0.1, 0.1, { duck: 0.4 });
  H(O("note-seule"), ev.accroche8 + 0.05, 0.12, { duck: 0.4, fade: 1.2, duree: 3.6 });

  // scène 9 : le matin
  H(O("souffle-doux"), ev.murmure - 0.15, 0.1, { duck: 0.5 });
  H(O("note-seule"), ev.etienne9 - 0.12, 0.13, { duck: 0.4, fade: 1.4, duree: 4.0 });
  H(O("porte-ouvre"), ev.etienne9 - 0.3, 0.2, { duck: 0.35 });
  H(O("pas-bois-a"), ev.pere9 - 0.3, 0.16, { duck: 0.4 });
  [0, 1, 2].forEach((k) => H(O(k % 2 ? "pas-bois-b" : "pas-bois-a"), ev.seuil9 + 0.2 + 0.36 * k, 0.12, { duck: 0.5 }));
  H(O("accord-etreinte"), ev.bras - 0.05, 0.2, { duck: 0.4, fade: 1.4, duree: Math.max(4, ev.dur + 1.2 - ev.bras) });
  H(O("etincelles"), ev.bras + 0.3, 0.12, { duck: 0.4 });
  H(O("coeur"), ev.bras + 0.7, 0.14, { duck: 0.3 });

  // scène 10 : la question — le voyant de l'appareil qui clignote (une impulsion toutes les 1,5 s), déclic de « prend », une note sur « Et vous »
  {
    const per = (2 * Math.PI) / 4.2;
    for (let t = Math.ceil((ev.dur + 1.0) / per) * per; t < tLast - 0.4; t += per) H(O("led-bip"), t, 0.1, { duck: 0.4 });
  }
  H(O("declic-appareil"), ev.prend - 0.05, 0.14, { duck: 0.4 });
  H(O("note-seule"), tEtVous - 0.05, 0.16, { duck: 0.4, fade: 1.2, duree: Math.max(3, tLast - tEtVous + 0.6) });
  H(O("note-finale"), tEtVous + 0.5, 0.08, { duck: 0.5, fade: 1.5, duree: Math.max(3, d.fin - tEtVous - 0.5) });
  {
    // tick d'horloge régulier (un battement sur deux) sous « Et vous… », le dernier pose la fin
    const pas = BAT * 2;
    const ts: number[] = [];
    for (let t = tLast; t > tEtVous + 0.3; t -= pas) ts.unshift(t);
    ts.forEach((t, i) => H(NUM(i % 2 ? "toc" : "tic"), t, i === ts.length - 1 ? 0.28 : 0.15, { duck: 0.3 }));
  }

  return valides(c.sons);
}
