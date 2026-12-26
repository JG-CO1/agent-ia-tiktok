/**
 * Bruitages du lieu « etages » : ambiances limitées à ses passages (avec fondus), puis chaque geste, calé sur les instants nommés de `coupe.ts` (jamais une seconde en dur).
 * Aucun mot, aucune musique (posée au mixage). Après « celui que tu venges ? » : un souffle rentré, un peu de vent dans une manche, et rien d'autre.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import { chef, lire, valides, type Pt } from "../../../numbers";
import type { Donnees } from "../../commun";
import { K, deb, fin, sonneries } from "./coupe";
import { chutes, coups40, pietine40 } from "./jeu";
import { lachers } from "./objets";
import { D4 } from "./duel40";
import { remplace40, sonsDuel40 } from "./duel40-sons";
import { D as D60 } from "./duel60";
import { DUREES_COMBAT, remplace60, sonsDuel60, srcCombat } from "./duel60-sons";
import { v2 } from "../../temps";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/niveau99-etages/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Parameters<typeof deb>[1]) => deb(d, s), A = a("QUA-1"), Z = fin(d, "GRA-3");
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    if (t < A - 0.05 || t > Z - 0.1 || (v2(d) && n !== "sonnerie" && (remplace60(d, t) || remplace40(d, t)))) return; const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], Z + 0.25 - t); if (dur < 0.08) return; // rien ne déborde sur le lieu suivant
    c.hit(src(n), t, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Des pas de `t0` à `t1`, un tous les `dt`. */
  const pas = (g: "pas" | "pointe" | "marche" | "bottes", t0: number, t1: number, dt: number, v: number) => { for (let i = 0, t = t0; t < t1; i++, t += dt) S(`${g}-${1 + (i % 2)}` as Nom, t, v, { duck: g === "bottes" ? 0.28 : 0.35 }); };
  // ------------------------------------------------------------------ Le 40 et sa mouche
  amb("amb-galerie", [[A - 0.05, 0], [A + 0.2, 0.5], [k.arrete - 0.1, 0.44], [k.arrete + 0.3, 0.24], [k.attend, 0.4], [a("SOI-1") - 0.1, 0.36], [a("SOI-1") + 0.1, 0]]);
  amb("amb-mouche", [[A, 0], [A + 0.1, 0.42], [k.frappe, 0.36], ...(v2(d) ? ([[k.bouge + 0.3, 0.2], [D4(d).part, 0.06], [D4(d).pose, 0.1], [D4(d).cherche - 0.4, 0.34], [D4(d).cherche - 0.25, 0]] as Pt[]) : ([[k.bouge, 0.16], [k.lui, 0.06], [k.alors - 0.1, 0.05], [k.alors + 0.1, 0.3], [k.devant - 0.1, 0.26], [k.devant + 0.3, 0]] as Pt[]))]);
  pas("pointe", A + 0.1, k.frappe - 0.75, 0.3, 0.4); coups40(d).forEach((t, i) => { if (t < k.frappe) S(i % 2 ? "jab-2" : "jab-1", t - 0.16, 0.5, { duck: 0.28 }); });
  S("jab-1", k.frappe + 0.18, 0.46); S("rideau", k.frappe + 0.33, 0.58, { duck: 0.22 }); pietine40(d).forEach((t) => S("pietine", t, 0.6, { duck: 0.2 }));
  pas("bottes", k.lui + 0.1, k.visages - 0.15, 0.44, 0.38); S("cadre", k.visages + 0.02, 0.4); S("soupir", k.tous + 0.08, 0.46, { duck: 0.28 });
  [0.35, 1.05, 1.75].forEach((t, i) => S(i % 2 ? "jab-2" : "jab-1", a("QUA-4") + t - 0.16, 0.42)); S("soulage", k.decroche - 0.08, 0.52, { duck: 0.25 }); S("grince", k.decroche + 0.45, 0.42, { duree: Math.max(0.3, k.devant - k.decroche - 0.5) }); pas("pointe", k.decroche + 0.35, k.devant - 0.1, 0.23, 0.44);
  S("pose", k.devant - 0.02, 0.58, { duck: 0.2 }); pas("bottes", k.devant + 0.14, k.devant + 0.5, 0.26, 0.4);
  // ------------------------------------------------------------------ L'inconnu dans la vitre
  S("jab-2", k.arrete2 - 0.34, 0.4); S("arret", k.arrete2 - 0.42, 0.58, { duck: 0.18 }); S("tissu", k.arrete2 + 0.45, 0.34); S("tissu-2", k.demande + 0.2, 0.22); S("tissu", k.miroir2 - 0.45, 0.24); S("paume", k.tesqui + 0.38, 0.5, { duck: 0.22 });
  pas("pointe", k.attend + 0.05, k.reponse - 0.12, 0.27, 0.34); S("mouche-pose", k.attend + 0.08, 0.44, { duck: 0.25 });
  // ------------------------------------------------------------------ La 60 : trois fois
  amb("amb-palier", [[a("SOI-1") - 0.05, 0], [a("SOI-1") + 0.2, 0.5], [k.maman, 0.4], [k.genoux, 0.34], [k.ettoi, 0.4], [k.silence, 0.3], [k.finVenges + 0.4, 0.17], [a("GRA-1") - 0.15, 0.15], [a("GRA-1") + 0.1, 0]]);
  chutes(d).forEach((t, i) => { pas("pas", Math.max(a((["SOI-1", "SOI-2", "SOI-3"] as const)[i]) + 0.02, t - 0.62), t - 0.08, 0.19, 0.42); S("vol", t - 0.04, 0.5, { duck: 0.24 }); S("chute", t + 0.42, 0.56, { duck: 0.2 }); S("coiffe", t + 0.72, 0.3); });
  // ------------------------------------------------------------------ Il sonne
  const q = v2(d) ? D60(d) : null; if (q) for (const F of [sonsDuel40, sonsDuel60]) F(d, (n, t, v, o = {}) => { const dur = Math.min(o.duree ?? DUREES_COMBAT[n], DUREES_COMBAT[n]); c.hit(srcCombat(n), t, v, { duck: o.duck ?? 0.3, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES_COMBAT[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) }); });
  for (const t of sonneries(d)) if (q && t < k.sonne - 0.1) S("sonnerie", t, t > q.reste - 0.6 && t < q.serre - 0.3 ? 0.2 : t > q.choc3 + 0.4 ? 0.5 : 0.36, { duck: 0.4, ...(t < q.paume && t + 1.7 > q.paume ? { duree: q.paume - t, fade: 0.01 } : {}) });
  else S("sonnerie", t, t < k.jamais0 - 0.1 ? 0.6 : t < k.alors2 - 0.2 ? 0.34 : 0.42, { duck: 0.22, ...(t + 1.7 > k.leve - 0.1 ? { duree: Math.max(0.3, k.leve - 0.08 - t), fade: 0.05 } : {}) });
  S("tissu", k.sonne2 + 0.1, 0.32); S("tissu", a("SOI-7") + 0.15, 0.3); S("tissu", k.jamais + 0.15, 0.26); S("avance", k.numero - 0.3, 0.52, { duck: 0.22 }); S("tissu", k.numero + 0.2, 0.22);
  pas("pas", a("SOI-9") + 0.05, k.leve - 0.5, 0.24, 0.4); S("decroche", k.leve - 0.12, 0.62, { duck: 0.15 }); S("tissu-2", k.leve + 0.42, 0.34); S("fil", k.maman - 0.42, 0.44); amb("amb-ligne", [[k.leve + 0.1, 0], [k.leve + 0.6, 0.36], [k.finQuand + 0.2, 0.42], [k.elle + 0.3, 0.24], [k.tombe, 0.16], [k.reste, 0.1], [k.et, 0]]);
  S("serre", k.quand - 0.1, 0.34); S("genoux", k.tombe + 0.16, 0.62, { duck: 0.14 }); S("pas-1", k.genoux + 0.1, 0.24); S("tissu-2", k.tete - 0.02, 0.36); S("serre", k.oublie + 0.05, 0.44); S("tissu-2", k.pasle, 0.2);
  // ------------------------------------------------------------------ « Et toi ? » … rien
  pas("pas", a("QUI-1") + 0.12, k.monter - 0.1, 0.28, 0.34); pas("marche", k.monter - 0.08, k.et + 0.1, 0.27, 0.44); S("tissu", k.et + 0.3, 0.26); S("tissu-2", k.ettoi + 0.1, 0.2);
  S("vent-manche", k.finVenges - 0.5, 0.32, { duck: 0.3 }); S("inspire", k.finVenges - 0.02, 0.5, { duck: 0.3 }); S("vent-manche", k.finVenges + 1.7, 0.24, { duck: 0.4 });
  // ------------------------------------------------------------------ La vis
  amb("amb-vis", [[a("GRA-1") - 0.08, 0], [a("GRA-1") + 0.25, 0.5], [k.ygrand, 0.44], [a("GRA-3"), 0.56], [Z - 0.3, 0.6], [Z + 0.1, 0]]);
  S("papier", a("GRA-1") + 0.14, 0.46); S("papier", k.moi - 0.02, 0.34); S("efface", k.ygrand - 0.36, 0.5, { duck: 0.24 }); S("monte", a("GRA-3") - 0.2, 0.52, { duck: 0.26 }); pas("marche", a("GRA-3") + 0.06, Z - 0.1, 0.25, 0.5);
  lachers(d).forEach((t, i) => { if (i % 2 === 0) S((["bille-1", "bille-2", "bille-3"] as const)[(i / 2) % 3], t, 0.3 + 0.012 * i, { duck: 0.3 }); });
  return valides(c.sons);
}
