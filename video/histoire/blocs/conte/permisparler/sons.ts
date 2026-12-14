/**
 * « Il faut un PERMIS POUR PARLER dans cette ville » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de
 * src/audio/synth-numbers.ts) TRÈS discrète, toujours baissée sous les voix ; un coussin (pad) CONTINU et une ambiance de rue en plein
 * jour : jamais de silence total (le moment ZEN coupe la batterie et la basse mais garde le coussin, l'ambiance, un gong et un bourdon).
 * Bruitages synthétisés (video/public/sfx/permisparler/, src/audio/synth-permisparler.ts ; aucune voix) calés sur les MOTS et les
 * contraventions (écrite → stylo, déchirée → zrrip, collée → schlak) ; jamais de temps fixe. Sons forts plafonnés (0,3 à 0,5).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { R, contraventions } from "./histoire";

const O = (n: string) => `sfx/permisparler/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("sifflet")]: 0.3,
  [O("tempete")]: 0.4,
  [O("tampon")]: 0.46,
  [O("chute")]: 0.42,
  [O("gong")]: 0.34,
  [O("tadaa")]: 0.34,
  [O("schlak")]: 0.4,
  [O("zrrip")]: 0.36,
  [O("boing")]: 0.34,
  [O("kaching")]: 0.26,
  [O("souffle")]: 0.4,
  [O("ambiance")]: 0.4,
};

export function sonsPermisparler(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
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
  const pas = (t0: number, t1: number, dt: number, vol: number, course = false) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(course ? (i % 2 ? "course-b" : "course-a") : i % 2 ? "pas-b" : "pas-a", tp, vol, { duck: 0.6 });
  };

  // ---------------------------------------------------------------- Musique (très discrète, jamais de trou)
  const NIV: Pt[] = [[0, 0.2]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.65, (x) => lire(pts, x), { niveau: NIV });
  c.piste(STEM("pad"), 0.8, 0.6, (x) => lire([[0, 0.55], [fin - 0.6, 0.6], [fin, 0.3]], x));
  c.piste(O("ambiance"), 0.4, 0.3, (x) => lire([[0, 0.5], [fin - 0.4, 0.5], [fin, 0.2]], x), { periode: duree(O("ambiance")) - 0.02 });
  // le moment ZEN (« Bon. Je reste calme. Je respire. ») : batterie et basse coupées ; le craquage (S8) : tout remonte un peu
  const z0 = e.bon - 0.15;
  const z1 = e.vousP - 0.05;
  const coupe = (l: Pt[], a: number, b: number): Pt[] => [...l.filter(([x]) => x < a - 0.25), [a - 0.25, lire(l, a - 0.25)], [a, 0], [b, 0], [b + 0.2, lire(l, b + 0.2)], ...l.filter(([x]) => x > b + 0.2)];
  const S7 = S(7);
  const S8 = S(8);
  M("ticks", 0.9, coupe([[0, 0.24], [S7, 0.24], [e.moi7, 0.3], [S8, 0.24], [fin - 0.6, 0.24], [fin, 0]], z0, z1));
  M("basse", 0.8, coupe([[0, 0.0], [0.6, 0.2], [e.moi7, 0.26], [S8, 0.2], [fin - 0.6, 0.2], [fin, 0]], z0, z1));
  M("arpege", 0.6, coupe([[0, 0.12], [S7, 0.12], [e.tout, 0], [S8 + 0.4, 0.12], [fin, 0.12]], z0, z1));
  M("arpege-rapide", 0.7, [[0, 0], [e.tout - 0.2, 0], [e.tout, 0.2], [e.fin7, 0.2], [S8, 0]]);

  // ---------------------------------------------------------------- Les contraventions (écrite, déchirée, collée)
  for (const k of contraventions(e)) {
    if (k.dechire - k.ecrit > 0.25) H("stylo", k.ecrit + 0.05, 0.16, { duck: 0.5, duree: Math.min(duree(O("stylo")), k.dechire - k.ecrit - 0.05) });
    H("zrrip", k.dechire - 0.02, 0.26, { duck: 0.5 });
    H("schlak", k.colle - 0.03, 0.3, { duck: 0.45 });
  }
  // les montants : un petit « kaching » discret (pas pendant la tempête)
  for (const t0 of [e.euros1, e.euros2, e.euros2b, e.euros3, e.euros3b, e.euros4, e.euros5, e.euros5b, e.euros6, e.euros8]) H("kaching", t0 + 0.1, 0.14, { duck: 0.5 });

  // ---------------------------------------------------------------- S1 l'accroche
  H("sifflet", e.moi0 - 0.05, 0.16, { duck: 0.5, duree: 0.6, fade: 0.15 });
  // ---------------------------------------------------------------- S2 bonjour
  pas(S(1) - 0.2, e.bonjour - 0.15, 0.36, 0.12);
  H("sifflet", e.vous1 - 0.4, 0.26);
  H("boing", e.vous1 - 0.05, 0.22, { duck: 0.5 });
  // ---------------------------------------------------------------- S3 la mamie
  pas(S(2) + 0.15, e.vous2 - 0.1, 0.4, 0.1);
  H("boing", e.euros2b + 0.08, 0.16, { duck: 0.5 });
  // ---------------------------------------------------------------- S4 la boulangerie
  pas(S(3) + 0.05, e.vous3 - 0.1, 0.4, 0.1);
  // la rafale sur la vitrine
  for (let i = 0; i < 11; i++) {
    const t0 = e.pub + 0.2 + (i / 11) * Math.max(0.6, e.fin3 - e.pub - 0.3);
    H("schlak", t0 + 0.2, 0.16, { duck: 0.55 });
  }
  // ---------------------------------------------------------------- S5 atchoum
  H("souffle", e.atchoum - 0.04, 0.4);
  H("feuilles", e.atchoum + 0.05, 0.26, { duck: 0.5 });
  pas(e.fin3 + 0.1, e.mille - 0.15, 0.34, 0.1);
  // ---------------------------------------------------------------- S6 zen, le pigeon, le mime
  H("gong", e.bon - 0.1, 0.24, { duck: 0.4 });
  H("zen", e.calme - 0.2, 0.22, { duck: 0.4, duree: Math.max(0.5, e.vousP - e.calme), fade: 0.3 });
  for (let tp = Math.max(e.cuts.scene[5] + 0.3, e.vousP - 0.5); tp < e.euros5; tp += 1.9) H("rourou", tp, 0.16, { duck: 0.6 });
  H("boing", e.vousP - 0.12, 0.26, { duck: 0.5 });
  H("ailes", e.euros5 + 0.18, 0.3, { duck: 0.5 });
  // ---------------------------------------------------------------- S7 le collègue
  pas(S(6) - 0.2, e.chef - 0.1, 0.36, 0.1);
  H("boing", e.euros6 + 0.1, 0.16, { duck: 0.5 });
  // ---------------------------------------------------------------- S8 le craquage
  pas(S7 - 0.15, e.monsieur, 0.3, 0.08);
  H("sifflet", e.moi7 - 0.05, 0.3);
  H("tempete", e.tout - 0.1, 0.36, { duck: 0.4 });
  pas(e.verbal, e.verbal + 3.0, 0.28, 0.05);
  // ---------------------------------------------------------------- S9 supprimé
  pas(S8 - 0.3, e.vient - 0.3, 0.2, 0.16, true);
  H("tampon", e.supp - 0.01, 0.44);
  H("boing", e.supp2 - 0.05, 0.18, { duck: 0.5 });
  // ---------------------------------------------------------------- S10 le carnet
  pas(e.vousmeme - 0.3, e.vousmeme + 0.5, 0.36, 0.1);
  H("chute", e.chute + 0.5, 0.4);
  H("feuilles", e.hier + 0.4, 0.2, { duck: 0.5 });
  H("tadaa", e.serait - 0.1, 0.22, { duck: 0.55 });
  return valides(c.sons);
}
