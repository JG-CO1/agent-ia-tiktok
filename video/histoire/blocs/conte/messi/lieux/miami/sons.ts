/**
 * Lieu « miami » (vidéo Messi, scène 6) — bande son : bruitages synthétisés par scripts/gen-sfx-messi-c.ts (video/public/sfx/messi/miami/),
 * AUCUNE voix, AUCUNE musique, aucun chant de foule articulé. Instants calés sur les mots (histoire.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { scenario } from "./histoire";

const O = (n: string) => `sfx/messi/miami/${n}.wav`;
const DUREE: Record<string, number> = {
  applaudir: 4.9, boum: 3.4, confettis: 5.8, defile: 2.6, filet: 1.9, flashs: 8, frappe: 1.2, nappe: 6, ovation: 10.4, "pas-a": 0.26, "pas-b": 0.26,
  passe: 1.2, rugissement: 7.5, "sifflet-fin": 2.0, sifflet: 1.45, survol: 3.4, "tintement-0": 4.4, "tintement-1": 4.4, "tintement-2": 4.4, "tintement-3": 4.4,
  "tintement-4": 4.4,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const pas = (t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(i % 2 ? "pas-b" : "pas-a", t, v));
  return s;
};
const tinte = (t: number, i: number, v = 0.42) => H(`tintement-${i % 5}`, t, v);

export function sonsMiami(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const sc = scenario(d.mot);
  const t = sc.t;
  const s: Son[] = [];
  // ---------- 2023 : huit sphères
  s.push(boucle(O("foule-calme"), t.debut - 0.05, t.ville + 0.3, 0.2, 0.8));
  s.push(H("nappe", t.debut + 0.1, 0.3));
  for (let i = 0; i < 7; i++) s.push(tinte(t.debut + 0.15 + i * 0.2, i, 0.16));
  s.push(tinte(t.ballon - 0.15, 4, 0.55));
  s.push(H("boum", t.huitieme - 0.03, 0.35));
  s.push(H("applaudir", t.huitieme, 0.35));
  // ---------- Miami : survol de l'océan, vent, puis le stade
  s.push(boucle(O("mer"), t.ville - 0.2, t.lcup, 0.32, 0.5));
  s.push(boucle(O("vent"), t.ville - 0.2, t.lcup, 0.2, 0.5));
  s.push(H("survol", t.ville, 0.4));
  s.push(boucle(O("foule"), t.rejoint, t.copa + 0.2, 0.28, 0.8));
  s.push(H("rugissement", t.miami, 0.35));
  // ---------- Leagues Cup
  s.push(tinte(t.remporte, 2, 0.45));
  s.push(H("rugissement", t.remporte + 0.05, 0.5));
  s.push(H("confettis", t.remporte + 0.1, 0.35));
  s.push(boucle(O("flashs"), t.lcup, t.shield0, 0.12, 0.6));
  // ---------- Supporters' Shield
  s.push(H("boum", t.an2024 + 0.15, 0.4));
  s.push(...pas(t.shield0 + 0.1, t.gagne - 0.4, 0.3, 0.14));
  s.push(tinte(t.gagne, 3, 0.5));
  s.push(H("ovation", t.gagne + 0.05, 0.4));
  s.push(H("confettis", t.gagne + 0.1, 0.3));
  // ---------- Copa América 2024
  s.push(tinte(t.copa + 0.1, 0, 0.35));
  s.push(tinte(t.deuxieme - 0.1, 1, 0.55));
  s.push(H("rugissement", t.deuxieme, 0.5));
  s.push(H("confettis", t.deuxieme + 0.05, 0.35));
  // ---------- MVP 2024 · 2025
  s.push(boucle(O("foule-calme"), t.mvp - 0.2, t.mls + 0.2, 0.2, 0.8));
  s.push(H("nappe", t.mvp, 0.3));
  s.push(tinte(t.m2024, 2, 0.48));
  s.push(tinte(t.m2025, 3, 0.48));
  s.push(...pas(t.meilleur - 0.5, t.personne - 0.2, 0.42, 0.15));
  s.push(tinte(t.deux, 4, 0.5));
  s.push(tinte(t.deux + 0.08, 1, 0.35));
  s.push(H("applaudir", t.deux + 0.1, 0.3));
  // ---------- 6 décembre 2025 : passes, frappes, filets
  s.push(boucle(O("foule"), t.mls - 0.2, t.wc + 0.2, 0.32, 0.5));
  s.push(boucle(O("flashs"), t.mls, t.wc, 0.12, 0.6));
  s.push(...pas(t.mls, t.bat + 0.8, 0.2, 0.18));
  const passes = (sc.actions["miami.lm"] ?? []).filter((a) => a.n === "passe");
  for (const p of passes) s.push(H("passe", p.t0 + 0.3, 0.5));
  for (const [, f] of sc.filets) {
    s.push(H("frappe", f - 0.42, 0.5));
    s.push(H("filet", f, 0.55));
    s.push(H("rugissement", f + 0.05, 0.5));
  }
  s.push(H("boum", t.trois - 0.03, 0.42));
  s.push(H("sifflet-fin", t.coupe - 0.3, 0.35));
  // ---------- MLS Cup
  s.push(tinte(t.coupe + 0.05, 0, 0.5));
  s.push(H("ovation", t.coupe + 0.1, 0.5));
  s.push(H("confettis", t.coupe + 0.3, 0.35));
  for (let i = 0; i < 5; i++) s.push(H("boum", t.coupe + 0.75 + i * 0.6, 0.1));
  // ---------- 2026 : entrée des équipes, la finale perdue
  s.push(boucle(O("foule"), t.wc - 0.2, t.perd + 0.6, 0.26, 0.6));
  s.push(...pas(t.wc, t.finale - 0.4, 0.5, 0.14));
  s.push(H("boum", t.an2026 + 0.05, 0.3));
  s.push(H("boum", t.sixieme, 0.3));
  s.push(...pas(t.finale, t.perd - 0.6, 0.2, 0.16));
  s.push(H("sifflet-fin", t.perd - 0.05, 0.4));
  s.push(boucle(O("foule-calme"), t.perd + 0.2, t.adieux + 0.3, 0.18, 0.6));
  // ---------- les adieux
  s.push(H("ovation", t.adieux + 0.1, 0.55));
  s.push(boucle(O("foule"), t.adieux + 0.4, t.suite + 0.2, 0.26, 1.0));
  s.push(boucle(O("flashs"), t.adieux, t.suite, 0.14, 0.6));
  s.push(H("applaudir", t.adieuxMot, 0.4));
  s.push(H("defile", t.cent208 - 0.2, 0.32));
  s.push(H("boum", t.cent208 + 0.78, 0.32));
  s.push(H("defile", t.cent126 - 0.15, 0.3));
  s.push(H("boum", t.buts + 0.18, 0.32));
  // ---------- il continue
  s.push(boucle(O("foule-calme"), t.suite - 0.2, t.fin + 0.3, 0.2, 0.4));
  s.push(boucle(O("vent"), t.suite - 0.2, t.fin + 0.3, 0.14, 0.4));
  s.push(...pas(t.suite, t.fin, 0.17, 0.2));
  s.push(H("nappe", t.continue - 0.6, 0.28));
  return valides(s);
}
