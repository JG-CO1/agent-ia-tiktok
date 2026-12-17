/**
 * « Le lutin a pété un câble » (humour, Noël) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, version
 * MAJEURE) TRÈS discrète, fortement baissée sous les voix ; un coussin (pad) CONTINU et une ambiance (feu de cheminée dedans, vent
 * d'hiver dehors) : jamais de silence total. Bruitages synthétisés (video/public/sfx/lutin/, src/audio/synth-lutin.ts ; aucune voix,
 * aucune chanson existante) calés sur les MOTS et les événements de histoire.ts : le DING de la cloche + « pop » pailleté à chaque
 * « SURPRISE ! » (gag récurrent), cloche arrachée en S6, grelots du traîneau en S8. Sons forts plafonnés (0,3 à 0,5).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { R, dings, pops } from "./histoire";

const O = (n: string) => `sfx/lutin/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("ding")]: 0.42,
  [O("ding-court")]: 0.3,
  [O("pop")]: 0.36,
  [O("chute")]: 0.44,
  [O("bonk")]: 0.42,
  [O("porte")]: 0.42,
  [O("boing")]: 0.32,
  [O("arrache")]: 0.42,
  [O("tadaa")]: 0.3,
  [O("vapeur")]: 0.32,
  [O("ambiance")]: 0.4,
  [O("vent")]: 0.4,
};

export function sonsLutin(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const c = chef(m, d);
  const fin = d.fin;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const S = (s: number) => e.cuts.scene[s];
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol, { duck: 0.6 });
  };
  const S7 = S(7);

  // ---------------------------------------------------------------- Musique (très discrète, jamais de trou)
  const NIV: Pt[] = [[0, 0.18]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.8, (x) => lire(pts, x), { niveau: NIV });
  c.piste(STEM("pad-majeur"), 0.75, 0.65, (x) => lire([[0, 0.5], [fin - 0.6, 0.55], [fin, 0.3]], x));
  // ambiance : la maison (feu qui crépite) jusqu'à S8, puis le vent du jardin
  c.piste(O("ambiance"), 0.34, 0.3, (x) => lire([[0, 0.5], [S7 - 0.1, 0.5], [S7 + 0.2, 0], [fin, 0]], x), { periode: duree(O("ambiance")) - 0.02 });
  c.piste(O("vent"), 0.3, 0.3, (x) => lire([[0, 0], [e.ho - 0.8, 0], [e.ho - 0.4, 0.25], [S7 - 0.1, 0.2], [S7 + 0.2, 0.5], [fin, 0.5]], x), { periode: duree(O("vent")) - 0.02 });
  M("ticks", 0.85, [[0, 0.2], [e.cest - 0.3, 0.2], [e.cest, 0.28], [S(5), 0.22], [fin - 0.6, 0.22], [fin, 0]]);
  M("basse", 0.75, [[0, 0.0], [0.6, 0.16], [S(5), 0.2], [S7, 0.18], [fin - 0.6, 0.18], [fin, 0]]);
  M("arpege-majeur", 0.6, [[0, 0.12], [e.cest - 0.2, 0.12], [e.cest, 0.2], [S(5) + 0.3, 0.1], [fin, 0.12]]);
  M("cordes-majeur", 0.5, [[0, 0], [S(6) - 0.4, 0], [S(6) + 0.6, 0.14], [fin - 0.4, 0.14], [fin, 0]]);

  // ---------------------------------------------------------------- Gag récurrent : DING + POP
  for (const g of dings(e)) H(g.fort ? "ding" : "ding-court", g.t, g.fort ? 0.4 : 0.22, { duck: 0.4 });
  for (const p of pops(e)) H(p.qui === "tiroirs" ? "zip" : "pop", p.t - 0.01, p.qui === "tiroirs" ? 0.18 : 0.3, { duck: 0.45 });

  // ---------------------------------------------------------------- S1 la cuisine
  H("boing", e.surp1 + 0.02, 0.22, { duck: 0.5 });
  H("couverts", e.surp1 + 0.25, 0.18, { duck: 0.55 });
  H("couverts", e.pourquoi - 0.1, 0.14, { duck: 0.6 });
  H("bonk", e.bonk, 0.4);
  // ---------------------------------------------------------------- S2 le dressing
  pas(S(1) - 0.1, e.sors + 0.2, 0.34, 0.1);
  H("porte", e.sors + 0.3, 0.12, { duck: 0.6, duree: 0.6, fade: 0.2 });
  H("papier", e.deballer - 0.4, 0.22, { duck: 0.5 });
  H("papier", e.chaussettes - 0.2, 0.18, { duck: 0.55 });
  H("tadaa", e.joyeux + 0.05, 0.18, { duck: 0.6 });
  // ---------------------------------------------------------------- S3 la chaise
  pas(S(2) + 0.05, e.asseoir - 0.1, 0.36, 0.1);
  H("chute", e.chute + 0.2, 0.44);
  H("papier", e.anniv - 0.1, 0.14, { duck: 0.6 });
  // ---------------------------------------------------------------- S4 le parcours
  pas(S(3), e.urgent + 0.3, 0.16, 0.08);
  H("zip", e.parcours - 0.1, 0.2, { duck: 0.5 });
  H("guirlandes", e.homol + 0.4, 0.34, { duck: 0.45 });
  H("boing", e.homol + 0.85, 0.2, { duck: 0.55 });
  H("papier", e.numerote - 0.1, 0.16, { duck: 0.6 });
  // ---------------------------------------------------------------- S5 les céréales, le frigo
  H("couverts", e.bol, 0.1, { duck: 0.6 });
  H("frigo", e.et5 - 0.2, 0.3, { duck: 0.5, duree: Math.max(0.5, Math.min(duree(O("frigo")), e.le5 - e.et5 + 0.3)) });
  H("vapeur", e.cest - 0.05, 0.3, { duck: 0.4 });
  H("couverts", e.cest + 0.15, 0.22, { duck: 0.45 });
  // ---------------------------------------------------------------- S6 la démission
  H("arrache", e.arrache - 0.26, 0.42, { duck: 0.4 });
  H("deroule", e.je6 + 0.1, 0.3, { duck: 0.5 });
  pas(e.avec + 0.2, e.claque - 0.4, 0.3, 0.08);
  H("porte", e.claque - 0.1, 0.4);
  // ---------------------------------------------------------------- S7 le Père Noël
  H("porte", e.ho - 0.75, 0.16, { duck: 0.6, duree: 0.6, fade: 0.2 });
  H("grelots", e.ho - 0.7, 0.12, { duck: 0.6 });
  pas(e.ho - 0.1, e.ho + 0.9, 0.34, 0.12);
  H("boing", e.moi - 0.05, 0.2, { duck: 0.55 });
  H("ding-court", e.cloche + 0.05, 0.16, { duck: 0.6 });
  H("papier", e.bonnet - 0.1, 0.14, { duck: 0.6 });
  H("tadaa", e.contrat + 0.3, 0.18, { duck: 0.6 });
  // ---------------------------------------------------------------- S8 le traîneau
  H("grelots", S7 + 0.1, 0.16, { duck: 0.55 });
  H("papier", e.pret - 0.1, 0.2, { duck: 0.5 });
  H("boing", e.travers + 0.05, 0.22, { duck: 0.55 });
  H("grelots", e.vous - 0.3, 0.14, { duck: 0.6 });
  H("tadaa", e.lutin8 + 0.35, 0.24, { duck: 0.6 });
  return valides(c.sons);
}
