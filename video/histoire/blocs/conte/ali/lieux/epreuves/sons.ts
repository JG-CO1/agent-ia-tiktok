/**
 * Bruitages du lieu « epreuves » : une ambiance par décor (fondus courts aux coupes, jamais hors de mes passages), et chaque son calé sur l'instant visible
 * (`K`, `coupsChi`, `frappes`, `phaseCorde`) : les quatre dossiers, le tampon, le marteau, les lampes du ring, les pages, la porte géante, le sac, la feuille
 * déchirée, les gants au clou, la craie, la main posée, le feu qui court puis la vasque, la médaille, la colombe. Aucun mot, aucune musique (posée au mixage).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { bornes } from "../../temps";
import { H, K, deb, type Seg } from "./coupe";
import DUREES from "./durees.json";
import { FCORDE, coupsChi, frappes } from "./jeu";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/ali-epreuves/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, h = chef(m, d), k = K(d), D = (s: Seg) => deb(d, s), F = (s: Seg) => H.bornes(d, s)[1];
  const FINS = [bornes(d, "chicago")[1], bornes(d, "cour")[1], bornes(d, "paix")[1]]; // fins de mes trois passages
  const S = (n: Nom, t: number, vol: number, x: { duck?: number; duree?: number; fade?: number } = {}) => {
    const fin = FINS.find((f) => t < f) ?? FINS[2], dur = Math.min(x.duree ?? DUREES[n], DUREES[n], fin + 0.25 - t);
    if (dur < 0.08) return;
    h.hit(src(n), t, Math.min(vol, 0.75), { duck: x.duck ?? 0.35, duree: dur, fade: Math.max(x.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.4, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => h.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Ambiance d'un décor entre deux coupes : fondu très court, niveau constant. */
  const lit = (n: Nom, a: number, b: number, v: number, e = 0.12) => amb(n, [[a, 0], [a + e, v], [b - 0.1, v], [b, 0]]);

  // ================================================================ 1967 : le refus
  lit("amb-salle", D("ARM-01"), D("PER-02"), 0.5, 0.4); lit("amb-vestiaire", D("PER-02"), D("PER-04"), 0.4); lit("amb-tribunal", D("PER-04"), D("POR-01"), 0.5);
  for (const [i, u] of [0.6, 1.9, 3.2].entries()) S(i % 2 ? "pas-2" : "pas-1", D("ARM-01") + u, 0.13);
  S("rang", k.appel + 0.1, 0.42); S("rang", k.appel + 0.55, 0.2);
  S("bourdon", k.non - 0.5, 0.22);
  k.tombe.forEach((t0, i) => S(`dossier-${i + 1}` as Nom, t0 - 0.01, 0.46 + 0.04 * i, { duck: 0.2 }));
  S("papier-1", k.tombe[0] + 0.25, 0.2); S("papier-2", k.tombe[2] + 0.3, 0.2); S("refermer", k.arrete - 0.68, 0.38);
  S("ecrin", k.titre - 0.8, 0.34); S("ceinture", k.titre - 0.2, 0.4);
  S("air", k.tampon - 0.36, 0.16); S("tampon", k.tampon - 0.01, 0.62, { duck: 0.15 });
  S("marteau", k.marteau - 0.008, 0.62, { duck: 0.15 }); S("bourdon", k.cinq - 0.2, 0.42); S("papier-1", k.fait - 0.6, 0.26); S("bravos-doux", k.libre - 0.1, 0.12);

  // ================================================================ La porte
  lit("amb-gym", D("POR-01"), D("POR-02"), 0.4); lit("amb-vestiaire", D("POR-02"), D("POR-03"), 0.4); lit("amb-hiver", D("POR-03"), D("POR-05"), 0.42, 0.3); lit("amb-gym", D("POR-05"), k.claque, 0.42); lit("amb-vestiaire", k.claque, D("CHI-01"), 0.28);
  k.eteint.forEach((t0, i) => S(`coupe-${i + 1}` as Nom, t0 - 0.01, 0.42 + 0.03 * i, { duck: 0.2, duree: i < 3 ? 0.9 : 1.6 }));
  k.pages.forEach((t0, i) => S(`page-${i + 1}` as Nom, t0 - 0.05, 0.36));
  for (const t0 of k.ans.slice(1)) S("saison", t0 - 0.5, 0.3);
  S("grince", k.claque - DUREES.grince, 0.6, { duck: 0.25 }); S("claque", k.claque - 0.008, 0.75, { duck: 0.08, duree: 3.0 });

  // ================================================================ Chicago
  amb("amb-gym", [[D("CHI-01"), 0], [D("CHI-01") + 0.25, 0.62], [FINS[0] - 0.3, 0.6], [FINS[0], 0]]);
  k.frappe.forEach((t0, i) => { S(`sac-${i + 1}` as Nom, t0 - 0.012, 0.5); S("chaine", t0 + 0.05, 0.2); });
  for (let i = 0; i < 8; i++) { const t = D("CHI-02") + (i + 0.5) / FCORDE - 0.19; if (t > D("CHI-02") - 0.05 && t < F("CHI-02") - 0.1) S("saut", t, 0.32); } // le fouet passe quand les pieds sont en l'air
  for (const s of ["CHI-03", "CHI-04"] as const) coupsChi(d, s).forEach((c, i) => (c.rate ? S("air", c.t - 0.22, 0.2) : S(i % 2 ? "gants-2" : "gants-1", c.t - 0.012, 0.36 * (c.force ?? 0.9) + 0.1)));

  // ================================================================ Juin 1971 : la Cour suprême
  const C0 = D("COU-01");
  lit("amb-gym", C0, D("COU-02"), 0.5, 0.3); amb("amb-place", [[D("COU-02"), 0], [D("COU-02") + 0.15, 0.7], [FINS[1] - 0.4, 0.7], [FINS[1], 0]]);
  S("gants-1", C0 + 0.35, 0.26); S("gants-2", C0 + 0.8, 0.26); S("clameur", k.leve - 2.3, 0.14, { duree: 1.6 });
  for (let i = 0; i < 4; i++) S(i % 2 ? "pas-2" : "pas-1", D("COU-02") + 0.12 + i * 0.36, 0.2);
  S("dechire", k.annule - 0.95, 0.55, { duck: 0.2 }); S("oiseaux", k.annule + 0.12, 0.4);
  for (const t of [k.boxer + 0.1, k.boxer + 0.42, k.partout + 0.05, k.partout + 0.55, k.partout + 0.9]) S("air", t - 0.24, 0.24);
  S("clameur", k.partout + 0.1, 0.24);

  // ================================================================ 1981, 1984
  const V0 = D("VES-01");
  lit("amb-vestiaire", V0, D("VES-03"), 0.5, 0.5); lit("amb-presse", D("VES-03"), D("ENF-01"), 0.4);
  S("gants-clou", k.raccroche - 0.03, 0.5, { duck: 0.2 }); S("craie-1", k.victoires - 0.35, 0.3); S("craie-2", k.defaites - 0.35, 0.3);
  for (const [i, u] of [0.35, 1.05, 1.5].entries()) S("flash", D("VES-03") + u, 0.16 - 0.03 * i);
  S("main", k.pose - 0.2, 0.4, { duck: 0.15 });

  // ================================================================ Les voyages, les enfants
  lit("amb-cabine", D("ENF-01"), D("ENF-02"), 0.5); lit("amb-enfants", D("ENF-02"), D("VAS-01"), 0.55);
  S("avion-passe", D("ENF-01") - 0.1, 0.3);
  frappes(d).forEach((t0, i) => t0 < F("ENF-02") - 0.05 && S(i % 2 ? "tape-1" : "tape-2", t0 - 0.01, 0.3));
  S("rires", D("ENF-02") + 0.35, 0.22); S("grelot", D("ENF-03") + 0.1, 0.2); S("rires", k.rit - 0.1, 0.26, { duree: 1.4 });

  // ================================================================ Atlanta, 19 juillet 1996
  amb("amb-stade", [[D("VAS-01"), 0], [D("VAS-01") + 0.5, 0.66], [D("VAS-02"), 0.7], [k.seule - 0.2, 0.6], [k.feu, 0.34], [D("VAS-05"), 0.2], [k.ali + 0.6, 0.66], [D("VAS-07"), 0.6], [k.torche, 0.3], [k.vasque, 0.24], [k.flamme, 0.62], [D("VAS-10") - 0.12, 0.66], [D("VAS-10"), 0]]);
  S("clameur", D("VAS-01") + 0.2, 0.2);
  for (const [i, u] of [-0.2, 0.7, 1.5].entries()) S(`fusee-${i + 1}` as Nom, D("VAS-02") + u - 0.42, 0.26);
  for (let t = D("VAS-03") + 0.1, i = 0; t < D("VAS-04") - 0.15; t += 0.37, i++) S(i % 2 ? "pas-1" : "pas-2", t, 0.17);
  amb("amb-flamme", [[D("VAS-03"), 0], [D("VAS-03") + 0.2, 0.3], [D("VAS-04"), 0.42], [D("VAS-05"), 0.62], [D("VAS-06"), 0.5], [D("VAS-07") + 0.1, 0.55], [k.flamme, 0.4], [k.flamme + 0.3, 0]]);
  S("retenue", k.lui - 0.9, 0.24); S("torche", D("VAS-05") - 0.02, 0.44); S("oh", k.ali - 0.02, 0.24); S("clameur-longue", k.ali + 0.75, 0.3, { duree: 4.0, fade: 1.4 }); S("bravos", D("VAS-06") - 0.2, 0.24, { duree: 3.2, fade: 1.2 });
  S("retenue", k.torche + 0.15, 0.3);
  S("meche", k.flamme - DUREES.meche, 0.5, { duck: 0.2 }); S("embrase", k.flamme - 0.01, 0.75, { duck: 0.08, duree: Math.min(5.0, D("VAS-10") - k.flamme), fade: 0.5 }); S("clameur-longue", k.flamme + 0.25, 0.4, { duck: 0.3, duree: D("VAS-10") - k.flamme - 0.25, fade: 0.5 });
  amb("amb-brasier", [[k.flamme + 0.2, 0], [k.flamme + 1.4, 0.5], [D("VAS-10") - 0.12, 0.5], [D("VAS-10"), 0]]);
  for (let i = 0; i < 5; i++) { const t = k.flamme + 0.35 + i * 0.52 - 0.42; if (t > k.flamme) S(`fusee-${(i % 3) + 1}` as Nom, t, 0.2, { duree: Math.min(3.2, D("VAS-10") - t), fade: 0.5 }); }

  // la médaille
  lit("amb-vestiaire", D("VAS-10"), D("VAS-11"), 0.4); lit("amb-paix", D("VAS-11"), D("PAI-01"), 0.6);
  S("ecrin", D("VAS-10") + 0.02, 0.3); S("bourdon", k.vide - 0.4, 0.16, { duree: 1.6 }); S("medaille", k.une - 0.55, 0.42); S("bravos", k.une - 0.3, 0.32, { duree: D("PAI-01") - k.une + 0.5, fade: 0.4 }); S("clameur", k.une - 0.15, 0.2, { duree: D("PAI-01") - k.une + 0.3, fade: 0.4 });

  // ================================================================ 1998
  amb("amb-paix", [[D("PAI-01"), 0], [D("PAI-01") + 0.2, 0.5], [FINS[2] - 0.35, 0.5], [FINS[2], 0]]);
  S("flash", k.nations + 0.1, 0.13); S("colombe", k.messager - 0.04, 0.44, { duck: 0.2 }); S("bravos-doux", k.messager + 0.05, 0.26);
  return valides(h.sons);
}
