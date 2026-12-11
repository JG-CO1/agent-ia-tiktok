/**
 * « Règle n°8 » (nuages) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), très discrète et toujours baissée sous la voix :
 * coussin mineur et « ticks » sous la pluie de la ville, tension sourde quand le nuage noir grossit, arpège mineur pendant la course, cordes mineures au jardin,
 * coussin + cordes majeurs à l'éclat en soleil.
 * Bruitages synthétisés (video/public/sfx/nuages/, src/audio/synth-nuages.ts ; aucune voix) calés sur les MOTS réels (jamais de temps fixe) : averse d'objets
 * (boucle) dans la rue, pains qui rebondissent sur la toque, parapluies qui s'ouvrent, pas sur pavés mouillés, grondement très grave, vent et rivière,
 * pluie de papiers, bocaux qui tintent, « toc » à la porte, porte qui s'ouvre, fissures et carillon montant de l'éclat.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, HABITANTS, N, bonk, t } from "./histoire";

const O = (n: string) => `sfx/nuages/${n}.wav`;
const PLAFOND: Record<string, number> = { [O("eclat")]: 0.5, [O("grondement")]: 0.55, [O("porte")]: 0.4, [O("parapluie")]: 0.35 };

export function sonsNuages(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const s = (k: number) => t(d, k, 0) - 0.19;

  // ---------------------------------------------------------------- Musique (très discrète)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  M("pad", 0.9, [[0, 0], [0.8, 0.45], [s(4) - 0.2, 0.45], [s(4) + 0.5, 0.3], [s(6), 0.4], [s(8) + 2, 0.4], [e.audessus, 0.2], [e.eclate, 0]]);
  M("ticks", 0.7, [[0, 0], [0.5, 0.3], [s(2), 0.3], [s(2) + 0.4, 0], [s(7), 0], [s(7) + 0.4, 0.25], [s(8) - 0.3, 0.25], [s(8), 0]]);
  M("tension", 0.75, [[e.grossit - 0.2, 0], [e.grossit + 0.6, 0.35], [e.silencieux, 0.5], [s(3) - 0.2, 0.3], [s(3) + 0.5, 0]]);
  M("arpege", 0.8, [[e.suis - 0.3, 0], [e.suis, 0.5], [s(5) - 0.4, 0.55], [s(5) + 0.4, 0]]);
  M("cordes", 0.8, [[s(5), 0], [s(5) + 0.8, 0.45], [s(7) - 0.4, 0.5], [s(7) + 0.6, 0.15], [s(8), 0.25], [e.pardon, 0.3], [e.eclate - 0.1, 0]]);
  M("pad-majeur", 0.9, [[e.eclate - 0.1, 0], [e.eclate + 0.4, 0.55], [fin - 0.6, 0.5], [fin, 0.2]]);
  M("cordes-majeur", 0.85, [[e.eclate, 0], [e.eclate + 0.8, 0.45], [fin - 0.6, 0.4], [fin, 0.1]]);

  // ---------------------------------------------------------------- Ambiances (boucles)
  c.piste(O("averse"), 0.5, 0.45, (x) => lire([[0, 0.3], [0.4, 0.42], [s(4) + 4.4, 0.42], [s(4) + 5.2, 0]], x), { periode: duree(O("averse")) - 0.02 });
  c.piste(O("vent"), 0.4, 0.4, (x) => lire([[0, 0.25], [s(2), 0.3], [e.suis, 0.45], [s(5) + 1, 0.4], [s(7), 0.2], [s(7) + 0.3, 0], [s(8) - 0.1, 0], [s(8) + 0.3, 0.25], [e.eclate, 0.2], [e.eclate + 1, 0]], x), { periode: duree(O("vent")) - 0.02 });
  c.piste(O("riviere"), 0.45, 0.2, (x) => lire([[e.rues, 0], [e.pont - 0.1, 0.55], [e.colline - 0.1, 0.45], [e.colline + 0.4, 0]], x), { periode: duree(O("riviere")) - 0.02 });

  // ---------------------------------------------------------------- 1 La règle : pas du narrateur, objets sur les parapluies
  for (let k = 0; k < 9; k++) H(k % 2 ? "pas-b" : "pas-a", 0.15 + k * 0.6, 0.18);
  H("toile-0", 3.75, 0.4);
  H("toile-1", 4.05, 0.35);
  H("papier", 4.4, 0.3);
  // ---------------------------------------------------------------- 2 Les nuages des autres
  const boul = HABITANTS.find((h) => h.id === "boulanger")!;
  let dernier = -1;
  for (let x = e.s2 - 0.2; x < e.voisine - 0.1; x += 1 / 30) {
    const k = bonk(d, boul, x);
    if (k > 0.95 && x - dernier > 0.25) {
      H("pain", x - 0.02, 0.5);
      dernier = x;
    }
  }
  H("papier", e.lettres + 0.05, 0.35);
  H("papier", e.lettres + 0.5, 0.3);
  H("toile-2", e.lettres + 0.25, 0.3);
  H("bonbon", e.bonbons + 0.05, 0.4);
  H("bonbon", e.bonbons + 0.28, 0.35);
  H("bonbon", e.bonbons + 0.6, 0.3);
  for (let i = 0; i < 3; i++) H("parapluie", e.ici + 0.15 + i * 0.55 + 0.33, 0.3);
  // ---------------------------------------------------------------- 3 Mon nuage : grondement très grave (jamais de pluie)
  H("grondement", e.grossit - 0.1, 0.5, { duck: 0.3 });
  H("grondement", e.noir - 0.2, 0.45, { duck: 0.3 });
  for (let k = 0; k < 8; k++) H(k % 2 ? "pas-b" : "pas-a", e.s3 + 0.2 + k * 0.62, 0.16);
  // ---------------------------------------------------------------- 4 L'avertissement
  H("pas-a", e.s4 + 0.1, 0.2);
  H("pas-b", e.s4 + 0.5, 0.18);
  // ---------------------------------------------------------------- 5 La traînée, la course
  H("grondement", e.etire - 0.1, 0.4, { duck: 0.3 });
  for (let x = e.suis + 0.1; x < e.s6 - 0.3; x += 0.27) H(Math.round(x * 10) % 2 ? "pas-b" : "pas-a", x, 0.22);
  // ---------------------------------------------------------------- 6-7 Le jardin, la pluie de papiers
  for (let k = 0; k < 10; k++) H("papier", e.jardin + 0.2 + k * 0.45, 0.16 + 0.04 * (k % 3));
  for (let k = 0; k < 4; k++) H(k % 2 ? "pas-b" : "pas-a", e.jardin + 0.1 + k * 0.55, 0.14);
  H("papier", e.papiers + 0.05, 0.4);
  H("papier", e.pardon7 - 0.25, 0.35);
  // ---------------------------------------------------------------- 8 Les bocaux
  H("bocal", e.centaines + 0.1, 0.25);
  H("bocal-b", e.ranges + 0.35, 0.35);
  H("bocal", e.date + 0.1, 0.2);
  H("papier", e.matin + 0.1, 0.3);
  // ---------------------------------------------------------------- 9 Le soleil
  for (let k = 0; k < 3; k++) H("toc", e.frappe + 0.02 + k * 0.17, 0.5 - k * 0.05);
  H("porte", e.ouvre - 0.08, 0.38, { duck: 0.3 });
  H("fissures", e.eclate - 1.55, 0.35, { duck: 0.3 });
  H("eclat", e.eclate - 0.04, 0.5, { duck: 0.25 });
  H("scintille", e.regle9 - 0.1, 0.3, { duck: 0.5 });
  return valides(c.sons);
}
