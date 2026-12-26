/**
 * Bruitages du lieu « maison » : six ambiances limitées à leurs passages (avec fondus), puis chaque geste, calé sur les instants nommés de `coupe.ts` (jamais une seconde en dur). Aucun mot, aucune musique.
 * La même fonction sert au film et au Short n°1 : un passage absent d'une vidéo y vaut Infinity, donc se tait.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { bornes, type Donnees } from "../../commun";
import { K } from "./coupe";
import { cogneA } from "./jeu";
import DUREES from "./durees.json";
import { DUREES_COMBAT, remplace, sonsDuel, srcCombat } from "./duel-sons";
import { D as DU } from "./duel";
import { v2 } from "../../temps";
import { sonsOuverture, sonsPromesse } from "../sons-v2";
import { REVERBERES } from "./geo";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/niveau99-maison/${n}.wav`;
export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), F = k.F, duo = v2(d);
  let A = 0, Z = 0; const passage = (a: number, z: number): boolean => { A = a; Z = z; return Number.isFinite(a) && Number.isFinite(z) && z > a; };
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}): void => { if (!Number.isFinite(t) || t < A - 0.05 || t > Z - 0.08 || (duo && remplace(d, t))) return; const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], Z + 0.25 - t); if (dur < 0.08) return; c.hit(src(n), Math.max(0, t), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) }); };
  const amb = (n: Nom, pts: Pt[]): void => { if (pts.every((p) => Number.isFinite(p[0]))) c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: Math.max(0, pts[0][0]), t1: pts[pts.length - 1][0] }); };
  const pas = (g: "pas" | "pas-e" | "lourd", n: number, t0: number, dt: number, v: number): void => { for (let i = 0; i < n; i++) S(`${g === "pas" ? "pas-" : g === "pas-e" ? "pas-e" : "lourd-"}${1 + (i % 2)}` as Nom, t0 + i * dt, v, { duck: g === "lourd" ? 0.28 : 0.35 }); };

  // ------------------------------------------------------------------ L'ouverture : la porte claque à 0,0 s
  if (duo) { sonsOuverture(d, c); sonsPromesse(d, c); }
  if (!duo && passage(...bornes(d, "ouverture"))) {
    const o = k.ouv, E = (o.zero - o.ecl) / 4; S("claque", 0, 0.62, { duck: 0.5 }); S("tinte", 0.12, 0.3); S("tissu-2", 0.35, 0.3); S("grince", 1.5, 0.3);
    amb("amb-nuit", [[0, 0.6], [2, 0.5], [o.ecl - 0.1, 0.45], [o.ecl, 0.06], [o.zero - 0.1, 0.06], [o.zero + 0.2, 0.5], [Z - 0.4, 0.45], [Z + 0.05, 0]]);
    pas("lourd", 2, o.entre + 0.3, 0.72, 0.56); S("tissu-2", o.entre + 1.4, 0.36); S("grince", o.haut - 0.9, 0.36); S("eteint", o.haut - 0.15, 0.3, { duck: 0.25, duree: 1.4 });
    S("frappe", o.ecl - 0.06, 0.6, { duck: 0.25, duree: E + 0.1 }); S("retient", o.ecl + E - 0.09, 0.55, { duck: 0.25, duree: E + 0.1 }); S("sort", o.ecl + 2 * E - 0.09, 0.56, { duck: 0.3, duree: E + 0.1 }); S("prise", o.ecl + 3 * E - 0.09, 0.6, { duck: 0.25 });
    S("tissu", o.zero + 0.1, 0.3); S("coeur", o.zero + 0.5, 0.4); S("coeur", o.zero + 1.9, 0.4); S("coeur", o.zero + 3.3, 0.36); S("grince", o.zero + 2.6, 0.3);
  }
  // ------------------------------------------------------------------ Le poing, la bille
  if (passage(...bornes(d, "poing"))) {
    const o = k.poing; amb("amb-chambre", [[A - 0.1, 0], [A + 0.3, 0.55], [Z - 0.05, 0.5], [Number.isFinite(k.doree.fin) ? k.doree.fin - 0.4 : Z, 0.5], [(Number.isFinite(k.doree.fin) ? k.doree.fin : Z) + 0.1, 0]]);
    pas("pas", 6, o.court + 0.05, 0.19, 0.4); S("tissu", o.tend - 0.5, 0.32); S("tissu", o.pret, 0.2); S("saut", o.saut - 0.2, 0.44); S("poings", o.saut - 0.01, 0.6, { duck: 0.2 });
  }
  if (passage(...bornes(d, "doree"))) { const o = k.doree; S("tissu", o.ouvre - 0.75, 0.28); S("ouvre-main", o.ouvre - 0.35, 0.5, { duck: 0.25 }); for (let t = o.ouvre + 1.1; t < Z - 0.4; t += 2) S("coeur", t, 0.34, { duck: 0.35 }); S("tissu", o.penche, 0.24); S("tissu", o.bats + 0.35, 0.32); S("tissu", o.bats + 1.0, 0.24); S("tissu-2", o.regarde + 0.2, 0.24); }
  // ------------------------------------------------------------------ Les pâtes, trois coups, la rue s'éteint
  if (passage(...bornes(d, "pates"))) {
    const o = k.pates, n = REVERBERES.length; amb("amb-repas", [[A - 0.05, 0], [A + 0.25, 0.6], [o.toc[0] - 0.03, 0.56], [o.toc[0] + 0.1, 0.14], [o.eteint + 1.3, 0.12], [Z, 0.05]]); amb("amb-gris", [[o.toc[0], 0], [o.toc[0] + 0.6, 0.35], [Z - 0.1, 0.5], [Z + 0.1, 0]]);
    S("fourchette", A + 0.15, 0.42); S("fourchette", A + 1.35, 0.36); o.toc.forEach((t, i) => S("toc", t - 0.01, 0.62, { duck: 0.5, duree: i < 2 ? undefined : 1.5 })); S("tinte", o.toc[0] + 0.05, 0.26); S("tinte", o.toc[2] + 0.04, 0.3); S("fourchette", o.toc[0] + 0.12, 0.2);
    for (let i = 0; i < n; i++) S("reverbere", o.eteint - 0.25 + (1.55 * (52 + REVERBERES[n - 1 - i][2])) / 40, 0.2 + 0.05 * i, { duck: 0.3 }); S("eteint", o.eteint + 1.3, 0.34, { duck: 0.25 });
    S("chaise", o.leve - 0.65, 0.5); S("tissu", o.leve + 0.1, 0.3); if (Number.isFinite(o.vers)) pas("pas-e", 3, o.vers - 0.35, 0.27, 0.36); S("tissu", o.pousse, 0.36); S("pas-1", o.cache - 0.1, 0.36); S("tissu-2", o.cache + 0.05, 0.4); S("chaise", o.cache - 0.12, 0.36); S("tissu", o.va + 0.95, 0.3);
  }
  // ------------------------------------------------------------------ Le manteau
  if (passage(...bornes(d, "manteau"))) {
    const o = k.manteau; S("porte", A - 0.02, 0.56, { duck: 0.3 }); amb("amb-nuit", [[A, 0], [A + 0.9, 0.5], [Z - 0.4, 0.42], [k.quatre.un - 0.1, 0.4], [k.quatre.un + 0.2, 0.1], [k.quatre.referme, 0.06]]); pas("lourd", 5, o.entre + 0.35, 0.62, 0.52); S("tissu-2", o.entre + 0.9, 0.34); S("tissu-2", o.echarpe + 0.3, 0.32); S("grince", o.petite - 0.2, 0.3);
    if (F) { S("grince", o.dit - 0.35, 0.36); S("tissu-2", o.dit - 0.4, 0.36); for (let t = o.dit + 0.2; t < o.refuse - 0.3; t += 1.25) S("coeur", t, 0.34); S("tissu", o.refuse - 0.55, 0.3); } pas("pas-e", 2, o.refuse - 0.25, 0.24, 0.4);
  }
  // ------------------------------------------------------------------ Quatre secondes
  if (passage(...bornes(d, "quatre"))) {
    const o = k.quatre; pas("pas-e", 4, o.frappe - 0.95, 0.2, 0.44); S("arme", o.frappe - 0.45, 0.5); S("frappe", o.frappe - 0.01, 0.62, { duck: 0.2 }); S("retient", o.frappe + 0.55, 0.5, { duck: 0.25 }); if (duo) { const u = DU(d); sonsDuel(d, (n, t, v, q = {}) => { const D0 = DUREES_COMBAT[n], dur = Math.min(q.duree ?? D0, D0); if (dur >= 0.06) c.hit(srcCombat(n), Math.max(0, t), v, { duck: q.duck ?? 0.35, duree: dur, fade: Math.max(q.fade ?? 0, dur < D0 - 0.02 ? Math.min(0.35, dur * 0.4) : 0) }); }); amb("amb-lent", [[u.deux, 0], [u.bouge, 0.35], [u.encore, 0.4], [o.sort, 0.5], [o.referme, 0.5], [o.referme + 0.12, 0]]); } else amb("amb-lent", [[o.frappe + 0.3, 0], [o.frappe + 0.7, 0.6], [o.sort, 0.5], [o.referme, 0.5], [o.referme + 0.12, 0]]);
    S("retombe", o.bouge - (F ? 0.2 : 0.05), 0.56, { duck: 0.25 }); S("grince", o.bouge + 0.4, 0.26); S("sort", o.sort - 0.15, 0.58, { duck: 0.28 }); S("tissu-2", o.trois + 0.1, 0.28); S("prise", o.referme - 0.02, 0.62, { duck: 0.15 });
    amb("amb-gris", [[o.referme, 0], [o.referme + 0.5, 0.46], [Z + 0.05, 0.5], [k.pleure.fin - 1.2, 0.5], [k.pleure.fin + 0.1, 0]]); for (let i = 0; i < 3; i++) S("clig", o.clig + 0.3 * i, 0.44 - 0.08 * i, { duck: 0.3 }); S("eteint", o.mort - 0.1, 0.52, { duck: 0.22 });
  }
  // ------------------------------------------------------------------ Il pleure
  if (passage(...bornes(d, "pleure"))) {
    const o = k.pleure; S("tissu-2", o.baisse - 0.05, 0.4); S("genoux", o.baisse + 1.05, 0.58, { duck: 0.22 }); S("tissu-2", o.sol - 0.7, 0.32); S("tissu-2", o.tend, 0.34); S("tremble", o.stop, 0.42); S("tremble", o.stop + 1.9, F ? 0.34 : 0); if (F) S("tremble", o.rouvert + 0.8, 0.46);
    S("coeur", o.ferme + 0.4, 0.42); S("coeur", o.ferme + 1.6, 0.42); S("larme", o.larme, 0.5, { duck: 0.3 }); S("tissu-2", o.quoi - 0.2, 0.34); S("tissu", o.joue - 0.2, 0.36); S("larme", o.regarde + 0.5, 0.3); S("grince", o.leve + 0.1, 0.36); S("tissu-2", o.leve, 0.4);
    pas("lourd", 3, o.part + 0.15, 0.55, 0.5); S("linteau", cogneA(d) - 0.02, 0.58, { duck: 0.22 }); amb("amb-nuit", [[o.dehors - 0.4, 0], [o.dehors + 0.4, 0.42], [Z - 0.5, 0.42], [Z + 0.1, 0]]); pas("lourd", 5, o.dehors + 0.4, 0.66, 0.26); S("coeur", o.moi, 0.4); S("coeur", o.moi + 1.4, 0.34);
  }
  // ------------------------------------------------------------------ La photo
  if (passage(...bornes(d, "photo"))) {
    const o = k.photo; amb("amb-chambre", [[A - 0.1, 0], [A + 0.3, 0.5], [Z - 0.5, 0.46], [Z + 0.1, 0]]); S("pas-1", A + 0.15, 0.32); S("grince", A + 0.3, 0.26); S("photo", o.prend - 0.12, 0.5); S("tissu", o.tient, 0.24); pas("pas", 2, o.voulu - 0.3, 0.24, 0.32); S("encre", o.voulu, 0.44, { duck: 0.3 });
    S("tissu", o.tend - 0.55, 0.3); S("tissu", o.pret2 - 0.4, 0.22); S("tissu-2", o.comment - 0.3, 0.26); S("coeur", o.comment + 1.2, 0.3);
  }
  // ------------------------------------------------------------------ Le matin de la mère
  if (passage(...bornes(d, "mere"))) { const o = k.mere; amb("amb-matin", [[A - 0.1, 0], [A + 0.25, 0.6], [Z - 0.35, 0.5], [Z + 0.1, 0]]); pas("pas", 14, A + 0.1, 0.36, 0.36); S("tissu", o.lache - 0.1, 0.3); S("bol", o.lache + 0.45, 0.58, { duck: 0.25 }); S("tissu-2", o.ouvre, 0.34); }
  // ------------------------------------------------------------------ « Abonne-toi, t'es ma sauvegarde » (Short n°1)
  if (passage(...bornes(d, "toi"))) { amb("amb-chambre", [[A - 0.1, 0], [A + 0.2, 0.45], [Z - 0.4, 0.45], [Z, 0]]); const o = k.toi; S("tissu-2", A + 0.2, 0.22); S("tissu", o.ecris - 0.15, 0.32); S("ouvre-main", o.sauvegarde - 0.04, 0.46, { duck: 0.3 }); }
  return valides(c.sons);
}
