/**
 * Sons du lieu « epoques » (introduction de la vidéo Messi) — aucune voix, aucune musique. Stade vide qui résonne, ballon qui roule,
 * huit carillons des sphères dorées, quatre carillons des coupes, souffle de la grande coupe, frappe et filet, cascade du « 91 »,
 * projecteurs qui claquent et foule des stades pleins, souffle d'entrée dans le tunnel ; puis la silhouette (pas sur l'herbe),
 * avion lointain, pluie, tic-tac de l'horloge, aube dorée et plongée finale vers le ballon.
 * Sons synthétisés par `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-messi-a.ts` (video/public/sfx/messi/epoques/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete } from "../../../sonslib";
import { NB_FANTOMES, evenements, fantome, tCoupe, tSphere } from "./histoire";

const S = (n: string) => `sfx/messi/epoques/${n}.wav`;

export function sonsEpoques(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = evenements(data.mot);
  const out: Son[] = [];
  const h = (n: string, t: number, v: number, d = 3) => out.push(hit(S(n), t, v, d));
  const L = (n: string, t0: number, t1: number, v: number, f = 1.0) => {
    if (t1 - t0 > 0.4) out.push(boucle(S(n), t0, t1, v, f));
  };
  // --- le stade vide, la nuit (jusqu'aux stades pleins)
  L("stade-vide", 0, ev.ep_avant + 0.3, 0.5, 1.4);
  L("grave", 0, ev.ep_avant, 0.35, 1.6);
  h("roule", 0.3, 0.35, 2.4);
  h("roule", 2.4, 0.3, 2.4);
  for (let i = 0; i < 8; i++) h(`sphere-${i}`, tSphere(ev, i), 0.42, 2.6);
  for (let i = 0; i < 4; i++) h(`coupe-${i}`, tCoupe(ev, i), 0.45, 2.6);
  h("roule", ev.ep_coupes, 0.3, 2.4);
  h("montee", ev.ep_cdm - 0.3, 0.42, 3.2);
  h("scintille", ev.ep_cdm + 0.9, 0.35, 2);
  h("frappe", ev.ep_but + 0.25, 0.7, 0.4);
  h("filet", ev.ep_but + 0.86, 0.6, 1.2);
  for (let i = 0; i < NB_FANTOMES; i += 3) h("filet", fantome(i, ev).t0 + 0.55, 0.18, 1.2);
  h("cascade", ev.ep_91, 0.35, 3);
  h("scintille", ev.ep_91 + 0.5, 0.4, 2);
  // --- les stades pleins et les trophées, puis le tunnel
  h("projecteurs", ev.ep_avant - 0.05, 0.6, 2.5);
  L("foule", ev.ep_avant, ev.ep_garcon + 0.1, 0.42, 0.5);
  h("clameur", ev.ep_stades - 0.2, 0.42, 3);
  h("flashs", ev.ep_avant + 0.3, 0.32, 3);
  h("roule", ev.ep_trophees, 0.32, 2.4);
  h("souffle", ev.ep_garcon - 0.5, 0.5, 1.2);
  // --- la silhouette adulte (après la rue de Rosario)
  L("stade-vide", ev.ep_nom - 0.1, ev.ep_fin, 0.42, 0.6);
  L("grave", ev.ep_nom - 0.1, ev.ep_reve, 0.3, 0.8);
  out.push(...repete(S("pas-herbe"), ev.ep_lionel + 0.15, ev.ep_depart - 0.2, 0.52, 0.3, 0.4));
  h("avion", ev.ep_depart + 0.1, 0.42, 7);
  L("pluie", ev.ep_finales - 0.3, ev.ep_reve + 0.7, 0.42, 0.5);
  // tic-tac qui s'accélère avec les aiguilles qui tournent
  let t = ev.ep_patience;
  let pas = 0.42;
  let k = 0;
  while (t < ev.ep_reve) {
    h(k % 2 ? "horloge-b" : "horloge", t, 0.3, 0.3);
    t += pas;
    pas = Math.max(0.09, pas * 0.8);
    k++;
  }
  h("aube", ev.ep_reve - 0.1, 0.42, 9);
  h("espoir", ev.ep_reve + 0.4, 0.35, 6);
  h("plongee", ev.ep_voici + 0.3, 0.45, 2.6);
  h("scintille", ev.ep_fin - 1.4, 0.35, 2);
  return out;
}
