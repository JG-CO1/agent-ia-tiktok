/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts),
 * discrète : nappe mineure et basse sourde (S1–S4), cordes pour le souvenir du bateau, TENSION quand il se retourne et que les vagues se figent (S5–S6),
 * nappe majeure, cordes et thème, doux, pour le père, la lampe et les retrouvailles (S7–S8).
 * Bruitages synthétisés (video/public/sfx/plage/, src/audio/synth-plage.ts ; aucune voix) calés sur les MOTS (jamais de temps fixe) :
 * ressac, mouettes, vent, rumeur d'effroi de la foule, coupure des vagues (inspiration puis silence tendu), tempête et tonnerre (souvenirs),
 * grincement de la cabane, flamme de la lampe, pas dans le sable, retombée douce des vagues.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NUM, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, P_, cut, t } from "./histoire";

const O = (n: string) => `sfx/plage/${n}.wav`;

export function sonsPlage(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = P_({ data });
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
  const s = (k: number) => t(d, k, 0) - 0.15;
  /** Pas dans le sable, réguliers de t0 à t1. */
  const pas = (t0: number, t1: number, ecart: number, vol: number) => {
    let i = 0;
    for (let x = t0; x < t1; x += ecart, i++) h(`pas-${i % 2 ? "b" : "a"}`, x, vol * (0.85 + (0.15 * (i % 3)) / 2));
  };
  // souvenirs : tempête (S3) et nuit (S7)
  const tp0 = cut(d, 2, 6);
  const tp1 = cut(d, 2, 18);
  const nu0 = cut(d, 6, 6);
  const nu1 = cut(d, 6, 36);
  const fige = e.arretent + 0.1;

  // ---------------------------------------------------------------- Musique (discrète)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  M("pad", 0.9, [[0, 0], [0.6, 0.4], [s(4) - 0.3, 0.4], [s(4) + 0.4, 0.25], [s(6) - 0.4, 0.25], [s(6) + 0.4, 0]]);
  M("basse", 0.8, [[0, 0], [0.4, 0.35], [tp0 - 0.2, 0.35], [tp0, 0.1], [s(3), 0.25], [s(4), 0]]);
  M("cordes", 0.8, [[tp0 - 0.3, 0], [tp0 + 0.3, 0.45], [s(3) - 0.3, 0.4], [s(3) + 0.5, 0]]);
  M("tension", 0.85, [[e.craque - 0.2, 0], [e.retourne, 0.35], [e.dos5, 0.55], [e.hurlent, 0.75], [fige - 0.05, 0.8], [fige, 0.15], [s(5), 0.25], [e.homme, 0.3], [s(6) + 0.3, 0]]);
  M("pad-majeur", 0.85, [[s(6) - 0.4, 0], [s(6) + 0.5, 0.35], [nu0, 0.3], [nu1, 0.4], [e.tourne8, 0.5], [fin - 0.6, 0.45], [fin, 0.15]]);
  M("theme", 0.75, [[e.retombent - 0.5, 0], [e.retombent + 0.6, 0.35], [fin - 0.6, 0.35], [fin, 0.1]]);

  // ---------------------------------------------------------------- Ambiances
  // ressac : partout sur la plage ; s'éteint pendant les souvenirs et pendant que les vagues sont suspendues
  const ressac: Pt[] = [
    [0, 0.6], [tp0 - 0.05, 0.6], [tp0, 0], [tp1, 0], [tp1 + 0.3, 0.5], [e.s5, 0.45], [e.dos5, 0.6], [fige - 0.02, 0.6], [fige, 0],
    [e.retombent + 0.6, 0], [e.retombent + 2.0, 0.45], [fin - 0.5, 0.4], [fin, 0],
  ];
  c.piste(O("ressac"), 0.55, 0.45, (x) => (x > nu0 && x < nu1 ? 0 : lire(ressac, x)), { periode: duree(O("ressac")) - 0.02 });
  c.piste(NUM("vent"), 0.3, 0.6, (x) => lire([[0, 0.3], [tp0, 0.3], [tp0 + 0.1, 0], [tp1, 0], [tp1 + 0.2, 0.3], [fige - 0.05, 0.35], [fige, 0], [s(5) + 0.4, 0.15], [fin, 0.2]], x), { periode: duree(NUM("vent")) - 0.02 });
  c.piste(O("tempete"), 0.7, 0.35, (x) => (x >= tp0 && x < tp1) || (x >= nu0 && x < nu1) ? 0.8 : 0, { periode: duree(O("tempete")) - 0.02 });

  // ---------------------------------------------------------------- 1–2 La plage, la règle
  h("mouettes", 0.4, 0.28, { duck: 0.5 });
  h("mouettes", e.marchand - 0.3, 0.2, { duck: 0.5 });
  pas(e.rentre + 0.1, e.oublie - 0.2, 0.42, 0.22);
  h("mouettes", e.oublie + 0.3, 0.2, { duck: 0.5 });
  // ---------------------------------------------------------------- 3 Le bateau (souvenir)
  h("tonnerre", e.pris - 0.1, 0.55, { duck: 0.3 });
  h("tonnerre", e.bateau + 0.55, 0.4, { duck: 0.3 });
  h("mouettes", tp1 + 0.6, 0.18, { duck: 0.6 });
  // ---------------------------------------------------------------- 4 Le reflet : la lumière s'allume
  h("flamme", e.allume - 0.1, 0.32, { duck: 0.4 });
  // ---------------------------------------------------------------- 5 Je me retourne
  h("pas-a", e.retourne + 0.05, 0.3);
  h("pas-b", e.retourne + 0.35, 0.3);
  h("foule", e.hurlent - 0.15, 0.5, { duck: 0.25 });
  h("coupure", fige - 1.05, 0.6, { duck: 0.2 });
  // ---------------------------------------------------------------- 6 La dune, la cabane, la lampe
  h("grince", e.cabane, 0.3, { duck: 0.4 });
  h("flamme", e.lampe6 - 0.05, 0.25, { duck: 0.5 });
  // ---------------------------------------------------------------- 7 La nuit de la tempête, les soirs
  h("tonnerre", e.tempete7 - 0.05, 0.5, { duck: 0.3 });
  h("tonnerre", e.tourne7 - 0.05, 0.35, { duck: 0.3 });
  h("tonnerre", e.droit + 0.2, 0.3, { duck: 0.4 });
  pas(nu0 + 0.2, e.mais - 0.2, 0.55, 0.2);
  h("grince", e.droit - 0.2, 0.25, { duck: 0.5 });
  const so0 = cut(d, 6, 36);
  const so1 = cut(d, 6, 43);
  for (let k = 0; k < 3; k++) h("flamme", so0 + ((so1 - so0) * (k + 0.18)) / 3, 0.28, { duck: 0.4 });
  // ---------------------------------------------------------------- 8 Maman, retourne-toi
  h("retombe", e.retombent - 0.1, 0.55, { duck: 0.3 });
  h("grince", e.maman8b + 1.3, 0.25, { duck: 0.5 });
  pas(e.derriere8 + 0.4, e.oublies - 0.2, 0.3, 0.22);
  h("mouettes", e.ailleurs, 0.22, { duck: 0.6 });
  return valides(c.sons);
}
