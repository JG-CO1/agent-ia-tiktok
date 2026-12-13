/**
 * Lieu « epreuves » (vidéo Messi, scène 4) — bande son : bruitages synthétisés par scripts/gen-sfx-messi-d.ts (video/public/sfx/messi/epreuves/),
 * AUCUNE voix (foule = bruit filtré, sans parole ni chant), AUCUNE musique. Instants calés sur les mots et les événements (histoire.ts, jeu.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";

const O = (n: string) => `sfx/messi/epreuves/${n}.wav`;
const DUREE: Record<string, number> = {
  applaudir: 4.4, boum: 4.6, coeur: 0.9, deception: 5, filet: 1.9, flashs: 6, frappe: 1.3, "nappe-fin": 6, papiers: 3, "pas-a": 0.26, "pas-b": 0.26,
  pastille: 1.8, "pastille-grave": 1.8, ralenti: 3, rugissement: 7, sifflet: 1.45, "sifflet-fin": 2.6, tension: 8, tictac: 5.6, touche: 1.3,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const pas = (t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(i % 2 ? "pas-b" : "pas-a", t, v));
  return s;
};

export function sonsEpreuves(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const e = d.ev as Record<string, number>;
  const s: Son[] = [];
  const debut = e.epreuves_p01;
  const fin = e.epreuves_fin;
  // ambiances : pluie battante (qui s'arrête pendant « les années passent »), pluie fine pour la question, foule sourde
  s.push(boucle(O("pluie"), debut - 0.3, e.epreuves_p13 + 2.2, 0.32, 1.5));
  s.push(boucle(O("pluie-fine"), e.epreuves_p13 + 2.5, fin + 0.6, 0.2, 1.2));
  s.push(boucle(O("foule-pluie"), e.epreuves_p02, e.epreuves_p10, 0.2, 1.5));
  s.push(boucle(O("foule-pluie"), e.epreuves_p11, e.epreuves_p12 + 0.4, 0.2, 0.8));
  // 2014 : sortie du tunnel, prolongation, 0 – 1, trophée
  s.push(...pas(e.epreuves_p02 + 0.3, e.epreuves_p03 - 0.2, 0.33, 0.22));
  s.push(H("rugissement", e.epreuves_2014, 0.3));
  s.push(...repete(O("touche"), e.epreuves_p03 + 0.2, e.epreuves_p03 + 3.2, 0.55, 0.3, 1.3));
  s.push(H("sifflet-fin", e.epreuves_01 - 0.75, 0.4));
  s.push(H("boum", e.epreuves_01 - 0.03, 0.6));
  s.push(H("deception", e.epreuves_01 + 0.2, 0.45));
  s.push(H("applaudir", e.epreuves_trophee, 0.25));
  // 2015 : ballon qui roule, 120', tirs au but, le sien réussi, 1 – 4
  s.push(H("touche", e.epreuves_p05 + 0.1, 0.3));
  s.push(H("sifflet", e.epreuves_santiago, 0.35));
  s.push(H("tension", e.epreuves_tab15, 0.3));
  s.push(H("frappe", e.epreuves_tir15, 0.7));
  s.push(H("filet", e.epreuves_tir15 + 0.36, 0.5));
  s.push(H("pastille", e.epreuves_tir15 + 0.46, 0.45));
  s.push(H("pastille-grave", e.epreuves_chili15 + 0.3, 0.4));
  s.push(H("pastille-grave", e.epreuves_chili15 + 0.75, 0.4));
  s.push(H("boum", e.epreuves_14 - 0.08, 0.65));
  s.push(H("rugissement", e.epreuves_14, 0.35));
  // 2016 : New York, encore les tirs au but ; le tir passe au-dessus (ralenti)
  s.push(H("tension", e.epreuves_tab16 - 0.5, 0.32));
  s.push(...repete(O("coeur"), e.epreuves_tab16 + 0.6, e.epreuves_p08 + 1.1, 0.85, 0.35, 0.9));
  s.push(H("ralenti", e.epreuves_p08 + 0.3, 0.55));
  s.push(H("frappe", e.epreuves_p08 + 1.15, 0.6));
  s.push(H("deception", e.epreuves_p08 + 2.0, 0.5));
  s.push(H("boum", e.epreuves_24 - 0.05, 0.6));
  s.push(H("rugissement", e.epreuves_24 + 0.1, 0.3));
  // le brassard : pas qui s'éloignent, puis reviennent
  s.push(...pas(e.epreuves_annonce + 1.3, e.epreuves_annonce + 2.8, 0.4, 0.3));
  s.push(...pas(e.epreuves_revient, e.epreuves_revient + 1.05, 0.38, 0.3));
  // 2018 : course, 3 – 4
  s.push(...repete(O("touche"), e.epreuves_p11 + 0.2, e.epreuves_p11 + 2.6, 0.5, 0.3, 1.3));
  s.push(H("sifflet-fin", e.epreuves_34 - 0.8, 0.4));
  s.push(H("boum", e.epreuves_34 - 0.03, 0.6));
  s.push(H("deception", e.epreuves_34 + 0.2, 0.4));
  // critiques : déclencheurs, papiers ; les années passent : tic-tac ; la question : nappe
  s.push(H("flashs", e.epreuves_p12 + 0.2, 0.35));
  s.push(H("papiers", e.epreuves_critique, 0.4));
  s.push(H("papiers", e.epreuves_reproche + 0.3, 0.32));
  s.push(H("tictac", e.epreuves_p13 + 0.1, 0.42));
  s.push(H("nappe-fin", e.epreuves_p14 - 0.3, 0.32));
  return valides(s);
}
