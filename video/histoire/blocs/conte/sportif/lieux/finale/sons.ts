/**
 * Lieu « finale » (finale NBA 1998 puis Wizards 2000-2003) — bande son : bruitages synthétisés par scripts/gen-sfx-sportif-e.ts
 * (video/public/sfx/sportif/finale/), AUCUNE voix (foule = bruit filtré, sans parole ni chant), AUCUNE musique. Instants calés sur les mots et les événements.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { S5, VOL_W } from "./histoire";

const O = (n: string) => `sfx/sportif/finale/${n}.wav`;
const DUREE: Record<string, number> = {
  rugissement: 7.5, ovation: 10, applaudir: 5.6, buzzer: 3.1, confettis: 6, filet: 1.9, passe: 0.7, claque: 0.5, saut: 0.5, ralenti: 2.2, tension: 9, "nappe-fin": 7,
  "rebond-a": 0.6, "rebond-b": 0.6, "rebond-c": 0.6, "crisse-a": 0.2, "crisse-b": 0.25, "pas-a": 0.3, "pas-b": 0.3, coeur: 0.9, porte: 1.1, dossier: 0.7, page: 0.6, fauteuil: 1.2,
  "pas-moquette-a": 0.3, "pas-moquette-b": 0.3,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
/** Rebonds de dribble : alternance de trois sons, de `t0` à `t1`, toutes les `pas` secondes. */
const dribble = (t0: number, t1: number, pas: number, v: number): Son[] => {
  const nom = ["rebond-a", "rebond-b", "rebond-c", "rebond-b"];
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pas, i++) s.push(H(nom[i % 4], t, v));
  return s;
};
const pas = (pref: string, t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(`${pref}-${i % 2 ? "b" : "a"}`, t, v));
  return s;
};

