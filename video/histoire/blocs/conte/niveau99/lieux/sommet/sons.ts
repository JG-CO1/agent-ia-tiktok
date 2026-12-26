/**
 * Bruitages du lieu « sommet » : cinq ambiances limitées à ses passages (avec fondus), puis chaque geste, calé sur les instants nommés de `coupe.ts` (jamais une seconde en dur).
 * Aucun mot, aucune musique (posée au mixage). La fin est presque silencieuse : on entend l'air, l'étoffe, et la bille. Les Shorts 3 et 4 reprendront la même fonction.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { v2, video, type Donnees } from "../../commun";
import { H, K, deb } from "./coupe";
import { DUREES_COMBAT, remplace, silence, sonsDuel, srcCombat } from "./duel-sons";
import { sonsDonnee } from "../sons-v2";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/niveau99-sommet/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees; if (video(d) !== "film") return []; // le Short n°1 ne monte pas jusqu'ici
  const c = chef(m, d), k = K(d), duo = v2(d), a = (s: Parameters<typeof deb>[1]) => deb(d, s), A = a("POR-1"), Z = H.bornes(d, "AUB-4")[1];
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    if (t < A - 0.05 || t > Z - 0.1 || (duo && remplace(d, t))) return; const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], Z + 0.25 - t); if (dur < 0.08) return; // rien ne déborde sur le lieu suivant
    c.hit(src(n), t, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const muet = (t: number) => duo && (remplace(d, t) || (t > silence(d)[0] && t < silence(d)[1])); // le combat a son propre vent, et un vrai silence
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (muet(t) || t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  const pas = (n: number, t0: number, dt: number, v: number, g: "pas" | "lourd" = "pas") => { for (let i = 0; i < n; i++) S(`${g}-${1 + (i % 2)}` as Nom, t0 + i * dt, v, { duck: g === "lourd" ? 0.28 : 0.35 }); };
  if (duo) sonsDonnee(d, c);
  if (duo) sonsDuel(d, (n, t, vol, o = {}) => { const dur = Math.min(o.duree ?? DUREES_COMBAT[n], DUREES_COMBAT[n]); if (dur > 0.05) c.hit(srcCombat(n), t, vol, { duck: o.duck ?? 0.35, duree: dur, fade: o.fade ?? 0 }); });
  // ------------------------------------------------------------------ Les ambiances
  amb("amb-palier", [[A - 0.1, 0], [A + 0.25, 0.5], [k.pousse, 0.44], [k.porte + 0.4, 0]]);
  amb("amb-chambre", [[k.pousse + 0.1, 0], [k.porte + 0.3, 0.5], [k.pret - 0.3, 0.42], [k.ne - 0.1, 0.3], [k.ouvre, 0.42], [k.javais, 0.4], [k.coup, 0.3], [k.fini - 0.05, 0.22], [k.fini + 0.1, 0], [k.fini + 0.9, 0], [k.frere, 0.4], [k.derriere, 0.42], [k.ouverte + 0.3, 0.24], [k.n60, 0]]);
  amb("amb-monde", [[k.ouverte - 0.2, 0], [k.bako + 0.4, 0.46], [k.zero - 0.3, 0.4], [k.zero0 + 0.5, 0.24], [k.dit, 0.12], [k.lou + 0.4, 0.1], [k.pleure, 0.24], [k.rendu, 0.26], [k.dedans2 + 0.2, 0.18], [a("LIT-2") - 0.05, 0]]);
  amb("amb-soir", [[a("LIT-2") - 0.15, 0], [a("LIT-2") + 0.3, 0.5], [k.pret2 - 0.2, 0.36], [a("AUB-1") - 0.1, 0.36], [a("AUB-1") + 0.25, 0]]);
  amb("amb-aube", [[a("AUB-1") - 0.15, 0], [a("AUB-1") + 0.7, 0.5], [k.reviendra, 0.54], [k.ca, 0.44], [Z - 0.5, 0.4], [Z + 0.1, 0]]);
  // ------------------------------------------------------------------ La dernière porte
  pas(4, A + 0.1, 0.34, 0.36); S("tissu", k.trois - 0.7, 0.28); S("grelots", k.trois - 0.3, 0.22, { duree: 1.4 }); S("tissu", k.pourquoi - 0.1, 0.26);
  S("porte", k.pousse + 0.06, 0.6, { duck: 0.25 }); pas(5, k.pousse + 0.7, 0.32, 0.36); S("rideau", k.porte + 0.2, 0.3);
  S("plancher", k.manteau + 0.35, 0.34); S("tissu-2", k.manteau + 0.5, 0.3); S("fuite", k.rouge - 0.1, 0.3, { duck: 0.3 }); S("papier", k.rouge + 0.5, 0.2);
  S("leve", k.leve - 0.14, 0.62, { duck: 0.22 }); S("sommier", k.leve - 0.05, 0.42); S("plancher-2", k.leve + 0.7, 0.32); pas(4, k.approche + 0.2, 0.46, 0.52, "lourd");
  S("serre-poing", k.serre - 0.06, 0.5, { duck: 0.25 }); pas(2, k.serre + 0.42, 0.44, 0.42, "lourd"); S("penche", k.etlui + 0.05, 0.5, { duck: 0.25 }); S("fuite", k.tendu - 0.3, 0.3, { duck: 0.3 }); S("plancher", k.tendu + 0.1, 0.26);
  // ------------------------------------------------------------------ « Né prêt. »
  S("tissu", k.repondu - 0.65, 0.34); S("tremble", k.repondu + 0.1, 0.22); S("toc", k.ne + 0.09, 0.62, { duck: 0.1 }); S("couleur", k.ne + 0.2, 0.44, { duck: 0.25 });
  // ------------------------------------------------------------------ La bille
  S("genou", k.ouvre - 0.1, 0.56, { duck: 0.25 }); S("tissu", k.main - 0.35, 0.28); S("ouvre", k.main - 0.08, 0.56, { duck: 0.22 }); S("respire", k.brillait - 0.15, 0.46, { duck: 0.3, duree: 5.6 }); S("tissu", a("BIL-2") + 0.4, 0.22); S("respire", k.soirs - 0.6, 0.3, { duck: 0.3, duree: 5 });
  S("tissu", k.jaune - 0.75, 0.3); S("couleur-2", k.jaune - 0.05, 0.36, { duck: 0.28 }); S("penche", k.peur, 0.34); S("tremble", k.peur + 0.4, 0.26); S("respire", a("BIL-6") - 0.1, 0.44, { duck: 0.3, duree: 2 });
  S("projette", k.dernier + 0.4, 0.54, { duck: 0.22 }); S("tissu-2", k.cetaitmoi + 0.85, 0.34); S("tremble", k.autre + 0.1, 0.4); S("souffle", k.toucher + 0.15, 0.3);
  // ------------------------------------------------------------------ Quatre-vingt-dix-sept niveaux dans les bras
  S("arme", k.fini - 3.38, 0.6, { duck: 0.18 }); S("serre-poing", k.javais + 0.3, 0.46); S("tissu", k.javais + 0.1, 0.32); S("plancher-2", k.coup - 0.5, 0.34); S("arret", k.fini - 0.1, 0.62, { duck: 0.12 }); S("papier", k.fini + 0.35, 0.3); S("tremble", k.maissi + 0.2, 0.3); S("respire", k.casse - 0.2, 0.32, { duck: 0.3, duree: 2.6 });
  S("retombe", k.frere + 0.2, 0.5, { duck: 0.25 }); S("souffle", k.part - 0.2, 0.32); S("tissu", k.part + 0.35, 0.26); S("tissu", k.regarde - 0.1, 0.26); S("serre", k.perdu + 0.2, 0.2);
  S("tissu", k.echq - 0.25, 0.32); S("tissu-2", k.sais - 0.7, 0.32); S("serre", k.sais - 0.12, 0.4, { duck: 0.25 }); S("papier", k.fait + 0.1, 0.36); S("rideau", k.fait + 0.6, 0.26); S("papier", k.savait + 0.4, 0.28); S("souffle", k.prenom + 0.1, 0.26);
  S("genou", k.monstre + 0.1, 0.34); S("tissu", k.dixans - 0.4, 0.24);
  // ------------------------------------------------------------------ Il donne
  S("tissu", k.jouvre - 0.05, 0.3); S("grelots", k.mamain - 0.1, 0.24, { duree: 1.6 }); S("donne", k.donne + 0.05, 0.52, { duck: 0.22 }); S("recoit", k.monte - 0.04, 0.54, { duck: 0.22 }); S("roule-haut", k.a98 - 0.55, 0.4); S("roule-bas", k.b98 - 1.0, 0.42); S("tissu-2", k.descendu - 0.5, 0.26); S("respire", k.premiere, 0.32, { duck: 0.3, duree: 3 });
  // ------------------------------------------------------------------ Toute la rue
  S("porte-grande", k.ouverte - 0.82, 0.6, { duck: 0.2 }); S("tissu", k.derriere + 0.4, 0.28); pas(5, k.ouverte + 0.35, 0.44, 0.48, "lourd"); pas(4, k.g40 + 0.1, 0.4, 0.34, "lourd"); S("petits", k.g60 - 0.2, 0.44); S("petits-2", k.voisine - 0.3, 0.5); S("petits", k.rue - 0.1, 0.46); S("plancher", k.boulanger, 0.26);
  S("lucioles", k.chacun + 0.2, 0.54, { duck: 0.28 }); S("donne", k.chacun + 0.3, 0.4, { duck: 0.3 }); S("donne", k.une + 0.2, 0.34, { duck: 0.3 }); S("recoit", k.une + 0.9, 0.34);
  for (const [n, t] of [["cran-90", k.n90], ["cran-60", k.n60], ["cran-30", k.n30], ["cran-10", k.n10]] as const) { S("roule-long", t - 0.2, 0.38); S(n, t + 0.06, 0.58, { duck: 0.2 }); } S("lucioles", k.n30 + 0.2, 0.36, { duck: 0.3, duree: 3.4 }); S("tissu-2", k.n60 + 0.2, 0.28); S("tissu-2", k.chaque + 0.4, 0.26);
  // ------------------------------------------------------------------ Lou
  S("zero", k.zero - 0.05, 0.56, { duck: 0.22 }); S("souffle", k.fatigue - 0.1, 0.32); S("tissu", k.serree - 0.3, 0.32); S("serre", k.serree, 0.46, { duck: 0.25 }); S("souffle", k.dit + 0.35, 0.3);
  S("etiquette", k.lou - 0.08, 0.46, { duck: 0.25 }); S("craie", k.finLou + 0.05, 0.42, { duck: 0.3 }); S("sanglot", k.finLou + 0.75, 0.36, { duck: 0.3 }); S("sanglot", k.pleure + 0.5, 0.4, { duck: 0.3 }); S("tremble", k.pleure + 0.2, 0.26); pas(4, a("LOU-4") + 0.15, 0.48, 0.24, "lourd"); S("main", k.cette + 0.62, 0.56, { duck: 0.22 }); S("tissu-2", k.cette - 0.05, 0.3); S("sanglot", k.savait2 + 0.6, 0.28, { duck: 0.3 });
  // ------------------------------------------------------------------ Dans la bille
  S("tissu", k.rendu - 0.4, 0.28); S("rend", k.rendu + 0.05, 0.5, { duck: 0.25 }); S("respire", k.bille2, 0.34, { duck: 0.3, duree: 3 }); S("plonge", a("LIT-2") - 1.42, 0.52, { duck: 0.22 });
  S("grelots", a("LIT-2") + 0.4, 0.36, { duck: 0.3 }); S("berceau", a("LIT-2") + 0.9, 0.34); S("tissu", a("LIT-2") + 1.7, 0.2); S("pas-1", k.enfant - 0.7, 0.18); S("pas-2", k.enfant - 0.35, 0.2); S("tissu", a("LIT-3") + 0.1, 0.28); S("berceau", a("LIT-3") + 0.6, 0.34); S("grelots", k.yeux, 0.24);
  S("tissu", k.tend + 0.15, 0.24); S("toc-petit", k.contre + 0.03, 0.44, { duck: 0.2 }); S("rend", k.contre + 0.1, 0.3, { duck: 0.3 }); S("respire", k.pret2 - 0.2, 0.3, { duck: 0.3, duree: 3.4 });
  // ------------------------------------------------------------------ L'aube
  S("couleur", k.monfrere + 0.15, 0.44, { duck: 0.28 }); S("rideau", k.monfrere + 0.6, 0.3); S("tissu", k.garde + 0.15, 0.32); S("respire", k.garde2 - 0.3, 0.4, { duck: 0.3, duree: 4.4 }); S("rideau", k.reviendra + 0.3, 0.38); S("tissu-2", k.beau + 0.3, 0.24); S("souffle", k.ca + 0.4, 0.28); S("rideau", k.ca + 0.7, 0.32);
  return valides(c.sons);
}
