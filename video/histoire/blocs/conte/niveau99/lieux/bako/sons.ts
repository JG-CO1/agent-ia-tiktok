/**
 * Bruitages du lieu « bako » : cinq ambiances limitées à ses passages (avec fondus), puis chaque geste, calé sur les instants nommés de `coupe.ts` (jamais une seconde en dur).
 * Aucun mot, aucune musique (posée au mixage). Le Short n°2 reprendra la même fonction : tout est dit en repères.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { v2, type Donnees } from "../../commun";
import { H, K, deb } from "./coupe";
import { lache } from "./sol";
import DUREES from "./durees.json";
import { DUREES_COMBAT, remplace, silence, sonsDuel, srcCombat } from "./duel-sons";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/niveau99-bako/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Parameters<typeof deb>[1]) => deb(d, s), A = a("TOU-1"), Z = H.bornes(d, "PEU-7")[1];
  const duo = v2(d), [m0, m1] = duo ? silence(d) : [0, 0], coupe = (t: number) => (duo && t > m0 - 0.12 && t < m1 ? Math.max(0, (m0 - t) / 0.12) : 1); // version 2 : le combat a ses bruitages, et un vrai silence
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    if (t < A - 0.05 || t > Z - 0.1 || (duo && remplace(d, t))) return; const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], Z + 0.25 - t); if (dur < 0.08) return; // rien ne déborde sur le lieu suivant
    c.hit(src(n), t, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t) * coupe(t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  const pas = (n: number, t0: number, dt: number, v: number, g: "pas" | "gros" = "pas") => { for (let i = 0; i < n; i++) S(`${g}-${1 + (i % 2)}` as Nom, t0 + i * dt, v, { duck: g === "gros" ? 0.28 : 0.35 }); };
  // ------------------------------------------------------------------ La tour
  amb("amb-pied", [[A - 0.05, 0], [A + 0.2, 0.6], [a("TOU-2") - 0.05, 0.5], [a("TOU-2") + 0.12, 0]]); S("recul", A + 0.3, 0.42); pas(3, A + 0.08, 0.36, 0.3);
  amb("amb-halle", [[a("TOU-2") - 0.05, 0], [a("TOU-2") + 0.15, 0.5], [a("COU-1"), 0.42], [k.frere - 0.1, 0.42], [k.frere + 0.25, 0]]);
  pas(2, a("TOU-2") + 0.12, 0.34, 0.3); pas(3, k.linteau - 0.98, 0.4, 0.4, "gros"); S("linteau", k.linteau - 0.01, 0.6, { duck: 0.18 }); pas(5, k.linteau + 0.46, 0.44, 0.46, "gros"); S("tissu", k.neuf - 0.4, 0.34); S("tissu-2", k.envoient + 0.1, 0.24);
  // ------------------------------------------------------------------ Les coups : le poing s'arrête, l'air continue
  S("arme", k.coup1 - 0.38, 0.5); S("canon", k.coup1 - 0.01, 0.62, { duck: 0.14 }); S("glisse", k.coup1 + 0.12, 0.34); S("vol", k.vole - 0.12, 0.5, { duck: 0.25 }); S("mur", k.mur + 0.03, 0.6, { duck: 0.18 });
  S("tissu", k.releve + 0.05, 0.3); pas(3, k.releve + 0.62, 0.27, 0.36); S("arme", k.coup2 - 0.26, 0.5); S("canon-2", k.bouffee + 0.08, 0.62, { duck: 0.14 }); S("accroche", k.bouffee + 0.14, 0.4);
  S("ralenti", k.frere - 0.06, 0.58, { duck: 0.18 }); amb("amb-lent", [[k.frere, 0], [k.frere + 0.4, 0.56], [k.regarde - 0.3, 0.5], [k.regarde + 0.1, 0]]); S("bleu", k.frere + 0.4, 0.5, { duck: 0.25 }); S("bleu-2", k.entendu + 0.2, 0.36, { duck: 0.3 }); S("reprise", k.regarde - 0.62, 0.44, { duck: 0.3 });
  amb("amb-halle", [[k.regarde - 0.15, 0], [k.regarde + 0.2, 0.44], [a("COM-4") - 0.05, 0.42], [a("COM-4") + 0.1, 0]]); S("gratte", k.regarde + 0.3, 0.36); S("gratte", k.perdu + 0.25, 0.26);
  // ------------------------------------------------------------------ Il se cogne partout
  pas(3, k.bosses - 0.98, 0.42, 0.4, "gros"); S("lanterne", k.bosses, 0.6, { duck: 0.2 }); pas(2, k.bosses + 0.44, 0.44, 0.36, "gros"); pas(2, k.cogne - 0.62, 0.42, 0.4, "gros"); S("tabouret", k.cogne + 0.02, 0.6, { duck: 0.2 }); pas(2, k.cogne + 0.46, 0.44, 0.42, "gros"); S("pilier", k.fichait - 0.01, 0.62, { duck: 0.18 });
  S("tissu", k.compris - 0.1, 0.26); S("gratte", k.compris + 0.25, 0.24); S("bille", k.donne - 0.3, 0.46, { duck: 0.25 }); S("eclat", k.chuteMot + 0.1, 0.48, { duck: 0.22 });
  // ------------------------------------------------------------------ Le bord
  amb("amb-vide", [[a("COM-4") - 0.05, 0], [a("COM-4") + 0.15, 0.56], [a("COM-5"), 0.42], [k.tape - 0.1, 0.4], [k.ouvre + 0.3, 0.56], [k.comprenait, 0.5], [a("CHU-4"), 0.52], [k.quelquun, 0.4], [a("PEU-1") - 0.05, 0.34], [a("PEU-1") + 0.3, 0]]);
  S("gros-1", a("COM-4") + 0.08, 0.4); S("cailloux", a("COM-4") + 0.5, 0.46, { duck: 0.25 }); S("tissu-2", a("COM-4") + 0.9, 0.3); S("tissu", k.tomber - 0.2, 0.26);
  pas(7, a("COM-5") + 0.05, 0.2, 0.42); S("glisse", k.bord + 0.1, 0.3); S("fissure", a("COM-6") + 0.15, 0.5, { duck: 0.22 }); S("fissure-2", k.fissure + 0.2, 0.46, { duck: 0.25 }); S("cailloux-2", a("COM-6") + 0.45, 0.36);
  S("tissu", k.vasy - 0.1, 0.3); S("tissu", k.fort - 0.05, 0.28); pas(5, k.charge + 0.12, 0.33, 0.52, "gros"); S("arme", k.tape - 0.6, 0.54);
  // ------------------------------------------------------------------ Le sol
  S("glisse", k.tape - 0.28, 0.5, { duck: 0.25 }); S("tape", k.tape - 0.01, 0.62, { duck: 0.1 }); S("fissure-2", k.tape + 0.3, 0.5); S("fissure", k.ouvre - 0.55, 0.5); S("ouvre", k.ouvre - 0.02, 0.62, { duck: 0.14 }); S("chaine", k.ouvre + 0.07, 0.42); S("dalle", k.ouvre + 0.4, 0.42); S("dalle-2", k.ouvre + 0.85, 0.4);
  S("fissure-2", k.yeux + 0.1, 0.32); S("cailloux", k.yeux + 0.3, 0.32); S("fissure-2", lache(d) - 0.3, 0.5); S("lache", lache(d) - 0.02, 0.58, { duck: 0.18 }); S("accroche", a("CHU-4") - 0.02, 0.58, { duck: 0.2 }); S("cailloux-2", a("CHU-4") + 0.25, 0.36);
  S("doigts", k.laisser + 0.18, 0.46, { duck: 0.25 }); pas(2, k.laisser - 0.3, 0.26, 0.32); S("doigts", k.attrape - 0.62, 0.44); S("tissu", k.attrape - 0.36, 0.4); S("attrape", k.attrape - 0.02, 0.62, { duck: 0.12 }); S("effort", k.attrape + 0.12, 0.56, { duck: 0.22 }); S("cailloux", k.attrape + 0.35, 0.34);
  S("effort", k.pourquoi + 0.45, 0.3, { duck: 0.35 }); S("tissu", k.jsaispas - 0.25, 0.28); S("bleu", k.quelquun - 0.2, 0.46, { duck: 0.25 }); S("hisse", k.appris - 0.2, 0.5, { duck: 0.25 });
  // ------------------------------------------------------------------ Assis au bord
  amb("amb-soir", [[a("PEU-1") - 0.1, 0], [a("PEU-1") + 0.4, 0.56], [k.peur, 0.48], [k.qui, 0.44], [Z - 0.6, 0.5], [Z + 0.1, 0]]);
  S("assis", k.assis - 0.01, 0.62, { duck: 0.18 }); S("saut", k.assis + 0.02, 0.36); S("cailloux-2", k.assis + 0.15, 0.36); S("tissu", k.mains - 0.7, 0.32); S("tremble", k.mains + 0.2, 0.46, { duck: 0.25 }); S("tremble", k.tremblent + 0.5, 0.46, { duck: 0.28 }); S("tremble", k.peur - 0.8, 0.34);
  S("tissu", k.tusais - 0.3, 0.3); S("tissu-2", k.toi - 0.15, 0.32); S("tissu", k.venger - 0.6, 0.26); S("tissu", k.qui - 0.5, 0.26); S("grave", k.frere2 - 0.05, 0.54, { duck: 0.2 }); S("recul", k.frere2 + 0.05, 0.48, { duck: 0.28 });
  if (duo) sonsDuel(d, (n, t, vol, o = {}) => { const dur = Math.min(o.duree ?? DUREES_COMBAT[n], DUREES_COMBAT[n]); c.hit(srcCombat(n), t, vol, { duck: o.duck ?? 0.35, duree: dur, fade: o.fade ?? 0 }); });
  return valides(c.sons);
}
