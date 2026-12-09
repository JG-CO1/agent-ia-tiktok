/**
 * « Je reviens » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, boucle de 626 images), très discrète (≈ 40 % du niveau des autres histoires),
 * qui se coupe net avant chaque chute (R16, R21, R26, R28, R31), + bruitages comiques synthétisés (src/audio/synth-jereviens.ts). Aucune voix, aucun rire.
 * Tous les instants viennent des événements de l'histoire, eux-mêmes calés sur les MOTS de la voix (jamais de temps fixes). La musique et l'ambiance baissent sous la voix (ducking).
 *
 *   1 la place : arpège léger, klaxons, le policier surgit (pop, swoosh), pas de bottes en cadence double, sifflet, baguette qui s'envole
 *   2 boulangerie : ding, course (pas, glissando), décompte (bip, tic), BONK de la vitre, étoiles, tampon et sifflet
 *   3 station : course du mécanicien, CLANG de la clé, racle, boing du policier, clank final
 *   4 commissariat : chaise qui grince, table qui claque, chaise qui vole et s'écrase, ding de caisse
 *   5 salle : sueur, course vers la porte, montre qui tinte, tic-tac du silence, porte qui claque, tourbillon, dérapage
 *   6 mairie : alarme à deux tons, course du maire, « fiou », cadenas, trombone triste.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NUM, STEM, chef, lire, valides, type Pt } from "../numbers";
import { J, type DonneesJ } from "./histoire";

const O = (n: string) => `sfx/jereviens/${n}.wav`;

export function sonsJereviens(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = J({ data }) as DonneesJ;
  const c = chef(m, d);
  const ev = d.ev;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 0.4]];
  const fin = d.fin;
  const tFinMus = fin - 0.5;
  const tFinNarr = d.finNarration;

  // ---------------------------------------------------------------- Silences de musique avant les chutes (R16, R21, R26, R28, R31)
  const chutes = [ev.douze2, ev.TROIS, ev.mais5, ev.monsieur6, ev.et6];
  const creux = (t: number) => {
    let v = 1;
    for (const x of chutes) {
      const a = t - (x - 0.5);
      if (a < 0 || a > 2.1) continue;
      v *= a < 0.35 ? 1 - a / 0.35 : a < 1.1 ? 0 : (a - 1.1) / 1.0;
    }
    return v;
  };
  const musique = (pts: Pt[]) => (t: number) => lire(pts, t) * creux(t);
  const P = (src: string, gain: number, duck: number, pts: Pt[]) => c.piste(STEM(src), gain, duck, musique(pts), { niveau: NIV });

  // ---------------------------------------------------------------- Ambiance de ville : dehors (scènes 1, 2, 3, 6), faible à l'intérieur
  c.piste(O("ville"), G, 0.55, [[0, 0.16], [ev.s3 - 0.2, 0.16], [ev.s3 + 0.2, 0.04], [ev.s5 - 0.2, 0.04], [ev.s5 + 0.2, 0.16], [fin - 0.4, 0.16], [fin, 0]], { periode: 8 });

  // ---------------------------------------------------------------- Musique (stems), toujours très en retrait
  // nappe majeure légère : toute l'histoire
  P("pad-majeur", G, 0.55, [[0, 0], [0.5, 0.32], [tFinNarr, 0.32], [tFinMus, 0.08], [fin, 0]]);
  // arpège bondissant : la place, puis le commissariat
  P("arpege-majeur", G, 0.6, [[0, 0], [0.4, 0.34], [ev.cinq1 - 0.1, 0.34], [ev.cinq1 + 0.1, 0.0], [ev.pop - 0.4, 0.0], [ev.pop, 0.34], [ev.s1 - 0.2, 0.3], [ev.s1, 0.0], [ev.s3 - 0.1, 0], [ev.s3 + 0.3, 0.3], [ev.TROIS - 0.6, 0.3], [ev.TROIS - 0.5, 0], [ev.elle - 0.2, 0], [ev.elle + 0.3, 0.3], [ev.s4 - 0.2, 0.3], [ev.s4, 0], [fin, 0]]);
  // arpège rapide : les courses et le décompte
  P("arpege-rapide", G, 0.6, [[0, 0], [ev.cours2 - 0.1, 0], [ev.cours2 + 0.3, 0.36], [ev.deux - 0.1, 0.36], [ev.deux + 0.2, 0], [ev.je2 - 0.4, 0], [ev.je2 - 0.2, 0.4], [ev.revenu2 - 0.12, 0.4], [ev.revenu2 - 0.1, 0], [ev.s2, 0], [ev.court3 - 0.1, 0], [ev.court3 + 0.2, 0.36], [ev.court3 + 2.1, 0.3], [ev.court3 + 2.3, 0], [ev.laisse6 + 0.4, 0], [ev.laisse6 + 0.7, 0.38], [ev.revenu6b - 0.1, 0.38], [ev.revenu6b + 0.1, 0], [fin, 0]]);
  // ticks : le décompte, les cinq secondes de silence de la salle
  P("ticks", G, 0.55, [[0, 0], [ev.cinq2 - 0.1, 0], [ev.cinq2 + 0.2, 0.3], [ev.un + 0.4, 0.3], [ev.je2 - 0.45, 0], [ev.vous5 + 0.2, 0], [ev.vous5 + 0.5, 0.34], [ev.mais5 - 0.4, 0.34], [ev.mais5 - 0.3, 0], [fin, 0]]);
  // basse : l'interrogatoire monte
  P("basse", G, 0.5, [[0, 0], [ev.s3 + 0.4, 0], [ev.s3 + 0.8, 0.26], [ev.trois4 + 0.2, 0.3], [ev.TROIS - 0.5, 0], [fin, 0]]);
  // thème et cordes : la fin, le calme de la question
  P("theme", G, 0.35, [[0, 0], [ev.depuis6 - 0.2, 0], [ev.depuis6 + 0.6, 0.28], [ev.et6 - 0.1, 0.22], [fin, 0]]);
  P("cordes-majeur", G, 0.5, [[0, 0], [ev.et6 + 0.9, 0], [ev.question + 0.4, 0.36], [tFinNarr, 0.36], [tFinMus, 0.0], [fin, 0]]);

  // ---------------------------------------------------------------- Scène 1 : la place, le policier surgit
  H(O("klaxon"), ev.amende - 0.4, 0.2, { duck: 0.5 });
  H(O("klaxon"), ev.amende + 0.3, 0.16, { duck: 0.5 });
  H(O("pop"), ev.pop, 0.4, { duck: 0.3 });
  H(O("surgit"), ev.pop - 0.1, 0.4, { duck: 0.3 });
  for (let t = ev.pop + 0.1, k = 0; t < ev.attention - 0.12; t += 0.16, k++) H(O(k % 2 ? "pas-botte-b" : "pas-botte-a"), t, 0.3, { duck: 0.5 });
  H(O("sifflet-court"), ev.attention - 0.55, 0.3, { duck: 0.4 });
  H(O("boing"), ev.jereviens + 0.12, 0.3, { duck: 0.35 });
  H(O("klaxon"), ev.jereviens + 0.6, 0.14, { duck: 0.5 });
  H(O("glissando-haut"), ev.rien + 0.08, 0.26, { duck: 0.4 });
  H(O("goutte"), ev.rien + 0.4, 0.22, { duck: 0.4 });
  H(O("goutte"), ev.rien + 1.0, 0.2, { duck: 0.4 });
  H(O("pop"), ev.rien + 1.2, 0.2, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 2 : la boulangerie, le décompte, la porte vitrée
  H(O("ding"), ev.s1 + 0.1, 0.3, { duck: 0.45 });
  H(O("pop"), ev.portefeuille - 0.1, 0.28, { duck: 0.4 });
  H(O("trotte"), ev.cours2 + 0.02, 0.4, { duck: 0.45 });
  for (let t = ev.cours2 + 0.25, k = 0; t < ev.quatre + 0.3; t += 0.16, k++) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.2, { duck: 0.55 });
  H(O("surgit"), ev.vous2 - 0.2, 0.3, { duck: 0.3 });
  H(O("sifflet-court"), ev.vous2 - 0.45, 0.2, { duck: 0.4 });
  const compte = [ev.cinq2, ev.quatre, ev.trois2, ev.deux, ev.un];
  compte.forEach((t, i) => H(O(i === 4 ? "bip-haut" : "bip"), t - 0.02, 0.26, { duck: 0.3 }));
  H(O("bip-fin"), ev.je2 - 0.4, 0.22, { duck: 0.3 });
  for (let t = ev.cinq2 + 0.5; t < ev.je2 - 0.4; t += 0.5) H(O("tic"), t, 0.14, { duck: 0.55 });
  for (let t = ev.quatre + 0.3, k = 0; t < ev.je2 + 0.3; t += 0.14, k++) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.22, { duck: 0.55 });
  H(O("glissando-haut"), ev.je2 - 0.45, 0.3, { duck: 0.35 });
  H(O("bonk"), ev.revenu2, 0.6, { duck: 0.2 });
  H(O("vitre-vibre"), ev.revenu2 + 0.04, 0.3, { duck: 0.3 });
  H(O("glissando-bas"), ev.revenu2 + 0.45, 0.24, { duck: 0.4 });
  H(O("etourdi"), ev.revenu2 + 1.25, 0.26, { duck: 0.4 });
  H(O("ding"), ev.revenu2 + 0.4, 0.2, { duck: 0.45 });
  H(O("tampon"), ev.circulez - 0.1, 0.4, { duck: 0.3 });
  H(O("sifflet-court"), ev.circulez + 0.45, 0.22, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 3 : la clé de douze
  H(O("trotte"), ev.court3 + 0.12, 0.4, { duck: 0.45 });
  for (let t = ev.court3 + 0.3, k = 0; t < ev.court3 + 2.15; t += 0.13, k++) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.22, { duck: 0.55 });
  H(O("surgit"), ev.cinq3 - 0.2, 0.3, { duck: 0.3 });
  H(O("bip"), ev.cinq3 - 0.02, 0.26, { duck: 0.3 });
  H(O("bip"), ev.cinq3 + 0.78, 0.22, { duck: 0.3 });
  H(O("clank"), ev.court3 + 2.17, 0.5, { duck: 0.3 });
  c.piste(O("racle"), G, 0.3, [[0, 0], [ev.ret3 - 0.05, 0], [ev.ret3 + 0.2, 0.26], [ev.une - 0.5, 0.26], [ev.une - 0.25, 0.0], [fin, 0]], { periode: 1.2, t0: ev.ret3 - 0.1, t1: ev.une - 0.2 });
  H(O("clank-court"), ev.ret3 + 0.7, 0.3, { duck: 0.35 });
  H(O("clank-court"), ev.ret3 + 1.5, 0.3, { duck: 0.35 });
  H(O("boing"), ev.quoi3 - 0.02, 0.45, { duck: 0.25 });
  H(O("pop"), ev.quoi3 + 0.3, 0.26, { duck: 0.35 });
  H(O("clank"), ev.precise + 0.85, 0.5, { duck: 0.3 });

  // ---------------------------------------------------------------- Scène 4 : le commissariat
  H(O("chaise-grince"), ev.s3 + 0.15, 0.3, { duck: 0.45 });
  H(O("claque-table"), ev.pourquoi + 0.1, 0.5, { duck: 0.25 });
  H(O("chaise-grince"), ev.depuis + 0.1, 0.28, { duck: 0.45 });
  H(O("claque-table"), ev.TROIS - 0.02, 0.5, { duck: 0.2 });
  H(O("boing"), ev.TROIS + 0.04, 0.4, { duck: 0.2 });
  H(O("surgit"), ev.TROIS + 0.04, 0.32, { duck: 0.25 });
  H(O("fracas"), ev.TROIS + 0.74, 0.6, { duck: 0.2 });
  H(O("goutte"), ev.intern + 0.3, 0.2, { duck: 0.4 });
  H(O("pop"), ev.elle + 0.9, 0.34, { duck: 0.3 });
  H(O("ding"), ev.avec + 0.02, 0.4, { duck: 0.25 });

  // ---------------------------------------------------------------- Scène 5 : la salle de réunion
  H(O("goutte"), ev.incont + 0.3, 0.2, { duck: 0.4 });
  H(O("goutte"), ev.retirer + 0.2, 0.2, { duck: 0.4 });
  H(O("goutte"), ev.badge + 0.3, 0.2, { duck: 0.4 });
  H(O("trotte"), ev.reviens5 + 0.45, 0.4, { duck: 0.4 });
  for (let t = ev.reviens5 + 0.5, k = 0; t < ev.reviens5 + 1.95; t += 0.1, k++) H(O(k % 2 ? "pas-botte-b" : "pas-botte-a"), t, 0.2, { duck: 0.5 });
  H(O("porte-claque"), ev.reviens5 + 1.9, 0.3, { duck: 0.3 });
  H(O("ting-montre"), ev.vous5 + 0.15, 0.3, { duck: 0.35 });
  for (let t = ev.vous5 + 0.7; t < ev.cinq5 + 0.8; t += 0.5) H(O("tic"), t, 0.12, { duck: 0.55 });
  H(O("porte-claque"), ev.cinq5 + 0.9, 0.7, { duck: 0.2 });
  H(O("surgit"), ev.cinq5 + 0.95, 0.35, { duck: 0.25 });
  H(O("tourbillon"), ev.cinq5 + 1.2, 0.5, { duck: 0.25, fade: 0.3, duree: Math.max(0.8, ev.mais5 - (ev.cinq5 + 1.2) + 0.2) });
  H(O("glissando-bas"), ev.mais5 - 0.28, 0.3, { duck: 0.25 });
  H(O("claque-table"), ev.mais5 - 0.02, 0.3, { duck: 0.3 });
  H(O("pop"), ev.deja + 0.3, 0.2, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 6 : la chute
  H(O("sifflet"), ev.monsieur6 - 0.65, 0.22, { duck: 0.4 });
  H(O("alarme-debut"), ev.monsieur6 - 0.1, 0.34, { duck: 0.3 });
  c.piste(O("alarme"), G, 0.45, [[0, 0], [ev.monsieur6 + 0.3, 0.36], [ev.revenu6b - 0.2, 0.36], [ev.revenu6b + 0.1, 0.0], [fin, 0]], { periode: 1.6, t0: ev.monsieur6 + 0.3, t1: ev.revenu6b + 0.1 });
  H(O("surgit"), ev.laisse6 + 0.55, 0.3, { duck: 0.3 });
  H(O("trotte"), ev.laisse6 + 0.6, 0.4, { duck: 0.45 });
  for (let t = ev.laisse6 + 0.9, k = 0; t < ev.revenu6b - 0.05; t += 0.19, k++) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.2, { duck: 0.6 });
  H(O("pop"), ev.revenu6b - 0.03, 0.3, { duck: 0.3 });
  H(O("fiou"), ev.revenu6b + 0.5, 0.36, { duck: 0.3 });
  H(O("ting-montre"), ev.depuis6 - 0.3, 0.2, { duck: 0.4 });
  H(O("cadenas"), ev.mairie6 + 0.05, 0.5, { duck: 0.25 });
  H(O("trombone"), ev.mairie6 + 1.0, 0.34, { duck: 0.45 });
  H(O("ding"), ev.mairie6 + 0.25, 0.2, { duck: 0.4 });
  void NUM;
  return valides(c.sons);
}
