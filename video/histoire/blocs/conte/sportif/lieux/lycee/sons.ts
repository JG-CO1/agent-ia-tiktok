/**
 * Sons du lieu « lycee » (gymnase, couloir, chambre) — aucune voix, aucune musique, aucune parole articulée : écho du gymnase, ballons et baskets de l'équipe, couloir (néons, pas sur le carrelage, casier qui claque),
 * feuille de la liste, chambre calme (plancher, crayon), cercle de joie, sifflet, foule qui monte (murmure, applaudissements, ovation) calés sur les mots et les trajectoires.
 * Sons synthétisés par `npx tsx scripts/gen-sfx-sportif-a.ts` (video/public/sfx/sportif/lycee/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { X_DEPART_COULOIR, etatMJ, habitants } from "./histoire";
import { X_PANNEAU } from "./histoire";
import { alea } from "../terrain/pure";
import { bouclePro, detecterBalle, pasDeHabitant } from "../terrain/sonsOutils";

const S = (n: string) => `sfx/sportif/lycee/${n}.wav`;

export function sonsLycee(_r: RecitBlocs, _m: Minutage, plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const out: Son[] = [];
  const ajoute = (n: string, t: number, volume: number, duree?: number) => out.push({ src: S(n), t, volume, duree });
  const fin = plans.find((p) => p.def.id === "s02p16")?.fin ?? ev.lycee_fin;
  const rb = ["rebond-parquet-a", "rebond-parquet-b", "rebond-parquet-c"];
  const cr = ["crissement-a", "crissement-b", "crissement-c"];
  /** bruits d'entraînement lointains : rebonds et baskets, instants pseudo-aléatoires stables */
  const entrainement = (t0: number, t1: number, graine: number, vol: number, pas: number) => {
    let k = 0;
    for (let t = t0 + 0.2; t < t1; t += pas * (0.6 + alea(graine + k) * 0.9), k++) {
      if (alea(graine + k * 3.7) < 0.7) ajoute(rb[k % 3], t, vol * (0.6 + 0.5 * alea(graine + k * 5.3)), 0.5);
      else ajoute(cr[k % 3], t, vol * 0.7, 0.7);
    }
  };

  // ---------------------------------------------------------------- l1 : le gymnase, l'équipe s'entraîne
  out.push(bouclePro(S("salle-vide"), ev.lycee_s0 - 0.1, ev.lycee_deuxieme + 0.3, 0.13, 0.4, 0.5));
  entrainement(ev.lycee_s0, ev.lycee_deuxieme - 0.1, 11, 0.12, 0.55);
  ajoute("sifflet-court", ev.lycee_s0 + 1.3, 0.08, 0.5);
  ajoute("whoosh", ev.lycee_deuxieme - 0.08, 0.08, 0.5);

  // ---------------------------------------------------------------- l2 à l4 : le couloir
  const tC0 = ev.lycee_deuxieme - 0.06;
  const tC1 = ev.lycee_continue - 0.06;
  out.push(bouclePro(S("couloir"), tC0, tC1 + 0.4, 0.12, 0.4, 0.6));
  ajoute("casier-a", ev.lycee_deuxieme + 0.8, 0.14, 1.8);
  const hs = habitants(data.mot);
  for (const id of ["lycee.eleve1", "lycee.eleve2"]) pasDeHabitant(hs.find((h) => h.id === id), tC0, tC1, 1.1, (t, k) => ajoute(k % 2 ? "pas-carrelage-b" : "pas-carrelage-a", t, 0.08, 0.35));
  // il va au panneau, puis repart (pas calés sur la marche du garçon)
  const tM = ev.lycee_tente + 0.05;
  const dur = Math.abs(X_PANNEAU + 2.7 - X_DEPART_COULOIR) / 2.6;
  for (let t = tM + 0.2, k = 0; t < tM + dur; t += 1.1 / 2.6, k++) ajoute(k % 2 ? "pas-carrelage-b" : "pas-carrelage-a", t, 0.12, 0.35);
  ajoute("papier", ev.lycee_tente + 1.5, 0.1, 0.8);
  ajoute("casier-b", ev.lycee_nest + 0.25, 0.1, 1.8); // un casier claque au loin : le silence qui pèse
  for (let t = ev.lycee_obstacles + 0.5, k = 0; t < tC1; t += 1.1 / 2.3, k++) ajoute(k % 2 ? "pas-carrelage-b" : "pas-carrelage-a", t, 0.1, 0.35);
  ajoute("whoosh", ev.lycee_obstacles - 0.08, 0.06, 0.5);

  // ---------------------------------------------------------------- l5 : seul dans le gymnase vide
  const tG0 = ev.lycee_continue - 0.06;
  const tG1 = ev.lycee_mur - 0.06;
  out.push(bouclePro(S("salle-vide"), tG0 - 0.1, tG1 + 0.2, 0.14, 0.3, 0.4));
  const g = detecterBalle((T) => {
    const e = etatMJ(T, ev);
    return { balle: e.lieu === "gym" ? e.balle : null, swish: e.swish };
  }, tG0, tG1);
  g.rebonds.forEach((r, i) => ajoute(rb[i % 3], r.t, 0.12 + 0.14 * r.v, 0.5));
  g.filets.forEach((t) => ajoute("filet", t - 0.02, 0.22, 0.6));
  ajoute("crissement-b", tG0 + 1.8, 0.1, 0.6);
  ajoute("whoosh", tG0 - 0.05, 0.06, 0.5);

  // ---------------------------------------------------------------- l6 : la chambre, il grandit
  const tR0 = ev.lycee_mur - 0.06;
  const tR1 = ev.lycee_integre - 0.06;
  out.push(bouclePro(S("chambre"), tR0 - 0.1, tR1 + 0.3, 0.14, 0.3, 0.4));
  ajoute("plancher", ev.lycee_grandit - 0.1, 0.1, 0.8);
  ajoute("crayon-court", ev.lycee_marque1 - 0.05, 0.22, 0.55);
  ajoute("whoosh", tR0 - 0.05, 0.06, 0.5);

  // ---------------------------------------------------------------- l7 et l8 : le cercle, puis le match
  const tE = ev.lycee_integre - 0.06;
  out.push(bouclePro(S("foule-calme"), tE - 0.1, ev.lycee_progress + 0.8, 0.1, 0.3, 0.8));
  out.push(bouclePro(S("salle-vide"), tE - 0.1, fin, 0.07, 0.3, 0.8));
  ajoute("cri", ev.lycee_integre + 0.05, 0.14, 1.9);
  [0.25, 0.5, 0.72, 0.9, 1.12].forEach((dt, i) => ajoute("claquement", ev.lycee_integre + dt, 0.08 + 0.01 * i, 0.5));
  ajoute("sifflet-court", ev.lycee_progress - 0.1, 0.12, 0.5);
  out.push(bouclePro(S("foule-match"), ev.lycee_progress - 0.3, fin, 0.14, 0.6, 0.9));
  entrainement(ev.lycee_progress + 0.3, ev.lycee_meilleurs, 23, 0.09, 0.45);
  const m = detecterBalle((T) => {
    const e = etatMJ(T, ev);
    return { balle: e.balle, swish: e.swish };
  }, ev.lycee_progress, ev.lycee_meilleurs);
  m.rebonds.forEach((r, i) => ajoute(rb[(i + 1) % 3], r.t, 0.14 + 0.14 * r.v, 0.5));
  m.filets.forEach((t) => {
    ajoute("filet", t - 0.02, 0.26, 0.6);
    ajoute("cri", t + 0.1, 0.1, 1.9);
  });
  ajoute("applaudissements", ev.lycee_visibles - 0.4, 0.14, 5.4);

  // ---------------------------------------------------------------- l9 : la salle debout
  // les sons de la fin se fondent à la limite du lieu (le terrain à l'aube prend la suite)
  const jusqua = (n: string, t: number, volume: number, dMax: number) => {
    const d = Math.min(dMax, fin - t);
    if (d > 0.1) out.push({ src: S(n), t, volume, duree: d, enveloppe: [[0, 1], [Math.max(0.05, d - 0.5), 1], [d, 0]] });
  };
  jusqua("ovation", ev.lycee_meilleurs - 0.25, 0.3, 5.4);
  jusqua("cri", ev.lycee_meilleurs + 0.35, 0.14, 1.9);
  jusqua("sifflet", ev.lycee_meilleurs + 0.9, 0.1, 1.4);
  jusqua("applaudissements", ev.lycee_pays - 0.6, 0.16, 5.4);
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
