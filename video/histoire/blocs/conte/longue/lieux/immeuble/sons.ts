/**
 * Lieu « immeuble » — bande son (aucune voix, aucune musique) : couloir des fresques (air, néon lointain), pinceau qui trempe et qui goutte à la cadence réelle du peintre, rouleau blanc,
 * pas sur le carrelage puis dans l'appartement vide, porte, crayon d'enfant, nappe froide sur la phrase manuscrite.
 * Sons synthétisés par `npx tsx scripts/gen-sfx-longue-c.ts` (video/public/sfx/longue/immeuble/). Tous les instants viennent des événements (mots) et des étapes du narrateur.
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../contrat";
import type { DonneesConte } from "../../../lib";
import { P_PINCEAU, habitants } from "./histoire";

const S = (n: string) => `sfx/longue/immeuble/${n}.wav`;

export function sonsImmeuble(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const fin = data.fin;
  const out: Son[] = [];
  const ajoute = (n: string, t: number, volume: number, duree?: number, extra: Partial<Son> = {}) => out.push({ src: S(n), t, volume, duree, ...extra });
  const boucleDe = (n: string, t0: number, t1: number, v: number, ent = 1.0, sor = 1.0) => out.push({ src: S(n), t: t0, volume: v, duree: t1 - t0, boucle: true, enveloppe: [[0, 0], [ent, 1], [Math.max(ent, t1 - t0 - sor), 1], [t1 - t0, 0]] });

  // ---------------------------------------------------------------- ambiances : couloir, puis appartement blanc
  const appart = ev.immeuble_appart;
  boucleDe("couloir", ev.immeuble_s0, appart + 1.0, 0.1, 1.0, 1.5);
  boucleDe("appart", appart - 0.8, fin, 0.12, 1.5, 2.0);

  // ---------------------------------------------------------------- le narrateur : carrelage du couloir, puis appartement vide (écho long)
  const nar = habitants(data.mot).find((h) => h.id === "immeuble.nar");
  if (nar) {
    let k = 0;
    for (let i = 1; i < nar.etapes.length; i++) {
      const a = nar.etapes[i - 1];
      const b = nar.etapes[i];
      const dist = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
      const dt = b.t - a.t;
      if (dist < 0.25 || dt <= 0.05 || dt > 60) continue;
      const n = Math.max(1, Math.round(dist / 0.78));
      for (let s = 0; s < n; s++) {
        const t = a.t + ((s + 0.5) * dt) / n;
        const z = a.p[2] + ((b.p[2] - a.p[2]) * (s + 0.5)) / n;
        const vide = z < -44.6;
        ajoute(`${vide ? "pas-vide" : "pas-carrelage"}-${k++ % 2 ? "b" : "a"}`, t, vide ? 0.2 : 0.16, vide ? 1.6 : 0.5);
      }
    }
  }
  ajoute("porte", ev.immeuble_decouvert + 0.1, 0.3, 2.0);

  // ---------------------------------------------------------------- le peintre : trempe et gouttes à chaque cycle du pinceau (cadence de cycle() : trempe vers u = 0,4 ; gouttes vers u = 0,62)
  const t0 = ev.immeuble_effacer + 0.3 - 0.5 * P_PINCEAU;
  const tFinPeintre = ev.immeuble_vacances + 1.5;
  for (let n = 0; ; n++) {
    const tr = t0 + (n + 0.4) * P_PINCEAU;
    if (tr > tFinPeintre) break;
    if (tr > ev.immeuble_effacer - 0.5) {
      ajoute("pinceau-trempe", tr - 0.1, 0.34, 1.1);
      for (let i = 0; i < 3; i++) ajoute(i % 2 ? "goutte-b" : "goutte-a", t0 + (n + 0.62 + 0.032 * i * 1.5) * P_PINCEAU + 0.35, 0.18, 0.5);
      ajoute("pinceau-mur", t0 + (n + 0.72) * P_PINCEAU, 0.1, 2.4);
    }
  }
  // la femme (évoquée) et son rouleau blanc
  boucleDe("rouleau", ev.immeuble_effacer, ev.immeuble_partages + 0.6, 0.1, 0.5, 0.6);
  boucleDe("rouleau", ev.immeuble_plus + 0.2, ev.immeuble_vacances + 1.4, 0.1, 0.5, 0.8);

  // ---------------------------------------------------------------- le dessin, la phrase, la fin
  ajoute("crayon", ev.immeuble_dessin, 0.18, 1.6);
  ajoute("crayon", ev.immeuble_ecrite + 0.1, 0.16, 1.6);
  ajoute("nappe-froide", ev.immeuble_phrase - 0.5, 0.2, 8.0);
  ajoute("goutte-b", ev.immeuble_chambre, 0.12, 0.5);
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
