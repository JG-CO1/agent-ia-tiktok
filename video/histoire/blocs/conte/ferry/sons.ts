/**
 * « Dans ce ferry de nuit, le chien noir » (ferry, lot 30 A) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts),
 * discrète, toujours sous la voix (ducking) : MYSTÉRIEUSE (S1–S2 : nappe, arpège), INQUIÈTE (S3–S4 : cordes mineures, ticks), TENDUE
 * (S5–S6 : tension, basse, nappe sourde ; montée jusqu'à la vague), STING sur « C'est mon écriture », TENDRE et AMPLE (S7–S9 : nappe
 * majeure, cordes majeures, thème) ; presque rien avant « Pilote » (coussin seul). Jamais de silence complet.
 * Bruitages synthétisés (video/public/sfx/ferry/, src/audio/synth-ferry.ts ; aucune voix) calés sur les MOTS (jamais de temps fixe), aux
 * mêmes instants que l'image (histoire.ts) : le port, le moteur, la mer contre la coque, le vent, la coque qui grince, la corne de brume,
 * les griffes et les pas sur la tôle, la porte étanche, le moteur qui s'arrête, l'aboiement UNIQUE, le projecteur (clac, bourdon), la
 * vague, la glissade, le bond, le cœur, le STING, le flash-back étouffé (plongeons, remous, bouée), la queue qui tapote, la cloche du phare.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NIVEAU_MUSIQUE, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { C_, E, cut, lieu, projecteur, vitesse } from "./histoire";
import { VITESSE } from "./monde";

const O = (n: string) => `sfx/ferry/${n}.wav`;

export function sonsFerry(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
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
    for (let u = t0; u < t1; u += ecart, i++) h(`pas-${i % 2 ? "b" : "a"}`, u, vol * (0.85 + (0.15 * (i % 3)) / 2), { duck: 0.35 });
  };
  const griffes = (t0: number, t1: number, ecart: number, vol: number) => {
    for (let u = t0; u < t1; u += ecart) h("griffes", u, vol, { duck: 0.35 });
  };
  // les lieux (mêmes bornes que histoire.ts)
  const mer0 = s(1);
  const passe = cut(d, 6, 5);
  const ile = cut(d, 6, 27);
  const quai7 = cut(d, 6, 32);
  const veille = cut(d, 6, 38);
  const retour = cut(d, 6, 43);
  // le coussin avant « Pilote » : de « Je murmure » au mot
  const calme0 = e.je8 - 0.1;
  const calme1 = e.pilote8 - 0.02;

  // ---------------------------------------------------------------- Musique (discrète, jamais de silence complet)
  const NIV: Pt[] = [[0, NIVEAU_MUSIQUE]]; // gain musique 0,30 (consigne du 20/12/2026)
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (u) => lire(pts, u), { niveau: NIV });
  M("pad", 0.85, [[0, 0.12], [0.5, 0.32], [s(2), 0.3], [s(3), 0.24], [e.minuit5, 0.18], [e.projOn, 0.12], [s(6) - 0.3, 0.1], [s(6) + 0.3, 0]]);
  M("arpege", 0.75, [[0, 0], [0.4, 0.24], [s(2) - 0.3, 0.2], [s(2) + 0.6, 0.06], [s(3), 0]]);
  M("cordes", 0.8, [[s(2) - 0.2, 0], [s(2) + 0.8, 0.2], [s(3), 0.24], [e.ne4, 0.28], [s(4) - 0.2, 0.2], [s(4) + 0.4, 0]]);
  M("ticks", 0.7, [[s(3) - 0.2, 0], [s(3) + 0.4, 0.16], [e.ne4, 0.22], [s(4), 0.22], [e.aboi - 0.1, 0.24], [e.aboi + 0.2, 0], [e.choc + 1.5, 0], [e.choc + 2.0, 0.16], [e.medaille6, 0.12], [e.cest6 - 0.3, 0]]);
  M("tension", 0.85, [[e.minuit5 - 0.3, 0], [e.minuit5 + 0.4, 0.22], [e.aboi, 0.3], [e.projOn, 0.34], [e.choc - 0.3, 0.38], [e.choc + 1.2, 0.3], [e.touche6, 0.2], [e.cest6 - 0.3, 0.12], [e.cest6, 0]]);
  M("basse", 0.8, [[e.minuit5 - 0.2, 0], [e.minuit5 + 0.3, 0.24], [e.projOn, 0.3], [e.choc, 0.34], [e.touche6, 0.18], [e.cest6 - 0.2, 0.1], [e.cest6, 0]]);
  M("sourd", 0.8, [[e.touche6 - 0.3, 0], [e.touche6 + 0.3, 0.24], [e.medaille6, 0.3], [e.cest6 - 0.1, 0.22], [e.cest6 + 0.2, 0], [passe - 0.2, 0], [passe + 0.3, 0.28], [ile - 0.3, 0.24], [ile + 0.2, 0]]);
  M("pad-majeur", 0.85, [[s(6) - 0.2, 0], [s(6) + 0.8, 0.22], [passe, 0.14], [ile, 0.24], [quai7, 0.26], [retour, 0.3], [s(7), 0.26], [calme0 - 0.5, 0.1], [calme0, 0.03], [calme1, 0.03], [calme1 + 0.6, 0.24], [s(8), 0.32], [fin - 0.6, 0.38], [fin, 0.12]]);
  M("cordes-majeur", 0.8, [[ile - 0.2, 0], [ile + 0.8, 0.2], [quai7, 0.22], [retour, 0.3], [s(7), 0.2], [calme0 - 0.3, 0], [calme1 + 0.6, 0], [e.remue8 + 0.4, 0.26], [s(8), 0.32], [e.et9, 0.38], [fin - 0.6, 0.36], [fin, 0.1]]);
  M("theme", 0.7, [[e.pour8 - 0.4, 0], [e.pour8 + 0.6, 0.18], [e.eteignez8, 0.12], [s(8), 0.2], [s(8) + 0.8, 0.26], [e.et9, 0.3], [fin - 0.6, 0.3], [fin, 0.1]]);
  M("arpege-majeur", 0.7, [[s(8), 0], [s(8) + 1.0, 0.16], [fin - 0.6, 0.2], [fin, 0.06]]);

  // ---------------------------------------------------------------- Ambiances (coussin continu)
  const l = (u: number) => lieu(d, u);
  const v = (u: number) => vitesse(d, u) / VITESSE;
  // le port (S1 et le montage du quai) ; le moteur au ralenti à quai
  c.piste(O("port"), 0.42, 0.5, (u) => (l(u) === "quai" ? 0.55 : 0), { periode: duree(O("port")) - 0.02 });
  // le moteur : suit la vitesse ; au ralenti à quai et dans le passé ; coupé à minuit, il repart en S9
  c.piste(O("moteur"), 0.5, 0.45, (u) => {
    const k = l(u);
    if (k === "quai") return 0.18;
    if (k === "ile") return 0;
    if (k === "passe") return 0.22;
    if (k === "veille") return 0.06;
    return 0.06 + 0.4 * v(u);
  }, { periode: duree(O("moteur")) - 0.02 });
  // la mer contre la coque (plus forte quand on est dehors, en mer ; le rivage sur l'île)
  c.piste(O("mer"), 0.45, 0.45, (u) => {
    const k = l(u);
    if (k === "quai") return 0.12;
    if (k === "ile") return 0.4;
    if (k === "passe") return 0.5;
    return 0.34 + 0.12 * v(u);
  }, { periode: duree(O("mer")) - 0.02 });
  // le vent marin
  c.piste(O("vent"), 0.4, 0.5, (u) => (l(u) === "quai" ? 0.14 : l(u) === "ile" ? 0.2 : l(u) === "passe" ? 0.34 : u >= calme0 && u < calme1 ? 0.12 : 0.26), { periode: duree(O("vent")) - 0.02 });
  // la coque qui grince (en mer)
  c.piste(O("coque"), 0.35, 0.5, (u) => (l(u) === "mer" || l(u) === "veille" ? (u >= calme0 && u < calme1 ? 0.1 : 0.3) : l(u) === "passe" ? 0.3 : 0), { periode: duree(O("coque")) - 0.02 });
  // le bourdonnement du grand projecteur (allumé)
  c.piste(O("bourdon"), 0.3, 0.55, (u) => Math.min(1, projecteur(d, u).on) * (l(u) === "veille" ? 0.3 : 0.4), { periode: duree(O("bourdon")) - 0.02 });

  // ---------------------------------------------------------------- S1 : le quai ; le chien monte seul ; la corne de brume
  h("mouette", 0.5, 0.16, { duck: 0.5 });
  griffes(0.1, 1.45, 0.5, 0.06);
  griffes(1.5, 4.2, 0.42, 0.13);
  griffes(4.3, mer0 - 0.1, 0.45, 0.09);
  h("corne", e.corne, 0.42, { duck: 0.25 });
  // ---------------------------------------------------------------- S2 : en mer ; il s'assoit
  griffes(mer0 + 0.05, e.assoit2 + 0.1, 0.45, 0.1);
  // ---------------------------------------------------------------- S3 : la porte étanche ; Lina sur le pont ; la peur
  h("porte", e.porte3 - 0.1, 0.36, { duck: 0.3 });
  pas(e.porte3 + 0.35, e.ferry3 - 0.15, 0.42, 0.12);
  h("coeur", e.tombee3 - 0.1, 0.2, { duck: 0.4 });
  h("coeur", e.tombee3 + 0.75, 0.16, { duck: 0.4 });
  pas(e.je3, e.je3 + 1.1, 0.5, 0.1);
  // ---------------------------------------------------------------- S4 : il la regarde ; il la suit ; la matelote
  griffes(e.tourne3 + 0.3, e.tourne3 + 1.1, 0.4, 0.08);
  pas(e.suit4 - 0.2, e.partout4 + 0.35, 0.36, 0.12);
  griffes(e.suit4 - 0.05, e.partout4 + 0.6, 0.38, 0.1);
  pas(e.partout4 - 0.35, e.ne4, 0.4, 0.14);
  // ---------------------------------------------------------------- S5 : minuit ; l'aboiement ; le projecteur
  h("manette", e.minuit5 - 0.45, 0.3, { duck: 0.3 });
  h("ralenti", e.arrete5 - 0.6, 0.42, { duck: 0.3 });
  griffes(e.court5 - 0.05, e.court5 + 0.6, 0.18, 0.16);
  h("aboiement", e.aboi - 0.01, 0.62, { duck: 0.1 });
  h("talkie", e.projecteur5 + 0.25, 0.22, { duck: 0.3 });
  h("proj-on", e.projOn - 0.02, 0.48, { duck: 0.2 });
  for (let u = e.ils5 - 0.2; u < e.choc - 3.4; u += 0.82) h("coeur", u, 0.2, { duck: 0.35 });
  h("montee", e.choc - 3.2, 0.34, { duck: 0.3 });
  // ---------------------------------------------------------------- S6 : la vague ; la glissade ; le bond ; la médaille ; STING
  h("vague", e.choc - 0.45, 0.62, { duck: 0.1 });
  h("glisse", e.chute, 0.4, { duck: 0.25 });
  h("saut", e.atterrit - 0.58, 0.46, { duck: 0.25 });
  h("coeur", e.touche6 - 0.05, 0.22, { duck: 0.35 });
  h("coeur", e.collier6, 0.2, { duck: 0.35 });
  h("coeur", e.medaille6 + 0.1, 0.24, { duck: 0.35 });
  h("coeur", e.si6 + 0.3, 0.22, { duck: 0.35 });
  h("sting", e.cest6 - 0.45, 0.5, { duck: 0.15 });
  // ---------------------------------------------------------------- S7 : flash-back étouffé ; l'île ; le quai ; la veille
  h("plongeon", e.plouf - 0.02, 0.42, { duck: 0.3 });
  h("saut", e.sautJeune - 0.1, 0.26, { duck: 0.4, duree: 0.6 });
  h("plongeon", e.ploufChien - 0.02, 0.4, { duck: 0.3 });
  h("remous", e.plouf + 0.6, 0.3, { duck: 0.45, duree: Math.max(0.3, ile - e.plouf - 0.5) });
  h("proj-on", e.trouve - 0.02, 0.34, { duck: 0.35 });
  h("bouee", e.bouee, 0.32, { duck: 0.4 });
  h("mouette", ile + 0.3, 0.2, { duck: 0.5 });
  griffes(quai7 + 0.4, veille - 0.1, 0.42, 0.1);
  h("corne", quai7 + 0.2, 0.18, { duck: 0.5, duree: 2.4 });
  h("proj-on", veille - 0.05, 0.22, { duck: 0.4 });
  // ---------------------------------------------------------------- S8 : « Pilote. » ; la queue ; le projecteur s'éteint
  h("queue", e.remue8 + 0.05, 0.32, { duck: 0.25 });
  h("queue", e.remue8 + 1.3, 0.22, { duck: 0.4, duree: 0.9 });
  h("proj-off", e.projOff - 0.02, 0.46, { duck: 0.2 });
  // ---------------------------------------------------------------- S9 : on repart ; la cloche lointaine
  h("manette", e.depart9 - 0.35, 0.26, { duck: 0.4 });
  h("cloche", s(8) + 1.2, 0.2, { duck: 0.5 });
  h("cloche", Math.max(s(8) + 4, fin - 4.2), 0.16, { duck: 0.5 });
  return valides(c.sons);
}
