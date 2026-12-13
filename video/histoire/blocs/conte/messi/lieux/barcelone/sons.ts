/**
 * Lieu « barcelone » (vidéo Messi, scène 2) — bande son : bruitages synthétisés par scripts/gen-sfx-messi-b.ts (video/public/sfx/messi/barcelone/),
 * AUCUNE voix, AUCUNE musique, aucun chant de foule articulé. Instants calés sur les mots (histoire.ts → evenements).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { evenements, possessionsMatch, possessionsStade } from "./histoire";

const O = (n: string) => `sfx/messi/barcelone/${n}.wav`;
const DUREE: Record<string, number> = {
  boum: 3.4, clameur: 6.5, filet: 1.9, flashs: 8, frappe: 1.2, "gravier-a": 0.28, "gravier-b": 0.28, nappe: 7, pages: 3.2, "pas-a": 0.26, "pas-b": 0.26,
  passe: 1.2, porte: 1.5, rugissement: 7, sifflet: 1.45, "stylo-b": 1.6, stylo: 2.4, tictac: 4.7, touche: 0.25, valises: 4.5, whoosh: 0.6,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const pas = (t0: number, t1: number, pe: number, v: number, sol: "pas" | "gravier" = "pas"): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(`${sol}-${i % 2 ? "b" : "a"}`, t, v));
  return s;
};

export function sonsBarcelone(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const ev = evenements(d.mot);
  const s: Son[] = [];
  // ---------- B01 : l'avion au-dessus de l'océan
  s.push(boucle(O("reacteurs"), ev.bcn_debut - 0.1, ev.bcn_essai + 0.2, 0.34, 0.6));
  s.push(boucle(O("vent-haut"), ev.bcn_debut - 0.1, ev.bcn_essai + 0.2, 0.18, 0.6));
  s.push(H("whoosh", ev.bcn_debut + 1.2, 0.25));
  // ---------- B02–B07 : terrain d'entraînement au bord de la mer
  s.push(boucle(O("mer"), ev.bcn_essai - 0.1, ev.bcn_reunion, 0.2, 0.8));
  s.push(boucle(O("oiseaux"), ev.bcn_essai - 0.1, ev.bcn_match, 0.2, 0.8));
  s.push(H("boum", ev.bcn_essai + 0.1, 0.3));
  for (let t = ev.bcn_essai + 0.3, i = 0; t < ev.bcn_semaines - 0.3; t += 0.55, i++) s.push(H("touche", t, 0.22 + (i % 3) * 0.04));
  s.push(...pas(ev.bcn_essai + 0.2, ev.bcn_coachs, 0.27, 0.12));
  s.push(H("passe", ev.bcn_coachs + 1.8, 0.25));
  // les semaines passent : tic-tac, pages, jongles
  s.push(H("tictac", ev.bcn_semaines, 0.32));
  s.push(H("pages", ev.bcn_semaines + 0.4, 0.35));
  for (let t = ev.bcn_semaines + 0.2; t < ev.bcn_match - 0.2; t += 0.62) s.push(H("touche", t, 0.2));
  s.push(H("boum", ev.bcn_decembre - 0.05, 0.25));
  // match de jeunes en décembre : rumeur légère, pas du dirigeant sur le gravier, sifflet lointain
  s.push(boucle(O("match-jeunes"), ev.bcn_match - 0.1, ev.bcn_reunion, 0.16, 0.8));
  s.push(H("sifflet", ev.bcn_match + 0.4, 0.18));
  s.push(...pas(ev.bcn_rexach - 0.6, ev.bcn_rexach + 2.6, 0.5, 0.2, "gravier"));
  for (const [t] of possessionsMatch(ev)) if (t > ev.bcn_match && t < ev.bcn_tir - 0.2) s.push(H("touche", t, 0.18));
  s.push(H("tictac", ev.bcn_dix - 0.05, 0.3));
  s.push(...pas(ev.bcn_part, ev.bcn_inquiete + 2.4, 0.52, 0.16, "gravier"));
  // il en a assez vu : slalom, frappe, filet
  s.push(...pas(ev.bcn_realite - 0.1, ev.bcn_tir, 0.22, 0.18));
  s.push(H("touche", ev.bcn_realite + 0.5, 0.26));
  s.push(H("touche", ev.bcn_realite + 1.1, 0.26));
  s.push(H("frappe", ev.bcn_tir, 0.55));
  s.push(H("filet", ev.bcn_but, 0.5));
  // ---------- B08–B09 : le restaurant, la serviette
  s.push(boucle(O("restaurant"), ev.bcn_reunion - 0.1, ev.bcn_vol + 0.1, 0.26, 0.5));
  s.push(H("stylo", ev.bcn_ecrit + 0.3, 0.42));
  s.push(H("stylo-b", ev.bcn_date - 0.05, 0.45));
  s.push(H("stylo-b", ev.bcn_date + 1.4, 0.3));
  // ---------- B10 : l'avion au couchant
  s.push(boucle(O("reacteurs"), ev.bcn_vol - 0.1, ev.bcn_masia0 + 0.1, 0.3, 0.5));
  s.push(boucle(O("vent-haut"), ev.bcn_vol - 0.1, ev.bcn_masia0 + 0.1, 0.16, 0.5));
  s.push(H("boum", ev.bcn_13 + 0.05, 0.28));
  // ---------- B11 : La Masia, valises
  s.push(boucle(O("oiseaux"), ev.bcn_masia0 - 0.1, ev.bcn_nuit, 0.22, 0.6));
  s.push(boucle(O("mer"), ev.bcn_masia0 - 0.1, ev.bcn_nuit, 0.12, 0.6));
  s.push(H("valises", ev.bcn_masia0 - 0.2, 0.34));
  s.push(...pas(ev.bcn_masia0 - 0.2, ev.bcn_entre + 1.2, 0.45, 0.16, "gravier"));
  s.push(H("porte", ev.bcn_entre + 0.6, 0.3));
  // ---------- B12 : la nuit, le mal du pays
  s.push(boucle(O("nuit"), ev.bcn_nuit - 0.1, ev.bcn_prog + 0.1, 0.3, 0.6));
  s.push(H("nappe", ev.bcn_nuit + 0.3, 0.16));
  // ---------- B13 : progression
  s.push(boucle(O("oiseaux"), ev.bcn_prog - 0.1, ev.bcn_oct, 0.16, 0.5));
  s.push(...pas(ev.bcn_prog, ev.bcn_oct - 0.3, 0.2, 0.16));
  for (let t = ev.bcn_prog + 0.15; t < ev.bcn_oct - 0.4; t += 0.42) s.push(H("touche", t, 0.22));
  s.push(H("whoosh", ev.bcn_prog + 1.4, 0.2));
  s.push(H("whoosh", ev.bcn_prog + 2.6, 0.2));
  // ---------- B14–B16 : le stade, les débuts
  s.push(boucle(O("foule"), ev.bcn_oct - 0.2, ev.bcn_pose, 0.34, 0.8));
  s.push(boucle(O("flashs"), ev.bcn_oct, ev.bcn_fin - 1.5, 0.1, 0.8));
  s.push(H("boum", ev.bcn_oct + 0.05, 0.4));
  s.push(H("rugissement", ev.bcn_oct + 0.2, 0.35));
  for (const [t] of possessionsStade(ev)) if (t > ev.bcn_oct && t < ev.bcn_fin - 2) s.push(H("passe", t, 0.2));
  s.push(H("sifflet", ev.bcn_82 + 0.1, 0.3));
  s.push(H("clameur", ev.bcn_pied - 0.3, 0.55));
  s.push(H("rugissement", ev.bcn_pose - 0.1, 0.5));
  s.push(boucle(O("foule-calme"), ev.bcn_pose - 0.2, ev.bcn_fin, 0.26, 1.4));
  return valides(s);
}
