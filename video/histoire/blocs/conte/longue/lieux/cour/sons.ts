/**
 * Lieu « cour » — bande son (aucune voix, aucune musique) : vent de fin d'après-midi sur les pavés, grillons lointains, bourdonnement du lampadaire, pas du narrateur, étoffe des gestes du père qui s'éteignent,
 * bourdon de l'ombre démesurée, papier de la photographie, retournement, battements de cœur, note grave pour le deuxième enfant.
 * Sons synthétisés par `npx tsx scripts/gen-sfx-longue-c.ts` (video/public/sfx/longue/cour/). Tous les instants viennent des événements (mots) et des étapes du narrateur.
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../contrat";
import type { DonneesConte } from "../../../lib";
import { habitants } from "./histoire";

const S = (n: string) => `sfx/longue/cour/${n}.wav`;

export function sonsCour(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const fin = data.fin;
  const out: Son[] = [];
  const ajoute = (n: string, t: number, volume: number, duree?: number, extra: Partial<Son> = {}) => out.push({ src: S(n), t, volume, duree, ...extra });
  const boucleDe = (n: string, t0: number, t1: number, v: number, ent = 1.0, sor = 1.0) => out.push({ src: S(n), t: t0, volume: v, duree: t1 - t0, boucle: true, enveloppe: [[0, 0], [ent, 1], [Math.max(ent, t1 - t0 - sor), 1], [t1 - t0, 0]] });

  // ---------------------------------------------------------------- ambiance de la cour : toute la scène
  boucleDe("vent-cour", ev.cour_s0, fin, 0.1, 1.0, 1.5);
  boucleDe("crepuscule", ev.cour_s0, fin, 0.07, 1.5, 1.5);
  boucleDe("lampadaire", ev.cour_s0 + 0.5, fin, 0.05, 1.5, 1.5);
  boucleDe("bourdon-ombre", ev.cour_s0, ev.cour_fils + 2, 0.06, 1.5, 2.0);
  boucleDe("bourdon-ombre", ev.cour_cour - 0.5, fin, 0.06, 2.0, 1.5);

  // ---------------------------------------------------------------- les gestes du père : de plus en plus rares, de moins en moins forts
  const g0 = ev.cour_jouer;
  const g1 = ev.cour_gestes;
  for (let t = g0, k = 0; t < g1; t += 1.1 + 0.25 * k, k++) ajoute("geste", t, Math.max(0.04, 0.2 - 0.025 * k), 0.9);

  // ---------------------------------------------------------------- les pas du narrateur sur les pavés, déduits de ses étapes
  const nar = habitants(data.mot).find((h) => h.id === "cour.nar");
  if (nar) {
    let k = 0;
    for (let i = 1; i < nar.etapes.length; i++) {
      const a = nar.etapes[i - 1];
      const b = nar.etapes[i];
      const dist = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
      const dt = b.t - a.t;
      if (dist < 0.25 || dt <= 0.05 || dt > 60) continue;
      const n = Math.max(1, Math.round(dist / 0.78));
      for (let s = 0; s < n; s++) ajoute(k++ % 2 ? "pas-pave-b" : "pas-pave-a", a.t + ((s + 0.5) * dt) / n, 0.2, 0.4);
    }
  }

  // ---------------------------------------------------------------- la photographie
  ajoute("papier", ev.cour_montre - 0.3, 0.2, 1.0);
  ajoute("coeur", ev.cour_mere, 0.2, 1.1);
  ajoute("coeur", ev.cour_mamere + 0.6, 0.22, 1.1);
  ajoute("note-grave", ev.cour_derriere - 0.2, 0.2, 4.0);
  for (const dt of [0.0, 1.1, 2.2]) ajoute("coeur", ev.cour_jamais + dt, 0.2 + 0.04 * dt, 1.1);
  ajoute("papier", ev.cour_jamais2 - 0.6, 0.16, 1.0);
  ajoute("photo-retournee", ev.cour_jamais2 + 0.3, 0.34, 1.1);
  ajoute("note-grave", ev.cour_su - 0.2, 0.2, 4.0);
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
