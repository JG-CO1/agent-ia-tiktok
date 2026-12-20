/**
 * « Le permis de s'asseoir » (humour) — bande son. MUSIQUE DE MARQUE version « rapide » (../marque, gain 0,30), fortement baissée
 * sous les voix (duck 0,65), jamais coupée (coussin ≥ 0,3) ; une ambiance par lieu
 * (la plage, la préfecture) : jamais de silence total. Bruitages ORIGINAUX (src/audio/synth-assise.ts, video/public/sfx/assise/) posés sur
 * les instants de l'image (histoire.ts) : à CHAQUE « ASSISE NON CONFORME ! », le MÊME « ka-chonk » (instants `coups(e)`, ceux de
 * l'éclair et du zoom à l'image). Silences stratégiques : la musique se retire sous le roulement de tambour (avant « Jamais ») et
 * sous le sting du retournement. Sons forts plafonnés (0,3 à 0,5) : la voix reste toujours au-dessus.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, duree, valides } from "../numbers";
import { LIEU_S, R, coups, sceneA } from "./histoire";

const O = (n: string) => `sfx/assise/${n}.wav`;
/** Décalage du choc dans « kachonk » (le souffle de la descente le précède). */
const CHOC = 0.14;
const PLAFOND: Record<string, number> = {
  [O("kachonk")]: 0.46,
  [O("avalanche")]: 0.42,
  [O("sifflet")]: 0.3,
  [O("jete")]: 0.3,
  [O("chute")]: 0.38,
  [O("ring")]: 0.32,
  [O("manege")]: 0.3,
  [O("roulement")]: 0.34,
  [O("sting")]: 0.4,
  [O("fanfare")]: 0.36,
  [O("boing")]: 0.32,
  [O("tuut")]: 0.3,
  [O("mouette")]: 0.24,
  [O("ouaf")]: 0.32,
};

