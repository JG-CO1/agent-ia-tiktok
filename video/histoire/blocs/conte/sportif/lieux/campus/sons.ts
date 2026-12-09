/**
 * Lieu « campus » (scène 3, mots 0 à 175) — bande son : bruitages synthétisés par scripts/gen-sfx-sportif-b.ts (video/public/sfx/sportif/campus/), AUCUNE voix, AUCUNE musique.
 * Découpage : quad d'automne (m0-m19) · gymnase (m19-m40) · parvis de l'arène (m40-m48) · arène (m48-m124 : entre-deux, tension, ralenti, explosion, trophée) ·
 * quad d'hiver (m124-m133) · pavillon au printemps (m133-m146) · départ au soleil couchant (m146-fin).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { S, tirsGymJ, tirsGymS1 } from "./histoire";
import { tirsQuad } from "./histoire";
import { PER_DRIBBLE } from "./balle";

const O = (n: string) => `sfx/sportif/campus/${n}.wav`;
const DUREE: Record<string, number> = {
  "pas-feuilles-a": 0.34, "pas-feuilles-b": 0.34, "pas-parquet-a": 0.3, "pas-parquet-b": 0.3, "rebond-a": 0.5, "rebond-b": 0.5, "rebond-c": 0.5, "rebond-asphalte": 0.32,
  "crissement-0": 0.28, "crissement-1": 0.34, "crissement-2": 0.22, filet: 0.5, cercle: 0.9, passe: 0.3, "prise-balle": 0.3, whoosh: 0.6, sifflet: 0.9, buzzer: 0.9, cloche: 5,
  "carillon-0": 2.4, "carillon-1": 2.4, "carillon-2": 2.4, "tension-souffle": 3.2, explosion: 4.5, ovation: 7, applaudissements: 5, confettis: 4.5,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 1);

export function sonsCampus(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const m = (k: number) => d.mot(S, k);
  const ev = d.ev as Record<string, number>;
  const s: Son[] = [];
  const iM = (i: number) => (i % 3 === 0 ? "rebond-a" : i % 3 === 1 ? "rebond-b" : "rebond-c");
  const tFin = ev.campus_fin;

  // ---------------------------------------------------------------- QUAD d'automne (m0 → m19)
  s.push(boucle(O("ambiance-campus"), m(0) - 0.3, m(19) + 0.3, 0.32, 1.0));
  s.push(boucle(O("oiseaux-automne"), m(0) - 0.3, m(19) + 0.3, 0.22, 1.0));
  s.push(H("cloche", m(0) + 0.4, 0.22));
  s.push(...repete(O("pas-feuilles-a"), m(0) + 0.3, m(5), 0.46, 0.1, 0.34));
  s.push(...repete(O("pas-feuilles-b"), m(5), m(19) - 0.1, 0.46, 0.3, 0.34));
  // ---------------------------------------------------------------- GYMNASE (m19 → m40)
  s.push(boucle(O("gym-ambiance"), m(19) - 0.2, m(40) + 0.4, 0.3, 0.6));
  for (const t of tirsGymS1(ev)) {
    if (t.tG > m(40)) break;
    if (t.tNet < m(19)) continue;
    s.push(H("crissement-2", t.tRise - 0.15, 0.1), H("filet", t.tNet, 0.35), H(iM(Math.floor(t.tG)), t.tNet + 0.42, 0.25));
  }
  // un aîné dribble sur place : un rebond tous les 0,526 s, calé sur la phase de poseDribble (rebond au bas de la course)
  for (let n = Math.ceil(m(19) * PER_DRIBBLE - 0.3); (n + 0.3) / PER_DRIBBLE < m(40); n++) s.push(H(iM(n), (n + 0.3) / PER_DRIBBLE, 0.22));
  // Jordan marche vers le panier du bout, puis enchaîne les tirs
  s.push(...repete(O("pas-parquet-a"), ev.campus_walk, ev.campus_gymTir, 0.5, 0.2, 0.3));
  for (const t of tirsGymJ(ev)) {
    if (t.tG > m(40)) break;
    s.push(H("crissement-0", t.tRise - 0.2, 0.14), H("filet", t.tNet, 0.55), H(iM(Math.floor(t.tG) + 1), t.tNet + 0.42, 0.4), H(iM(Math.floor(t.tG) + 2), t.tNet + 0.9, 0.25));
  }
  // ---------------------------------------------------------------- PARVIS (m40 → m48)
  s.push(boucle(O("foule-ext"), m(40) - 0.3, m(48) + 0.6, 0.4, 0.6));
  s.push(boucle(O("vent-doux"), m(40) - 0.3, m(48), 0.15, 0.8));
  // ---------------------------------------------------------------- ARENE (m48 → m124)
  const tDebut = m(48);
  const tPose = ev.campus_chrono - 0.6;
  s.push(boucle(O("foule-pleine"), tDebut - 0.5, ev.campus_chrono + 0.2, 0.4, 0.8));
  s.push(H("sifflet", ev.campus_toss - 0.5, 0.32));
  s.push(H("whoosh", ev.campus_toss, 0.18));
  s.push(H("crissement-1", ev.campus_tip - 0.45, 0.16), H("prise-balle", ev.campus_tip, 0.35));
  // course et dribble : l'équipe monte puis revient (pas sur le parquet, crissements, dribble du porteur)
  const tBack = ev.campus_tableau - 3.5;
  s.push(...repete(O("pas-parquet-b"), ev.campus_tip + 0.8, ev.campus_tip + 3.0, 0.2, 0.12, 0.3));
  s.push(...repete(O("pas-parquet-a"), tBack, tPose + 0.4, 0.21, 0.12, 0.3));
  s.push(H("crissement-0", tBack + 1.2, 0.1), H("crissement-2", ev.campus_tableau - 0.5, 0.1));
  for (let n = Math.ceil((ev.campus_tip + 0.95) * PER_DRIBBLE - 0.2); (n + 0.2) / PER_DRIBBLE < ev.campus_passe - 0.3; n++) {
    const t = (n + 0.2) / PER_DRIBBLE;
    if (t > ev.campus_tip + 2.9 && t < tBack + 0.2) continue; // l'équipe attend en haut du terrain
    if (t > tBack + 5.6) break;
    s.push(H(iM(n), t, 0.2));
  }
  // le tableau s'allume, le chrono : la salle se tend
  s.push(boucle(O("foule-tension"), ev.campus_chrono - 0.5, ev.campus_net + 0.2, 0.42, 1.0));
  s.push(H("buzzer", ev.campus_tableau - 0.05, 0.1));
  // passe, prise, ralenti, tir
  s.push(H("passe", ev.campus_passe, 0.35), H("prise-balle", ev.campus_prise, 0.5));
  s.push(H("tension-souffle", ev.campus_prise - 0.3, 0.5));
  s.push(H("crissement-1", ev.campus_rise - 0.1, 0.18));
  s.push(H("filet", ev.campus_net, 0.9), H("cercle", ev.campus_net - 0.12, 0.15));
  s.push(H("explosion", ev.campus_net - 0.05, 0.9));
  s.push(H("rebond-a", ev.campus_net + 0.42, 0.5), H("rebond-b", ev.campus_net + 0.9, 0.32), H("rebond-c", ev.campus_net + 1.3, 0.2));
  s.push(H("confettis", ev.campus_net + 0.1, 0.5));
  s.push(H("ovation", ev.campus_net + 0.3, 0.6));
  s.push(boucle(O("foule-joie"), ev.campus_net + 3.0, m(124) + 0.4, 0.5, 1.2));
  s.push(H("applaudissements", ev.campus_net + 4.5, 0.4));
  s.push(...repete(O("pas-parquet-b"), ev.campus_land + 0.3, ev.campus_land + 1.6, 0.22, 0.14, 0.3));
  s.push(H("buzzer", ev.campus_net + 2.4, 0.4));
  // trophée : carillon doré
  s.push(H("carillon-0", ev.campus_trophee1 - 0.6, 0.35), H("carillon-1", ev.campus_trophee1 + 0.5, 0.3), H("carillon-2", ev.campus_trophee1 + 1.4, 0.25));
  // ---------------------------------------------------------------- QUAD d'hiver (m124 → m133)
  s.push(boucle(O("neige-vent"), m(124) - 0.3, m(133) + 0.4, 0.4, 0.8));
  for (const t of tirsQuad(ev)) {
    if (t.tG > m(133)) break;
    s.push(H("crissement-2", t.tRise - 0.15, 0.06), H("filet", t.tNet, 0.4), H("rebond-asphalte", t.tNet + 0.42, 0.5), H("rebond-asphalte", t.tNet + 0.85, 0.3));
  }
  // ---------------------------------------------------------------- PAVILLON au printemps (m133 → m146)
  s.push(boucle(O("oiseaux-printemps"), m(133) - 0.3, m(146) + 0.4, 0.3, 0.8));
  s.push(boucle(O("vent-doux"), m(133) - 0.3, m(146) + 0.4, 0.18, 0.8));
  s.push(H("carillon-0", ev.campus_tr83, 0.4), H("carillon-1", ev.campus_tr84, 0.4), H("carillon-2", ev.campus_pl84, 0.18));
  // ---------------------------------------------------------------- DEPART au soleil couchant (m146 → fin)
  s.push(boucle(O("ambiance-campus"), m(146) - 0.3, tFin + 0.4, 0.28, 1.0));
  s.push(boucle(O("oiseaux-automne"), m(146) - 0.3, tFin - 1.0, 0.12, 1.2));
  s.push(...repete(O("pas-feuilles-b"), ev.campus_depart - 1.6, tFin - 0.4, 0.46, 0.2, 0.34));
  s.push(H("cloche", tFin - 5.4, 0.28));
  return valides(s);
}
