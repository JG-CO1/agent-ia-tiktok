/**
 * « Le dernier de la file » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, version MAJEURE)
 * TRÈS discrète, fortement baissée sous les voix ; un coussin (pad) CONTINU et des ambiances par lieu (la rue, la salle d'attente, le
 * hall) : jamais de silence total. Bruitages ORIGINAUX (src/audio/synth-file.ts, video/public/sfx/file/) posés sur les instants de
 * l'image (histoire.ts) : à CHAQUE ticket doré, la MÊME signature « ding-dore » (instants `dings(e)`, ceux de l'éclat à l'image) ; un
 * whoosh à chaque doublé. Silences stratégiques : la musique se retire pendant le roulement de tambour (avant « guichet officiel », où
 * éclate la fanfare) et sous le trombone triste. Sons forts plafonnés (0,3 à 0,5) : la voix reste toujours au-dessus.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NIVEAU_MUSIQUE, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { LIEU_S, R, dings, instantsDoubles, sceneA } from "./histoire";

const O = (n: string) => `sfx/file/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("ding-dore")]: 0.36,
  [O("casserole")]: 0.44,
  [O("tampon")]: 0.44,
  [O("fanfare")]: 0.42,
  [O("roulement")]: 0.34,
  [O("sting")]: 0.42,
  [O("trombone")]: 0.4,
  [O("sirene")]: 0.3,
  [O("ailes")]: 0.34,
  [O("marche-nuptiale")]: 0.3,
  [O("cloches-noce")]: 0.3,
  [O("mouette")]: 0.32,
  [O("ouaf")]: 0.36,
  [O("pop")]: 0.34,
  [O("boing")]: 0.34,
};

export function sonsFile(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const c = chef(m, d);
  const fin = d.fin;
  const S = (s: number) => (s >= e.cuts.scene.length ? fin : e.cuts.scene[s]);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.06 : 0) });
  };
  /** Son coupé net à la fin de la scène (on change de lieu). */
  const Hs = (n: string, t0: number, vol: number, o: { duck?: number } = {}) => {
    const s = sceneA(e, t0 + 0.01);
    H(n, t0, vol, { duck: o.duck, duree: Math.min(duree(O(n)), S(s + 1) - t0) });
  };
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol, { duck: 0.5 });
  };

  // ---------------------------------------------------------------- Musique (très discrète, jamais de trou) et ambiances
  const NIV: Pt[] = [[0, NIVEAU_MUSIQUE]]; // gain musique 0,30 (consigne du 20/12/2026 ; était 0,16), appliqué aussi à la nappe
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.85, (x) => lire(pts, x), { niveau: NIV });
  const r0 = e.ferme7 - 1.5; // le roulement : la musique se retire
  const f0 = e.officiel; // la fanfare
  const t0 = e.meme - 0.1; // le trombone triste
  c.piste(STEM("pad-majeur"), 0.7, 0.7, (x) =>
    lire([[0, 0.45], [r0 - 0.3, 0.45], [r0, 0.16], [f0 + 1.6, 0.16], [f0 + 2.2, 0.42], [t0 - 0.3, 0.42], [t0, 0.18], [e.et8, 0.2], [e.et8 + 0.5, 0.35], [fin - 0.6, 0.35], [fin, 0.25]], x),
    { niveau: NIV },
  );
  M("ticks", 0.8, [[0, 0.18], [S(5), 0.18], [S(5) + 0.2, 0.26], [e.mais - 0.2, 0.26], [e.mais, 0.12], [r0 - 0.3, 0.16], [r0, 0], [f0 + 2.2, 0], [f0 + 2.6, 0.16], [t0 - 0.3, 0.18], [t0, 0], [e.et8 + 0.5, 0], [e.et8 + 0.9, 0.12], [fin, 0.08]]);
  M("basse", 0.7, [[0, 0], [0.6, 0.14], [S(4), 0.18], [r0 - 0.3, 0.16], [r0, 0], [f0 + 2.2, 0], [f0 + 2.6, 0.16], [t0 - 0.3, 0.16], [t0, 0], [fin, 0]]);
  M("arpege-majeur", 0.55, [[0, 0.1], [S(3), 0.12], [S(7), 0.16], [r0 - 0.3, 0.12], [r0, 0], [f0 + 2.2, 0], [f0 + 2.6, 0.1], [t0 - 0.3, 0.14], [t0, 0], [e.et8 + 0.5, 0], [e.et8 + 0.9, 0.08], [fin, 0.06]]);
  const li = (x: number) => LIEU_S[sceneA(e, Math.min(fin - 0.01, x))];
  const sc = (x: number) => sceneA(e, Math.min(fin - 0.01, x));
  c.piste(O("ambiance-rue"), 0.42, 0.3, (x) => (li(x) === 0 ? (sc(x) === 7 ? 0.6 : 0.5) : 0), { periode: duree(O("ambiance-rue")) - 0.02 });
  c.piste(O("ambiance-hopital"), 0.36, 0.3, (x) => (li(x) === 2 ? 0.6 : 0), { periode: duree(O("ambiance-hopital")) - 0.02 });
  c.piste(O("ambiance-hall"), 0.4, 0.4, (x) => (li(x) === 1 ? 0.3 : li(x) === 3 ? (x < e.entree7 ? 0.25 : 0.7) : li(x) === 2 ? 0.12 : 0), { periode: duree(O("ambiance-hall")) - 0.02 });

  // ---------------------------------------------------------------- Signatures : DING doré à chaque ticket, whoosh à chaque doublé
  for (const g of dings(e)) H("ding-dore", g.t - 0.02, g.gros ? 0.36 : 0.3, { duck: 0.35 });
  for (const t of instantsDoubles(e)) H("whoosh", t - 0.12, 0.24, { duck: 0.4 });

  // ---------------------------------------------------------------- S1 la boulangerie
  H("carillon", 0.05, 0.22, { duck: 0.4 });
  pas(e.pardon - 1.1, e.pardon + 0.1, 0.13, 0.08);
  // ---------------------------------------------------------------- S2 le chien, la mouette
  pas(S(1) + 0.1, e.amoi + 0.25, 0.3, 0.06);
  pas(e.chien - 1.2, e.double2, 0.09, 0.05);
  H("ouaf", e.ouaf, 0.34, { duck: 0.4 });
  H("ailes", e.mouette - 0.5, 0.14, { duck: 0.5, duree: 0.8 });
  H("mouette", e.cri2, 0.3, { duck: 0.4 });
  // ---------------------------------------------------------------- S3 la mairie : le bébé, la tétine, le tampon
  H("carillon", S(2) + 0.02, 0.12, { duck: 0.5 });
  pas(S(2) + 0.05, e.carte, 0.32, 0.05);
  H("bebe", e.double3 + 0.3, 0.28, { duck: 0.45 });
  H("tampon", e.tampon3, 0.38, { duck: 0.3 });
  H("plop", e.tetineSaut, 0.3, { duck: 0.3 });
  H("pop", e.tetinePose, 0.12, { duck: 0.5, duree: 0.25 });
  H("bebe-rire", e.rire3, 0.32, { duck: 0.3 });
  // ---------------------------------------------------------------- S4 l'hôpital : la casserole, Monsieur Pigeon, la nuée
  pas(e.secours - 0.25, e.secours + 1.3, 0.11, 0.08);
  H("casserole", e.bong4, 0.44, { duck: 0.25 });
  H("ding-dong", e.appel4 - 0.3, 0.26, { duck: 0.5 });
  H("bip-bop", e.appel4 + 0.05, 0.22, { duck: 0.5 });
  H("roucoule", e.pigeon + 0.1, 0.26, { duck: 0.5 });
  H("ailes", e.hop4, 0.16, { duck: 0.5, duree: 0.6 });
  H("roucoule", e.hop4 + 1.0, 0.16, { duck: 0.6 });
  Hs("ailes", e.nuee, 0.34, { duck: 0.35 });
  H("roucoule", e.nuee + 0.4, 0.2, { duck: 0.5 });
  // ---------------------------------------------------------------- S5 l'escargot, la mariée, la noce
  for (let i = 0; i < 4; i++) H("boing", e.allez + 0.15 + 0.42 * i, 0.2, { duck: 0.55, duree: 0.45 });
  H("ronflement", e.dort0, 0.3, { duck: 0.45, duree: Math.min(2.8, e.dort1 - e.dort0 + 0.2) });
  pas(e.repardon - 0.55, e.repardon + 0.3, 0.12, 0.07);
  Hs("cloches-noce", e.noce0 - 0.1, 0.26, { duck: 0.45 });
  Hs("marche-nuptiale", e.noce0, 0.28, { duck: 0.55 });
  H("pop", e.noce0 + 0.2, 0.26, { duck: 0.4 });
  pas(e.noce0, e.noce0 + 1.6, 0.13, 0.05);
  // ---------------------------------------------------------------- S6 trois heures : il craque
  H("carillon", S(5) + 0.05, 0.14, { duck: 0.5 });
  H("roucoule", S(5) + 0.6, 0.1, { duck: 0.6 });
  H("boing", e.saut6, 0.32, { duck: 0.3 });
  H("casserole", e.retombe6, 0.36, { duck: 0.3, duree: 1.0 });
  H("whoosh", e.montre6 - 0.05, 0.2, { duck: 0.4 });
  H("ouaf", e.ville6 + 0.5, 0.16, { duck: 0.6, duree: 0.3 });
  // ---------------------------------------------------------------- S7 la plainte : roulement, fanfare, tampon, la ville entre
  pas(e.plainte0 - 0.35, e.tout7 + 0.3, 0.24, 0.07);
  H("roulement", r0, 0.32, { duck: 0.35 });
  H("pop", e.felic + 0.05, 0.28, { duck: 0.4 });
  H("fanfare", f0, 0.4, { duck: 0.4 });
  H("tampon", e.tampon7, 0.44, { duck: 0.25 });
  pas(e.entree7, e.entree7 + 1.4, 0.06, 0.06);
  H("ouaf", e.entree7 + 0.5, 0.14, { duck: 0.6, duree: 0.3 });
  // ---------------------------------------------------------------- S8 la fuite, la sortie, N° 9000, le trombone
  H("sirene", e.fuite8, 0.26, { duck: 0.5 });
  pas(e.fuite8, e.arrivee8, 0.1, 0.07);
  H("ailes", e.fuite8 + 0.4, 0.12, { duck: 0.6, duree: 1.4 });
  H("distributeur-long", e.imprime8, 0.28, { duck: 0.5 });
  H("ding-dong", e.suivant8, 0.24, { duck: 0.5 });
  H("trombone", t0, 0.36, { duck: 0.45 });
  H("sting", e.et8 - 0.55, 0.3, { duck: 0.5, duree: 1.2 });
  return valides(c.sons);
}