export function sonsFinale(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const ev = d.ev as Record<string, number>;
  const m5 = (k: number) => d.mot(S5, k);
  const s: Son[] = [];
  const tc = ev.finale_vol + 0.45;
  const tir = ev.finale_tir;
  const net = ev.finale_filet;
  const dim0 = ev.finale_dim0;

  // ======================================================================== 1998 : grande arène
  s.push(boucle(O("foule-tendue"), m5(135) - 0.3, net - 0.1, 0.34, 1.2));
  s.push(boucle(O("foule-debout"), ev.finale_utah, net + 0.2, 0.3, 1.6));
  s.push(boucle(O("flashs"), ev.finale_utah, dim0 + 0.4, 0.2, 1.0));
  s.push(H("tension", ev.finale_utah, 0.34));
  s.push(...repete(O("coeur"), ev.finale_horloge, tir - 0.3, 0.8, 0.4, 0.9));
  // vol de balle : passe, claquement de la main, course en dribble, arrêt, ralenti, saut
  s.push(H("passe", ev.finale_passe - 0.05, 0.5));
  s.push(H("claque", ev.finale_vol, 0.75));
  s.push(...pas("pas", tc, tc + 3.1, 0.24, 0.3));
  s.push(...dribble(tc, tc + 3.1, 0.3, 0.42));
  s.push(H("crisse-a", tc + 3.12, 0.42));
  s.push(...dribble(tc + 3.3, tir - 0.15, 0.46, 0.34));
  s.push(H("ralenti", tir - 0.05, 0.5));
  s.push(H("crisse-b", tir + 0.1, 0.3));
  s.push(H("saut", tir + 0.4, 0.5));
  // le ballon rentre : filet, explosion de la salle
  s.push(H("filet", net - 0.05, 0.75));
  s.push(H("rugissement", net - 0.1, 0.9));
  s.push(boucle(O("foule-debout"), net + 0.5, dim0 + 1.0, 0.3, 1.4));
  s.push(H("rebond-c", net + 0.55, 0.45));
  s.push(...pas("pas", net + 0.4, net + 2.2, 0.22, 0.2));
  // sirène, confettis, ovation, applaudissements
  s.push(H("buzzer", ev.finale_buzzer, 0.5));
  s.push(H("confettis", ev.finale_buzzer, 0.4));
  s.push(H("ovation", ev.finale_buzzer + 0.4, 0.5));
  s.push(H("applaudir", ev.finale_buzzer + 1.8, 0.35));
  // six trophées : un tintement chacun, de plus en plus clair ; nappe douce sur la dernière phrase
  [ev.finale_t1, ev.finale_t2, ev.finale_t3, ev.finale_t4, ev.finale_t5, ev.finale_t6].forEach((t, i) => s.push(hit(O(`tintement-${i}`), t, 0.5 + 0.03 * i, 3)));
  s.push(H("nappe-fin", ev.finale_dim1 - 0.3, 0.3));

  // ======================================================================== Wizards
  const net1 = ev.finale_w1_tir + 0.99 + VOL_W;
  const net2 = ev.finale_w2_tir + 0.99 + VOL_W;
  // arène calme, puis le bureau
  s.push(boucle(O("foule-calme"), ev.finale_w0 - 0.2, ev.finale_bur0 + 0.3, 0.32, 0.8));
  s.push(boucle(O("bureau-salle"), ev.finale_bur0 - 0.2, ev.finale_bur1 + 0.2, 0.34, 0.5));
  s.push(H("porte", ev.finale_bur0 + 0.15, 0.4));
  s.push(...pas("pas-moquette", ev.finale_bur0 + 0.3, ev.finale_dossier - 0.5, 0.5, 0.28));
  s.push(H("dossier", ev.finale_dossier, 0.6));
  s.push(H("page", ev.finale_dossier + 1.0, 0.35));
  s.push(H("page", ev.finale_dossier + 1.9, 0.3));
  s.push(H("dossier", ev.finale_referme + 0.3, 0.5));
  s.push(H("fauteuil", ev.finale_referme + 0.7, 0.4));
  s.push(...pas("pas-moquette", ev.finale_referme + 1.4, ev.finale_bur1 - 0.05, 0.5, 0.26));
  // retour : tunnel, course, foule, dribbles, premier tir
  s.push(boucle(O("tunnel"), ev.finale_bur1 - 0.1, ev.finale_septembre + 0.6, 0.3, 0.6));
  s.push(boucle(O("foule-calme"), ev.finale_bur1 - 0.1, ev.finale_dernier + 1.0, 0.32, 1.2));
  s.push(...pas("pas", ev.finale_bur1 - 0.3, ev.finale_foule, 0.26, 0.3));
  s.push(...dribble(ev.finale_foule, ev.finale_w1_tir - 0.2, 0.3, 0.42));
  s.push(H("crisse-a", ev.finale_w1_tir - 0.1, 0.35));
  s.push(H("saut", ev.finale_w1_tir + 0.4, 0.45));
  s.push(H("filet", net1 - 0.05, 0.6));
  s.push(H("applaudir", net1 + 0.1, 0.3));
  // dernier match
  s.push(...dribble(ev.finale_dernier, ev.finale_w2_tir - 0.15, 0.38, 0.4));
  s.push(H("ralenti", ev.finale_w2_tir - 0.05, 0.4));
  s.push(H("saut", ev.finale_w2_tir + 0.4, 0.45));
  s.push(H("filet", net2 - 0.05, 0.6));
  // ovation debout, salut, sortie
  s.push(H("ovation", ev.finale_ovation - 0.15, 0.7));
  s.push(H("applaudir", ev.finale_ovation, 0.45));
  s.push(boucle(O("flashs"), ev.finale_ovation, ev.finale_wfin + 0.5, 0.2, 0.6));
  s.push(boucle(O("tunnel"), ev.finale_sort - 0.06, ev.finale_wfin + 0.5, 0.25, 0.5));
  s.push(...pas("pas", ev.finale_sort - 0.06, ev.finale_wfin, 0.55, 0.22));
  return valides(s);
}
