/**
 * « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) — bande son. Musique ORIGINALE « Numbers » (stems de
 * src/audio/synth-numbers.ts), discrète et mélancolique : nappe mineure et basse (S1–S3), cordes pour l'enterrement, TENSION la nuit (la deuxième
 * cloche, la tombe minuscule), cordes à « ce jour-là », nappe majeure, cordes majeures et thème pour « j'ai un frère » et l'aube.
 * Bruitages synthétisés (video/public/sfx/cimetiere/, src/audio/synth-cimetiere.ts ; aucune voix) calés sur les MOTS (jamais de temps fixe) :
 * chaque frappe de cloche vient des sonneries de histoire.ts (les mêmes instants que le balancement à l'image) ; la terre qui remonte ou se referme ;
 * les fleurs recrachées ; la pelle ; les pas sur le gravier ; le clic de la lampe ; la porte de la chapelle ; vent, grillons, chouette, oiseaux.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NUM, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { C_, E, SON, cut, frappes } from "./histoire";

const O = (n: string) => `sfx/cimetiere/${n}.wav`;

export function sonsCimetiere(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = C_({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const H = (src: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    if (t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, vol, { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const h = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => H(O(n), t0, vol, o);
  const s = (k: number) => cut(d, k, 0);
  const pas = (t0: number, t1: number, ecart: number, vol: number) => {
    let i = 0;
    for (let u = t0; u < t1; u += ecart, i++) h(`gravier-${i % 2 ? "b" : "a"}`, u, vol * (0.85 + (0.15 * (i % 3)) / 2));
  };
  const nuit0 = cut(d, 3, 12);
  const aube0 = s(7);

  // ---------------------------------------------------------------- Musique (discrète, jamais de silence complet)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (u) => lire(pts, u), { niveau: NIV });
  M("pad", 0.9, [[0, 0], [0.8, 0.32], [s(2), 0.38], [s(3), 0.3], [nuit0, 0.22], [e.ce6, 0.25], [e.jai - 0.3, 0.2], [e.jai + 0.3, 0]]);
  M("basse", 0.8, [[0, 0], [0.6, 0.28], [s(2) - 0.3, 0.28], [e.terre3 - 0.2, 0.4], [s(3), 0.3], [nuit0, 0.2], [s(5), 0.28], [e.ce6, 0.15], [e.jai, 0]]);
  M("cordes", 0.8, [[s(2) - 0.3, 0], [s(2) + 0.8, 0.38], [e.cloche3 - 0.2, 0.3], [e.terre3, 0.1], [s(3) + 0.3, 0.2], [nuit0, 0.05], [e.ce6 - 0.3, 0.1], [e.ce6 + 0.6, 0.42], [e.jai - 0.2, 0.3], [e.jai + 0.4, 0]]);
  M("tension", 0.85, [[e.cloche3 - 0.3, 0], [e.terre3, 0.35], [e.recracher + 0.8, 0.12], [s(3), 0], [e.deuxieme - 0.4, 0], [e.deuxieme + 0.3, 0.3], [e.une4, 0.38], [s(4) + 0.5, 0.42], [e.minuscule, 0.32], [e.comme, 0.25], [s(5) + 0.4, 0.2], [e.douze, 0.12], [e.ce6, 0]]);
  M("pad-majeur", 0.85, [[e.jai - 0.5, 0], [e.jai + 0.3, 0.35], [e.tues, 0.4], [aube0, 0.4], [e.refuse8, 0.45], [fin - 0.6, 0.4], [fin, 0.12]]);
  M("cordes-majeur", 0.8, [[e.jai - 0.2, 0], [e.finFrere + 0.3, 0.35], [e.tues + 0.3, 0.42], [aube0 + 0.5, 0.35], [e.partir, 0.45], [fin - 0.6, 0.35], [fin, 0.1]]);
  M("theme", 0.75, [[aube0, 0], [aube0 + 1.0, 0.28], [e.et8, 0.34], [fin - 0.6, 0.32], [fin, 0.1]]);

  // ---------------------------------------------------------------- Ambiances (coussin continu)
  const vent: Pt[] = [[0, 0.55], [nuit0 - 0.05, 0.5], [nuit0 + 0.3, 0.28], [aube0, 0.28], [aube0 + 1.5, 0.35], [fin - 0.5, 0.35], [fin, 0]];
  c.piste(O("vent"), 0.55, 0.5, (u) => lire(vent, u), { periode: duree(O("vent")) - 0.02 });
  c.piste(O("grillons"), 0.45, 0.6, (u) => lire([[s(3), 0], [nuit0, 0.05], [nuit0 + 0.6, 0.4], [e.tues - 0.1, 0.4], [e.tues + 0.3, 0.25], [aube0, 0.2], [aube0 + 2.5, 0]], u), { periode: duree(O("grillons")) - 0.02 });
  c.piste(O("oiseaux"), 0.5, 0.6, (u) => lire([[aube0 - 0.2, 0], [aube0 + 1.5, 0.35], [fin - 0.5, 0.35], [fin, 0]], u), { periode: duree(O("oiseaux")) - 0.02 });
  // la nuit : un souffle grave sous la tension
  c.piste(NUM("vent"), 0.3, 0.5, (u) => lire([[nuit0, 0], [nuit0 + 0.6, 0.25], [e.tues, 0.25], [e.tues + 0.8, 0]], u), { periode: duree(NUM("vent")) - 0.02 });

  // ---------------------------------------------------------------- Les cloches : une frappe par balancement (mêmes instants qu'à l'image)
  for (const so of SON(d)) {
    const nuit = so.t0 >= nuit0;
    frappes(so).forEach((t0, i) => {
      // les longues sonneries de la nuit s'adoucissent après quelques frappes (elles restent présentes sous la voix)
      const vol = (so.id === "veuve" ? 0.14 : so.aigu ? 0.3 : nuit ? 0.26 : 0.3) * (i === 0 ? 1 : i < 4 ? 0.82 : 0.62);
      h(so.aigu ? "cloche-aigue" : "cloche", t0, vol, { duck: 0.55 });
    });
  }
  // ---------------------------------------------------------------- S1 La règle : deux tombes se referment
  h("feuilles", 0.3, 0.18);
  h("terre-douce", e.enterrement1 - 0.15, 0.34, { duck: 0.5 });
  h("terre-douce", e.terre1 - 0.15, 0.4, { duck: 0.5 });
  // ---------------------------------------------------------------- S2 Le fossoyeur explique en marchant
  pas(s(1) + 0.1, cut(d, 1, 22) - 0.2, 0.46, 0.11);
  h("corbeau", s(1) + 2.4, 0.12, { duck: 0.5 });
  h("feuilles", cut(d, 1, 22) + 0.3, 0.16);
  // ---------------------------------------------------------------- S3 L'enterrement : la terre remonte, recrache les fleurs
  H(NUM("coup-basse"), e.terre3 - 0.02, 0.38, { duck: 0.4 });
  h("terre", e.terre3 - 0.05, 0.48, { duck: 0.4 });
  h("flouf", e.recracher - 0.05, 0.36, { duck: 0.5 });
  // ---------------------------------------------------------------- S4 Trois fois : la pelle, la terre ; la nuit, le clic de la lampe
  for (let k = 0; k < 8; k++) {
    const tl = s(3) + (k + 0.68) * 0.9 - 0.12;
    if (tl < cut(d, 3, 6) - 0.2) h("pelle", tl, 0.28, { duck: 0.5 });
  }
  h("terre", e.terre4 - 0.05, 0.34, { duck: 0.45 });
  h("terre", e.referme4 - 0.05, 0.34, { duck: 0.45 });
  h("clic", nuit0 + 0.12, 0.3, { duck: 0.6 });
  h("chouette", e.nuit + 0.9, 0.16, { duck: 0.5 });
  pas(cut(d, 3, 24) + 0.2, e.avait5, 0.38, 0.12);
  // ---------------------------------------------------------------- S5 La tombe minuscule ; la porte de la chapelle
  h("grince", e.comme - 0.75, 0.24, { duck: 0.5 });
  pas(e.comme - 0.1, e.s6 + 1.6, 0.52, 0.09);
  // ---------------------------------------------------------------- S6 Le douze mars
  H(NUM("swell-grave"), e.douze - 0.9, 0.3, { duck: 0.5 });
  h("chouette", e.s6 + 3.2, 0.12, { duck: 0.5 });
  // ---------------------------------------------------------------- S7 J'ai un frère : les cloches se taisent (silence de cloche, la musique reste)
  H(NUM("souffle"), e.tues - 0.2, 0.2, { duck: 0.5 });
  // ---------------------------------------------------------------- S8 L'aube : la terre se referme doucement
  h("terre-douce", e.terre8 + 0.55, 0.3, { duck: 0.5 });
  h("feuilles", e.partir + 0.4, 0.14);
  return valides(c.sons);
}
