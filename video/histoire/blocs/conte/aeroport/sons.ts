/**
 * « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) — bande son. Musique ORIGINALE « Numbers »
 * (stems de src/audio/synth-numbers.ts), discrète : nappe mineure et basse sourde (S1–S4), cordes pour le souvenir (S5), TENSION quand il répond et
 * que les lumières meurent (S6–S7), nappe majeure, cordes majeures et thème, doux, pour le manteau, la cabine et le message (S8–S10).
 * Bruitages synthétisés (video/public/sfx/aeroport/, src/audio/synth-aeroport.ts ; aucune voix) calés sur les MOTS (jamais de temps fixe) :
 * ambiance de hall, carillon à trois notes avant chaque annonce + grésillement, roulettes de valise, réacteurs au loin, bips des portiques,
 * « clac » d'extinction en cascade (un par rangée), rallumage, sanglot très doux, pas, vibration du téléphone, décollage final.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NUM, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { A_, E, carillons, cut, extinction, tOff, tOn } from "./histoire";
import { RANGS_T2 } from "./monde";

const O = (n: string) => `sfx/aeroport/${n}.wav`;

export function sonsAeroport(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = A_({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const x = extinction(d);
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
  const p0 = s(4); // souvenir
  const p1 = s(5);
  const noir0 = x.o1 - 0.6;
  const noir1 = x.r0 + 0.2;

  // ---------------------------------------------------------------- Musique (discrète)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (u) => lire(pts, u), { niveau: NIV });
  M("pad", 0.9, [[0, 0], [0.8, 0.32], [p0 - 0.3, 0.38], [p0 + 0.4, 0.15], [p1 - 0.3, 0.15], [p1 + 0.5, 0.25], [e.lumieres6, 0.2], [x.o1, 0]]);
  M("basse", 0.8, [[0, 0], [0.6, 0.3], [e.passager - 0.3, 0.3], [e.passager, 0.42], [s(3), 0.35], [p0, 0.05], [p1, 0.2], [x.o1, 0.3], [s(7), 0.15], [s(8), 0]]);
  M("ticks", 0.55, [[e.s3, 0], [e.s3 + 0.5, 0.2], [e.net - 0.1, 0.2], [e.net, 0]]);
  M("cordes", 0.8, [[p0 - 0.3, 0], [p0 + 0.6, 0.42], [p1 - 0.4, 0.38], [p1 + 0.5, 0]]);
  M("tension", 0.85, [[e.reponds - 0.4, 0], [e.oui, 0.3], [e.lumieres6, 0.45], [x.o1, 0.6], [e.date, 0.55], [e.pleure, 0.4], [e.mon7, 0.25], [s(7) + 0.2, 0]]);
  M("pad-majeur", 0.85, [[e.mon7 - 0.4, 0], [s(7), 0.3], [e.main8, 0.35], [e.maman8, 0.45], [e.reviennent, 0.4], [fin - 0.6, 0.4], [fin, 0.12]]);
  M("cordes-majeur", 0.8, [[e.main8 - 0.3, 0], [e.ramene8, 0.3], [e.maman8, 0.45], [e.disparu, 0.3], [e.maman9, 0.42], [fin - 0.6, 0.35], [fin, 0.1]]);
  M("theme", 0.75, [[e.maman9 - 0.5, 0], [e.maman9 + 0.6, 0.32], [fin - 0.6, 0.32], [fin, 0.1]]);

  // ---------------------------------------------------------------- Ambiances (coussin continu)
  const hall: Pt[] = [[0, 0.55], [p0 - 0.05, 0.55], [p0, 0.22], [p1 - 0.05, 0.22], [p1, 0.55], [x.o0, 0.5], [x.o1, 0], [noir1, 0], [noir1 + 0.3, 0.5], [fin - 0.5, 0.45], [fin, 0]];
  c.piste(O("hall"), 0.6, 0.5, (u) => lire(hall, u), { periode: duree(O("hall")) - 0.02 });
  c.piste(O("reacteur"), 0.4, 0.7, (u) => lire([[0, 0.35], [p0, 0.35], [p0 + 0.05, 0.1], [p1, 0.1], [p1 + 0.3, 0.3], [x.o1, 0.12], [noir1, 0.12], [noir1 + 0.5, 0.3], [fin, 0.3]], u), { periode: duree(O("reacteur")) - 0.02 });
  // dans le noir : un souffle grave tient la tension (jamais de silence complet)
  c.piste(NUM("vent"), 0.35, 0.5, (u) => lire([[noir0 - 0.4, 0], [x.o1, 0.3], [noir1, 0.3], [noir1 + 0.6, 0]], u), { periode: duree(NUM("vent")) - 0.02 });

  // ---------------------------------------------------------------- Annonces : carillon + grésillement
  const car = carillons(d);
  car.forEach((t0, i) => {
    h("carillon", t0 - 0.05, i === 0 ? 0.22 : 0.42, { duck: 0.45 });
    if (i > 0) h("gresille", t0 + 1.05, 0.2, { duck: 0.5 });
  });
  // ---------------------------------------------------------------- 1–2 Le hall, le comptoir
  h("roulettes", 0.2, 0.22);
  h("roulettes", 2.5, 0.2);
  h("roulettes", 4.8, 0.2, { duree: Math.max(0.3, e.je2 - 0.4 - 4.8) });
  h("decollage", 3.0, 0.18, { duck: 0.5 });
  // ---------------------------------------------------------------- 3 Portiques, couloir, terminal 2
  h("bip", e.s3 + 0.55, 0.3, { duck: 0.5 });
  h("roulettes", e.leo3 + 1.2, 0.18);
  h("roulettes", e.autour + 0.1, 0.18);
  // ---------------------------------------------------------------- 4 Il s'arrête net
  h("roulettes", e.s4 - 0.1, 0.18, { duree: Math.max(0.3, e.net - e.s4) });
  H(NUM("coup-basse"), e.net, 0.4, { duck: 0.4 });
  // ---------------------------------------------------------------- 5 Le souvenir : les petits pas de l'enfant
  pas(p0 + 0.3, e.toute - 0.2, 0.36, 0.12);
  pas(e.homme5 + 0.05, p1 - 0.2, 0.46, 0.16);
  // ---------------------------------------------------------------- 6 Les lumières s'éteignent, rangée par rangée
  const off = RANGS_T2.map((u) => tOff(d, u)).sort((a, b) => a - b);
  off.forEach((t0, i) => h("clac", t0, 0.28 + 0.02 * Math.min(i, 6), { duck: 0.6 }));
  H(NUM("swell-grave"), x.o1 - 0.2, 0.35, { duck: 0.5 });
  // ---------------------------------------------------------------- 7 Porte sept
  pas(s(6) + 0.1, e.date + 0.05, 0.5, 0.18);
  h("sanglot", e.pleure - 0.05, 0.16, { duck: 0.5 });
  h("sanglot", e.avion7 + 0.4, 0.12, { duck: 0.5 });
  pas(e.main7 - 0.6, e.mon7 - 0.1, 0.5, 0.16);
  // ---------------------------------------------------------------- 8 Le manteau, l'allée, la cabine
  pas(cut(d, 7, 15) + 0.1, cut(d, 7, 24) - 0.1, 0.48, 0.16);
  pas(cut(d, 7, 24) + 0.1, e.maman8 - 0.15, 0.48, 0.15);
  h("sanglot", e.pleurant + 0.05, 0.12, { duck: 0.5 });
  pas(e.pleurant + 0.3, s(8) - 0.1, 0.22, 0.13);
  // ---------------------------------------------------------------- 9 Les lumières reviennent, le téléphone
  const on = [100, 82, 64].map((u) => tOn(d, u));
  on.forEach((t0, i) => h("rallume", t0, 0.3 - 0.06 * i, { duck: 0.5 }));
  h("vibre", e.vibre - 0.1, 0.4, { duck: 0.5 });
  // ---------------------------------------------------------------- 10 Le décollage
  h("decollage", e.s10 - 0.5, 0.32, { duck: 0.5, fade: 0.8 });
  return valides(c.sons);
}
