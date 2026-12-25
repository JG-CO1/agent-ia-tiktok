/**
 * Bruitages du lieu « ponton » : ambiances limitées à ses deux passages (chapitre 2, nuit de la tempête), avec fondus, puis chaque geste, calé sur les instants de `coupe.ts`.
 * Aucun mot, aucune musique. Les trois coups de papa sont posés sur « un coup, deux coups, trois coups » (la voix), les autres suivent `troisCoups` : un toutes les 0,62 s ;
 * la fenêtre répond une quarte plus haut que le bateau.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { D_COUPS } from "../../commun";
import { bornes } from "../../temps";
import { K, deb, type Seg } from "./coupe";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuemer-ponton/${n}.wav`, PAS = D_COUPS / 3;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), P = [bornes(d, "papa"), bornes(d, "tempete")] as const, [C, N] = P;
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return; // rien ne déborde sur le lieu suivant
    c.hit(src(n), Math.max(0, t), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  const trois = (t0: number, vol: number, n: "lampe" | "reponse" = "lampe") => ([1, 2, 3] as const).forEach((i) => S(`${n}-${i}`, t0 + (i - 1) * PAS, vol, { duck: 0.15 }));
  const pas = (t0: number, t1: number, e: number, vol: number) => { for (let i = 0, t = t0; t < t1; i++, t += e) S(i % 2 ? "planche-2" : "planche-1", t, vol, { duck: 0.45 }); };
  const nage = (t0: number, t1: number, e: number, vol: number) => { for (let i = 0, t = t0; t < t1; i++, t += e) { S(i % 2 ? "rame-2" : "rame-1", t, vol, { duck: 0.45 }); S("tolet", t + 0.1, vol * 0.5, { duck: 0.45 }); } };
  // ------------------------------------------------------------------ Chapitre 2 : papa
  amb("amb-quai", [[C[0] - 0.05, 0], [C[0] + 0.4, 0.62], [a("BIS-1") - 0.1, 0.52], [a("SOI-1") - 0.1, 0.5], [a("SOI-1") + 0.35, 0.05], [a("DIM-1") - 0.15, 0.05], [a("DIM-1") + 0.2, 0.62], [a("DIM-2"), 0.2], [a("DIM-5") - 0.1, 0.2], [a("DIM-5") + 0.2, 0.56], [a("DEM-1") + 0.3, 0.46], [k.important - 0.2, 0.34], [a("FIN-2"), 0.46], [C[1] - 0.5, 0.4], [C[1], 0]]);
  amb("amb-large", [[a("PAP-7") - 0.1, 0], [a("PAP-7") + 0.25, 0.42], [a("PAP-8") - 0.1, 0.36], [a("PAP-8") + 0.2, 0], [a("DIM-2") - 0.15, 0], [a("DIM-2") + 0.2, 0.6], [a("DIM-5") - 0.1, 0.5], [a("DIM-5") + 0.15, 0]]);
  amb("amb-nuit", [[a("SOI-1") - 0.15, 0], [a("SOI-1") + 0.4, 0.6], [a("SOI-3"), 0.5], [a("SOI-5"), 0.42], [a("LAM-1"), 0.5], [a("DIM-1") - 0.3, 0.42], [a("DIM-1") + 0.05, 0]]);
  pas(C[0] + 0.04, a("PAP-2") - 0.1, 0.2, 0.34); S("rire-1", C[0] + 0.5, 0.34); S("vol", a("PAP-2") - 0.08, 0.42); S("rire-2", a("PAP-2") + 0.7, 0.34); S("mouette-1", a("PAP-2") + 1.1, 0.24);
  S("filet", a("PAP-3") - 0.1, 0.5); S("poisson", a("PAP-3") + 0.35, 0.44); S("clapot", a("PAP-4") + 0.1, 0.4); S("choc-bateau", k.jaune - 0.55, 0.28);
  S("pinceau", a("PAP-5") + 0.05, 0.44, { duck: 0.25 }); S("tete-1", a("PAP-6") + 0.36, 0.3); S("rire-2", k.gros + 0.2, 0.26);
  nage(a("PAP-7") + 0.1, a("PAP-8") - 0.2, 0.92, 0.36); pas(a("PAP-8") + 0.02, a("PAP-9") - 0.05, 0.17, 0.44); S("echarpe", a("PAP-8") + 0.1, 0.4); S("echarpe", a("PAP-8") + 1.1, 0.34);
  S("clapot", a("PAP-9") + 0.2, 0.3); S("echarpe", k.echarpe, 0.24); nage(a("PAP-10") + 0.02, a("BIS-1") - 0.2, 0.58, 0.44);
  (["BIS-1", "BIS-2", "BIS-3"] as const).forEach((s, i) => { S("echarpe", a(s), 0.36); S((["bisou-1", "bisou-2", "bisou-3"] as const)[i], a(s) + 0.52, 0.56, { duck: 0.15 }); }); S("chaud", a("BIS-3") + 0.45, 0.32);
  // le soir : les lampes
  S("loquet", a("SOI-1") + 0.72, 0.36); S("flamme", a("SOI-1") + 1.6, 0.18); nage(a("SOI-2") + 0.1, a("SOI-3") - 0.2, 0.98, 0.32); S("clapot", a("SOI-3") + 0.1, 0.28); S("flamme", a("SOI-3") + 0.35, 0.34);
  S("lampe-1", k.un - 0.02, 0.5, { duck: 0.12 }); S("lampe-2", k.deux - 0.02, 0.5, { duck: 0.12 }); S("lampe-3", k.trois - 0.02, 0.5, { duck: 0.12 });
  nage(a("SOI-4") + 0.1, a("SOI-5") - 0.2, 0.72, 0.36); S("interrupteur", k.poche - 0.12, 0.5, { duck: 0.2 }); trois(k.coups, 0.42, "reponse"); trois(k.coups + 0.31, 0.3); S("chaud", k.attends - 0.15, 0.4, { duck: 0.25 });
  S("flamme", a("LAM-1") + 0.1, 0.2); S("sourire", a("LAM-2") + 0.1, 0.26); S("echarpe", k.moussaillon - 0.15, 0.2);
  // le dimanche
  S("hop", k.montait - 0.04, 0.42); S("choc-bateau", k.montait + 0.58, 0.54); S("rire-1", k.montait + 0.75, 0.32); S("mouette-2", a("DIM-1") + 0.15, 0.24);
  nage(a("DIM-2") + 0.2, a("DIM-5") - 0.4, 1.2, 0.26); [a("DIM-2") + 0.05, k.chantait + 0.05, k.faux - 0.55, k.mouettes + 0.05].forEach((t, i) => S((["faux-1", "faux-2", "faux-3", "faux-1"] as const)[i], t, i === 3 ? 0.22 : 0.36, { duck: 0.3 }));
  for (const t of [k.tellement + 0.05, k.faux - 0.05, k.mouettes - 0.1]) S("ailes", t, 0.42); S("mouette-1", k.faux, 0.26); S("aile", k.allaient - 0.35, 0.5, { duck: 0.2 }); S("clapot", a("DIM-4") + 0.3, 0.3); S("clapot", k.jamais + 0.2, 0.24);
  S("tete-1", k.tourne - 0.12, 0.46, { duck: 0.2 }); S("tete-2", k.existe - 0.08, 0.5, { duck: 0.2 }); S("mouette-2", a("DIM-5") + 0.2, 0.16);
  // la question
  S("moulinet", a("DEM-1") + 0.3, 0.34); S("bouchon", a("DEM-1") + 1.35, 0.36); S("bouchon", a("DEM-2") + 0.9, 0.24); S("sourire", a("DEM-3") + 0.12, 0.42, { duck: 0.2 }); S("chaud", k.important - 0.2, 0.42, { duck: 0.25 }); S("clapot", a("DEM-4") + 0.8, 0.22); S("bouchon", a("FIN-1") + 0.55, 0.26);
  nage(a("FIN-2") + 0.1, C[1] - 0.6, 1.0, 0.24); S("echarpe", a("FIN-2") + 0.35, 0.34);
  // ------------------------------------------------------------------ La nuit de la tempête
  amb("amb-quai", [[N[0] - 0.05, 0], [N[0] + 0.25, 0.4], [a("TEM-2") - 0.1, 0.26], [a("TEM-2") + 0.6, 0]]);
  amb("amb-tempete", [[N[0] - 0.05, 0], [N[0] + 0.6, 0.24], [a("TEM-2"), 0.42], [a("TEM-3") - 0.1, 0.6], [a("TEM-4") - 0.08, 0.66], [a("TEM-4") + 0.12, 0.26], [a("TEM-5") - 0.06, 0.26], [a("TEM-5") + 0.1, 0.68], [a("TEM-6") - 0.06, 0.6], [a("TEM-6") + 0.1, 0.12], [a("TEM-7") - 0.1, 0.14], [a("TEM-7") + 0.08, 0.5], [a("TEM-8") - 0.06, 0.5], [a("TEM-8") + 0.1, 0.68], [a("TEM-9") - 0.06, 0.6], [a("TEM-9") + 0.12, 0.26], [a("TEM-10"), 0.16], [N[1] - 0.6, 0.07], [N[1], 0]]);
  amb("amb-pluie-vitre", [[a("TEM-4") - 0.08, 0], [a("TEM-4") + 0.12, 0.56], [a("TEM-5") - 0.06, 0.5], [a("TEM-5") + 0.08, 0], [a("TEM-6") - 0.06, 0], [a("TEM-6") + 0.1, 0.62], [a("TEM-7") + 0.1, 0.3], [a("TEM-8") - 0.06, 0.3], [a("TEM-8") + 0.08, 0], [a("TEM-9") - 0.06, 0], [a("TEM-9") + 0.12, 0.56], [a("TEM-10") + 0.3, 0.5], [k.eteigne, 0.26], [N[1] - 0.2, 0.1], [N[1], 0]]);
  amb("amb-chambre", [[a("TEM-6") - 0.06, 0], [a("TEM-6") + 0.1, 0.3], [a("TEM-8") - 0.06, 0.3], [a("TEM-8") + 0.05, 0], [a("TEM-10") - 0.06, 0], [a("TEM-10") + 0.2, 0.4], [N[1] - 0.3, 0.4], [N[1], 0]]);
  S("rafale-1", N[0] + 0.1, 0.44); S("echarpe", N[0] + 0.5, 0.4); S("mouette-2", N[0] + 0.7, 0.26); S("ailes", N[0] + 1.1, 0.3);
  S("couvercle", a("TEM-2") + 0.05, 0.6, { duck: 0.2 }); S("rafale-2", a("TEM-2") + 1.0, 0.36); S("tonnerre-2", a("TEM-3") + 1.15, 0.42, { duck: 0.3 }); nage(a("TEM-3") + 0.1, a("TEM-4") - 0.2, 0.74, 0.4); S("paquet", a("TEM-3") + 0.5, 0.36);
  ([1, 3, 5] as const).forEach((n, i) => S(`doigt-${n}`, a("TEM-4") + 0.02 + i * 0.69, 0.4, { duck: 0.25 }));
  S("corde", a("TEM-5") + 0.15, 0.46); S("vide", k.jauneT - 0.05, 0.5, { duck: 0.2 }); S("paquet", a("TEM-5") + 0.8, 0.3); S("interrupteur", k.lampe - 0.06, 0.54, { duck: 0.2 }); S("loquet", a("TEM-7") - 0.3, 0.4); S("rafale-1", a("TEM-7") - 0.1, 0.44);
  trois(a("TEM-7") + 0.04, 0.44, "reponse"); S("tonnerre-1", k.rien1 + 0.28, 0.5, { duck: 0.3 }); S("vide", k.rien1, 0.46, { duck: 0.2 });
  trois(a("TEM-8") + 0.02, 0.24, "reponse"); S("paquet", a("TEM-8") + 0.5, 0.42); S("vide", k.rien2, 0.44, { duck: 0.2 }); S("rafale-1", a("TEM-8") + 0.2, 0.34);
  S("rafale-2", a("TEM-9") - 0.05, 0.3); trois(a("TEM-9") + 0.05, 0.2, "reponse"); S("gresille", a("TEM-10") + 0.05, 0.4, { duck: 0.25 }); S("eteint", k.eteigne + 0.22, 0.54, { duck: 0.15 });
  return valides(c.sons);
}
