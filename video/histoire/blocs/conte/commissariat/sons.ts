/**
 * « Le commissariat des tickets » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), TRÈS discrète sous les voix,
 * en tapis CONTINU (coussin majeur jamais coupé : aucune pause comique ne tombe au silence total) ; « ticks » guillerets pendant les allers-retours
 * à la machine, tension qui monte jusqu'à « Ça suffit ! », arpège rapide pendant le craquage, coussin plus présent pour la chute finale.
 * Bruitages synthétisés (video/public/sfx/commissariat/, src/audio/synth-commissariat.ts ; aucune voix) calés sur les MOTS et les événements de
 * l'histoire (jamais de temps fixe). Les sons forts (tampon, porte, chute, sirène) sont plafonnés (0,3 à 0,5).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { IMPRESSION, R, t, tickets } from "./histoire";

const O = (n: string) => `sfx/commissariat/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("tampon")]: 0.42,
  [O("porte")]: 0.45,
  [O("chute")]: 0.5,
  [O("chaise")]: 0.42,
  [O("sirene")]: 0.22,
  [O("boing")]: 0.42,
  [O("dingdong")]: 0.35,
  [O("plante")]: 0.4,
  [O("portiere")]: 0.38,
  [O("guirlande")]: 0.3,
};

export function sonsCommissariat(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const c = chef(m, d);
  const fin = d.fin;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const s = (k: number) => t(d, k, 0) - 0.15;
  const pas = (t0: number, t1: number, dt: number, vol: number, course = false) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(course ? (i % 2 ? "course-b" : "course-a") : i % 2 ? "pas-b" : "pas-a", tp, vol);
  };

  // ---------------------------------------------------------------- Musique (très discrète, jamais de silence complet)
  const NIV: Pt[] = [[0, 0.42]]; // relevé après contrôle du rendu : à 0,17 les pauses comiques tombaient à −63 dB (silence)
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  // coussin continu : niveau propre (pas NIV) — mesuré après rendu, les pauses doivent rester vers −40 dB (jamais de silence), ≈ 20 dB sous les voix
  c.piste(STEM("pad-majeur"), 0.85, 0.6, (x) => lire([[0, 0.72], [0.6, 0.8], [e.suffit - 0.4, 0.8], [e.suffit, 0.72], [e.auSol + 0.4, 0.72], [e.auSol + 1.2, 0.72], [s(6) - 0.4, 0.72], [s(6) + 0.6, 0.85], [fin - 0.6, 0.85], [fin, 0.3]], x));
  M("ticks", 0.8, [[0, 0], [e.prenez1, 0], [e.prenez1 + 0.5, 0.32], [s(1) - 0.3, 0.32], [s(1), 0.12], [e.prenez2, 0.12], [e.prenez2 + 0.4, 0.3], [e.passe - 0.2, 0.3], [e.passe, 0.2], [e.ticket5 - 0.4, 0.2], [e.ticket5, 0]]);
  M("arpege-majeur", 0.7, [[0, 0], [e.tres - 0.2, 0], [e.tres + 0.2, 0.3], [e.livre + 0.6, 0.3], [e.livre + 1.2, 0]]);
  M("tension", 0.8, [[e.ticket5 - 0.2, 0], [e.ticket5 + 0.4, 0.2], [e.eclipse, 0.38], [e.suffit - 0.03, 0.5], [e.suffit + 0.2, 0.25], [e.marre, 0]]);
  M("arpege-rapide", 0.8, [[e.marre - 0.2, 0], [e.marre + 0.1, 0.42], [e.auSol - 0.05, 0.42], [e.auSol + 0.25, 0], [e.guirlande0 - 0.2, 0], [e.guirlande0 + 0.3, 0.25], [e.guirlande1, 0.25], [e.guirlande1 + 0.5, 0]]);
  M("basse", 0.7, [[e.marre - 0.2, 0], [e.marre + 0.1, 0.3], [e.auSol, 0.3], [e.auSol + 0.2, 0]]);

  // ---------------------------------------------------------------- Le gag qui revient : bouton, impression, « pling », arrachage
  const tk = tickets(e);
  for (const k of tk) {
    if (k.bouton !== null) H("bip", k.bouton - 0.02, 0.3);
    H("impression", k.imp, 0.32, { duree: IMPRESSION + 0.05 });
    H("pling", k.imp + IMPRESSION + 0.02, 0.24);
    if (k.qui !== "guirlande") H(k.num.length % 2 ? "dechire" : "dechire-b", k.arr - 0.06, 0.26);
  }

  // ---------------------------------------------------------------- 1 L'urgence
  H("portiere", 0.02, 0.38);
  pas(0.12, e.porte1 - 0.05, 0.15, 0.2, true);
  H("porte", e.porte1 - 0.08, 0.45, { duck: 0.5 });
  H("papiers", e.porte1 + 1.02, 0.32);
  H("tampon", e.porte1 + 1.0, 0.22);
  pas(e.porte1 + 0.12, e.porte1 + 1.05, 0.16, 0.22, true);
  pas(e.prenez1 + 0.15, (tk[0].bouton ?? 0) - 0.1, 0.17, 0.18, true);
  pas(e.troisQ + 0.5, e.mais1 + 0.2, 0.3, 0.16);
  pas(e.alors1 + 0.4, (tk[1].bouton ?? 0) - 0.15, 0.3, 0.14);
  // ---------------------------------------------------------------- 2 Le braqueur
  H("porte-douce", e.porte2, 0.3);
  pas(e.porte2 + 0.2, e.cest2 + 0.2, 0.42, 0.12);
  pas(e.prenez2 + 0.4, (tk[2].bouton ?? 0) - 0.2, 0.42, 0.12);
  pas(e.tres + 0.1, e.livre - 0.5, 0.42, 0.12);
  // ---------------------------------------------------------------- 3 Le formulaire
  pas(e.maisLui + 0.25, e.arretez + 0.55, 0.28, 0.16);
  H("tampon", e.formulaire - 0.04, 0.22);
  pas(e.alors3 + 0.4, (tk[3].bouton ?? 0) - 0.15, 0.3, 0.14);
  // ---------------------------------------------------------------- 4 La file
  pas(e.passe + 0.1, e.passe + 0.95, 0.24, 0.18);
  H("sirene", e.resquille - 0.05, 0.22, { duck: 0.5 });
  H("rembobine", e.retour + 0.05, 0.3, { duck: 0.5 });
  // ---------------------------------------------------------------- 5 Le craquage
  H("vapeur", e.suffit + 0.05, 0.3, { duck: 0.5 });
  H("chaise", e.coup - 0.02, 0.42);
  H("plante", e.lance, 0.4);
  H("glisse", e.glisse - 0.04, 0.38);
  H("boing", e.glisse + 0.12, 0.42, { duck: 0.5 });
  H("chute", e.surChaises - 0.02, 0.5, { duck: 0.4 });
  H("sirene", e.usager - 0.1, 0.2, { duck: 0.5 });
  H("guirlande", e.guirlande0, 0.3, { duree: Math.min(duree(O("guirlande")), e.guirlande1 - e.guirlande0 + 0.1) });
  // ---------------------------------------------------------------- 6 La plainte
  H("dechire-b", e.releve + 0.05, 0.26); // la guirlande arrachée de la fente quand il se relève
  pas(e.debout6 + 0.1, e.contre - 0.15, 0.32, 0.14);
  pas(e.choque + 0.35, e.plainteSoi + 1.25, 0.3, 0.15);
  H("tampon", e.dattente - 0.02, 0.4);
  H("tampon", e.martin1 - 0.02, 0.42);
  pas(e.alors6 + 0.35, (tk[6].bouton ?? 0) - 0.15, 0.38, 0.13);
  // ---------------------------------------------------------------- 7 L'attente
  pas(e.finHeures + 0.0, e.onA + 0.4, 0.38, 0.12);
  H("chaise", e.onA + 0.6, 0.16);
  H("fontaine", e.onA + 1.0, 0.18);
  H("dingdong", e.dingdong, 0.35, { duck: 0.5 });
  void s;
  return valides(c.sons);
}
