/**
 * Lieu « cantine » (règle n°5, scène 5) — bande son : bruitages synthétisés par scripts/gen-sfx-longue-b.ts (video/public/sfx/longue/cantine/), AUCUNE voix
 * (pas de brouhaha de convives), AUCUNE musique « Numbers ». Instants calés sur les mots et sur les événements de la scène.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../contrat";
import { S } from "./histoire";

const O = (n: string) => `sfx/longue/cantine/${n}.wav`;
const DUREE: Record<string, number> = {
  vaisselle: 5, assiette: 0.5, "quatre-assiettes": 2.4, chaise: 1.4, salle: 8, vapeur: 4.2, remplit: 4.2, souffle: 3.4, nappe: 4.7, "pas-1": 0.34, "pas-2": 0.34,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 2);

export function sonsCantine(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const m = (k: number) => d.mot(S, k);
  const ev = d.ev as Record<string, number>;
  const s: Son[] = [];
  // la salle : grondement sourd, néon et vaisselle lointaine, pendant toute la scène
  s.push(boucle(O("salle"), m(0) - 0.3, m(129) + 1.2, 0.32, 1.4));
  s.push(H("vaisselle", m(2), 0.22));
  s.push(H("vaisselle", m(60), 0.2));
  // le narrateur entre et traverse la salle
  for (const [t0, t1] of [[m(23), m(35)], [m(100), m(107)]] as Array<[number, number]>) {
    s.push(...repete(O("pas-1"), t0, t1, 1.1, 0.26, 0.34).filter((_, i) => i % 2 === 0));
    s.push(...repete(O("pas-2"), t0 + 0.55, t1, 1.1, 0.26, 0.34));
  }
  // la famille s'assoit : les chaises raclent le carrelage
  s.push(H("chaise", ev.cantine_fam + 3.6, 0.3));
  s.push(H("chaise", ev.cantine_fam + 4.4, 0.26));
  s.push(H("chaise", ev.cantine_fam + 5.2, 0.22));
  // les trois assiettes posées l'une après l'autre
  s.push(H("assiette", ev.cantine_p1, 0.5));
  s.push(H("assiette", ev.cantine_p2, 0.5));
  s.push(H("assiette", ev.cantine_p3, 0.5));
  s.push(H("assiette", ev.cantine_p4, 0.55));
  // le père retire l'assiette de la place vide : elle racle la table
  s.push(H("chaise", ev.cantine_retire - 0.2, 0.3));
  s.push(H("assiette", ev.cantine_retire + 0.9, 0.4));
  // une présence invisible : souffle froid et nappe grave quand la famille se fige
  s.push(H("souffle", ev.cantine_assis - 0.4, 0.3));
  s.push(H("nappe", ev.cantine_assis - 0.8, 0.28));
  // l'assiette de la place vide se remplit, la vapeur monte
  s.push(H("remplit", ev.cantine_remplit - 0.2, 0.42));
  s.push(boucle(O("vapeur"), ev.cantine_plein - 0.4, ev.cantine_quittant + 1.0, 0.1, 1.0));
  // la serveuse dresse quatre couverts
  s.push(H("quatre-assiettes", ev.cantine_quatre - 0.2, 0.45));
  s.push(boucle(O("vapeur"), ev.cantine_quatre + 1.5, m(129) + 1.0, 0.12, 1.2));
  // la dernière phrase : la nappe grave
  s.push(H("nappe", ev.cantine_mere - 0.8, 0.3));
  return valides(s);
}
