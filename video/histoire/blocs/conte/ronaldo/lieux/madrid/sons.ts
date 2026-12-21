/**
 * Lieu « madrid » (vidéo Ronaldo, scène 4) — bande son : bruitages synthétisés par scripts/gen-sfx-ronaldo-b.ts (video/public/sfx/ronaldo/madrid/),
 * AUCUNE voix, AUCUNE musique, aucun chant de foule articulé. Instants calés sur les mots (histoire.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { frappeLoin, scenario } from "./histoire";

const O = (n: string) => `sfx/ronaldo/madrid/${n}.wav`;
const DUREE: Record<string, number> = {
  applaudir: 4.9, artifice: 6.1, boum: 3.4, confettis: 5.8, "defile-court": 1.4, defile: 2.6, filet: 1.9, frappe: 1.2, nappe: 7, ovation: 10.4,
  "pas-a": 0.26, "pas-b": 0.26, ralenti: 3.4, rugissement: 7.5, sifflet: 1.3, whoosh: 0.6,
  "tintement-0": 4.4, "tintement-1": 4.4, "tintement-2": 4.4, "tintement-3": 4.4, "tintement-4": 4.4,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const tinte = (t: number, i: number, v = 0.4) => H(`tintement-${i % 5}`, t, v);

export function sonsMadrid(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const sc = scenario(d.mot);
  const t = sc.t;
  const s: Son[] = [];
  // ---------- présentation de jour
  s.push(boucle(O("ville"), t.debut - 0.1, t.stade + 0.6, 0.26, 0.6));
  s.push(boucle(O("fontaine"), t.debut - 0.1, t.stade, 0.24, 0.6));
  s.push(boucle(O("foule"), t.debut + 1.5, t.real + 0.2, 0.3, 1.6));
  s.push(H("boum", t.date - 0.05, 0.32));
  s.push(H("ovation", t.stade - 0.6, 0.5));
  s.push(H("confettis", t.date + 0.3, 0.28));
  s.push(boucle(O("flashs"), t.jour - 0.2, t.real, 0.16, 0.6));
  s.push(H("applaudir", t.leg1 - 0.2, 0.42));
  s.push(H("applaudir", t.leg2 + 0.1, 0.36));
  // ---------- nuits de match
  s.push(boucle(O("foule"), t.real - 0.1, t.bo + 0.2, 0.3, 0.5));
  s.push(H("rugissement", t.real + 0.1, 0.55));
  for (let x = t.real + 0.3, i = 0; x < t.marque - 0.3; x += 0.21, i++) s.push(H(i % 2 ? "pas-b" : "pas-a", x, 0.2));
  const { k: kF, arr } = frappeLoin(t);
  s.push(H("ralenti", kF - 0.45, 0.55));
  s.push(H("frappe", kF, 0.75));
  s.push(H("whoosh", kF + 0.4, 0.28));
  sc.filets.forEach(([, f], i) => {
    if (f > t.ed) return;
    s.push(H("filet", f, i === 0 ? 0.62 : 0.4));
    if (i > 0) s.push(H("frappe", f - 0.55, 0.28));
  });
  s.push(H("rugissement", arr + 0.05, 0.7));
  s.push(H("defile", t.q451, 0.32));
  s.push(H("boum", t.q438 - 0.05, 0.3));
  s.push(H("ovation", t.plus + 0.2, 0.5));
  s.push(H("boum", t.personne, 0.36));
  s.push(boucle(O("foule-calme"), t.inscrit - 0.1, t.ed + 0.1, 0.18, 0.6));
  s.push(H("defile", t.inscrit + 0.2, 0.3));
  for (let i = 0; i < 6; i++) s.push(tinte(t.inscrit + 0.25 + i * 0.3, i, 0.14));
  s.push(H("boum", t.b61 + 0.6, 0.34));
  sc.buts17.forEach((f, i) => {
    s.push(H("filet", f, 0.32));
    s.push(H("frappe", f - 0.4, 0.22 + (i % 3) * 0.04));
  });
  s.push(H("rugissement", t.dixsept + 0.05, 0.6));
  s.push(H("boum", t.dixsept, 0.34));
  // ---------- soirée des sphères
  s.push(H("nappe", t.bo, 0.3));
  [t.a2013, t.a2014, t.a2016, t.a2017].forEach((x, i) => s.push(tinte(x - 0.05, i, 0.46)));
  s.push(H("applaudir", t.a2017 + 0.3, 0.26));
  s.push(tinte(t.cinquieme + 0.05, 4, 0.55));
  s.push(H("boum", t.cinquieme + 0.15, 0.4));
  s.push(H("nappe", t.egaler - 0.6, 0.24));
  // ---------- coupes
  s.push(tinte(t.avec + 0.1, 0, 0.32));
  s.push(tinte(t.avec + 0.35, 1, 0.3));
  s.push(H("boum", t.deuxc, 0.36));
  s.push(boucle(O("foule"), t.souleve - 0.4, t.fin + 0.5, 0.3, 0.6));
  s.push(H("rugissement", t.souleve - 0.3, 0.6));
  s.push(H("confettis", t.souleve, 0.36));
  s.push(H("boum", t.quatre, 0.34));
  [t.trois, t.trois + 0.35, t.trois + 0.7].forEach((x, i) => s.push(tinte(x, i + 2, 0.42)));
  // ---------- cinq coupes, le stade illuminé
  for (let i = 0; i < 5; i++) s.push(tinte(t.premier + 0.1 + i * 0.3, i, 0.3));
  s.push(H("ovation", t.premier + 0.4, 0.62));
  s.push(H("confettis", t.premier + 0.3, 0.32));
  s.push(H("artifice", t.homme, 0.5));
  s.push(boucle(O("flashs"), t.premier + 0.6, t.fin + 0.5, 0.16, 0.6));
  s.push(H("boum", t.cinqf, 0.42));
  return valides(s);
}
