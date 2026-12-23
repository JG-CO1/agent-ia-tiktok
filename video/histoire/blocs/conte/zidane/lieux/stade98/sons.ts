/**
 * Bruitages du lieu « stade98 » : ambiances limitées à leurs passages (avec fondus), chaque contact calé sur la même table que l'image (`uOuv`, `uFin1`, `uFin2`, `tir3`),
 * l'air qui monte puis le silence avant la première tête (on n'entend que son souffle), et un seul signe sonore pour les deux fils rouges : `signe` (la tête, le pied gauche).
 * Aucun mot, aucune musique (posée au mixage).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import DUREES from "./durees.json";
import { choc3, tir1, tir3 } from "./jeu";
import { K } from "./outils";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/zidane-stade98/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, h = chef(m, d), { c, o, w, w0 } = K(d), F1 = o(35), F2 = o(54), G0 = c(0), G1 = K(d).c(268) + 2.26;
  /** Un son, coupé (en fondu) à la fin de son passage. */
  const S = (n: Nom, t: number, vol: number, x: { duck?: number; duree?: number; fade?: number } = {}) => {
    const bord = t < F1 ? F1 : t < F2 ? F2 : G1, dur = Math.min(x.duree ?? DUREES[n], DUREES[n], bord + 0.2 - t);
    if (dur < 0.08) return;
    h.hit(src(n), t, Math.min(vol, 0.72), { duck: x.duck ?? 0.35, duree: dur, fade: Math.max(x.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.5, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => h.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  const serie = (n: Nom[], t0: number, t1: number, pas: number, v: number, duck = 0.4) => { for (let i = 0, t = t0; t < t1; i++, t += pas) S(n[i % n.length], t, v * (i % 2 ? 0.85 : 1), { duck }); };

  // ================================================================ OUVERTURE
  const t1 = w0(32), t2 = w0(33) + 0.04;
  // la tête suspendue : le stade très loin, un cœur, des gouttes
  amb("amb-stade", [[0, 0.16], [o(8) - 0.05, 0.2], [o(8) + 0.1, 0.42], [o(20) - 0.05, 0.4], [o(20) + 0.2, 0.75], [o(27), 0.55], [t1 - 0.25, 0.16], [t1 + 0.33, 0.8], [F1 - 0.3, 0.75], [F1 + 0.1, 0]]);
  S("survol", 0.02, 0.4, { duck: 0.2, duree: 1.4 }); S("gouttes", 0.15, 0.34, { duck: 0.3 }); S("coeur", 0.35, 0.36); S("coeur", 1.65, 0.34); S("souffle-court", 1.0, 0.2); S("signe", w0(7) - 0.12, 0.42, { duck: 0.25 });
  S("semelle", o(8) + 0.05, 0.4); S("signe", w0(10) - 0.12, 0.4, { duck: 0.25 }); S("semelle", w0(11) + 0.1, 0.22);
  S("tissu", o(12) + 0.05, 0.22); S("tape", w0(12) + 0.02, 0.2);
  S("survol", o(20) - 0.15, 0.36, { duree: 1.8 }); S("clameur", o(20), 0.26, { duree: 1.5 }); S("flash", o(20) + 0.6, 0.18);
  S("herbe-1", o(27) + 0.05, 0.3); S("herbe-2", o(27) + 0.3, 0.3); S("aspire", t1 - 1.21, 0.42, { duck: 0.25 });
  S("tete-1", t1 - 0.01, 0.68, { duck: 0.08 }); S("filet-1", t1 + 0.32, 0.5, { duck: 0.15 }); S("but", t1 + 0.38, 0.42, { duck: 0.35, duree: 1.4 }); S("plongeon", t1 - 0.05, 0.26, { duree: 0.8 });
  S("reception", t1 + 0.4, 0.26); S("tete-2", t2 - 0.01, 0.7, { duck: 0.08 }); S("filet-2", t2 + 0.27, 0.52, { duck: 0.15 }); S("but", t2 + 0.33, 0.5, { duck: 0.3 });
  // « Ce mec »
  amb("amb-stade", [[o(49) - 0.05, 0.3], [o(49) + 0.2, 0.6], [w0(52), 0.6], [F2 - 0.3, 0.8], [F2 + 0.1, 0]]);
  S("crampons-1", o(49) + 0.05, 0.22); S("herbe-1", w0(52) + 0.02, 0.3); S("herbe-2", w0(52) + 0.3, 0.3); S("tissu", w0(52) + 0.05, 0.26); S("clameur", w0(53) - 0.45, 0.36, { duree: 1.6 }); S("flash", w0(53), 0.2); S("flash", w0(53) + 0.4, 0.18);

  // ================================================================ TURIN
  amb("amb-pluie", [[G0 - 0.05, 0], [G0 + 0.25, 0.7], [c(13) - 0.1, 0.6], [c(13) + 0.2, 0]]);
  serie(["boue-1", "boue-2"], G0 + 0.1, c(7) - 0.1, 0.3, 0.32); S("halete", G0 + 0.15, 0.4, { duck: 0.45 }); S("sifflet", G0 + 0.05, 0.16, { duree: 0.9 }); S("souffle-court", c(4) + 0.3, 0.28);
  S("mains-herbe", c(7) - 0.02, 0.46); S("halete", c(7) + 0.15, 0.46, { duck: 0.45 }); S("coeur", w(9), 0.26); S("coeur", w(11) + 0.1, 0.24); S("boue-2", w(13) - 0.6, 0.3); S("tissu", w(13) - 0.7, 0.24);
  amb("amb-rue", [[c(13) - 0.05, 0], [c(13) + 0.2, 0.42], [c(37) - 0.15, 0.36], [c(37), 0]]);
  S("alu", c(13) + 0.3, 0.2); S("tape", w(20) - 0.05, 0.26); S("alu", c(20) + 0.35, 0.16); S("passe-1", c(21) + 0.2, 0.16); S("tape", c(21) + 0.98, 0.42); S("tissu", c(21) + 0.5, 0.24); S("souffle", w(29) - 0.1, 0.26, { duree: 2 }); S("tape", c(30) + 0.25, 0.22); S("passe-3", c(30) + 0.9, 0.12);
  // « Alors joue » : jongles, puis les deux coupes
  amb("amb-stade", [[c(37) - 0.05, 0], [c(37) + 0.05, 0.4], [c(40) - 0.03, 0.42], [c(40) + 0.1, 0.85], [c(44) - 0.35, 0.7], [c(44) + 0.05, 0]]);
  for (let i = 0; i < 4; i++) { const t = c(37) - 0.12 + 0.38 * i; if (t > c(37) && t < c(40) - 0.05) S(i % 2 ? "jongle-1" : "jongle-2", t, 0.5, { duck: 0.6 }); }
  S("argent-1", w(40) + 0.05, 0.46, { duck: 0.45 }); S("argent-2", w(41) + 0.15, 0.46, { duck: 0.45 }); S("but", c(40) - 0.02, 0.36, { duree: c(44) - c(40), fade: 0.4 }); S("confettis", c(40) + 0.02, 0.34); S("flash", c(40) + 0.5, 0.18);

  // ================================================================ LA PLACETTE
  amb("amb-nuit", [[c(44) - 0.05, 0], [c(44) + 0.2, 0.8], [c(87) - 0.25, 0.7], [c(87), 0]]);
  S("clocher", c(44) + 0.05, 0.44, { duck: 0.45 }); S("assiettes", w(51), 0.2, { duree: 1.6 });
  const T0 = c(44) + 0.15; for (let i = 0, t = T0; t < c(79) - 0.1; i++, t += 0.74) if (t > c(44) + 0.9) S((["passe-1", "passe-2", "passe-3"] as const)[i % 3], t, t > c(52) && t < c(63) ? 0.2 : 0.42, { duck: 0.5 });
  S("porte", c(52) + 0.02, 0.44); serie(["crampons-1", "crampons-2"], c(52) + 0.35, w(57), 0.46, 0.13); S("assiettes", c(52) + 0.3, 0.24); S("retenue", w(62) - 0.1, 0.14); S("tape", w(77) + 0.1, 0.18);
  S("herbe-1", w(65) + 0.4, 0.16); S("tissu", c(63) + 0.2, 0.18); S("souffle-court", c(79) + 0.2, 0.2); S("souffle-court", c(85) + 0.1, 0.2); S("passe-2", c(79) + 0.75, 0.22); S("passe-1", c(85) + 0.3, 0.2);

  // ================================================================ L'ÉTÉ 98
  amb("amb-rue", [[c(87) - 0.05, 0], [c(87) + 0.25, 0.7], [c(99) - 0.2, 0.62], [c(99), 0]]);
  S("survol", c(87) - 0.05, 0.3); S("fanions", c(87) + 0.2, 0.36); S("fanions", c(92) - 0.1, 0.3); S("klaxon-2", c(87) + 1.0, 0.12); S("tele", c(92) + 0.35, 0.36, { duck: 0.5, duree: c(99) - c(92) - 0.3 }); S("oh", w(92) + 0.5, 0.2, { duree: 0.9 });
  amb("amb-tunnel", [[c(99) - 0.05, 0], [c(99) + 0.1, 0.8], [c(105) - 0.1, 0.7], [c(105), 0]]);
  serie(["crampons-1", "crampons-2"], c(99) + 0.12, w(103) - 0.35, 0.36, 0.42); S("crampons-1", w(103) - 0.2, 0.32); S("crampons-2", w(103) + 0.1, 0.32); S("tissu", w(103) - 0.25, 0.24); S("coeur", c(104), 0.2);
  amb("amb-stade", [[c(105) - 0.02, 0], [c(105) + 0.08, 0.5], [c(111), 0.6], [c(113) - 0.05, 0.3], [c(113), 0]]);
  S("sifflet-double", c(105) + 0.05, 0.44, { duck: 0.4 }); S("tissu", c(105) + 0.35, 0.24); S("carton", w(109) - 0.95, 0.52, { duck: 0.3 }); S("oh", w(109) - 0.75, 0.46, { duck: 0.4 }); S("retenue", w(111), 0.24);
  amb("amb-tunnel", [[c(113) - 0.05, 0], [c(113) + 0.06, 0.85], [c(116) - 0.05, 0.9], [c(116) + 0.05, 0]]);
  serie(["crampons-2", "crampons-1"], c(113) + 0.08, c(116) - 0.05, 0.27, 0.42); S("clameur", w(115) - 0.1, 0.24, { duree: 1 });

  // ================================================================ LA FINALE
  const B = w(154) + 0.04, N1 = w(155) + 0.06, B2 = w(169) + 0.03, N2 = w(170) + 0.02, P = tir3(d), N3 = choc3(d).t;
  amb("amb-stade", [[c(116) - 0.05, 0.1], [c(116) + 0.4, 0.55], [c(126), 0.95], [c(129), 0.7], [c(138), 0.62], [c(144) - 0.05, 0.6], [c(152) - 0.1, 0.1], [B, 0.03], [N1, 0.05], [N1 + 0.2, 0.95], [c(161), 0.7], [B2 - 0.5, 0.45], [B2 - 0.05, 0.2], [N2 + 0.1, 0.95], [c(172) - 0.1, 0.8], [c(172), 0]]);
  S("survol", c(116) - 0.05, 0.42, { duck: 0.45 }); for (let i = 0; i < 3; i++) S("rampe", c(116) + 0.1 + 0.62 * i, 0.26 + 0.03 * i, { duree: 1.6 }); S("survol", c(123) - 0.9, 0.28, { duree: 1.8 }); S("frappe-2", c(126) - 0.25, 0.12);
  S("clameur", c(126) - 0.05, 0.48, { duck: 0.4 }); S("fanions", c(126) + 0.15, 0.26); S("bravos", c(126) + 0.1, 0.22, { duree: 1.6 }); S("flash", c(126) + 0.7, 0.18); S("flash", c(129) + 0.6, 0.18); S("flash", c(132) + 0.8, 0.16);
  S("coeur", c(129) + 0.4, 0.22); S("coeur", c(132) + 0.3, 0.22); S("tissu", c(132) + 1.0, 0.14);
  S("tableau", c(138) + 0.05, 0.42); S("sifflet", c(140) - 0.05, 0.34, { duree: 1.2 }); serie(["herbe-1", "herbe-2"], c(140) + 0.05, c(141) - 0.05, 0.26, 0.34);
  // le corner : la frappe, l'air qui monte, puis plus rien que son souffle… la tête
  S("frappe-corner", tir1(d) - 0.01, 0.58, { duck: 0.25 }); S("survol", tir1(d) + 0.08, 0.22, { duree: 1.6 });
  S("herbe-1", c(144) + 0.1, 0.28); S("herbe-2", c(144) + 0.42, 0.28); S("saut", w(148) - 0.1, 0.42, { duck: 0.4 }); S("eteint", c(144) + 0.25, 0.3, { duree: 1.9, fade: 0.7 });
  S("aspire", c(152) - 1.0, 0.46, { duck: 0.25 }); S("souffle-court", c(152) + 0.12, 0.42, { duck: 0.15 }); S("signe", c(152) + 0.1, 0.24, { duck: 0.2, duree: 1 });
  S("tete-lente", B - 0.012, 0.72, { duck: 0 }); S("gouttes", B + 0.08, 0.36, { duck: 0.15, duree: 1.6 });
  S("filet-1", N1 - 0.01, 0.6, { duck: 0.05 }); S("plongeon", N1 - 0.45, 0.24, { duree: 1 }); S("but-long", N1 + 0.05, 0.66, { duck: 0.3, duree: 3.0, fade: 0.9 }); S("tableau", w(155) + 0.75, 0.34); S("bravos", N1 + 0.4, 0.22, { duree: 1.8 });
  // encore un corner
  serie(["herbe-2", "herbe-1"], c(161) + 0.12, c(164) - 0.2, 0.24, 0.32); S("sifflet", c(161), 0.2, { duree: 0.8 }); S("frappe-1", B2 - 1.51, 0.44, { duck: 0.35 }); S("herbe-1", B2 - 0.95, 0.24); S("saut", B2 - 0.42, 0.36);
  S("aspire", B2 - 1.21, 0.36, { duck: 0.3 }); S("signe", w(167), 0.24, { duck: 0.25, duree: 1.2 }); S("tete-1", B2 - 0.01, 0.7, { duck: 0.05 }); S("filet-2", N2 - 0.01, 0.6, { duck: 0.1 }); S("but-long", N2 + 0.05, 0.6, { duck: 0.3, duree: 1.5, fade: 0.6 }); S("plongeon", B2 + 0.2, 0.22, { duree: 0.9 }); S("reception", B2 + 0.4, 0.3);
  // devant les micros
  amb("amb-tunnel", [[c(172) - 0.05, 0], [c(172) + 0.12, 0.85], [c(187) - 0.1, 0.7], [c(187) + 0.03, 0]]);
  S("micros", c(172) + 0.05, 0.36); S("flash", c(172) + 0.5, 0.2); S("flash", c(172) + 1.0, 0.16); S("front", w(180) + 0.03, 0.44, { duck: 0.35 }); S("signe", w(180) + 0.06, 0.34, { duck: 0.25 }); S("micros", w(183), 0.16); S("souffle-court", w(186) + 0.1, 0.18);
  amb("amb-stade", [[c(187) - 0.05, 0], [c(187) + 0.1, 0.8], [c(194), 0.6], [P - 0.4, 0.45], [N3 + 0.1, 0.95], [c(204), 0.9], [c(216) - 0.1, 0.75], [c(216) + 0.1, 0]]);
  S("but", c(187) - 0.02, 0.34, { duree: 2.2 }); S("tape", c(187) + 0.35, 0.3); S("tape", c(187) + 0.95, 0.24); S("bravos", c(187) + 0.3, 0.2, { duree: 2.2 }); S("clameur", w(192), 0.26, { duree: 0.9 });

  // ================================================================ CHAMPIONS
  S("course", c(194) + 0.05, 0.34, { duree: Math.max(0.4, P - c(194) - 0.1) }); S("conduite", c(194) + 0.02, 0.24, { duree: Math.max(0.4, P - c(194) - 0.45) });
  S("frappe-1", P - 0.01, 0.62, { duck: 0.2 }); S("plongeon", P + 0.1, 0.26, { duree: 0.9 }); S("filet-3", N3 - 0.01, 0.56, { duck: 0.15 }); S("but-long", N3 + 0.05, 0.6, { duck: 0.32, duree: c(204) - N3, fade: 0.6 }); S("tableau", c(201) + 0.05, 0.4); S("confettis", c(201) + 0.1, 0.3);
  S("sifflet-double", c(204) - 0.35, 0.26); S("but-long", c(204) - 0.02, 0.58, { duck: 0.35, duree: 5.4, fade: 1.6 }); S("or", w(207) - 0.1, 0.5, { duck: 0.35 }); S("confettis", c(204) + 0.05, 0.44); S("confettis", c(211) - 0.2, 0.36); S("bravos", c(204) + 0.6, 0.28); for (let i = 0; i < 5; i++) S("flash", c(204) + 0.35 + i * 0.52, 0.18);
  S("argent-2", c(211) + 0.1, 0.2); S("coeur", c(211) + 0.5, 0.18);
  amb("amb-rue", [[c(216) - 0.05, 0], [c(216) + 0.15, 0.7], [c(224) - 0.2, 0.7], [c(224), 0]]);
  S("clameur", c(216) - 0.02, 0.46, { duck: 0.45, duree: 2.6 }); S("klaxon-1", c(216) + 0.25, 0.26); S("klaxon-2", c(216) + 1.3, 0.2); S("fanions", c(216) + 0.4, 0.26); S("bravos", c(216) + 0.2, 0.26, { duree: 2.4 }); S("confettis", c(216) + 0.6, 0.28);

  // ================================================================ LES COPAINS
  const M = w(235) + 0.12;
  amb("amb-stade", [[c(224) - 0.05, 0.8], [c(224) + 0.3, 0.7], [c(224) + 1.8, 0.12], [c(234) - 0.1, 0.04], [c(234), 0]]);
  S("eteint", c(224) + 0.2, 0.5, { duck: 0.35 }); S("argent-1", c(224) + 0.85, 0.24); S("coeur", c(224) + 1.35, 0.32); S("coeur", c(224) + 2.1, 0.26, { duree: 0.5 }); S("tissu", c(224) + 0.4, 0.18);
  amb("amb-vide", [[c(234) - 0.4, 0], [c(234) + 0.05, 0.9], [c(253) - 0.3, 0.8], [c(253), 0]]);
  S("metamorphose", M - 0.55, 0.52, { duck: 0.25 }); S("alu", M + 0.75, 0.2); serie(["herbe-1", "herbe-2"], c(238) + 0.1, c(238) + 1.2, 0.2, 0.2); S("alu", c(238) + 0.45, 0.3); S("passe-3", w(241), 0.12); S("bravos-salle", c(238) + 0.25, 0.14, { duree: 1.4 });
  S("mains-herbe", c(245) + 0.05, 0.26); S("alu", w(248) - 0.05, 0.34); S("souffle", c(245) + 0.6, 0.18); S("coeur", w(251), 0.2); S("signe", w(252) - 0.1, 0.16, { duree: 1.4 });

  // ================================================================ LE BALLON D'OR, 2000
  S("rideau", c(253) - 0.05, 0.36); S("bravos-salle", c(253) + 0.15, 0.42, { duck: 0.4, duree: c(260) - c(253) - 0.1, fade: 0.4 }); S("or", c(253) + 0.85, 0.46, { duck: 0.35, duree: 1.5 }); S("flash", c(253) + 0.4, 0.22); S("flash", c(253) + 0.95, 0.2); S("flash", c(253) + 1.6, 0.18); S("crampons-1", c(253) + 0.1, 0.1);
  amb("amb-stade", [[c(260) - 0.05, 0], [c(260) + 0.08, 0.7], [c(268) - 0.1, 0.7], [c(268) + 0.1, 0.95], [G1 - 0.8, 0.75], [G1, 0]]);
  S("conduite", c(260) + 0.02, 0.44, { duck: 0.5 }); S("course", c(260) + 0.05, 0.3, { duree: 2.1 }); S("herbe-1", c(260) + 2.3, 0.26); S("herbe-2", c(260) + 2.6, 0.26); S("clameur", w(263), 0.3, { duree: 2 }); S("souffle-court", c(260) + 1.2, 0.2);
  S("argent-1", c(268) + 0.35, 0.46, { duck: 0.4 }); S("but-long", c(268) - 0.04, 0.58, { duck: 0.35, duree: G1 - c(268), fade: 0.9 }); S("confettis", c(268) + 0.02, 0.42); S("bravos", c(268) + 0.3, 0.26, { duree: 1.7 }); S("flash", c(268) + 0.5, 0.18); S("flash", c(268) + 1.1, 0.18);
  return valides(h.sons);
}
