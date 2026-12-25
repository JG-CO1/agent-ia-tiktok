/**
 * Bruitages du lieu « rochers » : ambiances limitées à ses deux passages (avec fondus), puis chaque geste, calé sur les mots de `coupe.ts` et sur les
 * instants du jeu (vaguelette, aiguilles, soirs, tasses, chute, pas de papa, vague). Aucun mot. La musique est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { t as mot } from "../../temps";
import { K, deb, type Seg } from "./coupe";
import { D_FONDU, SOIR_MARQUE, caillou } from "./jeu";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuemer-rochers/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s);
  const P: Array<[number, number]> = [[a("MAT-1"), mot(d, 4, 0)], [a("BAS-1"), mot(d, 6, 137)]], [M, N] = P;
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return; // rien ne déborde sur le lieu suivant
    c.hit(src(n), t, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  const pas = (g: "sable" | "roche", t0: number, n: number, dt: number, v: number) => { for (let i = 0; i < n; i++) S(`${g}-${1 + (i % 2)}` as Nom, t0 + i * dt, v - 0.012 * i); };
  // ------------------------------------------------------------------ Le matin : la mer toute plate
  amb("amb-plat", [[M[0] - 0.05, 0], [M[0] + 0.35, 0.6], [a("VIL-1"), 0.5], [k.pose - 0.2, 0.36], [a("ECH-1") - 0.06, 0.36], [a("ECH-1") + 0.06, 0]]);
  S("clapotis", a("MAT-2") + 0.0, 0.42, { duck: 0.25 }); S("mouette", a("MAT-1") + 1.0, 0.3); S("clapotis", a("MAT-2") + 1.35, 0.26); pas("sable", a("MAT-3") - 0.1, 4, 0.34, 0.34); S("crabe", a("MAT-3") + 0.2, 0.2); S("vide", k.une + 0.1, 0.34, { duck: 0.25 });
  S("souffle-2", a("VIL-1") + 0.4, 0.22); S("mouette-2", a("VIL-1") + 1.6, 0.18); S("aiguilles", k.pose + 0.5, 0.56, { duck: 0.2 }); S("laine", k.pose + 0.95, 0.24); S("souffle", a("VIL-3") + 0.5, 0.22);
  amb("amb-maison", [[a("ECH-1") - 0.05, 0], [a("ECH-1") + 0.08, 0.5], [a("ECH-2") - 0.06, 0.5], [a("ECH-2") + 0.05, 0]]);
  S("patere", k.pris - 0.05, 0.5, { duck: 0.22 }); S("laine", k.echarpe + 0.3, 0.32); S("souffle-2", k.echarpe + 0.6, 0.26);
  amb("amb-rochers", [[a("ECH-2") - 0.05, 0], [a("ECH-2") + 0.1, 0.56], [a("SOIR-1"), 0.52], [a("THE-1"), 0.44], [k.regarde, 0.3], [k.refroidir + 0.3, 0.16], [a("NEI-1") - 0.06, 0.2], [a("NEI-1") + 0.12, 0]]);
  pas("roche", a("ECH-2") + 0.08, 5, 0.36, 0.4); S("mouette-2", a("ECH-2") + 0.7, 0.26);
  // ------------------------------------------------------------------ Les soirs qui passent : une lumière, un souffle ; une marque, un trait
  k.soirs.forEach((t, i) => { if (i) S((["soir-1", "soir-2", "soir-3"] as const)[i % 3], t - 0.06, 0.4 + 0.008 * i, { duck: 0.28 }); if ((SOIR_MARQUE as readonly number[]).includes(i)) S(i % 2 ? "craie" : "craie-2", t + D_FONDU + 0.02, 0.24); });
  S("mouette", k.soirs[1] + 0.1, 0.24); S("mouette-2", k.soirs[6] + 0.1, 0.22);
  // ------------------------------------------------------------------ Les deux tasses
  S("osier", k.thermos - 0.3, 0.34); S("tasse-1", k.deux + 0.05, 0.36); S("bouchon", k.verse - 0.42, 0.4, { duck: 0.25 }); S("tasse-1", k.elle + 0.22, 0.48, { duck: 0.22 }); S("tasse-2", k.lui + 0.22, 0.5, { duck: 0.22 });
  S("verse-1", k.verse + 0.02, 0.5, { duck: 0.22 }); S("verse-2", k.verse + 0.68, 0.5, { duck: 0.22 }); S("vapeur", k.regarde - 0.1, 0.44, { duck: 0.2 }); S("souffle-2", k.refroidir + 0.1, 0.24);
  // ------------------------------------------------------------------ L'hiver
  amb("amb-hiver", [[a("NEI-1") - 0.05, 0], [a("NEI-1") + 0.15, 0.6], [a("NEI-3"), 0.46], [a("NEI-4"), 0.34], [a("NEI-5"), 0.56], [a("MAI-1") + 0.2, 0.46], [a("DET-1") - 0.06, 0.46], [a("DET-1") + 0.08, 0]]);
  pas("roche", a("NEI-1") + 1.5, 3, 0.4, 0.24); S("bonnet", a("NEI-2") + 0.35, 0.36); S("bonnet", k.viens + 0.25, 0.42, { duck: 0.22 }); S("souffle", a("NEI-3") + 0.3, 0.28); S("souffle-2", a("NEI-5") + 0.5, 0.24);
  S("laine", k.tend - 0.05, 0.34); S("laine-2", k.jamais - 0.1, 0.36); S("laine", k.moi - 0.1, 0.34); S("souffle", k.moi + 0.2, 0.26);
  // ------------------------------------------------------------------ Il la déteste ; elle monte
  const q = caillou(d, a("DET-1") + 0.5);
  amb("amb-rochers", [[a("DET-1") - 0.05, 0], [a("DET-1") + 0.08, 0.6], [a("DET-2") - 0.05, 0.5], [a("DET-2") + 0.1, 0.24], [a("DET-3"), 0.26], [M[1] - 0.9, 0.18], [M[1], 0]]);
  S("lance", q.plouf - 0.95, 0.42, { duck: 0.25 }); S("plouf", q.plouf - 0.01, 0.56, { duck: 0.2 }); S("souffle", q.plouf + 0.35, 0.24); S("vide", a("DET-2") - 0.02, 0.32, { duck: 0.25 }); S("montee", a("DET-3") - 0.05, 0.56, { duck: 0.22 }); S("clapotis", a("DET-3") + 1.9, 0.26);

  // ------------------------------------------------------------------ La mer arrêtée
  amb("amb-fige", [[N[0] - 0.05, 0], [N[0] + 0.3, 0.58], [a("CRI-1"), 0.46], [k.crie, 0.34], [a("CRI-3"), 0.46], [k.tombe - 0.2, 0.36], [k.tourne, 0.4], [k.dos, 0.3], [k.vu, 0.44], [a("PAS-3"), 0.5], [k.pas3, 0.3], [k.retombent - 0.05, 0.22], [k.retombent + 0.5, 0]]);
  S("cristal-1", N[0] + 0.5, 0.24); S("cristal-2", a("BAS-2") + 0.4, 0.3); S("cristal-3", a("BAS-2") + 1.4, 0.2); S("vide", a("BAS-2") + 0.02, 0.34, { duck: 0.25 }); S("cristal-1", a("BAS-3") + 0.6, 0.24);
  S("souffle-2", a("CRI-1") + 0.05, 0.36, { duck: 0.25 }); S("vide", k.crie - 0.05, 0.36, { duck: 0.25 }); S("cristal-2", k.crie + 0.85, 0.28); S("laine", k.secoue - 0.15, 0.36); S("souffle", k.secoue + 0.6, 0.28); S("cristal-3", a("CRI-4") + 1.9, 0.2);
  S("souffle", k.papaCrie - 0.4, 0.34); S("souffle-2", k.oublie - 1.05, 0.44, { duck: 0.25 }); S("laine", k.oublie - 0.3, 0.26); S("souffle", k.echarpe6 + 0.34, 0.34, { duck: 0.25 });
  // la tasse
  S("chute", k.tombe + 0.06, 0.46, { duck: 0.22, duree: Math.min(DUREES.chute, k.casse - k.tombe - 0.04), fade: 0.05 }); S("casse", k.casse - 0.01, 0.62, { duck: 0.12 }); S("perle", k.casse + 0.16, 0.44, { duck: 0.2 });
  // elle se retourne, la lampe s'ouvre
  S("tourne", k.tourne - 0.02, 0.5, { duck: 0.25, duree: a("VU") - k.tourne + 0.2 }); S("cristal-1", k.tourne + 1.4, 0.16); S("lampe", k.et + 0.1, 0.56, { duck: 0.18 }); S("souffle", k.vu + 0.02, 0.4, { duck: 0.2 });
  // un pas, deux pas, trois pas
  const pose = 0.58; S("sable-1", k.pas1 - 0.42 + pose, 0.56, { duck: 0.18 }); S("souffle", a("PAS-2") + 0.3, 0.2); S("foule", a("PAS-3") - 0.05, 0.46, { duck: 0.22 }); S("cristal-3", a("PAS-3") + 0.9, 0.24); S("sable-2", k.pas2 - 0.16 + pose, 0.56, { duck: 0.18 }); S("sable-1", k.pas3 - 0.16 + pose, 0.58, { duck: 0.18 });
  // les vagues retombent, toutes douces ; elles viennent, elles repartent
  S("retombe", k.retombent - 0.08, 0.62, { duck: 0.15 }); amb("amb-douce", [[k.retombent + 0.2, 0], [k.retombent + 2.0, 0.44], [a("RET-2") + 0.1, 0.52], [a("ECH-3"), 0.42], [N[1] - 0.3, 0.42], [N[1], 0]]);
  S("vague", k.touche - 0.75, 0.52, { duck: 0.2 }); S("reflux", k.repart - 0.2, 0.46, { duck: 0.22 }); pas("sable", a("RET-2") + 0.35, 5, 0.33, 0.24);
  S("laine", k.sorti - 0.1, 0.44, { duck: 0.22 }); S("souffle", k.sorti + 0.4, 0.28); S("laine-2", k.mise - 0.3, 0.5, { duck: 0.22 }); S("bisou", k.bisou - 0.02, 0.56, { duck: 0.15 }); S("chaud", k.bisou - 0.3, 0.4, { duck: 0.25 }); S("rire", k.bisou + 0.3, 0.42, { duck: 0.22 });
  return valides(c.sons);
}
