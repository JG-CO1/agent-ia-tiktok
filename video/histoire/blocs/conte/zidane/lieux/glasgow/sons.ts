/**
 * Bruitages du lieu « glasgow » : ambiances limitées à leurs passages (avec fondus), chaque contact calé sur la même table que l'image (`uVol`, `tCloche`, `arrets`, `tBris`,
 * `plouf`, `liasses`, `mag`). La règle du chapitre : le ballon monte et le stade s'éloigne ; dans la pupille il n'y a plus qu'un cœur ; la volée arrive sur du silence, et tout revient d'un coup.
 * `signe` est le même tintement que dans « stade98 » (le pied gauche). Aucun mot, aucune musique (posée au mixage).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import DUREES from "./durees.json";
import { arrets, liasses, ohT, plouf, tBris, tCloche, uVol } from "./jeu";
import { K } from "./outils";
import { U_NET } from "./volee";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/zidane-glasgow/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, h = chef(m, d), { c, o, w, w0, fin } = K(d), O0 = o(35), O1 = o(49), C0 = c(0);
  /** Un son, coupé (en fondu) à la fin de son passage. */
  const S = (n: Nom, t: number, vol: number, x: { duck?: number; duree?: number; fade?: number } = {}) => {
    const bord = t < O1 ? O1 : fin, dur = Math.min(x.duree ?? DUREES[n], DUREES[n], bord + 0.15 - t);
    if (dur < 0.08) return;
    h.hit(src(n), t, Math.min(vol, 0.72), { duck: x.duck ?? 0.35, duree: dur, fade: Math.max(x.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.5, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => h.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Premier instant où la table `f` atteint `v` entre a et b. */
  const quand = (f: (T: number) => number, v: number, a: number, b: number) => { for (let i = 0; i < 40; i++) { const q = (a + b) / 2; if (f(q) < v) a = q; else b = q; } return b; };
  const uv = (T: number) => uVol(d, T);

  // ================================================================ OUVERTURE : le ballon tombe, le stade retient son souffle
  const f0 = w0(48) + 0.03;
  amb("amb-stade", [[O0 - 0.05, 0], [O0 + 0.2, 0.55], [o(43) - 0.1, 0.4], [f0 - 0.35, 0.1], [f0, 0.12], [f0 + 0.3, 0.8], [O1 - 0.15, 0.7], [O1 + 0.1, 0]]);
  amb("amb-pluie", [[O0 - 0.05, 0], [O0 + 0.15, 0.7], [f0 - 0.3, 0.45], [O1 - 0.15, 0.6], [O1 + 0.1, 0]]);
  S("chute", o(43) - 1.32, 0.42, { duck: 0.25 }); S("flash-1", O0 + 0.45, 0.2); S("retenue", O0 + 0.3, 0.3); S("flash-2", O0 + 1.2, 0.16);
  S("tissu-1", o(43) + 0.03, 0.26); S("boue-1", o(43) + 0.12, 0.26); S("souffle", o(43) + 0.05, 0.24, { duree: 0.95 }); S("signe", w0(47) - 0.1, 0.4, { duck: 0.25 }); S("aspire", f0 - 1.21, 0.42, { duck: 0.25 });
  S("volee", f0 - 0.008, 0.72, { duck: 0.06 }); S("gerbe-1", f0 + 0.01, 0.46, { duck: 0.15 }); S("suspens", f0 + 0.12, 0.3); S("but", f0 + 0.3, 0.34, { duck: 0.3 });

  // ================================================================ LA VITRINE QUI FUIT
  const v1 = w(15) - 0.1, v2 = w(20) - 0.12;
  amb("amb-couloir", [[C0 - 0.05, 0], [C0 + 0.2, 0.7], [c(28) - 0.15, 0.6], [c(28) + 0.1, 0]]);
  for (let i = 0; i < 8; i++) { const t = C0 + 0.105 + i * 0.42; if (t < w(5) - 0.03) S(`toc-${(i % 3) + 1}` as Nom, t, 0.4, { duck: 0.3 }); }
  S("tissu-1", C0 + 0.02, 0.18); S("glisse-1", w(5) - 0.05, 0.4, { duck: 0.3 }); S("sourcil", w(5) + 0.12, 0.2); S("glisse-2", w(7) - 0.02, 0.4, { duck: 0.3 }); S("avale-1", w(7) + 0.05, 0.22);
  S("tinte-1", c(9) + 0.08, 0.3); S("lune", c(9) + 0.12, 0.22, { duree: 1.2 }); S("souffle", c(9) + 0.15, 0.2, { duree: 1.0 }); S("tinte-2", c(9) + 0.75, 0.16);
  S("enseigne-1", c(13) + 0.05, 0.32, { duck: 0.3 }); S("tissu-2", c(13) + 0.35, 0.22); S("parquet-1", c(13) + 0.6, 0.24); S("roulettes-1", v1, 0.46, { duck: 0.25 }); S("poussiere", v1 + 0.1, 0.26); S("perdu", w(15) + 0.12, 0.4, { duck: 0.25 }); S("soupir", w(15) + 0.55, 0.22);
  S("enseigne-2", c(18) + 0.05, 0.32, { duck: 0.3 });
  for (let i = 0; i < 6; i++) { const t = c(18) + 0.18 + i * 0.29; if (t < v2) S(i % 2 ? "parquet-2" : "parquet-1", t, 0.26 + 0.02 * i); }
  S("souffle", c(18) + 0.4, 0.18, { duree: 1.2 }); S("roulettes-2", v2, 0.5, { duck: 0.25 }); S("poussiere", v2 + 0.12, 0.26); S("perdu", w(20) + 0.14, 0.44, { duck: 0.25 }); S("parquet-1", v2 + 0.32, 0.3);
  S("soupir", c(23) + 0.12, 0.34, { duck: 0.25 }); S("coeur", c(23) + 0.35, 0.24); S("tissu-2", c(23) + 0.6, 0.16); S("tinte-2", c(23) + 0.95, 0.12);

  // ================================================================ MADRID, 2001
  amb("amb-bureau", [[c(28) - 0.05, 0], [c(28) + 0.15, 0.7], [c(34) - 0.1, 0.6], [c(34) + 0.08, 0]]);
  amb("amb-jour", [[c(34) - 0.05, 0], [c(34) + 0.12, 0.65], [c(51), 0.7], [c(57), 0.4], [c(63) - 0.1, 0.35], [c(63) + 0.1, 0]]);
  S("papier", c(28) + 0.02, 0.2); S("plume", c(28) + 0.06, 0.4, { duck: 0.25 }); S("tissu-1", c(28) + 0.3, 0.14); S("flash-1", c(28) + 0.85, 0.18); S("pose", c(34) - 0.13, 0.28);
  for (const [i, t] of [0.06, 0.24, 0.41, 0.66, 0.84].entries()) S(i % 2 ? "flash-2" : "flash-1", c(34) + t, 0.24 - 0.02 * i);
  S("tissu-2", c(34) + 0.05, 0.26); S("bravos", c(34) + 0.1, 0.22, { duree: 1.2 });
  // les liasses : une par palier de la pile, la note monte, puis tout s'emballe
  for (let i = 2, last = 0; i < 28; i++) { const t = quand((T) => liasses(d, T), i + 1, c(36), c(36) + 4); if (t < c(36) + 0.02 || t - last < 0.05) continue; last = t; S(`liasse-${Math.min(9, Math.floor(i / 3))}` as Nom, t, 0.4 - 0.004 * i, { duck: 0.3 }); }
  S("avale-2", c(36) + 1.1, 0.24); S("vacille", c(36) + 1.95, 0.34); S("clameur", c(36) + 0.8, 0.16, { duree: 1.6 }); S("sourcil", c(36) + 2.0, 0.2);
  S("billet", w(45) - 0.1, 0.42, { duck: 0.25, duree: Math.max(0.4, w(49) + 0.35 - w(45)) }); S("pose", w(49) + 0.24, 0.42, { duck: 0.25 }); S("sourcil", w(49) + 0.3, 0.24);
  for (const [i, t] of [0.05, 0.2, 0.33, 0.55, 0.74, 0.98, 1.2].entries()) S(i % 2 ? "flash-1" : "flash-2", c(51) + t, 0.24 - 0.012 * i);
  S("micros", c(51) + 0.06, 0.28); S("clameur", c(51) + 0.02, 0.2, { duree: 1.4 }); S("tissu-1", c(51) + 0.7, 0.16);
  S("flash-1", c(57) + 0.12, 0.16); S("souffle", c(57) + 0.15, 0.22, { duree: 1.2 }); S("micros", c(57) + 0.6, 0.14); S("signe", c(57) + 0.55, 0.2);
  // la salle aux coupes : lui, tout petit, et la seule place vide
  amb("amb-couloir", [[c(63) - 0.05, 0], [c(63) + 0.15, 0.6], [c(77) - 0.15, 0.55], [c(77) + 0.1, 0]]);
  S("survol", c(63) - 0.1, 0.3, { duree: 2.3, duck: 0.25 }); S("tinte-1", c(63) + 0.2, 0.28); S("tinte-2", c(63) + 0.75, 0.26); S("tinte-1", c(63) + 1.3, 0.2); S("parquet-1", c(63) + 0.95, 0.2); S("parquet-2", c(63) + 1.35, 0.2); S("lune", c(63) + 1.5, 0.18, { duree: 1.3 });
  S("tissu-2", c(71) + 0.1, 0.22); S("souffle", c(71) + 0.15, 0.2, { duree: 0.8 }); S("paume", w(76) + 0.02, 0.46, { duck: 0.2 }); S("tinte-2", w(76) + 0.12, 0.22); S("coeur", w(76) + 0.3, 0.2);

  // ================================================================ GLASGOW : la pluie, la finale
  const P = plouf(d), tc = tCloche(d);
  amb("amb-pluie", [[c(77) - 0.05, 0], [c(77) + 0.25, 0.5], [c(83), 0.75], [c(104), 0.6], [c(114), 0.55], [c(116), 0.42], [c(119), 0.28], [c(122) - 0.05, 0.2], [c(122) + 0.05, 0]]);
  amb("amb-stade", [[c(77) + 0.8, 0], [c(83) - 0.1, 0.4], [c(86), 0.55], [c(94), 0.55], [c(104), 0.7], [tc, 0.72], [c(116), 0.4], [c(119), 0.2], [c(122) - 0.05, 0.06], [c(122) + 0.05, 0]]);
  S("survol", c(77) - 0.1, 0.44, { duck: 0.2 }); S("clameur", c(77) + 1.4, 0.26, { duree: 1.6 }); S("flash-1", c(77) + 1.9, 0.14); S("flash-2", c(77) + 2.35, 0.16); S("bravos", c(77) + 1.6, 0.18, { duree: 1.6 });
  S("plouf", P - 0.01, 0.56, { duck: 0.15 }); S("gerbe-2", P + 0.02, 0.24); S("boue-1", P + 0.36, 0.3); S("clameur", c(83) + 0.1, 0.16, { duree: 1.0 });
  S("tinte-1", c(86) + 0.08, 0.3); S("lune", c(86) + 0.05, 0.22, { duree: 1.1 }); S("flash-2", c(86) + 0.4, 0.18); S("goutte-2", c(86) + 0.55, 0.22); S("goutte-1", c(86) + 0.8, 0.18);
  S("coeur", c(88) + 0.15, 0.32); S("souffle", c(88) + 0.3, 0.2, { duree: 1.1 }); S("coeur", c(88) + 1.05, 0.32); S("tissu-1", c(88) + 0.75, 0.16); S("bravos", c(88) + 0.4, 0.18, { duree: 1.7 }); S("flash-1", c(88) + 1.3, 0.16);
  S("enseigne-1", c(92) + 0.04, 0.32); S("oh", c(92) + 0.02, 0.24, { duree: 0.9 }); S("flash-2", c(92) + 0.35, 0.14); S("goutte-3", c(92) + 0.55, 0.14);
  for (let i = 0; i < 8; i++) { const t = c(94) + 0.08 + i * 0.25; if (t < c(104) - 0.05) S("montre", t, i % 2 ? 0.26 : 0.34, { duck: 0.25 }); }
  S("tissu-2", c(94) + 0.05, 0.2); S("goutte-1", c(94) + 0.75, 0.16); S("souffle", c(94) + 0.9, 0.18, { duree: 1.0 });
  S("conduite", c(104) + 0.02, 0.44, { duck: 0.25 }); S("clameur", c(104) + 0.1, 0.24, { duree: 1.7 }); S("souffle", c(104) + 0.2, 0.18, { duree: 1.0 }); S("semelle", c(104) + 0.9, 0.24);

  // ================================================================ LA CLOCHE : trois fois plus haut, et le bruit du monde s'en va
  S("boue-2", tc - 0.33, 0.34); S("frappe-cloche", tc - 0.008, 0.62, { duck: 0.12 }); S("gerbe-2", tc + 0.01, 0.34); S("helice-1", tc + 0.08, 0.42, { duck: 0.25 }); S("oh", tc + 0.35, 0.26);
  S("retenue", c(114) + 0.02, 0.32); S("tissu-1", c(114) + 0.1, 0.18); S("avale-3", c(114) + 0.3, 0.26); S("goutte-2", c(114) + 0.65, 0.2);
  S("helice-1", c(116) - 0.02, 0.46, { duck: 0.22 }); S("suspens", c(116) + 0.1, 0.18, { duree: 1.2 }); S("flash-1", c(116) + 0.5, 0.1); S("goutte-1", c(116) + 0.7, 0.14);
  S("helice-2", c(119) - 0.02, 0.46, { duck: 0.22 }); amb("amb-haut", [[c(116), 0], [c(119) + 0.2, 0.5], [c(122) - 0.05, 0.7], [c(122) + 0.12, 0.34], [c(125) - 0.1, 0.5], [c(125) + 0.6, 0]]); S("goutte-3", c(119) + 0.4, 0.14); S("tinte-2", c(119) + 0.6, 0.1);
  S("helice-3", c(122) - 0.02, 0.36, { duck: 0.22 }); S("lune", c(122) + 0.1, 0.46, { duck: 0.2 }); S("signe", c(122) + 0.42, 0.18);
  S("survol", c(125) - 0.35, 0.44, { duree: 1.7, duck: 0.2 }); S("boue-1", c(125) + 1.0, 0.24); S("souffle", c(125) + 0.85, 0.24, { duree: 1.2 }); S("goutte-1", c(125) + 1.25, 0.24);
  // le silence : la pluie très loin, un cœur, son souffle, une goutte
  amb("amb-pluie", [[c(125) + 0.3, 0], [c(125) + 1.0, 0.3], [c(130), 0.12], [c(133), 0.04], [c(135) - 0.02, 0.05], [c(135) + 0.12, 0.4], [c(143), 0.12], [c(145) - 0.05, 0.02], [w(145) + 0.06, 0.02], [c(146) + 0.1, 0.55], [c(150), 0.5], [c(156), 0.6], [c(190) - 0.12, 0.45], [c(190) + 0.08, 0]]);
  S("coeur", c(130) + 0.05, 0.4, { duck: 0.2 }); S("souffle", c(130) + 0.1, 0.26, { duck: 0.2, duree: 1.1 }); S("goutte-2", c(130) + 0.62, 0.26); S("coeur", c(130) + 0.92, 0.42, { duck: 0.2 });
  S("iris", c(133) - 0.04, 0.42, { duck: 0.2 }); S("tension", c(133) - 0.1, 0.24, { duree: 1.0 }); S("coeur", c(133) + 0.5, 0.4, { duck: 0.2 }); S("goutte-3", c(133) + 0.22, 0.2);

  // ================================================================ LA VOLÉE, VUE DE QUATRE CÔTÉS
  const t0 = w(145) + 0.07, tn = quand(uv, U_NET, c(145), c(150)), Q = ohT(d);
  amb("amb-stade", [[c(135) - 0.05, 0], [c(135) + 0.1, 0.24], [c(139), 0.16], [c(143) + 0.2, 0.05], [t0, 0.02], [tn - 0.05, 0.12], [tn + 0.25, 0.85], [c(150), 0.8], [c(156), 0.62], [c(169) - 0.1, 0.7], [c(169) + 0.3, 0.9], [c(172), 0.6], [c(179), 0.5], [c(190) - 0.12, 0.42], [c(190) + 0.08, 0]]);
  S("chute", c(139) - 1.32, 0.46, { duck: 0.22 }); S("boue-2", c(135) + 0.3, 0.3); S("tissu-1", c(135) + 0.55, 0.2); S("retenue", c(135) + 0.05, 0.24);
  S("boue-1", c(139) + 0.06, 0.34); S("signe", c(139) + 0.3, 0.42, { duck: 0.22 }); S("tissu-2", c(139) + 0.4, 0.26); S("goutte-1", c(139) + 0.75, 0.2); S("souffle", c(139) + 0.1, 0.22, { duree: 0.9 });
  S("coeur", c(143) + 0.05, 0.42, { duck: 0.18 }); S("signe", c(143) + 0.12, 0.26); S("goutte-3", c(143) + 0.45, 0.22); S("aspire", t0 - 1.22, 0.56, { duck: 0.18 });
  S("volee", t0 - 0.008, 0.72, { duck: 0.04 }); S("gerbe-1", t0 + 0.01, 0.6, { duck: 0.1 }); S("suspens", t0 + 0.06, 0.42, { duck: 0.2, duree: 1.6 });
  S("trait", tn - 0.72, 0.42, { duck: 0.15 }); S("filet-1", tn - 0.005, 0.68, { duck: 0.08 }); S("gerbe-2", tn + 0.02, 0.4); S("but-long", tn + 0.05, 0.62, { duck: 0.22 }); S("clameur", tn + 0.35, 0.26); S("boue-2", tn + 0.3, 0.2);
  S("avale-1", Q[0] + 0.02, 0.34); S("flash-1", Q[0] + 0.15, 0.22); S("avale-2", Q[1] + 0.02, 0.36); S("flash-2", Q[1] + 0.14, 0.22); S("avale-3", Q[2] + 0.02, 0.36); S("tissu-1", Q[2] + 0.1, 0.18); S("oh", Q[0], 0.26);
  S("enseigne-2", c(153) + 0.04, 0.34); S("saut", c(153) + 0.02, 0.34); S("but", c(153) - 0.1, 0.34, { duree: 2.2 }); S("flash-1", c(153) + 0.3, 0.22); S("boue-1", c(153) + 0.5, 0.3);

  // ================================================================ CASILLAS ARRÊTE TOUT
  const A = arrets(d);
  S("clameur", c(156) + 0.05, 0.28, { duree: 1.6 }); S("boue-1", c(156) + 0.15, 0.3); S("serre", c(156) + 0.35, 0.3); S("boue-2", c(156) + 0.7, 0.28); S("conduite", c(156) + 0.3, 0.26, { duree: 1.1 }); S("souffle", c(156) + 0.6, 0.18, { duree: 0.9 });
  S("tir-1", A.s1 - 0.38, 0.42, { duck: 0.2 }); S("plongeon", A.s1 - 0.32, 0.34); S("gant-1", A.s1 - 0.006, 0.62, { duck: 0.12 }); S("gerbe-2", A.s1 + 0.01, 0.26); S("oh", A.s1 + 0.05, 0.3, { duree: 1.0 });
  S("tir-2", A.s2 - 0.3, 0.4, { duck: 0.2 }); S("saut", A.s2 - 0.28, 0.3); S("gant-2", A.s2 - 0.006, 0.62, { duck: 0.12 }); S("trait", A.s2 + 0.02, 0.2); S("retenue", A.s2 + 0.1, 0.2, { duree: 0.8 });
  S("tir-1", A.s3 - 0.32, 0.42, { duck: 0.2 }); S("gant-3", A.s3 - 0.006, 0.66, { duck: 0.12 }); S("serre", A.s3 + 0.12, 0.34); S("genoux", A.s3 + 0.22, 0.26); S("bravos", A.s3 + 0.15, 0.32); S("goutte-2", A.s3 + 0.5, 0.18);
  S("sifflet", c(169) - 0.32, 0.4, { duck: 0.2 }); S("genoux", c(169) + 0.12, 0.44, { duck: 0.2 }); S("but-long", c(169) + 0.1, 0.44, { duck: 0.28, duree: 3.4 }); S("gerbe-2", c(169) + 0.2, 0.26); S("tissu-2", c(169) + 0.6, 0.2);

  // ================================================================ LA COUPE : la vitre éclate, le front contre le métal
  const B = tBris(d);
  S("roulettes-1", c(172) - 0.05, 0.24, { duree: 0.5 }); S("retenue", c(172), 0.2, { duree: 0.7 }); S("eclat", B - 0.01, 0.64, { duck: 0.12 }); S("suspens", B + 0.25, 0.3, { duree: 1.4 }); S("anses", B + 0.45, 0.42, { duck: 0.2 }); S("flash-1", B + 0.3, 0.18);
  S("confettis", c(179) - 0.02, 0.28); S("tissu-1", c(179) + 0.05, 0.22); S("front", c(179) + 0.3, 0.44, { duck: 0.2 }); S("souffle", c(179) + 0.45, 0.3, { duck: 0.25 }); S("coeur", c(179) + 0.75, 0.3); S("coeur", c(179) + 1.65, 0.26); S("bravos", c(179) + 0.3, 0.16); S("goutte-1", c(179) + 1.35, 0.18); S("flash-2", c(179) + 1.95, 0.12);

  // ================================================================ 2020 : LE MAGAZINE, LA STATUE
  amb("amb-cafe", [[c(190) - 0.05, 0], [c(190) + 0.15, 0.7], [c(214) - 0.12, 0.6], [c(214) + 0.06, 0]]);
  S("tasse", c(190) + 0.04, 0.24); S("claque", c(190) + 0.21, 0.52, { duck: 0.18 }); S("tasse", c(190) + 0.24, 0.3); S("tissu-2", c(190) + 0.7, 0.18); S("papier", c(190) + 1.35, 0.24); S("avale-2", c(190) + 1.0, 0.18);
  S("page-1", w(196) + 0.03, 0.42, { duck: 0.25 }); S("page-2", w(196) + 0.32, 0.36, { duck: 0.25 }); S("page-1", w(199) - 0.05, 0.3); S("tasse", w(199) + 0.5, 0.18); S("signe", w(199) + 0.4, 0.22); S("bravos", w(199) + 0.5, 0.1, { duree: 1.8 });
  S("sourcil", c(208) + 0.3, 0.4, { duck: 0.25 }); S("papier", c(208) + 0.05, 0.22); S("avale-3", c(208) + 0.55, 0.16); S("tasse", c(208) + 0.85, 0.16);
  amb("amb-couloir", [[c(214) - 0.02, 0], [c(214) + 0.08, 0.4], [c(220) - 0.1, 0.35], [c(220) + 0.05, 0]]);
  S("projecteur-1", c(214) + 0.02, 0.4, { duck: 0.2 }); S("or", c(214) + 0.08, 0.5, { duck: 0.18 }); S("projecteur-2", c(214) + 0.3, 0.32); S("orbite", c(214) - 0.05, 0.28);
  S("signe", c(216) + 0.08, 0.44, { duck: 0.2 }); S("orbite", c(216) + 0.1, 0.24); S("tinte-1", c(216) + 0.5, 0.24); S("tinte-2", c(216) + 0.95, 0.14);
  amb("amb-pluie", [[c(220) - 0.04, 0], [c(220) + 0.1, 0.45], [c(223) - 0.12, 0.4], [c(223) + 0.05, 0]]); amb("amb-stade", [[c(220) - 0.04, 0], [c(220) + 0.1, 0.4], [c(223) - 0.12, 0.4], [c(223) + 0.05, 0]]);
  S("semelle", c(220) + 0.05, 0.44, { duck: 0.2 }); S("signe", c(220) + 0.12, 0.34); S("boue-1", c(220) + 0.4, 0.22); S("goutte-2", c(220) + 0.65, 0.22); S("semelle", c(220) + 0.75, 0.24);

  // ================================================================ 2003 : MEILLEUR JOUEUR DU MONDE
  amb("amb-salle", [[c(223) - 0.05, 0], [c(223) + 0.1, 0.7], [c(233) - 0.1, 0.75], [c(233) + 0.08, 0]]);
  S("projecteur-1", c(223) + 0.02, 0.36); S("bravos", c(223) + 0.05, 0.36); S("tissu-1", c(223) + 0.2, 0.2); S("tinte-1", w(226) - 0.12, 0.34); S("flash-1", c(223) + 0.35, 0.2); S("flash-2", c(223) + 0.95, 0.2);
  S("confettis", w(230) - 0.1, 0.4, { duck: 0.2 }); S("or", w(230) + 0.12, 0.46, { duck: 0.2 }); S("clameur", c(228) + 0.05, 0.36); S("tissu-2", w(230) - 0.2, 0.22);
  for (const [i, t] of [0.1, 0.38, 0.72, 0.98, 1.3].entries()) S(i % 2 ? "flash-2" : "flash-1", c(228) + t, 0.22);
  // chez lui : le troisième, posé à côté des deux autres, puis l'éponge et le seau
  const a = c(233);
  amb("amb-maison", [[a - 0.04, 0], [a + 0.15, 0.7], [fin - 0.4, 0.6], [fin + 0.05, 0]]);
  S("bois", a + 0.46, 0.5, { duck: 0.2 }); S("tinte-2", a + 0.5, 0.26); S("tissu-1", a + 0.05, 0.18); S("parquet-1", a + 0.9, 0.2); S("eau", a + 1.08, 0.46, { duck: 0.2 }); S("goutte-1", a + 1.45, 0.3); S("goutte-3", a + 1.62, 0.26); S("parquet-2", a + 1.7, 0.18);
  S("frotte", a + 1.88, 0.42, { duck: 0.2 }); S("bulles", a + 1.7, 0.26); S("goutte-2", a + 2.3, 0.2); S("souffle", a + 2.1, 0.16, { duree: 1.0 }); S("tinte-1", a + 2.75, 0.18, { duree: 0.6 });
  return valides(h.sons);
}
