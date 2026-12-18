/**
 * « Tout le monde a une musique d'entrée… sauf moi ! » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de
 * src/audio/synth-numbers.ts, version MAJEURE) TRÈS discrète, fortement baissée sous les voix ; un coussin (pad) CONTINU et une ambiance
 * (place, intérieur, nuit) : jamais de silence total. Les PAUSES entre répliques sont réservées aux MUSIQUES D'ENTRÉE (fanfare, riff,
 * orchestre, épique) et au BRUIT D'IMPRIMANTE EN PANNE (src/audio/synth-entree.ts, video/public/sfx/entree/) : chaque son démarre au
 * début du trou mesuré entre deux mots (`e.trous`, histoire.ts). En S8, le motif de l'imprimante devient la BOUCLE de danse de toute la
 * ville (1,5 s, calée sur `e.boucle` — le même instant que la danse). Sons forts plafonnés (0,3 à 0,5).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { PERIODE, R, lieuA } from "./histoire";

const O = (n: string) => `sfx/entree/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("fanfare")]: 0.46,
  [O("riff")]: 0.46,
  [O("orchestre")]: 0.46,
  [O("epique")]: 0.5,
  [O("imprimante-1")]: 0.44,
  [O("imprimante-2")]: 0.44,
  [O("imprimante-3")]: 0.44,
  [O("imprimante-4")]: 0.46,
  [O("papier-tas")]: 0.42,
  [O("bonk")]: 0.42,
  [O("clic")]: 0.42,
  [O("porte")]: 0.32,
  [O("applaudissements")]: 0.3,
  [O("confettis")]: 0.3,
  [O("levier")]: 0.36,
};

export function sonsEntree(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const tr = e.trous;
  const c = chef(m, d);
  const fin = d.fin;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const S = (s: number) => e.cuts.scene[s];
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol, { duck: 0.5 });
  };

  // ---------------------------------------------------------------- Musique (très discrète, jamais de trou) et ambiances
  const NIV: Pt[] = [[0, 0.16]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.85, (x) => lire(pts, x), { niveau: NIV });
  c.piste(STEM("pad-majeur"), 0.7, 0.7, (x) => lire([[0, 0.45], [S(6) - 0.2, 0.45], [S(6) + 0.3, 0.3], [S(7), 0.45], [fin - 0.6, 0.45], [fin, 0.25]], x));
  M("ticks", 0.8, [[0, 0.18], [S(6) - 0.2, 0.18], [S(6), 0.1], [S(7), 0.18], [e.boucle - 0.3, 0.18], [e.boucle, 0], [fin, 0]]);
  M("basse", 0.7, [[0, 0], [0.6, 0.14], [S(5), 0.18], [S(6), 0.1], [S(7), 0.16], [e.boucle - 0.3, 0.16], [e.boucle + 0.3, 0.08], [fin - 0.6, 0.08], [fin, 0]]);
  M("arpege-majeur", 0.55, [[0, 0.1], [S(5), 0.14], [S(6), 0.06], [S(7), 0.12], [e.boucle - 0.3, 0.12], [e.boucle, 0.04], [fin, 0.04]]);
  const lieu = (x: number) => lieuA(e, Math.min(fin - 0.01, x));
  c.piste(O("ambiance-place"), 0.4, 0.3, (x) => (lieu(x) === "place" ? 0.5 : 0), { periode: duree(O("ambiance-place")) - 0.02 });
  c.piste(O("ambiance-int"), 0.36, 0.3, (x) => (lieu(x) !== "place" && lieu(x) !== "console" ? 0.5 : 0), { periode: duree(O("ambiance-int")) - 0.02 });
  c.piste(O("ambiance-nuit"), 0.4, 0.3, (x) => (lieu(x) === "console" ? 0.55 : 0), { periode: duree(O("ambiance-nuit")) - 0.02 });

  // ---------------------------------------------------------------- S1 le policier : FANFARE de super-héros
  H("fanfare", tr.fanfare.a, 0.46, { duck: 0.55 });
  H("cape", tr.fanfare.a + 0.05, 0.16, { duck: 0.5 });
  H("applaudissements", tr.fanfare.a + 0.35, 0.2, { duck: 0.75 });
  // ---------------------------------------------------------------- S2 le boulanger : RIFF ; le maire : ORCHESTRE
  H("porte", tr.riff.a - 0.12, 0.28, { duck: 0.5 });
  H("riff", tr.riff.a, 0.46, { duck: 0.55 });
  H("fumee", tr.riff.a + 0.02, 0.12, { duck: 0.6 });
  H("applaudissements", tr.riff.a + 0.45, 0.2, { duck: 0.75 });
  H("porte", tr.orchestre.a - 0.1, 0.28, { duck: 0.5 });
  H("orchestre", tr.orchestre.a, 0.46, { duck: 0.55 });
  H("confettis", tr.orchestre.a + 0.05, 0.26, { duck: 0.5 });
  pas(tr.orchestre.a + 0.05, tr.orchestre.a + 0.7, 0.33, 0.08);
  H("applaudissements", tr.orchestre.a + 0.4, 0.24, { duck: 0.75 });
  H("applaudissements", e.assis + 0.15, 0.2, { duck: 0.6, duree: Math.max(0.2, S(2) - e.assis - 0.12), fade: 0.12 });
  // ---------------------------------------------------------------- S3 l'épicerie : IMPRIMANTE n°1 (une feuille sur la tête)
  H("porte", e.cuts.epi3 + 0.05, 0.22, { duck: 0.5 });
  pas(e.cuts.epi3 + 0.3, tr.imp1.a - 0.1, 0.34, 0.09);
  H("imprimante-1", tr.imp1.a, 0.44);
  H("feuilles", tr.imp1.a + 0.5, 0.16, { duck: 0.5 });
  // ---------------------------------------------------------------- S4 le restaurant : IMPRIMANTE n°2 (bourrage), éteint / rallumé
  H("porte", e.jentre4 - 0.15, 0.16, { duck: 0.6 });
  pas(e.jentre4 + 0.1, tr.imp2.a - 0.05, 0.42, 0.05);
  H("imprimante-2", tr.imp2.a, 0.44);
  H("feuilles", tr.imp2.a + 0.3, 0.24, { duck: 0.5 });
  H("off", e.off, 0.26, { duck: 0.45 });
  H("on", e.on, 0.26, { duck: 0.45 });
  // ---------------------------------------------------------------- S5 la mairie : IMPRIMANTE n°3 (plus d'encre), BONK
  H("porte", e.cuts.hall5 + 0.02, 0.3, { duck: 0.5 });
  pas(e.cuts.hall5 + 0.12, tr.imp3.a + 0.2, 0.17, 0.1);
  H("imprimante-3", tr.imp3.a, 0.44);
  H("bonk", e.bonk, 0.42);
  H("cape", e.je5 - 0.15, 0.14, { duck: 0.6 });
  // ---------------------------------------------------------------- S6 l'entrée du siècle : fumée, lunettes, cape… IMPRIMANTE n°4 (avalanche)
  H("fumee", e.fumee - 0.05, 0.26, { duck: 0.55 });
  H("ting", e.noires, 0.22, { duck: 0.55 });
  H("cape", e.cape, 0.26, { duck: 0.5 });
  H("porte", e.grilles6 - 0.05, 0.2, { duck: 0.5 });
  H("imprimante-4", tr.imp4.a, 0.46);
  H("papier-tas", tr.imp4.a + 0.5, 0.36, { duck: 0.4 });
  H("papier-tas", e.jaillit, 0.36, { duck: 0.35 });
  // ---------------------------------------------------------------- S7 la console : levier, CLIC, musique ÉPIQUE
  H("porte", S(6) + 0.02, 0.16, { duck: 0.6 });
  pas(S(6) + 0.15, e.force - 0.2, 0.4, 0.05);
  H("levier", e.force - 0.1, 0.34, { duck: 0.5 });
  H("clic", e.clicT, 0.42);
  H("epique", tr.epique.a, 0.5, { duck: 0.55 });
  // ---------------------------------------------------------------- S8 toute la ville
  pas(S(7) + 0.1, e.epique - 0.25, 0.34, 0.08);
  H("epique", e.place8 - 0.05, 0.36, { duck: 0.7 });
  H("imprimante-1", tr.imp8.a, 0.44);
  H("feuilles", tr.imp8.a + 0.4, 0.16, { duck: 0.6 });
  H("croissants-bip", e.bip + 0.3, 0.26, { duck: 0.5, duree: 0.55 });
  // la BOUCLE : le motif de l'imprimante devient le rythme de toute la ville (même instant que la danse) ; plein volume après la question
  c.piste(O("imprimante-boucle"), 0.44, 0.6, (x) => lire([[e.boucle, 0.75], [e.fin7 + 0.15, 0.75], [e.fin7 + 0.4, 1], [fin - 0.5, 1], [fin, 0.3]], x), { periode: PERIODE, t0: e.boucle });
  for (let t0 = e.boucle + 0.9; t0 < fin - 0.8; t0 += 3 * PERIODE) H("feuilles", t0, 0.1, { duck: 0.7 });
  return valides(c.sons);
}
