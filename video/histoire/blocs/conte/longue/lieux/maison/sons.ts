/**
 * Lieu « maison » (règle n°9) — bande son : bruitages synthétisés par scripts/gen-sfx-longue-d.ts (video/public/sfx/longue/maison/), AUCUNE voix, AUCUNE musique
 * (la musique « Numbers » est mixée séparément). Tous les instants viennent des mots de la scène 9 (indice 9) et des événements du lieu.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../contrat";

const O = (n: string) => `sfx/longue/maison/${n}.wav`;
/** Durées (s) des fichiers générés (voir le script gen-sfx-longue-d.ts). */
const DUREE: Record<string, number> = { "pas-gravier": 1.1, "pas-seuil": 1.2, cles: 2.3, "lanterne-grince": 1.3, "porte-grince": 3.6, tictac: 4.3, tasse: 1.4, assiettes: 1.7, "papier-lettre": 2, "papier-froisse": 1, "diner-couverts": 6.8, chaleur: 8 };
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 2);

export function sonsMaison(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const m = (k: number) => d.mot(9, k);
  const ev = d.ev as Record<string, number>;
  const s: Son[] = [];
  // la rue : vent de nuit, très grave dessous
  s.push(boucle(O("vent-nuit"), m(0) - 0.4, m(81) + 1.2, 0.5, 1.5));
  s.push(boucle(O("vent-grave"), m(0) - 0.4, m(81) + 1.2, 0.32, 1.5));
  // dedans : le vent n'est plus qu'un souffle derrière les murs
  s.push(boucle(O("vent-nuit"), m(81) + 1.0, m(135) + 1.5, 0.1, 1.5));
  // le gardien : lanterne qui grince, trousseau de clés quand il parle, ses pas qui s'éloignent
  s.push(H("lanterne-grince", m(29) - 0.3, 0.3));
  s.push(H("cles", m(34) + 0.2, 0.45));
  s.push(H("cles", m(50) - 0.6, 0.4));
  s.push(H("cles", m(61) + 0.1, 0.5));
  s.push(H("lanterne-grince", m(61) + 2.0, 0.28));
  s.push(...repete(O("pas-gravier"), m(61) + 1.8, m(61) + 8.6, 1.1, 0.22, 1.1));
  // les silhouettes qui dînent (couverts et verres lointains)
  s.push(H("diner-couverts", ev["maison.diners0"] + 0.1, 0.4));
  // le narrateur traverse la rue jusqu'au seuil
  s.push(H("pas-gravier", m(75) + 0.5, 0.45));
  s.push(H("pas-gravier", m(78) + 0.2, 0.4));
  s.push(H("pas-seuil", m(80) + 0.5, 0.35));
  // la porte, puis l'intérieur
  s.push(H("porte-grince", ev["maison.porte0"], 0.6));
  s.push(H("pas-seuil", ev["maison.entree"] - 0.2, 0.5));
  s.push(boucle(O("bourdon-lampe"), m(81) + 1.8, m(135) + 1.5, 0.2, 2.0));
  s.push(...repete(O("tictac"), m(84), m(135) + 1, 4.3, 0.28, 4.3));
  s.push(H("tasse", ev["maison.tasse"] - 0.1, 0.5));
  s.push(H("assiettes", ev["maison.assiettes"] - 0.1, 0.5));
  s.push(H("papier-froisse", ev["maison.calendrier"], 0.22));
  s.push(H("papier-lettre", ev["maison.ouvre"] + 0.1, 0.6));
  s.push(H("chaleur", m(115), 0.3));
  return valides(s);
}
