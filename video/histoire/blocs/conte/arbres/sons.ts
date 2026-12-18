/**
 * « Règle n°14 » (arbres) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), discrète et toujours baissée
 * sous la voix : curieuse (nappe et arpège majeurs, tic-tac) dans l'avenue et avec les inspectrices (S1-S2) ; inquiète (nappe mineure,
 * cordes) des deux arbres à l'échelle (S3-S5) ; froide et tendue (tension, grave sourd) quand la croix est tracée (S6) ; suspendue (nappe
 * seule, cœur) la nuit de la greffe, un silence juste avant « Tu es né trop tôt » (STING) ; tendre et ample (cordes majeures, thème) du
 * souvenir jusqu'à la fin. Un coussin continu : jamais de vide.
 * Bruitages synthétisés (video/public/sfx/arbres/, src/audio/synth-arbres.ts ; aucune voix intelligible ; doux) calés sur les MOTS réels
 * et sur les gestes visibles : jet de bombe, bille qui cliquette, mètre-ruban, tampon, valise, pas sur le givre, craquement et chute des
 * branches, toux, échelle, scie, ruban de greffe, porte, feuilles, cœur, montée, sting, bourgeon, feuilles qui s'illuminent, carillon ;
 * boucles : vent d'hiver (jour), nuit d'hiver, rumeur de la ville.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, N } from "./histoire";

const O = (n: string) => `sfx/arbres/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { [O("chute-branche")]: 0.45, [O("craquement")]: 0.42, [O("sting")]: 0.45, [O("valise")]: 0.42, [O("tampon")]: 0.4, [O("toux")]: 0.3, [O("coeur")]: 0.36, [O("montee")]: 0.36, [O("pop-bourgeon")]: 0.4, [O("bombe-pscht")]: 0.36 };

export function sonsArbres(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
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
  // un silence (coussin bas, jamais vide) juste avant « Tu es né trop tôt »
  const sil = (x: number) => (x > e.neP - 0.7 && x < e.ne + 0.4 ? 0.25 : 1);
  // coussin continu : nappe majeure (avenue, inspectrices), mineure (inquiétude, froid, nuit), majeure de nouveau dès le souvenir
  c.piste(STEM("pad-majeur"), 0.85, 0.6, (x) => lire([[0, 0.5], [e.s3 - 0.4, 0.5], [e.s3 + 0.8, 0], [e.racinesP - 0.4, 0], [e.racinesP + 0.6, 0.6], [fin - 0.6, 0.66], [fin, 0.3]], x));
  c.piste(STEM("pad"), 0.85, 0.6, (x) => lire([[e.s3 - 0.6, 0], [e.s3 + 0.5, 0.5], [e.s6, 0.5], [e.s7, 0.55], [e.racinesP, 0.4], [e.racinesP + 0.8, 0]], x) * sil(x));
  M("arpege-majeur", 0.6, [[0, 0.16], [0.6, 0.24], [e.s2, 0.24], [e.s3 - 0.2, 0.18], [e.s3 + 0.5, 0]]);
  M("ticks", 0.5, [[0, 0], [0.4, 0.12], [e.s2, 0.16], [e.uneP, 0.12], [e.s3, 0]]);
  M("cordes", 0.8, [[e.s3 - 0.2, 0], [e.s3 + 0.8, 0.26], [e.s4, 0.24], [e.cheneP, 0.3], [e.s5, 0.26], [e.nuitP, 0.22], [e.s6, 0.1], [e.croixP, 0]]);
  M("tension", 0.55, [[e.s6 - 0.3, 0], [e.s6 + 0.4, 0.18], [e.mortP, 0.24], [e.trace, 0.32], [e.surP, 0.2], [e.s7, 0.1], [e.sciaitP, 0.14], [e.neP - 0.7, 0.14], [e.neP - 0.3, 0]]);
  M("sourd", 0.6, [[e.s6 - 0.2, 0], [e.mortP, 0.2], [e.croix12, 0.3], [e.s7, 0.16], [e.neP - 0.6, 0.06], [e.ne + 0.5, 0.0]]);
  M("cordes-majeur", 0.8, [[e.racinesP - 0.2, 0], [e.racinesP + 0.6, 0.3], [e.donneP, 0.4], [e.feuillesP, 0.46], [e.s8, 0.42], [e.r15P, 0.34], [fin - 0.6, 0.42], [fin, 0.15]]);
  M("theme", 0.6, [[e.douzeAnsP - 0.2, 0], [e.donneP, 0.22], [e.feuillesP, 0.3], [e.s8, 0.26], [e.appelP, 0.18], [fin - 0.5, 0.28], [fin, 0.1]]);
  M("arpege-majeur", 0.6, [[e.s8 - 0.4, 0], [e.s8 + 0.6, 0.2], [e.r15P, 0.16], [fin - 0.5, 0.2], [fin, 0]]);

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("vent-hiver", 0.35, 0.3, [[0, 0.14], [e.s2, 0.12], [e.s4, 0.14], [e.maigrP - 0.05, 0.14], [e.maigrP, 0.03], [e.nuitP - 0.05, 0.03], [e.nuitP, 0], [e.s6 - 0.05, 0], [e.s6, 0.18], [e.s7 - 0.05, 0.16], [e.s7, 0], [fin, 0]]);
  boucle("nuit-hiver", 0.35, 0.3, [[0, 0], [e.nuitP - 0.05, 0], [e.nuitP, 0.16], [e.s6 - 0.05, 0.16], [e.s6, 0], [e.s7 - 0.05, 0], [e.s7, 0.16], [e.racinesP, 0.1], [e.donneP, 0.12], [fin, 0.12]]);
  boucle("rumeur", 0.4, 0.35, [[0, 0.08], [e.s2, 0.07], [e.s3, 0.04], [e.s4, 0.03], [e.s5, 0], [fin, 0]]);

  // ---------------------------------------------------------------- 1 La règle : la croix sur l'arbre mort, la naissance, le départ
  H("bombe-pscht", 0.0, 0.3, { duck: 0.4, duree: 0.9 });
  H("corbeaux", 0.35, 0.16, { duck: 0.5 });
  H("valise", e.plante + 0.15, 0.14, { duck: 0.45 });
  H("pas-givre", e.meurtP + 0.25, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- 2 Les inspectrices : bombe, mètre, tampon, croix, valise
  H("pas-givre", e.s2 + 0.2, 0.22, { duck: 0.4 });
  H("bombe-bille", e.bombe - 0.55, 0.3, { duck: 0.4 });
  H("metre", e.a42 - 0.3, 0.24, { duck: 0.4 });
  H("tampon", e.conforme - 0.02, 0.4, { duck: 0.35 });
  H("bombe-pscht", e.croix43 - 0.25, 0.34, { duck: 0.35 });
  H("corbeaux", e.uneP + 0.5, 0.14, { duck: 0.5 });
  H("valise", e.valise + 0.02, 0.42, { duck: 0.35 });
  // ---------------------------------------------------------------- 3 Deux arbres
  H("whoosh", e.s3 - 0.3, 0.18, { duck: 0.5 });
  H("corbeaux", e.papaP + 0.6, 0.1, { duck: 0.5 });
  // ---------------------------------------------------------------- 4 Les feuilles rouges ; les branches qui tombent
  H("feuilles", e.feuilles0 - 0.1, 0.32, { duck: 0.4 });
  H("feuilles", e.pleinP + 0.2, 0.2, { duck: 0.4 });
  H("craquement", e.chute1 - 0.08, 0.42, { duck: 0.35 });
  H("chute-branche", e.chute1 + 0.12, 0.45, { duck: 0.35 });
  H("craquement", e.chute2 - 0.08, 0.36, { duck: 0.35 });
  H("chute-branche", e.chute2 + 0.12, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 5 La toux, la cuisine, l'échelle de nuit
  H("toux", e.toux - 0.02, 0.28, { duck: 0.4 });
  H("toux", e.toux + 0.73, 0.22, { duck: 0.4 });
  H("toux", e.maigrit + 0.33, 0.18, { duck: 0.4 });
  H("whoosh", e.nuitP - 0.3, 0.16, { duck: 0.5 });
  H("echelle", e.nuitP + 0.15, 0.32, { duck: 0.4 });
  H("echelle", e.echelle - 0.05, 0.26, { duck: 0.4 });
  // ---------------------------------------------------------------- 6 La croix sur le chêne
  H("pas-givre", e.s6 + 0.05, 0.24, { duck: 0.4 });
  H("montee", e.mortP + 0.2, 0.3, { duck: 0.4 });
  H("bombe-pscht", e.trace - 0.12, 0.36, { duck: 0.35 });
  H("coeur", e.croix12 + 0.35, 0.32, { duck: 0.35 });
  H("coeur", e.surP + 0.35, 0.28, { duck: 0.35 });
  // ---------------------------------------------------------------- 7 La nuit de la greffe ; l'aveu ; les feuilles s'illuminent
  H("porte", e.s7 + 0.15, 0.22, { duck: 0.4 });
  H("pas-givre", e.s7 + 0.5, 0.16, { duck: 0.4 });
  H("scie", e.scie - 0.05, 0.34, { duck: 0.4, duree: Math.max(0.4, e.scieF - e.scie + 0.1) });
  H("craquement", e.scieF - 0.06, 0.2, { duck: 0.4 });
  H("ruban", e.greffe + 0.2, 0.32, { duck: 0.4 });
  H("coeur", e.neP - 0.65, 0.3, { duck: 0.35 });
  H("sting", e.ne - 0.04, 0.45, { duck: 0.3 });
  H("whoosh", e.racinesP - 0.3, 0.18, { duck: 0.5 });
  H("whoosh", e.donneP - 0.3, 0.14, { duck: 0.5 });
  H("feuilles", e.feuillesP + 0.05, 0.16, { duck: 0.4 });
  H("lumiere-feuilles", e.feuilles7 - 0.05, 0.38, { duck: 0.35 });
  // ---------------------------------------------------------------- 8 Ce soir : l'échelle, la greffe, le bourgeon, la règle n°15
  H("echelle", e.s8 + 0.05, 0.3, { duck: 0.4 });
  H("feuilles", e.branche8 + 0.1, 0.14, { duck: 0.4 });
  H("ruban", e.noue8 + 0.05, 0.3, { duck: 0.4 });
  H("pop-bourgeon", e.bourgeon - 0.02, 0.4, { duck: 0.35 });
  H("whoosh", e.r15P - 0.28, 0.18, { duck: 0.5 });
  H("carillon", e.finP + 0.1, 0.26, { duck: 0.5 });
  return valides(c.sons);
}
