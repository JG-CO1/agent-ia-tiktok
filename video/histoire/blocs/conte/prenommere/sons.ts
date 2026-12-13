/**
 * « Règle n°10 » (prenommere) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), discrète et toujours baissée sous la
 * voix : mélancolique (nappe mineure, arpège léger, cordes) du coucher de soleil jusqu'au pont, tension sourde la nuit, puis CHAUDE (cordes et nappe
 * majeures) à partir du prénom « Rose » et de la cascade de fenêtres, le thème sur les soirs du perron. Un coussin continu : jamais de silence.
 * Bruitages synthétisés (video/public/sfx/prenommere/, src/audio/synth-prenommere.ts ; aucune voix intelligible) calés sur les MOTS réels :
 * cloche du soir au coucher du soleil, grillons, rumeur du café, deux « toc » sur le cœur, chuchotement de la bibliothèque, tiroirs et papiers,
 * pas qui courent, rivière sous le pont, vent, « clic » chauds en série pendant la cascade avec la montée, scintillement du fondu âgée → jeune,
 * porte qui grince et petit gazouillis de bébé dans le souvenir.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, N, cascade } from "./histoire";

const O = (n: string) => `sfx/prenommere/${n}.wav`;
const PLAFOND: Record<string, number> = { [O("cloche")]: 0.4, [O("montee")]: 0.45, [O("grince")]: 0.35, [O("bebe")]: 0.2 };

export function sonsPrenommere(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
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

  // ---------------------------------------------------------------- Musique (discrète)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  // coussin continu : nappe mineure jusqu'au prénom, nappe majeure ensuite (fondu croisé, jamais de trou)
  c.piste(STEM("pad"), 0.85, 0.6, (x) => lire([[0, 0.6], [e.rose - 0.2, 0.66], [e.toutes + 0.6, 0]], x));
  c.piste(STEM("pad-majeur"), 0.85, 0.6, (x) => lire([[e.rose - 0.4, 0], [e.toutes + 0.6, 0.7], [fin - 0.6, 0.75], [fin, 0.3]], x));
  M("arpege", 0.65, [[0, 0], [0.5, 0.32], [e.s3 - 0.3, 0.3], [e.s3 + 0.4, 0.12], [e.s5 - 0.2, 0.1], [e.s5 + 0.3, 0]]);
  M("cordes", 0.8, [[e.s3 - 0.5, 0], [e.s3 + 0.6, 0.3], [e.s4, 0.38], [e.s5, 0.4], [e.qui2, 0.45], [e.rose, 0.3], [e.toutes + 0.4, 0]]);
  M("sourd", 0.6, [[e.s5 - 0.3, 0], [e.s5 + 0.4, 0.3], [e.qui2, 0.3], [e.rose, 0]]);
  M("tension", 0.55, [[e.s5 - 0.2, 0], [e.s5 + 0.6, 0.3], [e.qui2 + 0.4, 0.35], [e.dis, 0.2], [e.rose, 0]]);
  M("cordes-majeur", 0.8, [[e.rose - 0.1, 0], [e.toutes + 0.4, 0.5], [e.s8, 0.45], [e.s9, 0.4], [fin - 0.6, 0.45], [fin, 0.15]]);
  M("arpege-majeur", 0.6, [[e.s7 - 0.3, 0], [e.s7 + 0.6, 0.2], [e.s8, 0.15], [e.s9 + 0.5, 0.3], [fin - 0.5, 0.3], [fin, 0]]);
  M("theme", 0.6, [[e.s9 - 0.2, 0], [e.s9 + 1.0, 0.28], [e.deviens, 0.2], [fin - 0.5, 0.3], [fin, 0.1]]);

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("vent", 0.3, 0.3, [[0, 0.25], [e.s2, 0.15], [e.s3 - 0.2, 0.1], [e.s3, 0], [e.s5 - 0.1, 0], [e.s5 + 0.3, 0.25], [e.s9, 0.12], [e.toi, 0.2], [fin, 0.2]]);
  boucle("grillons", 0.35, 0.3, [[e.soleil + 0.8, 0], [e.soleil + 2, 0.22], [e.s3 - 0.1, 0.25], [e.s3, 0], [e.s5 - 0.1, 0], [e.s5 + 0.3, 0.25], [e.s9, 0.3], [fin, 0.25]]);
  boucle("cafe", 0.4, 0.3, [[e.soleil + 0.6, 0], [e.soleil + 1.4, 0.18], [e.s2, 0.22], [e.soir2, 0.35], [e.coeur + 0.6, 0.3], [e.s3, 0]]);
  boucle("riviere", 0.4, 0.3, [[0, 0.12], [e.s2 - 0.1, 0.12], [e.s2 + 0.2, 0.3], [e.soir2, 0.1], [e.s3, 0], [e.retrouve, 0], [e.pont5, 0.32], [e.fbDebut - 0.1, 0.3], [e.fbDebut, 0], [e.s8 - 0.1, 0], [e.s8, 0.3], [e.s9, 0], [e.toi, 0], [e.toi + 0.6, 0.18], [fin, 0.15]]);

  // ---------------------------------------------------------------- 1 La règle : la cloche du soir, l'ado qui court
  H("cloche", e.soleil + 0.05, 0.4, { duck: 0.5 });
  H("cloche", e.soleil + 2.4, 0.26, { duck: 0.5 });
  for (let k = 0; k < 9; k++) H(k % 2 ? "course-b" : "course-a", e.sinon - 2.0 + k * 0.22, 0.1);
  // ---------------------------------------------------------------- 2 Les surnoms : les pas de Sacha sur le pont, les deux « toc » sur le cœur
  for (let k = 0; k < 8; k++) H(k % 2 ? "pas-b" : "pas-a", e.s2 + 0.1 + k * 0.42, 0.09);
  H("toc-0", e.deux - 0.03, 0.4, { duck: 0.5 });
  H("toc-1", e.fois - 0.03, 0.4, { duck: 0.5 });
  // ---------------------------------------------------------------- 3 La bibliothèque : le chuchotement
  H("chuchote", e.murmure - 0.15, 0.28, { duck: 0.4 });
  H("chuchote", e.si - 0.1, 0.18, { duck: 0.4, duree: Math.max(0.3, e.revient + 0.5 - e.si) });
  // ---------------------------------------------------------------- 4 La maison : tiroirs et papiers
  for (let i = 0; i < 4; i++) H(`tiroir-${i % 2}`, e.soir4 - 0.3 + i * 0.45, 0.3);
  H("papier", e.soir4, 0.28);
  H("papier", e.soir4 + 1.1, 0.2);
  // ---------------------------------------------------------------- 5 Le pont : il court
  for (let k = 0; k < 11; k++) H(k % 2 ? "course-b" : "course-a", e.retrouve - 0.2 + k * 0.2, 0.18);
  for (let k = 0; k < 6; k++) H(k % 2 ? "pas-b" : "pas-a", e.retrouve + 2.1 + k * 0.45, 0.1);
  // ---------------------------------------------------------------- 6 Rose : la cascade de fenêtres
  H("montee", e.toutes - 0.25, 0.42, { duck: 0.3 });
  cascade(d).forEach((t0, i) => H(`clic-${i % 3}`, t0, 0.2 - 0.004 * i, { duck: 0.25 }));
  // ---------------------------------------------------------------- 7 Le secret : le fondu lumineux, la porte, le bébé
  H("scintille", e.vingt - 0.75, 0.32, { duck: 0.35 });
  for (let k = 0; k < 6; k++) H(k % 2 ? "pas-b" : "pas-a", e.fbDebut + 0.2 + k * 0.32, 0.08);
  H("grince", e.porte + 0.15, 0.32, { duck: 0.35 });
  H("bebe", e.eleve + 0.55, 0.16, { duck: 0.3 });
  return valides(c.sons);
}
