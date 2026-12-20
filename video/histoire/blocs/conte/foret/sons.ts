/**
 * « Dans cette forêt, il est interdit de parler à voix haute » (foret, lot 31 A) — bande son. Musique de MARQUE « mélancolique »
 * (../marque.ts, gain 0,30, ducking sous la voix), STING (bruitage) sur « Elle s'appelle Margot », deux SILENCES stratégiques (coussin,
 * jamais vide) avant « Elle s'appelle Margot » et avant le « Margot. » final.
 * Bruitages synthétisés (video/public/sfx/foret/, src/audio/synth-foret.ts ; aucune voix) calés sur les MOTS (jamais de temps fixe), aux
 * mêmes instants que l'image (histoire.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, duree, valides } from "../numbers";
import { C_, E, ambiance, cut } from "./histoire";

const O = (n: string) => `sfx/foret/${n}.wav`;

export function sonsForet(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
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
  // le silence avant « Margot. » : de « Puis elle s'est tournée » au mot
  const calme0 = e.tourne7 - 0.1;
  const calme1 = e.margot7 - 0.02;
  const calme = (u: number) => u >= calme0 && u < calme1;
  const am = (u: number) => ambiance(d, u);

  // ---------------------------------------------------------------- Musique de marque (mélancolique), gain 0,30 posé par l'aide
  // Une seule piste, ducking 0,5 sous la voix. Courbe : entrée 1,2 s, plein niveau, deux silences stratégiques ramenés au coussin
  // (0,3 de la piste, jamais vide) — juste avant « Elle s'appelle Margot » (le STING reste un bruitage) et de « Puis elle s'est
  // tournée » jusqu'au « Margot. » final —, retour au plein niveau ensuite, fondu final de 1,5 s.
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.elle6 - 1.1, e.elle6 - 0.12], [calme0, calme1]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (coussin continu)
  // le vent dans les feuilles (partout ; plus fort par temps gris ; bas pendant le silence)
  c.piste(O("vent-feuilles"), 0.42, 0.5, (u) => {
    if (calme(u)) return 0.14;
    const a = am(u);
    if (a === "gris") return 0.42;
    if (a === "nuit") return 0.2;
    if (a === "passe") return 0.34;
    return 0.28;
  }, { periode: duree(O("vent-feuilles")) - 0.02 });
  // les oiseaux (matin, jour, passé, aube)
  c.piste(O("oiseaux"), 0.4, 0.5, (u) => {
    const a = am(u);
    if (calme(u)) return 0.1;
    if (a === "matin" || a === "aube") return 0.34;
    if (a === "jour" || a === "passe") return 0.24;
    if (a === "soir") return 0.1;
    return 0;
  }, { periode: duree(O("oiseaux")) - 0.02 });
  // les insectes du jour (dans la forêt)
  c.piste(O("insectes"), 0.35, 0.5, (u) => (u > s(2) - 0.2 && u < s(3) ? 0.2 : am(u) === "passe" ? 0.12 : 0), { periode: duree(O("insectes")) - 0.02 });
  // le ruisseau (S3, sous les arbres)
  c.piste(O("ruisseau"), 0.35, 0.5, (u) => (u > s(2) - 0.2 && u < s(3) - 0.1 ? 0.16 : 0), { periode: duree(O("ruisseau")) - 0.02 });
  // les grillons (la nuit, pas dans le passé)
  c.piste(O("grillons"), 0.4, 0.5, (u) => (am(u) === "nuit" ? 0.3 : 0), { periode: duree(O("grillons")) - 0.02 });
  // la bruine (S5)
  c.piste(O("pluie"), 0.4, 0.5, (u) => (am(u) === "gris" ? 0.34 : 0), { periode: duree(O("pluie")) - 0.02 });

  // ---------------------------------------------------------------- S1 : le cri ; les arbres se penchent ; il se tait
  h("grince", 0.15, 0.34, { duck: 0.3 });
  h("feuilles", e.tait - 0.05, 0.3, { duck: 0.3 });
  h("grince", e.arbres1 + 0.3, 0.22, { duck: 0.4 });
  pas(e.arbres1 + 0.65, e.arbres1 + 3.5, 0.55, 0.06);
  h("branche", e.arbres1 + 1.5, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- S2 : Margot arrive ; on chuchote ; l'oreille contre l'écorce
  pas(s(1) - 0.1, cut(d, 1, 6) + 0.2, 0.44, 0.08);
  h("bascule", s(1) + 0.3, 0.12, { duck: 0.4 });
  pas(cut(d, 1, 6) - 0.1, cut(d, 1, 10) + 0.1, 0.44, 0.08);
  h("chuchote", e.chuchote2 - 0.05, 0.26, { duck: 0.4 });
  h("chuchote", e.chuchote2 + 1.2, 0.18, { duck: 0.4, duree: 1.2 });
  pas(e.si2 - 0.7, e.si2 - 0.1, 0.32, 0.06);
  h("ondes", e.si2 + 0.25, 0.3, { duck: 0.35 });
  h("feuilles", e.entends2, 0.16, { duck: 0.4 });
  // ---------------------------------------------------------------- S3 : le bouleau, le sapin, le hêtre ; les voix d'autrefois
  pas(s(2) - 0.2, e.bouleau3 + 0.1, 0.42, 0.09);
  h("ondes", e.bouleau3 + 0.1, 0.28, { duck: 0.35 });
  h("atchoum", e.atchoum - 0.38, 0.3, { duck: 0.35 });
  h("ondes", e.sapin3 + 0.1, 0.26, { duck: 0.35 });
  pas(e.et3 - 0.1, e.hetre3 + 0.2, 0.42, 0.08);
  h("ondes", e.juliette3 - 0.2, 0.32, { duck: 0.3 });
  pas(cut(d, 2, 25) - 0.6, e.juliette3b + 0.05, 0.6, 0.07);
  h("ondes", e.juliette3b + 0.15, 0.24, { duck: 0.4 });
  // ---------------------------------------------------------------- S4 : la grand-mère ; « Bonjour, mademoiselle »
  pas(s(3) - 0.15, e.depuis4 + 0.2, 0.44, 0.09);
  h("bascule", s(3) + 0.2, 0.14, { duck: 0.4 });
  h("bascule", e.depuis4 + 0.9, 0.12, { duck: 0.4 });
  h("porte", e.matin4 - 0.15, 0.24, { duck: 0.35 });
  pas(e.soir4 + 0.1, e.soir4 + 1.0, 0.45, 0.07);
  h("bascule", e.soir4 + 1.1, 0.12, { duck: 0.4 });
  // ---------------------------------------------------------------- S5 : la croix ; le toc creux ; « Demain, on l'abat »
  h("camion", s(4) - 0.05, 0.2, { duck: 0.35 });
  h("bombe", E(d).croix0 - 0.7, 0.34, { duck: 0.3 });
  h("tronconneuse", e.coeur5 - 0.2, 0.14, { duck: 0.45 });
  h("toc", E(d).toc, 0.42, { duck: 0.25 });
  h("coeur", e.demain5 + 0.05, 0.26, { duck: 0.35 });
  h("coeur", e.abat5 + 0.45, 0.22, { duck: 0.35 });
  h("whoosh", e.mamie5 - 0.35, 0.14, { duck: 0.4 });
  // ---------------------------------------------------------------- S6 : la course ; l'oreille ; le passé ; STING
  h("lampe", s(5) - 0.15, 0.2, { duck: 0.4 });
  h("course", s(5) - 0.05, 0.3, { duck: 0.3 });
  h("course", s(5) + 2.3, 0.26, { duck: 0.3, duree: Math.max(0.3, E(d).arrive6 - s(5) - 2.3) });
  h("chouette", s(5) + 0.9, 0.16, { duck: 0.45 });
  h("montee", e.pose6 - 1.6, 0.26, { duck: 0.35 });
  h("ondes", E(d).arrive6 + 0.15, 0.36, { duck: 0.3 });
  h("whoosh", cut(d, 5, 11) - 0.3, 0.18, { duck: 0.4 });
  h("carillon", cut(d, 5, 11) + 0.05, 0.14, { duck: 0.45 });
  h("sting", e.elle6 - 0.42, 0.5, { duck: 0.15 });
  h("coeur", e.margot6 + 0.25, 0.24, { duck: 0.35 });
  h("whoosh", cut(d, 5, 22) - 0.25, 0.14, { duck: 0.45 });
  h("ondes", cut(d, 5, 27) + 0.05, 0.3, { duck: 0.35 });
  h("feuilles", cut(d, 5, 32) + 0.2, 0.22, { duck: 0.4 });
  h("lampe", cut(d, 5, 32) + 0.6, 0.12, { duck: 0.45 });
  h("whoosh", cut(d, 5, 39) - 0.25, 0.14, { duck: 0.45 });
  h("carillon", cut(d, 5, 39) + 0.1, 0.12, { duck: 0.45 });
  pas(cut(d, 5, 39), cut(d, 5, 49) - 0.1, 0.62, 0.07);
  h("whoosh", cut(d, 5, 49) - 0.25, 0.12, { duck: 0.45 });
  h("chouette", e.pour6 + 1.0, 0.13, { duck: 0.5 });
  // ---------------------------------------------------------------- S7 : l'aube ; l'oreille ; « Margot. »
  pas(s(6) - 0.2, E(d).arrive7, 0.5, 0.08);
  h("tronconneuse", s(6) + 0.4, 0.12, { duck: 0.45, duree: 1.4 });
  h("ondes", E(d).arrive7 + 0.2, 0.32, { duck: 0.35 });
  h("coeur", E(d).tourne7 + 0.1, 0.18, { duck: 0.4 });
  h("carillon", e.finMargot7 + 0.1, 0.18, { duck: 0.4 });
  pas(e.buch7 + 0.2, e.buch7 + 3.0, 0.5, 0.07);
  h("camion", e.range7 + 0.5, 0.12, { duck: 0.45 });
  h("feuilles", E(d).efface0, 0.14, { duck: 0.45 });
  h("ondes", e.et7 - 0.2, 0.16, { duck: 0.5 });
  return valides(c.sons);
}
