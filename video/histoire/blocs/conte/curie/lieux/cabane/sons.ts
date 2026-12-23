/**
 * Bruitages du lieu « cabane » : ambiances par lieu et par météo (limitées à leurs passages, avec fondus), puis chaque geste, calé sur les mots de
 * `coupe.ts`. Aucun mot. La musique est posée au mixage : jamais ici. Silence voulu sur « Personne » : la lueur seule.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { bornes } from "../../temps";
import { K, deb, type Seg } from "./coupe";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/curie-cabane/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), O1 = bornes(d, "ouverture")[1], C0 = a("CAB-1"), C1 = bornes(d, "veilleuse")[1];
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const bord = t < O1 ? O1 : C1, dur = Math.min(o.duree ?? DUREES[n], DUREES[n], bord + 0.2 - t); // rien ne déborde sur le lieu suivant
    if (dur < 0.08) return;
    c.hit(src(n), t, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  // ------------------------------------------------------------------ Ouverture
  amb("amb-nuit", [[0, 0.34], [k.malade, 0.3], [O1 - 0.6, 0.3], [O1, 0]]);
  amb("amb-lueur", [[0, 0.2], [k.joli, 0.3], [a("OUV-3"), 0.24], [k.malade, 0.44], [a("OUV-4"), 0.18], [a("OUV-7"), 0.24], [k.finNom + 0.4, 0.34], [O1 - 0.9, 0.3], [O1, 0]]);
  S("lueur", 0, 0.5, { duck: 0.2 }); S("ombre", 0, 0.3, { duree: 1.1, fade: 0.5 }); S("pouls", 0.3, 0.3, { duck: 0.15 }); S("lueur", a("OUV-1B") - 0.05, 0.3, { duck: 0.15 }); S("respire", 0.2, 0.3); S("respire", a("OUV-2") + 0.5, 0.16);
  for (let i = 0, t = a("OUV-3") + 0.12; t < a("OUV-4") - 0.3; i++, t += 0.98 - 0.09 * i) S("pouls", t, 0.3 + 0.05 * i, { duck: 0.15 });
  S("ombre", k.malade - 1.5, 0.36, { duree: Math.max(0.8, a("OUV-4") - k.malade + 1.6), fade: 0.3 });
  S("medaille", k.deux - 0.08, 0.36); S("vide", k.pas - 0.05, 0.34); S("lueur", k.finNom + 0.1, 0.24, { duck: 0 });
  // ------------------------------------------------------------------ La cour, puis le hangar
  amb("amb-cour", [[C0, 0], [C0 + 0.25, 0.5], [a("CAB-2"), 0.42], [a("CAB-2") + 0.6, 0.14], [a("CAB-6"), 0.1], [a("CAB-7"), 0]]);
  amb("amb-hangar", [[a("CAB-2") - 0.1, 0], [a("CAB-2") + 0.4, 0.34], [a("CAB-8") - 0.1, 0.36], [a("CAB-8") + 0.3, 0.62], [a("CHA-1"), 0.3], [a("POL-1"), 0.26], [k.paye - 0.4, 0.16], [a("RET-1"), 0.28], [a("RET-3"), 0.5], [a("POU-1"), 0.24], [k.eteint, 0.18], [k.eteint + 0.5, 0.08], [a("POC-1"), 0]]);
  for (let i = 0; i < 4; i++) S("pas", C0 + 0.2 + i * 0.5, 0.2);
  S("porte", a("CAB-2") + 0.02, 0.34); for (let i = 0; i < 5; i++) S("pas", a("CAB-2") + 0.35 + i * 0.44, 0.2 + 0.03 * i);
  S("goutte", k.allemand, 0.12); S("goutte-2", k.visiter + 0.2, 0.2); S("hum", k.blague - 0.75, 0.34); S("goutte", a("CAB-4") + 0.72, 0.3);
  S("cheval", k.ecurie + 0.02, 0.42); S("patates", k.patates - 0.12, 0.42); S("caillou", k.patates + 0.6, 0.34);
  S("goutte", k.fuit - 0.03, 0.5); S("goutte-2", k.fuit + 0.58, 0.38);
  S("papiers", a("CAB-8") + 0.05, 0.42); S("tape", a("CAB-8") + 0.2, 0.26); S("papiers", k.partout - 0.5, 0.22);
  // ------------------------------------------------------------------ Les chaudrons
  amb("amb-chaudrons", [[a("CHA-1") - 0.05, 0], [a("CHA-1") + 0.4, 0.44], [a("CHA-2"), 0.74], [a("CHA-3"), 0.36], [a("CHA-4"), 0.5], [a("CHA-7"), 0.3], [a("CHA-8"), 0.1], [a("CHA-8") + 0.3, 0]]);
  S("barre", k.passe + 0.02, 0.32); S("bulle", k.bouillent - 0.1, 0.4); S("bulle", a("CHA-2") + 0.3, 0.3); S("racle", a("CHA-2") + 0.2, 0.28);
  S("caillou", a("CHA-3") + 0.2, 0.3); S("caillou", k.pechblende - 0.05, 0.36);
  S("racle", a("CHA-4"), 0.36); amb("amb-pluie", [[a("CHA-5") - 0.03, 0], [a("CHA-5") + 0.08, 0.56], [a("CHA-6") - 0.05, 0.56], [a("CHA-6") + 0.1, 0]]); S("racle", a("CHA-5"), 0.36);
  amb("amb-neige", [[a("CHA-6") - 0.03, 0], [a("CHA-6") + 0.15, 0.66], [a("CHA-7") - 0.1, 0.6], [a("CHA-7") + 0.3, 0.14], [a("CHA-8"), 0]]); S("racle-2", a("CHA-6"), 0.38);
  S("soupir", a("CHA-7") + 0.3, 0.42, { duck: 0.2 }); S("cailloux", a("CHA-8") + 0.02, 0.36); S("sacs", a("CHA-9") - 0.35, 0.56, { duck: 0.25 }); S("planches", k.tonnes2 + 0.02, 0.5, { duck: 0.2 });
  // ------------------------------------------------------------------ 1898
  S("tube", a("POL-1") + 0.25, 0.22); S("plume", a("POL-2") + 0.1, 0.36, { duck: 0.2 }); S("etincelle", k.paye - 0.06, 0.52, { duck: 0.2 }); S("etincelle", k.neuf - 0.05, 0.2);
  S("plume", k.appelle + 0.1, 0.34, { duck: 0.2 }); S("crayon", a("POL-5") + 0.03, 0.4, { duck: 0.2, duree: Math.max(0.6, k.pays - a("POL-5")) });
  S("aiguille", k.deuxieme - 0.85, 0.46); S("pas", a("POL-6") + 0.55, 0.22); S("pas", a("POL-6") + 0.95, 0.24); S("lueur", k.radium - 0.4, 0.4, { duck: 0.15 });
  // ------------------------------------------------------------------ Elle y retourne
  S("hum", k.pas2 - 0.1, 0.36); S("tape", k.montrer - 0.02, 0.3); S("barre", k.retourne - 0.1, 0.42);
  amb("amb-chaudrons", [[a("RET-2"), 0], [a("RET-3"), 0.5], [a("POU-1") - 0.4, 0.4], [a("POU-1") + 0.1, 0]]); S("papiers", a("RET-3") + 0.2, 0.26); S("racle-2", a("RET-3") + 0.05, 0.38); S("soupir", k.fatigue - 0.1, 0.36);
  // ------------------------------------------------------------------ 1902
  S("couvercle", a("POU-2") + 0.16, 0.4); S("lueur", a("POU-2") + 0.2, 0.4, { duck: 0.2 }); S("balance", a("POU-3") + 0.04, 0.36);
  S("cailloux", a("POU-4"), 0.2, { duree: 1 }); S("plongee", k.caillou - 0.15, 0.4); S("vide", k.poussiere - 0.02, 0.2);
  S("lampe", k.eteint - 0.24, 0.46, { duck: 0.15 }); S("allumage", k.eteint + 0.12, 0.54, { duck: 0.25 }); amb("amb-lueur", [[k.eteint, 0], [k.eteint + 0.8, 0.4], [a("POC-1"), 0.24], [a("POC-2"), 0.32], [a("VEI-1"), 0.2], [a("VEI-2"), 0.3], [k.dangereux, 0.44], [k.personne - 0.1, 0.4], [k.personne + 0.5, 0.18], [C1 - 0.35, 0.12], [C1, 0]]);
  S("chaleur", k.chauffe - 0.1, 0.34);
  // ------------------------------------------------------------------ La poche, la veilleuse
  amb("amb-soiree", [[a("POC-1") - 0.05, 0], [a("POC-1") + 0.25, 0.42], [a("VEI-1") - 0.15, 0.4], [a("VEI-1") + 0.15, 0]]); S("manteau", a("POC-1") + 0.1, 0.42); S("oh", a("POC-2") + 0.1, 0.36);
  amb("amb-nuit", [[a("VEI-1") - 0.05, 0], [a("VEI-1") + 0.3, 0.32], [k.dangereux, 0.3], [k.personne, 0.2], [k.personne + 0.45, 0]]);
  S("tube", k.lit + 0.02, 0.4); S("drap", k.veilleuse - 0.35, 0.22); S("respire", a("VEI-2") + 0.15, 0.24); S("pouls", k.dangereux - 0.5, 0.34); S("ombre", k.dangereux - 1.3, 0.28, { duree: Math.max(0.8, k.personne - k.dangereux + 1.4), fade: 0.3 });
  return valides(c.sons).filter((s) => s.t < O1 || (s.t >= C0 - 0.2 && s.t < C1));
}
