/**
 * Lieu « olympique » (Barcelone 1992, scène 5, mots 78 à 161) — bande son : bruitages synthétisés par scripts/gen-sfx-sportif-d.ts (video/public/sfx/sportif/olympique/),
 * AUCUNE voix, aucune musique, aucun mot de la foule (huée = bruit filtré). Instants calés sur les mots et sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { S } from "./histoire";

const O = (n: string) => `sfx/sportif/olympique/${n}.wav`;
// durées des fichiers (sortie de scripts/gen-sfx-sportif-d.ts)
const DUREE: Record<string, number> = {
  salle: 8, flash: 0.22, "pas-1": 0.4, "pas-2": 0.4, rebond: 0.4, passe: 0.3, dunk: 1.7, buzzer: 1.6, ovation: 5.5, podium: 1.6,
  "pastille-1": 0.6, "pastille-2": 0.6, "pastille-3": 0.6, "pastille-4": 0.6, "pastille-5": 0.6, "pastille-6": 0.6, "pastille-7": 0.6, "pastille-8": 0.6,
  huit: 1.6, plus44: 1.8, medaille: 2.9, medaille2: 2.6, confettis: 2.2,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 2);

export function sons(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const m = (k: number) => d.mot(S, k);
  const ev = d.ev as Record<string, number>;
  const s: Son[] = [];
  // la salle comble : grondement du public pendant toute la séquence
  s.push(boucle(O("salle"), m(78) - 0.3, m(161) + 1.6, 0.3, 1.4));
  // arrivée : ovation courte, flashs
  s.push(H("ovation", ev.olympique_entre - 0.6, 0.22));
  for (const dt of [0.2, 0.7, 1.3, 2.4, 3.1]) s.push(H("flash", m(78) + dt, 0.2));
  // Jordan sort du tunnel et rejoint la ligne : pas sur le parquet
  const marche = repete(O("pas-1"), ev.olympique_entre + 0.4, ev.olympique_ligne, 1.0, 0.22, 0.4);
  const marche2 = repete(O("pas-2"), ev.olympique_entre + 0.9, ev.olympique_ligne, 1.0, 0.2, 0.4);
  s.push(...marche, ...marche2);
  // match rapide : dribble, passe, dunk
  s.push(...repete(O("rebond"), ev.olympique_dribble, ev.olympique_passe, 0.46, 0.34, 0.4));
  s.push(...repete(O("pas-2"), ev.olympique_dribble + 0.1, ev.olympique_passe, 0.34, 0.12, 0.4));
  s.push(H("passe", ev.olympique_passe, 0.5));
  s.push(H("dunk", ev.olympique_dunk - 0.04, 0.7));
  s.push(H("ovation", ev.olympique_dunk + 0.3, 0.3));
  // trio de joie
  s.push(H("ovation", ev.olympique_trio + 0.2, 0.34));
  for (const dt of [0.4, 1.1, 1.8]) s.push(H("flash", ev.olympique_trio + dt, 0.22));
  // podium doré qui monte, buzzer, confettis
  s.push(H("buzzer", ev.olympique_podium - 0.05, 0.4));
  s.push(H("podium", ev.olympique_podium + 0.1, 0.5));
  s.push(H("confettis", ev.olympique_podium + 0.3, 0.34));
  s.push(H("ovation", ev.olympique_podium + 0.5, 0.45));
  // huit pastilles, « 8 – 0 », « +44 »
  for (let k = 0; k < 8; k++) s.push(H(`pastille-${k + 1}`, ev.olympique_pastilles + 0.2 * k, 0.4));
  s.push(H("huit", ev.olympique_huit, 0.5));
  s.push(H("plus44", ev.olympique_ecart, 0.5));
  for (const dt of [0.3, 0.9, 1.6]) s.push(H("flash", ev.olympique_ecart + dt, 0.2));
  // médailles : 1992, puis 1984 qui arrive
  s.push(H("medaille", ev.olympique_medaille1 - 0.1, 0.5));
  s.push(H("medaille2", ev.olympique_medaille2 - 0.45, 0.5));
  for (const dt of [0.1, 0.8, 1.5]) s.push(H("flash", ev.olympique_medaille1 + dt, 0.22));
  return valides(s);
}
