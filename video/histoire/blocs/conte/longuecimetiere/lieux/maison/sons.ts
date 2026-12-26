/**
 * Bruitages du lieu « maison » : ambiances limitées à mes trois passages (avec fondus), puis chaque geste, calé sur les mots de `coupe.ts` et sur les instants mêmes de `jeu.ts` et `lieu.ts`.
 * Aucun mot, aucune voix : la berceuse de maman est une boîte à musique (coupée au chapitre 2, entière une seule fois à la fin). La musique est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import { bornes, type Donnees } from "../../temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { QUESTION, REPONSE } from "../../commun";
import { communs, type SonCommun } from "../../sons-communs";
import { K, deb, finDe, notesFin, notesMaman, sonneries, type Seg } from "./coupe";
import { COURSES, eteint, pose, soufflees } from "./jeu";
import { vols } from "./lieu";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuecimetiere-maison/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), P = [bornes(d, "mere"), bornes(d, "fouilles"), bornes(d, "gateau")] as const, COM = communs(c, [...P]);
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return;
    c.hit(src(n), Math.max(0, t), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  const nappe = (n: Nom, t0: number, t1: number, v: number, e = 0.18, s = 0.18) => amb(n, [[t0 - 0.06, 0], [t0 + e, v], [t1 - s, v], [t1 + 0.02, 0]]);
  /** Des pas, un sur deux, de t0 à t1. */
  const marche = (sol: "bois" | "carreau", t0: number, t1: number, p: number, v: number) => { for (let i = 0, t = t0; t < t1; i++, t = t0 + i * p) S(`pas-${sol}-${i % 2 ? 2 : 1}` as Nom, t, v); };

  // ------------------------------------------------------------------ Maman : tout en trop
  const [M0, M1] = P[0]; amb("amb-dehors", [[M0 - 0.05, 0], [M0 + 0.3, 0.5], [a("MER-3") - 0.08, 0.5], [a("MER-3") + 0.1, 0]]);
  for (let i = 0; i < 7; i++) S("patte", M0 + 0.2 + i * 0.36, 0.2); for (let i = 0; i < 6; i++) S("patte", a("MER-2") + 0.15 + i * 0.42, 0.13); S("souffle-2", M0 + 0.1, 0.24); S("souffle", a("MER-2") - 0.05, 0.2);
  nappe("amb-cuisine", a("MER-3"), a("MOU-1"), 0.52, 0.1, 0.1); S("farine", a("MER-3") + 0.08, 0.58, { duck: 0.2 }); S("fouet", a("MER-3") + 0.15, 0.36, { duree: 1.05 }); for (let i = 0; i < 4; i++) S("louche", a("MER-4") + 0.12 + i * 0.37, 0.34);
  S("crepe", k.trop - 0.83, 0.5, { duck: 0.25 }); S("plop", k.trop + 0.12, 0.56, { duck: 0.2 }); S("porcelaine", k.trop + 0.3, 0.2); S("porcelaine", a("MER-5") + 0.3, 0.24);

  // ------------------------------------------------------------------ Les moufles
  nappe("amb-feu", a("MOU-1"), a("ANN-1"), 0.5, 0.12, 0.1); S("souffle-2", a("MOU-1") - 0.06, 0.24); S("aiguilles", a("MOU-1") + 0.05, 0.4, { duree: a("MOU-2") - a("MOU-1") });
  S("moufle", k.deuxP - 0.4, 0.44); S("moufle", k.deuxP + 0.12, 0.44); S("laine", k.pareilles - 0.05, 0.28); S("laine", a("MOU-3") + 0.1, 0.24); S("moufle", k.mains - 0.02, 0.5, { duck: 0.2 }); S("moufle", k.mains + 0.24, 0.3); S("souffle-2", k.casou + 0.75, 0.24);

  // ------------------------------------------------------------------ L'anniversaire
  nappe("amb-cuisine", a("ANN-1"), a("BER-1"), 0.44, 0.12, 0.12); marche("carreau", pose(d, "ANN") - 1.95, pose(d, "ANN") - 0.4, 0.36, 0.3); S("porcelaine", pose(d, "ANN"), 0.5, { duck: 0.2 }); S("bougies", soufflees(d) - 0.08, 0.5, { duck: 0.2 });
  for (let i = 0; i < 3; i++) S("patte", soufflees(d) + 0.5 + i * 0.35, 0.24); S("souffle", a("ANN-3") - 0.06, 0.18); S("porcelaine", a("ANN-3") + 0.1, 0.26); for (let i = 0; i < 2; i++) S("coupe", a("ANN-4") + 0.1 + i * 0.6, 0.44); S("frotte", a("ANN-5") + 0.02, 0.24, { duree: 0.6 });
  S("cuillere", k.cuillere - 0.02, 0.56, { duck: 0.12 }); for (let i = 0; i < 2; i++) S("frotte", a("ANN-7") + 0.05 + i * 0.75, 0.2); S("dome", k.demain - 0.05, 0.54, { duck: 0.15 }); S("dome", a("ANN-9") + 0.12, 0.34); S("souffle-2", k.plusla + 0.1, 0.24); COM.S("terre-douce", k.plusla + 0.35, 0.24, { duree: 1.9, fade: 0.7 });

  // ------------------------------------------------------------------ La berceuse, toujours coupée au même endroit
  nappe("amb-nuit", a("BER-1"), a("DIM-1"), 0.46, 0.16, 0.12); S("draps", a("BER-1") + 0.1, 0.3); COM.notes("boite", QUESTION, notesMaman(d), 0.5, { duck: 0.12 }); S("remontoir", notesMaman(d)[0] - 0.95, 0.16);
  S("souffle", k.arretait - 0.08, 0.26); S("draps", k.arretait + 0.35, 0.22); S("souffle-2", k.toi + 0.05, 0.16); S("interrupteur", eteint(d) - 0.01, 0.58, { duck: 0.12 });

  // ------------------------------------------------------------------ Les dimanches
  nappe("amb-salon", a("DIM-1"), a("DIM-7"), 0.42, 0.12, 0.12); S("laine", a("DIM-1") + 0.05, 0.34); S("papier", a("DIM-1") + 0.55, 0.32); S("joujou", a("DIM-1") + 0.25, 0.24); S("porte-ouvre", finDe(d, "DIM-1") - 0.5, 0.46); amb("amb-dehors", [[a("DIM-2") - 0.06, 0], [a("DIM-2") + 0.15, 0.48], [k.vent + 0.2, 0.36], [k.vent + 0.85, 0]]);
  for (let i = 0; i < 5; i++) S("patte", a("DIM-2") + 0.1 + i * 0.42, 0.22 - 0.03 * i); for (let i = 0; i < 4; i++) S("semelle", a("DIM-3") + 0.05 + i * 0.44, 0.58 - 0.06 * i, { duck: 0.15 }); S("laine", a("DIM-4") + 0.15, 0.24); S("souffle-2", k.vent - 0.3, 0.3); S("porte-ferme", k.vent + 0.15, 0.46, { duck: 0.25 });
  for (let i = 0; i < 4; i++) S("semelle", a("DIM-6") + 0.05 + i * 0.46, 0.4 - 0.08 * i); S("souffle", k.question - 0.08, 0.16); nappe("amb-cuisine", a("DIM-7"), a("DIM-8"), 0.34, 0.1, 0.1); S("porcelaine", a("DIM-7") + 0.25, 0.3); S("porcelaine", a("DIM-7") + 1.0, 0.2); amb("amb-nuit", [[a("DIM-8") - 0.05, 0], [a("DIM-8") + 0.2, 0.5], [M1 - 0.8, 0.44], [M1, 0]]); S("souffle-2", a("DIM-8") + 0.3, 0.3);

  // ------------------------------------------------------------------ Les fouilles : un seul souffle, trois sonneries
  const [F0, F1] = P[1], J = COURSES(d), W = sonneries(d); amb("amb-gris", [[F0 - 0.05, 0], [F0 + 0.25, 0.5], [k.toujours, 0.4], [F1 - 0.5, 0.36], [F1, 0]]);
  J.forEach((j, i) => { const v = i === 0 ? 0.4 : i >= 5 ? 0.24 : 0.36; for (let n = 0, t = Math.max(F0 + 0.03, j.t0 + 0.05); t < j.t1 - 0.05; n++, t += 0.27) S(n % 2 ? "course-2" : "course-1", t, v); });
  S("livre", k.livre, 0.58, { duck: 0.15 }); S("papier", k.livre + 0.2, 0.24); S("deroule", k.onze - 0.15, 0.5, { duck: 0.2 }); S("souffle", k.onze + 0.1, 0.18);
  (["bronze-sol", "bronze-la", "bronze-si"] as SonCommun[]).forEach((n, i) => COM.sonnerie(n, W[i][0], Math.min(W[i][1], F1), i === 2 ? 0.42 : 0.5, { duck: 0.25 }));
  S("vase", k.vase + 0.24, 0.5, { duck: 0.2 }); S("patte", k.chat - 0.4, 0.16); S("vase", k.cloche2 - 0.2, 0.36); for (let i = 0; i < 6; i++) S("tiroir", J[4].t1 - 0.12 + i * 0.16, 0.5 - 0.04 * i, { duck: 0.25 });
  vols(d).forEach((v, i) => { if (i % 4 === 0) S("vol", v.t0 - 0.02, 0.17); if (i % 5 === 0) S(v.k === 0 || v.k === 3 ? "chute-3" : v.k === 4 || v.k === 5 ? "chute-2" : "chute-1", v.t0 + v.tc, 0.24); });
  S("papier", k.lettres - 0.05, 0.42); S("papier", k.lettres + 0.3, 0.26); S("deroule", k.listes - 0.12, 0.38); S("pot", J[5].t1 + 0.08, 0.44, { duck: 0.2 }); S("souffle-2", k.pardon - 0.3, 0.18); S("genoux", J[7].t1 + 0.3, 0.52, { duck: 0.2 }); S("souffle-2", F1 - 1.1, 0.24);

  // ------------------------------------------------------------------ Vingt ans après : trois parts, la neige, la phrase entière
  const [G0, G1] = P[2], N = notesFin(d); amb("amb-cuisine", [[G0 - 0.05, 0], [G0 + 0.3, 0.4], [a("GAT-4") - 0.08, 0.36], [a("GAT-4") + 0.1, 0]]); marche("carreau", pose(d, "GAT") - 1.95, pose(d, "GAT") - 0.4, 0.36, 0.3); S("porcelaine", pose(d, "GAT"), 0.48, { duck: 0.2 }); S("souffle", a("GAT-2") - 0.05, 0.16);
  S("coupe", a("GAT-2") + 0.25, 0.42); S("coupe", k.coupe - 0.05, 0.46); S("coupe", k.parts6 - 0.1, 0.4); S("cuillere", k.trop6 - 0.08, 0.52, { duck: 0.12 });
  amb("amb-neige", [[a("GAT-4") - 0.06, 0], [a("GAT-4") + 0.2, 0.5], [a("GAT-6") - 0.05, 0.46], [a("GAT-6") + 0.1, 0.1], [a("GAT-10") + 1, 0.12], [a("GAT-10") + 4, 0.26], [G1 - 1.6, 0.26], [G1, 0]]); for (let i = 0; i < 5; i++) S("semelle", a("GAT-4") + 0.1 + i * 0.48, 0.2);
  amb("amb-hiver", [[a("GAT-6") - 0.06, 0], [a("GAT-6") + 0.15, 0.4], [a("GAT-10"), 0.42], [G1 - 1.8, 0.4], [G1, 0]]); S("remontoir", N[0] - 1.0, 0.2); COM.notes("boite", [...QUESTION, ...REPONSE], N, 0.52, { duck: 0.1 });
  S("frotte", k.ose - 0.7, 0.26, { duree: 0.8 }); S("cuillere", k.ose + 0.36, 0.4, { duck: 0.15 }); S("moufle", a("GAT-8") + 0.3, 0.2); S("souffle", a("GAT-9") - 0.05, 0.12); S("souffle-2", a("GAT-10") + 1.5, 0.16); S("souffle-2", G1 - 4.2, 0.2);
  return valides(c.sons);
}
