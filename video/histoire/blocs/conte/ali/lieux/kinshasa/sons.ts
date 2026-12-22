/**
 * Bruitages du lieu « kinshasa » : ambiances limitées à leurs passages (avec fondus), chaque coup calé sur la table des coups de `scene.ts`, l'aspiration avant
 * le premier gant, les projecteurs qui s'éteignent un à un, la chute au ralenti (le stade retient son souffle, gouttes en suspension) puis le tapis qui tremble.
 * Aucun mot, aucune musique (posée au mixage).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import { cut, type Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { bornes } from "../../temps";
import type { Frappe } from "./boxe";
import DUREES from "./durees.json";
import { FINAL, K, OUV, coupsManille, listeCorde, tKO } from "./scene";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/ali-kinshasa/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, h = chef(m, d), { c, o, w } = K(d), ko = tKO(d);
  const O1 = bornes(d, "ouverture")[1], [K0, K1] = bornes(d, "kinshasa"), [M0, M1] = bornes(d, "manille"), [S0, S1] = bornes(d, "spinks");
  const S = (n: Nom, t: number, vol: number, x: { duck?: number; duree?: number; fade?: number } = {}) => {
    const bord = t < O1 ? O1 : t < K1 ? K1 : t < M1 ? M1 : S1, dur = Math.min(x.duree ?? DUREES[n], DUREES[n], bord + 0.25 - t);
    if (dur < 0.08) return;
    h.hit(src(n), t, Math.min(vol, 0.72), { duck: x.duck ?? 0.35, duree: dur, fade: Math.max(x.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.4, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => h.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  let nb = 0;
  /** Un coup : cuir, corps ou souffle d'air ; la corde répond quand Ali est dessus. */
  const coup = (f: Frappe, t = f.t, corde = false, k = 1) => {
    const v = (f.force ?? 0.9) * k, i = nb++;
    if (f.but === "vide") return S("rate", t - 0.24, 0.3 * v);
    if (f.but === "glisse") return S("glisse", t - 0.01, 0.3 * v);
    S(f.but === "flanc" ? (i % 2 ? "corps-1" : "corps-2") : f.but === "tete" ? "tete" : (["gants-1", "gants-2", "gants-3"] as const)[i % 3], t - 0.012, 0.3 * v);
    if (corde && i % 2 === 0) S(i % 4 ? "corde" : "corde-2", t + 0.05, 0.16 * v);
  };

  // ================================================================ OUVERTURE
  const noir = o(41) + 0.25, vel = o(45);
  amb("amb-stade", [[0, 0.5], [0.95, 0.42], [1.1, 0.78], [3, 0.6], [12, 0.5], [o(35), 0.32], [o(41), 0.4], [noir + 0.9, 0.05], [vel + 0.2, 0]]);
  amb("amb-nuit", [[noir, 0], [noir + 1, 0.42], [O1 - 0.8, 0.4], [O1, 0]]);
  S("aspire", 0, 0.62, { duck: 0 }); S("masse", 0.93, 0.7, { duck: 0.1 }); S("corde", 1.0, 0.34); S("corde-vibre", 1.02, 0.26); S("oh", 1.0, 0.3);
  OUV.slice(1).forEach((f) => { if (f.t < o(41)) coup(f, f.t, true, 1.05); });
  for (const t of [4.5, 6.6, 9.1, 10.9]) S("pas-1", t, 0.2);
  S("souffle", o(6) + 0.02, 0.24, { duree: 1.2 }); S("souffle", o(28) + 0.3, 0.26); S("souffle", o(36) + 0.1, 0.22);
  S("clameur", o(21) - 0.1, 0.24); S("flash", o(15) + 0.7, 0.18); S("flash", o(21) + 0.6, 0.2); S("flash", o(21) + 1.35, 0.17);
  S("coeur", o(35) - 0.05, 0.3); S("coeur", o(36) + 0.85, 0.24);
  for (let i = 0; i < 6; i++) S(`coupe-${i + 1}` as Nom, noir + i * 0.17, 0.3 + 0.03 * i, { duck: 0.2, duree: i < 5 ? 0.7 : 1.2 });
  S("allume", cut(d, 0, 45) + 0.06, 0.4, { duck: 0.2 }); S("velo", vel + 0.3, 0.4, { duck: 0.2 });

  // ================================================================ KINSHASA
  amb("amb-stade", [[K0, 0], [K0 + 0.5, 0.52], [c(3), 0.62], [c(13) - 0.02, 0.6], [c(13) + 0.06, 0.2], [c(20) - 0.05, 0.3], [c(20) + 0.05, 0.62], [c(24), 0.42], [c(45), 0.36], [c(59), 0.5], [c(74), 0.55], [c(101), 0.4], [c(111), 0.42], [c(113), 0.62], [ko.droite, 0.7], [ko.droite + 0.12, 0.12], [ko.sol - 0.05, 0.1], [ko.sol + 0.15, 0.85], [c(129), 0.7], [c(129) + 1.2, 0.5], [c(137), 0.85], [K1 - 0.4, 0.7], [K1, 0]]);
  amb("amb-nuit", [[K0, 0], [K0 + 0.4, 0.3], [c(6), 0.16], [c(24), 0.12], [c(59), 0]]);
  S("banderole", c(3) + 0.05, 0.3); S("clameur", K0 + 0.4, 0.2);
  // tambours : au moment où les mains tombent (sin(13 T), voir `fete`)
  for (const [n, ph, v] of [["tambour-1", 0, 0.24], ["tambour-2", 2, 0.19]] as const) for (let i = 0; i < 40; i++) { const t = (Math.ceil((13 * c(6) + ph) / Math.PI) + i) * (Math.PI / 13) - ph / 13; if (t > c(6) + 0.02 && t < c(10) - 0.05) S(n, t, i % 2 ? v : v * 0.7, { duck: 0.45 }); }
  S("clameur", c(6) + 0.1, 0.22, { duree: 1.6 }); S("robe", c(10) + 0.1, 0.26); S("clameur", c(10) + 0.02, 0.28, { duree: 1.6 });
  for (let i = 0; i < 4; i++) S(i % 2 ? "marche-1" : "marche-2", c(10) + 0.12 + i * 0.37, 0.22);
  for (let i = 0; i < 2; i++) S("flash", c(10) + 0.3 + i * 0.6, 0.18);
  // « Tu te souviens du tout début ? » : le premier gant, en écho
  S("flash", c(13), 0.2); S("aspire", c(13) + 0.02, 0.4, { duree: 0.8 }); S("masse", c(13) + 0.81, 0.52, { duck: 0.2, duree: 1.3 }); S("corde", c(13) + 0.88, 0.24); S("cloche", c(20) - 0.02, 0.26, { duree: 1.6 }); S("clameur", c(20), 0.26, { duree: 1.6 });
  S("pas-1", c(24) + 0.1, 0.4); S("pas-2", c(24) + 0.95, 0.36); S("retenue", c(24) + 0.05, 0.2); S("ceinture", c(30) + 0.05, 0.36); S("souffle", c(33) - 0.1, 0.2);
  S("rate", w(41) - 0.32, 0.3); S("poings", w(41) + 0.09, 0.66, { duck: 0.15 }); S("robe", c(45) + 0.15, 0.24); S("coeur", c(45) + 0.35, 0.2);
  S("clameur", c(50) + 0.05, 0.2); S("souffle", c(50) + 0.5, 0.2);
  S("cloche", c(59) - 0.02, 0.32); S("danse", c(59) + 0.05, 0.34, { duree: Math.max(0.6, w(64) - c(59)) }); for (let i = 0; i < 4; i++) S(i % 2 ? "pas-2" : "pas-1", w(64) + i * 0.28, 0.26);
  S("corde", w(69) - 0.06, 0.42); S("corde-vibre", w(69), 0.3); S("oh", w(69) + 0.05, 0.28); S("gants-2", w(73) + 0.05, 0.16);
  listeCorde(d).forEach((f) => { if (f.t < c(111)) coup(f, f.t, f.t < c(101), f.t > c(101) ? 0.75 : 1.05); });
  S("corde-2", w(86) + 0.02, 0.44); S("corde-vibre", w(86) + 0.1, 0.3); S("souffle", c(91) + 0.9, 0.3); S("souffle", c(101) + 0.1, 0.24); S("souffle", c(109) + 0.2, 0.26, { duree: 1 });
  S("clameur", c(91) + 0.1, 0.22); S("coeur", c(101) + 0.5, 0.2);
  S("carton", c(111) + 0.05, 0.38); S("cloche", c(111) + 0.12, 0.36);
  // Ali sort des cordes : gauche, droite
  FINAL(d).slice(0, 3).forEach((f) => coup(f, f.t, false, 1.2)); S("corde-vibre", w(115) + 0.1, 0.34); for (let i = 0; i < 3; i++) S("pas-2", w(115) + 0.18 + i * 0.22, 0.26); S("clameur", w(115), 0.28, { duree: 1.8 });
  S("rate", ko.droite - 0.3, 0.34); S("droite", ko.droite - 0.015, 0.72, { duck: 0 });
  S("retenue", ko.droite + 0.25, 0.42, { duck: 0.1 }); S("sueur", ko.droite + 0.12, 0.4, { duck: 0.1 }); S("coeur", ko.part + 0.05, 0.34, { duck: 0.1 });
  S("chute", ko.sol - 0.01, 0.72, { duck: 0 }); S("toile", ko.sol + 0.04, 0.5, { duck: 0.1 }); S("corde-vibre", ko.sol + 0.06, 0.34); S("clameur-longue", ko.sol + 0.12, 0.52, { duck: 0.35, duree: 3.4, fade: 1 });
  S("souffle", c(129) + 0.25, 0.24); S("coeur", w(131), 0.2);
  S("ceinture", c(137) + 0.1, 0.4); S("eclat", w(139) + 0.1, 0.26); S("clameur-longue", c(137) - 0.05, 0.5, { duree: K1 - c(137) + 0.2, fade: 0.5 }); S("bravos", c(137) + 0.1, 0.26, { duree: K1 - c(137) }); S("confettis", c(137) + 0.3, 0.2); for (let i = 0; i < 4; i++) S("flash", c(137) + 0.3 + i * 0.43, 0.18);

  // ================================================================ MANILLE
  amb("amb-manille", [[M0, 0], [M0 + 0.4, 0.62], [c(148), 0.45], [c(156), 0.72], [c(168), 0.4], [c(170), 0.36], [w(179) - 0.1, 0.3], [w(179) + 0.3, 0.5], [c(180), 0.16], [c(187), 0.62], [c(190), 0.5], [c(201), 0.22], [M1 - 0.5, 0.14], [M1, 0]]);
  S("cloche", M0 + 0.12, 0.22); S("souffle", c(148) + 0.3, 0.28); S("coeur", c(148) + 1.1, 0.24);
  coupsManille(d).forEach((f) => coup(f, f.t, false, 1.1)); S("clameur", c(156), 0.3, { duree: 1.6 }); S("allume", c(161) + 0.03, 0.3, { duree: 1 }); S("cloche", c(161) + 0.06, 0.32);
  S("souffle", c(168) - 0.1, 0.4); S("souffle", c(170) + 0.4, 0.34); S("tabouret", c(170) + 0.05, 0.3); S("seau", c(170) + 0.9, 0.22);
  S("serviette", w(179) - 0.26, 0.42); S("retenue", w(179) - 0.3, 0.26); S("cloche", w(179) + 0.12, 0.3); S("oreille", c(180) + 0.02, 0.44, { duck: 0.2 });
  S("tabouret", c(187) + 0.02, 0.3); S("clameur", c(187) + 0.15, 0.34); S("souffle", c(187) + 0.5, 0.26); S("tabouret", w(194), 0.36); S("pas-1", w(194) + 0.3, 0.3); S("souffle", w(196), 0.36); S("souffle", c(201) + 0.4, 0.3); S("coeur", w(207), 0.34, { duck: 0.15 });

  // ================================================================ 1978
  amb("amb-velours", [[S0, 0], [S0 + 0.3, 0.6], [c(212) - 0.05, 0.6], [c(212) + 0.15, 0]]);
  S("allume", S0 + 0.05, 0.28, { duree: 1.5 }); S("ceinture", S0 + 0.35, 0.22);
  amb("amb-usa", [[c(212) - 0.1, 0], [c(212) + 0.25, 0.5], [c(219) - 0.05, 0.42], [c(219) + 0.1, 0.8], [c(226) - 0.1, 0.66], [c(226) + 0.15, 0.12], [c(236) - 0.2, 0.2], [c(236) + 0.2, 0.85], [S1 - 1.4, 0.7], [S1, 0]]);
  S("oh", c(212) + 0.05, 0.34); S("clameur", w(214), 0.24); S("flash", w(214) + 0.2, 0.2); S("souffle", w(216), 0.2);
  S("clameur-longue", c(219) + 0.02, 0.42, { duree: c(226) - c(219), fade: 0.4 }); S("bravos", c(219) + 0.15, 0.3, { duree: c(226) - c(219) - 0.2 }); for (let i = 0; i < 4; i++) S("flash", w(221) + i * 0.36, 0.2); S("confettis", c(219) + 0.3, 0.2, { duree: 1.5 });
  const t3 = w(234) - 0.1;
  S("allume", w(226) - 0.02, 0.38, { duree: 1.6 }); S("allume", w(230) - 0.02, 0.4, { duree: 1.6 }); S("allume", t3 - 0.6, 0.42, { duree: 1.8 }); S("rate", t3 - 0.5, 0.18); S("ceinture", t3 + 0.22, 0.46); S("eclat", t3 + 0.3, 0.4, { duree: 1.6 });
  S("clameur-longue", c(236) + 0.05, 0.42, { duree: S1 - c(236) - 0.05, fade: 1.3 }); S("bravos", c(236) + 0.3, 0.3, { duree: S1 - c(236) - 0.4, fade: 1.2 }); S("ceinture", c(236) + 0.4, 0.3); S("confettis", c(236) + 0.5, 0.2); for (let i = 0; i < 5; i++) S("flash", c(236) + 0.35 + i * 0.5, 0.17);
  return valides(h.sons);
}
