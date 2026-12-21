/**
 * Lieu « riyad » (vidéo Ronaldo, agent D) — bande son : bruitages synthétisés par scripts/gen-sfx-ronaldo-d.ts (video/public/sfx/ronaldo/riyad/),
 * AUCUNE voix (foule = bruit filtré, sans parole ni chant), AUCUNE musique. Instants calés sur les mots (histoire.ts) et sur l'action (jeu.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";

const O = (n: string) => `sfx/ronaldo/riyad/${n}.wav`;
const DUREE: Record<string, number> = {
  applaudir: 5.4, "artifice-b": 4.1, artifice: 4.1, avion: 7.0, boum: 4.6, "carillon-grave": 4.6, carillon: 4.6, coeur: 0.9, compteur: 0.12, confettis: 5.8,
  filet: 1.9, flashs: 6.0, frappe: 1.3, "nappe-fin": 7.0, ovation: 10.4, "pas-a": 0.26, "pas-b": 0.26, "pas-c": 0.3, "pas-d": 0.3, rugissement: 7.5,
  "sifflet-fin": 2.6, sifflet: 1.45, souffle: 7.5, tambours: 13.5, tension: 8.0, tete: 1.2, touche: 1.3, "whoosh-long": 2.2, whoosh: 1.0,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const pas = (t0: number, t1: number, pe: number, v: number, a = "pas-a", b = "pas-b"): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(i % 2 ? b : a, t, v));
  return s;
};
/** compteur qui défile : tics de plus en plus espacés */
const defile = (t0: number, t1: number, v: number, n = 16): Son[] => {
  const s: Son[] = [];
  for (let i = 0; i < n; i++) s.push(H("compteur", t0 + (t1 - t0) * (1 - (1 - i / n) ** 1.8), v));
  return s;
};