export function sonsAssise(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const c = chef(m, d);
  const fin = d.fin;
  const S = (s: number) => (s >= e.cuts.scene.length ? fin : e.cuts.scene[s]);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.06 : 0) });
  };
  /** Son coupé net à la fin de la scène (on change de lieu). */
  const Hs = (n: string, t0: number, vol: number, o: { duck?: number } = {}) => {
    const s = sceneA(e, t0 + 0.01);
    H(n, t0, vol, { duck: o.duck, duree: Math.min(duree(O(n)), S(s + 1) - t0) });
  };
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol, { duck: 0.5 });
  };

  // ---------------------------------------------------------------- Musique (très discrète, jamais de trou) et ambiances
  // MUSIQUE DE MARQUE « rapide » (gain 0,30 appliqué par l'aide), forte baisse sous la voix (sketch très bavard).
  // Courbe : entrée 1,2 s, plein niveau ; creux (coussin 0,3) sous le roulement de tambour jusqu'à « Jamais » (+0,4 s) et sous le
  // sting du retournement ; fondu final 1,5 s.
  musiqueMarque(c, "rapide", courbeMarque(fin, [[e.roul8, e.jamais + 0.4], [e.sting8, e.sting8 + 1.6]]), { duck: 0.65 });
  const li = (x: number) => LIEU_S[sceneA(e, Math.min(fin - 0.01, x))];
  c.piste(O("ambiance-plage"), 0.42, 0.3, (x) => (li(x) === 0 ? 0.55 : 0), { periode: duree(O("ambiance-plage")) - 0.02 });
  c.piste(O("ambiance-prefecture"), 0.4, 0.3, (x) => (li(x) === 1 ? 0.5 : 0), { periode: duree(O("ambiance-prefecture")) - 0.02 });

  // ---------------------------------------------------------------- LE RUNNING GAG : KA-CHONK à chaque coup de tampon
  for (const x of coups(e)) H("kachonk", x.t - CHOC, 0.46, { duck: 0.3 });

  // ---------------------------------------------------------------- S1 le banc
  pas(0.1, e.enfin + 0.3, 0.34, 0.07);
  H("pschitt", e.fument - 0.1, 0.24, { duck: 0.5 });
  H("mouette", 0.4, 0.16, { duck: 0.6 });
  H("whoosh", e.approche1, 0.2, { duck: 0.5 });
  pas(e.approche1, e.descend1, 0.12, 0.07);
  H("coussin", e.descend1 + 0.1, 0.16, { duck: 0.6, duree: 0.9 });
  H("sifflet", e.sifflet1, 0.3, { duck: 0.4 });
  pas(e.surgit1, e.halte, 0.1, 0.07);
  H("carte", e.permis1, 0.26, { duck: 0.5 });
  H("boing", e.bondit1, 0.26, { duck: 0.45 });
  // ---------------------------------------------------------------- S2 tout le monde est assis (les cartes roses, le chien)
  H("mouette", S(1) + 0.3, 0.14, { duck: 0.6 });
  H("carte", e.carteM, 0.18, { duck: 0.55 });
  H("carte", e.carteD, 0.18, { duck: 0.55 });
  H("carte", e.carteC, 0.2, { duck: 0.55 });
  H("ouaf", e.carteC + 0.35, 0.28, { duck: 0.45 });
  H("carte", e.carteP, 0.18, { duck: 0.55 });
  H("tuut", e.pasVous + 0.35, 0.24, { duck: 0.5 });
  // ---------------------------------------------------------------- S3 la chaise invisible
  pas(S(2) + 0.1, e.chaise3, 0.36, 0.06);
  H("grincement", e.chaise3 + 0.05, 0.2, { duck: 0.55, duree: 0.6 });
  Hs("tictac", e.chrono3, 0.22, { duck: 0.55 });
  H("tictac", e.chrono3 + 3.0, 0.2, { duck: 0.55, duree: Math.max(0.1, e.ecroule3 - e.chrono3 - 3.0) });
  H("boing", e.genoux, 0.2, { duck: 0.55 });
  H("morse", e.font, 0.24, { duck: 0.5, duree: Math.max(0.2, e.ecroule3 - e.font) });
  H("chute", e.ecroule3, 0.36, { duck: 0.35 });
  // ---------------------------------------------------------------- S4 les chaises musicales
  H("manege", e.manege4, 0.28, { duck: 0.6, duree: Math.max(0.3, e.stop4 - e.manege4) });
  H("whoosh", e.stop4 + 0.05, 0.24, { duck: 0.45 });
  pas(e.stop4 + 0.05, e.saisit4, 0.08, 0.06);
  H("ring", e.saisit4, 0.3, { duck: 0.4 });
  H("whoosh", e.vole4, 0.26, { duck: 0.45 });
  H("chute", e.atterrit4, 0.38, { duck: 0.3 });
  pas(e.elle, e.prise + 0.5, 0.3, 0.05);
  // ---------------------------------------------------------------- S5 le tabouret à une patte
  pas(S(4) + 0.1, e.monte5 + 0.5, 0.3, 0.06);
  H("tabouret-grince", e.assis5, 0.24, { duck: 0.55 });
  H("tabouret-grince", e.ly, 0.24, { duck: 0.55 });
  H("grincement", e.euh, 0.24, { duck: 0.55 });
  H("chute", e.sol5, 0.38, { duck: 0.3 });
  H("boing", e.releve5, 0.28, { duck: 0.45 });
  // ---------------------------------------------------------------- S6 il craque : la benne
  pas(S(5) + 0.05, e.alors, 0.14, 0.08);
  pas(e.personne + 0.2, e.chaises6 - 0.2, 0.12, 0.07);
  H("boing", e.personne, 0.22, { duck: 0.5 });
  e.jets6.forEach((tj, i) => {
    H("raclement", tj - 0.4, 0.2, { duck: 0.55, duree: 0.35 });
    H("whoosh", tj - 0.05, 0.14, { duck: 0.6 });
    H("jete", tj + 0.4, i % 2 ? 0.24 : 0.28, { duck: 0.5 });
  });
  H("avalanche", e.avalanche6, 0.4, { duck: 0.35 });
  pas(e.voila - 0.2, e.pose6, 0.14, 0.06);
  H("coussin", e.pose6 + 0.05, 0.22, { duck: 0.5 });
  // ---------------------------------------------------------------- S7 l'amende
  pas(e.arrive7, e.station + 0.3, 0.32, 0.07);
  H("contravention", e.deroule7, 0.28, { duck: 0.5 });
  H("tuut", e.colle7, 0.22, { duck: 0.5 });
  // ---------------------------------------------------------------- S8 la dernière chaise
  H("roulement", e.roul8, 0.32, { duck: 0.4, duree: Math.min(duree(O("roulement")), e.jamais + 0.5 - e.roul8) });
  H("whoosh", e.fouille8, 0.2, { duck: 0.5 });
  pas(e.fouille8, e.fouille8 + 0.55, 0.11, 0.07);
  H("raclement", e.sortChaise8, 0.22, { duck: 0.5 });
  H("fanfare", e.poseChaise8, 0.3, { duck: 0.5 });
  H("coussin", e.assoit8, 0.3, { duck: 0.45 });
  H("grincement", e.leve8 - 0.1, 0.22, { duck: 0.5 });
  H("contravention", e.spit8, 0.2, { duck: 0.55, duree: 0.7 });
  H("sting", e.sting8, 0.38, { duck: 0.5 });
  H("mouette", e.permisF + 0.3, 0.14, { duck: 0.6 });
  return valides(c.sons);
}
