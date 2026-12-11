/**
 * Sons du lieu « paris » (vidéo LeBron, scène 6, mots 175 à 197) — SANS React. Aucune voix, aucune musique, aucun hymne :
 * salle pleine, ovation, cartons, médaille, confettis, trophée, flashs.
 * Sons générés par `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-b.ts` (video/public/sfx/lebron/paris/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { alea } from "../../outils-b/pure";
import { bouclePro } from "../../outils-b/sonsOutils";
import { tMedaille } from "./histoire";

const S = (n: string) => `sfx/lebron/paris/${n}.wav`;

export function sonsParis(_r: RecitBlocs, _m: Minutage, plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const out: Son[] = [];
  const hit = (n: string, t: number, volume: number, duree?: number) => out.push({ src: S(n), t, volume, duree });
  const p1 = plans.find((p) => p.def.id === "s06pparis1");
  const p2 = plans.find((p) => p.def.id === "s06pparis2");
  if (!p1 && !p2) return out;
  const t0 = p1?.debut ?? ev.paris_s0 - 0.06;
  const t1 = p2?.fin ?? ev.paris_fin;
  out.push(bouclePro(S("salle"), t0 - 0.2, t1 + 0.1, 0.17, 0.4, 0.5));
  hit("whoosh", t0, 0.07, 0.6);
  hit("ovation", t0 + 0.05, 0.3, Math.min(4, ev.paris_medaille - t0));
  hit("panneau", ev.paris_titre - 0.05, 0.18, 1.0);
  hit("medaille", tMedaille(ev, 0) - 0.04, 0.3, 1.2);
  for (let i = 1; i < 5; i++) hit("medaille2", tMedaille(ev, i) - 0.04, 0.1, 0.8);
  hit("ovation", ev.paris_medaille + 0.15, 0.32, Math.max(1, t1 - ev.paris_medaille));
  hit("confettis", ev.paris_et - 0.2, 0.2, Math.max(1, t1 - ev.paris_et + 0.2));
  hit("trophee", ev.paris_elu - 0.05, 0.26, 1.4);
  hit("panneau", ev.paris_elu - 0.04, 0.16, 1.0);
  for (let i = 0; i < 16; i++) hit("flash", t0 + 0.3 + alea(i * 4.7 + 3) * (t1 - t0 - 0.5), 0.07 + 0.06 * alea(i * 2.3), 0.22);
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
