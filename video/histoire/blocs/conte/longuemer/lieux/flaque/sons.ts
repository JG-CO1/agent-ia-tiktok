/**
 * Bruitages du lieu « flaque » : ambiances limitées à ses trois passages (la lueur, Lou et le rétroviseur, « Compte ! »), avec fondus, puis chaque geste, calé sur les instants de `coupe.ts`.
 * Aucun mot, aucune musique. Le signal est celui de papa : les trois wav de `ponton`, relus tels quels, posés sur « un coup, deux coups, trois coups » ou un tous les 0,62 s (`troisCoups`).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { D_COUPS } from "../../commun";
import { COUPE, H, K, deb, type Seg } from "./coupe";
import DUREES from "./durees.json";
import { casse, touche } from "./jeu";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuemer-flaque/${n}.wav`, PAS = D_COUPS / 3, D_LAMPE = 2.3;

export function sons(_r: RecitBlocs, m: Minutage, plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s);
  const P = passages(d, plans), [F, R, C] = P;
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return; // rien ne déborde sur le lieu suivant
    c.hit(src(n), Math.max(0, t), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  const coup = (i: 1 | 2 | 3, t: number, vol: number) => { const dur = Math.min(D_LAMPE, C[1] + 0.2 - t); if (dur > 0.1) c.hit(`sfx/longuemer-ponton/lampe-${i}.wav`, t, vol, { duck: 0.12, duree: dur, fade: dur < D_LAMPE - 0.02 ? 0.3 : 0 }); };
  const trois = (t0: number, vol: number) => ([1, 2, 3] as const).forEach((i) => coup(i, t0 + (i - 1) * PAS, vol));
  const pas = (t0: number, t1: number, e: number, vol: number, L: readonly [Nom, Nom] = ["pas-1", "pas-2"]) => { for (let i = 0, t = t0; t < t1; i++, t += e) S(L[i % 2], t, vol, { duck: 0.45 }); };
  // ------------------------------------------------------------------ La lueur : trois soirs
  amb("amb-basse", [[F[0] - 0.05, 0], [F[0] + 0.5, 0.6], [k.vu - 0.2, 0.5], [k.lumiere, 0.36], [a("FLA-5") - 0.05, 0.4], [a("FLA-5") + 0.25, 0.62], [a("FLA-6") + 0.1, 0.36], [k.derriere, 0.26], [a("FLA-8") - 0.1, 0.3], [a("FLA-8") + 0.3, 0.56], [a("FLA-9"), 0.5], [F[1] - 0.5, 0.46], [F[1], 0]]);
  amb("amb-soir", [[F[0] - 0.05, 0], [F[0] + 0.8, 0.3], [F[1] - 0.6, 0.3], [F[1], 0]]);
  pas(F[0] + 0.12, a("FLA-1") + 2.4, 0.42, 0.4); S("mouette", F[0] + 1.2, 0.26); S("goutte-2", a("FLA-2") + 0.5, 0.3); S("rond", a("FLA-2") + 0.52, 0.24); S("accroupi", k.pieds - 0.45, 0.42);
  S("goutte-3", a("FLA-3") + 0.35, 0.22); S("allume", k.vu - 0.12, 0.5, { duck: 0.2 }); S("crabe", a("FLA-4") - 0.35, 0.46, { duck: 0.3 }); S("crabe", a("FLA-4") + 1.35, 0.24, { duree: 0.7 });
  S("tourne", a("FLA-5") + 0.1, 0.3); S("touche", touche(d) - 0.02, 0.52, { duck: 0.22 }); S("recolle", touche(d) + 0.62, 0.4, { duck: 0.25 }); S("tourne", k.derriere - 0.1, 0.42); S("frole", k.derriere + 0.02, 0.44, { duck: 0.22 });
  S("reveil", a("FLA-8") + 0.05, 0.42); S("allume", k.revenue - 0.22, 0.44, { duck: 0.2 }); S("coquille-1", a("FLA-8") + 0.35, 0.26); S("reveil", a("FLA-9") + 0.02, 0.34); S("coquille-2", k.apres - 0.06, 0.5, { duck: 0.25 });
  // ------------------------------------------------------------------ Lou, l'enquête, l'avertissement
  const cs = casse(d);
  amb("amb-basse", [[R[0] - 0.05, 0], [R[0] + 0.4, 0.58], [a("RET-5"), 0.5], [a("RET-7") - 0.06, 0.44], [a("RET-7") + 0.1, 0.2], [a("RET-8") - 0.05, 0.2], [a("RET-8") + 0.1, 0.42], [a("RET-9") - 0.05, 0.4], [a("RET-9") + 0.12, 0.16], [k.la, 0.14], [k.mer, 0.4], [a("RET-11"), 0.52], [cs - 0.05, 0.5], [cs + 0.35, 0.04], [a("RET-14"), 0.03], [R[1] - 0.6, 0.1], [R[1], 0]]);
  amb("amb-soir", [[R[0] - 0.05, 0], [R[0] + 0.6, 0.28], [k.mer - 0.2, 0.3], [cs, 0.2], [cs + 0.3, 0]]);
  amb("amb-creux", [[cs + 0.1, 0], [cs + 0.6, 0.34], [a("RET-14"), 0.44], [R[1] - 0.35, 0.36], [R[1], 0]]);
  for (let i = 0, t = k.lou - 1.72; t < k.lou + 0.1; i++, t += 0.29) S(i % 2 ? "glisse-2" : "glisse-1", t, 0.42, { duck: 0.4 });
  S("assis", a("RET-2") + 0.02, 0.4); S("pain", a("RET-2") + 0.42, 0.42); S("rire", a("RET-2") + 0.72, 0.3); S("croque", a("RET-3") + 0.06, 0.4); S("goutte-1", k.quelquun + 0.55, 0.3);
  S("loupe", a("RET-4") + 0.12, 0.42); S("crayon", a("RET-4") + 0.5, 0.44); S("crayon", a("RET-4") + 1.3, 0.26, { duree: 0.6 }); S("bras", k.retro - 0.5, 0.4); S("eclat", k.retro - 0.1, 0.4, { duck: 0.25 });
  // le poignet, cran par cran ; ce que le miroir attrape
  S("bras", k.leve - 0.06, 0.46); ([[k.poignet + 0.1, "cran-1"], [k.peu, "cran-1"], [k.haut + 0.32, "cran-2"], [k.encore, "cran-2"], [k.encorePeu + 0.05, "cran-3"], [k.vuT - 0.12, "cran-3"], [k.vuD - 0.05, "cran-3"]] as const).forEach(([t, n], i) => S(n, t, 0.34 + 0.02 * i, { duck: 0.3 }));
  S("eclat", a("RET-7") + 0.02, 0.4, { duck: 0.25 }); S("eclat", a("RET-9") + 0.02, 0.36, { duck: 0.25 }); S("toits", k.toits - 0.15, 0.44, { duck: 0.25 }); S("toits", k.dune - 0.35, 0.36, { duree: 1.0, duck: 0.25 }); S("inspire", k.la - 0.1, 0.3);
  S("grogne", k.mer + 0.02, 0.62, { duck: 0.15, duree: Math.min(DUREES.grogne, a("RET-12") + 0.2 - k.mer), fade: 0.5 }); S("tremble", k.mer + 0.25, 0.56, { duck: 0.2 }); S("goutte-2", a("RET-10") + 0.9, 0.26); S("goutte-3", a("RET-10") + 1.5, 0.26);
  S("file", a("RET-11") - 0.25, 0.62, { duck: 0.15, duree: cs + 0.12 - a("RET-11") + 0.25, fade: 0.14 }); S("dresse", cs - 0.76, 0.56, { duck: 0.15 }); S("bris", cs, 0.62, { duck: 0.08 }); S("tinte", cs + 0.55, 0.44, { duck: 0.2 });
  S("tinte", a("RET-13") + 0.02, 0.22, { duree: 0.9 }); S("goutte-3", k.juste + 0.5, 0.28); S("retrait", cs + 0.95, 0.44, { duck: 0.25 }); S("vide", a("RET-14") - 0.05, 0.42, { duck: 0.2 }); S("goutte-1", k.avert + 0.5, 0.2);
  // ------------------------------------------------------------------ « Compte ! »
  amb("amb-basse", [[C[0] - 0.05, 0], [C[0] + 0.4, 0.56], [a("CPT-3"), 0.44], [k.compte, 0.34], [a("CPT-6"), 0.26], [k.rien - 0.1, 0.22], [k.rien + 0.4, 0.46], [a("CPT-8"), 0.26], [k.arrete - 0.1, 0.22], [k.respirer, 0]]);
  amb("amb-soir", [[C[0] - 0.05, 0], [C[0] + 0.5, 0.28], [k.arrete, 0.24], [k.respirer, 0]]);
  amb("amb-creux", [[k.arrete, 0], [k.respirer + 0.2, 0.36], [C[1] - 0.4, 0.3], [C[1], 0]]);
  pas(C[0] + 0.06, a("CPT-1") + 2.1, 0.25, 0.36); pas(C[0] + 0.17, a("CPT-1") + 2.2, 0.27, 0.3, ["pas-2", "pas-1"]); S("doigt-3", k.troisieme, 0.4); S("rire", k.eue + 0.1, 0.24); S("accroupi", a("CPT-2") + 0.05, 0.4); S("accroupi", a("CPT-2") + 0.5, 0.36); S("goutte-2", k.flaque2 + 0.35, 0.24);
  trois(k.elle + 0.12, 0.34); S("ventre", a("CPT-4") - 0.18, 0.46); S("tourne", k.regarde - 0.1, 0.26); S("doigt-1", k.compte - 0.06, 0.4, { duck: 0.25 }); S("accroupi", a("CPT-5") + 0.06, 0.32); S("goutte-3", a("CPT-5") + 0.9, 0.24);
  ([k.un, k.deux, k.trois] as const).forEach((t, i) => { coup((i + 1) as 1 | 2 | 3, t - 0.02, 0.5); S((["doigt-1", "doigt-2", "doigt-3"] as const)[i], t + 0.1, 0.28, { duck: 0.3 }); });
  S("vide", k.rien - 0.1, 0.4, { duck: 0.25 }); S("goutte-1", k.rien + 0.6, 0.3);
  ([k.un2, k.deux2, k.trois2] as const).forEach((t, i) => { coup((i + 1) as 1 | 2 | 3, t - 0.02, 0.5); S((["doigt-1", "doigt-2", "doigt-3"] as const)[i], t + 0.1, 0.32, { duck: 0.3 }); });
  S("inspire", k.arrete - 0.35, 0.44, { duck: 0.25 }); S("lisse", k.arrete + 0.15, 0.46, { duck: 0.2 }); S("coeur", k.respirer + 0.1, 0.5, { duck: 0.2 }); S("poche", a("CPT-10") + 0.02, 0.42); S("lampe-sort", a("CPT-10") + 0.62, 0.42, { duck: 0.25 }); S("coeur", k.signal - 0.1, 0.42, { duck: 0.2, duree: 1.6 });
  trois(k.je - 0.02, 0.52);
  return valides(c.sons);
}
/** Début et fin de mes trois passages (le dernier plan de chacun s'arrête où commence le lieu suivant). */
function passages(d: Donnees, plans: PlanMinute<PlanGen>[]): Array<[number, number]> {
  return (["FLA", "RET", "CPT"] as const).map((q) => { const L = COUPE.map((x) => x[0]).filter((s) => s.startsWith(q)), der = L[L.length - 1], t0 = deb(d, L[0]), t1 = deb(d, der), suiv = plans.map((p) => p.debut).filter((t) => t > t1 + 0.3).sort((x, y) => x - y)[0]; return [t0, suiv ?? t1 + 2]; });
}
void H;
