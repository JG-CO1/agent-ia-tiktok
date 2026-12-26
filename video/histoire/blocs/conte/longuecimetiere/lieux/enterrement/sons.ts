/**
 * Bruitages du lieu « enterrement » : ambiances limitées à mes trois passages (avec fondus), la cloche aux instants mêmes où elle se balance (`volee`, `COUPS_SOIR`), puis chaque geste, calé
 * sur les mots de `coupe.ts`. Aucun mot. La musique est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { P_CLOCHE } from "../../commun";
import { communs } from "../../sons-communs";
import { bornes } from "../../temps";
import { COUPE, K, deb, finDe, type Seg } from "./coupe";
import { PER, lacheFleurs, tCre, type Cre } from "./jeu";
import { COUPS_SOIR, volee } from "./lieu";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuecimetiere-enterrement/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), P = [bornes(d, "trois"), bornes(d, "soir"), bornes(d, "aube")] as const, COM = communs(c, [P[0], P[1], P[2]]);
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return;
    c.hit(src(n), Math.max(0, t), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });

  // ------------------------------------------------------------------ La cloche de maman : exactement celle qu'on voit sonner
  const FORT: Partial<Record<Seg, number>> = { "REF-1": 0.42, PLU: 0.36, HAB: 0.16, "CRE-2": 0.2, "REF-2": 0.4, "CRE-3": 0.3, "REF-3": 0.44, RIT: 0.2, DIT: 0.12, CHE: 0.22 };
  const coups: Array<[number, number]> = []; for (const [s] of COUPE) { const v = volee(d, s); if (v === null) continue; const b = deb(d, s), e = finDe(d, s); for (let t = v; t < e - 0.02; t += P_CLOCHE) if (t >= b - 1e-3) coups.push([t, FORT[s] ?? 0.3]); }
  coups.forEach(([t, vol], i) => { if (i + 1 < coups.length && coups[i + 1][0] - t < 0.5) return; COM.S("bronze-sol", t, vol, { duck: 0.3, duree: 2.4, fade: 0.6 }); }); // jamais deux coups collés de part et d'autre d'une coupe
  S("fremit", k.la - 0.05, 0.42, { duck: 0.25 }); COM.S("bronze-sol", k.sonne, 0.6, { duck: 0.12 }); COM.S("bronze-grave", k.sonne, 0.3, { duck: 0.2 });
  COUPS_SOIR(d).forEach((t, i) => COM.S("bronze-sol", t, [0.34, 0.26, 0.24, 0.5][i], { duck: 0.25 })); COM.S("onde-posee", k.finPas + 1.0, 0.44, { duck: 0.3 });

  // ------------------------------------------------------------------ Maman malade ; la montée ; le grand beau temps
  amb("amb-beau", [[P[0][0] - 0.05, 0], [P[0][0] + 0.3, 0.34], [a("MON") - 0.05, 0.34], [a("MON") + 0.2, 0.5], [a("DES"), 0.42], [k.la, 0.3], [k.sonne, 0.1], [a("REF-1"), 0.12], [a("HAB"), 0.3], [a("CRE-2") - 0.1, 0.4], [a("CRE-2") + 0.1, 0]]);
  S("linge", a("MAL") + 0.05, 0.5); S("linge", a("MAL") + 1.2, 0.34, { duree: 0.9 }); for (let i = 0; i < 4; i++) S(i % 2 ? "pas-2" : "pas-1", a("MAL") + 0.14 + 0.5 * i, 0.26); S("passage-1", a("MON") - 0.15, 0.24);
  for (let i = 0, t = a("MON") + 0.05; t < a("VIL") - 0.1; i++, t += 0.37) { S(i % 2 ? "pas-2" : "pas-1", t, 0.4); S("pas-3", t + 0.06, 0.26); } S("craque", a("MON") + 0.5, 0.28); S("craque", a("MON") + 1.6, 0.24);
  amb("amb-gens", [[a("VIL") - 0.05, 0], [a("VIL") + 0.2, 0.42], [a("DES"), 0.24], [a("CLO"), 0.12], [a("COU"), 0.26], [a("REF-1"), 0.1], [a("PLU"), 0.3], [a("HAB") + 0.2, 0.36], [a("CRE-2") - 0.1, 0.26], [a("CRE-2") + 0.1, 0.12], [a("RIT"), 0.1], [P[0][1] - 0.3, 0.06], [P[0][1], 0]]);
  S("passage-2", a("VIL") - 0.1, 0.24); S("cordes", a("DES") - 0.08, 0.52); S("craque", k.descendu + 0.2, 0.3);
  // ------------------------------------------------------------------ Remettre la terre, creuser, creuser encore
  for (const s of ["CRE-1", "CRE-2", "CRE-3"] as Cre[]) for (let n = 0; n < 5; n++) { const t = tCre(d, s) + n * PER[s] + 0.14 * PER[s], b = deb(d, s), e = finDe(d, s); if (t < b - 0.25 || t > e - 0.2) continue; S(s === "CRE-3" ? "pelle-3" : n % 2 ? "pelle-2" : "pelle-1", t, s === "CRE-3" ? 0.6 : 0.52, { duck: 0.25, duree: s === "CRE-3" ? 0.6 : 1 }); }
  S("etoffe-1", k.repris - 0.2, 0.3); S("craque", k.pelle - 0.16, 0.34);
  // ------------------------------------------------------------------ Les fleurs ; un coup
  S("etoffe-2", a("FLE") + 0.02, 0.3); S("bouquet", lacheFleurs(d) - 0.12, 0.46); S("etoffe-1", a("COU") + 0.04, 0.4); S("souffles", a("COU") + 0.08, 0.34, { duck: 0.25 });
  // ------------------------------------------------------------------ Premier refus
  COM.S("terre-monte", k.remonte - 0.3, 0.6, { duck: 0.18 }); COM.S("terre-crache", k.dun, 0.44, { duck: 0.2, duree: 1.0, fade: 0.4 }); COM.S("terre-crache", k.e1 - 0.02, 0.62, { duck: 0.12 }); COM.S("flouf", k.e1 + 0.05, 0.56, { duck: 0.2 }); S("parapluies", k.e1 + 0.1, 0.6, { duck: 0.18 }); S("petales", k.e1 + 0.72, 0.56, { duck: 0.25 });
  S("petales", a("HAB") + 0.05, 0.22, { duree: 1 }); S("aiguilles", a("HAB") + 0.1, 0.34); S("etoffe-2", k.crie + 0.2, 0.32); S("the", k.habitude - 0.2, 0.52, { duck: 0.2, duree: 1.0 });
  // ------------------------------------------------------------------ Deuxième, troisième : plus vite, plus fort
  amb("amb-nuages", [[a("CRE-2") - 0.08, 0], [a("CRE-2") + 0.15, 0.46], [a("CRE-3") - 0.06, 0.56], [a("CRE-3") + 0.1, 0]]);
  COM.S("terre-monte", k.e2 - 0.5, 0.58, { duck: 0.2, duree: 1.7, fade: 0.5 }); COM.S("terre-crache", k.e2 - 0.02, 0.6, { duck: 0.14 }); COM.S("flouf", k.e2 + 0.08, 0.34);
  amb("amb-orage", [[a("CRE-3") - 0.06, 0], [a("CRE-3") + 0.12, 0.56], [a("RIT"), 0.5], [a("DIT"), 0.36], [P[0][1] - 0.4, 0.4], [P[0][1], 0]]);
  COM.S("terre-crache", k.e3 - 0.02, 0.62, { duck: 0.12 }); COM.S("terre-monte", k.e3 - 0.3, 0.52, { duck: 0.2, duree: 1.6, fade: 0.5 }); COM.S("flouf", k.e3 + 0.1, 0.52, { duck: 0.2 }); S("pelle-vol", k.e3 + 0.04, 0.5, { duck: 0.2, duree: 0.82 }); S("pelle-plante", k.e3 + 0.84, 0.62, { duck: 0.12 });
  // ------------------------------------------------------------------ « Cherche »
  S("etoffe-1", a("RIT") + 1.3, 0.26); S("etoffe-1", k.dire - 0.7, 0.28); S("passage-1", a("CHE") - 0.12, 0.16); S("epaule", a("CHE") + 0.16, 0.5, { duck: 0.25 });

  // ------------------------------------------------------------------ Le soir
  amb("amb-soir", [[P[1][0] - 0.05, 0], [P[1][0] + 0.4, 0.5], [a("SOI-2"), 0.46], [a("SOI-3"), 0.34], [a("SOI-4"), 0.36], [k.finPas + 0.3, 0.3], [P[1][1] - 0.7, 0.44], [P[1][1], 0]]);
  S("file", a("SOI-1") + 0.02, 0.5); S("anse", a("SOI-1") + 0.35, 0.34); S("anse", a("SOI-1") + 1.5, 0.22); S("passage-2", a("SOI-2") - 0.2, 0.22); S("pas-3", a("SOI-2") + 0.1, 0.22); S("etoffe-2", k.moi + 0.7, 0.5); S("pas-3", k.assis + 0.5, 0.34); S("craque", k.elle - 0.02, 0.26); S("etoffe-1", k.maman - 0.4, 0.16); S("passage-2", k.finPas + 1.4, 0.18);

  // ------------------------------------------------------------------ L'aube : la terre borde maman
  amb("amb-aube", [[P[2][0] - 0.05, 0], [P[2][0] + 0.5, 0.48], [a("AUB-3"), 0.36], [a("AUB-4"), 0.3], [a("AUB-5"), 0.42], [P[2][1] - 0.7, 0.46], [P[2][1], 0]]);
  amb("amb-gens", [[P[2][0] - 0.05, 0], [P[2][0] + 0.2, 0.36], [a("AUB-2"), 0.16], [a("AUB-3"), 0.08], [P[2][1] - 0.4, 0.08], [P[2][1], 0]]);
  for (let i = 0, t = a("AUB-1") + 0.06; t < a("AUB-2") - 0.1; i++, t += 0.36) S(i % 2 ? "pas-2" : "pas-1", t, 0.34); S("passage-2", a("AUB-2") - 0.15, 0.26);
  COM.S("terre-douce", a("AUB-3") - 0.02, 0.6, { duck: 0.25 }); S("grains", a("AUB-3") + 0.1, 0.44); S("couverture", a("AUB-4") + 0.02, 0.56, { duck: 0.25 }); S("couverture", k.couverture - 0.5, 0.34); S("brins", a("AUB-4") + 0.3, 0.46); S("eclot", a("AUB-5") + 0.12, 0.52, { duck: 0.25 }); S("etoffe-1", a("AUB-5") + 0.35, 0.16); S("passage-1", a("AUB-6") - 0.12, 0.16); S("etoffe-1", k.nous, 0.24);
  return valides(c.sons);
}
