/**
 * Lieu « reconquete » (vidéo Messi, scène 5, mots 0 → 107) — bande son : bruitages synthétisés par scripts/gen-sfx-messi-b.ts
 * (video/public/sfx/messi/reconquete/), AUCUNE voix, AUCUNE musique, aucun chant de foule articulé. Instants calés sur les mots (histoire.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { evenements } from "./histoire";

const O = (n: string) => `sfx/messi/reconquete/${n}.wav`;
const DUREE: Record<string, number> = {
  applaudir: 4.9, boum: 3.4, carton: 0.8, casier: 1.8, coeur: 0.9, confettis: 5.8, filet: 1.9, frappe: 1.2, ovation: 10.4, "pas-a": 0.26, "pas-b": 0.26,
  passe: 1.2, porte: 1.5, ralenti: 3.4, rugissement: 7.5, "sifflet-fin": 2.6, sifflet: 1.45, tintement: 4.4, whoosh: 0.6,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const pas = (t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(i % 2 ? "pas-b" : "pas-a", t, v));
  return s;
};

export function sonsReconquete(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const ev = evenements(d.mot);
  const s: Son[] = [];
  // ---------- Maracanã 2021 (tribunes à jauge réduite : foule moins dense)
  s.push(boucle(O("foule-calme"), ev.rq_debut - 0.1, ev.rq_mara + 0.5, 0.3, 0.6));
  s.push(boucle(O("foule"), ev.rq_mara - 0.3, ev.rq_semaines, 0.3, 0.8));
  s.push(boucle(O("flashs"), ev.rq_sifflet, ev.rq_semaines, 0.1, 0.6));
  s.push(H("boum", ev.rq_mara + 0.1, 0.32));
  s.push(H("sifflet", ev.rq_mara + 0.3, 0.25));
  s.push(H("passe", ev.rq_mara + 0.3, 0.25));
  s.push(H("passe", ev.rq_mara + 2.4, 0.25));
  s.push(H("frappe", ev.rq_passe - 0.6, 0.4));
  s.push(...pas(ev.rq_passe - 0.8, ev.rq_but - 0.5, 0.21, 0.18));
  s.push(H("frappe", ev.rq_but - 0.55, 0.45));
  s.push(H("filet", ev.rq_but, 0.55));
  s.push(H("rugissement", ev.rq_but + 0.05, 0.55));
  s.push(H("sifflet-fin", ev.rq_sifflet - 0.9, 0.42));
  s.push(H("rugissement", ev.rq_sifflet + 0.2, 0.7));
  s.push(H("coeur", ev.rq_28 + 0.1, 0.3));
  s.push(H("ovation", ev.rq_remporte, 0.5));
  s.push(H("confettis", ev.rq_cap - 0.2, 0.4));
  s.push(H("tintement", ev.rq_cap + 0.4, 0.3));
  s.push(H("applaudir", ev.rq_gagne + 0.4, 0.3));
  // ---------- août 2021 : stade vide, vestiaire, dernier regard
  s.push(boucle(O("stade-vide"), ev.rq_semaines - 0.1, ev.rq_annonce + 0.05, 0.3, 0.8));
  s.push(H("boum", ev.rq_aout - 0.1, 0.25));
  s.push(boucle(O("vestiaire"), ev.rq_annonce - 0.05, ev.rq_apres + 0.05, 0.28, 0.4));
  const per = Math.max(1.2, (ev.rq_apres - 0.6 - (ev.rq_annonce + 0.2)) / 5);
  for (let i = 0; i < 4; i++) {
    s.push(H("casier", ev.rq_annonce + 0.2 + i * per + per * 0.3, 0.22));
    s.push(H("carton", ev.rq_annonce + 0.2 + i * per + per * 0.78, 0.35));
  }
  s.push(boucle(O("stade-vide"), ev.rq_apres - 0.05, ev.rq_part + 0.05, 0.32, 0.5));
  s.push(...pas(ev.rq_apres, ev.rq_saisons, 0.55, 0.12));
  // ---------- Paris
  s.push(boucle(O("ville"), ev.rq_part - 0.05, ev.rq_juin + 0.05, 0.3, 0.4));
  for (let t = ev.rq_part + 0.2; t < ev.rq_juin - 0.1; t += 0.42) s.push(H("passe", t, 0.14));
  s.push(H("whoosh", ev.rq_part, 0.22));
  // ---------- Wembley 2022
  s.push(boucle(O("foule"), ev.rq_juin - 0.1, ev.rq_fin + 0.2, 0.38, 0.4));
  s.push(boucle(O("flashs"), ev.rq_juin, ev.rq_fin, 0.1, 0.5));
  s.push(H("boum", ev.rq_juin + 0.1, 0.32));
  s.push(...pas(ev.rq_juin, ev.rq_bat + 0.3, 0.21, 0.16));
  s.push(H("passe", ev.rq_bat + 0.3, 0.35));
  s.push(H("frappe", ev.rq_3 - 0.55, 0.5));
  s.push(H("filet", ev.rq_3 - 0.1, 0.5));
  s.push(H("rugissement", ev.rq_3, 0.65));
  s.push(H("confettis", ev.rq_remp - 0.2, 0.4));
  s.push(H("tintement", ev.rq_final, 0.3));
  return valides(s.filter((x) => x.t < ev.rq_fin));
}
