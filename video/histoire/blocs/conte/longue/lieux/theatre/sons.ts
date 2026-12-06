/**
 * Lieu « theatre » — bande son (aucune voix, aucune musique de fond) : air de la grande salle, ronron de l'ampoule unique qui vacille puis baisse, craquements de bois, pas sur les planches,
 * violoncelle lointain du rêve, trois notes de boîte à musique (la chanteuse « fredonne » : timbre instrumental, jamais de voix), suite inachevée, siège qui bascule, rideau.
 * Sons synthétisés par `npx tsx scripts/gen-sfx-longue-c.ts` (video/public/sfx/longue/theatre/). Tous les instants viennent des événements (mots) et des étapes du narrateur.
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../contrat";
import type { DonneesConte } from "../../../lib";
import { habitants } from "./histoire";

const S = (n: string) => `sfx/longue/theatre/${n}.wav`;

export function sonsTheatre(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const fin = data.fin;
  const out: Son[] = [];
  const ajoute = (n: string, t: number, volume: number, duree?: number, extra: Partial<Son> = {}) => out.push({ src: S(n), t, volume, duree, ...extra });
  const boucleDe = (n: string, t0: number, t1: number, v: number, ent = 1.0, sor = 1.0) => out.push({ src: S(n), t: t0, volume: v, duree: t1 - t0, boucle: true, enveloppe: [[0, 0], [ent, 1], [Math.max(ent, t1 - t0 - sor), 1], [t1 - t0, 0]] });

  // ---------------------------------------------------------------- air de la salle et ampoule : toute la scène
  const baisse = ev.theatre_promis - 0.4;
  boucleDe("salle", ev.theatre_s0, fin, 0.12, 1.0, 1.5);
  boucleDe("ampoule-ronron", ev.theatre_s0, baisse + 0.6, 0.07, 1.0, 0.6);
  ajoute("ampoule-baisse", baisse, 0.12, 11);
  ajoute("vacille", ev.theatre_abandonne - 0.1, 0.3, 1.4);

  // ---------------------------------------------------------------- les pas du narrateur (allée, escalier, planches de la scène), déduits de ses étapes
  const nar = habitants(data.mot).find((h) => h.id === "theatre.nar");
  if (nar) {
    let k = 0;
    for (let i = 1; i < nar.etapes.length; i++) {
      const a = nar.etapes[i - 1];
      const b = nar.etapes[i];
      const dist = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
      const dt = b.t - a.t;
      if (dist < 0.25 || dt <= 0.05 || dt > 60) continue;
      const n = Math.max(1, Math.round(dist / 0.78));
      for (let s = 0; s < n; s++) ajoute(k++ % 2 ? "pas-bois-b" : "pas-bois-a", a.t + ((s + 0.5) * dt) / n, 0.18, 0.4);
    }
  }
  ajoute("craquement-a", ev.theatre_s0 + 4.5, 0.2, 1.3);
  ajoute("craquement-b", ev.theatre_mur + 1.2, 0.16, 1.0);

  // ---------------------------------------------------------------- le musicien, le spectateur, les rêves
  ajoute("violoncelle", ev.theatre_musicien - 0.2, 0.22, Math.max(1.5, ev.theatre_abandonne - ev.theatre_musicien + 0.3), { enveloppe: [[0, 0], [0.5, 1], [Math.max(0.6, ev.theatre_abandonne - ev.theatre_musicien), 1], [Math.max(0.7, ev.theatre_abandonne - ev.theatre_musicien + 0.3), 0]] });
  ajoute("craquement-b", ev.theatre_abandonne + 0.2, 0.2, 1.0);
  ajoute("siege", ev.theatre_spect, 0.4, 1.1);
  ajoute("violoncelle", ev.theatre_voix, 0.1, 5.0);
  ajoute("rideau", ev.theatre_depuis + 1.0, 0.1, 3.0);

  // ---------------------------------------------------------------- les trois notes, la suite inachevée, les larmes
  ajoute("note-a", ev.theatre_n1, 0.34, 3.0);
  ajoute("note-b", ev.theatre_n2, 0.34, 3.0);
  ajoute("note-c", ev.theatre_n3, 0.34, 3.0);
  ajoute("suite-inachevee", ev.theatre_pleure - 1.4, 0.26, 8.0);
  ajoute("souffle-pleur", ev.theatre_pleure, 0.14, 3.4);
  ajoute("rideau", ev.theatre_mere - 0.4, 0.09, 3.0);
  ajoute("craquement-a", ev.theatre_enfant + 0.3, 0.15, 1.3);
  ajoute("note-c", ev.theatre_entier, 0.14, 3.0);
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
