/**
 * Lieu « finale » (vidéo LeBron, finale 2016) — bande son : bruitages synthétisés par scripts/gen-sfx-lebron-d.ts (video/public/sfx/lebron/finale/),
 * AUCUNE voix (foule = bruit filtré, sans parole ni chant), AUCUNE musique. Instants calés sur les mots et les événements (histoire.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";

const O = (n: string) => `sfx/lebron/finale/${n}.wav`;
const DUREE: Record<string, number> = {
  rugissement: 7.5, ovation: 10.4, applaudir: 5.4, buzzer: 3.1, confettis: 5.8, silence: 3, tension: 9, ralenti: 3, montee: 3, contre: 1.7, boum: 3.4, pastille: 1, "pastille-grave": 1,
  "rebond-a": 1.1, "rebond-b": 1.1, "crisse-a": 0.16, "crisse-b": 0.2, "pas-a": 0.26, "pas-b": 0.26, saut: 0.45, coeur: 0.9,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const dribble = (t0: number, t1: number, pas: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pas, i++) s.push(H(i % 2 ? "rebond-b" : "rebond-a", t, v));
  return s;
};
const pas = (t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(i % 2 ? "pas-b" : "pas-a", t, v));
  return s;
};

export function sonsFinale(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const ev = d.ev as Record<string, number>;
  const s: Son[] = [];
  const debut = ev.finale_debut;
  const fin = ev.finale_fin;
  // ambiances : foule adverse électrique, puis tendue ; elle se tait sur le score final ; la liesse prend le relais
  s.push(boucle(O("foule-adverse"), debut - 0.2, ev.finale_jeu + 0.4, 0.34, 1.0));
  s.push(boucle(O("flashs"), debut, fin, 0.16, 1.0));
  s.push(boucle(O("foule-tendue"), ev.finale_jeu - 0.2, ev.finale_9389 + 0.3, 0.34, 1.0));
  // série : 1 – 3 (coup grave), cœur au bord de l'élimination, 2 – 3 et 3 – 3 (coups clairs)
  s.push(H("boum", ev.finale_13 - 0.05, 0.55));
  s.push(...repete(O("coeur"), ev.finale_bord + 0.1, ev.finale_reunion + 1.2, 0.9, 0.42, 0.9));
  s.push(H("pastille", ev.finale_23, 0.5));
  s.push(H("pastille", ev.finale_33, 0.55));
  // septième match : la salle gronde ; égalité 89 – 89 ; tension qui monte jusqu'au contre
  s.push(H("rugissement", ev.finale_m7 + 0.1, 0.35));
  s.push(H("tension", ev.finale_jeu, 0.36));
  s.push(H("pastille-grave", ev.finale_egal, 0.45));
  s.push(...repete(O("coeur"), ev.finale_egal + 0.3, ev.finale_ca, 0.8, 0.35, 0.9));
  s.push(...dribble(ev.finale_jeu + 0.2, ev.finale_ca - 0.1, 0.42, 0.3));
  // contre-attaque : dribble rapide, pas de course, crissements
  s.push(H("crisse-a", ev.finale_ca + 0.3, 0.45));
  s.push(...dribble(ev.finale_ca + 0.4, ev.finale_att_saut - 0.25, 0.3, 0.42));
  s.push(...pas(ev.finale_ca + 0.6, ev.finale_lbj_saut - 0.05, 0.2, 0.34));
  s.push(H("crisse-b", ev.finale_surgit, 0.4));
  // le contre au ralenti : montée, sauts, coup sec, puis la salle se tait
  s.push(H("montee", ev.finale_att_saut - 1.2, 0.45));
  s.push(H("saut", ev.finale_att_saut, 0.5));
  s.push(H("ralenti", ev.finale_att_saut + 0.05, 0.55));
  s.push(H("saut", ev.finale_lbj_saut, 0.6));
  s.push(H("contre", ev.finale_contact - 0.02, 0.95));
  s.push(H("silence", ev.finale_contact + 0.05, 0.5));
  s.push(H("rebond-a", ev.finale_contact + 0.62, 0.5));
  // date, score final, sirène, explosion de joie
  s.push(H("boum", ev.finale_9389 - 0.05, 0.6));
  s.push(H("buzzer", ev.finale_buzzer, 0.6));
  s.push(H("rugissement", ev.finale_buzzer + 0.05, 0.8));
  s.push(H("confettis", ev.finale_buzzer + 0.1, 0.5));
  s.push(H("pastille", ev.finale_43, 0.5));
  s.push(H("ovation", ev.finale_43 - 0.4, 0.55));
  s.push(H("applaudir", ev.finale_genoux, 0.4));
  return valides(s);
}
