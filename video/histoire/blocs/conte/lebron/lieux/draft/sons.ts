/**
 * Sons du lieu « draft » (vidéo LeBron, scène 3, mots 0 à 17) — SANS React. Aucune voix, aucune musique, aucune annonce articulée :
 * rumeur de salle, projecteurs, changements de l'écran, ovation, flashs, pas sur les marches.
 * Sons générés par `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-b.ts` (video/public/sfx/lebron/draft/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { alea } from "../../outils-b/pure";
import { bouclePro } from "../../outils-b/sonsOutils";
import { etatLbj } from "./histoire";

const S = (n: string) => `sfx/lebron/draft/${n}.wav`;

export function sonsDraft(_r: RecitBlocs, _m: Minutage, plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const out: Son[] = [];
  const hit = (n: string, t: number, volume: number, duree?: number) => out.push({ src: S(n), t, volume, duree });
  const p1 = plans.find((p) => p.def.id === "s03pdraft1");
  const p2 = plans.find((p) => p.def.id === "s03pdraft2");
  if (!p1 && !p2) return out;
  const t0 = p1?.debut ?? ev.draft_s0 - 0.06;
  const t1 = p2?.fin ?? ev.draft_fin;
  out.push(bouclePro(S("salle"), t0 - 0.2, t1 + 0.2, 0.16, 0.6, 0.35));
  out.push(bouclePro(S("rumeur"), t0 - 0.2, ev.draft_leve + 0.3, 0.12, 0.6, 0.4));
  hit("whoosh", t0, 0.07, 0.6);
  hit("panneau", ev.draft_date - 0.05, 0.2, 1.0);
  hit("projecteur", ev.draft_leve - 0.12, 0.26, 1.0);
  hit("ovation", ev.draft_leve, 0.34, Math.max(1, t1 - ev.draft_leve + 0.2));
  hit("applaudissements", ev.draft_leve + 0.5, 0.18, Math.max(1, t1 - ev.draft_leve));
  hit("panneau", ev.draft_premier - 0.05, 0.24, 1.0);
  // flashs : quelques-uns avant, en rafale après le nom
  for (let i = 0; i < 4; i++) hit("flash", t0 + 0.6 + alea(i * 3.1 + 2) * (ev.draft_leve - t0 - 0.8), 0.07, 0.22);
  for (let i = 0; i < 14; i++) hit("flash", ev.draft_leve + 0.05 + alea(i * 5.3 + 7) * (t1 - ev.draft_leve - 0.2), 0.1 + 0.06 * alea(i * 9.1), 0.22);
  // pas : détectés sur la marche (changement de phase de la jambe ≈ toutes les 0,3 s), plus sonores sur la scène
  let dernier = -1;
  for (let t = ev.draft_leve + 0.5; t < t1; t += 1 / 60) {
    const s = etatLbj(t, ev);
    const marche = Math.abs((s.pose.jambeG?.x ?? 0) - (s.pose.jambeD?.x ?? 0)) > 0.25;
    if (!marche || t - dernier < 0.3) continue;
    hit(s.p[1] > 0.5 ? "pas-b" : "pas-a", t, s.p[1] > 0.5 ? 0.14 : 0.08, 0.35);
    dernier = t;
  }
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
