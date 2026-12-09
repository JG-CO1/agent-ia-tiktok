/**
 * « Rococo » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), très discrète, qui se coupe net 0,2 s avant chaque fenêtre muette et reprend 0,2 s après.
 * Bruitages synthétisés (video/public/sfx/rococo/, src/audio/synth-rococo.ts) calés sur les événements de l'histoire (eux-mêmes calés sur les MOTS de la voix, jamais sur des temps fixes).
 * Les 4 fenêtres (12-14, 32-34, 51-53, 77-79 s) sont TOTALEMENT silencieuses : aucun bruitage n'y démarre, aucun n'y déborde (coupé net 0,05 s avant), l'ambiance de ville et la musique y sont coupées.
 * Les sons soutenus (sirène, klaxons, sifflet) restent à 0,35 de volume au plus.
 *
 *   1 la rue : ville, pas, voiture rouge, arrêt net, bulle « ??? »
 *   2 silence gênant (grillon), pose de superstar (zoom, tching), klaxon, Lidl
 *   3 recrutement (dings), café, bus qui freine, leçon de danse (glissades, bras, demi-tour, tchak), colis
 *   4 la foule, la voiture bleue, colis qui tombe, porte, pose collective, gyrophare et sirène
 *   5 « STOP ! » : sifflet, arrêt net de la foule, pas du policier, coup d'œil
 *   6 lunettes, uniforme qui se déchire, révélation, moonwalk, sauts, grand écart, applaudissements, pose finale
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { FEN, bulles, cycles, R } from "./histoire";

const O = (n: string) => `sfx/rococo/${n}.wav`;
/** Plafond de volume des sons soutenus (RMS très élevé). */
const PLAFOND: Record<string, number> = { "sfx/rococo/sirene.wav": 0.35, "sfx/rococo/klaxon.wav": 0.35, "sfx/rococo/klaxon-double.wav": 0.35, "sfx/rococo/sifflet.wav": 0.35 };

