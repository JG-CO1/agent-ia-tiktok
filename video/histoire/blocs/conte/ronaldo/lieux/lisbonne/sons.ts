/**
 * Lieu « lisbonne » (vidéo Ronaldo, scène 2) — bande son : bruitages synthétisés par scripts/gen-sfx-ronaldo-b.ts (video/public/sfx/ronaldo/lisbonne/),
 * AUCUNE voix, AUCUNE musique, aucun chant de foule articulé. Instants calés sur les mots (histoire.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { instants, scenario } from "./histoire";

const O = (n: string) => `sfx/ronaldo/lisbonne/${n}.wav`;
const DUREE: Record<string, number> = {
  applaudir: 4.9, boum: 3.4, casier: 1.8, clameur: 6.5, cloche: 2.0, filet: 1.9, "foule-loin": 4.5, frappe: 1.2, lumiere: 6.2, "marche-a": 0.28, "marche-b": 0.28,
  "pas-a": 0.26, "pas-b": 0.26, passe: 1.2, porte: 1.5, projecteur: 3.2, ralenti: 3.4, rugissement: 7.0, "sifflet-fin": 2.6, sifflet: 1.3, tictac: 4.7, touche: 0.25,
  valise: 1.6, whoosh: 0.6,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const serie = (a: string, b: string, t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(i % 2 ? b : a, t, v));
  return s;
};

export function sonsLisbonne(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const sc = scenario(d.mot);
  const t = sc.t;
  const k = instants(t);
  const s: Son[] = [];
  // ---------- Lisbonne vue du ciel : ville, mouettes, tram et sa cloche
  s.push(boucle(O("ville"), t.debut - 0.1, t.nuit + 0.1, 0.3, 0.6));
  s.push(boucle(O("mouettes"), t.debut - 0.1, t.nuit + 0.1, 0.22, 0.6));
  s.push(boucle(O("tram"), t.debut - 0.1, t.nuit + 0.1, 0.32, 0.8));
  s.push(boucle(O("vent"), t.debut - 0.1, t.nuit, 0.12, 0.8));
  s.push(H("cloche", t.debut + 0.7, 0.34));
  s.push(H("cloche", t.ville + 0.3, 0.22));
  // ---------- la nuit au dortoir
  s.push(boucle(O("nuit"), t.nuit - 0.15, t.entr + 0.1, 0.3, 0.5));
  s.push(H("tictac", t.nuit + 0.2, 0.22));
  s.push(H("whoosh", t.entr - 0.25, 0.2));
  // ---------- entraînement : slalom, frappes répétées
  s.push(boucle(O("oiseaux"), t.entr - 0.1, t.aout + 0.1, 0.18, 0.5));
  s.push(boucle(O("vent"), t.seance - 0.1, t.aout + 0.1, 0.12, 0.6));
  s.push(H("sifflet", t.entr + 0.05, 0.22));
  s.push(...serie("touche", "touche", k.sl0 + 0.35, k.slFin, 0.36, 0.42));
  s.push(...serie("pas-a", "pas-b", k.sl0 + 0.4, k.slFin, 0.18, 0.18));
  k.tf.forEach((x, i) => {
    s.push(H("frappe", x, 0.72));
    s.push(H("filet", x + 0.42, 0.5));
    if (i < 2) s.push(...serie("pas-a", "pas-b", x + 0.4, k.tf[i + 1] - 0.4, 0.17, 0.14));
  });
  // ---------- 14 août 2002 : stade, entrée, match, 0 – 0
  s.push(boucle(O("foule"), t.aout - 0.1, t.jeune + 0.8, 0.3, 0.6));
  s.push(boucle(O("flashs"), t.aout, t.jeune, 0.1, 0.8));
  s.push(H("boum", t.aout + 0.1, 0.34));
  s.push(H("boum", t.ans17, 0.26));
  s.push(H("sifflet", t.cr + 0.05, 0.3));
  s.push(H("rugissement", t.cr + 0.4, 0.42));
  s.push(...serie("pas-a", "pas-b", t.cr + 0.3, t.match - 0.1, 0.2, 0.2));
  s.push(H("passe", t.match + 0.35, 0.45));
  s.push(...serie("touche", "touche", t.ligue - 0.2, t.ligue + 2.6, 0.34, 0.34));
  s.push(H("boum", t.ligue, 0.24));
  s.push(H("passe", t.ligue + 2.6, 0.5));
  s.push(H("passe", t.inter + 0.2, 0.42));
  s.push(H("sifflet-fin", t.zero - 0.75, 0.5));
  s.push(H("applaudir", t.zero + 0.5, 0.32));
  // ---------- la porte de lumière
  s.push(H("foule-loin", t.jeune, 0.5));
  s.push(H("lumiere", t.jeune + 0.2, 0.42));
  s.push(...serie("marche-a", "marche-b", t.jeune + 0.1, t.puis - 0.4, 0.42, 0.22));
  // ---------- la soirée qui change tout : projecteurs un à un, match face aux rouges
  for (let i = 0; i < 8; i++) s.push(H("projecteur", t.puis + 0.35 + i * 0.32, 0.36 - i * 0.015));
  s.push(boucle(O("foule-calme"), t.puis + 0.6, t.match2 + 0.6, 0.22, 1.2));
  s.push(boucle(O("foule"), t.match2, t.plusieurs + 0.2, 0.3, 0.8));
  s.push(H("sifflet", t.match2 + 0.1, 0.28));
  s.push(H("passe", t.man + 0.2, 0.42));
  s.push(H("ralenti", k.dr0 - 0.35, 0.55));
  s.push(...serie("touche", "touche", k.dr0 - 0.3, k.dr1, 0.6, 0.3));
  for (let i = 1; i <= 3; i++) s.push(H("whoosh", k.tDr(i) - 0.1, 0.3));
  s.push(H("clameur", t.meme - 1.2, 0.55));
  s.push(H("rugissement", t.meme + 0.1, 0.5));
  s.push(H("applaudir", t.impress, 0.42));
  // ---------- le couloir : porte, casier, la valise se ferme
  s.push(boucle(O("couloir"), t.plusieurs - 0.15, t.fin + 0.4, 0.3, 0.4));
  s.push(boucle(O("foule-calme"), t.plusieurs - 0.15, t.fin + 0.4, 0.08, 0.6));
  s.push(H("porte", t.plusieurs + 0.2, 0.34));
  s.push(H("casier", t.recruter + 0.3, 0.2));
  s.push(H("valise", t.club - 0.12, 0.62));
  return valides(s);
}
