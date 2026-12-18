/**
 * « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) — bande son. Musique ORIGINALE « Numbers » (stems de
 * src/audio/synth-numbers.ts), discrète : MYSTÉRIEUSE (S1–S2 : nappe, arpège), TENDUE (S3–S4 : tension, basse, ticks), SUSPENDUE (S5–S6 : nappe
 * sourde, la musique se retire sous les battements), presque rien avant « Moi. » (coussin seulement), puis TENDRE (S7–S9 : nappe majeure, cordes
 * majeures, thème). Jamais de silence complet.
 * Bruitages synthétisés (video/public/sfx/musee/, src/audio/synth-musee.ts ; aucune voix) calés sur les MOTS (jamais de temps fixe), aux mêmes
 * instants que l'image (histoire.ts) : le tapis des milliers de cœurs, les battements de la 214 (même phase que l'image), la vague, l'alarme,
 * la borne (balayage, verre), la lumière qui s'envole, les pas sur le marbre, la porte de service, le clic de la torche, l'hôpital, la pluie.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NUM, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { C_, E, arriveeS2, battements214, cut } from "./histoire";

const O = (n: string) => `sfx/musee/${n}.wav`;

export function sonsMusee(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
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
    for (let u = t0; u < t1; u += ecart, i++) h(`pas-${i % 2 ? "b" : "a"}`, u, vol * (0.85 + (0.15 * (i % 3)) / 2));
  };
  // lieux (mêmes bornes que histoire.ts)
  const hall1 = cut(d, 0, 12);
  const salle1 = cut(d, 1, 17);
  const hall2 = s(2);
  const salle2 = cut(d, 2, 16);
  const hall3 = s(3);
  const galerie = cut(d, 3, 5);
  const salleN = cut(d, 3, 10);
  const facade = s(6);
  const hopital = cut(d, 6, 4);
  const retour = cut(d, 6, 27);
  const annees = cut(d, 7, 5);
  const pluie0 = cut(d, 7, 10);
  const pluie1 = cut(d, 7, 14);
  const s9 = s(8);
  const moi = e.moi7;

  // ---------------------------------------------------------------- Musique (discrète, jamais de silence complet)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (u) => lire(pts, u), { niveau: NIV });
  M("pad", 0.85, [[0, 0], [0.6, 0.32], [s(2), 0.3], [s(4), 0.22], [s(5), 0.18], [moi - 1.4, 0.12], [moi - 0.6, 0.05], [moi + 0.3, 0.05], [moi + 1.2, 0]]);
  M("arpege", 0.75, [[0, 0], [0.5, 0.26], [s(1), 0.3], [e.toutes3 - 0.3, 0.24], [e.toutes3, 0]]);
  M("basse", 0.8, [[e.toutes3 - 0.2, 0], [e.toutes3 + 0.2, 0.3], [s(3), 0.26], [salleN, 0.32], [e.et4, 0.36], [s(4) + 0.4, 0.12], [s(5), 0]]);
  M("tension", 0.85, [[e.toutes3 - 0.1, 0], [e.toutes3 + 0.3, 0.32], [s(3), 0.22], [galerie, 0.26], [e.plus4, 0.34], [e.et4, 0.3], [s(4) + 0.5, 0.1], [s(5), 0]]);
  M("ticks", 0.7, [[galerie, 0], [galerie + 0.5, 0.2], [e.et4, 0.26], [s(4), 0]]);
  M("sourd", 0.8, [[s(4) - 0.4, 0], [s(4) + 0.4, 0.3], [e.vu6, 0.28], [e.et6, 0.24], [facade, 0.18], [moi - 1.2, 0.1], [moi - 0.5, 0.04], [moi + 0.5, 0]]);
  M("pad-majeur", 0.85, [[facade - 0.4, 0], [facade + 0.6, 0.22], [e.sauver7, 0.26], [moi - 1.0, 0.1], [moi - 0.4, 0.04], [moi + 0.25, 0.08], [moi + 1.0, 0.3], [s9, 0.36], [fin - 0.6, 0.38], [fin, 0.12]]);
  M("cordes-majeur", 0.8, [[moi, 0], [moi + 0.9, 0.3], [s9, 0.32], [e.pour9, 0.42], [fin - 0.6, 0.38], [fin, 0.1]]);
  M("theme", 0.7, [[s9, 0], [s9 + 1.2, 0.22], [e.maintenant9, 0.3], [fin - 0.6, 0.3], [fin, 0.1]]);

  // ---------------------------------------------------------------- Ambiances (coussin continu)
  const hall: Pt[] = [[hall1 - 0.15, 0], [hall1 + 0.15, 0.4], [salle1 - 0.1, 0.4], [salle1 + 0.1, 0], [hall2 - 0.1, 0], [hall2 + 0.1, 0.4], [salle2 - 0.1, 0.4], [salle2 + 0.1, 0], [hall3 - 0.1, 0], [hall3 + 0.1, 0.36], [galerie - 0.1, 0.36], [galerie + 0.1, 0]];
  c.piste(O("hall"), 0.5, 0.5, (u) => lire(hall, u), { periode: duree(O("hall")) - 0.02 });
  // le tapis des milliers de cœurs : le jour dans la salle, la nuit dans la salle (plus présent pendant la vague)
  const tapis: Pt[] = [[0, 0.42], [hall1 - 0.1, 0.42], [hall1 + 0.1, 0.08], [salle1 - 0.1, 0.08], [salle1 + 0.1, 0.45], [hall2 - 0.1, 0.45], [hall2 + 0.1, 0.06], [salle2 - 0.1, 0.06], [salle2 + 0.1, 0.42], [hall3 - 0.1, 0.42], [hall3 + 0.1, 0], [salleN - 0.1, 0], [salleN + 0.2, 0.3], [e.et4, 0.36], [e.battre4 + 0.4, 0.22], [s(5), 0.16], [facade - 0.1, 0.14], [facade + 0.2, 0], [retour - 0.1, 0], [retour + 0.2, 0.06], [annees, 0.16], [s9, 0.2], [fin - 0.5, 0.22], [fin, 0]];
  c.piste(O("tapis"), 0.55, 0.55, (u) => lire(tapis, u), { periode: duree(O("tapis")) - 0.02 });
  const nuit: Pt[] = [[galerie - 0.1, 0], [galerie + 0.2, 0.4], [facade - 0.1, 0.36], [facade + 0.1, 0], [retour - 0.1, 0], [retour + 0.2, 0.32], [fin - 0.5, 0.3], [fin, 0]];
  c.piste(O("nuit"), 0.5, 0.4, (u) => lire(nuit, u), { periode: duree(O("nuit")) - 0.02 });
  c.piste(O("pluie"), 0.45, 0.5, (u) => lire([[pluie0 - 0.1, 0], [pluie0 + 0.15, 0.4], [pluie1 - 0.15, 0.4], [pluie1 + 0.1, 0]], u), { periode: duree(O("pluie")) - 0.02 });

  // ---------------------------------------------------------------- S1 : la salle ; S2 : la borne, la lumière qui s'envole
  for (const t0 of battements214(0.2, hall1 - 0.1)) h("coeur", t0, 0.07, { duck: 0.6 });
  pas(hall1 + 0.2, e.main2 - 0.5, 0.52, 0.08);
  h("verre", e.main2 + 0.02, 0.22, { duck: 0.5 });
  h("scan", e.main2 + 0.06, 0.2, { duck: 0.55 });
  h("envol", e.coeur2 - 0.05, 0.3, { duck: 0.5 });
  h("coeur", arriveeS2(d) - 0.03, 0.26, { duck: 0.5 });
  pas(e.coeur2 + 0.4, salle1 - 0.05, 0.52, 0.07);
  // ---------------------------------------------------------------- S3 : la main ; l'alarme ; la 214
  pas(hall2 + 0.05, e.pose3 - 0.45, 0.5, 0.09);
  h("verre", e.pose3 + 0.02, 0.22, { duck: 0.5 });
  h("scan", e.pose3 + 0.04, 0.18, { duck: 0.55 });
  c.piste(O("alarme"), 0.4, 0.55, (u) => lire([[e.toutes3 - 0.02, 0], [e.toutes3 + 0.04, 0.85], [salle2 - 0.1, 0.8], [salle2 + 0.1, 0.42], [hall3 - 0.15, 0.42], [hall3 + 0.25, 0]], u), { t0: e.toutes3 - 0.05, periode: duree(O("alarme")) - 0.02, t1: hall3 + 0.4 });
  pas(e.toutes3 + 0.3, e.toutes3 + 1.8, 0.22, 0.1);
  H(NUM("swell-grave"), e.deja3 - 0.8, 0.2, { duck: 0.6 });
  for (const t0 of battements214(e.deja3 - 0.05, hall3 - 0.1)) h("coeur-214", t0, t0 < e.deja3 + 2 ? 0.26 : 0.16, { duck: 0.6 });
  // ---------------------------------------------------------------- S4 : l'escorte ; la porte de service ; la salle la nuit ; la vague
  pas(hall3 + 0.15, galerie - 0.1, 0.46, 0.09);
  h("porte", galerie + 0.02, 0.28, { duck: 0.5 });
  h("clic", galerie + 0.35, 0.18, { duck: 0.6 });
  pas(galerie + 0.4, salleN - 0.05, 0.5, 0.07);
  pas(salleN + 0.05, e.salle4, 0.55, 0.07);
  // la 214 : de plus en plus fort à mesure qu'il approche, puis la vague
  for (const t0 of battements214(salleN, facade - 0.1)) {
    const k = Math.max(0, Math.min(1, (t0 - salleN) / Math.max(0.1, e.fort4 + 0.3 - salleN)));
    const vol = t0 < e.et4 ? 0.1 + 0.2 * k : t0 < s(4) ? 0.3 : t0 < s(5) ? 0.2 : 0.14;
    h("coeur-214", t0, vol, { duck: 0.55 });
  }
  h("vague", e.lumieres4 - 0.05, 0.34, { duck: 0.45 });
  // ---------------------------------------------------------------- S5 : la torche s'allume ; S6 : elle se retourne
  h("clic", e.s5 + 0.03, 0.26, { duck: 0.5 });
  pas(e.s5 + 0.1, e.gardienne5 + 0.2, 0.55, 0.06);
  h("verre", e.main5, 0.1, { duck: 0.6 });
  pas(e.s6 + 0.15, e.retournee6 + 0.3, 0.4, 0.05);
  H(NUM("souffle"), e.vu6 - 0.2, 0.18, { duck: 0.6 });
  // ---------------------------------------------------------------- S7 : le souvenir (sépia) ; l'hôpital ; l'onde dorée ; « Moi. »
  h("souvenir", facade - 0.5, 0.24, { duck: 0.6 });
  pas(facade + 0.1, hopital - 0.1, 0.48, 0.05);
  for (let t0 = hopital + 0.3; t0 < retour - 0.6; t0 += 1.05) h("bip", t0, 0.07, { duck: 0.65 });
  pas(hopital + 0.25, e.ce7 + 0.2, 0.5, 0.06);
  h("dore", e.coeur7 - 0.15, 0.24, { duck: 0.5 });
  h("coeur", e.bebe7 + 0.12, 0.2, { duck: 0.5 });
  // le silence (coussin) avant « Moi. » : un seul battement, sourd, juste après
  h("coeur-214", moi + 0.35, 0.22, { duck: 0.3 });
  // ---------------------------------------------------------------- S8 : les années ; S9 : la main sur la poitrine, la 214 et lui battent ensemble
  for (const t0 of battements214(annees, s9 - 0.1)) h("coeur-214", t0, 0.08, { duck: 0.6 });
  pas(s9 + 0.1, e.pose9 + 0.15, 0.45, 0.06);
  for (const t0 of battements214(e.poitrine9 - 0.1, fin - 0.4)) h("coeur-214", t0, t0 < e.elle9 ? 0.2 : 0.14, { duck: 0.55 });
  H(NUM("souffle"), e.entendu9 - 0.1, 0.14, { duck: 0.6 });
  return valides(c.sons);
}
