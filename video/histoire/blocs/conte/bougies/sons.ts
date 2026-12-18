/**
 * « Règle n°13 » (bougies) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), discrète et toujours baissée sous
 * la voix : curieuse (nappe et arpège majeurs, tic-tac) dans la rue au crépuscule (S1-S2) ; inquiète (nappe mineure, cordes) des trois bougies
 * aux coups à la porte (S3-S4) ; froide et tendue (tension, grave sourd) le soir des douze ans (S5) ; suspendue (nappe seule) quand la mère
 * rallume (S6) ; tendre et ample (cordes majeures, thème) du souvenir jusqu'à la fin. Un coussin continu : jamais de silence.
 * Bruitages synthétisés (video/public/sfx/bougies/, src/audio/synth-bougies.ts ; aucune voix intelligible ; doux) calés sur les MOTS réels :
 * « pfff » des flammes soufflées, « tink » des éteignoirs, allumettes, pas dans la neige, trois coups à la porte (×3 soirs), chuchotements,
 * rafale de givre, porte qui s'ouvre, souffle doré de la flamme qui se penche, boîte à musique et horloge du souvenir, cloche de la tour ;
 * boucles de vent d'hiver, crépitement des bougies, rumeur lointaine.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, N } from "./histoire";

const O = (n: string) => `sfx/bougies/${n}.wav`;
const PLAFOND: Record<string, number> = { [O("toc")]: 0.42, [O("cloche")]: 0.32, [O("souffle-dore")]: 0.42, [O("coeur")]: 0.4, [O("givre")]: 0.45, [O("pfff")]: 0.45 };

export function sonsBougies(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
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
  // coussin continu : nappe majeure (crépuscule), mineure (inquiétude, froid), majeure de nouveau dès le souvenir
  c.piste(STEM("pad-majeur"), 0.85, 0.6, (x) => lire([[0, 0.5], [e.s3 - 0.4, 0.5], [e.s3 + 0.8, 0], [e.s7 - 0.5, 0], [e.s7 + 0.8, 0.62], [fin - 0.6, 0.66], [fin, 0.3]], x));
  c.piste(STEM("pad"), 0.85, 0.6, (x) => lire([[e.s3 - 0.6, 0], [e.s3 + 0.5, 0.55], [e.s6, 0.55], [e.rallumeP6, 0.6], [e.s7 + 0.6, 0]], x));
  M("arpege-majeur", 0.6, [[0, 0.16], [0.6, 0.26], [e.s2, 0.26], [e.s3 - 0.2, 0.2], [e.s3 + 0.5, 0]]);
  M("ticks", 0.5, [[0, 0], [0.4, 0.14], [e.s2, 0.18], [e.s3, 0]]);
  M("cordes", 0.8, [[e.s3 - 0.2, 0], [e.s3 + 0.8, 0.3], [e.s4, 0.26], [e.rallumeP, 0.3], [e.s5, 0.2], [e.souffleP, 0]]);
  M("tension", 0.55, [[e.frappeP - 0.2, 0], [e.frappe, 0.2], [e.rallumeP, 0.16], [e.s5, 0.12], [e.souffleP, 0.3], [e.froidP, 0.34], [e.s6, 0.2], [e.genouxP, 0]]);
  M("sourd", 0.6, [[e.souffleP - 0.2, 0], [e.eteinte, 0.26], [e.froid, 0.3], [e.s6, 0.18], [e.ditP, 0]]);
  M("cordes-majeur", 0.8, [[e.ditP - 0.3, 0], [e.s7, 0.3], [e.tenu, 0.46], [e.s8, 0.44], [e.s9, 0.36], [fin - 0.6, 0.42], [fin, 0.15]]);
  M("theme", 0.6, [[e.doigtP - 0.2, 0], [e.tenu, 0.26], [e.s8, 0.3], [e.s9, 0.2], [fin - 0.5, 0.28], [fin, 0.1]]);
  M("arpege-majeur", 0.6, [[e.parceP - 0.4, 0], [e.parceP + 0.6, 0.22], [e.s9, 0.18], [fin - 0.5, 0.22], [fin, 0]]);

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("vent-neige", 0.35, 0.3, [[0, 0.12], [e.s4, 0.12], [e.s5, 0.12], [e.souffleP, 0.2], [e.froid, 0.24], [e.s6, 0.14], [e.s7 - 0.1, 0.12], [e.s7, 0], [e.s8 - 0.05, 0], [e.s8 + 0.4, 0.12], [fin, 0.1]]);
  boucle("crepite", 0.35, 0.3, [[0, 0.08], [e.s2, 0.12], [e.s3, 0.14], [e.pencheP, 0.18], [e.s4, 0.08], [e.eteinte, 0.06], [e.s6, 0.04], [e.rallume6, 0.14], [e.s7 - 0.1, 0.1], [e.s7, 0], [e.s8 - 0.05, 0], [e.s8 + 0.4, 0.14], [fin, 0.14]]);
  boucle("rumeur", 0.4, 0.35, [[0, 0.1], [e.s2, 0.08], [e.s3, 0.04], [e.s4, 0.03], [e.s5, 0], [fin, 0]]);

  // ---------------------------------------------------------------- 1 La règle : une bougie de trop, les veilleurs la soufflent
  H("eteignoir", e.snuffA - 0.05, 0.3, { duck: 0.4 });
  H("pfff", e.snuffA + 0.05, 0.3, { duck: 0.4 });
  H("allumette", e.allA - 0.15, 0.22, { duck: 0.4 });
  H("allumette", e.allC - 0.2, 0.18, { duck: 0.4 });
  H("pas-neige", e.uneP + 0.1, 0.2, { duck: 0.4 });
  H("eteignoir", e.snuffB - 0.05, 0.32, { duck: 0.4 });
  H("pfff", e.snuffB + 0.05, 0.34, { duck: 0.4 });
  // ---------------------------------------------------------------- 2 Les veilleurs remontent la rue
  H("cloche", e.s2 + 0.05, 0.24, { duck: 0.5 });
  H("pas-neige", e.veilleursP + 0.1, 0.24, { duck: 0.4 });
  H("pas-neige", e.comptentP + 0.3, 0.2, { duck: 0.4 });
  H("eteignoir", e.flammes2 - 0.1, 0.14, { duck: 0.4 });
  H("eteignoir", e.jamais - 0.15, 0.18, { duck: 0.45 });
  // ---------------------------------------------------------------- 3 Trois bougies ; la troisième flamme se penche
  H("porte", e.s3 - 0.3, 0.2, { duck: 0.4 });
  H("allumette", e.l1 - 0.35, 0.22, { duck: 0.4 });
  H("allumette", e.l3 - 0.4, 0.2, { duck: 0.4 });
  H("souffle-dore", e.pencheP + 0.15, 0.36, { duck: 0.35 });
  // ---------------------------------------------------------------- 4 Les voisins chuchotent ; trois soirs de coups à la porte
  H("chuchote", e.s4 + 0.25, 0.26, { duck: 0.4 });
  H("toc", e.frappe - 0.12, 0.38, { duck: 0.35 });
  H("toc", e.soir2 + 0.1, 0.38, { duck: 0.35 });
  H("toc", e.soir3 + 0.08, 0.42, { duck: 0.35 });
  H("allumette", e.rallume4 - 0.5, 0.18, { duck: 0.4 });
  H("coeur", e.mainsP + 0.1, 0.3, { duck: 0.3 });
  // ---------------------------------------------------------------- 5 Douze ans : il souffle la troisième flamme ; le froid
  H("porte", e.honteP - 0.45, 0.2, { duck: 0.4 });
  H("pas-neige", e.honteP, 0.18, { duck: 0.4 });
  H("pfff", e.eteinte - 0.25, 0.4, { duck: 0.35 });
  H("givre", e.froidP - 0.1, 0.45, { duck: 0.3 });
  H("coeur", e.mainP + 0.15, 0.36, { duck: 0.3 });
  // ---------------------------------------------------------------- 6 Elle sort en courant ; elle rallume ; elle dit tout
  H("porte", e.s6 - 0.3, 0.26, { duck: 0.4 });
  H("pas-neige", e.s6 + 0.05, 0.3, { duck: 0.35 });
  H("allumette", e.rallume6 - 0.4, 0.24, { duck: 0.4 });
  H("souffle-dore", e.rallume6, 0.3, { duck: 0.35 });
  // ---------------------------------------------------------------- 7 Le souvenir : une minute, la petite main
  H("boite", e.s7 + 0.05, 0.3, { duck: 0.4 });
  H("tic", e.pendantP + 0.1, 0.18, { duck: 0.4 });
  H("tic", e.pendantP + 1.1, 0.16, { duck: 0.4 });
  H("souffle-dore", e.tenu - 0.3, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 8 Les années ; la flamme se penche ; elle ne l'a jamais lâché
  H("allumette", e.s8 + 0.2, 0.18, { duck: 0.4 });
  H("souffle-dore", e.penche8 - 0.4, 0.34, { duck: 0.35 });
  // ---------------------------------------------------------------- 9 Ce soir, c'est moi
  H("allumette", e.m1 - 0.35, 0.2, { duck: 0.4 });
  H("allumette", e.m3 - 0.35, 0.18, { duck: 0.4 });
  H("cloche", e.r14P + 0.15, 0.2, { duck: 0.5 });
  H("pas-neige", e.questionP + 0.1, 0.18, { duck: 0.4 });
  return valides(c.sons);
}
