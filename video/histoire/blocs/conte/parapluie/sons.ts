/**
 * « Règle n°17 » (parapluie) — bande son. Musique de MARQUE (version mélancolique, ../marque), gain 0,30, toujours baissée sous la voix,
 * avec un SILENCE stratégique (coussin 0,3, jamais vide : la pluie continue) de « Une toux que je connaissais » jusqu'à « Noé. ».
 * Bruitages synthétisés (video/public/sfx/parapluie/, src/audio/synth-parapluie.ts ; aucune voix intelligible) calés sur les MOTS réels
 * et sur les gestes visibles : pas dans les flaques, parapluies qui s'ouvrent, s'arrachent, battent au vent, la gouttière, la sonnerie
 * de l'école, les rires flous, la toux, le cœur, la montée, le STING du retournement, les éclairs et le tonnerre, le pansement, les
 * oiseaux de l'éclaircie, le carillon de la fin ; boucles : bruine, cour d'école, tempête, pluie sur la toile au-dessus de Lila.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, duree, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, eclairs } from "./histoire";

const O = (n: string) => `sfx/parapluie/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { [O("sting")]: 0.45, [O("tonnerre")]: 0.36, [O("eclair")]: 0.32, [O("arrache")]: 0.36, [O("rafale")]: 0.3, [O("montee")]: 0.3, [O("coeur")]: 0.34, [O("cloche-ecole")]: 0.24, [O("ouvre-parapluie")]: 0.34, [O("ouvre-noir")]: 0.34, [O("toux")]: 0.34, [O("rires")]: 0.26, [O("carillon")]: 0.26 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain] (qui peuvent se toucher), échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3))));
  const pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}

export function sonsParapluie(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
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

  // ---------------------------------------------------------------- Musique : MUSIQUE DE MARQUE, version mélancolique (gain 0,30 appliqué par l'aide)
  // entrée douce, plein niveau, SILENCE stratégique (coussin 0,3) pendant la toux et le retournement, retour au plein niveau sur le
  // STING (« Noé. »), fondu final de 1,5 s ; le STING reste un bruitage
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.touxP - 0.1, e.noe - 0.05]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : la pluie ne s'arrête jamais
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  const debutPluie = e.ouvreP + 0.1;
  boucle("pluie-fine", 0.5, 0.35, fenetres([[0, e.s3, 0.2], [debutPluie, e.s4, 0.22], [e.s4, e.s5, 0.08], [e.s8, e.s9, 0.2], [e.s9, fin, 0.22]], fin));
  boucle("ecole", 0.5, 0.35, fenetres([[e.s4, e.s5, 0.2]], fin));
  // tempête : forte, baissée pendant le silence (on entend encore la pluie), reprise au retournement
  const tp: Pt[] = [[0, 0], [e.s5 - 0.25, 0], [e.s5 + 0.2, 0.26], [e.touxP - 0.1, 0.24], [e.touxP + 0.4, 0.12], [e.noe - 0.1, 0.12], [e.noe + 0.2, 0.26], [e.s8 - 0.1, 0.26], [e.s8 + 0.25, 0], [e.s9 - 0.2, 0], [e.s9 + 0.2, 0.1], [e.etP9 + 0.5, 0], [fin, 0]];
  boucle("tempete", 0.5, 0.35, tp);
  // la pluie qui tambourine sur la toile jaune (quand on est près de Lila, sous le parapluie)
  boucle("tambour-toile", 0.5, 0.4, fenetres([[e.ouvre, e.flashP, 0.18], [e.mienP, e.envol7, 0.22], [e.pourP, e.s9, 0.14], [e.ouvert + 0.3, e.cestP + 1.5, 0.14]], fin));

  // ---------------------------------------------------------------- 1 La règle
  H("pas-flaque", e.personneP + 0.4, 0.14, { duck: 0.5 });
  H("pas-flaque", e.etP1 + 0.2, 0.14, { duck: 0.5 });
  H("rafale", e.arrache1 - 0.45, 0.2, { duck: 0.45 });
  H("arrache", e.arrache1 - 0.03, 0.34, { duck: 0.4 });
  H("whoosh", e.tonP + 0.1, 0.12, { duck: 0.5 });
  // ---------------------------------------------------------------- 2 Par deux
  H("whoosh", e.s2 - 0.3, 0.12, { duck: 0.5 });
  H("pas-flaque", e.s2 + 0.5, 0.14, { duck: 0.5 });
  H("gouttiere", e.boulP + 0.1, 0.14, { duck: 0.5 });
  H("pas-flaque", e.boulP + 0.9, 0.12, { duck: 0.5 });
  H("eclabousse", e.jumP + 0.5, 0.18, { duck: 0.45 });
  H("eclabousse", e.rondP + 0.3, 0.14, { duck: 0.5 });
  // ---------------------------------------------------------------- 3 Le parapluie jaune
  H("pas-flaque", e.s3 + 0.4, 0.13, { duck: 0.5 });
  H("ouvre-parapluie", e.ouvre - 0.27, 0.32, { duck: 0.4 });
  H("souvenir", e.flashP - 0.15, 0.2, { duck: 0.45 });
  H("pansement", e.flashP + 0.35, 0.24, { duck: 0.45 });
  // ---------------------------------------------------------------- 4 L'école
  H("cloche-ecole", e.s4 + 0.05, 0.2, { duck: 0.45 });
  H("eclabousse", e.estP + 0.1, 0.14, { duck: 0.5 });
  H("toux", e.estP + 0.6, 0.16, { duck: 0.5 });
  H("rires", e.eponge - 0.25, 0.24, { duck: 0.45 });
  H("coeur", e.hontP + 0.3, 0.24, { duck: 0.45 });
  H("whoosh", e.semblP + 0.15, 0.1, { duck: 0.5 });
  // ---------------------------------------------------------------- 5 La tempête : éclairs (craquement si proche) et tonnerre
  const ecl = eclairs(d);
  ecl.forEach((t0, i) => {
    const proche = i >= 4;
    if (proche) H("eclair", t0 - 0.02, 0.3, { duck: 0.4 });
    H("tonnerre", t0 + (proche ? 0.25 : 0.55), proche ? 0.34 : 0.28, { duck: 0.4 });
  });
  H("rafale", e.s5 - 0.1, 0.26, { duck: 0.45 });
  H("rafale", e.envolP - 0.2, 0.28, { duck: 0.45 });
  H("arrache", e.envol - 0.1, 0.3, { duck: 0.45 });
  H("claque-toile", e.envol + 0.6, 0.22, { duck: 0.45 });
  H("arrache", e.envol + 1.1, 0.24, { duck: 0.45 });
  H("claque-toile", e.mienP + 0.3, 0.24, { duck: 0.45 });
  H("pas-flaque", e.mienP + 0.2, 0.14, { duck: 0.5 });
  // ---------------------------------------------------------------- 6 La toux ; le cœur ; le silence
  H("toux", e.tousse - 0.02, 0.32, { duck: 0.35 });
  H("coeur", e.touxP + 0.55, 0.3, { duck: 0.4 });
  H("toux", e.tousse2, 0.2, { duck: 0.45 });
  H("coeur", e.touxP + 1.75, 0.3, { duck: 0.4 });
  // ---------------------------------------------------------------- 7 Elle se retourne : montée, STING, le parapluie s'envole
  H("montee", e.noe - 2.5, 0.26, { duck: 0.45, duree: 2.5 });
  H("sting", e.noe - 0.04, 0.45, { duck: 0.3 });
  H("coeur", e.lesP + 0.4, 0.2, { duck: 0.5 });
  H("rafale", e.envol7 - 0.5, 0.3, { duck: 0.4 });
  H("arrache", e.envol7 - 0.03, 0.36, { duck: 0.35 });
  // ---------------------------------------------------------------- 8 Depuis sept ans (souvenirs)
  H("souvenir", e.s8 - 0.1, 0.2, { duck: 0.45 });
  H("pas-flaque", e.s8 + 0.5, 0.12, { duck: 0.5 });
  H("souvenir", e.f14P - 0.1, 0.12, { duck: 0.5 });
  H("pas-flaque", e.f14P + 0.4, 0.12, { duck: 0.5 });
  H("souvenir", e.f17P - 0.1, 0.12, { duck: 0.5 });
  H("pas-flaque", e.pourP + 0.4, 0.13, { duck: 0.5 });
  // ---------------------------------------------------------------- 9 Le parapluie noir ; l'éclaircie
  H("whoosh", e.s9 - 0.28, 0.12, { duck: 0.5 });
  H("ouvre-noir", e.ouvert - 0.3, 0.32, { duck: 0.4 });
  H("coeur", e.etP9 + 0.2, 0.2, { duck: 0.5 });
  H("oiseaux", e.cestP + 0.3, 0.18, { duck: 0.5 });
  H("pas-flaque", e.cestP + 0.6, 0.12, { duck: 0.5 });
  // ---------------------------------------------------------------- 10 L'appel ; la fin
  H("whoosh", e.s10 - 0.28, 0.12, { duck: 0.5 });
  H("oiseaux", e.r18P + 0.4, 0.12, { duck: 0.55 });
  H("carillon", Math.min(e.finP, fin - 3.6), 0.24, { duck: 0.5 });
  return valides(c.sons);
}
