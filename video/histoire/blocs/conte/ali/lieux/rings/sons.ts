/**
 * Bruitages du lieu « rings » : quatre ambiances (une par salle, limitée à son passage, avec fondus), tous les coups calés sur la table des coups de
 * `jeu.ts`, la cloche, le silence de Liston puis l'explosion de joie, le crochet au ralenti. Aucun mot. La musique est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { bornes } from "../../temps";
import { COUPE, K, deb, type Seg } from "./coupe";
import DUREES from "./durees.json";
import { coupsDe } from "./jeu";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/ali-rings/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s);
  const fin = (nom: string) => bornes(d, nom)[1];

  const R0 = a("ROM-01"), R1 = fin("rome"), M0 = a("MIA-01"), M1 = fin("miami"), A0 = a("ATL-01"), N0 = a("NYC-01"), N1 = fin("new-york");
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    // rien ne déborde de plus de 0,25 s sur le passage suivant (Atlanta → New York : même suite)
    const bord = t < M0 - 1 ? R1 : t < A0 - 1 ? M1 : N1, dur = Math.min(o.duree ?? DUREES[n], DUREES[n], bord + 0.25 - t);
    if (dur < 0.08) return;
    c.hit(src(n), t, Math.min(vol, 0.68), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  /** Ambiance en boucle : présence donnée par des points [seconde, gain]. */
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  amb("amb-rome", [[R0, 0], [R0 + 0.35, 0.42], [a("ROM-06"), 0.3], [k.trois, 0.4], [k.or, 0.6], [R1 - 0.45, 0.5], [R1, 0]]);
  amb("amb-miami", [[M0, 0], [M0 + 0.4, 0.5], [a("MIA-02"), 0.32], [a("MIA-05"), 0.42], [a("MIA-09"), 0.5], [k.cloche7 - 0.2, 0.42], [k.cloche7 + 0.9, 0.04], [k.fini - 0.1, 0.02], [k.fini + 0.3, 0.5], [M1 - 0.5, 0.4], [M1, 0]]);
  amb("amb-silence", [[k.cloche7 + 0.1, 0], [k.cloche7 + 0.9, 0.17], [k.fini - 0.2, 0.17], [k.fini, 0]]);
  amb("amb-atlanta", [[A0, 0], [A0 + 0.35, 0.5], [k.rouvre - 0.35, 0.3], [k.rouvre, 0.5], [N0 - 0.05, 0.5], [N0 + 0.12, 0]]);
  amb("amb-newyork", [[N0 - 0.05, 0], [N0 + 0.35, 0.62], [a("NYC-03"), 0.7], [k.crochet, 0.6], [k.gauche + 0.12, 0.16], [k.tapis, 0.3], [k.seReleve + 0.4, 0.72], [a("NYC-10"), 0.42], [N1 - 0.6, 0.32], [N1, 0]]);

  // ------------------------------------------------------------------ Tous les coups portés (et ratés), au contact exact
  const lourds = new Set(["polonais", "liston", "frazier"]);
  for (const [s] of COUPE) {
    if (s === "NYC-05" || s === "NYC-06") continue; // ralenti : traité à part
    coupsDe(d, s).forEach((x, i) => {
      if (x.rate || x.vers === "x") { S("rate", x.t - 0.2, x.vers === "vide" ? 0.34 : 0.2); return; }
      const f = x.force ?? 0.7, gros = lourds.has(x.de);
      S(x.genre === "corps" ? "corps" : x.genre === "crochet" || (gros && f > 0.85) ? "crochet" : i % 2 ? "direct" : "direct-2", x.t - 0.01, 0.2 + 0.16 * f);
    });
  }

  // ------------------------------------------------------------------ Rome 1960
  S("danse", R0 + 0.15, 0.2); S("clameur", R0 + 0.1, 0.16, { duree: 2.2 });
  S("toise", a("ROM-02") + 0.38, 0.34);
  S("danse", a("ROM-03"), 0.4, { duree: 1.42 });
  k.gagne.forEach((t0, i) => { S("ampoule", t0 - 0.01, 0.34 + 0.03 * i); });
  S("bravos", k.gagne[0] - 0.1, 0.24, { duree: 1.5 }); S("clameur", k.gagne[2] - 0.15, 0.24, { duree: 1.2 });
  S("pas", a("ROM-05") + 0.45, 0.3); S("pas", a("ROM-05") + 1.15, 0.34); S("coeur", a("ROM-06") + 0.2, 0.26);
  S("gants", k.poings - 0.01, 0.42);
  S("corde", a("ROM-07") + 0.05, 0.3); S("corde", k.mal + 0.02, 0.34); S("oh", k.mal + 0.05, 0.26, { duree: 1.6 });
  S("cloche", k.trois - 0.06, 0.24, { duree: 1.6 }); S("danse", k.trois + 0.05, 0.3); S("clameur", k.seul - 0.1, 0.26, { duree: 1.6 });
  S("medaille", k.medaille - 0.02, 0.4); S("confettis", k.or - 0.13, 0.3); S("clameur-longue", k.or - 0.12, 0.3, { duree: Math.max(0.6, R1 - k.or + 0.12), fade: 0.5 }); S("bravos", a("ROM-09") + 0.05, 0.2, { duree: 2 });

  // ------------------------------------------------------------------ Miami 1964
  S("projecteur", M0 - 0.01, 0.58);
  S("coeur", a("MIA-02") - 0.1, 0.26); S("avale", k.assumer - 0.12, 0.42);
  [0.12, 0.62, 1.1].forEach((x, i) => S("pas", a("MIA-03") + x, 0.38 + 0.03 * i));
  S("gants", k.monstre - 0.96, 0.36); S("gants", k.monstre - 0.01, 0.46); S("gants", k.imbattable - 0.01, 0.3);
  S("danse", a("MIA-06") + 0.2, 0.22); S("papier", a("MIA-07") + 0.1, 0.24); S("pas", a("MIA-07") + 0.55, 0.16); S("pas", a("MIA-07") + 1.05, 0.14); S("flash", a("MIA-07") + 0.85, 0.16);
  S("cloche", k.cloche1 - 0.01, 0.6, { duck: 0.2 });
  S("danse", a("MIA-09"), 0.32); S("danse", k.repart + 0.05, 0.26, { duree: 0.6 }); S("oh", k.repart + 0.34, 0.22, { duree: 0.9 });
  k.rounds.forEach((t0, i) => S("ampoule", t0 - 0.05, 0.34 + 0.02 * i)); S("clameur", k.rounds[2] - 0.1, 0.2, { duree: 1.6 });
  S("souffle", a("MIA-12") + 0.1, 0.26);
  // la cloche du septième… et plus rien
  S("cloche-3", k.cloche7 - 0.24, 0.62, { duck: 0.15 });
  S("tabouret", a("MIA-14") + 0.1, 0.3); S("seau", a("MIA-14") + 0.45, 0.3); S("coeur", a("MIA-15") - 0.1, 0.32, { duck: 0.1 }); S("coeur", a("MIA-15") + 0.85, 0.28, { duck: 0.1, duree: 0.6 }); S("souffle", a("MIA-15") + 0.05, 0.22, { duree: 1.4 });
  // l'explosion
  S("clameur-longue", k.fini - 0.02, 0.62, { duck: 0.45 }); S("clameur", k.fini + 0.03, 0.3); S("bravos", k.fini + 0.3, 0.26); S("saut", k.fini + 0.92, 0.34); S("saut", k.fini + 1.6, 0.28); S("chapeaux", k.fini + 0.25, 0.26);
  [0.12, 0.34, 0.71, 0.98, 1.3, 1.72, 2.05, 2.4, 2.9].forEach((x, i) => S("flash", k.fini + x, 0.2 - 0.01 * i));
  S("ceinture", k.champion - 0.1, 0.36); S("bravos", a("MIA-17") + 0.4, 0.2, { duree: M1 - a("MIA-17") - 0.4, fade: 0.6 });
  S("velo", a("MIA-18") + 0.12, 0.34, { duree: Math.min(1.5, M1 - a("MIA-18") - 0.12) });

  // ------------------------------------------------------------------ Atlanta 1970
  S("bravos", A0 + 0.2, 0.18, { duree: 2.4 }); S("montee", k.rouvre - 1.72, 0.22); S("rideau", k.rouvre - 0.3, 0.6); S("clameur", k.rouvre + 0.05, 0.3, { duree: 2.2 });
  [0.18, 0.5, 0.82, 1.14].forEach((x, i) => S(i % 2 ? "marche-2" : "marche", a("ATL-03") + x - 0.05, 0.4));
  S("cloche", a("ATL-04") - 0.02, 0.26, { duree: 1.4 }); S("clameur", k.gagneA - 0.12, 0.38, { duree: 1.8 }); S("confettis", k.gagneA - 0.02, 0.22); [0.1, 0.3, 0.52].forEach((x) => S("flash", k.gagneA + x, 0.18));

  // ------------------------------------------------------------------ New York 1971
  S("clameur-longue", N0 + 0.02, 0.3, { duree: 3.4, fade: 1 }); [0.35, 0.8, 1.5, 1.9, 2.6].forEach((x) => S("flash", N0 + x, 0.13));
  S("coeur", k.frazier - 0.75, 0.28); S("souffle", a("NYC-02") + 0.3, 0.18);
  S("clameur", a("NYC-03") + 0.2, 0.24, { duree: 2 }); S("pas", a("NYC-03") + 0.2, 0.2);
  const [q0, q1] = k.quinze;
  for (let i = 1; i < 15; i++) S("carton", q0 + (i / 14.99) * (q1 - q0) - 0.05, 0.16 + 0.012 * i, { duree: 0.2 });
  S("souffle", a("NYC-05") + 0.05, 0.3);
  // le crochet : aspiration, coup énorme, le temps s'étire, le corps touche le tapis, la foule se lève
  S("ko", k.gauche + 0.16 - 0.34, 0.68, { duck: 0.2 }); S("oh", k.gauche + 0.24, 0.4, { duck: 0.3 });
  S("chute", k.tapis + 0.06, 0.66, { duck: 0.2 }); S("clameur-longue", k.tapis + 0.12, 0.38, { duree: 4.2, fade: 1.4 });
  [0.1, 0.32, 0.5, 0.77, 1.1, 1.42].forEach((x) => S("flash", k.tapis + x, 0.16));
  // il se relève : l'arbitre compte de la main (paume dans l'air : simple souffle), ses semelles reprennent
  S("pas", k.seReleve + 0.6, 0.34); S("pas", k.seReleve + 0.98, 0.38); S("bravos", k.seReleve + 0.7, 0.24, { duree: 2.6 });
  S("papier", a("NYC-08") + 0.05, 0.22); [0.3, 0.45, 0.6].forEach((x) => S("carton", a("NYC-08") + x + 0.12, 0.32));
  S("clameur", k.aFrazier - 0.15, 0.36, { duree: 2.6 }); [0.05, 0.22, 0.45].forEach((x) => S("flash", k.aFrazier + x, 0.16));
  S("ampoule", a("NYC-10") + 0.75, 0.3); S("ampoule", k.voila - 0.02, 0.4); S("souffle", a("NYC-11") + 0.15, 0.24, { duree: Math.max(0.6, N1 - a("NYC-11") - 0.2) });
  return valides(c.sons).filter((x) => [[R0, R1], [M0, M1], [A0, N1]].some(([u, v]) => x.t >= u - 0.6 && x.t <= v + 0.1));
}
