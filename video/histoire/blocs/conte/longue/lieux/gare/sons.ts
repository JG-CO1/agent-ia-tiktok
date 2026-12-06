/**
 * Lieu « gare » (règle n°6, scène 6) — bande son : bruitages synthétisés par scripts/gen-sfx-longue-b.ts (video/public/sfx/longue/gare/), AUCUNE voix,
 * AUCUNE musique « Numbers ». Instants calés sur les mots et sur les événements de la scène (arrivée, départ, billet).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../contrat";
import { S } from "./histoire";

const O = (n: string) => `sfx/longue/gare/${n}.wav`;
const DUREE: Record<string, number> = {
  vent: 9, lampe: 3, "train-arrive": 11, "train-depart": 12, sifflet: 4.8, vapeur: 3.2, portiere: 1.4, roulement: 4, "pas-quai": 0.34, tic: 0.06, toc: 0.06, papier: 1.4, coeur: 1.6, tenue: 4.5,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 2);

export function sonsGare(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const m = (k: number) => d.mot(S, k);
  const ev = d.ev as Record<string, number>;
  const s: Son[] = [];
  // le quai de nuit : vent sur les voies, lampadaire qui grésille
  s.push(boucle(O("vent"), m(0) - 0.3, m(138) + 1.2, 0.3, 1.4));
  s.push(boucle(O("lampe"), m(0) - 0.3, m(138) + 1.2, 0.1, 1.4));
  // l'horloge : tic-toc de la première seconde jusqu'au départ du train
  for (let t = m(0) + 0.4, i = 0; t < ev.gare_arrive0; t += 1.0, i++) s.push(H(i % 2 ? "toc" : "tic", t, 0.35));
  // le contrôleur, le narrateur : pas sur le quai
  s.push(...repete(O("pas-quai"), m(9), m(20) - 0.6, 0.62, 0.22, 0.34));
  // le train arrive : le fracas pour qu'il s'arrête devant le voyageur
  s.push(H("train-arrive", ev.gare_arrive0 - 2.4, 0.7));
  s.push(H("vapeur", ev.gare_arrive1 + 1.0, 0.4));
  s.push(H("portiere", ev.gare_voyageur + 0.8, 0.5));
  s.push(...repete(O("pas-quai"), ev.gare_voyageur - 0.1, ev.gare_monte - 0.2, 0.34, 0.26, 0.34));
  s.push(H("portiere", ev.gare_monte + 0.1, 0.5));
  // le sifflet, puis le départ du train à 23:59
  s.push(H("sifflet", ev.gare_depart - 1.4, 0.5));
  s.push(H("train-depart", ev.gare_depart - 0.4, 0.75));
  // l'intérieur de la voiture puis les rails vides : roulement qui s'éloigne
  s.push(boucle(O("roulement"), ev.gare_depart + 1.0, ev.gare_carte - 1.0, 0.12, 1.5));
  // la carte postale : une pause, le vent seul ; puis le billet
  s.push(H("papier", ev.gare_billet - 0.4, 0.4));
  s.push(H("papier", ev.gare_dos - 0.3, 0.35));
  // le cœur du narrateur, qui s'arrête
  s.push(H("coeur", ev.gare_coeur - 0.2, 0.5));
  // le papier jauni, le théâtre : tenue grave
  s.push(H("papier", ev.gare_papier - 0.2, 0.4));
  s.push(H("tenue", ev.gare_papier + 0.2, 0.35));
  return valides(s);
}
