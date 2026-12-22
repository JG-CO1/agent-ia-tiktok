/**
 * « Dans ce phare… » (phare, lot 34 A) — bande son. Musique de MARQUE « mélancolique » (../marque.ts, gain 0,30, ducking sous la voix),
 * STING (bruitage) pile quand la lumière ROUGE paraît, SILENCE stratégique (coussin, jamais vide) de « Dans le noir » jusqu'à elle.
 * Bruitages synthétisés (video/public/sfx/phare/, src/audio/synth-phare.ts ; aucune voix) calés sur les MOTS et sur les mêmes instants que
 * l'image (histoire.ts) : extinctions, rallumages, et les TROIS ÉCLAIRS (trois clics = trois notes, même motif en S4, S7 et S9).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, duree, valides } from "../numbers";
import { C_, allume, ambiance, bascules, cut, eclairs, lancer, t } from "./histoire";

const O = (n: string) => `sfx/phare/${n}.wav`;

export function sonsPhare(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = C_({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const b = bascules(d);
  const e = eclairs(d);
  const h = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    if (t0 < 0 || t0 >= fin - 0.1) return;
    const src = O(n);
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, vol, { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const s = (k: number) => cut(d, k, 0);
  const pas = (q: "pierre" | "metal", t0: number, t1: number, ecart: number, vol: number) => {
    let i = 0;
    for (let u = t0; u < t1; u += ecart, i++) h(`pas-${q}-${i % 2 ? "b" : "a"}`, u, vol * (0.85 + (0.15 * (i % 3)) / 2), { duck: 0.35 });
  };
  /** Le motif des trois éclairs (sol, do, mi) ; `loin` = la réponse, de l'autre côté de l'eau. */
  const motif = (debuts: number[], vol: number, loin = false, duck = 0.45) =>
    debuts.forEach((u, i) => h(`${loin ? "reponse" : "eclair"}-${(i % 3) + 1}`, u - 0.01, vol, { duck }));

  // le silence : de « Dans le noir » jusqu'à la lumière rouge
  const calme0 = s(6) - 0.05;
  const calme1 = e.y7on - 0.05;
  const calme = (u: number) => u >= calme0 && u < calme1;
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[calme0, calme1]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (coussin continu)
  c.piste(O("mer"), 0.45, 0.5, (u) => {
    if (calme(u)) return 0.13;
    const a = ambiance(d, u);
    if (a === "maison" || a === "maisonNuit" || a === "escalier") return 0.08;
    if (a === "lanterne") return 0.16;
    return 0.34;
  }, { periode: duree(O("mer")) - 0.02 });
  c.piste(O("vent-large"), 0.4, 0.5, (u) => {
    if (calme(u)) return 0.07;
    const a = ambiance(d, u);
    if (a === "maison" || a === "maisonNuit" || a === "escalier") return 0.06;
    if (a === "crepuscule") return 0.1;
    return u >= s(5) && u < s(6) ? 0.3 : 0.18;
  }, { periode: duree(O("vent-large")) - 0.02 });
  // le mécanisme : seulement quand le phare est allumé (il s'arrête net avec la lumière)
  c.piste(O("mecanisme"), 0.35, 0.45, (u) => {
    const a = ambiance(d, u);
    return allume(d, u) * (a === "lanterne" ? 0.34 : a === "nuit" ? 0.14 : 0);
  }, { periode: duree(O("mecanisme")) - 0.02 });
  c.piste(O("pluie"), 0.35, 0.45, (u) => {
    if (u >= s(4) && u < cut(d, 4, 11)) return 0.3;
    if (u >= cut(d, 4, 11) && u < s(5)) return 0.1;
    if (u >= cut(d, 7, 15) && u < cut(d, 7, 18)) return 0.26;
    return 0;
  }, { periode: duree(O("pluie")) - 0.02 });

  // ---------------------------------------------------------------- S1 : l'extinction ; le panneau
  h("corne", 0.25, 0.14, { duck: 0.5 });
  h("extinction", b.e1 - 0.02, 0.5, { duck: 0.25 });
  h("etoiles", b.e1 + 0.35, 0.16, { duck: 0.45 });
  h("cire", t(d, 0, 15), 0.14, { duck: 0.4 });
  // ---------------------------------------------------------------- S2 : 22 heures ; le souffle retenu ; la lumière revient
  h("horloge", s(1) + 0.05, 0.3, { duck: 0.4 });
  h("extinction", b.e2 - 0.02, 0.44, { duck: 0.28 });
  h("inspire", b.e2 + 0.35, 0.3, { duck: 0.35 });
  h("coeur", t(d, 1, 8), 0.18, { duck: 0.45 });
  h("coeur", t(d, 1, 8) + 0.95, 0.2, { duck: 0.45 });
  h("coeur", t(d, 1, 8) + 1.9, 0.22, { duck: 0.45 });
  h("rallumage", b.r2 - 0.45, 0.42, { duck: 0.3 });
  h("soupir", b.r2 + 0.3, 0.34, { duck: 0.35 });
  // ---------------------------------------------------------------- S3 : la lentille
  h("chiffon", s(2) + 0.2, 0.2, { duck: 0.4 });
  h("chiffon", s(2) + 1.5, 0.14, { duck: 0.45 });
  h("mouettes", cut(d, 2, 8) + 0.1, 0.12, { duck: 0.5 });
  h("chiffon", cut(d, 2, 15) + 0.5, 0.12, { duck: 0.45 });
  // ---------------------------------------------------------------- S4 : le souvenir ; trois éclairs, trois éclairs
  h("whoosh", s(3) - 0.3, 0.2, { duck: 0.4 });
  h("mouettes", s(3) + 0.3, 0.2, { duck: 0.45 });
  pas("pierre", s(3) + 0.15, cut(d, 3, 6) - 0.1, 0.42, 0.08);
  motif(e.m4a, 0.3);
  motif(e.y4a, 0.24, true);
  h("eclair-1", t(d, 3, 14) - 0.05, 0.26, { duck: 0.45 });
  motif(e.m4b, 0.36, false, 0.35);
  motif(e.y4b, 0.28, true);
  // ---------------------------------------------------------------- S5 : le camion ; rien ne répond ; un an ; le tiroir ; les oreilles
  h("whoosh", s(4) - 0.28, 0.16, { duck: 0.4 });
  h("camion", s(4), 0.32, { duck: 0.4 });
  motif(e.m5, 0.24);
  h("feuilles", cut(d, 4, 11) + 0.03, 0.3, { duck: 0.35 });
  h("lampe-tombe", t(d, 4, 15) + 0.4, 0.4, { duck: 0.3 });
  h("tiroir-ferme", t(d, 4, 20) - 0.2, 0.42, { duck: 0.3 });
  h("cire", t(d, 4, 23) - 0.1, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- S6 : l'extinction ; la course ; le cri
  h("montee", s(5) - 0.6, 0.16, { duck: 0.4 });
  h("extinction", b.e6 - 0.02, 0.5, { duck: 0.22 });
  pas("pierre", b.e6 + 0.22, b.e6 + 1.0, 0.17, 0.14);
  h("porte", b.e6 + 0.7, 0.32, { duck: 0.35 });
  pas("metal", cut(d, 5, 6) + 0.02, cut(d, 5, 10), 0.19, 0.22);
  pas("metal", cut(d, 5, 10) + 0.02, cut(d, 5, 10) + 0.85, 0.18, 0.16);
  h("montee", cut(d, 5, 14) - 2.0, 0.22, { duck: 0.4 });
  h("coeur", t(d, 5, 18) + 0.3, 0.3, { duck: 0.4 });
  h("coeur", t(d, 5, 19) + 0.55, 0.26, { duck: 0.4 });
  h("coeur", t(d, 5, 20) + 0.5, 0.22, { duck: 0.4 });
  // ---------------------------------------------------------------- S7 : silence ; la lumière rouge (STING) ; un, deux, trois
  h("cire", s(6) + 0.2, 0.08, { duck: 0.5 });
  h("sting", e.y7on - 0.4, 0.5, { duck: 0.3 });
  motif(e.y7, 0.36, true, 0.5);
  // ---------------------------------------------------------------- S8 : la démonstration ; chaque nuit ; le grand levier
  h("extinction", b.e8a - 0.02, 0.34, { duck: 0.3 });
  h("etoiles", b.e8a + 0.15, 0.12, { duck: 0.5 });
  motif(e.y8a, 0.24);
  motif(e.y8b, 0.24);
  motif(e.y8c, 0.3);
  h("levier", b.e8b - 0.3, 0.36, { duck: 0.35 });
  h("extinction", b.e8c - 0.02, 0.44, { duck: 0.28 });
  h("cire", cut(d, 7, 34) + 0.3, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- S9 : la course ; le tiroir ; trois éclairs ; la joie
  pas("metal", s(8) + 0.02, cut(d, 8, 3), 0.16, 0.2);
  h("tiroir-ouvre", cut(d, 8, 3) + 0.02, 0.38, { duck: 0.35 });
  motif(e.m9a, 0.4, false, 0.4);
  h("clameur", cut(d, 8, 7) + 0.1, 0.12, { duck: 0.45 });
  h("extinction", b.e9 - 0.02, 0.36, { duck: 0.3 });
  h("bonnets", lancer(d) - 0.05, 0.3, { duck: 0.4 });
  h("clameur", lancer(d), 0.36, { duck: 0.35 });
  motif(e.y9a, 0.28, true);
  motif(e.m9b, 0.28);
  for (let i = 0; i < 2; i++) {
    motif(e.m9c.slice(i * 3, i * 3 + 3), 0.22 - 0.03 * i);
    motif(e.y9c.slice(i * 3, i * 3 + 3), 0.24 - 0.04 * i, true);
  }
  h("corne", s(8) + 9.2, 0.12, { duck: 0.5 });
  return valides(c.sons);
}
