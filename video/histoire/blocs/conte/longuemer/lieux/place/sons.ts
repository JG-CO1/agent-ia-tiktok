/**
 * Bruitages du lieu « place » : ambiances limitées à ses cinq passages (avec fondus), puis chaque geste, calé sur les mots de `coupe.ts` et sur les instants du jeu
 * (plouf, aiguilles, boules, fenêtres). Aucun mot. La musique est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { D_COUPS } from "../../commun";
import { D_PLOUF, K, deb, type Seg } from "./coupe";
import { chuteBoules, ouvre, specPlouf } from "./jeu";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuemer-place/${n}.wav`;
/** Période des aiguilles de madame Perle (la même que dans `jeu.ts`) : un « tic » à chaque croisement. */
const AIG = 0.62;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s);
  const P: Array<[number, number]> = [[a("FAC-1"), a("HORS-1")], [a("QUE-1"), a("HORS-2")], [a("DEU-1"), a("HORS-3")], [a("VIL-1"), a("HORS-4")], [a("FEN-1"), a("HORS-5")]], [F, Q, E, V, N] = P;
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return; // rien ne déborde sur le lieu suivant
    c.hit(src(n), t, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  const tics = (t0: number, t1: number, v: number) => { for (let i = Math.ceil((t0 / AIG - 0.25) * 2); (i / 2 + 0.25) * AIG < t1; i++) S(i % 2 ? "tic-2" : "tic-1", (i / 2 + 0.25) * AIG, v, { duck: 0.4 }); };
  /** Un plongeon entier : les pas à reculons, les talons sur la pierre, le plouf, la pluie, le canard, les lettres, le salut. */
  const plonge = (s: Seg, i: number, vol = 0.62, bord = 0) => {
    const q = specPlouf(d, s)!, C = q.plouf - D_PLOUF; for (let n = 1; n < 9; n++) { const t = C - n * 0.34; if (t > a(s) + 0.02) S(n % 2 ? "pas-1" : "pas-2", t, 0.26 - 0.012 * n); }
    S("heurt", C + 0.01, 0.4, { duck: 0.25 }); if (!q.avant) S("papiers", q.plouf - 0.16, 0.3); S(i % 2 ? "plouf-2" : "plouf-1", q.plouf - 0.01, vol, { duck: 0.18, duree: bord || undefined, fade: bord ? 0.25 : undefined }); S("canard", q.plouf + 0.14, 0.3, { duck: 0.25 });
  };
  // ------------------------------------------------------------------ Le facteur : printemps, automne, hiver
  amb("amb-port", [[F[0] - 0.05, 0], [F[0] + 0.25, 0.5], [a("FAC-2") - 0.05, 0.46], [a("FAC-2") + 0.1, 0.12], [a("PER-1") - 0.05, 0.12], [a("PER-1") + 0.25, 0.5], [a("ECH-1") + 1.2, 0.46], [a("ECH-1") + 2.4, 0.66], [a("PER-4"), 0.42], [F[1] - 0.3, 0.36], [F[1], 0]]);
  amb("amb-fontaine", [[F[0] - 0.05, 0], [F[0] + 0.2, 0.5], [a("FAC-3"), 0.44], [a("PER-1") - 0.1, 0.4], [a("PER-1") + 0.2, 0.3], [a("PER-2"), 0.18], [a("ECH-1") + 1.5, 0.12], [a("ECH-1") + 2.2, 0], [F[1], 0]]);
  amb("amb-vent", [[a("FAC-2") - 0.04, 0], [a("FAC-2") + 0.08, 0.56], [a("FAC-3") - 0.06, 0.5], [a("FAC-3") + 0.06, 0]]);
  amb("amb-neige", [[a("FAC-3") - 0.04, 0], [a("FAC-3") + 0.08, 0.56], [a("PER-1") - 0.1, 0.46], [a("PER-1") + 0.1, 0]]);
  plonge("FAC-1", 0, 0.62, Math.max(0.6, a("FAC-2") - k.accident + 0.25)); plonge("FAC-2", 1, 0.6, Math.max(0.6, a("FAC-3") - k.tombe + 0.3)); plonge("FAC-3", 2);
  S("parapluie", k.tombe + 0.38, 0.44, { duck: 0.25 }); S("casquette", k.tombe + 0.46, 0.3);
  S("retombe", k.fontaine + 0.74, 0.44, { duck: 0.25 }); S("casquette", k.fontaine + 1.16, 0.38); S("canard", k.fontaine + 1.1, 0.34, { duck: 0.2 }); S("gouttes", k.fontaine + 1.5, 0.3);
  // ------------------------------------------------------------------ Madame Perle et l'écharpe
  S("casquette", k.pourquoi - 0.2, 0.18); for (let i = 0; i < 6; i++) S(i % 2 ? "pas-2" : "pas-1", k.emmene - 0.02 + i * 0.27, 0.24 - 0.015 * i); S("mouette", a("PER-2") + 0.5, 0.2);
  tics(a("PER-2") - 0.02, a("ECH-1") + 1.7, 0.3); S("laine", a("ECH-1") + 0.95, 0.34); S("souffle", a("ECH-1") + 1.7, 0.4); S("mat", k.echarpe - 0.25, 0.34); S("mouette", k.tour - 0.7, 0.32); S("mat", k.tour + 0.05, 0.26); S("laine", k.port - 0.15, 0.32);
  tics(a("PER-4") - 0.02, a("PER-6"), 0.3); for (let i = 0; i < 4; i++) S("casquette", a("PER-4") + 0.18 + i * 0.4, 0.16); tics(a("PER-6") - 0.02, k.dos - 0.08, 0.42); S("sourd", k.dos + 0.06, 0.42, { duck: 0.15 }); // les aiguilles s'arrêtent sur « dos »
  // ------------------------------------------------------------------ Les questions, à l'heure bleue
  amb("amb-soir", [[Q[0] - 0.05, 0], [Q[0] + 0.3, 0.56], [k.personne, 0.36], [a("QUE-2"), 0.5], [Q[1] - 0.3, 0.44], [Q[1], 0]]);
  amb("amb-fontaine", [[Q[0] - 0.05, 0], [Q[0] + 0.3, 0.3], [a("QUE-2"), 0.16], [a("QUE-4") - 0.1, 0.16], [a("QUE-4") + 0.2, 0.46], [Q[1] - 0.2, 0.4], [Q[1], 0]]);
  S("casquette", k.personne + 0.02, 0.24); S("souffle", k.personne + 0.1, 0.3); S("casquette", a("QUE-2") + 0.25, 0.16);
  const g = chuteBoules(d); S("glisse", g.t0 - 0.02, 0.36, { duck: 0.25 }); (["boule-1", "boule-2", "boule-3"] as const).forEach((n, i) => S(n, g.t1 + 0.03 * i - 0.01 + (i ? 0.03 * i : 0), 0.58 - 0.05 * i, { duck: 0.2 }));
  plonge("QUE-4", 0); S("casquette", k.retombe + 0.36, 0.34); S("gouttes", k.retombe + 0.7, 0.34);
  // ------------------------------------------------------------------ Madame Perle : ses mains tremblaient
  amb("amb-soir", [[E[0] - 0.05, 0], [E[0] + 0.3, 0.6], [a("DEU-2") + 0.3, 0.4], [a("DEU-3"), 0.2], [k.derriere, 0.24], [a("DEU-5"), 0.16], [E[1] - 0.4, 0.14], [E[1], 0]]);
  tics(E[0], a("DEU-2") + 0.35, 0.3); S("tic-1", a("DEU-2") + 0.72, 0.24); S("tic-2", a("DEU-2") + 1.2, 0.18); S("souffle", a("DEU-2") + 0.85, 0.2);
  for (let i = 0; i < 6; i++) S(i % 2 ? "tic-2" : "tic-1", a("DEU-3") + 0.1 + i * 0.085, 0.2 + 0.02 * i, { duck: 0.3 }); S("maille", k.tremblaient + 0.05, 0.56, { duck: 0.18 }); S("banc", a("DEU-4") + 0.4, 0.2);
  S("sourd", k.nous - 0.02, 0.36, { duck: 0.2 }); (["reflet-1", "reflet-2", "reflet-3"] as const).forEach((n, i) => S(n, k.attendent + 0.12 + (i * D_COUPS) / 3, 0.44, { duck: 0.2 }));
  // ------------------------------------------------------------------ Elle se retourne la première
  amb("amb-nuit", [[V[0] - 0.05, 0], [V[0] + 0.3, 0.56], [a("VIL-2") + 0.7, 0.3], [k.retournee + 0.4, 0.4], [a("VIL-4"), 0.6], [V[1] - 0.2, 0.6], [V[1], 0]]);
  tics(V[0], a("VIL-1") + 0.25, 0.3); S("banc", k.levee, 0.4, { duck: 0.25 }); S("laine", k.levee + 0.15, 0.3); S("voile", k.retournee - 0.3, 0.62, { duck: 0.15 }); S("tourne", k.retournee - 0.12, 0.34);
  S("tourne", a("VIL-3") - 0.02, 0.44); S("canard", a("VIL-3") + 0.6, 0.24); S("tourne-foule", a("VIL-4") - 0.05, 0.6, { duck: 0.2 }); S("souffle", k.un1, 0.34);
  // ------------------------------------------------------------------ Aujourd'hui : les fenêtres
  amb("amb-jour", [[N[0] - 0.05, 0], [N[0] + 0.25, 0.6], [a("FEN-4"), 0.5], [N[1] - 0.25, 0.56], [N[1], 0]]);
  amb("amb-fontaine", [[a("FEN-3"), 0], [a("FEN-3") + 0.3, 0.2], [a("FEN-4") + 0.1, 0.46], [N[1] - 0.2, 0.4], [N[1], 0]]);
  S("briques", N[0] + 0.01, 0.4, { duck: 0.25 }); S("volets", ouvre(d, 0) + 0.3, 0.36); S("rire-1", N[0] + 0.32, 0.42, { duck: 0.25 }); S("briques-2", ouvre(d, 1), 0.5, { duck: 0.25 }); S("volets", ouvre(d, 1) + 0.3, 0.4);
  for (const n of [2, 4, 6, 9, 12]) S(n % 4 ? "briques-2" : "briques", ouvre(d, n), 0.34 - 0.012 * n, { duck: 0.3 }); for (const n of [3, 5, 8, 11]) S("volets", ouvre(d, n) + 0.3, 0.32 - 0.012 * n); S("rire-2", k.deux - 0.2, 0.4, { duck: 0.25 });
  S("tourne", a("FEN-3") + 0.02, 0.34); S("casquette", a("FEN-3") + 0.6, 0.22); S("souffle", k.regarde - 0.1, 0.3); S("rire-1", k.yeux + 0.05, 0.3, { duck: 0.25 });
  S("mouette", a("FEN-4") + 0.1, 0.34); plonge("FEN-4", 1); S("parapluie", k.fontaine6 - 0.6, 0.34); S("rire-2", k.fontaine6 + 0.3, 0.5, { duck: 0.22 }); S("retombe", k.fontaine6 + 0.6, 0.36); S("canard", k.ca + 0.16, 0.32, { duck: 0.2 }); S("mains", k.fontaine6 + 0.75, 0.42, { duck: 0.25 }); S("rire-1", k.lui - 0.45, 0.4, { duck: 0.25 });
  return valides(c.sons);
}
