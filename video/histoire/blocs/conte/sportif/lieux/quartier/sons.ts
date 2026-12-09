/**
 * Sons du lieu « quartier » (Brooklyn puis Wilmington) — aucune voix, aucune musique : rumeur de ville, klaxon lointain, carillon doux de la fenêtre qui s'allume, oiseaux du matin, vent dans les chênes,
 * ballon sur la dalle (rebonds et filet calés sur les trajectoires), pas du coureur, lancer, élan et frappe de batte du baseball, baskets qui crissent.
 * Sons synthétisés par `npx tsx scripts/gen-sfx-sportif-a.ts` (video/public/sfx/sportif/quartier/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { PERIODE_BASE, etatLarry, etatMJ, habitants } from "./histoire";
import { bouclePro, detecterBalle, pasDeHabitant } from "../terrain/sonsOutils";

const S = (n: string) => `sfx/sportif/quartier/${n}.wav`;

export function sonsQuartier(_r: RecitBlocs, _m: Minutage, plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const out: Son[] = [];
  const ajoute = (n: string, t: number, volume: number, duree?: number) => out.push({ src: S(n), t, volume, duree });
  const fin = plans.find((p) => p.def.id === "s02p8")?.fin ?? ev.quartier_fin;
  const nom = ["rebond-dalle-a", "rebond-dalle-b", "rebond-dalle-c"];

  // ---------------------------------------------------------------- Brooklyn à l'aube
  out.push(bouclePro(S("ville"), ev.quartier_s0 - 0.2, ev.quartier_wilm + 0.6, 0.14, 0.5, 0.9));
  ajoute("carillon-doux", ev.quartier_naitre - 0.05, 0.16, 3.4);
  ajoute("klaxon", ev.quartier_a + 0.3, 0.07, 1.7);
  ajoute("whoosh", ev.quartier_a - 0.08, 0.1, 0.5);
  ajoute("whoosh", ev.quartier_wilm - 0.08, 0.1, 0.5);

  // ---------------------------------------------------------------- Wilmington, matin doré
  out.push(bouclePro(S("oiseaux-matin"), ev.quartier_wilm - 0.15, fin, 0.12, 0.8, 1.0));
  out.push(bouclePro(S("vent-feuilles"), ev.quartier_wilm - 0.15, fin, 0.06, 1.0, 1.0));
  // le garçon dribble à la dalle, le coureur passe
  const mjBalle = (T: number) => {
    const e = etatMJ(T, ev);
    return { balle: e.balle, swish: e.swish };
  };
  const d1 = detecterBalle(mjBalle, ev.quartier_laney - 0.05, ev.quartier_pere - 0.05);
  d1.rebonds.forEach((r, i) => ajoute(nom[i % 3], r.t, 0.1 + 0.12 * r.v, 0.4));
  pasDeHabitant(habitants(data.mot).find((h) => h.id === "quartier.coureur"), ev.quartier_laney - 0.3, ev.quartier_pere, 1.7, (t, k) => ajoute(k % 2 ? "pas-course-b" : "pas-course-a", t, 0.08, 0.4));
  // baseball : élan, lancer, frappe (cycles de 2,6 s)
  const t0 = ev.quartier_pere - 0.05;
  for (let c = 0; t0 + c * PERIODE_BASE < ev.quartier_mais - 0.2; c++) {
    const tc = t0 + c * PERIODE_BASE;
    ajoute("elan", tc + 0.18, 0.1, 0.5);
    ajoute("lancer", tc + 0.45, 0.12, 0.35);
    ajoute("batte", tc + 1.05, 0.3, 0.9);
  }
  // Larry dribble, puis les un contre un
  const L = detecterBalle((T) => {
    const e = etatLarry(T, ev);
    return { balle: e.balle, swish: e.swish };
  }, ev.quartier_mais - 0.2, ev.quartier_jardin - 0.05);
  L.rebonds.forEach((r, i) => ajoute(nom[(i + 1) % 3], r.t, 0.1 + 0.13 * r.v, 0.4));
  L.filets.forEach((t) => ajoute("filet", t - 0.02, 0.2, 0.6));
  [1.2, 2.9, 5.1, 6.8].forEach((dt, i) => i < 4 && ev.quartier_un + dt < ev.quartier_jardin - 0.3 && ajoute("crissement", ev.quartier_un + dt, 0.1, 0.5));
  // le garçon tire seul dans le jardin
  const d2 = detecterBalle(mjBalle, ev.quartier_jardin - 0.05, fin);
  d2.rebonds.forEach((r, i) => ajoute(nom[(i + 2) % 3], r.t, 0.1 + 0.12 * r.v, 0.4));
  d2.filets.forEach((t) => ajoute("filet", t - 0.02, 0.22, 0.6));
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
