/**
 * Sons du lieu « terrain » (nuit puis aube) — aucune voix, aucune musique : vent et grillons, ronflement du projecteur, six carillons (un par trophée allumé), rebonds et filet du garçon
 * calés sur sa trajectoire, portail enchaîné (chaîne, cadenas, coup sourd), pluie, ballon qui roule, pas de la retraite, projecteurs qui s'éteignent, puis oiseaux de l'aube.
 * Sons synthétisés par `npx tsx scripts/gen-sfx-sportif-a.ts` (video/public/sfx/sportif/terrain/). Tous les instants viennent des événements (mots) et des trajectoires.
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { etatAdo, etatGarcon, habitants } from "./histoire";
import { bouclePro, detecterBalle, pasDeHabitant } from "../terrain/sonsOutils";

const S = (n: string) => `sfx/sportif/terrain/${n}.wav`;

export function sonsTerrain(_r: RecitBlocs, m: Minutage, plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const out: Son[] = [];
  const ajoute = (n: string, t: number, volume: number, duree?: number) => out.push({ src: S(n), t, volume, duree });
  const fin0 = plans.find((p) => p.def.id === "s01p7")?.fin ?? ev.terrain_voici + 2.6;
  const finAube = Math.min(plans.find((p) => p.def.id === "s02p20")?.fin ?? Infinity, (m.scenes[1]?.fin ?? ev.terrain_univ + 1.5) + 1.0);

  // ---------------------------------------------------------------- introduction : nuit
  out.push(bouclePro(S("vent-nuit"), ev.terrain_s0, fin0, 0.16, 0.6, 0.6));
  out.push(bouclePro(S("grillons"), ev.terrain_s0, ev.terrain_refus, 0.05, 0.8, 0.5));
  out.push(bouclePro(S("ronflement-lampe"), ev.terrain_avant - 0.3, ev.terrain_lampe3 + 0.05, 0.05, 0.6, 0.15));
  // six trophées qui s'allument un à un
  for (let i = 0; i < 6; i++) ajoute(`carillon-${i}`, ev[`terrain_tr${i}`] - 0.02, 0.2 + 0.015 * i, 3.4);
  // le garçon tire seul : rebonds et filet
  const nom = ["rebond-a", "rebond-b", "rebond-c"];
  const g = detecterBalle((T) => etatGarcon(T, ev), ev.terrain_avant - 0.1, ev.terrain_refus - 0.05);
  g.rebonds.forEach((r, i) => ajoute(nom[i % 3], r.t, 0.12 + 0.12 * r.v, 0.5));
  g.filets.forEach((t) => ajoute("filet", t - 0.02, 0.24, 0.6));
  const g2 = detecterBalle((T) => etatGarcon(T, ev), ev.terrain_voici - 0.1, fin0);
  g2.rebonds.forEach((r, i) => ajoute(nom[(i + 1) % 3], r.t, 0.1 + 0.1 * r.v, 0.5));
  g2.filets.forEach((t) => ajoute("filet", t - 0.02, 0.2, 0.6));
  // le refus : coup sourd, chaîne, cadenas
  ajoute("choc", ev.terrain_refus - 0.04, 0.28, 1.4);
  ajoute("chaine", ev.terrain_refus + 0.08, 0.2, 1.9);
  ajoute("cadenas", ev.terrain_refus + 0.55, 0.22, 1.3);
  // les défaites : pluie, éclat rouge
  out.push(bouclePro(S("pluie"), ev.terrain_defaites - 0.1, ev.terrain_retraite + 1.4, 0.2, 0.1, 1.2));
  ajoute("choc", ev.terrain_defaites - 0.05, 0.22, 1.4);
  ajoute("whoosh", ev.terrain_defaites - 0.1, 0.12, 0.5);
  // la retraite : le ballon abandonné roule, pas lents, les lumières s'éteignent
  ajoute("balle-roule", ev.terrain_retraite + 0.05, 0.1, 1.6);
  pasDeHabitant(habitants(data.mot).find((h) => h.id === "terrain.mj_retraite"), ev.terrain_retraite, ev.terrain_voici + 0.3, 1.1, (t, k) => ajoute(k % 2 ? "pas-asphalte-b" : "pas-asphalte-a", t, 0.1, 0.4));
  [ev.terrain_lampe1, ev.terrain_lampe2, ev.terrain_lampe3].forEach((t, i) => ajoute("lampe-eteinte", t - 0.02, 0.16 + 0.02 * i, 1.7));
  ajoute("whoosh", ev.terrain_voici - 0.05, 0.1, 0.5);

  // ---------------------------------------------------------------- l'aube
  out.push(bouclePro(S("oiseaux-aube"), ev.terrain_aube - 0.3, finAube, 0.13, 0.8, 0.8));
  out.push(bouclePro(S("vent-aube"), ev.terrain_aube - 0.3, finAube, 0.07, 0.8, 0.8));
  const a = detecterBalle((T) => etatAdo(T, ev), ev.terrain_aube - 0.1, ev.terrain_apres + 0.2);
  a.rebonds.forEach((r, i) => ajoute(nom[i % 3], r.t, 0.12 + 0.1 * r.v, 0.5));
  a.filets.forEach((t) => ajoute("filet", t - 0.02, 0.22, 0.6));
  pasDeHabitant(habitants(data.mot).find((h) => h.id === "terrain.ado"), ev.terrain_apres, finAube, 1.1, (t, k) => ajoute(k % 2 ? "pas-asphalte-b" : "pas-asphalte-a", t, 0.1, 0.4));
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
