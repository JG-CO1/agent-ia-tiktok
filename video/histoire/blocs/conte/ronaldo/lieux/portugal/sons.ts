/**
 * Lieu « portugal » (vidéo Ronaldo, agent D) — bande son : bruitages synthétisés par scripts/gen-sfx-ronaldo-d.ts (video/public/sfx/ronaldo/portugal/),
 * AUCUNE voix (foule = bruit filtré, sans parole ni chant), AUCUNE musique. Instants calés sur les mots (histoire.ts) et sur l'action (jeu.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";

const O = (n: string) => `sfx/ronaldo/portugal/${n}.wav`;
const DUREE: Record<string, number> = {
  "applaudir-doux": 4.4,
  applaudir: 5.4,
  "artifice-b": 4.1,
  artifice: 4.1,
  boum: 4.6,
  carillon: 4.6,
  choc: 1.4,
  coeur: 0.9,
  compteur: 0.12,
  confettis: 5.8,
  cri: 2.2,
  filet: 1.9,
  flashs: 6.0,
  frappe: 1.3,
  glace: 1.6,
  glisse: 1.1,
  "nappe-fin": 7.0,
  ovation: 10.4,
  "pas-a": 0.26,
  "pas-b": 0.26,
  "pas-c": 0.3,
  "pas-d": 0.3,
  porte: 1.7,
  pose: 1.8,
  ralenti: 3.0,
  rugissement: 7.5,
  "sifflet-fin": 2.6,
  sifflet: 1.45,
  souffle: 7.5,
  tension: 8.0,
  tete: 1.2,
  "tinte-0": 4.2,
  "tinte-1": 4.2,
  "tinte-2": 4.2,
  "tinte-3": 4.2,
  "tinte-4": 4.2,
  "tinte-5": 4.2,
  touche: 1.3,
  velcro: 1.1,
  whoosh: 1.0,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const pas = (t0: number, t1: number, pe: number, v: number, a = "pas-a", b = "pas-b"): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(i % 2 ? b : a, t, v));
  return s;
};
const but = (tK: number, vol: number, v = 0.42): Son[] => [H("frappe", tK, 0.7), H("filet", tK + vol, 0.5), H("rugissement", tK + vol + 0.05, v)];
/** compteur qui défile : tics de plus en plus espacés */
const defile = (t0: number, t1: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let i = 0; i < 16; i++) s.push(H("compteur", t0 + (t1 - t0) * (1 - (1 - i / 16) ** 1.8), v));
  return s;
};

