/**
 * Sons du lieu « epoques » (introduction de la vidéo LeBron) — aucune voix, aucune musique. Gymnase vide qui résonne, rebonds de la balle cubique
 * calculés sur sa trajectoire réelle (impacts), carillons des coupes et des trophées, nappe qui monte avec la ligne du record puis impact au
 * franchissement, souffles de rembobinage à travers les époques, foule et flashs de l'arène, projecteurs du lycée qui claquent un à un, nuit du
 * quartier (dribble de l'enfant, lampadaire, pluie), grande porte, pas, cœur des attentes, retour de la foule, souffle final dans la balle.
 * Sons synthétisés par `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-e.ts` (video/public/sfx/lebron/epoques/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete } from "../../../sonslib";
import { balles, evenements } from "./histoire";
import { impacts } from "./outils";

const S = (n: string) => `sfx/lebron/epoques/${n}.wav`;
const ORDRE_LAMPES = [0, 4, 1, 5, 2, 6, 3, 7];

export function sonsEpoques(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = evenements(data.mot);
  const B = balles(ev);
  const fin = data.mot(1, 0);
  const out: Son[] = [];
  const h = (n: string, t: number, v: number, d = 3) => out.push(hit(S(n), t, v, d));
  const L = (n: string, t0: number, t1: number, v: number, f = 1.0) => {
    if (t1 - t0 > 0.4) out.push(boucle(S(n), t0, t1, v, f));
  };
  const rebonds = (t0: number, t1: number, r: (typeof B)[string], v: number, amorti = 1) =>
    impacts(r, t0, t1).forEach((t, i) => h(["rebond-a", "rebond-b", "rebond-c"][i % 3], t - 0.01, v * Math.pow(amorti, i), 1.2));

  // ---------------------------------------------------------------- gymnase sombre : la balle seule, coupes, trophées, record
  L("salle-vide", 0, ev.ep_avant + 0.3, 0.32, 0.8);
  L("grave", 0, ev.ep_avant, 0.14, 1.5);
  rebonds(0, ev.ep_coupes, B.ouverture, 0.62, B.ouverture.amorti ?? 1);
  rebonds(ev.ep_coupes, ev.ep_trophees, B.coupes, 0.32);
  rebonds(ev.ep_trophees, ev.ep_record, B.trophees, 0.32);
  [ev.ep_c0, ev.ep_c1, ev.ep_c2, ev.ep_c3].forEach((t, i) => h(`coupe-${i}`, t, 0.3, 3));
  [ev.ep_t0, ev.ep_t1, ev.ep_t2, ev.ep_t3].forEach((t, i) => h(`trophee-${i}`, t, 0.28, 3));
  h("scintille", ev.ep_c3 + 0.1, 0.2, 1.8);
  h("scintille", ev.ep_t3 + 0.1, 0.2, 1.8);
  out.push({ ...boucle(S("montee"), ev.ep_franchit - 3.1, ev.ep_franchit + 0.1, 0.3, 0.5), boucle: false });
  h("impact", ev.ep_franchit - 0.03, 0.45, 2.6);
  h("scintille", ev.ep_franchit + 0.15, 0.3, 1.8);

  // ---------------------------------------------------------------- rembobinage : olympique → arène → lycée
  h("rembobine", ev.ep_avant - 0.12, 0.4, 0.7);
  h("rembobine-b", ev.ep_arenes - 0.12, 0.38, 1.0);
  h("rembobine", ev.ep_projecteurs - 0.12, 0.36, 0.7);
  rebonds(ev.ep_avant, ev.ep_arenes, B.olympique, 0.4);
  rebonds(ev.ep_arenes, ev.ep_projecteurs, B.arene, 0.4);
  rebonds(ev.ep_projecteurs, ev.ep_enfant, B.lycee, 0.4);
  out.push({ ...hit(S("foule"), ev.ep_avant, 0.22, ev.ep_projecteurs - ev.ep_avant + 0.3), enveloppe: [[0, 0], [0.2, 1], [ev.ep_projecteurs - ev.ep_avant, 0.8], [ev.ep_projecteurs - ev.ep_avant + 0.3, 0]] });
  h("flashs", ev.ep_arenes, 0.2, 1.1);
  ORDRE_LAMPES.forEach((j, i) => h("lampe-off", ev.ep_proj_off + j * 0.075, 0.2 - i * 0.008, 1.6));

  // ---------------------------------------------------------------- quartier, la nuit : l'enfant seul
  L("nuit", ev.ep_enfant - 0.2, ev.ep_nom + 0.2, 0.2, 0.5);
  L("ville-loin", ev.ep_enfant - 0.2, ev.ep_nom + 0.2, 0.12, 0.5);
  L("bourdon-lampe", ev.ep_enfant, ev.ep_nom, 0.1, 0.5);
  repete(S("dribble-a"), ev.ep_enfant + 0.62, ev.ep_nom - 0.1, 0.62, 0.36, 1.0).forEach((s, i) => out.push({ ...s, src: S(i % 2 ? "dribble-b" : "dribble-a") }));

  // ---------------------------------------------------------------- la grande porte : la silhouette
  L("salle-vide", ev.ep_nom - 0.2, ev.ep_difficultes + 0.2, 0.3, 0.6);
  h("porte", ev.ep_nom - 0.5, 0.45, 3);
  L("espoir", ev.ep_nom, ev.ep_difficultes + 0.2, 0.16, 1.2);
  repete(S("pas-a"), ev.ep_histoire + 0.35, ev.ep_difficultes - 0.1, 0.58, 0.3, 0.6).forEach((s, i) => out.push({ ...s, src: S(i % 2 ? "pas-b" : "pas-a") }));

  // ---------------------------------------------------------------- difficultés : l'enfant sous la pluie
  L("pluie", ev.ep_difficultes - 0.1, ev.ep_attentes + 0.1, 0.4, 0.4);
  L("bourdon-lampe", ev.ep_difficultes, ev.ep_attentes, 0.12, 0.4);
  L("ville-loin", ev.ep_difficultes, ev.ep_attentes, 0.08, 0.4);

  // ---------------------------------------------------------------- attentes, échecs, retours (l'arène)
  h("flashs", ev.ep_attentes + 0.05, 0.32, 1.6);
  h("flashs", ev.ep_attentes + 1.4, 0.22, 1.6);
  repete(S("coeur"), ev.ep_attentes + 0.2, ev.ep_retours - 0.1, 0.78, 0.4, 0.7);
  L("tension", ev.ep_attentes, ev.ep_retours, 0.2, 0.5);
  h("boum", ev.ep_echecs - 0.02, 0.26, 2.4);
  h("retours", ev.ep_retours - 0.05, 0.42, Math.max(1, ev.ep_volonte - ev.ep_retours + 0.3));
  h("scintille", ev.ep_retours + 0.15, 0.25, 1.8);

  // ---------------------------------------------------------------- il laisse la balle et s'éloigne ; zoom dans la balle
  L("salle-vide", ev.ep_volonte - 0.2, fin, 0.3, 0.8);
  repete(S("pas-a"), ev.ep_volonte + 0.35, Math.min(ev.ep_akron + 2.8, fin - 0.6), 0.6, 0.3, 0.6).forEach((s, i, a) => out.push({ ...s, src: S(i % 2 ? "pas-b" : "pas-a"), volume: 0.3 * (1 - (0.75 * i) / Math.max(1, a.length)) }));
  L("grave", ev.ep_volonte, fin, 0.14, 1.5);
  h("souffle-final", fin - 3.0, 0.4, 3.2);
  h("boum", fin - 0.55, 0.42, 2.6);
  return out;
}
