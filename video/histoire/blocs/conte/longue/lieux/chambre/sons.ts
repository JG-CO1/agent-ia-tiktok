/**
 * Lieu « chambre » (règle n°10 + dernière lettre) — bande son : bruitages synthétisés par scripts/gen-sfx-longue-d.ts (video/public/sfx/longue/chambre/), AUCUNE voix,
 * AUCUNE musique (la musique « Numbers » est mixée séparément). Instants calés sur les mots des scènes 10 et 11 ; deux secondes de SILENCE avant la scène suivante
 * (les boucles d'ambiance s'arrêtent sur l'enveloppe de la dernière lettre).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../contrat";

const O = (n: string) => `sfx/longue/chambre/${n}.wav`;
/** Durées (s) des fichiers générés (voir le script gen-sfx-longue-d.ts). */
const DUREE: Record<string, number> = {
  parquet: 1.2, "pas-lents": 1.3, "boite-couvercle": 3, "lettres-froissement": 2.2, "lettre-depliee": 1.8, plume: 4, "carillon-enfance": 6.2, cubes: 2.4, "course-enfant": 2.4, tricycle: 3.2,
  "lampe-eteinte": 2.8, "balle-roule": 6, cachet: 1.1, carton: 1.6, "souvenir-lumiere": 6.2, coeur: 1.2, "porte-grince": 3, "eclat-final": 5,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 2);

export function sonsChambre(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const a = (k: number) => d.mot(10, k);
  const b = (k: number) => d.mot(11, k);
  const ev = d.ev as Record<string, number>;
  const s: Son[] = [];
  // ambiance : le vent derrière la vitre et un souffle de poussière ; coupés avant la dernière enveloppe (2 s de silence), repris à la dernière lettre
  s.push(boucle(O("vent-fenetre"), a(0) - 0.4, a(153) + 0.8, 0.3, 1.2));
  s.push(boucle(O("air-poussiere"), a(0) - 0.4, a(153) + 0.8, 0.2, 1.2));
  s.push(boucle(O("vent-fenetre"), b(0) + 0.6, b(130) + 0.8, 0.3, 1.5));
  s.push(boucle(O("air-poussiere"), b(0) + 0.6, b(130) + 0.8, 0.2, 1.5));
  // il entre et traverse la chambre
  s.push(...repete(O("pas-lents"), a(0) + 0.2, a(13) - 0.6, 1.4, 0.32, 1.3));
  s.push(...repete(O("pas-lents"), a(14), a(24) - 0.4, 1.4, 0.3, 1.3));
  s.push(...repete(O("pas-lents"), a(27), a(31) - 0.5, 1.4, 0.3, 1.3));
  s.push(H("parquet", a(24) + 1.2, 0.25));
  // la boîte
  s.push(H("boite-couvercle", ev["chambre.boite"] - 0.2, 0.7));
  s.push(H("lettres-froissement", ev["chambre.lettres"] + 0.2, 0.5));
  // souvenir : la mère écrit (plume), carillon d'enfance, halo de lumière
  s.push(H("souvenir-lumiere", a(49) - 1.4, 0.3));
  for (const [t0, t1] of [[a(49) - 0.8, a(59) - 0.2], [a(80) - 0.4, a(101)], [a(139) - 0.4, a(147) - 0.2], [b(24), b(55)]] as Array<[number, number]>) s.push(...repete(O("plume"), t0, t1, 3.9, 0.3, 4));
  s.push(H("carillon-enfance", a(59) - 0.5, 0.42));
  s.push(H("cubes", a(59) + 0.4, 0.5));
  // l'accident, suggéré : pas d'enfant qui courent, roue de tricycle, la lampe s'éteint, la balle roule seule
  s.push(H("course-enfant", ev["chambre.accident0"] + 0.1, 0.6));
  s.push(H("tricycle", ev["chambre.accident0"] + 1.5, 0.3));
  s.push(H("lampe-eteinte", ev["chambre.lampe"] - 0.5, 0.6));
  s.push(H("balle-roule", ev["chambre.lampe"] + 0.6, 0.3));
  // « quelque chose de terrible » : un cœur lointain ; les souvenirs qui s'effacent
  s.push(...repete(O("coeur"), a(92) + 0.4, a(101), 1.1, 0.3, 1.2));
  s.push(H("souvenir-lumiere", a(101) - 0.6, 0.3));
  s.push(H("carillon-enfance", a(101) - 0.5, 0.35));
  // la dernière enveloppe
  s.push(H("lettres-froissement", a(147) + 0.4, 0.45));
  // scène 11 : le cachet, la lettre dépliée
  s.push(H("cachet", ev["chambre.ouvre"] - 0.3, 0.6));
  s.push(H("lettre-depliee", ev["chambre.ouvre"] + 0.3, 0.55));
  // flashback : l'enfant tourne le dos aux jouets
  s.push(H("carillon-enfance", b(8) - 0.2, 0.32));
  s.push(H("cubes", b(8) + 0.8, 0.4));
  // les dix règles : un tintement par carton
  for (let i = 0; i < 10; i++) s.push(H("carton", ev["chambre.cartes0"] + 0.3 + i * 0.26, 0.3));
  s.push(H("souvenir-lumiere", ev["chambre.cartes1"] - 0.2, 0.3));
  s.push(H("coeur", ev["chambre.brise"] + 0.2, 0.35));
  // flashback : la mère sur le seuil
  s.push(H("porte-grince", ev["chambre.porte0"] - 0.5, 0.4));
  s.push(H("souvenir-lumiere", ev["chambre.porte0"] - 0.7, 0.3));
  s.push(H("souvenir-lumiere", ev["chambre.souvenir"] + 1.5, 0.4));
  // l'apparition mémorielle, puis le grand éclat blanc-doré vers l'aube de la place
  s.push(H("carillon-enfance", ev["chambre.attendu"] - 0.2, 0.5));
  s.push(H("eclat-final", ev["chambre.fin"] - 3.4, 0.55));
  return valides(s);
}
