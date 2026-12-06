/**
 * Lieu « atelier » (règle n°4, scène 4) — bande son : bruitages synthétisés par scripts/gen-sfx-longue-b.ts (video/public/sfx/longue/atelier/), AUCUNE voix,
 * AUCUNE musique « Numbers » (mixée séparément). Instants calés sur les mots et sur les événements de la scène.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../contrat";
import { S } from "./histoire";

const O = (n: string) => `sfx/longue/atelier/${n}.wav`;
const DUREE: Record<string, number> = {
  "verre-casse": 3.2, eclats: 2.6, chalumeau: 6, poele: 6, place: 8, clochette: 2.6, cristal: 2.85, berceuse: 5.3, "pas-bois": 0.34, tenue: 5.5, tintement: 1.6,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 2);

export function sonsAtelier(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const m = (k: number) => d.mot(S, k);
  const ev = d.ev as Record<string, number>;
  const s: Son[] = [];
  // dehors : la place au crépuscule, fontaine et soir (jusqu'à l'entrée dans l'atelier)
  s.push(boucle(O("place"), m(0) - 0.3, m(21) + 1.0, 0.3, 1.0));
  // le verre qui tombe et se brise sur les pavés, les éclats qui tintent encore
  s.push(H("verre-casse", ev.atelier_casse - 0.05, 0.75));
  s.push(H("eclats", ev.atelier_casse + 1.4, 0.35));
  s.push(H("tintement", ev.atelier_conserve + 0.1, 0.3));
  // la clochette de la porte, puis les pas de bois
  s.push(H("clochette", ev.atelier_entre - 0.15, 0.55));
  s.push(...repete(O("pas-bois"), m(21) + 0.5, m(27) - 0.3, 0.62, 0.26, 0.34));
  // dedans : le poêle crépite tout au long de la scène
  s.push(boucle(O("poele"), m(21) + 0.6, m(131) + 2.0, 0.28, 1.4));
  // l'établi : le chalumeau quand elle travaille le verre
  s.push(boucle(O("chalumeau"), m(69) - 0.2, m(87) - 0.2, 0.17, 0.8));
  s.push(H("tintement", m(81), 0.22));
  // le morceau de verre : un chant de cristal, puis la cuisine dorée
  s.push(H("cristal", ev.atelier_tende - 0.2, 0.45));
  s.push(H("cristal", ev.atelier_dedans - 0.5, 0.4));
  s.push(H("berceuse", ev.atelier_cuisine - 0.2, 0.4));
  s.push(H("berceuse", ev.atelier_femme + 4.5, 0.28));
  // la fin : le pull, la photo ; une tenue grave sous la dernière phrase
  s.push(H("tenue", ev.atelier_pull - 0.6, 0.35));
  return valides(s);
}
