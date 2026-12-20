/**
 * « Règle n°15 » (meches) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), discrète et toujours baissée
 * sous la voix : curieuse (nappe et arpège majeurs, tic-tac) sur la place et devant le bus blanc (S1-S2) ; casse-cou (arpège rapide,
 * basse) pour les toits, le lac et le vélo (S3) ; inquiète (nappe mineure, cordes) pour Sacha et la mesureuse (S4-S5), tension et grave
 * sourd au cadran « 99 % » ; le carnet (S6) : nappe seule, un silence (coussin bas, jamais vide) juste avant « Ils sont blancs à cause de
 * moi » (STING), puis tension ; la nuit et le miroir (S7) : nappe et cœur ; devant le bus au matin (S8) : cordes majeures et thème, tendre
 * jusqu'à la fin.
 * Bruitages synthétisés (video/public/sfx/meches/, src/audio/synth-meches.ts ; aucune voix intelligible ; doux) calés sur les MOTS réels
 * et sur les gestes visibles : mèche qui blanchit (tchiing) ou redevient brune, glissade, pas, portes et moteur du bus, cloche de l'école,
 * vent sur le toit, chute dans les feuilles, glace qui craque, roue libre et dérapage du BMX, rires sans mots, peigne d'argent, cadran et
 * bips, pages, porte, cœur, montée, sting, carillon ; boucles : ville au bord du lac, cour d'école, chambre, nuit.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { NIVEAU_MUSIQUE, STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, N } from "./histoire";

const O = (n: string) => `sfx/meches/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { [O("sting")]: 0.45, [O("bus-moteur")]: 0.4, [O("glace-craque")]: 0.42, [O("feuilles-saut")]: 0.4, [O("velo-derape")]: 0.36, [O("cadran")]: 0.34, [O("bip-bas")]: 0.3, [O("coeur")]: 0.36, [O("montee")]: 0.34, [O("bus-portes")]: 0.36, [O("glissade")]: 0.36, [O("cloche-ecole")]: 0.24, [O("rires")]: 0.3 };

export function sonsMeches(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.5), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };

  // ---------------------------------------------------------------- Musique (discrète)
  const NIV: Pt[] = [[0, NIVEAU_MUSIQUE]]; // gain musique 0,30 (consigne du 20/12/2026), appliqué à toutes les nappes
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  // un silence (coussin bas, jamais vide) juste avant « Ils sont blancs à cause de moi »
  const sil = (x: number) => (x > e.ilsP - 0.2 && x < e.sting + 0.3 ? 0.3 : 1);
  // coussin continu : nappe majeure (place, bus, casse-cou), mineure (Sacha, mesureuse, carnet, nuit), majeure de nouveau au matin
  c.piste(STEM("pad-majeur"), 0.85, 0.6, (x) => lire([[0, 0.48], [e.s4 - 0.4, 0.46], [e.s4 + 0.8, 0], [e.matinP - 0.4, 0], [e.matinP + 0.8, 0.4], [e.s8, 0.5], [fin - 0.6, 0.6], [fin, 0.3]], x), { niveau: NIV });
  c.piste(STEM("pad"), 0.85, 0.6, (x) => lire([[e.s4 - 0.6, 0], [e.s4 + 0.5, 0.48], [e.s5, 0.5], [e.s6, 0.5], [e.s7, 0.52], [e.matinP, 0.45], [e.matinP + 1.0, 0.1], [e.s8 + 0.5, 0]], x) * sil(x), { niveau: NIV });
  M("arpege-majeur", 0.6, [[0, 0.14], [0.6, 0.22], [e.s2, 0.22], [e.s3 - 0.2, 0.16], [e.s3 + 0.5, 0]]);
  M("ticks", 0.5, [[0, 0], [0.4, 0.1], [e.s2, 0.14], [e.busP, 0.1], [e.s3, 0]]);
  M("arpege-rapide", 0.6, [[e.s3 - 0.2, 0], [e.s3 + 0.4, 0.14], [e.rienP, 0.22], [e.veloF, 0.24], [e.s4 - 0.1, 0.1], [e.s4 + 0.5, 0]]);
  M("basse", 0.6, [[e.rienP - 0.2, 0], [e.rienP + 0.3, 0.2], [e.veloF, 0.22], [e.s4, 0.1], [e.s4 + 0.6, 0]]);
  M("cordes", 0.8, [[e.s4 - 0.2, 0], [e.s4 + 0.8, 0.22], [e.arreteP, 0.28], [e.s5, 0.22], [e.encoreP, 0.28], [e.s6, 0.14], [e.ilsP - 0.3, 0.1], [e.ilsP, 0], [e.chaqueP6, 0], [e.chaqueP6 + 0.6, 0.2], [e.s7, 0.16], [e.matinP, 0.14], [e.matinP + 0.8, 0]]);
  M("tension", 0.55, [[e.s5 - 0.3, 0], [e.s5 + 0.4, 0.12], [e.n99P - 0.4, 0.18], [e.mesure99, 0.3], [e.encoreF, 0.18], [e.s6, 0.04], [e.ilsP - 0.4, 0.04], [e.ilsP - 0.2, 0], [e.sting + 0.3, 0], [e.sting + 0.8, 0.2], [e.siP, 0.14], [e.s7, 0.06], [e.matinP, 0.1], [e.mecheN - 0.2, 0.2], [e.mecheN + 0.3, 0]]);
  M("sourd", 0.6, [[e.n99P - 0.3, 0], [e.mesure99, 0.26], [e.encoreF, 0.16], [e.s6, 0.04], [e.sting, 0.04], [e.sting + 0.5, 0.2], [e.chaqueP6 + 1, 0.08], [e.s7, 0]]);
  M("cordes-majeur", 0.8, [[e.s8 - 0.3, 0], [e.s8 + 0.8, 0.2], [e.brune, 0.3], [e.promisP, 0.36], [e.appelP, 0.3], [fin - 0.6, 0.4], [fin, 0.15]]);
  M("theme", 0.6, [[e.brune - 0.2, 0], [e.brune + 0.6, 0.22], [e.promisP, 0.26], [e.appelP, 0.18], [e.etToiP, 0.24], [fin - 0.5, 0.28], [fin, 0.1]]);
  M("arpege-majeur", 0.6, [[e.etToiP - 0.4, 0], [e.etToiP + 0.6, 0.18], [fin - 0.5, 0.2], [fin, 0]]);

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("ville-lac", 0.4, 0.3, [[0, 0.16], [e.rienP - 0.05, 0.16], [e.rienP, 0], [e.lacP - 0.05, 0], [e.lacP, 0.16], [e.s4 - 0.05, 0.14], [e.s4, 0], [e.s8 - 0.05, 0], [e.s8, 0.16], [fin, 0.16]]);
  boucle("cour", 0.4, 0.3, [[0, 0], [e.rienP - 0.05, 0], [e.rienP, 0.12], [e.lacP - 0.05, 0.12], [e.lacP, 0], [e.s4 - 0.05, 0], [e.s4, 0.14], [e.s5, 0.1], [e.peigneP, 0.04], [e.s6 - 0.05, 0.04], [e.s6, 0]]);
  boucle("chambre", 0.45, 0.3, [[0, 0], [e.s6 - 0.05, 0], [e.s6, 0.2], [e.s7 - 0.05, 0.2], [e.s7, 0], [e.matinP - 0.05, 0], [e.matinP, 0.14], [e.s8 - 0.05, 0.14], [e.s8, 0]]);
  boucle("nuit", 0.4, 0.3, [[0, 0], [e.s7 - 0.05, 0], [e.s7, 0.18], [e.matinP - 0.05, 0.18], [e.matinP, 0]]);

  // ---------------------------------------------------------------- 1 La règle : l'enfant glisse, la mèche de la mère blanchit
  H("glissade", 0.0, 0.32, { duck: 0.4 });
  H("tchiing", e.blanchit1 - 0.06, 0.4, { duck: 0.4 });
  H("pas-pave", 1.6, 0.12, { duck: 0.45 });
  H("tchiing", e.blanche1 - 0.05, 0.22, { duck: 0.45 });
  // ---------------------------------------------------------------- 2 Les adultes, le vieux monsieur, le bus blanc
  H("whoosh", e.s2 - 0.3, 0.14, { duck: 0.5 });
  H("pas-pave", e.quandP + 0.15, 0.16, { duck: 0.45 });
  H("bus-portes", e.portes2 - 0.12, 0.34, { duck: 0.4 });
  H("bus-moteur", e.busPart - 0.25, 0.38, { duck: 0.4 });
  // ---------------------------------------------------------------- 3 Casse-cou : le toit, le lac, le vélo
  H("whoosh", e.s3 - 0.3, 0.16, { duck: 0.5 });
  H("cloche-ecole", e.rienP + 0.05, 0.18, { duck: 0.5 });
  H("vent-toit", e.rienP + 0.2, 0.2, { duck: 0.45 });
  H("whoosh", e.saut - 0.05, 0.24, { duck: 0.45 });
  H("feuilles-saut", e.saut + 0.27, 0.4, { duck: 0.35 });
  H("glace-craque", e.craque - 0.03, 0.42, { duck: 0.35 });
  H("velo-roue", e.velo - 0.15, 0.3, { duck: 0.4, duree: Math.max(0.5, e.veloF - e.velo - 0.05) });
  H("velo-derape", e.veloF - 0.22, 0.36, { duck: 0.35 });
  // ---------------------------------------------------------------- 4 Sacha, « le vieux », le toit
  H("rires", e.ecoleP + 0.35, 0.26, { duck: 0.45 });
  H("rires", e.vieux - 0.1, 0.3, { duck: 0.4 });
  H("vent-toit", e.arreteP + 0.05, 0.22, { duck: 0.45 });
  H("coeur", e.descendsP + 0.15, 0.3, { duck: 0.4 });
  H("tchiing", e.meche4 - 0.06, 0.38, { duck: 0.4 });
  H("feuilles-saut", e.descend + 0.25, 0.26, { duck: 0.4 });
  // ---------------------------------------------------------------- 5 La mesureuse : le peigne d'argent, 99 %
  H("pas-pave", e.s5 + 0.05, 0.2, { duck: 0.45 });
  H("peigne", e.peigne - 0.05, 0.34, { duck: 0.4 });
  H("cadran", e.mesure99 - 0.68, 0.34, { duck: 0.35 });
  H("coeur", e.mesure99 + 0.55, 0.3, { duck: 0.4 });
  H("montee", e.encoreP - 0.1, 0.28, { duck: 0.4 });
  // ---------------------------------------------------------------- 6 Le carnet ; le sting ; la porte
  H("whoosh", e.s6 - 0.3, 0.16, { duck: 0.5 });
  H("page", e.dateP - 0.35, 0.24, { duck: 0.45 });
  H("page", e.pLac - 0.42, 0.24, { duck: 0.45 });
  H("page", e.pVelo - 0.42, 0.24, { duck: 0.45 });
  H("coeur", e.sesP + 0.2, 0.26, { duck: 0.4 });
  H("sting", e.sting - 0.04, 0.45, { duck: 0.3 });
  H("coeur", e.chaqueP6 + 0.3, 0.24, { duck: 0.4 });
  H("porte-chambre", e.porte - 0.05, 0.3, { duck: 0.4 });
  // ---------------------------------------------------------------- 7 La nuit à la fenêtre ; le matin, le miroir
  H("whoosh", e.s7 - 0.3, 0.14, { duck: 0.5 });
  H("coeur", e.peurP7 + 0.3, 0.28, { duck: 0.4 });
  H("coeur", e.peurP7 + 1.25, 0.22, { duck: 0.4 });
  H("whoosh", e.matinP - 0.3, 0.14, { duck: 0.5 });
  H("montee", e.mecheN - 2.0, 0.22, { duck: 0.45, duree: 2.1 });
  H("tchiing", e.mecheN - 0.06, 0.45, { duck: 0.35 });
  // ---------------------------------------------------------------- 8 Devant le bus : 98 %, la mèche brune, la promesse ; l'appel
  H("course-pave", e.s8 - 0.1, 0.24, { duck: 0.45 });
  H("peigne", e.peigne8 - 0.05, 0.32, { duck: 0.4 });
  H("bip-bas", e.mesure98 - 0.5, 0.3, { duck: 0.4 });
  H("tchiing-chaud", e.brune - 0.06, 0.42, { duck: 0.35 });
  H("whoosh", e.toitP8 - 0.25, 0.12, { duck: 0.5 });
  H("bus-portes", e.busPart8 - 0.62, 0.3, { duck: 0.4 });
  H("bus-moteur", e.busPart8 - 0.25, 0.34, { duck: 0.4 });
  H("whoosh", e.appelP - 0.28, 0.16, { duck: 0.5 });
  H("tchiing", e.etToiP + 0.2, 0.16, { duck: 0.5 });
  H("carillon", Math.max(e.peurP8 + 0.2, fin - 4.2), 0.24, { duck: 0.5 });
  return valides(c.sons);
}
