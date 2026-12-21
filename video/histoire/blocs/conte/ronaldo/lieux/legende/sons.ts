/**
 * Sons du lieu « legende » (introduction de la vidéo Ronaldo) — aucune voix, aucune musique. Stade vide qui résonne, ballon qui roule,
 * cinq carillons des sphères, cinq carillons des coupes, souffle du brassard qui descend, accord de la coupe du capitaine, six carillons
 * montants des globes, envol du ballon ; la silhouette dans le tunnel (pas sur l'herbe) ; la pluie (frappe, filet, pas mouillés, banc) ;
 * l'avion lointain, le ballon qui roule ; l'or final et la plongée vers le ballon.
 * Sons synthétisés par `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-ronaldo-a.ts` (video/public/sfx/ronaldo/legende/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete } from "../../../sonslib";
import { evenements, tBrassard, tCoupe, tFrappePluie, tGlobe, tSphere } from "./histoire";

const S = (n: string) => `sfx/ronaldo/legende/${n}.wav`;

export function sonsLegende(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = evenements(data.mot);
  const out: Son[] = [];
  const h = (n: string, t: number, v: number, d = 3) => out.push(hit(S(n), t, v, d));
  const L = (n: string, t0: number, t1: number, v: number, f = 1.0) => {
    if (t1 - t0 > 0.4) out.push(boucle(S(n), t0, t1, v, f));
  };
  // --- le stade vide, la nuit, et les trophées
  L("stade-vide", 0, ev.lg_enfant + 0.2, 0.5, 1.2);
  L("grave", 0, ev.lg_enfant, 0.32, 1.4);
  h("roule", 0.2, 0.35, 2.4);
  h("roule", 2.0, 0.28, 2.4);
  for (let i = 0; i < 5; i++) h(`sphere-${i}`, tSphere(ev, i), 0.42, 2.6);
  h("roule", ev.lg_lc - 0.3, 0.3, 2.4);
  for (let i = 0; i < 5; i++) h(`coupe-${i}`, tCoupe(ev, i), 0.44, 2.6);
  const [b0, b1] = tBrassard(ev);
  h("descente", b0, 0.38, b1 - b0 + 0.6);
  h("pose", b1 - 0.05, 0.4, 1.4);
  h("accord", ev.lg_trophee - 0.15, 0.42, 4);
  for (let i = 0; i < 6; i++) h(`globe-${i}`, tGlobe(ev, i), 0.4, 2.6);
  h("envol", ev.lg_avant + 0.15, 0.5, 3.2);
  h("scintille", ev.lg_avant + 1.2, 0.35, 2);
  h("whoosh", ev.lg_enfant - 0.35, 0.45, 1.2);
  // --- la silhouette dans le tunnel
  h("whoosh", ev.lg_nom - 0.3, 0.35, 1.2);
  L("stade-vide", ev.lg_nom - 0.1, ev.lg_depart, 0.42, 0.5);
  L("grave", ev.lg_nom - 0.1, ev.lg_depart, 0.3, 0.6);
  h("souffle", ev.lg_cr - 0.2, 0.42, 3);
  out.push(...repete(S("pas-herbe"), ev.lg_cr + 0.15, ev.lg_depart - 0.2, 0.52, 0.3, 0.4));
  // --- la pluie : travail, blessure
  L("pluie", ev.lg_travail - 0.1, ev.lg_volonte + 0.4, 0.45, 0.5);
  L("stade-vide", ev.lg_travail - 0.1, ev.lg_voici, 0.32, 0.5);
  const tf = tFrappePluie(ev);
  h("frappe", tf, 0.72, 0.5);
  h("filet", tf + 0.55, 0.58, 1.2);
  out.push(...repete(S("pas-mouille"), tf + 0.45, ev.lg_blessure - 0.15, 0.36, 0.32, 0.4));
  h("banc", ev.lg_blessure - 0.1, 0.4, 1.2);
  h("tension", ev.lg_blessure - 0.2, 0.3, 2.4);
  // --- nouveaux départs, volonté
  h("avion", ev.lg_nouveaux - 0.3, 0.45, 6.5);
  h("roule", ev.lg_nouveaux + 0.1, 0.38, 2.4);
  h("roule", ev.lg_volonte, 0.36, 2.4);
  h("roule", ev.lg_volonte + 1.4, 0.3, 2.4);
  // --- l'or final, la plongée vers le ballon
  h("aube", ev.lg_voici - 0.15, 0.45, 7);
  h("espoir", ev.lg_voici + 0.4, 0.35, 5.5);
  h("plongee", ev.lg_voici + 2.3, 0.45, 3.2);
  h("scintille", ev.lg_fin - 1.6, 0.35, 2);
  return out;
}
