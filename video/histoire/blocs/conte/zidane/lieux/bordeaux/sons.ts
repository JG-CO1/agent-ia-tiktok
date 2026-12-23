/**
 * Bruitages du lieu « bordeaux » : ambiances limitées à leurs passages (avec fondus), chaque touche de balle, chaque frappe et chaque filet calés sur les instants
 * de `cles` ; le vestiaire s'éloigne quand on s'approche de lui ; pendant le lob le stade se tait, il n'explose qu'au filet. Aucun mot, aucune musique (posée au mixage).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import DUREES from "./durees.json";
import { PER, cles } from "./jeu";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/zidane-bordeaux/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, h = chef(m, d), q = cles(d), { c, w, fin } = q;
  // les frontières des lieux : un son ne déborde jamais (ou presque) chez le voisin
  const bords = [c(21), c(31), c(60), c(70), c(141), c(176), c(192), c(211), c(221), fin];
  const S = (n: Nom, t: number, vol: number, x: { duck?: number; duree?: number; fade?: number } = {}) => {
    const bord = bords.find((b) => t < b - 0.02) ?? fin, dur = Math.min(x.duree ?? DUREES[n], DUREES[n], bord + 0.2 - t); if (dur < 0.08) return;
    h.hit(src(n), t, Math.min(vol, 0.72), { duck: x.duck ?? 0.35, duree: dur, fade: Math.max(x.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.4, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => h.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  const touches = (t0: number, t1: number, per: number, vol: number) => { for (let t = t0, i = 0; t < t1; t += per, i++) S(`touche-${(i % 3) + 1}` as Nom, t, vol * (i % 2 ? 0.85 : 1)); };

  // ================================================================ 1992
  amb("amb-jour", [[c(0), 0], [c(0) + 0.5, 0.5], [c(5) - 0.3, 0.75], [c(12), 0.62], [w(20), 0.7], [c(21) - 0.2, 0.55], [c(21) + 0.1, 0]]);
  S("vent-long", c(0) + 0.02, 0.42); S("banderole", c(0) + 0.5, 0.18); S("clameur", c(4) - 0.4, 0.24); touches(c(4) + 0.1, c(5) - 0.1, 0.42, 0.34); S("course", c(4), 0.26);
  S("course", c(5) + 0.35, 0.34); touches(c(5) + 0.5, c(5) + 1.5, 0.36, 0.34); S("vent-ballon", q.passe - 0.25, 0.36); S("oh", q.passe + 0.02, 0.36); S("banderole", c(5) + 1.3, 0.2); S("rire-2", w(11) + 0.2, 0.26); S("bravos", w(11) + 0.05, 0.22, { duree: 0.9 });
  S("semelle", q.roul - 0.02, 0.42); S("semelle", q.roul + 0.3, 0.38); S("vent-ballon", q.roul + 0.02, 0.26); S("plongeon", q.roul + 0.2, 0.2, { duree: 0.6 }); S("oh", q.roul + 0.25, 0.28, { duree: 0.7 });
  S("frappe-1", q.cf - 0.01, 0.6); S("vent-ballon", q.cf + 0.05, 0.42); S("retenue", q.cf - 0.1, 0.24, { duree: 0.8 }); S("saut", q.cf + 0.2, 0.2); S("filet", q.cfN - 0.01, 0.58); S("clameur", q.cfN + 0.04, 0.36, { duree: 1.1 });
  S("frappe-2", q.vo - 0.01, 0.6); S("filet", q.voN - 0.01, 0.6); S("plongeon", q.vo + 0.1, 0.32); S("clameur", q.voN + 0.03, 0.5, { duree: 0.9 }); S("souffle", c(19), 0.2);

  // ================================================================ LES CAMÉRAS, PUIS LE VESTIAIRE
  amb("amb-presse", [[c(21) - 0.05, 0], [c(21) + 0.15, 0.55], [c(28), 0.4], [c(31) - 0.05, 0.4], [c(31) + 0.05, 0]]);
  S("moteur-camera", c(21) + 0.05, 0.3); S("declic-1", c(21) + 0.2, 0.3); S("flash", c(21) + 0.22, 0.24); S("declic-2", c(21) + 0.62, 0.28); S("larsen", w(24) + 0.25, 0.22); S("grince", w(25) + 0.2, 0.24); S("tapote", c(28) - 0.45, 0.3);
  S("baillement", c(28) + 0.05, 0.36); S("tic", c(28) + 0.2, 0.26); S("tic", c(28) + 0.6, 0.26); S("declic-1", w(30) + 0.1, 0.28); S("flash", w(30) + 0.12, 0.22); S("tapote", w(30) + 0.35, 0.24); S("grince", c(28) + 0.75, 0.2);
  amb("amb-vestiaire", [[c(31) - 0.1, 0], [c(31) + 0.05, 0.95], [c(44) - 0.2, 0.85], [w(48), 0.5], [c(49) + 0.2, 0.26], [c(52), 0.16], [c(56) - 0.1, 0.16], [c(56) + 0.1, 0.4], [c(60) - 0.15, 0.34], [c(60) + 0.05, 0]]);
  S("casier", c(31) + 0.02, 0.5); S("rires", c(31) + 0.1, 0.4); S("eclabousse", c(31) + 0.12, 0.42); S("course-salle", c(31) + 0.2, 0.34); S("claque-serviette", w(35) + 0.05, 0.46); S("chaussure", w(35) + 0.45, 0.36); S("mousse", c(31) + 0.6, 0.2);
  S("serviette", c(36) + 0.05, 0.34); S("claque-serviette", w(38) + 0.02, 0.5); S("banc", w(38) + 0.35, 0.36); S("chaussure", w(39) + 0.05, 0.4); S("rires", w(39) + 0.1, 0.42); S("course-salle", w(41), 0.36); S("banc", w(43) + 0.05, 0.4); S("casier", w(43) + 0.2, 0.38); S("rire-1", w(43) + 0.4, 0.3);
  S("serviette", c(44) + 0.1, 0.3); S("rire-2", c(44) + 0.3, 0.3); S("vent-ballon", w(45) + 0.2, 0.2); S("claque-serviette", w(45) + 0.55, 0.32); S("course-salle", w(48) - 0.3, 0.22);
  // le talon : on n'entend plus que lui
  for (let n = Math.ceil(c(36) / PER); n * PER < c(60) - 0.02; n++) { const t = n * PER, pres = t < c(44) ? 0.2 : t < c(49) ? 0.3 : t < c(52) ? 0.46 : t < c(56) ? 0.64 : 0.26; S(`talon-${(((n % 4) + 4) % 4) + 1}` as Nom, t - 0.005, pres, { duck: t >= c(49) && t < c(56) ? 0.12 : 0.35 }); }
  S("souffle", c(49) + 0.6, 0.18); S("mousse", w(51), 0.18); S("rire-1", w(51) + 0.35, 0.12); S("eclabousse", c(52) + 0.1, 0.12); S("coeur", w(55), 0.2);
  S("rires", c(56) + 0.1, 0.18); S("marche-rue", c(56) + 0.02, 0.16); S("serviette", w(59) + 0.3, 0.44); S("souffle", w(59) + 0.55, 0.2);
  amb("amb-nuit", [[c(60) - 0.05, 0], [c(60) + 0.15, 0.75], [c(66), 0.6], [c(70) - 0.4, 0.4], [c(70), 0]]);
  S("aiguilles", c(60) + 0.05, 0.36); S("grince", c(60) + 0.3, 0.2); S("aiguilles", c(66) - 0.05, 0.24, { duree: 1 }); S("soupir-seul", w(69) - 0.15, 0.4); for (let i = 0; i < 6; i++) S("tic", c(60) + 0.1 + i * 0.5, 0.16);
  for (let n = Math.ceil(c(60) / PER); n * PER < c(70) - 0.05; n++) S(`talon-${(((n % 4) + 4) % 4) + 1}` as Nom, n * PER - 0.005, n * PER < c(66) ? 0.42 : 0.28);

  // ================================================================ 1994
  amb("amb-bleus", [[c(70) - 0.05, 0], [c(70) + 0.25, 0.75], [c(73), 0.5], [c(80), 0.62], [c(88) - 0.1, 0.6], [c(88) + 0.1, 0.38], [c(97), 0.42], [c(109), 0.7], [c(116), 0.8], [c(120), 0.45], [c(123), 0.7], [c(126), 0.62], [c(136), 0.8], [c(141) - 0.1, 0.5], [c(141) + 0.1, 0]]);
  S("banderole", c(70) + 0.02, 0.42); S("clameur", c(70) + 0.1, 0.32); S("lacet", w(72) + 0.35, 0.36); S("lacet", w(72) + 0.95, 0.34); S("banc", w(72) + 0.7, 0.2);
  S("genou", c(73) + 0.05, 0.4); S("souffle", w(76), 0.3); S("coeur", w(76) + 0.35, 0.3); S("coeur", w(79) - 0.05, 0.3); S("genou", w(79) - 0.1, 0.3, { duree: 0.6 });
  S("bravos", c(80) + 0.05, 0.3, { duree: 1.8 }); S("rire-2", w(82), 0.26); S("clameur", w(85), 0.28); S("banderole", w(85) + 0.2, 0.26); S("rire-1", w(87), 0.26);
  S("racle", c(88) + 0.15, 0.32); S("marche-rue", c(88) + 0.05, 0.2, { duree: 0.9 }); S("racle", w(92), 0.28); S("plaque", q.deux - 0.01, 0.56); S("crochet", q.deux + 0.05, 0.34); S("soupir", q.deux + 0.1, 0.42); S("grince", w(96) + 0.1, 0.16);
  S("marche", c(97) + 0.05, 0.34); S("souffle", w(98) + 0.1, 0.24); S("marche", c(99) + 0.1, 0.32); S("oh", w(98), 0.22); S("souffle", w(101) + 0.1, 0.22); S("coeur", w(102) + 0.02, 0.26); S("serviette", w(103) - 0.05, 0.22); S("banderole", w(103), 0.14);
  S("epaule", q.main - 0.01, 0.52); S("epaule", q.main + 0.3, 0.36); S("banc", q.leve + 0.02, 0.3); S("coeur", q.leve + 0.15, 0.3); S("bravos", w(108) - 0.05, 0.28, { duree: 0.7 });
  S("panneau", c(109) + 0.02, 0.34); S("course", c(109) + 0.05, 0.42); S("course", c(109) + 1.08, 0.42); S("clameur", w(110), 0.4); S("souffle", w(112) + 0.2, 0.22); S("bouton", w(115) - 0.1, 0.24);
  S("bouton", c(116) + 0.06, 0.46); S("chrono", c(116) + 0.1, 0.46); S("clameur", c(116) + 0.05, 0.36, { duree: 1.1 }); S("bouton", w(118) + 0.35, 0.44); S("confettis", c(116) + 0.1, 0.18, { duree: 1 });
  S("plaque", q.egal - 0.01, 0.56); S("crochet", q.egal + 0.06, 0.32); S("clameur-longue", q.egal + 0.03, 0.5, { duree: c(123) - q.egal + 0.2 }); S("banc", q.egal + 0.55, 0.28); S("rire-1", q.egal + 0.3, 0.26);
  S("rires", c(123) + 0.05, 0.26); S("bravos", c(123) + 0.05, 0.26, { duree: 1 }); S("confettis", c(123) + 0.1, 0.16, { duree: 0.9 }); S("rire-1", w(125) - 0.05, 0.2);
  S("vent-ballon", c(126) + 0.0, 0.34); S("saut", q.tete - 0.42, 0.34); S("retenue", c(126), 0.24, { duree: 0.6 }); S("tete", q.tete - 0.01, 0.62); S("halo", q.tete - 0.12, 0.34); S("filet", q.teteN, 0.42); S("clameur", q.teteN + 0.02, 0.4, { duree: 0.5 });
  S("semelle", q.gauche - 0.82, 0.32); S("halo", w(133), 0.3); S("course", c(130), 0.26, { duree: 0.5 }); S("souffle", w(134), 0.2); S("frappe-3", q.gauche - 0.01, 0.68); S("vent-ballon", q.gauche + 0.04, 0.36); S("filet", q.gaucheN, 0.5); S("clameur", q.gaucheN + 0.02, 0.46, { duree: 0.5 });
  S("clameur-longue", c(136) - 0.02, 0.38, { duree: 1.7, fade: 0.8 }); S("rires", c(136) + 0.15, 0.26); S("halo", w(138) - 0.1, 0.36); S("halo", w(139) + 0.0, 0.38); S("confettis", c(136) + 0.1, 0.16); S("rire-1", w(140) + 0.1, 0.24);

  // ================================================================ L'EUROPE, ET LE LOB
  amb("amb-europe", [[c(141) - 0.05, 0], [c(141) + 0.2, 0.2], [q.lampes + 0.4, 0.36], [c(145), 0.8], [c(153), 0.62], [c(160), 0.4], [c(164), 0.26], [q.tir - 0.05, 0.2], [q.tir + 0.15, 0.04], [q.filet - 0.05, 0.03], [q.filet + 0.2, 0.9], [c(176) - 0.05, 0.7], [c(176) + 0.05, 0]]);
  for (let i = 0; i < 4; i++) S(`lampes-${i + 1}` as Nom, q.lampes + i * 0.13 - 0.005, 0.5 - 0.03 * i); S("vent-long", c(141), 0.2, { duree: 0.9 });
  S("clameur-longue", c(145), 0.36, { duree: 1.6 }); touches(c(145) + 0.12, c(149) - 0.1, 0.4, 0.36); S("course", c(145) + 0.02, 0.34); S("course", c(145) + 0.95, 0.32); S("banderole", w(148), 0.2);
  S("marche", c(149) + 0.02, 0.4); S("marche", c(149) + 0.2, 0.28); S("coeur", w(151), 0.26); S("oh", w(152), 0.26); S("vent-long", c(149), 0.18, { duree: 1.3 });
  S("souffle", c(153) + 0.05, 0.24); S("trait", w(155) - 0.12, 0.42); S("vent-ballon", w(155), 0.26); S("retenue", w(157), 0.28); S("coeur", w(159), 0.28); touches(c(153) + 0.3, c(160) - 0.2, 0.55, 0.2);
  S("souffle", c(160) + 0.15, 0.24); S("oh", w(162), 0.24); S("marche", c(160) + 0.05, 0.2); S("coeur", w(161), 0.28); S("coeur", w(163), 0.3);
  S("course", c(164), 0.4, { duree: 0.5 }); S("halo", q.tir - 0.36, 0.34, { duck: 0.15 }); S("retenue", q.tir - 0.5, 0.36, { duck: 0.15 }); S("frappe-lob", q.tir - 0.015, 0.72, { duck: 0 });
  S("siffle-lob", q.tir + 0.02, 0.46, { duck: 0.1 }); S("coeur", q.tir + 0.75, 0.32, { duck: 0.1 }); S("coeur", q.tir + 1.5, 0.36, { duck: 0.1 }); S("souffle", q.tir + 1.9, 0.22, { duck: 0.15 }); S("course", q.tir + 1.75, 0.3, { duree: 0.7 });
  S("filet", q.filet - 0.01, 0.7, { duck: 0 }); S("frappe-2", q.filet + 0.02, 0.24); S("clameur-longue", q.filet + 0.06, 0.66, { duck: 0.2, duree: c(176) - q.filet + 0.2, fade: 0.25 }); S("bravos", q.filet + 0.15, 0.36);

  // ================================================================ MILAN
  amb("amb-europe", [[c(176) - 0.05, 0], [c(176) + 0.1, 0.55], [c(181), 0.4], [c(186), 0.62], [c(190), 0.8], [c(192) - 0.1, 0.5], [c(192) + 0.05, 0]]);
  S("marche", c(176) + 0.02, 0.46); S("marche", c(176) + 0.16, 0.36); S("vent-long", c(176), 0.24, { duree: 1.3 }); S("coeur", w(178), 0.34); S("coeur", w(180) - 0.2, 0.32); S("oh", w(178) + 0.2, 0.24);
  S("racle", c(181) + 0.02, 0.32); S("plaque", q.milan2 - 0.01, 0.6); S("crochet", q.milan2 + 0.06, 0.34); S("soupir", q.milan2 + 0.1, 0.44); S("grince", w(184), 0.18); S("soupir-seul", w(185), 0.24); S("vent-long", w(184), 0.14, { duree: 1 });
  q.trois.forEach((t, i) => { S(`frappe-${i + 1}` as Nom, t - 0.43, 0.56); S("filet", t - 0.01, 0.6); S("vent-ballon", t - 0.38, 0.26); }); S("clameur-longue", q.trois[2] + 0.02, 0.56, { duree: 1.8 }); S("course", c(186), 0.26); S("oh", q.trois[0], 0.2);
  S("saut", q.trois3 + 0.3, 0.28); S("confettis", c(190) + 0.05, 0.3); S("rire-1", q.trois3 + 0.25, 0.28); S("bravos", q.trois3 + 0.1, 0.34);

  // ================================================================ LA FINALE
  amb("amb-europe", [[c(192) - 0.05, 0], [c(192) + 0.1, 0.24], [c(197), 0.4], [c(201) - 0.1, 0.36], [c(201) + 0.3, 0.14], [q.vu, 0.16], [q.vu + 0.4, 0.55], [c(211) - 0.1, 0.4], [c(211) + 0.05, 0]]);
  S("soupir", c(192) + 0.05, 0.34); S("coupe", c(192) + 0.42, 0.4); S("marche", c(192) + 0.1, 0.24); S("souffle", w(193) + 0.5, 0.24); S("confettis", c(192) + 0.2, 0.14); S("coupe", w(196), 0.24);
  S("clameur", c(197) + 0.02, 0.3); S("confettis", c(197) + 0.05, 0.26); S("coupe", w(199), 0.32); S("bravos", c(197) + 0.1, 0.22, { duree: 1.3 }); S("soupir-seul", w(200) + 0.05, 0.26);
  S("marche", c(201) + 0.05, 0.34); S("coeur", w(204), 0.28); S("retenue", q.vu - 0.75, 0.26); S("vent-ballon", q.vu - 0.02, 0.3); S("flash", q.vu + 0.15, 0.24); S("bravos", q.vu + 0.2, 0.46); S("clameur", q.vu + 0.35, 0.34); S("rire-2", q.vu + 0.6, 0.2);

  // ================================================================ 1996
  amb("amb-rue", [[c(211) - 0.05, 0], [c(211) + 0.1, 0.8], [c(221) - 0.2, 0.7], [c(221) + 0.02, 0]]);
  S("voiture", q.arret - 1.5, 0.56); S("valise", c(211) + 0.12, 0.26); S("souffle", q.arret + 0.05, 0.14); S("portiere", q.arret + 0.42, 0.44); S("marche-rue", c(214) - 0.35, 0.3);
  S("portiere", c(214) - 0.12, 0.3); S("soie", c(214) + 0.02, 0.56); S("serviette", w(217), 0.2); S("marche-rue", c(214) + 0.1, 0.18); S("soie", q.prend, 0.3, { duree: 0.6 }); S("rire-1", w(220) + 0.05, 0.28); S("souffle", w(217) - 0.2, 0.16);
  amb("amb-cabine", [[c(221) - 0.05, 0], [c(221) + 0.1, 0.8], [q.dos, 0.55], [fin - 0.7, 0.5], [fin, 0]]);
  S("piece", c(221) + 0.02, 0.4); S("cadran-1", c(221) + 0.3, 0.34); S("cadran-2", c(221) + 0.75, 0.3); S("chuchote-1", w(223) - 0.05, 0.5); S("chuchote-2", w(227) + 0.0, 0.46); S("grince", c(221) + 0.1, 0.18);
  S("serviette", q.dos - 0.12, 0.3); S("marche-rue", q.dos - 0.1, 0.24, { duree: 0.7 }); S("combine", q.dos + 0.55, 0.3); S("rire-1", q.dos + 1.05, 0.36); S("halo", q.dos + 1.3, 0.22); S("combine", fin - 0.75, 0.34);
  return valides(h.sons);
}