export function sonsRococo(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const c = chef(m, d);
  const ev = d.ev;
  const fin = d.fin;
  const G = 0.9;
  const NIV: Pt[] = [[0, 0.42]];

  // ---------------------------------------------------------------- Fenêtres muettes : la musique et l'ambiance se coupent 0,2 s avant et reprennent 0,2 s après (fondus de 0,15 s)
  const calme = (t: number) => {
    let v = 1;
    for (const [a, b] of FEN) {
      const a0 = a - 0.2;
      const b0 = b + 0.2;
      if (t >= a0 && t <= b0) return 0;
      if (t >= a0 - 0.15 && t < a0) v = Math.min(v, (a0 - t) / 0.15);
      if (t > b0 && t <= b0 + 0.15) v = Math.min(v, (t - b0) / 0.15);
    }
    return v;
  };
  const musique = (pts: Pt[]) => (t: number) => lire(pts, t) * calme(t);
  const P = (src: string, gain: number, duck: number, pts: Pt[]) => c.piste(STEM(src), gain, duck, musique(pts), { niveau: NIV });

  /** Bruitage : ne démarre jamais dans une fenêtre muette, est coupé net 0,05 s avant elle, jamais au-delà de la fin ; volume plafonné pour les sons soutenus. */
  const H = (src: string, t: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    let dur = Math.min(o.duree ?? duree(src), fin - t);
    let coupe = false;
    for (const [a, b] of FEN) {
      if (t >= a - 0.05 && t < b + 0.05) return;
      if (t < a - 0.05 && t + dur > a - 0.05) {
        dur = a - 0.05 - t;
        coupe = true;
      }
    }
    if (dur < 0.12) return;
    c.hit(src, t, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, coupe || dur < duree(src) - 0.02 ? 0.04 : 0) });
  };
  const pas = (t0: number, t1: number, vol: number, step = 0.33) => {
    for (let t = t0, k = 0; t < t1; t += step, k++) H(O(k % 2 ? "pas-b" : "pas-a"), t, vol, { duck: 0.55 });
  };

  // ---------------------------------------------------------------- Ambiance de ville : toute la vidéo, coupée dans les fenêtres, qui continue jusqu'à la coupe brutale
  c.piste(O("ville"), G, 0.55, (t) => 0.15 * calme(t), { periode: 8 });

  // ---------------------------------------------------------------- Musique (stems), toujours très en retrait ; coupée dans les fenêtres
  // nappe majeure légère : la rue, le silence gênant, le recrutement, la ville qui suit
  P("pad-majeur", G, 0.55, [[0, 0], [0.5, 0.28], [ev.s4 - 0.1, 0.28], [ev.s4, 0], [ev.s5 + 0.3, 0], [ev.s5 + 1.0, 0.28], [fin + 1, 0.28]]);
  // arpège bondissant : le début, puis la leçon de danse
  P("arpege-majeur", G, 0.6, [[0, 0], [0.4, 0.3], [ev.s1 - 0.1, 0.3], [ev.s1, 0], [ev.s2 + 2.0, 0], [ev.s2 + 2.4, 0.3], [ev.s3 - 0.1, 0.3], [ev.s3, 0], [fin + 1, 0]]);
  // arpège rapide : le recrutement, la ville entière, puis le policier qui danse
  P("arpege-rapide", G, 0.6, [[0, 0], [ev.s1 + 2.0, 0], [ev.s1 + 2.4, 0.3], [ev.s2 - 0.1, 0.3], [ev.s2, 0], [ev.s3 + 0.1, 0], [ev.s3 + 0.5, 0.32], [ev.s4 - 3.0, 0.32], [ev.s4 - 2.9, 0], [ev.s5 + 2.0, 0], [ev.s5 + 2.4, 0.32], [fin + 1, 0.32]]);
  // basse : la ville entière et le final
  P("basse", G, 0.5, [[0, 0], [ev.s2 + 1.0, 0], [ev.s2 + 1.4, 0.22], [ev.s3 - 0.1, 0.22], [ev.s3, 0], [ev.s3 + 0.4, 0.24], [ev.s4 - 3.0, 0.24], [ev.s4 - 2.9, 0], [ev.s5 + 2.4, 0], [ev.s5 + 2.8, 0.26], [fin + 1, 0.26]]);
  // tension : le gyrophare et l'arrestation
  P("tension", G, 0.45, [[0, 0], [ev.s4 - 3.4, 0], [ev.s4 - 2.6, 0.22], [ev.s5 - 0.1, 0.28], [ev.s5 + 0.2, 0], [fin + 1, 0]]);
  P("ticks", G, 0.55, [[0, 0], [ev.s4, 0], [ev.s4 + 0.4, 0.26], [ev.s5 - 0.1, 0.3], [ev.s5, 0], [fin + 1, 0]]);
  // cordes : la fin, quand toute la ville danse
  P("cordes-majeur", G, 0.5, [[0, 0], [FEN[3][1] + 0.4, 0], [FEN[3][1] + 1.0, 0.28], [fin + 1, 0.28]]);

  // ---------------------------------------------------------------- Scène 1 : la rue, l'arrêt net
  pas(0.3, ev.arret - 0.1, 0.3, 0.33);
  H(O("voiture-passe"), 0.85, 0.5, { duck: 0.3 });
  H(O("arret"), ev.arret, 0.6, { duck: 0.3 });
  H(O("whoosh"), ev.lui - 0.1, 0.35, { duck: 0.5 });
  for (const b of bulles(ev)) H(O("bulle"), b.t0, 0.4, { duck: 0.45 });

  // ---------------------------------------------------------------- Scène 2 : silence gênant, pose de superstar, klaxon, Lidl
  H(O("grillon"), ev.silence + 0.15, 0.5, { duck: 0.3 });
  H(O("zoom"), FEN[0][0] - 0.62, 0.5, { duck: 0.2 });
  H(O("pose-tching"), FEN[0][1] + 0.05, 0.4, { duck: 0.55 });
  H(O("voiture-passe"), ev.danse1 - 0.35, 0.4, { duck: 0.4 });
  H(O("klaxon"), ev.danse1 - 0.3, 0.3, { duck: 0.5 });
  H(O("klaxon"), ev.danse1 + 0.1, 0.3, { duck: 0.5 });
  H(O("whoosh"), ev.il - 0.05, 0.3, { duck: 0.5 });
  H(O("whoosh-long"), ev.groupe - 0.1, 0.35, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 3 : le recrutement, le café, le bus, la leçon
  [ev.livreurW, ev.policierW, ev.busW].forEach((t, i) => {
    H(O("recrue"), t, 0.5, { duck: 0.5 });
    H(O("pop"), t - 0.04, 0.3 + 0.04 * i, { duck: 0.4 });
  });
  H(O("cafe-slurp"), ev.cafe, 0.55, { duck: 0.45 });
  H(O("colis"), ev.colisW + 0.05, 0.4, { duck: 0.5 });
  H(O("voiture-passe"), ev.busArrive + 1.0, 0.35, { duck: 0.5 });
  H(O("bus-frein"), ev.busArrive + 1.7, 0.5, { duck: 0.4 });
  H(O("whoosh"), ev.garde - 0.1, 0.35, { duck: 0.5 });
  pas(ev.form0 + 0.6, FEN[1][0] - 0.1, 0.3, 0.3);
  H(O("boing"), ev.colisSaute, 0.5, { duck: 0.4 });
  H(O("colis"), ev.colisSaute + 0.35, 0.35, { duck: 0.4 });

  // ---------------------------------------------------------------- Chorégraphie (6 cycles : glissades, frappes de pied, bras, demi-tour, pose) : l'élève au premier cycle, tous ensuite
  cycles(ev).forEach((cy, i) => {
    const v = i === 0 ? 0.55 : 0.38;
    H(O("glissade-pas"), cy.s0 + 0.3 * cy.k, v, { duck: 0.45 });
    H(O("pas-synchro"), cy.s0 + 0.95 * cy.k, v, { duck: 0.45 });
    H(O("glissade-pas"), cy.s0 + 1.4 * cy.k, v, { duck: 0.45 });
    H(O("pas-synchro"), cy.s0 + 2.05 * cy.k, v, { duck: 0.45 });
    H(O("bras"), cy.s0 + 2.55 * cy.k, v, { duck: 0.45 });
    H(O("bras"), cy.s0 + 3.0 * cy.k, v, { duck: 0.45 });
    H(O("demi-tour"), cy.s0 + 3.5 * cy.k, v, { duck: 0.45 });
    H(O("pose-tchak"), cy.pose, v + 0.1, { duck: 0.45 });
  });

  // ---------------------------------------------------------------- Scène 4 : la ville suit, la voiture bleue, le colis, la porte, la pose, le boys band
  H(O("foule-ouah"), ev.suit + 0.35, 0.4, { duck: 0.5 });
  [44.3, 44.5, 44.75, 45.0, 45.2, 45.45, 45.7].forEach((t, i) => H(O("pop"), t, 0.24 + 0.02 * (i % 3), { duck: 0.5 }));
  H(O("voiture-passe"), ev.pieton - 2.2, 0.35, { duck: 0.5 });
  H(O("freinage"), ev.pieton - 0.55, 0.5, { duck: 0.45 });
  H(O("klaxon-double"), ev.pieton + 0.35, 0.3, { duck: 0.5 });
  H(O("whoosh"), ev.livreur3 - 0.1, 0.3, { duck: 0.5 });
  H(O("colis-tombe"), ev.colisTombe, 0.7, { duck: 0.3 });
  H(O("porte-maison"), ev.porte, 0.55, { duck: 0.4 });
  H(O("foule-ouah"), ev.voila + 0.05, 0.42, { duck: 0.5 });
  H(O("pose-tching"), ev.voila + 0.05, 0.3, { duck: 0.55 });
  H(O("applaudissements"), ev.boys + 0.3, 0.35, { duck: 0.55 });
  // la voiture de police : sirène, passage rapide, freinage, gyrophare, portière, radio
  H(O("voiture-passe"), ev.voiturePolice + 0.2, 0.35, { duck: 0.4 });
  H(O("sirene"), ev.voiturePolice, 0.3, { duck: 0.5, fade: 0.4, duree: 3 });
  H(O("freinage"), ev.gyro + 0.15, 0.5, { duck: 0.4 });
  H(O("gyrophare"), ev.gyro + 0.05, 0.4, { duck: 0.5 });
  H(O("gyrophare"), ev.arrivee - 0.3, 0.4, { duck: 0.5 });
  H(O("portiere"), ev.portiere, 0.6, { duck: 0.3 });
  H(O("radio"), ev.portiere + 0.45, 0.4, { duck: 0.6 });

  // ---------------------------------------------------------------- Scène 5 : « STOP ! », la foule se fige, le coup d'œil
  H(O("sifflet"), ev.stop - 0.5, 0.3, { duck: 0.4 });
  H(O("arret"), ev.stop + 0.02, 0.6, { duck: 0.2 });
  pas(ev.portiere + 0.3, ev.portiere + 2.7, 0.3, 0.24);
  H(O("whoosh"), ev.le5 + 0.1, 0.3, { duck: 0.5 });
  H(O("glissade-pas"), ev.verifie + 0.15, 0.3, { duck: 0.5 });
  H(O("glissade-pas"), ev.verifie + 0.8, 0.3, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 6 : lunettes, uniforme, révélation, centre, danse du policier
  H(O("lunettes"), ev.lunettes, 0.5, { duck: 0.5 });
  H(O("dechire"), ev.dechire, 0.6, { duck: 0.45 });
  H(O("revelation"), ev.dechire + 0.5, 0.45, { duck: 0.55 });
  pas(ev.centre + 0.1, ev.il6 + 0.1, 0.3, 0.3);
  H(O("glissade-pas"), ev.moon0, 0.5, { duck: 0.45 });
  H(O("glissade-pas"), ev.moon0 + 0.45, 0.5, { duck: 0.45 });
  H(O("saut"), ev.saut1 - 0.1, 0.55, { duck: 0.4 });
  H(O("saut"), ev.saut2 - 0.1, 0.55, { duck: 0.4 });
  H(O("split"), ev.split, 0.55, { duck: 0.4 });
  // juste après la fenêtre 4 : la ville applaudit
  H(O("applaudissements"), FEN[3][1] + 0.06, 0.4, { duck: 0.55 });
  H(O("foule-ouah"), FEN[3][1] + 0.1, 0.35, { duck: 0.55 });
  H(O("pop"), ev.moi24, 0.3, { duck: 0.4 });

  void [NIV, valides];
  return valides(c.sons);
}
