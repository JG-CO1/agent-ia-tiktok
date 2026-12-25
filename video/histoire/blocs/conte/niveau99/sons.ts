/**
 * Bande son des SHORTS de « Niveau 99 » : les bruitages de chaque lieu + la musique de marque (« melancolique », 0,40), coupée NET au premier « Toc », de retour au passage `premier`,
 * puis coupée 0,8 s juste avant la chute (`CHUTE`) ; un épisode sans chute nommée prend sa dernière phrase (règle du studio, ../marque.ts).
 * (Le film, lui, prend les bruitages lieu par lieu avec `scripts/longue/sons.ts` ; sa musique est posée au mixage.)
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { PlanLong } from "../atelier/longue";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, valides } from "../numbers";
import { sons as bako } from "./lieux/bako/sons";
import { sons as borne } from "./lieux/borne/sons";
import { sons as etages } from "./lieux/etages/sons";
import { sons as maison } from "./lieux/maison/sons";
import { sons as rue } from "./lieux/rue/sons";
import { sons as sommet } from "./lieux/sommet/sons";
import { bornes, r, video, type Donnees, type Video } from "./temps";

/** La réplique qui frappe, par vidéo (repère de histoire.ts) : épisode 1, « Il m'appelait comment, déjà ? ». Sans entrée : la dernière phrase prononcée. */
const CHUTE: Partial<Record<Video, (d: Donnees) => number>> = { ep1: (d) => r(d, "comment") };
const LIEUX = { maison, borne, rue, bako, etages, sommet };
export function sonsNiveau99(rec: RecitBlocs, m: Minutage, plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), fin = d.fin, toc = r(d, "toc1"), retour = bornes(d, "premier")[0], base = courbeMarque(fin);
  musiqueMarque(c, "melancolique", (x) => {
    if (x >= toc - 0.03 && x < retour) return 0; // silence net pendant les quatre secondes et les larmes
    return (x < 1.2 ? Math.max(0.55, base(x)) : base(x)) * (x >= retour ? Math.min(1, (x - retour) / 1.6) : 1);
  }, { duck: 0.5, chute: CHUTE[video(d)]?.(d) });
  return valides([...c.sons, ...Object.entries(LIEUX).flatMap(([l, f]) => f(rec, m, plans.filter((p) => (p.def as PlanLong).lieu === l), data))]);
}
