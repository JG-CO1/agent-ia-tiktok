/**
 * Lieu « stade » (vidéo Messi, scène 3) — bande son : bruitages synthétisés par scripts/gen-sfx-messi-c.ts (video/public/sfx/messi/stade/),
 * AUCUNE voix, AUCUNE musique, aucun chant de foule articulé. Instants calés sur les mots (histoire.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { scenario } from "./histoire";

const O = (n: string) => `sfx/messi/stade/${n}.wav`;
const DUREE: Record<string, number> = {
  applaudir: 4.9, artifice: 4.1, "artifice-b": 4.1, boum: 3.4, confettis: 5.8, "defile-2": 2.2, "defile-3": 3.4, domino: 1.2, filet: 1.9, flashs: 8, frappe: 1.2,
  nappe: 6, ovation: 10.4, "pas-a": 0.26, "pas-b": 0.26, passe: 1.2, ralenti: 3.6, rugissement: 7.5, sifflet: 1.45, "tintement-0": 4.4, "tintement-1": 4.4,
  "tintement-2": 4.4, "tintement-3": 4.4, "tintement-4": 4.4,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const pas = (t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(i % 2 ? "pas-b" : "pas-a", t, v));
  return s;
};
const tinte = (t: number, i: number, v = 0.42) => H(`tintement-${i % 5}`, t, v);

export function sonsStade(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const sc = scenario(d.mot);
  const t = sc.t;
  const s: Son[] = [];
  // ---------- 2005 : rumeur de stade, entrée, passe, lob au ralenti, filet, explosion
  s.push(boucle(O("foule"), t.debut - 0.05, t.u20 + 0.6, 0.32, 1.0));
  s.push(boucle(O("flashs"), t.debut, t.u20, 0.12, 1.0));
  s.push(H("sifflet", t.entre - 0.1, 0.35));
  s.push(...pas(t.entre + 0.3, t.passe + 0.7, 0.24, 0.22));
  s.push(H("passe", t.passe + 0.05, 0.55));
  s.push(H("passe", t.passe + 0.78, 0.3));
  s.push(H("ralenti", t.lobe - 0.4, 0.5));
  s.push(H("frappe", t.lobe + 0.15, 0.55));
  const butT = sc.filets[0]?.[1] ?? t.but;
  s.push(H("filet", butT, 0.6));
  s.push(H("rugissement", butT + 0.05, 0.75));
  s.push(H("ovation", butT + 2.2, 0.4));
  // ---------- U-20 2005 : clameur, confettis
  s.push(H("rugissement", t.u20 + 0.05, 0.45));
  s.push(H("confettis", t.u20 + 0.2, 0.4));
  s.push(boucle(O("foule-calme"), t.c2006 - 0.2, t.mars + 0.2, 0.24, 1.2));
  // ---------- trophées : tintements au mot près
  s.push(tinte(t.c2006 + 0.1, 2, 0.5));
  s.push(H("nappe", t.c2006 + 0.2, 0.3));
  [0, 1, 2].forEach((i) => s.push(tinte(t.quatre + 0.15 + (i + 1) * 0.12, 0, 0.18)));
  s.push(H("boum", t.q4 - 0.05, 0.4));
  s.push(H("applaudir", t.pekin + 0.2, 0.35));
  s.push(tinte(t.medaille + 0.05, 4, 0.5));
  s.push(H("nappe", t.pekin + 0.3, 0.28));
  const on2009 = [t.champ, t.roi, t.ligue, t.termine, t.termine + 0.45, t.termine + 0.9];
  on2009.forEach((x, i) => s.push(tinte(x, i, 0.42)));
  s.push(H("boum", t.six - 0.05, 0.5));
  s.push(H("ovation", t.six + 0.1, 0.35));
  s.push(H("confettis", t.six + 0.1, 0.3));
  s.push(H("nappe", t.bo + 0.1, 0.32));
  s.push(tinte(t.bo + 0.2, 3, 0.45));
  s.push(H("applaudir", t.recoit + 0.2, 0.4));
  [t.encore, t.trois, t.annees].forEach((x, i) => s.push(tinte(x, i + 1, 0.42)));
  // ---------- mars 2012 : cinq frappes, cinq filets, clameurs
  s.push(boucle(O("foule"), t.mars - 0.2, t.record + 0.3, 0.3, 0.6));
  s.push(boucle(O("flashs"), t.mars, t.record, 0.12, 0.6));
  for (const [cote, f] of sc.filets) {
    if (cote < 0 || f < t.mars || f > t.record) continue;
    s.push(H("frappe", f - 0.38, 0.55));
    s.push(H("filet", f, 0.5));
    s.push(H("rugissement", f + 0.05, 0.32));
  }
  // ---------- record : compteur 91, ligne 85, dominos
  s.push(boucle(O("foule-calme"), t.record - 0.2, t.saisons + 0.2, 0.22, 1.0));
  s.push(H("defile-2", t.q91 - 1.3, 0.38));
  s.push(H("boum", t.q91 + 0.7, 0.6));
  s.push(H("rugissement", t.q91 + 0.75, 0.45));
  s.push(H("nappe", t.prec + 0.1, 0.3));
  s.push(tinte(t.q85, 0, 0.35));
  s.push(tinte(t.an1972, 1, 0.3));
  for (let i = 0; i < 13; i++) s.push(H("domino", t.tombent - 0.2 + i * 0.13 + 0.3, 0.32 + 0.02 * i));
  // ---------- compteurs de carrière
  s.push(boucle(O("foule"), t.saisons - 0.2, t.remporte + 0.3, 0.3, 0.6));
  s.push(...pas(t.saisons + 0.1, t.matchs, 0.2, 0.22));
  s.push(H("defile-3", t.saisons + 0.4, 0.36));
  s.push(H("boum", t.m778 + 0.45, 0.42));
  s.push(H("defile-2", t.matchs + 0.1, 0.36));
  for (const [cote, f] of sc.filets) if (cote < 0 && f > t.matchs && f < t.remporte) s.push(H("filet", f, 0.16));
  s.push(H("boum", t.b672 + 0.45, 0.42));
  s.push(boucle(O("foule-calme"), t.remporte - 0.2, t.plus + 0.2, 0.22, 0.6));
  for (let i = 0; i < 12; i++) s.push(tinte(t.remporte + 0.3 + i * 0.1, i, 0.16));
  s.push(H("boum", t.dix - 0.03, 0.45));
  s.push(tinte(t.dix + 0.05, 2, 0.4));
  s.push(H("boum", t.quatre4 - 0.03, 0.45));
  s.push(tinte(t.quatre4 + 0.05, 4, 0.45));
  // ---------- ovation finale, feux d'artifice
  s.push(boucle(O("foule"), t.plus - 0.2, t.fin + 0.2, 0.34, 0.6));
  s.push(H("ovation", t.plus + 0.1, 0.6));
  s.push(H("artifice", t.plus + 0.6, 0.4));
  s.push(H("artifice-b", t.plus + 2.0, 0.35));
  s.push(H("artifice", t.plus + 3.6, 0.32));
  s.push(H("confettis", t.plus + 0.3, 0.3));
  return valides(s);
}
