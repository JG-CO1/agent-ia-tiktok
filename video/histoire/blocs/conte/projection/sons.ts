/**
 * « L'écran garde un spectateur » (projection) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), discrète : nappe mineure,
 * basse sourde au début, arpège dans le couloir, TENSION quand la lumière s'éteint et que le faisceau approche (S5–S6), cordes pour le souvenir du 12 mars,
 * puis nappe majeure et thème, doux, pour la main contre l'image et la sortie (S8–S9).
 * Bruitages synthétisés (video/public/sfx/projection/, src/audio/synth-projection.ts ; aucune voix) calés sur les MOTS (jamais de temps fixe) :
 * ronron et cliquetis du projecteur, aspiration lumineuse, assise qui claque, pop-corn, pas sur la moquette, marches de l'escalier, porte capitonnée,
 * registre, page, plume, extinction des lumières, onde de la paume, rumeur de la rue.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NUM, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, P_, t } from "./histoire";

const O = (n: string) => `sfx/projection/${n}.wav`;

export function sonsProjection(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = P_({ data });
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
  const s = (k: number) => t(d, k, 0) - 0.15;
  /** Pas réguliers de t0 à t1. */
  const pas = (t0: number, t1: number, ecart: number, vol: number, nom: "pas" | "marche" = "pas") => {
    let i = 0;
    for (let x = t0; x < t1; x += ecart, i++) h(`${nom}-${i % 2 ? "b" : "a"}`, x, vol * (0.85 + 0.15 * (i % 3) / 2));
  };

  // ---------------------------------------------------------------- Musique (discrète)
  const NIV: Pt[] = [[0, 0.32]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  M("pad", 0.9, [[0, 0], [0.8, 0.45], [s(4) - 0.2, 0.45], [s(4) + 0.6, 0.3], [s(7) - 0.5, 0.3], [s(7) + 0.5, 0]]);
  M("basse", 0.8, [[0, 0], [0.6, 0.35], [s(2) - 0.4, 0.35], [s(2), 0]]);
  M("arpege", 0.75, [[s(3), 0], [s(3) + 0.4, 0.35], [s(4) - 0.4, 0.35], [s(4), 0]]);
  M("tension", 0.8, [[e.eteint - 0.2, 0], [e.faisceau, 0.3], [e.approche, 0.6], [s(5) + 0.4, 0.65], [e.enfant6, 0.7], [s(6) + 0.3, 0.2], [e.ceSoir - 0.2, 0]]);
  M("cordes", 0.8, [[e.ceSoir - 0.4, 0], [e.ceSoir + 0.4, 0.45], [e.pris, 0.55], [s(7) - 0.4, 0.45], [s(7) + 0.4, 0]]);
  M("pad-majeur", 0.85, [[s(7), 0], [s(7) + 0.8, 0.3], [e.leveMain, 0.35], [e.paume, 0.55], [e.pour, 0.5], [fin - 0.6, 0.4], [fin, 0.15]]);
  M("theme", 0.75, [[e.pour, 0], [e.pour + 0.8, 0.35], [fin - 0.6, 0.35], [fin, 0.1]]);

  // ---------------------------------------------------------------- Ambiances
  // le projecteur : en salle (sourd), fort dans la cabine ; muet dans la rue et le couloir
  const proj: Pt[] = [
    [0, 0.22], [s(2) - 0.1, 0.22], [s(2), 0], [s(4), 0], [s(4) + 0.3, 0.12], [e.eteint, 0.25], [s(5), 0.25], [s(5) + 0.2, 0.7], [e.ceSoir - 0.1, 0.7], [e.ceSoir + 0.1, 0.25],
    [e.reste - 0.1, 0.25], [e.reste + 0.1, 0.6], [s(7) - 0.1, 0.6], [s(7) + 0.1, 0.22], [e.et - 0.4, 0.22], [e.et - 0.1, 0],
  ];
  c.piste(O("projecteur"), 0.45, 0.45, (x) => lire(proj, x), { periode: duree(O("projecteur")) - 0.02 });
  c.piste(O("rue"), 0.5, 0.5, (x) => lire([[s(2), 0], [s(2) + 0.3, 0.45], [e.on - 0.5, 0.45], [e.on - 0.2, 0.1], [s(3), 0], [e.et - 0.6, 0], [e.et - 0.2, 0.45], [fin - 0.4, 0.4], [fin, 0]], x), { periode: duree(O("rue")) - 0.02 });
  c.piste(NUM("murmure"), 0.3, 0.6, (x) => lire([[0, 0.25], [e.vide - 0.1, 0.25], [e.vide + 0.2, 0], [s(4), 0], [s(4) + 0.4, 0.2], [e.eteint, 0.2], [e.eteint + 0.4, 0]], x), { periode: duree(NUM("murmure")) - 0.02 });

  // ---------------------------------------------------------------- 1 L'écran garde un spectateur
  h("aspire", e.viseDame - 0.15, 0.32, { duck: 0.3 });
  h("aspire", e.dissDame[0] - 0.1, 0.4, { duck: 0.3 });
  h("claque", e.vide + 0.02, 0.55);
  h("popcorn", e.vide + 0.03, 0.45);
  h("apparait", e.retrouve - 0.05, 0.38, { duck: 0.3 });
  // ---------------------------------------------------------------- 2 La semaine dernière
  h("apparait", e.ado - 0.05, 0.25, { duck: 0.4 });
  h("fuite", e.personne + 0.05, 0.38, { duck: 0.4 });
  // ---------------------------------------------------------------- 3 Je reviens pour mon père
  pas(s(2) + 0.1, e.pere3 - 0.1, 0.5, 0.3);
  // ---------------------------------------------------------------- 4 Le couloir des affiches
  pas(s(3) + 0.1, s(4) - 0.2, 0.7, 0.22);
  // ---------------------------------------------------------------- 5 Rang F
  pas(s(4) + 0.05, e.assois - 0.3, 0.45, 0.26);
  h("grince", e.assois + 0.1, 0.4);
  h("extinction", e.eteint - 0.08, 0.45);
  h("aspire", e.faisceau - 0.1, 0.3, { duck: 0.4 });
  // ---------------------------------------------------------------- 6 La cabine
  pas(s(5) + 0.05, e.cabine + 0.1, 0.21, 0.35, "marche");
  h("porte", e.cabine + 0.05, 0.45);
  h("registre", e.ouvre + 0.02, 0.5);
  h("page", e.seance - 0.35, 0.3, { duck: 0.5 });
  // ---------------------------------------------------------------- 7 Remplacé par : son père
  h("plume", e.remplace - 0.15, 0.32, { duck: 0.3 });
  h("aspire", e.ceSoir - 0.1, 0.32, { duck: 0.4 });
  h("grince", e.leve, 0.3, { duck: 0.4 });
  pas(e.marche7, e.pris, 0.42, 0.22);
  h("aspire", e.pris - 0.25, 0.45, { duck: 0.3 });
  h("apparait", e.place7 + 0.35, 0.4, { duck: 0.3 });
  // ---------------------------------------------------------------- 8 Le retour en salle
  pas(s(7) + 0.05, e.revient, 0.55, 0.22);
  h("aspire", e.revient - 0.15, 0.32, { duck: 0.4 });
  pas(e.lum8 + 0.25, e.pose + 0.4, 0.2, 0.28);
  h("onde", e.paume + 0.02, 0.45, { duck: 0.2 });
  h("onde", e.mienne, 0.3, { duck: 0.3 });
  // ---------------------------------------------------------------- 9 Vis.
  pas(e.pour + 1.5, e.et - 0.6, 0.48, 0.22);
  h("porte", e.et - 0.75, 0.3, { duck: 0.5 });
  return valides(c.sons);
}