export function sonsRiyad(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const e = d.ev as Record<string, number>;
  const s: Son[] = [];
  // ========================================================= SCÈNE 5
  // R01 : le désert au couchant, le vent, le sable ; l'avion qui passe
  s.push(boucle(O("vent-desert"), e.riyad_r01 - 0.3, e.riyad_r02 + 0.6, 0.3, 0.9));
  s.push(H("whoosh-long", e.riyad_r01 - 0.5, 0.26));
  s.push(H("avion", e.riyad_r01 - 0.6, 0.5));
  s.push(H("carillon-grave", e.riyad_30dec - 0.05, 0.2));
  // R02 : la ville moderne, l'avion qui descend, la façade qui s'illumine
  s.push(boucle(O("ville"), e.riyad_r02 - 0.2, e.riyad_r03 + 0.3, 0.3, 0.8));
  s.push(H("avion", e.riyad_r02 - 0.6, 0.42));
  s.push(H("boum", e.riyad_annonce - 0.05, 0.32));
  s.push(H("flashs", e.riyad_annonce + 0.1, 0.18));
  // R03 : stade plein, tambours, pas dans le tunnel, feux d'artifice
  s.push(H("whoosh", e.riyad_r03 - 0.12, 0.3));
  s.push(boucle(O("foule"), e.riyad_r03 - 0.1, e.riyad_r05 + 0.3, 0.3, 0.9));
  s.push(boucle(O("tambours"), e.riyad_r03 + 0.2, e.riyad_r05, 0.22, 1.0));
  s.push(...pas(e.riyad_r03, e.riyad_r04 - 0.2, 0.4, 0.2, "pas-c", "pas-d"));
  s.push(H("rugissement", e.riyad_r03 + 0.3, 0.34));
  s.push(H("flashs", e.riyad_janvier, 0.22));
  s.push(H("artifice", e.riyad_joue, 0.3));
  // R04 : vue aérienne : vent du désert par-dessus la rumeur lointaine
  s.push(boucle(O("vent-desert"), e.riyad_r04 - 0.2, e.riyad_r05 + 0.3, 0.22, 0.8));
  s.push(H("whoosh-long", e.riyad_r04 - 0.4, 0.26));
  s.push(...repete(O("touche"), e.riyad_r04 + 0.4, e.riyad_r05 - 0.3, 0.9, 0.08, 0.7));
  // R05 : coup d'envoi : rumeur tendue, sifflet, touche de balle
  s.push(boucle(O("foule"), e.riyad_r05 - 0.1, e.riyad_s5fin + 0.4, 0.26, 0.8));
  s.push(H("tension", e.riyad_r05, 0.22));
  s.push(H("sifflet", e.riyad_zero - 0.25, 0.4));
  s.push(H("touche", e.riyad_zero - 0.05, 0.4));
  s.push(...pas(e.riyad_zero + 0.3, e.riyad_r06 - 0.1, 0.22, 0.2));
  // R06 : course, frappe, filet, clameur, feux d'artifice
  const tK6 = e.riyad_marquer + 0.05 - 0.42;
  s.push(...pas(e.riyad_r06 - 0.3, tK6 - 0.3, 0.2, 0.28));
  s.push(...repete(O("touche"), e.riyad_r06 - 0.2, tK6 - 0.4, 0.42, 0.18, 0.7));
  s.push(H("frappe", tK6, 0.7));
  s.push(H("filet", tK6 + 0.42, 0.55));
  s.push(H("rugissement", tK6 + 0.47, 0.55));
  s.push(H("artifice", tK6 + 0.9, 0.36));
  s.push(H("confettis", tK6 + 0.8, 0.3));
  s.push(H("artifice-b", tK6 + 2.0, 0.3));
  s.push(H("nappe-fin", e.riyad_s5fin - 2.6, 0.2));

  // ========================================================= SCÈNE 6
  // S01 : 900 BUTS (symbolique) : souffle grave, frappes et filets en rafale, compteur, boum et carillon
  s.push(H("whoosh", e.riyad_s01 - 0.12, 0.26));
  s.push(H("souffle", e.riyad_s01, 0.3));
  for (let i = 0; i < 12; i++) {
    const u = i / 11;
    const t = e.riyad_s01 + 0.15 + (e.riyad_900 - 0.3 - e.riyad_s01) * (1 - (1 - u) ** 1.6);
    s.push(H("filet", t + 0.5, 0.16 + 0.1 * u));
    if (i % 2 === 0) s.push(H("frappe", t, 0.22));
  }
  s.push(...defile(e.riyad_s01 + 0.15, e.riyad_900 + 0.1, 0.2, 22));
  s.push(H("boum", e.riyad_900, 0.45));
  s.push(H("carillon", e.riyad_900 + 0.05, 0.4));
  s.push(H("rugissement", e.riyad_buts900 + 0.1, 0.3));
  // S02 : le brassard : clameur, tambours, applaudissements des coéquipiers
  s.push(boucle(O("foule"), e.riyad_s02 - 0.2, e.riyad_s04 + 0.3, 0.28, 1.0));
  s.push(boucle(O("tambours"), e.riyad_s02, e.riyad_s03 + 0.3, 0.18, 1.0));
  s.push(H("whoosh", e.riyad_s02 - 0.12, 0.26));
  s.push(H("applaudir", e.riyad_brassard - 0.1, 0.4));
  // S03 : premier but du 16 décembre
  const tK3 = e.riyad_marque + 0.1 - 0.4;
  s.push(H("whoosh", e.riyad_s03 - 0.1, 0.24));
  s.push(H("tension", e.riyad_s03, 0.2));
  s.push(...pas(e.riyad_s03 - 0.2, tK3 - 0.3, 0.2, 0.28));
  s.push(...repete(O("touche"), e.riyad_s03, tK3 - 0.4, 0.42, 0.18, 0.7));
  s.push(H("frappe", tK3, 0.7));
  s.push(H("filet", tK3 + 0.4, 0.55));
  s.push(H("rugissement", tK3 + 0.45, 0.5));
  // S04 : le second, de la tête ; « 4 – 2 »
  const tH = e.riyad_s04 + 0.6;
  s.push(boucle(O("foule-ardente"), e.riyad_s04 - 0.2, e.riyad_s6fin + 0.4, 0.3, 0.9));
  s.push(H("frappe", e.riyad_s04 - 0.3, 0.35));
  s.push(H("tete", tH, 0.6));
  s.push(H("filet", tH + 0.32, 0.55));
  s.push(H("rugissement", tH + 0.36, 0.55));
  s.push(H("boum", e.riyad_42 - 0.1, 0.42));
  s.push(H("sifflet-fin", e.riyad_42 + 0.2, 0.3));
  // S05 : 990 · 991 : ovation, compteur, carillon, confettis, feux d'artifice
  s.push(H("ovation", e.riyad_s05 + 0.05, 0.42));
  s.push(H("confettis", e.riyad_s05 + 0.2, 0.32));
  s.push(H("artifice", e.riyad_s05 + 0.6, 0.3));
  s.push(...defile(e.riyad_990 - 0.5, e.riyad_990 - 0.05, 0.2, 10));
  s.push(H("carillon", e.riyad_990, 0.38));
  s.push(H("compteur", e.riyad_991 - 0.1, 0.34));
  s.push(H("carillon", e.riyad_991 - 0.05, 0.42));
  s.push(H("artifice-b", e.riyad_991 + 0.4, 0.3));
  s.push(H("applaudir", e.riyad_991 + 0.2, 0.36));
  return valides(s);
}
