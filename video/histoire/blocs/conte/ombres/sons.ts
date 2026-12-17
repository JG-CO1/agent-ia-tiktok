/**
 * « Règle n°12 » (ombres) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), discrète et toujours baissée sous
 * la voix : curieuse (nappe et arpège majeurs, tic-tac) au soleil rasant des scènes 1-2 ; inquiète (nappe mineure, cordes) au quai du soir ;
 * pressante (tension, arpège rapide, grave sourd) de la laisse qui casse à la vitrine ; suspendue (nappe seule) à la porte ; tendre et ample
 * (cordes majeures, thème) du souvenir jusqu'à la fin. Un coussin continu : jamais de silence.
 * Bruitages synthétisés (video/public/sfx/ombres/, src/audio/synth-ombres.ts ; aucune voix intelligible ; doux, jamais effrayants) calés sur
 * les MOTS réels : petits « grrr » des ombres qui tirent, frottements soyeux, CLAQUEMENT de la laisse qui casse, « fwish » de l'ombre qui
 * change de surface (toits, eau, vitre), pas de course, deux battements de cœur feutrés à la vitrine, souffle doré quand l'ombre trouve sa
 * place et quand elle est donnée, nœud de la laisse renouée, cloche de la place ; boucles de vent sur le canal, clapotis, fanfare et rumeur
 * de la fête.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, N } from "./histoire";

const O = (n: string) => `sfx/ombres/${n}.wav`;
const PLAFOND: Record<string, number> = { [O("claque")]: 0.45, [O("cloche")]: 0.35, [O("souffle-dore")]: 0.45, [O("coeur")]: 0.4, [O("course")]: 0.32 };

export function sonsOmbres(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.5), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };

  // ---------------------------------------------------------------- Musique (discrète)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  // coussin continu : nappe majeure (soleil), mineure (le quai du soir, la poursuite), majeure de nouveau dès le souvenir
  c.piste(STEM("pad-majeur"), 0.85, 0.6, (x) => lire([[0, 0.5], [e.s3 - 0.4, 0.5], [e.s3 + 0.8, 0], [e.s7 - 0.5, 0], [e.s7 + 0.8, 0.62], [fin - 0.6, 0.66], [fin, 0.3]], x));
  c.piste(STEM("pad"), 0.85, 0.6, (x) => lire([[e.s3 - 0.6, 0], [e.s3 + 0.5, 0.55], [e.s6, 0.55], [e.s7 + 0.6, 0]], x));
  M("arpege-majeur", 0.6, [[0, 0.16], [0.6, 0.26], [e.s2, 0.26], [e.s3 - 0.2, 0.2], [e.s3 + 0.5, 0]]);
  M("ticks", 0.5, [[0, 0], [0.4, 0.14], [e.s2, 0.18], [e.s3, 0]]);
  M("cordes", 0.8, [[e.s3 - 0.2, 0], [e.s3 + 0.8, 0.3], [e.s4, 0.26], [e.dernier, 0.2], [e.casse, 0]]);
  M("tension", 0.55, [[e.dernier - 0.4, 0], [e.casse, 0.26], [e.s5, 0.32], [e.vitrineP, 0.3], [e.cheveuxP, 0.12], [e.s6, 0]]);
  M("arpege-rapide", 0.5, [[e.casse - 0.1, 0], [e.file, 0.22], [e.s5, 0.28], [e.vitrineP + 0.6, 0.16], [e.cheveuxP, 0]]);
  M("sourd", 0.6, [[e.casse - 0.2, 0], [e.casse + 0.4, 0.22], [e.vitrine, 0.26], [e.s6, 0.2], [e.s7, 0]]);
  M("cordes-majeur", 0.8, [[e.s7 - 0.3, 0], [e.s7 + 0.8, 0.36], [e.donne, 0.48], [e.s8, 0.46], [e.s9, 0.36], [fin - 0.6, 0.42], [fin, 0.15]]);
  M("theme", 0.6, [[e.alorsP - 0.2, 0], [e.donne, 0.26], [e.s8, 0.3], [e.s9, 0.2], [fin - 0.5, 0.28], [fin, 0.1]]);
  M("arpege-majeur", 0.6, [[e.marcheP - 0.4, 0], [e.marcheP + 0.6, 0.22], [e.s9, 0.18], [fin - 0.5, 0.22], [fin, 0]]);

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("vent-canal", 0.35, 0.3, [[0, 0.12], [e.s4, 0.1], [e.s5, 0.18], [e.s7 - 0.1, 0.14], [e.s7, 0], [e.depuisP - 0.05, 0], [e.depuisP + 0.4, 0.14], [fin, 0.12]]);
  boucle("clapotis", 0.35, 0.3, [[0, 0.1], [e.une, 0.18], [e.s2 + 0.5, 0.1], [e.s3, 0.16], [e.s4, 0.04], [e.s5, 0.06], [e.canalP, 0.24], [e.vitrineP + 0.6, 0.1], [e.s7 - 0.1, 0.1], [e.s7, 0], [e.depuisP - 0.05, 0], [e.depuisP + 0.4, 0.12], [fin, 0.12]]);
  boucle("foule", 0.4, 0.35, [[0, 0.12], [e.s2, 0.1], [e.s3, 0.06], [e.s4 - 0.1, 0.06], [e.s4 + 0.3, 0.24], [e.dernier, 0.18], [e.casse, 0.1], [e.s5, 0], [fin, 0]]);
  boucle("fanfare", 0.4, 0.4, [[e.s4 - 0.1, 0], [e.s4 + 0.4, 0.26], [e.dernier, 0.2], [e.casse + 0.1, 0.08], [e.file, 0.04], [e.s5, 0]]);

  // ---------------------------------------------------------------- 1 La règle : une ombre flaire, une autre s'échappe
  H("grogne-a", e.chacun + 0.3, 0.2, { duck: 0.45 });
  H("frou", e.une - 0.05, 0.28, { duck: 0.4 });
  H("fwish", e.echappe + 0.05, 0.26, { duck: 0.4 });
  // ---------------------------------------------------------------- 2 Le coucher : elles tirent comme des chiens
  H("cloche", e.soleil2 - 0.1, 0.28, { duck: 0.5 });
  H("grogne-b", e.tirent - 0.05, 0.3, { duck: 0.45 });
  H("grogne-a", e.chiens + 0.15, 0.26, { duck: 0.45 });
  H("frou", e.accrochent, 0.22, { duck: 0.4 });
  H("frou", e.trainer - 0.1, 0.26, { duck: 0.4 });
  H("grogne-b", e.entieres + 0.1, 0.18, { duck: 0.45 });
  // ---------------------------------------------------------------- 3 La mère, sans ombre
  H("frou", e.s3 + 0.4, 0.14, { duck: 0.4 });
  // ---------------------------------------------------------------- 4 Le dernier rayon : la laisse casse, l'ombre file
  H("grogne-b", e.dernier - 0.05, 0.3, { duck: 0.45 });
  H("claque", e.casse - 0.02, 0.45, { duck: 0.3 });
  H("fwish", e.arrachee - 0.1, 0.32, { duck: 0.4 });
  H("fwish", e.file - 0.05, 0.34, { duck: 0.4 });
  H("course", e.file + 0.35, 0.28, { duck: 0.35 });
  // ---------------------------------------------------------------- 5 La poursuite : toits, canal, pont, vitrine
  H("course", e.s5 + 0.05, 0.26, { duck: 0.35 });
  H("fwish", e.toits - 0.1, 0.28, { duck: 0.4 });
  H("fwish", e.canal - 0.15, 0.28, { duck: 0.4 });
  H("frou", e.sous - 0.1, 0.22, { duck: 0.4 });
  H("course", e.vitrineP + 0.1, 0.24, { duck: 0.35 });
  H("fwish", e.vitrine - 0.1, 0.3, { duck: 0.4 });
  H("coeur", e.cheveux - 0.25, 0.36, { duck: 0.3 });
  H("coeur", e.robe - 0.25, 0.34, { duck: 0.3 });
  // ---------------------------------------------------------------- 6 À sa place
  H("course", e.s6 + 0.15, 0.22, { duck: 0.35 });
  H("frou", e.pieds - 0.3, 0.26, { duck: 0.4 });
  H("souffle-dore", e.exactement - 0.35, 0.42, { duck: 0.35 });
  // ---------------------------------------------------------------- 7 Le souvenir : l'ombre donnée
  H("souffle-dore", e.donne - 0.45, 0.45, { duck: 0.35 });
  // ---------------------------------------------------------------- 8 La laisse renouée
  H("noeud", e.renoue - 0.05, 0.36, { duck: 0.35 });
  H("frou", e.couvre - 0.3, 0.16, { duck: 0.4 });
  // ---------------------------------------------------------------- 9 Demain
  H("frou", e.efface9 + 0.05, 0.14, { duck: 0.4 });
  H("cloche", e.demain + 0.15, 0.22, { duck: 0.5 });
  return valides(c.sons);
}
