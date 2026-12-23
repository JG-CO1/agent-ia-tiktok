/**
 * Bruitages du lieu « nom » : une ambiance par décor (fondus aux passages), chaque geste au contact exact (table `K` partagée avec le jeu).
 * Aucun mot, aucune musique (posée au mixage). Trois vrais silences : la ligne vide, la rue après la chute, la maison sans Pierre.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { K, deb, fin, type Seg } from "./coupe";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/curie-nom/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), A0 = a("LET-1"), A1 = fin(d, "AMP-5");
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], A1 + 0.25 - t); if (dur < 0.06) return;
    c.hit(src(n), t, Math.min(vol, 0.68), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.3, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  const pose = (n: Nom, u: number, v: number, g: number, e = 0.25) => amb(n, [[u, 0], [u + e, g], [v - 0.12, g], [v + 0.1, 0]]);

  // ------------------------------------------------------------------ ambiances
  amb("amb-salon", [[A0, 0], [A0 + 0.3, 0.55], [k.rien - 0.3, 0.5], [k.goutte - 0.02, 0]]); pose("amb-neige", a("SUE-1") - 0.05, a("COM-1"), 0.55); pose("amb-maison", a("COM-1") - 0.05, a("NOB-1"), 0.5); pose("amb-or", a("NOB-1") - 0.05, a("BRE-1"), 0.55, 0.4);
  pose("amb-maison", a("BRE-1") - 0.05, a("RUE-1"), 0.45); amb("amb-pluie", [[a("RUE-1") - 0.05, 0], [a("RUE-1") + 0.3, 0.62], [k.sous, 0.62], [k.sous + 0.12, 0.2], [a("SEU-1") - 0.1, 0.26], [a("SEU-1") + 0.12, 0]]);
  amb("amb-maison", [[a("SEU-1"), 0], [a("SEU-1") + 0.8, 0.14], [a("AMP-1") - 0.1, 0.16], [a("AMP-1") + 0.1, 0]]); amb("amb-amphi", [[a("AMP-1"), 0], [a("AMP-1") + 0.3, 0.22], [a("AMP-2"), 0.5], [k.cahier, 0.3], [k.cahier + 0.3, 0.12], [k.parle, 0.16], [A1 - 0.1, 0.4], [A1 + 0.1, 0]]);

  // ------------------------------------------------------------------ la lettre
  S("plume", A0 + 0.2, 0.34); S("plume-2", A0 + 0.75, 0.24); S("encrier", A0 + 1.35, 0.26); S("page", A0 + 1.7, 0.22);
  S("plume-2", a("LET-2") + 0.1, 0.36); S("plume", a("LET-2") + 0.8, 0.3, { duree: 1.1 }); S("encrier", a("LET-2") + 0.5, 0.22);
  S("glisse", a("LET-3") + 0.02, 0.3, { duree: 0.4 }); S("tissu", k.tampon - 0.34, 0.2, { duree: 0.3 }); S("tampon", k.tampon - 0.01, 0.66, { duck: 0.12 }); S("feuille", k.tampon + 0.75, 0.24);
  S("page", a("LET-4") + 0.02, 0.24); k.lignes.forEach(([x, y], i) => S(i % 2 ? "plume-2" : "plume", x, 0.46, { duree: y - x + 0.08, duck: 0.2 })); S("encrier", k.lignes[1][0] - 0.3, 0.18);
  // la ligne vide : la goutte, puis plus rien
  S("goutte", k.goutte + 0.17, 0.62, { duck: 0.1 }); S("tissu", k.goutte + 0.62, 0.16);
  S("fige", k.attends - 0.02, 0.6, { duck: 0.15, duree: 1.1, fade: 0.4 });
  S("bouillon", a("ABS-3"), 0.5, { duree: 1.6 }); S("fonte", a("ABS-3") + 0.28, 0.4); S("fonte", a("ABS-3") + 1.12, 0.3);
  for (let i = 0; i < 6; i++) S("craie", k.mot + 0.05 + i * 0.17, 0.46 + 0.04 * (i % 2), { duck: 0.2 }); S("vide", k.pasSonNom - 0.35, 0.46, { duck: 0.25 });
  // ------------------------------------------------------------------ Stockholm
  S("feuille", a("SUE-1") + 0.35, 0.34); S("gronde", k.abuse - 0.55, 0.3); S("froisse", k.abuse - 0.5, 0.26, { duree: 0.4 });
  S("tape", k.repose + 0.42, 0.58, { duck: 0.15 }); S("encrier", k.prend + 0.36, 0.32); S("plume", k.ecritM, 0.44, { duck: 0.25 });
  // ------------------------------------------------------------------ Pierre écrit au comité
  S("page", a("COM-1") + 0.1, 0.34); S("feuille", k.regarde - 0.2, 0.22); S("bois", a("COM-1") + 1.6, 0.18); S("plume", k.ecritP - 0.02, 0.46, { duck: 0.25 }); S("encrier", a("COM-2") + 0.05, 0.22);
  S("glisse", k.pousse, 0.52, { duck: 0.2 }); S("tissu", k.ensemble - 0.05, 0.18); S("lueur", k.deux - 0.1, 0.16, { duree: 0.9 });
  // ------------------------------------------------------------------ le nom en or
  S("geante", k.nom0 - 0.02, 0.6, { duree: Math.max(0.4, k.nom1 - k.nom0 + 0.12), duck: 0.2 }); S("lueur", k.nom0 - 0.05, 0.22, { duree: 1.4 }); S("goutte", k.vague - 0.03, 0.34); S("vague", k.medaille - 2.5, 0.56, { duck: 0.3 }); S("medaille", k.medaille - 0.02, 0.66, { duck: 0.25, duree: a("BRE-1") - k.medaille + 0.7, fade: 0.6 });
  // ------------------------------------------------------------------ le brevet
  S("foule", a("BRE-1") + 0.02, 0.5, { duck: 0.4 }); [0.2, 0.55, 1.0].forEach((x, i) => S(i % 2 ? "bois" : "bois-2", a("BRE-1") + x, 0.24)); S("lueur", k.veut - 0.4, 0.16, { duree: 1.0 });
  S("page", k.brevet - 0.12, 0.42, { duck: 0.25 }); S("billets", k.billets, 0.58, { duck: 0.2, duree: Math.max(0.5, k.argent - k.billets + 0.25) }); S("tape", k.argent + 0.08, 0.42);
  S("tissu", k.non - 0.35, 0.26); S("feuille", k.methode, 0.36); [0, 0.18, 0.36, 0.6].forEach((x, i) => S(i % 2 ? "feuille" : "page", a("BRE-4") + 0.3 + x, 0.4 - 0.04 * i)); S("foule", a("BRE-4") + 0.05, 0.34, { duree: 1.4 });
  S("caillou", a("BRE-5") + 0.12, 0.3); S("tissu", k.peine - 0.5, 0.24); S("pieces", k.peine + 0.18, 0.58, { duck: 0.15 }); S("caillou", k.cailloux, 0.34);
  // ------------------------------------------------------------------ Ève
  S("berceau", a("EVE-1") + 0.4, 0.34); S("berceau", a("EVE-1") + 1.6, 0.28, { duree: 1.0 }); S("hochet", k.arrive - 0.15, 0.3); S("hochet", k.eve - 0.05, 0.4); S("tissu", a("EVE-2") + 0.1, 0.2);
  // ------------------------------------------------------------------ 19 avril 1906
  S("sabots", a("RUE-1") + 0.1, 0.26, { fade: 0.3 }); S("roues", a("RUE-1") + 0.1, 0.2, { fade: 0.4 }); [0.3, 0.8, 1.3].forEach((x, i) => S(i % 2 ? "pas" : "pas-2", a("RUE-1") + x, 0.18));
  [0, 0.42, 0.84, 1.26, 1.68, 2.1].forEach((x, i) => { if (a("RUE-2") + x < a("RUE-3") - 0.05) S(i % 2 ? "pas" : "pas-2", a("RUE-2") + 0.1 + x, 0.36); }); S("sabots", a("RUE-2") + 0.1, 0.4, { duree: a("RUE-3") - a("RUE-2") }); S("roues", a("RUE-2"), 0.42, { duree: a("RUE-3") - a("RUE-2") + 0.1 });
  S("derape", k.glisse - 0.02, 0.66, { duck: 0.12 }); S("roue", a("RUE-4") - 0.05, 0.66, { duck: 0.15, duree: Math.max(0.3, k.sous - a("RUE-4") + 0.4), fade: 0.06 });
  // coupe nette : le chapeau, le parapluie, la pluie au loin
  S("chapeau", a("RUE-5") + 0.12, 0.3, { duck: 0.3 }); S("parapluie", a("RUE-5") + 0.2, 0.26, { duck: 0.3 });
  // ------------------------------------------------------------------ seule
  S("horloge", a("SEU-1") + 0.35, 0.24); S("tissu", a("SEU-1") + 0.5, 0.2); S("horloge", a("SEU-2") + 0.25, 0.22, { duree: 1.0 }); S("horloge", a("SEU-3") + 0.1, 0.18, { duree: 0.9 }); S("souffle", k.fait - 0.75, 0.3);
  // ------------------------------------------------------------------ l'amphi
  [0.05, 0.5].forEach((x, i) => S(i ? "pas-amphi" : "pas-amphi-2", a("AMP-1") + x, 0.26, { duree: 0.8 })); S("etiquette", k.sorbonne - 0.24, 0.6, { duck: 0.15 });
  S("porte", a("AMP-2") - 0.02, 0.44, { duree: 1.2 }); [0.15, 0.62, 1.08].forEach((x, i) => { if (a("AMP-2") + x < a("AMP-3") - 0.05) S(i % 2 ? "pas-amphi" : "pas-amphi-2", a("AMP-2") + x, 0.46, { duree: 1.0 }); }); S("levent", k.amphi - 0.15, 0.26, { duree: 1.0 });
  S("cahier", k.cahier - 0.02, 0.6, { duck: 0.12 }); S("souffle", k.leve - 0.1, 0.24); S("levent", a("AMP-5") + 0.3, 0.2, { duree: 1.0 });
  return valides(c.sons).filter((x) => x.t >= A0 - 0.6 && x.t <= A1 + 0.1);
}
