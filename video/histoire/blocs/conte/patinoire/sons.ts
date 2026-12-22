/**
 * « Dans cette patinoire… » (patinoire, lot 33 A) — bande son. Musique de MARQUE « mélancolique » (../marque.ts, gain 0,30, ducking sous
 * la voix), STING (bruitage) quand la lumière s'allume sur Lou, SILENCE stratégique (coussin, jamais vide) de « des lames » jusqu'à la
 * silhouette : seuls restent le froid de la salle, le cœur de Jade et les lames qui approchent.
 * Bruitages synthétisés (video/public/sfx/patinoire/, src/audio/synth-patinoire.ts ; aucune voix) calés sur les MOTS (jamais de temps
 * fixe), aux mêmes instants que l'image (histoire.ts) : chaque rangée de guirlandes qui s'éteint a son « clac ».
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, duree, valides } from "../numbers";
import { C_, E, ambiance, cut, t } from "./histoire";
import { RANGEES } from "./monde";

const O = (n: string) => `sfx/patinoire/${n}.wav`;

export function sonsPatinoire(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = C_({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const h = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, vol, { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const s = (k: number) => cut(d, k, 0);
  const w = (a: number, b: number) => t(d, a, b);
  /** foulées de patin de t0 à t1 */
  const glisse = (t0: number, t1: number, vol: number, ecart = 0.62) => {
    let i = 0;
    for (let u = t0; u < t1 - 0.2; u += ecart, i++) h(i % 2 ? "glisse-b" : "glisse-a", u, vol * (0.85 + (0.15 * (i % 3)) / 2), { duck: 0.4 });
  };
  // le silence : de « des lames » (S6) jusqu'à la silhouette (S7)
  const calme0 = cut(d, 5, 9) + 0.1;
  const calme1 = e.rayon7 - 0.1;
  const calme = (u: number) => u >= calme0 && u < calme1;
  const am = (u: number) => ambiance(d, u);

  // ---------------------------------------------------------------- Musique de marque (mélancolique), gain 0,30 posé par l'aide
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[calme0, calme1]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (coussin continu)
  c.piste(O("salle"), 0.45, 0.5, (u) => {
    if (calme(u)) return 0.24;
    const a = am(u);
    if (a === "maison") return 0;
    if (a === "aube" || a === "matin") return 0.12;
    if (a === "souvenir") return 0.1;
    return 0.22;
  }, { periode: duree(O("salle")) - 0.02 });
  c.piste(O("lampes"), 0.4, 0.5, (u) => {
    const a = am(u);
    if (a === "suite") return u < e.off6 ? 0.16 : 0.16 * Math.max(0, 1 - (u - e.off6) / (e.pas6 * 6));
    return a === "soir" || a === "secret" ? 0.13 : 0;
  }, { periode: duree(O("lampes")) - 0.02 });
  c.piste(O("nuit-neige"), 0.4, 0.5, (u) => (am(u) === "maison" ? 0.26 : am(u) === "secret" ? 0.16 : 0), { periode: duree(O("nuit-neige")) - 0.02 });
  c.piste(O("matin"), 0.4, 0.5, (u) => (am(u) === "matin" ? 0.26 : am(u) === "aube" ? 0.28 : am(u) === "souvenir" ? 0.14 : 0), { periode: duree(O("matin")) - 0.02 });

  // ---------------------------------------------------------------- S1 : elle patine ; la deuxième trace se grave ; elle se retourne
  glisse(0.05, e.stop1 - 0.9, 0.26);
  h("gravure", 0.5, 0.2, { duck: 0.45 });
  h("gravure", w(0, 7) - 0.15, 0.34, { duck: 0.35 });
  h("etincelle", w(0, 9), 0.2, { duck: 0.4 });
  h("freinage-court", e.stop1 - 0.45, 0.3, { duck: 0.35 });
  h("whoosh", cut(d, 0, 16) - 0.3, 0.16, { duck: 0.45 });
  h("cles", e.interdit1 - 0.25, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- S2 : l'arabesque ; le portillon ; au matin, les deux lignes
  glisse(s(1) + 0.05, cut(d, 1, 9) - 0.2, 0.2, 0.66);
  h("cles", w(1, 7), 0.22, { duck: 0.4 });
  h("whoosh", cut(d, 1, 9) - 0.3, 0.18, { duck: 0.4 });
  h("etincelle", w(1, 22) - 0.05, 0.22, { duck: 0.4 });
  h("gravure", w(1, 23) + 0.1, 0.22, { duck: 0.45 });
  h("craque", w(1, 29), 0.2, { duck: 0.45 });
  // ---------------------------------------------------------------- S3 : le souvenir ; les mains se lâchent
  h("whoosh", s(2) - 0.3, 0.2, { duck: 0.4 });
  glisse(s(2) + 0.1, e.lache3, 0.18);
  h("carillon", s(2) + 0.25, 0.13, { duck: 0.45 });
  h("glissade", e.lache3 + 0.1, 0.38, { duck: 0.3 });
  h("chute-douce", e.tombe3 + 0.1, 0.34, { duck: 0.3 });
  h("freinage-court", e.releve3 - 0.4, 0.14, { duck: 0.45 });
  // ---------------------------------------------------------------- S4 : le fauteuil ; la porte
  h("roues", s(3) + 0.15, 0.24, { duck: 0.4 });
  h("roues", e.ferme4 - 0.6, 0.18, { duck: 0.45, duree: 1.0 });
  h("porte-maison", e.ferme4 + 0.02, 0.36, { duck: 0.3 });
  // ---------------------------------------------------------------- S5 : elle désobéit
  h("whoosh", s(4) - 0.3, 0.18, { duck: 0.4 });
  h("craque", e.glace5, 0.26, { duck: 0.4 });
  glisse(e.glace5 + 0.15, e.etoile5 - 0.7, 0.24, 0.56);
  h("gravure", w(4, 10), 0.2, { duck: 0.45 });
  h("freinage-court", e.etoile5 - 0.5, 0.3, { duck: 0.35 });
  h("craque", w(4, 18) - 0.05, 0.36, { duck: 0.3 });
  glisse(e.repart5 + 0.1, e.stop6 - 0.7, 0.24, 0.54);
  h("montee", s(5) - 0.9, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- S6 : les rangées s'éteignent ; le silence ; les lames
  RANGEES.forEach((_, i) => h("clac", e.off6 + i * e.pas6 - 0.01, 0.3 + 0.03 * i, { duck: 0.25 }));
  h("freinage-court", e.stop6 - 0.45, 0.2, { duck: 0.4 });
  h("lames-a", e.lames6 - 0.5, 0.3, { duck: 0.35 });
  h("lames-b", w(5, 14) - 0.1, 0.42, { duck: 0.3 });
  h("coeur", calme0 + 0.05, 0.26, { duck: 0.4 });
  h("coeur", calme0 + 0.95, 0.28, { duck: 0.4 });
  h("coeur", calme0 + 1.85, 0.32, { duck: 0.4 });
  h("coeur", calme0 + 2.65, 0.32, { duck: 0.4 });
  // ---------------------------------------------------------------- S7 : la silhouette ; les lames ; elle freine ; LA LUMIÈRE (STING)
  h("lames-a", e.rayon7 - 0.55, 0.34, { duck: 0.35 });
  for (let u = e.rayon7 + 0.2, i = 0; u < e.frein7 - 0.8; u += 0.95, i++) h(i % 2 ? "baton-b" : "baton-a", u, 0.18, { duck: 0.45 });
  h("lames-b", cut(d, 6, 6) - 0.1, 0.26, { duck: 0.4 });
  h("lames-a", w(6, 11) - 0.1, 0.3, { duck: 0.4 });
  h("freinage", e.frein7 - 0.45, 0.42, { duck: 0.25 });
  h("projecteur", e.revele7 - 0.05, 0.34, { duck: 0.25 });
  h("sting", e.revele7 - 0.42, 0.5, { duck: 0.2 });
  // ---------------------------------------------------------------- S8 : le secret
  h("glisse-a", s(7) + 0.05, 0.16, { duck: 0.45 });
  h("whoosh", cut(d, 7, 4) - 0.3, 0.16, { duck: 0.45 });
  h("porte-nuit", e.ouvre8 - 0.15, 0.3, { duck: 0.35 });
  h("roues", e.ouvre8 + 0.3, 0.18, { duck: 0.45, duree: 0.9 });
  h("pancarte", e.plante8 - 0.25, 0.36, { duck: 0.3 });
  h("chute-douce", e.tombe8 - 0.05, 0.28, { duck: 0.35 });
  h("baton-a", e.remonte8 + 0.45, 0.2, { duck: 0.4 });
  h("whoosh", cut(d, 7, 19) - 0.3, 0.14, { duck: 0.45 });
  glisse(cut(d, 7, 19) + 0.05, s(8) - 0.1, 0.18, 0.55);
  h("gravure", w(7, 21), 0.18, { duck: 0.45 });
  // ---------------------------------------------------------------- S9 : la main ; le matin ; deux traces côte à côte
  h("carillon", e.main9 - 0.05, 0.16, { duck: 0.45 });
  h("whoosh", cut(d, 8, 7) - 0.3, 0.2, { duck: 0.4 });
  glisse(cut(d, 8, 7) + 0.1, fin - 1.8, 0.2, 0.68);
  h("etincelle", e.traces9 - 0.05, 0.18, { duck: 0.45 });
  h("surfaceuse", cut(d, 8, 21) - 0.1, 0.2, { duck: 0.45 });
  h("cloche", w(8, 28) + 0.2, 0.2, { duck: 0.45 });
  return valides(c.sons);
}
