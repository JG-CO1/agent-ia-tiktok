/**
 * « Dans cette ville, TOUT existait déjà » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, boucle de 626 images), très discrète, qui se coupe net
 * avant chaque « On l'avait déjà sur FiveM » et avant le cri final, monte en tension pendant le craquage (scène 6), puis SILENCE TOTAL de l'image figée jusqu'à la révélation du panneau (scène 7).
 * Bruitages comiques synthétisés (src/audio/synth-inventeur.ts) : clic et ding du bouton, particules du canapé, porte automatique et coup dans les fesses, pluie, tonnerre, éclair, parapluies,
 * tada du sandwich, croc, mastication, sonnerie, course de la mère, bisou, tremblement, banc arraché et lancé, hurlement, rires, désespoir, sting de la révélation.
 * Tous les instants viennent des événements de l'histoire, eux-mêmes calés sur les MOTS de la voix (jamais de temps fixes). La musique et l'ambiance baissent sous la voix (ducking).
 *
 *   1 la place : arpège léger, pas pressés, clic, ding, paillettes et pouf du canapé, gouttes de sueur
 *   2 la boutique : arpège rapide, pas, « chuut » de la porte, coup dans les fesses, étoiles
 *   3 le parc : pluie qui monte, tonnerre lointain, parapluies, éclair, craquement, électricité
 *   4 la table : tada, empilement, croc, mastication, coups de la crise
 *   5 la rue : sonnerie, course de la mère, bisou, cœurs, chœur, sueur
 *   6 le parc : tension, trois « FiveM » de plus en plus lourds, tremblement, banc, hurlement, coupure nette
 *   7 la place de la mairie : silence, sting du panneau
 *   8 la chute : pas du joueur, rires, désespoir mécanique, cri, silence et cordes pour la clôture.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NUM, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { I, type DonneesI } from "./histoire";

const O = (n: string) => `sfx/inventeur/${n}.wav`;

export function sonsInventeur(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = I({ data }) as DonneesI;
  const c = chef(m, d);
  const ev = d.ev;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 0.42]];
  const fin = d.fin;
  const gel = ev.gel;

  // ---------------------------------------------------------------- Silences de musique avant les répliques « On l'avait déjà… » et avant le cri final
  const chutes = [ev.ha1, ev.ha2, ev.ha3, ev.ha4, ev.ha5, ev.on8, ev.aah];
  const creux = (t: number) => {
    let v = 1;
    for (const x of chutes) {
      const a = t - (x - 0.5);
      if (a < 0 || a > 2.2) continue;
      v *= a < 0.3 ? 1 - a / 0.3 : a < 1.2 ? 0 : (a - 1.2) / 1.0;
    }
    return v;
  };
  // silence total : de l'image figée jusqu'à la révélation du panneau
  const calme = (t: number) => (t > gel - 0.03 && t < ev.panneau - 0.05 ? 0 : 1);
  const musique = (pts: Pt[]) => (t: number) => lire(pts, t) * creux(t) * calme(t);
  const P = (src: string, gain: number, duck: number, pts: Pt[]) => c.piste(STEM(src), gain, duck, musique(pts), { niveau: NIV });
  /** Bruitage de la scène 6 : jamais au-delà de l'arrêt sur image. */
  const H6 = (src: string, t: number, vol: number, o: { duck?: number; fade?: number } = {}) => {
    const dMax = Math.min(duree(src), gel - 0.02 - t);
    if (dMax > 0.06) H(src, t, vol, { ...o, duree: dMax, fade: Math.max(o.fade ?? 0, dMax < duree(src) ? 0.03 : 0) });
  };
  const pasHeros = (t0: number, t1: number, vol: number, pas = 0.33) => {
    for (let t = t0, k = 0; t < t1; t += pas, k++) H(O(k % 2 ? "pas-b" : "pas-a"), t, vol, { duck: 0.55 });
  };

  // ---------------------------------------------------------------- Ambiance de ville : dehors (tout sauf l'orage et le silence)
  c.piste(O("ville"), G, 0.55, [[0, 0.15], [ev.pluie - 0.2, 0.15], [ev.pluie + 0.3, 0.04], [ev.s3 - 0.2, 0.04], [ev.s3 + 0.2, 0.15], [ev.cri, 0.15], [gel - 0.03, 0.15], [gel - 0.02, 0], [ev.panneau + 0.2, 0], [ev.panneau + 1.0, 0.12], [fin - 0.4, 0.12], [fin, 0]], { periode: 8 });
  // pluie torrentielle
  c.piste(O("pluie"), G, 0.5, [[0, 0], [ev.plui - 0.1, 0], [ev.plui + 0.8, 0.5], [ev.eclair - 0.1, 0.5], [ev.eclair, 0.2], [ev.s3 - 0.1, 0.2], [ev.s3 + 0.15, 0], [fin, 0]], { periode: 4, t0: ev.plui - 0.1, t1: ev.s3 + 0.2 });

  // ---------------------------------------------------------------- Musique (stems), toujours très en retrait
  // nappe majeure légère : les scènes 1 à 5, puis la chute
  P("pad-majeur", G, 0.55, [[0, 0], [0.5, 0.3], [ev.le6 - 0.2, 0.3], [ev.le6 + 0.2, 0], [ev.panneau + 0.6, 0], [ev.panneau + 1.4, 0.26], [ev.rit - 0.3, 0.26], [ev.rit, 0], [fin, 0]]);
  // arpège bondissant : les scènes 1, 3 et 5
  P("arpege-majeur", G, 0.6, [[0, 0], [0.4, 0.34], [ev.s1 - 0.1, 0.34], [ev.s1, 0], [ev.s2 + 0.2, 0], [ev.s2 + 0.5, 0.32], [ev.s3 - 0.1, 0.32], [ev.s3, 0], [ev.s4 + 0.2, 0], [ev.s4 + 0.5, 0.32], [ev.s5 - 0.1, 0.32], [ev.s5, 0], [fin, 0]]);
  // arpège rapide : la boutique, la table (le sandwich), et les rires
  P("arpege-rapide", G, 0.6, [[0, 0], [ev.s1 + 0.1, 0], [ev.s1 + 0.4, 0.36], [ev.s2 - 0.1, 0.36], [ev.s2, 0], [ev.s3 + 0.1, 0], [ev.s3 + 0.4, 0.36], [ev.s4 - 0.1, 0.36], [ev.s4, 0], [ev.rit + 0.1, 0], [ev.rit + 0.5, 0.32], [ev.aah - 0.5, 0.32], [ev.aah - 0.3, 0], [fin, 0]]);
  // basse : la table et la rue
  P("basse", G, 0.5, [[0, 0], [ev.s3 + 0.5, 0], [ev.s3 + 1.0, 0.24], [ev.s5 - 0.1, 0.24], [ev.s5, 0], [fin, 0]]);
  // thème : la rencontre avec le joueur
  P("theme", G, 0.4, [[0, 0], [ev.s7 + 0.2, 0], [ev.s7 + 1.0, 0.26], [ev.rit - 0.3, 0.26], [ev.rit, 0], [fin, 0]]);
  // tension : le craquage
  P("ticks", G, 0.55, [[0, 0], [ev.les6 - 0.1, 0], [ev.les6 + 0.2, 0.3], [gel - 0.05, 0.34], [gel - 0.03, 0], [fin, 0]]);
  P("tension", G, 0.45, [[0, 0], [ev.air, 0], [ev.respire + 0.3, 0.22], [ev.mais6 - 0.1, 0.34], [ev.grab, 0.42], [ev.lance, 0.5], [gel - 0.05, 0.5], [gel - 0.03, 0], [fin, 0]]);
  P("basse", G, 0.5, [[0, 0], [ev.mais6 - 0.3, 0], [ev.mais6 + 0.3, 0.3], [gel - 0.05, 0.34], [gel - 0.03, 0], [fin, 0]]);
  // cordes : la clôture
  P("cordes-majeur", G, 0.5, [[0, 0], [ev.aah + 1.6, 0], [ev.aah + 2.6, 0.32], [fin - 0.6, 0.32], [fin, 0]]);

  // ---------------------------------------------------------------- Scène 1 : la place, le bouton, le canapé
  pasHeros(ev.ville1 - 0.05, ev.bouton + 1.0, 0.22, 0.3);
  H(O("clic"), ev.presse, 0.6, { duck: 0.25 });
  H(O("bouton-ding"), ev.presse + 0.02, 0.4, { duck: 0.3 });
  H(O("whoosh"), ev.canape - 0.08, 0.4, { duck: 0.3 });
  H(O("particules"), ev.canape, 0.4, { duck: 0.3 });
  H(O("pouf"), ev.canape + 0.02, 0.5, { duck: 0.3 });
  H(O("boing"), ev.canape + 0.1, 0.22, { duck: 0.4 });
  H(O("basse"), ev.ha1 - 0.05, 0.3, { duck: 0.2 });
  H(O("goutte"), ev.ha1 + 0.9, 0.22, { duck: 0.4 });
  H(O("goutte"), ev.ha1 + 1.4, 0.2, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 2 : la porte automatique
  pasHeros(ev.ouvre - 0.1, ev.approche + 0.1, 0.22, 0.32);
  H(O("chuut"), ev.ouvreP, 0.5, { duck: 0.3 });
  H(O("fesses"), ev.bump, 0.7, { duck: 0.2 });
  H(O("whoosh"), ev.bump + 0.02, 0.3, { duck: 0.3 });
  H(O("impact"), ev.bump + 0.7, 0.4, { duck: 0.3 });
  H(O("etourdi"), ev.bump + 0.9, 0.22, { duck: 0.45 });
  H(O("basse"), ev.ha2 - 0.05, 0.3, { duck: 0.2 });
  H(O("whoosh"), ev.meme2 - 0.04, 0.35, { duck: 0.25 });
  H(O("boing"), ev.meme2 + 0.5, 0.3, { duck: 0.3 });

  // ---------------------------------------------------------------- Scène 3 : la pluie, les parapluies, la foudre
  H(O("tonnerre"), ev.pluie + 0.5, 0.3, { duck: 0.4, fade: 0.5 });
  [ev.parap1, ev.parap2, ev.parap3].forEach((t, i) => {
    H(O("parapluie"), t, 0.5, { duck: 0.3 });
    H(O("pop"), t + 0.02, 0.25 + 0.03 * i, { duck: 0.35 });
  });
  H(O("basse"), ev.ha3 - 0.05, 0.3, { duck: 0.2 });
  H(O("crac"), ev.eclair, 0.85, { duck: 0.1 });
  H(O("electricite"), ev.eclair + 0.03, 0.55, { duck: 0.15 });
  H(O("tonnerre"), ev.eclair + 0.12, 0.7, { duck: 0.2, fade: 0.6 });
  H(O("etourdi"), ev.eclair + 0.7, 0.25, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 4 : le sandwich, la bouchée, la crise
  H(O("tada"), ev.sandwich, 0.45, { duck: 0.3 });
  [ev.pain, ev.fromage, ev.jambon].forEach((t, i) => H(O("pop"), t + 0.14, 0.3 + 0.03 * i, { duck: 0.3 }));
  H(O("pop"), ev.jambon + 0.5, 0.32, { duck: 0.3 });
  H(O("croc"), ev.mord, 0.8, { duck: 0.2 });
  H(O("mastique"), ev.mord + 0.3, 0.4, { duck: 0.4 });
  H(O("mastique"), ev.mord + 1.2, 0.3, { duck: 0.5 });
  H(O("impact"), ev.mais4 - 0.03, 0.5, { duck: 0.2 });
  c.piste(O("tremble"), G, 0.5, [[0, 0], [ev.mais4 + 0.3, 0], [ev.mais4 + 0.6, 0.18], [ev.quoi4 + 0.4, 0.22], [ev.quoi4 + 0.7, 0], [fin, 0]], { periode: 1.6, t0: ev.mais4 + 0.3, t1: ev.quoi4 + 0.7 });
  H(O("impact"), ev.quoi4 - 0.05, 0.5, { duck: 0.2 });
  H(O("whoosh"), ev.quoi4 - 0.1, 0.4, { duck: 0.3 });

  // ---------------------------------------------------------------- Scène 5 : le téléphone, la mère, le bisou
  H(O("sonnerie"), ev.phone + 0.15, 0.4, { duck: 0.45 });
  H(O("pop"), ev.phone + 1.1, 0.25, { duck: 0.4 });
  H(O("course-mere"), ev.mereCourt, 0.5, { duck: 0.35 });
  H(O("whoosh"), ev.mereCourt + 0.6, 0.35, { duck: 0.35 });
  H(O("bisou"), ev.bisou, 0.6, { duck: 0.2 });
  H(O("coeur"), ev.bisou + 0.05, 0.4, { duck: 0.3 });
  H(O("pouf"), ev.bisou + 0.04, 0.3, { duck: 0.3 });
  H(O("basse"), ev.ha5 - 0.05, 0.3, { duck: 0.2 });
  H(O("goutte"), ev.ha5 + 0.9, 0.22, { duck: 0.4 });
  H(O("goutte"), ev.ha5 + 1.5, 0.2, { duck: 0.4 });
  H(O("goutte"), ev.ha5 + 2.0, 0.2, { duck: 0.4 });
  H(O("impact"), ev.meme5 - 0.03, 0.5, { duck: 0.2 });
  H(O("whoosh"), ev.meme5 - 0.08, 0.35, { duck: 0.3 });

  // ---------------------------------------------------------------- Scène 6 : le craquage (jusqu'à l'arrêt sur image)
  H6(O("pop"), ev.soleil, 0.3, { duck: 0.3 });
  [ev.ha6a, ev.ha6b, ev.ha6c].forEach((t, i) => {
    H6(O("basse"), t - 0.02, 0.4 + 0.12 * i, { duck: 0.15 });
    H6(O("impact"), t - 0.02, 0.35 + 0.12 * i, { duck: 0.15 });
  });
  H6(O("tac"), ev.arbres - 0.07, 0.3, { duck: 0.3 });
  H6(O("tac"), ev.respire - 0.07, 0.3, { duck: 0.3 });
  H6(O("inspire"), ev.respire - 0.1, 0.4, { duck: 0.3 });
  c.piste(O("tremble"), G, 0.4, [[0, 0], [ev.tremble, 0], [ev.tremble + 0.4, 0.2], [ev.grab - 0.1, 0.34], [gel - 0.05, 0.34], [gel - 0.03, 0], [fin, 0]], { periode: 1.6, t0: ev.tremble, t1: gel - 0.02 });
  H6(O("glissando-haut"), ev.mais6 + 0.4, 0.3, { duck: 0.3 });
  H6(O("effort"), ev.grab - 0.05, 0.6, { duck: 0.3 });
  H6(O("banc-grince"), ev.grab, 0.55, { duck: 0.3 });
  H6(O("pouf"), ev.grab + 0.05, 0.4, { duck: 0.3 });
  H6(O("impact"), ev.leve, 0.4, { duck: 0.25 });
  H6(O("effort"), ev.leve - 0.05, 0.5, { duck: 0.3 });
  H6(O("glissando-haut"), ev.allez - 0.2, 0.34, { duck: 0.3 });
  H6(O("whoosh-banc"), ev.lance, 0.7, { duck: 0.15 });
  H6(O("impact"), ev.lance, 0.6, { duck: 0.15 });
  H6(O("basse"), ev.lance, 0.7, { duck: 0.15 });
  H6(O("hurlement"), ev.cri - 0.02, 0.5, { duck: 0.1 });
  H6(O("impact"), ev.cri, 0.5, { duck: 0.1 });
  H6(O("basse"), ev.cri, 0.8, { duck: 0.1 });

  // ---------------------------------------------------------------- Scène 7 : silence, puis le panneau
  H(O("whoosh"), ev.panneau - 0.05, 0.4, { duck: 0.3 });
  H(O("revelation"), ev.panneau, 0.65, { duck: 0.25 });
  H(O("pouf"), ev.panneau + 0.35, 0.4, { duck: 0.3 });
  H(O("impact"), ev.panneau + 0.35, 0.4, { duck: 0.3 });
  H(O("goutte"), ev.panneau + 1.2, 0.2, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 8 : le joueur, les rires, le cri
  for (let t = ev.s7 - 0.25, k = 0; t < ev.s7 + 2.7; t += 0.34, k++) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.18, { duck: 0.6 });
  H(O("pop"), ev.incroyable, 0.25, { duck: 0.4 });
  H(O("boing"), ev.salut, 0.25, { duck: 0.4 });
  H(O("desespoir"), ev.five8 - 0.15, 0.4, { duck: 0.45 });
  H(O("rires"), ev.rit, 0.55, { duck: 0.5, fade: 0.35, duree: Math.max(0.8, ev.rienRit - ev.rit + 0.05) });
  H(O("rires-court"), ev.excellent + 0.15, 0.3, { duck: 0.55 });
  H(O("rires-court"), ev.meme8 - 0.1, 0.3, { duck: 0.55 });
  H(O("basse"), ev.aah - 0.1, 0.7, { duck: 0.1 });
  H(O("hurlement"), ev.aah, 0.55, { duck: 0.1, fade: 0.3, duree: 1.9 });
  H(O("impact"), ev.aah, 0.55, { duck: 0.1 });
  void NUM;
  return valides(c.sons);
}
