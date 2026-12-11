/**
 * Sons du lieu « losangeles » (vidéo LeBron, scène 6) — aucune voix, aucune musique. Ville au couchant ; arène de 2020 vide (finale sans
 * public) : dribbles calés sur le cycle réel de la balle, crissements, buzzer final, confettis ; trophées (trois notes, puis carillon du
 * quatrième) ; trois coups sourds pour les trois maillots ; arène de 2023 pleine : foule, flashs, tir au ralenti (son étouffé, cœur, souffle,
 * filet) ; vide du record : nappe qui monte, impact au franchissement de « 38 387 », ovation, puis même montée jusqu'à « 40 000 ».
 * Sons synthétisés par `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-e.ts` (video/public/sfx/lebron/losangeles/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { boucle, hit } from "../../../sonslib";
import { TIR, evenements, tLache, tPivot } from "./histoire";

const S = (n: string) => `sfx/lebron/losangeles/${n}.wav`;

export function sonsLosangeles(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = evenements(data.mot);
  const fin1 = data.mot(6, 49);
  const fin2 = data.mot(6, 175);
  const out: Son[] = [];
  const h = (n: string, t: number, v: number, d = 3) => out.push(hit(S(n), t, v, d));
  const L = (n: string, t0: number, t1: number, v: number, f = 1.0) => {
    if (t1 - t0 > 0.4) out.push(boucle(S(n), t0, t1, v, f));
  };
  /** impacts du dribble : u = (T / pas) mod 1 = 0 */
  const dribbles = (t0: number, t1: number, pas: number, v: number) => {
    for (let k = Math.ceil(t0 / pas); k * pas < t1; k++) h(k % 2 ? "dribble-b" : "dribble-a", k * pas - 0.01, v, 0.9);
  };

  // ---------------------------------------------------------------- 2018 : la ville au couchant
  L("ville", ev.la_debut - 0.2, ev.la_2020 + 0.2, 0.3, 0.6);
  L("vent-chaud", ev.la_debut - 0.2, ev.la_2020 + 0.2, 0.16, 0.6);
  h("coup-1", ev.la_2018 - 0.02, 0.24, 2);

  // ---------------------------------------------------------------- 2020 : arène sans public
  L("salle-vide", ev.la_2020 - 0.1, fin1 + 0.3, 0.3, 0.6);
  dribbles(ev.la_2020 - 0.3, ev.la_remporte - 0.1, 0.5, 0.42);
  [0.7, 1.6].forEach((d, i) => h(i ? "crisse-b" : "crisse-a", ev.la_2020 + d, 0.22, 0.5));
  h("buzzer", ev.la_remporte - 0.06, 0.34, 1.6);
  h("confettis", ev.la_remporte + 0.1, 0.3, 4.5);
  h("clameur", ev.la_remporte + 0.15, 0.2, 3.2); // l'équipe sur le terrain, salle vide : clameur légère
  h("coup-1", ev.la_remporte - 0.02, 0.24, 2);
  // trophées : trois notes graves (déjà gagnés), puis le quatrième s'allume
  [0, 1, 2].forEach((i) => h(`grave-${i}`, ev.la_mvp + 0.15 + i * 0.32, 0.22, 2.4));
  h("carillon-4", ev.la_t4 - 0.02, 0.36, 3.2);
  h("scintille", ev.la_t4 + 0.12, 0.26, 1.8);
  // trois équipes : trois coups sourds, nappe chaude
  [ev.la_m0, ev.la_m1, ev.la_m2].forEach((t) => h("coup-0", t - 0.02, 0.4, 1.2));
  h("coup-1", ev.la_m0 - 0.02, 0.2, 2);
  L("nappe", ev.la_trois, fin1 + 0.3, 0.14, 0.8);

  // ---------------------------------------------------------------- 2023 : arène pleine, le tir en se retournant au ralenti
  const lent0 = ev.la_date - 0.2;
  const lent1 = tLache(ev) + TIR.vol + 0.1;
  out.push({ ...boucle(S("foule"), ev.la_terrain - 0.3, ev.la_ses, 0.3, 0.6), enveloppe: [[0, 0], [0.5, 1], [lent0 - ev.la_terrain + 0.3, 1], [lent0 - ev.la_terrain + 0.8, 0.25], [ev.la_ses - ev.la_terrain + 0.1, 0.25], [ev.la_ses - ev.la_terrain + 0.3, 0]] });
  h("flashs", ev.la_terrain + 0.6, 0.2, 2.4);
  dribbles(ev.la_terrain - 0.5, ev.la_date, 0.42, 0.4);
  h("crisse-a", ev.la_terrain + 1.3, 0.2, 0.5);
  dribbles(ev.la_date, tPivot(ev), 0.62, 0.3);
  h("ralenti", lent0, 0.4, 1.3);
  h("souffle-lent", tPivot(ev) + 0.1, 0.36, 3.2);
  for (let t = lent0 + 0.3; t < lent1; t += 0.85) h("coeur", t, 0.42, 0.8);
  h("crisse-b", tPivot(ev) + 0.2, 0.16, 0.5);
  h("filet", lent1 - 0.12, 0.42, 1.6);

  // ---------------------------------------------------------------- le record : 38 387 franchi
  out.push({ ...boucle(S("montee-courte"), ev.la_franchit - 1.75, ev.la_franchit + 0.15, 0.34, 0.3), boucle: false });
  h("impact", ev.la_franchit - 0.03, 0.46, 2.6);
  h("scintille", ev.la_franchit + 0.15, 0.3, 1.8);
  h("ovation", ev.la_franchit + 0.05, 0.3, 5);
  L("nappe", ev.la_record, ev.la_lebron + 0.2, 0.14, 0.8);
  // la salle explose
  h("ovation", ev.la_lebron - 0.1, 0.46, 5);
  h("confettis", ev.la_lebron, 0.3, 4.5);
  h("flashs", ev.la_lebron + 0.3, 0.24, 2.4);
  L("foule", ev.la_lebron - 0.2, ev.la_puis + 0.3, 0.32, 0.8);

  // ---------------------------------------------------------------- 40 000
  out.push({ ...boucle(S("montee"), ev.la_4000 - 5.3, ev.la_4000 + 0.1, 0.3, 0.6), boucle: false });
  h("coup-1", ev.la_mars - 0.12, 0.22, 2);
  h("impact", ev.la_4000 - 0.03, 0.46, 2.6);
  h("scintille", ev.la_4000 + 0.15, 0.32, 1.8);
  L("nappe-fin", ev.la_4000, fin2 + 0.2, 0.16, 0.5);
  return out;
}
