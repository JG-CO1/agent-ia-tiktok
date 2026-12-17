/**
 * « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) — bande son. Musique ORIGINALE « Numbers » (stems de
 * src/audio/synth-numbers.ts), discrète : CURIEUSE (S1–S3 : nappe, arpège, basse), TENDUE (S4–S5 : tension, basse, ticks, arpège rapide dans la
 * poursuite du soir), SUSPENDUE (S6 : nappe sourde, la musique se retire sous le cœur), TENDRE et CHAUDE (S7–S9 : nappe majeure, cordes majeures,
 * thème). Jamais de silence complet.
 * Bruitages synthétisés (video/public/sfx/supermarche/, src/audio/synth-supermarche.ts ; aucune voix) calés sur les MOTS (jamais de temps fixe), aux mêmes
 * instants que l'image (histoire.ts) : roulettes, grincements du caddie 7, chocs contre les talons, coups contre la porte du voisin, chaîne et cadenas,
 * descente de la colline, porte de la chambre froide, portes automatiques, bips et carillon du magasin, néons, cœur, souvenir.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NUM, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { C_, E, chocsVoisin, cut } from "./histoire";

const O = (n: string) => `sfx/supermarche/${n}.wav`;

export function sonsSupermarche(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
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
  const rueSoir = cut(d, 1, 7);
  const rueNuit = cut(d, 1, 16);
  const colline = cut(d, 3, 13);
  const froide = cut(d, 3, 21);
  const matin = cut(d, 3, 26);
  const soir = cut(d, 4, 9);
  const flash = s(6);
  const present = cut(d, 6, 28);
  const annees = cut(d, 7, 15);

  // ---------------------------------------------------------------- Musique (discrète, jamais de silence complet)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (u) => lire(pts, u), { niveau: NIV });
  M("pad", 0.85, [[0, 0], [0.8, 0.3], [s(3), 0.3], [s(4), 0.22], [s(5), 0.3], [s(6) - 0.4, 0.28], [s(6) + 0.6, 0]]);
  M("arpege", 0.75, [[0, 0], [0.6, 0.26], [s(2), 0.3], [e.pourtant3, 0.22], [s(3), 0]]);
  M("basse", 0.8, [[0, 0], [0.8, 0.22], [s(3), 0.3], [soir, 0.36], [s(5), 0.15], [s(6), 0]]);
  M("tension", 0.85, [[s(3) - 0.3, 0], [s(3) + 0.4, 0.28], [colline, 0.34], [matin, 0.22], [s(4), 0.3], [soir, 0.4], [e.seule5, 0.3], [s(5) + 0.5, 0.12], [e.vu6, 0.2], [e.cest6, 0.12], [s(6), 0]]);
  M("ticks", 0.7, [[s(3), 0], [s(3) + 0.5, 0.18], [matin, 0.12], [s(4), 0.22], [soir + 2.4, 0.28], [e.caisse5 + 0.6, 0], [s(5), 0]]);
  M("arpege-rapide", 0.6, [[soir, 0], [soir + 0.6, 0.22], [e.caisse5 + 0.5, 0.2], [e.seule5, 0]]);
  M("sourd", 0.8, [[s(5) - 0.4, 0], [s(5) + 0.4, 0.3], [e.main6, 0.26], [e.cest6, 0.2], [s(6) + 0.6, 0]]);
  M("pad-majeur", 0.85, [[s(6) - 0.6, 0], [s(6) + 0.5, 0.3], [present, 0.32], [s(7), 0.36], [s(8), 0.4], [fin - 0.6, 0.38], [fin, 0.12]]);
  M("cordes-majeur", 0.8, [[e.ce7 - 0.4, 0], [e.moi7 + 0.2, 0.36], [s(8), 0.36], [e.arrete9, 0.44], [fin - 0.6, 0.38], [fin, 0.1]]);
  M("theme", 0.7, [[s(7), 0], [s(7) + 1.0, 0.22], [s(8), 0.3], [fin - 0.6, 0.3], [fin, 0.1]]);

  // ---------------------------------------------------------------- Ambiances (coussin continu)
  const parking: Pt[] = [[0, 0.5], [rueSoir - 0.2, 0.45], [rueSoir + 0.2, 0], [s(3) - 0.2, 0], [s(3) + 0.2, 0.42], [colline, 0.3], [froide, 0], [matin - 0.1, 0], [matin + 0.3, 0.45], [s(4), 0], [flash - 0.2, 0], [flash + 0.8, 0.3], [present - 0.1, 0.3], [present + 0.2, 0]];
  c.piste(O("parking"), 0.55, 0.5, (u) => lire(parking, u), { periode: duree(O("parking")) - 0.02 });
  const magasin: Pt[] = [[s(2) - 0.2, 0], [s(2) + 0.2, 0.42], [s(3), 0], [froide - 0.1, 0], [froide + 0.2, 0.35], [matin, 0], [s(4) - 0.1, 0], [s(4) + 0.2, 0.42], [soir, 0], [annees - 0.1, 0], [annees + 0.3, 0.22], [s(8) - 0.2, 0.18], [s(8) + 0.3, 0]];
  c.piste(O("magasin"), 0.5, 0.5, (u) => lire(magasin, u), { periode: duree(O("magasin")) - 0.02 });
  const neons: Pt[] = [[s(2) - 0.2, 0], [s(2) + 0.2, 0.2], [s(3), 0], [froide, 0.18], [matin, 0], [s(4), 0.18], [soir, 0.28], [flash - 0.2, 0.28], [flash + 0.3, 0], [present - 0.1, 0], [present + 0.3, 0.24], [fin - 1.0, 0.2], [fin, 0]];
  c.piste(O("neons"), 0.45, 0.5, (u) => lire(neons, u), { periode: duree(O("neons")) - 0.02 });
  c.piste(O("vent"), 0.5, 0.5, (u) => lire([[colline - 0.1, 0], [colline + 0.2, 0.5], [froide - 0.1, 0.45], [froide + 0.1, 0], [rueSoir - 0.1, 0], [rueSoir + 0.3, 0.22], [rueNuit, 0.12], [s(2), 0]], u), { periode: duree(O("vent")) - 0.02 });
  c.piste(O("grillons"), 0.45, 0.5, (u) => lire([[rueNuit - 0.1, 0], [rueNuit + 0.3, 0.38], [s(2) - 0.1, 0.38], [s(2) + 0.1, 0]], u), { periode: duree(O("grillons")) - 0.02 });

  // ---------------------------------------------------------------- Le caddie qui roule (roulettes : bitume dehors, carrelage dedans)
  const roule = (n: "roulettes" | "roulettes-bitume", t0: number, t1: number, g: number, pts: Pt[] = [[t0, 0], [t0 + 0.15, 1], [t1 - 0.2, 1], [t1, 0]]) =>
    c.piste(O(n), g, 0.4, (u) => lire(pts, u), { periode: duree(O(n)) - 0.02 });
  // S1 : il roule tout seul vers le client, s'arrête contre ses talons
  roule("roulettes-bitume", 0.05, e.vers1 - 0.02, 0.3);
  h("grince-a", 0.7, 0.22, { duck: 0.6 });
  h("grince-b", e.revient1 + 0.1, 0.24, { duck: 0.6 });
  h("choc", e.vers1 - 0.04, 0.3, { duck: 0.5 });
  // S2 : les clients rangent leur caddie ; le caddie du voisin le suit ; la nuit, il cogne contre la porte
  roule("roulettes-bitume", s(1), rueSoir, 0.2);
  roule("roulettes-bitume", rueSoir, e.voisin2 + 0.55, 0.22);
  h("grince-a", rueSoir + 0.5, 0.16, { duck: 0.6 });
  h("grince-b", e.voisin2 + 0.5, 0.18, { duck: 0.6 });
  roule("roulettes-bitume", e.voisin2 + 1.3, rueNuit, 0.18);
  chocsVoisin(d).forEach((t0, i) => h(t0 > e.porte2 + 0.2 ? "choc" : "bonk", t0 - 0.01, t0 > e.porte2 + 0.2 ? 0.22 : i === 0 ? 0.36 : 0.3, { duck: 0.55 }));
  // S3 : il suit le narrateur dans le rayon ; s'arrête net quand il se retourne
  roule("roulettes", s(2) + 0.1, e.pourtant3 - 0.35, 0.22);
  pas(s(2) + 0.15, e.pourtant3 - 0.35, 0.5, 0.1);
  h("grince-a", e.rouille3 - 0.05, 0.22, { duck: 0.6 });
  h("grince-b", e.pourtant3 - 0.42, 0.24, { duck: 0.6 });
  // ---------------------------------------------------------------- S4 : l'abri, la chaîne, le cadenas ; la colline ; la chambre froide ; le matin
  roule("roulettes-bitume", s(3) + 0.1, cut(d, 3, 8) - 0.15, 0.3);
  h("chaine", e.enchaine4 + 0.05, 0.3, { duck: 0.55 });
  h("cadenas", e.parking4 + 0.18, 0.3, { duck: 0.55 });
  for (let k = 0; k < 4; k++) {
    const t0 = e.parking4 + 0.6 + 0.17 + k * ((2 * Math.PI) / 9);
    if (t0 < colline - 0.2) h("chaine", t0, 0.12, { duck: 0.7, duree: 0.35 });
  }
  h("devale", e.pousse4 + 0.15, 0.36, { duck: 0.5 });
  roule("roulettes", froide, e.enferme4 + 0.15, 0.24);
  roule("roulettes", e.enferme4 + 0.15, e.enferme4 + 1.2, 0.2);
  h("froide", e.froide4 - 0.35, 0.36, { duck: 0.5 });
  h("portes", e.portes4 - 0.08, 0.3, { duck: 0.55 });
  h("grince-a", e.portes4 + 0.25, 0.24, { duck: 0.55 });
  roule("roulettes-bitume", e.portes4 + 0.45, e.portes4 + 1.5, 0.22);
  pas(matin + 0.1, e.portes4 - 0.25, 0.48, 0.09);
  // ---------------------------------------------------------------- S5 : il lui cogne les talons ; le soir, il le pousse jusqu'à la caisse 7
  roule("roulettes", s(4) + 0.1, soir, 0.24);
  pas(s(4) + 0.1, soir - 0.1, 0.36, 0.1);
  h("choc", e.cognait5 + 0.03, 0.34, { duck: 0.5 });
  h("choc", e.talons5 + 0.2, 0.36, { duck: 0.5 });
  roule("roulettes", soir, e.caisse5 + 0.55, 0.3, [[soir, 0], [soir + 0.2, 0.7], [e.caisse5, 1], [e.caisse5 + 0.55, 0]]);
  pas(soir + 0.1, e.caisse5 + 0.5, 0.27, 0.11);
  h("grince-b", e.rayon5 - 0.2, 0.2, { duck: 0.6 });
  h("grince-a", e.rayon5b - 0.1, 0.2, { duck: 0.6 });
  h("choc", e.caisse5 + 0.53, 0.22, { duck: 0.55 });
  h("bip", e.seule5 + 0.4, 0.14, { duck: 0.7 });
  // ---------------------------------------------------------------- S6 : la caissière ; le cœur ; la main sur la poignée
  H(NUM("swell-grave"), e.vu6 - 0.9, 0.22, { duck: 0.55 });
  h("coeur", e.vu6 + 0.05, 0.3, { duck: 0.6 });
  h("coeur", e.vu6 + 0.95, 0.26, { duck: 0.6 });
  pas(e.vu6 + 1.0, e.main6 + 0.15, 0.34, 0.08);
  h("coeur", e.poignee6 - 0.05, 0.3, { duck: 0.6 });
  h("coeur", e.poignee6 + 0.85, 0.24, { duck: 0.6 });
  h("grince-b", e.main6 + 0.25, 0.12, { duck: 0.7 });
  // ---------------------------------------------------------------- S7 : le souvenir (sépia)
  h("souvenir", flash - 0.5, 0.26, { duck: 0.6 });
  pas(flash + 0.2, e.mere7 + 0.5, 0.5, 0.08);
  h("ding", flash + 0.9, 0.12, { duck: 0.7 });
  pas(e.entree7 + 0.15, present - 0.2, 0.5, 0.08);
  H(NUM("souffle"), present - 0.25, 0.22, { duck: 0.55 });
  h("coeur", e.ce7 + 0.1, 0.22, { duck: 0.6 });
  // ---------------------------------------------------------------- S8 : les années (bips, carillon), la caisse 7
  pas(s(7) + 0.35, cut(d, 7, 8) - 0.2, 0.46, 0.08);
  h("ding", annees + 0.15, 0.13, { duck: 0.7 });
  h("bip", cut(d, 7, 20) + 0.2, 0.1, { duck: 0.7 });
  h("bip", cut(d, 7, 25) + 0.3, 0.1, { duck: 0.7 });
  // ---------------------------------------------------------------- S9 : sa main à côté de la sienne ; le caddie s'arrête, pour la première fois
  h("grince-a", e.main9 - 0.1, 0.12, { duck: 0.7 });
  h("grince-b", e.arrete9 - 0.45, 0.14, { duck: 0.7 });
  H(NUM("souffle"), e.arrete9 - 0.1, 0.16, { duck: 0.6 });
  return valides(c.sons);
}
