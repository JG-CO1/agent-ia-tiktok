/**
 * Lieu « baseball » (Birmingham, 1994 — scène 6, mots 0 à 39) — bande son : bruitages synthétisés par scripts/gen-sfx-sportif-b.ts (video/public/sfx/sportif/baseball/),
 * AUCUNE voix, AUCUNE musique. Stade modeste : vent, oiseaux, insectes, public clairsemé ; pas de Jordan, élans, lancer, claquement de batte, balle roulée, gant, relance.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { S } from "./histoire";

const O = (n: string) => `sfx/sportif/baseball/${n}.wav`;
const DUREE: Record<string, number> = { elan: 0.5, "claque-batte": 0.5, lancer: 0.35, gant: 0.35, "balle-roule": 1.6, "applaudissements-clairsemes": 3.5, "whoosh-relance": 0.4, "pas-terre-a": 0.28, "pas-terre-b": 0.28, "course-terre-a": 0.22, "course-terre-b": 0.22 };
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 1);

export function sonsBase(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const m = (k: number) => d.mot(S, k);
  const ev = d.ev as Record<string, number>;
  const s: Son[] = [];
  const t0 = m(0) - 0.3;
  const t1 = ev.baseball_fin + 1.2;
  // le petit stade : vent, rumeur, oiseaux, insectes d'été
  s.push(boucle(O("ambiance-stade"), t0, t1, 0.4, 1.4));
  s.push(boucle(O("vent"), t0, t1, 0.14, 1.4));
  s.push(boucle(O("oiseaux-jour"), t0, t1, 0.2, 1.4));
  s.push(boucle(O("insectes"), t0, t1, 0.1, 1.4));
  // Jordan sort de l'abri et marche vers le marbre
  s.push(...repete(O("pas-terre-a"), ev.baseball_sort, ev.baseball_arrive - 0.2, 0.5, 0.3, 0.28));
  s.push(...repete(O("pas-terre-b"), ev.baseball_sort + 0.25, ev.baseball_arrive - 0.2, 0.5, 0.26, 0.28));
  // deux élans d'essai, quelques applaudissements clairsemés
  s.push(H("elan", ev.baseball_essai1 + 0.1, 0.3), H("elan", ev.baseball_essai2 + 0.1, 0.3));
  s.push(H("applaudissements-clairsemes", m(22) + 0.3, 0.28));
  // le lancer, l'élan, la frappe faible
  s.push(H("lancer", ev.baseball_lancer + 0.35, 0.28));
  s.push(H("elan", ev.baseball_elan, 0.42));
  s.push(H("claque-batte", ev.baseball_contact, 0.8));
  s.push(H("balle-roule", ev.baseball_contact + 0.2, 0.4));
  // la balle est ramassée, relancée vers la première base ; Jordan court
  s.push(H("gant", ev.baseball_prise, 0.5));
  s.push(H("whoosh-relance", ev.baseball_relance + 0.05, 0.3));
  s.push(H("gant", ev.baseball_relance + 0.78, 0.6));
  s.push(...repete(O("course-terre-a"), ev.baseball_contact + 0.3, ev.baseball_arrivee1 + 0.2, 0.27, 0.3, 0.22));
  s.push(...repete(O("course-terre-b"), ev.baseball_contact + 0.43, ev.baseball_arrivee1 + 0.2, 0.27, 0.26, 0.22));
  return valides(s);
}