export function sonsPortugal(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const e = d.ev as Record<string, number>;
  const s: Son[] = [];
  // ========================================================= SCÈNE 4
  // P01 : stade de nuit, rumeur grave, pas et ballon poussé
  s.push(boucle(O("stade-nuit"), e.portugal_p01 - 0.2, e.portugal_p02 + 0.3, 0.26, 0.8));
  s.push(H("whoosh", e.portugal_p01 - 0.15, 0.3));
  s.push(...pas(e.portugal_p01 + 0.2, e.portugal_p02 - 0.2, 0.42, 0.2, "pas-c", "pas-d"));
  s.push(...repete(O("touche"), e.portugal_p01 + 0.5, e.portugal_p02 - 0.3, 0.84, 0.16, 0.7));
  // P02-P03 : vestiaire (néon), pas sur le carrelage, porte, glace, bande
  s.push(boucle(O("vestiaire"), e.portugal_p02 - 0.1, e.portugal_p04 + 0.2, 0.3, 0.5));
  s.push(H("porte", e.portugal_p02 + 0.05, 0.3));
  s.push(...pas(e.portugal_p02 + 0.25, e.portugal_p03 - 0.4, 0.38, 0.24));
  s.push(H("glace", e.portugal_genou - 0.15, 0.45));
  s.push(H("velcro", e.portugal_cuisse - 0.6, 0.4));
  s.push(H("souffle", e.portugal_p02 + 0.2, 0.22));
  // P04 : la finale : clameur immense, tambours, feux d'artifice
  s.push(H("whoosh", e.portugal_p04 - 0.1, 0.35));
  s.push(boucle(O("foule"), e.portugal_p04, e.portugal_p05 + 0.6, 0.3, 1.0));
  s.push(H("rugissement", e.portugal_euro - 0.1, 0.36));
  s.push(H("artifice", e.portugal_euro + 0.3, 0.3));
  s.push(H("artifice-b", e.portugal_finale + 0.5, 0.26));
  s.push(H("flashs", e.portugal_stade - 0.5, 0.25));
  // P05 : course, choc, chute, sifflet, foule qui retient son souffle
  s.push(boucle(O("foule-tendue"), e.portugal_p05 + 0.2, e.portugal_p07 + 0.2, 0.26, 1.0));
  s.push(...pas(e.portugal_p05 + 0.1, e.portugal_touche - 0.3, 0.2, 0.3));
  s.push(...repete(O("touche"), e.portugal_p05 + 0.2, e.portugal_touche - 0.35, 0.42, 0.2, 0.7));
  s.push(H("choc", e.portugal_touche - 0.08, 0.6));
  s.push(H("sifflet", e.portugal_touche + 0.15, 0.4));
  s.push(H("cri", e.portugal_touche + 0.1, 0.3));
  s.push(...pas(e.portugal_quitter - 0.1, e.portugal_quitter + 1.1, 0.19, 0.2, "pas-c", "pas-d"));
  // P06 : brancard (pas lourds), applaudissements respectueux, le jeu reprend, sifflet ; PROLONGATIONS
  s.push(H("applaudir-doux", e.portugal_p06 + 0.3, 0.38));
  s.push(...pas(e.portugal_p06 + 0.3, e.portugal_p06 + 3.4, 0.36, 0.2, "pas-c", "pas-d"));
  s.push(H("sifflet", e.portugal_p06 + 2.4, 0.3));
  s.push(...repete(O("touche"), e.portugal_p06 + 2.8, e.portugal_p07 - 0.2, 0.7, 0.16, 0.7));
  s.push(H("tension", e.portugal_prolong - 0.6, 0.3));
  s.push(H("boum", e.portugal_prolong, 0.45));
  // P07 : 109', ralenti, cœur, frappe, filet, explosion
  s.push(H("whoosh", e.portugal_p07 - 0.1, 0.3));
  s.push(...repete(O("coeur"), e.portugal_p07 + 0.3, e.portugal_marque - 0.1, 0.78, 0.42, 0.9));
  s.push(H("ralenti", e.portugal_p07 + 0.55, 0.5));
  s.push(H("frappe", e.portugal_marque - 0.55 / 0.45, 0.7));
  s.push(H("filet", e.portugal_marque, 0.55));
  s.push(H("rugissement", e.portugal_marque + 0.05, 0.6));
  // P08 : 1 – 0 : sifflet final, boum, ovation, confettis, feux d'artifice
  s.push(boucle(O("foule"), e.portugal_marque + 0.4, e.portugal_s4fin + 0.6, 0.3, 1.2));
  s.push(H("boum", e.portugal_p08 + 0.02, 0.5));
  s.push(H("sifflet-fin", e.portugal_p08 + 0.1, 0.38));
  s.push(H("ovation", e.portugal_gagne, 0.5));
  s.push(H("confettis", e.portugal_p08 + 0.4, 0.4));
  s.push(H("artifice", e.portugal_p08 + 0.6, 0.4));
  s.push(H("carillon", e.portugal_remporte, 0.45));
  s.push(H("artifice-b", e.portugal_remporte + 0.8, 0.36));
  // P09-P10 : 2019 au couchant : whoosh, clameur, coupe, confettis, feux
  s.push(H("whoosh", e.portugal_p09 - 0.1, 0.34));
  s.push(H("applaudir", e.portugal_p09 + 0.2, 0.36));
  s.push(H("rugissement", e.portugal_souleve, 0.45));
  s.push(H("carillon", e.portugal_ldn, 0.42));
  s.push(H("confettis", e.portugal_p10 + 0.2, 0.38));
  s.push(H("artifice", e.portugal_p10 + 0.5, 0.36));
  s.push(H("artifice-b", e.portugal_p10 + 2.2, 0.32));
  s.push(H("nappe-fin", e.portugal_p10 + 1.4, 0.26));

  // ========================================================= SCÈNE 6
  // Q01 : stade d'été, pas dans le tunnel, clameur
  s.push(boucle(O("foule-ete"), e.portugal_q01 - 0.2, e.portugal_q04 + 0.3, 0.28, 1.2));
  s.push(...pas(e.portugal_q01 + 0.1, e.portugal_q02 - 0.1, 0.4, 0.22, "pas-c", "pas-d"));
  s.push(H("applaudir", e.portugal_q01 + 0.4, 0.34));
  s.push(H("rugissement", e.portugal_sixieme - 0.2, 0.32));
  // Q02-Q03 : trois buts
  s.push(...pas(e.portugal_q02 + 0.1, e.portugal_b144 - 0.7, 0.2, 0.28));
  s.push(...repete(O("touche"), e.portugal_q02 + 0.2, e.portugal_b144 - 0.7, 0.4, 0.18, 0.7));
  s.push(...but(e.portugal_b144 - 0.38, 0.38));
  s.push(H("compteur", e.portugal_b144 + 0.02, 0.4));
  s.push(H("touche", e.portugal_q03 - 0.1, 0.3));
  s.push(H("tete", Math.max(e.portugal_q03 + 0.4, e.portugal_b145 + 0.1), 0.6));
  s.push(H("filet", Math.max(e.portugal_q03 + 0.4, e.portugal_b145 + 0.1) + 0.32, 0.5));
  s.push(H("rugissement", Math.max(e.portugal_q03 + 0.4, e.portugal_b145 + 0.1) + 0.35, 0.42));
  const t146 = Math.max(Math.max(e.portugal_q03 + 0.4, e.portugal_b145 + 0.1) + 1.0, e.portugal_b146 + 0.05);
  s.push(...but(t146, 0.34, 0.5));
  s.push(H("compteur", t146 + 0.36, 0.42));
  s.push(H("ovation", t146 + 0.6, 0.42));
  // Q04-Q05 : crépuscule, six globes, six tintements
  s.push(boucle(O("stade-nuit"), e.portugal_q04 - 0.2, e.portugal_q06 + 0.2, 0.22, 1.0));
  s.push(H("whoosh", e.portugal_q04 - 0.1, 0.3));
  s.push(...pas(e.portugal_q04 + 0.2, e.portugal_q04 + 2.4, 0.44, 0.18, "pas-c", "pas-d"));
  s.push(H("boum", e.portugal_six - 0.05, 0.4));
  [e.portugal_a2006, e.portugal_a2010, e.portugal_a2014, e.portugal_a2018, e.portugal_a2022, e.portugal_a2026].forEach((t, i) =>
    s.push(H(`tinte-${i}`, t - 0.02, 0.42)),
  );
  s.push(...pas(e.portugal_q05, e.portugal_q06 - 0.2, 0.42, 0.14, "pas-c", "pas-d"));
  // Q06-Q07 : stade vide : vent, souffle grave, bandeau retiré et posé, compteurs
  s.push(boucle(O("vent-vide"), e.portugal_q06 - 0.2, e.portugal_q08 + 0.4, 0.3, 1.0));
  s.push(H("whoosh", e.portugal_q06 - 0.1, 0.26));
  s.push(H("souffle", e.portugal_q06 + 0.2, 0.3));
  s.push(H("glisse", e.portugal_annonce + 0.1, 0.32));
  s.push(H("pose", e.portugal_q07 + 1.0, 0.45));
  s.push(...defile(e.portugal_sel234 - 0.2, e.portugal_sel234 + 0.8, 0.22));
  s.push(H("carillon", e.portugal_sel234 + 0.8, 0.3));
  s.push(...defile(e.portugal_buts146 - 0.2, e.portugal_buts146 + 0.65, 0.22));
  s.push(H("carillon", e.portugal_buts146 + 0.65, 0.3));
  // Q08 : le stade se rallume, ovation, applaudissements debout
  s.push(H("boum", e.portugal_q08 + 0.02, 0.45));
  s.push(boucle(O("foule"), e.portugal_q08, e.portugal_s6fin + 0.6, 0.3, 0.8));
  s.push(H("ovation", e.portugal_q08 + 0.1, 0.5));
  s.push(H("applaudir", e.portugal_q08 + 0.4, 0.45));
  s.push(H("applaudir", e.portugal_matchs - 0.4, 0.38));
  s.push(H("carillon", e.portugal_records + 0.4, 0.38));
  return valides(s);
}
