/**
 * Lieu « trophees » — bande son : bruitages synthétisés par scripts/gen-sfx-sportif-d.ts (video/public/sfx/sportif/trophees/), AUCUNE voix, aucune musique
 * (ambiances, tintements, cartes, rideau, ballon). Instants calés sur les mots (scène 4 mots 0 à 23, scène 6 mots 122 à 134, scène 7 mots 72 à la fin) et sur histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";
import { KIDS, S_DRAFT, S_FIN, S_SALLE, VIGNETTES, cfgTir, debutVignette } from "./histoire";

const O = (n: string) => `sfx/sportif/trophees/${n}.wav`;
// durées des fichiers (sortie de scripts/gen-sfx-sportif-d.ts)
const DUREE: Record<string, number> = {
  rumeur: 8, "salle-sombre": 8, projecteur: 1.5, flash: 0.22, "tintement-1": 2.3, "tintement-2": 2.3, "tintement-3": 2.3, carte: 1, "carte-or": 3.4, rideau: 2, ovation: 4.5,
  rebond: 0.4, swish: 0.5, "terrain-urbain": 8, "terrain-plage": 8, "terrain-neige": 8, "terrain-toit": 8, "nappe-fin": 8,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 2);

export function sons(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const ev = d.ev as Record<string, number>;
  const md = (k: number) => d.mot(S_DRAFT, k);
  const ms = (k: number) => d.mot(S_SALLE, k);
  const mf = (k: number) => d.mot(S_FIN, k);
  const s: Son[] = [];

  // ---------- draft 1984 : rumeur de salle, projecteurs qui s'allument (3, puis 1, puis 2), flashs
  s.push(boucle(O("rumeur"), md(0) - 0.3, md(23) + 1.5, 0.26, 1.0));
  for (const dt of [0.5, 1.4, 2.3]) s.push(H("flash", md(0) + dt, 0.2));
  for (const [t, v] of [[ev.trophees_l3, 0.55], [ev.trophees_l1, 0.5], [ev.trophees_l2, 0.5]] as Array<[number, number]>) {
    s.push(H("projecteur", t - 0.08, v));
    s.push(H("flash", t + 0.15, 0.25));
    s.push(H("flash", t + 0.55, 0.2));
  }
  s.push(H("ovation", ev.trophees_l3 + 0.2, 0.2));

  // ---------- salle des trophées : six coupes puis six trophées de MVP
  s.push(boucle(O("salle-sombre"), ms(122) - 0.3, ms(134) + 1.5, 0.3, 0.9));
  for (let k = 0; k < 6; k++) {
    s.push(H(`tintement-${(k % 3) + 1}`, ev.trophees_coupes + 0.26 * k, 0.5));
    s.push(H(`tintement-${((k + 1) % 3) + 1}`, ev.trophees_mvp + 0.26 * k, 0.5));
  }

  // ---------- palmarès : une carte par nombre prononcé
  s.push(boucle(O("salle-sombre"), mf(72) - 0.3, mf(139) + 0.4, 0.28, 0.9));
  s.push(H("carte", ev.trophees_pal, 0.35));
  for (const t of [ev.trophees_c_titres, ev.trophees_c_mvpf, ev.trophees_c_mvps, ev.trophees_c_marq, ev.trophees_c_allstar, ev.trophees_c_def]) s.push(H("carte", t, 0.45));
  s.push(H("carte-or", ev.trophees_c_moy, 0.55));

  // ---------- Hall of Fame 2009 : public, rideau qui s'écarte, flashs, ovation
  s.push(boucle(O("rumeur"), mf(139) - 0.2, mf(148) + 0.3, 0.3, 0.5));
  s.push(H("rideau", ev.trophees_rideau - 0.1, 0.4));
  s.push(H("ovation", ev.trophees_hof + 0.5, 0.5));
  for (const dt of [0.2, 0.8, 1.4, 1.9, 2.5]) s.push(H("flash", ev.trophees_hof + dt, 0.22));

  // ---------- héritage : quatre terrains (ambiance, ballons qui rebondissent, filet)
  const debuts = VIGNETTES.map((v) => debutVignette(ev, v));
  const fins = [...debuts.slice(1), mf(186) + 0.2];
  VIGNETTES.forEach((v, i) => {
    s.push(boucle(O(`terrain-${v}`), debuts[i] - 0.5, fins[i] + 0.5, 0.3, 0.7));
    for (const k of KIDS.filter((x) => x.vig === v)) {
      if (k.kind === "tir") {
        const c = cfgTir(ev, k);
        const lache = c.t0 + k.dribble + 0.3 + 0.62;
        for (let n = 0; n < 3; n++) {
          const t = c.t0 + n * 0.52;
          if (t >= debuts[i] - 0.1 && t < lache) s.push(H("rebond", t, 0.18));
        }
        s.push(H("swish", lache + c.vol - 0.02, 0.28));
      } else if (k.kind === "dribble") {
        for (let t = debuts[i] + 0.1 + k.i * 0.07; t < fins[i]; t += 0.52) s.push(H("rebond", t, 0.14));
      }
    }
  });

  // ---------- silhouette devant les six trophées, puis la question : l'ambiance s'éteint
  s.push(boucle(O("salle-sombre"), mf(186) - 0.3, mf(208) + 1.0, 0.3, 1.0));
  s.push(H("nappe-fin", ev.trophees_a1995 - 0.5, 0.4));
  return valides(s);
}
