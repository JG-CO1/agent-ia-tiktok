/**
 * Lieu « miami » (vidéo LeBron, 2010-2013) — bande son : bruitages synthétisés par scripts/gen-sfx-lebron-d.ts (video/public/sfx/lebron/miami/),
 * AUCUNE voix (foule = bruit filtré, sans parole ni chant), AUCUNE musique. Instants calés sur les mots et les événements (histoire.ts).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";

const O = (n: string) => `sfx/lebron/miami/${n}.wav`;
const DUREE: Record<string, number> = {
  applaudir: 4.9, boum: 3.4, buzzer: 3.1, coeur: 0.9, confettis: 5.8, crisse: 0.16, deception: 5, embrase: 2.4, extinction: 3.2, filet: 1.9, journaux: 3.4,
  "nappe-fin": 6, neon: 4, ovation: 9.4, "pas-a": 0.26, "pas-b": 0.26, pastille: 1, projecteur: 2, "rebond-a": 1.1, "rebond-b": 1.1, rugissement: 7.5, saut: 0.45,
  survol: 3.4, voiture: 5, "tintement-0": 4.4, "tintement-1": 4.4, "tintement-2": 4.4, "tintement-3": 4.4, "tintement-4": 4.4,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const dribble = (t0: number, t1: number, pas: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pas, i++) s.push(H(i % 2 ? "rebond-b" : "rebond-a", t, v));
  return s;
};
const pas = (t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(i % 2 ? "pas-b" : "pas-a", t, v));
  return s;
};

export function sonsMiami(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const ev = d.ev as Record<string, number>;
  const s: Son[] = [];
  // ---- plateau de télévision
  s.push(boucle(O("plateau"), ev.miami_debut, ev.miami_rue + 0.3, 0.3, 0.8));
  s.push(H("projecteur", ev.miami_debut + 0.25, 0.4));
  s.push(H("pastille", ev.miami_decision, 0.4));
  s.push(H("projecteur", ev.miami_flip, 0.3));
  // ---- rue de Cleveland : déception, puis le feu
  s.push(boucle(O("rue-nuit"), ev.miami_rue - 0.2, ev.miami_ville + 0.2, 0.34, 0.6));
  s.push(H("voiture", ev.miami_rue + 1.4, 0.18));
  s.push(H("deception", ev.miami_detour, 0.4));
  s.push(boucle(O("feu"), ev.miami_feu, ev.miami_ville + 0.3, 0.42, 0.3));
  s.push(H("embrase", ev.miami_brule - 0.1, 0.5));
  // ---- Miami de nuit
  s.push(boucle(O("mer"), ev.miami_ville - 0.1, ev.miami_trio + 0.3, 0.32, 0.5));
  s.push(H("survol", ev.miami_ville, 0.4));
  s.push(H("neon", ev.miami_ville + 0.4, 0.22));
  // ---- l'arrivée des trois joueurs, la première saison
  s.push(boucle(O("foule-miami"), ev.miami_trio - 0.2, ev.miami_2011 + 0.4, 0.3, 1.0));
  s.push(...pas(ev.miami_trio + 0.2, ev.miami_saison - 0.6, 0.42, 0.22));
  s.push(H("projecteur", ev.miami_lumiere - 0.05, 0.5));
  s.push(H("rugissement", ev.miami_lumiere, 0.45));
  s.push(...dribble(ev.miami_saison + 0.1, ev.miami_tir1 - 0.6, 0.36, 0.3));
  s.push(H("saut", ev.miami_tir1 - 0.25, 0.4));
  s.push(H("rebond-b", ev.miami_tir1 + 0.66, 0.5));
  s.push(H("rebond-a", ev.miami_tir1 + 1.2, 0.35));
  s.push(H("deception", ev.miami_tir1 + 0.8, 0.28));
  // ---- 2011 : la défaite, les critiques, la salle vide
  s.push(H("boum", ev.miami_2011 + 0.1, 0.5));
  s.push(boucle(O("foule-calme"), ev.miami_2011, ev.miami_critiques + 0.2, 0.26, 0.6));
  s.push(H("deception", ev.miami_perd, 0.35));
  s.push(H("journaux", ev.miami_critiques, 0.5));
  s.push(boucle(O("flashs"), ev.miami_critiques, ev.miami_vide + 0.2, 0.4, 0.3));
  s.push(...repete(O("coeur"), ev.miami_critiques + 0.2, ev.miami_vide + 0.6, 0.9, 0.32, 0.9));
  s.push(boucle(O("arene-vide"), ev.miami_vide - 0.1, ev.miami_2012 + 0.2, 0.4, 0.5));
  // ---- l'entraînement : il répond sur le terrain
  s.push(...pas(ev.miami_entr + 0.05, ev.miami_entr + 1.0, 0.32, 0.25));
  s.push(...dribble(ev.miami_entr + 0.3, ev.miami_tir2 - 0.6, 0.36, 0.4));
  s.push(H("saut", ev.miami_tir2 - 0.25, 0.45));
  s.push(H("filet", ev.miami_tir2 + 0.66, 0.6));
  // ---- 2012 : champion, trophée des finales
  s.push(boucle(O("foule-miami"), ev.miami_2012 - 0.1, ev.miami_mvp + 0.3, 0.32, 0.8));
  s.push(boucle(O("flashs"), ev.miami_champion, ev.miami_mvp, 0.22, 0.6));
  s.push(H("boum", ev.miami_2012 + 0.1, 0.4));
  s.push(H("buzzer", ev.miami_champion - 0.05, 0.55));
  s.push(H("rugissement", ev.miami_champion, 0.7));
  s.push(H("confettis", ev.miami_champion + 0.1, 0.45));
  s.push(H("ovation", ev.miami_champion + 1.6, 0.5));
  s.push(H("applaudir", ev.miami_mvpf + 0.2, 0.42));
  // ---- 2013 : tir, série en sept, « 4 – 3 »
  s.push(H("boum", ev.miami_2013 + 0.1, 0.4));
  s.push(...dribble(ev.miami_2013 + 1.2, ev.miami_tir3 - 0.6, 0.34, 0.32));
  s.push(H("crisse", ev.miami_tir3 - 0.7, 0.4));
  s.push(H("saut", ev.miami_tir3 - 0.25, 0.45));
  s.push(H("filet", ev.miami_tir3 + 0.66, 0.55));
  for (let i = 0; i < 7; i++) s.push(H("pastille", ev.miami_serie + 0.15 + i * 0.2, 0.28 + i * 0.03));
  s.push(H("boum", ev.miami_43 - 0.05, 0.55));
  s.push(H("rugissement", ev.miami_43, 0.65));
  s.push(H("confettis", ev.miami_43 + 0.1, 0.45));
  s.push(H("ovation", ev.miami_coupes, 0.5));
  for (let i = 0; i < 2; i++) s.push(H(`tintement-${i}`, ev.miami_coupes + 0.3 + i * 0.5, 0.3));
  // ---- quatre trophées de la saison ; seul avec la coupe
  for (let i = 0; i < 3; i++) s.push(H(`tintement-${i + 1}`, ev.miami_mvp + 0.1 + i * 0.25, 0.22));
  s.push(H("tintement-4", ev.miami_mvp4, 0.5));
  s.push(H("nappe-fin", ev.miami_seul, 0.4));
  s.push(H("applaudir", ev.miami_seul + 1.5, 0.14));
  // ---- Miami s'éteint, la route vers le nord
  s.push(boucle(O("mer"), ev.miami_nuit - 0.1, ev.miami_fin, 0.3, 0.8));
  s.push(H("extinction", ev.miami_eteint, 0.5));
  s.push(H("extinction", ev.miami_neons, 0.32));
  s.push(H("voiture", ev.miami_nuit + 1.2, 0.4));
  return valides(s);
}
