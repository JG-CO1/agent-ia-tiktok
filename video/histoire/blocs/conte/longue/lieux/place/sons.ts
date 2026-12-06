/**
 * Lieu « place » — bande son (aucune voix, aucune musique) : vent de nuit, pas sur les pavés, claquement des dix panneaux, lampadaires qui grésillent / meurent / renaissent,
 * plume, battements de cœur, coup de bronze de l'horloge (9 coups à 21 h puis sonneries de la fuite), volets, rideau de fer, souffle dans la ruelle, oiseaux de l'aube.
 * Sons synthétisés par `npx tsx scripts/gen-sfx-longue-a.ts` (video/public/sfx/longue/place/). Tous les instants viennent des événements (mots), jamais de temps fixes.
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../contrat";
import type { DonneesConte } from "../../../lib";

const S = (n: string) => `sfx/longue/place/${n}.wav`;

export function sons(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const fin = data.fin;
  const out: Son[] = [];
  const ajoute = (n: string, t: number, volume: number, duree?: number, extra: Partial<Son> = {}) => out.push({ src: S(n), t, volume, duree, ...extra });
  const pas = (t0: number, t1: number, pas_s: number, v: number) => {
    let k = 0;
    for (let t = t0; t < t1; t += pas_s) ajoute(k++ % 2 ? "pas-b" : "pas-a", t, v, 0.28);
  };
  const boucleDe = (n: string, t0: number, t1: number, v: number, ent = 1.0, sor = 1.0) => out.push({ src: S(n), t: t0, volume: v, duree: t1 - t0, boucle: true, enveloppe: [[0, 0], [ent, 1], [Math.max(ent, t1 - t0 - sor), 1], [t1 - t0, 0]] });

  // ---------------------------------------------------------------- scène 0 : introduction (nuit bleue)
  const carnet = ev["place.carnet"];
  boucleDe("vent-nuit", 0, carnet, 0.09, 1.5, 0.05);
  boucleDe("drone-nuit", ev["place.s9"] - 1, carnet, 0.05, 2.5, 0.05);
  pas(0.5, 7.2, 0.52, 0.2);
  pas(12.6, 18.0, 0.52, 0.2);
  for (let k = 0; k < 10; k++) ajoute("panneau", ev[`place.s${k}`], 0.32, 1.0);
  ajoute("gresil", 15.9, 0.22, 2.7);
  ajoute("panne", ev["place.lampesMeurent"] - 0.05, 0.4, 2.0);
  ajoute("rallume", ev["place.lampesRevivent"] - 0.1, 0.38, 1.8);
  ajoute("plume", ev["place.lampesRevivent"] + 0.6, 0.16, 2.4);
  ajoute("plume", ev["place.lampesRevivent"] + 2.2, 0.12, 1.2);
  for (const t of [26.3, 27.4, 28.5]) ajoute("coeur", t, 0.3, 1.1);
  ajoute("choc-coupe", carnet, 0.55, 0.7);
  ajoute("plume", carnet + 0.05, 0.5, 2.0);
  ajoute("feuille", carnet + 0.3, 0.25, 0.7);

  // ---------------------------------------------------------------- scène 2 : 21 h
  const t2 = data.mot(2, 0);
  const neuf = ev["place.neuf"];
  boucleDe("vent-nuit", t2, ev["place.part"] + 3.4, 0.06, 1.2, 1.0);
  pas(t2 - 0.4, t2 + 6.0, 0.46, 0.18);
  for (let t = data.mot(2, 15); t < neuf - 0.4; t += 1.0) ajoute("tic-tac", t, 0.1, 1.0);
  for (let k = 0; k < 9; k++) if (ev[`place.coup${k}`] !== undefined) ajoute("coup-horloge", ev[`place.coup${k}`], 0.36, 3.6);
  ajoute("volets", ev["place.volets"], 0.4, 3.4);
  ajoute("rideau-fer", ev["place.volets"] + 0.9, 0.22, 2.2);
  ajoute("souffle-appel", ev["place.appel0"], 0.16, 2.6);
  ajoute("plume", data.mot(2, 36) + 1.0, 0.07, 2.2);
  boucleDe("drone-nuit", ev["place.nomChuchote"] - 0.3, ev["place.part"] + 3.0, 0.07, 1.5, 1.0);
  ajoute("souffle-appel", ev["place.nomChuchote"], 0.3, 2.8);
  for (const t of [ev["place.vide"], ev["place.voixMere"] + 0.4, ev["place.voixMere"] + 2.0, ev["place.voixMere"] + 3.6]) ajoute("coeur", t, 0.3, 1.1);
  ajoute("course", ev["place.part"], 0.45, 3.4);
  for (let k = 0; k < 6; k++) if (ev[`place.fin${k}`] !== undefined) ajoute("coup-horloge-fin", ev[`place.fin${k}`], 0.4, 3.6);

  // ---------------------------------------------------------------- scène 11 : l'aube
  const aube = ev["place.aube"];
  boucleDe("vent-aube", aube - 0.8, fin, 0.08, 1.5, 3.0);
  boucleDe("oiseaux", aube - 0.8, ev["place.noir0"] + 2.5, 0.11, 1.5, 3.0);
  pas(aube - 0.5, aube + 2.6, 0.55, 0.16);
  ajoute("scintille", ev["place.mere0"], 0.3, 3.4);
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
