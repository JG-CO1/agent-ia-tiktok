/**
 * Lieu « qatar » (vidéo Messi, scène 5 mots 108 → 265) — bande son : bruitages synthétisés par scripts/gen-sfx-messi-d.ts (video/public/sfx/messi/qatar/),
 * AUCUNE voix (foule = bruit filtré, sans parole ni chant), AUCUNE musique. Instants calés sur les mots et les événements (histoire.ts, jeu.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";

const O = (n: string) => `sfx/messi/qatar/${n}.wav`;
const DUREE: Record<string, number> = {
  applaudir: 5.4, arret: 1.3, artifice: 4.1, "artifice-b": 4.1, boum: 4.6, carillon: 4.6, coeur: 0.9, confettis: 5.8, deception: 4.5, filet: 1.9, frappe: 1.3,
  "nappe-fin": 7, ovation: 10.4, "pas-a": 0.26, "pas-b": 0.26, pastille: 1.8, "pastille-grave": 1.8, ralenti: 3, rugissement: 7.5, sifflet: 1.45,
  "sifflet-fin": 2.6, tension: 8, touche: 1.3, "marche-0": 4, "marche-1": 4, "marche-2": 4, "marche-3": 4, "marche-4": 4,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const pas = (t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(i % 2 ? "pas-b" : "pas-a", t, v));
  return s;
};
/** But : frappe, filet, clameur (ou déception si `contre`). */
const but = (tK: number, vol: number, contre = false): Son[] => [
  H("frappe", tK, 0.7),
  H("filet", tK + vol, 0.5),
  contre ? H("deception", tK + vol + 0.1, 0.42) : H("rugissement", tK + vol + 0.05, 0.42),
];

export function sonsQatar(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const e = d.ev as Record<string, number>;
  const s: Son[] = [];
  const debut = e.qatar_p01;
  const fin = e.qatar_fin;
  // ambiances : vent du désert, foule ardente, puis tendue pendant la finale, ovation finale
  s.push(boucle(O("vent"), debut - 0.2, e.qatar_p02 + 1.0, 0.3, 1.0));
  s.push(boucle(O("foule"), debut + 0.4, e.qatar_p07, 0.26, 1.2));
  s.push(boucle(O("foule-tendue"), e.qatar_p07 - 0.4, e.qatar_42, 0.26, 1.0));
  s.push(boucle(O("foule"), e.qatar_42, fin + 0.8, 0.3, 1.2));
  // QATAR 2022 : feux d'artifice lointains
  s.push(H("artifice", e.qatar_2022 - 0.6, 0.35));
  s.push(H("artifice-b", e.qatar_2022 + 0.6, 0.28));
  // tout commence mal : clameur adverse, 1 – 2, le penalty de Messi
  s.push(H("rugissement", e.qatar_p02 + 0.1, 0.3));
  s.push(H("boum", e.qatar_12 - 0.03, 0.55));
  s.push(...but(e.qatar_pen1, 0.36));
  // l'escalier doré : une note par marche, pas
  for (let i = 0; i < 5; i++) s.push(H(`marche-${i}`, e.qatar_p04 + 0.5 + i * ((e.qatar_p05 - e.qatar_p04 - 0.9) / 4), 0.42));
  s.push(...pas(e.qatar_p04 + 0.3, e.qatar_p05 - 0.2, 0.36, 0.22));
  // la finale du 18 décembre
  s.push(H("rugissement", e.qatar_date, 0.35));
  s.push(H("sifflet", e.qatar_france + 0.2, 0.4));
  // 1 – 0, 2 – 0
  s.push(...but(e.qatar_tir10, 0.34));
  s.push(...repete(O("touche"), e.qatar_tir10 + 0.9, e.qatar_tir20 - 0.1, 0.45, 0.28, 1.3));
  s.push(...but(e.qatar_tir20, 0.42));
  // 80' : 2 – 1, 2 – 2
  s.push(H("tension", e.qatar_80 - 0.3, 0.3));
  s.push(...but(e.qatar_tir21, 0.34, true));
  s.push(...but(e.qatar_tir22, 0.4, true));
  s.push(H("pastille-grave", e.qatar_tir22 + 0.45, 0.4));
  // prolongation : 3 – 2 ; penalty adverse : 3 – 3
  s.push(...repete(O("touche"), e.qatar_p08 + 0.25, e.qatar_tir32 - 0.15, 0.4, 0.3, 1.3));
  s.push(...but(e.qatar_tir32, 0.3));
  s.push(H("tension", e.qatar_p09 + 0.1, 0.3));
  s.push(...but(e.qatar_tir33, 0.34, true));
  s.push(H("pastille-grave", e.qatar_trois, 0.38));
  // tirs au but : le sien, puis l'arrêt du gardien
  s.push(H("tension", e.qatar_tab - 0.5, 0.32));
  s.push(...repete(O("coeur"), e.qatar_tab, e.qatar_tabArret - 0.1, 0.85, 0.34, 0.9));
  s.push(H("pastille", e.qatar_tab + 0.3, 0.38));
  s.push(...but(e.qatar_tabMessi, 0.34));
  s.push(H("pastille", e.qatar_tabMessi + 0.4, 0.45));
  s.push(H("frappe", e.qatar_tabArret, 0.65));
  s.push(H("arret", e.qatar_tabArret + 0.4, 0.7));
  s.push(H("pastille-grave", e.qatar_tabArret + 0.45, 0.4));
  s.push(H("rugissement", e.qatar_tabArret + 0.45, 0.45));
  // le dernier tir (ralenti) : cœur, frappe sourde, filet, 4 – 2, sifflet final, explosion
  s.push(...repete(O("coeur"), e.qatar_p11 + 0.2, e.qatar_tabMontiel, 0.75, 0.4, 0.9));
  s.push(H("ralenti", e.qatar_p11 + 0.5, 0.55));
  s.push(H("frappe", e.qatar_tabMontiel, 0.65));
  s.push(H("filet", e.qatar_tabMontiel + 0.34 / 0.45, 0.5));
  s.push(H("pastille", e.qatar_tabMontiel + 0.34 / 0.45 + 0.1, 0.45));
  s.push(H("boum", e.qatar_42 - 0.03, 0.6));
  s.push(H("sifflet-fin", e.qatar_42 + 0.1, 0.4));
  s.push(H("rugissement", e.qatar_42 + 0.05, 0.6));
  s.push(H("ovation", e.qatar_42 + 0.6, 0.5));
  // champion : confettis, feux d'artifice ; deuxième trophée : carillon ; ×2 : feux d'artifice, nappe
  s.push(H("confettis", e.qatar_champion, 0.45));
  s.push(H("artifice", e.qatar_champion + 0.2, 0.45));
  s.push(H("artifice-b", e.qatar_monde + 0.3, 0.4));
  s.push(H("ovation", e.qatar_monde, 0.45));
  s.push(H("carillon", e.qatar_p13 + 0.35, 0.5));
  s.push(H("applaudir", e.qatar_meilleur, 0.4));
  s.push(H("artifice", e.qatar_p14 + 0.4, 0.4));
  s.push(H("artifice-b", e.qatar_p14 + 2.1, 0.35));
  s.push(H("nappe-fin", e.qatar_p14 - 0.2, 0.32));
  return valides(s);
}
