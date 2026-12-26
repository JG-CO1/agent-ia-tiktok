/**
 * Bande son des SHORTS de « Niveau 99 » : les bruitages de chaque lieu + la musique de marque (« melancolique », 0,40), coupée NET au premier « Toc », de retour quand le 99 se baisse et pleure (21 s de silence, pas plus),
 * puis coupée 0,8 s juste avant la chute (`CHUTE`) ; un épisode sans chute nommée prend sa dernière phrase (règle du studio, ../marque.ts).
 * Les Shorts 2 à 4 (extraits.ts) reprennent les bruitages du film aux mêmes images, morceau par morceau ; une musique continue par-dessus, coupée juste avant la réplique qui frappe.
 * (Le film, lui, prend les bruitages lieu par lieu avec `scripts/longue/sons.ts` ; sa musique est posée au mixage.)
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { PlanLong } from "../atelier/longue";
import { NIVEAU_MUSIQUE, courbeMarque, musiqueMarque } from "../marque";
import { chef, valides } from "../numbers";
import { sons as bako } from "./lieux/bako/sons";
import { sons as borne } from "./lieux/borne/sons";
import { sons as etages } from "./lieux/etages/sons";
import { sons as maison } from "./lieux/maison/sons";
import { sons as rue } from "./lieux/rue/sons";
import { sons as sommet } from "./lieux/sommet/sons";
import { decouper, tempsMot } from "../../decoupage";
import { lire } from "../numbers";
import { EXTRAITS } from "./extraits";
import { PLANS_FILM, PLANS_V2 } from "./plans";
import { bornes, extrait, r, v2, video, type Donnees, type Video } from "./temps";

/** La réplique qui frappe, par vidéo (repère de histoire.ts) : épisode 1, « Il m'appelait comment, déjà ? ». Sans entrée : la dernière phrase prononcée. */
const CHUTE: Partial<Record<Video, (d: Donnees) => number>> = { ep1: (d) => r(d, "comment") };
const LIEUX = { maison, borne, rue, bako, etages, sommet };
/** Répliques murmurées que la musique calme couvrait (mesuré) : musique ramenée à 0,3 entre ces instants, fondus de 0,2 s. Short 3 : « C'est qui ? ». */
const MURMURES: Record<string, Array<[number, number]>> = { "niveau99-ep3-v2": [[40.2, 41.2]] };
/** Bruitages d'un extrait : ceux du film, reportés à leur place. Un son bref est gardé s'il commence dans le morceau ; une ambiance est coupée aux bords (fondu de 0,12 s) et tenue, plus basse, pendant la phrase de fin. */
function sonsExtrait(m: Minutage, d: Donnees): Son[] {
  const x = extrait(d)!, id = (d as { id?: string }).id ?? "", E = EXTRAITS[id], c = chef(m, d), plansF = decouper(x.recit, x.minutage, v2(x.film) ? PLANS_V2 : PLANS_FILM), out: Son[] = [];
  const q2 = (m as unknown as { extrait: { themes?: Array<[number, number]>; chute?: number } }).extrait, fondu = (t: number, [a, b]: [number, number]): number => Math.min(1, Math.max(0, t < a ? (a - t) / 0.12 : (t - b) / 1.2));
  if (q2.themes) { // version 2 : les musiques de combat du film, aux mêmes images (video/public/musique/<id>.wav) ; la musique de marque seulement là où elles se taisent
    c.piste(`musique/${id}.wav`, 1, 0.62, () => 1, { niveau: [[0, NIVEAU_MUSIQUE]], periode: Math.ceil(d.fin) + 2 });
    musiqueMarque(c, "melancolique", (q) => q2.themes!.reduce((v, w) => v * (q >= w[0] && q <= w[1] ? 0 : fondu(q, w)), 1) * (MURMURES[id] ?? []).reduce((v, [u, w]) => v * (1 - 0.7 * Math.min(1, Math.max(0, Math.min(q - u, w - q) / 0.2 + 1))), 1) * Math.min(1, Math.max(0, (d.fin - q) / 1.5)), { duck: 0.6, chute: q2.chute });
  } else musiqueMarque(c, "melancolique", (q) => { const b = courbeMarque(d.fin)(q); return q < 1.2 ? Math.max(0.55, b) : b; }, { duck: E.duck ?? 0.6, chute: tempsMot({} as RecitBlocs, m, E.chute[0], E.chute[1]) });
  const F = valides(Object.entries(LIEUX).flatMap(([l, f]) => f(x.recit, x.minutage, plansF.filter((p) => p.def.lieu === l), x.film)));
  x.table.forEach((q, i) => {
    const t1 = x.table[i + 1]?.t0 ?? d.fin, lent = q.v !== 1, f1 = lent ? q.f0 + 0.001 : q.f0 + t1 - q.t0;
    for (const s of F) {
      const long = s.boucle || (s.duree ?? 0) > 6, fin = s.t + (s.duree ?? 4), dans = s.t >= q.f0 - 0.04 && s.t < f1; // `long` : une ambiance
      if (lent ? !(long && s.t < q.f0 && fin > q.f0) : !(dans || (long && s.t < f1 && fin > q.f0))) continue;
      const a = Math.max(s.t, q.f0), t = q.t0 + a - q.f0, b = lent ? t1 : Math.min(q.t0 + fin - q.f0, t1 + (long ? 0 : 0.25)), n = b - t; if (n < 0.06) continue;
      const v = (u: number): number => (s.enveloppe ? lire(s.enveloppe, lent ? q.f0 - s.t : u + a - s.t) : 1) * (long && s.t < q.f0 - 0.04 && i === 0 ? Math.min(1, u / 0.12) : long && s.t < q.f0 - 0.04 ? Math.min(1, 0.02 + u / 0.12) : 1) * (b < q.t0 + fin - q.f0 - 0.01 || lent ? Math.min(1, Math.max(0, (n - u) / (lent ? 1.2 : 0.12))) : 1) * (lent ? 0.7 : 1);
      const P: Array<[number, number]> = []; for (let k = 0; k <= Math.ceil(n * 30); k++) { const y = Math.round(v(Math.min(n, k / 30)) * 1000) / 1000, z = P.length; if (z > 1 && Math.abs(P[z - 1][1] - y) < 5e-4 && Math.abs(P[z - 2][1] - y) < 5e-4) P[z - 1] = [k / 30, y]; else P.push([k / 30, y]); }
      if (P.every((p) => p[1] < 0.004)) continue;
      out.push({ ...s, t, duree: n, enveloppe: P.length > 1 ? P : [[0, 1], [n, 1]] });
    }
  });
  return valides([...c.sons, ...out]);
}
export function sonsNiveau99(rec: RecitBlocs, m: Minutage, plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  if (extrait(data as Donnees)) return sonsExtrait(m, data as Donnees);
  const d = data as Donnees, c = chef(m, d), fin = d.fin, toc = r(d, "toc1"), retour = tempsMot(rec, m, 8, 0) /* « Et là, il m'a vu » */, base = courbeMarque(fin);
  musiqueMarque(c, "melancolique", (x) => {
    if (x >= toc - 0.03 && x < retour) return 0; // silence net du premier « Toc » à la fin des quatre secondes ; la musique revient quand le 99 se baisse
    return (x < 1.2 ? Math.max(0.55, base(x)) : base(x)) * (x >= retour ? Math.min(1, (x - retour) / 1.6) : 1);
  }, { duck: 0.55, chute: CHUTE[video(d)]?.(d) });
  return valides([...c.sons, ...Object.entries(LIEUX).flatMap(([l, f]) => { const ici = plans.filter((p) => (p.def as PlanLong).lieu === l); return ici.length ? f(rec, m, ici, data) : []; })]); // un lieu absent de cet épisode ne sonne pas
}
